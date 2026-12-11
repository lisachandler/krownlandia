import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../dist/'+path,import.meta.url),'utf8');
const school=read('magic-school.js'), page=read('reports/riverbend-discovery-walk.html');
const names=[...school.match(/names=\[([^\]]+)\],target=/)[1].matchAll(/'([^']+)'/g)].map(([,name])=>name);
const pattern=school.match(/target=\[([^\]]+)\]/)[1].split(',').map(n=>names[Number(n)]);
assert.match(page,/<details id="lantern-practice" hidden>/);
assert.match(page,/<p id="lantern-result" role="status" aria-atomic="true">/);
const ids=['lantern-practice','lantern-result','lantern-check','lantern-1','lantern-2','lantern-3'];
const nodes=Object.fromEntries(ids.map(id=>[id,{open:false,hidden:true,value:names[0],textContent:'',events:{},
 addEventListener(n,fn){this.events[n]=fn;}
}]));
for(const id of ids.slice(3)){
 assert(page.includes('for="'+id+'"'));
 const frag=page.split('<select id="'+id+'">')[1].split('</select>')[0];
 assert.deepEqual([...frag.matchAll(/<option>([^<]+)<\/option>/g)].map(m=>m[1]),names);
}
globalThis.document={getElementById:id=>nodes[id]};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('No storage access expected');}});
globalThis.fetch=()=>{throw Error('No network access expected');};
await import('../dist/reports/riverbend-lantern-practice.js');
const [panel,result,check,...slots]=ids.map(id=>nodes[id]);
assert(!panel.hidden&&!panel.open);check.events.click();assert.equal(result.textContent,'');
panel.open=true;
for(const a of names)for(const b of names)for(const c of names){
 const picks=[a,b,c];slots.forEach((slot,i)=>{slot.value=picks[i];});check.events.click();
 const n=picks.filter((v,i)=>v===pattern[i]).length;
 if(picks.includes(names[0]))assert.match(result.textContent,/Choose a color for each/);
 else if(n===3)assert.equal(result.textContent,'All three lanterns match.');
 else assert(result.textContent.startsWith(n+' of 3'));
}
slots[0].events.change();assert.equal(result.textContent,'');
panel.open=false;panel.events.toggle();assert(slots.every(slot=>slot.value===names[0]));assert.equal(result.textContent,'');
console.log('PASS: all 64 lantern combinations use the classroom pattern and reset on close without saving.');
