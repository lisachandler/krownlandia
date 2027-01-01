import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('dist/reports/pet-emporium-shelves.html','utf8');
const nodes={};
for(const id of ['emporium-practice','emporium-plan','emporium-top','emporium-middle','emporium-bottom','emporium-top-read','emporium-middle-read','emporium-bottom-read','emporium-check','emporium-reset','shelf-result']){
 assert(html.includes('id="'+id+'"'),id);
 nodes[id]={value:'',textContent:'',open:false,hidden:true,handlers:{},addEventListener(e,fn){this.handlers[e]=fn},focus(){document.activeElement=this}};
}
globalThis.document={getElementById:id=>nodes[id]};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('No storage allowed')}});
globalThis.fetch=()=>{throw Error('No network allowed')};
const {checkDisplay}=await import('../dist/reports/pet-emporium-shelves.js');
const panel=nodes['emporium-practice'],status=nodes['shelf-result'],plan=nodes['emporium-plan'];
const inputs=['top','middle','bottom'].map(n=>nodes['emporium-'+n]);
const reads=['top','middle','bottom'].map(n=>nodes['emporium-'+n+'-read']);
assert.equal(panel.hidden,false);assert.equal(panel.open,false);
assert.equal(plan.value,'A');assert(inputs.every(n=>n.value===''));
const valid={A:['food,toys,supplies'],B:['supplies,food,toys','supplies,toys,food']};
const group=['','food','toys','supplies'],width={food:3,toys:4,supplies:5};
for(const p of ['A','B']){
 const actual=[];
 for(const x of group)for(const y of group)for(const z of group){
  const choice=[x,y,z],result=checkDisplay(p,choice);
  assert.equal(result.complete,valid[p].includes(choice.join(',')));
  if(result.complete)actual.push(choice.join(','));
  panel.open=true;plan.value=p;inputs.forEach((n,i)=>n.value=choice[i]);
  plan.handlers.change();assert.equal(status.textContent,'');
  nodes['emporium-check'].handlers.click();
  assert.equal(status.textContent.startsWith('Display fits!'),result.complete);
  for(let i=0;i<3;i++){
   const shelf=result.shelves[i];assert.equal(shelf.width,width[choice[i]]??0);
   assert(reads[i].textContent.includes(shelf.capacity+' units'));
   if(choice[i])assert(reads[i].textContent.includes(shelf.fits?'fits':'too wide'));
  }
 }
 assert.deepEqual(actual.sort(),valid[p].sort());
}
assert.equal(checkDisplay('toString',['food','toys','supplies']),null);
assert.equal(checkDisplay('A',['food','toys','bad']),null);
assert.equal(checkDisplay('A',['food','toys']),null);
nodes['emporium-reset'].handlers.click();assert.equal(document.activeElement,plan);assert.equal(plan.value,'A');assert(inputs.every(n=>n.value===''));assert.equal(status.textContent,'');
plan.value='B';inputs[0].value='supplies';panel.open=false;panel.handlers.toggle();assert.equal(plan.value,'A');assert(inputs.every(n=>n.value===''));
nodes['emporium-check'].handlers.click();assert.equal(status.textContent,'');
assert.match(html,/@lisachandler \(community inventory, page 10\)/);assert.match(html,/<details id="emporium-practice" hidden>/);
assert.match(html,/<p id="shelf-result" class="notice" role="status" aria-atomic="true">/);
assert.match(html,/no veterinary, feeding or shopping advice/);
assert.match(html,/<summary>Read the worked solutions<\/summary>/);
for(const f of ['dog-park-plan.html','reading-shelf.html','yet-to-build.html'])assert(readFileSync('dist/reports/'+f,'utf8').includes('pet-emporium-shelves.html'));
console.log('PASS: all 128 partial and full layouts, exact solution sets, shelf readback, duplicate/width guards, reset and no persistence.');
