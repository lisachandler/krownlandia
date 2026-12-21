import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync('dist/reports/house-museum-labels.html','utf8');
assert.match(page,/@ajayblee.*page 13/);
assert.equal((page.match(/Read one possible label/g)||[]).length,3);
const node=()=>({value:'',textContent:'',children:[],events:{},
 append(...nodes){this.children.push(...nodes);},replaceChildren(...nodes){this.children=nodes;},
 addEventListener(type,fn){this.events[type]=fn;}});
const nodes=Object.fromEntries(['practice','object','lines','result','check'].map(id=>[id,node()]));
const {practice,object,lines,result,check}=nodes;
Object.assign(practice,{open:false,hidden:true});object.value='key';
globalThis.document={getElementById:id=>nodes[id.slice(6)],createElement:node};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('must not store visitor choices');}});
await import('../dist/reports/museum-label-practice.js');
assert(!practice.hidden&&!practice.open);
check.events.click();assert.equal(result.textContent,'');
practice.open=true;
for(const [id,correct] of Object.entries({key:['guess','check','observe'],stool:['observe','check','guess'],cup:['check','observe','guess']})){
 object.value=id;object.events.change();
 const controls=lines.children.map(row=>{const [label,select]=row.children;assert.equal(label.htmlFor,select.id);return select;});
 assert.equal(controls.length,3);
 check.events.click();assert.match(result.textContent,/lines 1, 2, 3/);
 controls.forEach((select,i)=>{select.value=correct[i];select.events.change();});
 check.events.click();assert.match(result.textContent,/All three parts match/);
 controls[1].value='';controls[1].events.change();assert.equal(result.textContent,'');
 check.events.click();assert.match(result.textContent,/line 2\./);
}
practice.open=false;practice.events.toggle();assert.equal(object.value,'key');assert.equal(result.textContent,'');
console.log('PASS: all three museum objects, associated labels, partial retry feedback, close reset and no storage.');
