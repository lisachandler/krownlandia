import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('dist/reports/aqua-discovery-observation.html','utf8');
const ids=['a','b','c','d','none'];
const nodes={};
for(const name of ['practice','case','clue','result','check','reset',...ids]){
 const id='aqua-'+name;
 assert(html.includes('id="'+id+'"'));
 nodes[name]={checked:false,value:'',textContent:'',open:false,hidden:true,handlers:{},addEventListener(e,fn){this.handlers[e]=fn},focus(){document.activeElement=this}};
}
globalThis.document={getElementById:id=>nodes[id.slice(5)]};
Object.defineProperty(globalThis,'localStorage',{get(){throw new Error('No storage allowed')}});
globalThis.fetch=()=>{throw new Error('No network allowed')};
const {checkObservation}=await import('../dist/reports/aqua-discovery-observation.js');
assert.equal(nodes.practice.hidden,false);
assert.equal(nodes.practice.open,false);
assert.equal(nodes.case.value,'outline');
const expected={outline:['a','b'],markings:['b','d'],both:['c'],outside:['none']};
for(const [key,list] of Object.entries(expected)){
 nodes.practice.open=true;nodes.case.value=key;nodes.case.handlers.change();
 assert(nodes.clue.textContent);assert(ids.every(id=>!nodes[id].checked));
 for(let mask=0;mask<32;mask++){
  const choices=ids.filter((_,i)=>mask&(1<<i));
  const actual=checkObservation(key,choices);
  assert.deepEqual(actual.expected,list);
  assert.equal(actual.complete,choices.join(',')===list.join(','));
  ids.forEach(id=>nodes[id].checked=choices.includes(id));
  nodes.check.handlers.click();
  assert.equal(nodes.result.textContent.startsWith('That matches the evidence.'),actual.complete);
  if(!mask)assert.match(nodes.result.textContent,/Choose at least one/);
  if(choices.includes('none')&&choices.length>1)assert.match(nodes.result.textContent,/not both/);
 }
}
for(const [key,choices] of [['bad',['a']],['outline',['a','a']],['both',['invalid']],['both',null]])assert.equal(checkObservation(key,choices),null);
nodes.reset.handlers.click();assert.equal(document.activeElement,nodes.case);assert.equal(nodes.case.value,'outline');assert(ids.every(id=>!nodes[id].checked));assert.equal(nodes.result.textContent,'');
nodes.case.value='both';nodes.case.handlers.change();nodes.c.checked=true;nodes.check.handlers.click();assert.match(nodes.result.textContent,/That matches/);nodes.c.handlers.change();assert.equal(nodes.result.textContent,'');
nodes.practice.open=false;nodes.practice.handlers.toggle();assert.equal(nodes.case.value,'outline');assert(ids.every(id=>!nodes[id].checked));nodes.check.handlers.click();assert.equal(nodes.result.textContent,'');
assert.match(html,/@kyriakos \(community inventory, page 13\)/);
assert.match(html,/<summary>Read the worked answers<\/summary>/);
assert.match(html,/<fieldset aria-describedby="aqua-clue"><legend>/);
assert.match(html,/<p id="aqua-result" class="notice" role="status" aria-atomic="true">/);
for(const id of ids)assert.match(html,new RegExp('<label><input type="checkbox" id="aqua-'+id+'">'));
for(const f of ['reading-shelf.html','riverbend-discovery-walk.html','yet-to-build.html'])assert(readFileSync('dist/reports/'+f,'utf8').includes('aqua-discovery-observation.html'));
console.log('PASS: all 128 observation/selection combinations, correct interpretations, ambiguous and no-match cases, native labels, reset and closed guards; no storage or network.');
