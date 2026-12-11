import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync(new URL('../dist/reports/ray-bike-routes.html',import.meta.url),'utf8');
assert.match(page,/Ray’s Bikes, credited to @gorayii in the historical inventory \(page 9\)/);
assert.match(page,/<details><summary>Check your reasoning/);
assert.match(page,/<details id="bike-planner" hidden>/);
const records=[...page.matchAll(/data-bike-route="(\w+)" data-units="(\d+)"([^>]*)>([^<]+)/g)].map(([,bikeRoute,units,flags,copy])=>{
 assert.equal([...copy.matchAll(/(\d+) units?/g)].reduce((s,m)=>s+Number(m[1]),0),Number(units));
 return {dataset:{bikeRoute,units,...Object.fromEntries([...flags.matchAll(/data-(\w+)=""/g)].map(m=>[m[1],'']))}};
});
assert.equal(records.length,3);
const names=['planner','smooth','bridge','hill','compare','result'];
const nodes=Object.fromEntries(names.map(n=>['bike-'+n,{checked:n==='smooth',defaultChecked:n==='smooth',textContent:'',hidden:true,open:false,events:{},addEventListener(k,f){this.events[k]=f;}}]));
globalThis.document={getElementById:id=>nodes[id],querySelectorAll:()=>records};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('Unexpected storage access');}});
globalThis.fetch=()=>{throw Error('Unexpected network access');};
await import('../dist/reports/ray-bike-routes.js');
const [panel,smooth,bridge,hill,compare,result]=names.map(n=>nodes['bike-'+n]);
assert(!panel.hidden&&!panel.open);
compare.events.click();assert.equal(result.textContent,'');
panel.open=true;
for(const [s,b,h,expected] of [
 [true,false,false,['Bridge','Orchard']],
 [true,true,false,['Orchard']],
 [true,false,true,['Hill','Bridge','Orchard']],
 [true,true,true,['Hill','Orchard']],
 [false,false,false,['Hill','Bridge','Orchard']],
 [false,true,false,['Hill','Orchard']],
 [false,false,true,['Hill','Bridge','Orchard']],
 [false,true,true,['Hill','Orchard']],
]){
 smooth.checked=s;bridge.checked=b;hill.checked=h;
 compare.events.click();
 assert.deepEqual([...result.textContent.matchAll(/(\w+) route \(\d+ units\)/g)].map(m=>m[1]),expected);
}
bridge.checked=false;bridge.events.change();assert.equal(result.textContent,'');
compare.events.click();panel.open=false;panel.events.toggle();
assert.equal(result.textContent,'');assert.deepEqual([smooth.checked,bridge.checked,hill.checked],[true,false,false]);
console.log('PASS: paper route lengths match the planner; all eight combinations, clearing and disclosure reset work without network or storage.');
