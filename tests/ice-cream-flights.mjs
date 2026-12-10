import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = (name) => readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8');
const page = read('ice-cream-flights.html');
assert.match(page,/@mariromero22.*page 10/);
assert.match(page,/<script type="module" src="ice-cream-flights.js"/);
assert.match(page,/@media print\{\.flight-practice\{display:none\}/);
const scoops = [...page.matchAll(/<th scope="row">([^<]+)/g)].map(match=>match[1]);
assert.deepEqual(scoops,['Lemon','Berry','Cocoa','Oat']);
const control = () => ({value:'',textContent:'',events:{},addEventListener(name,callback){this.events[name]=callback;}});
const panels = ['one','two'].map((id,i)=>{
 const html=page.split('id="practice-'+id+'" class="flight-practice" hidden>')[1].split('</details>')[0];
 const slots=[...html.matchAll(/<select id="([^"]+)">(.*?)<\/select>/g)].map(([,id,list])=>{
  assert(html.includes('<label for="'+id+'">'));
  assert.deepEqual([...list.matchAll(/<option>([^<]+)<\/option>/g)].map(match=>match[1]),scoops);
  return control();
 });
 assert.equal(slots.length,i?4:2);
 assert.match(html,/role="status" aria-atomic="true"/);
 const button=control(),status=control();
 return Object.assign(control(),{slots,button,status,open:false,hidden:true,querySelectorAll:()=>slots,querySelector:selector=>selector==='button'?button:status});
});
globalThis.document={querySelectorAll:()=>panels};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('Unexpected storage access')}});
globalThis.fetch=()=>{throw Error('Unexpected network access')};
await import('../dist/reports/ice-cream-flights.js');
function check(panel,values){
 panel.slots.forEach((el,i)=>{el.value=values[i]??'';el.events.change()});
 panel.button.events.click();
 return panel.status.textContent;
}
for(const panel of panels){
 assert(!panel.hidden&&!panel.open);
 assert.equal(check(panel,[]),'');
 panel.open=true;
 assert.match(check(panel,[]),/every slot/);
 assert.match(check(panel,panel.slots.map(()=>scoops[0])),/once/);
}
const [one,two]=panels;
for(const a of scoops)for(const b of scoops)if(a!==b){
 assert.equal(check(one,[a,b]).includes('fit the clues'),a==='Lemon'&&b==='Oat');
 for(const c of scoops)for(const d of scoops)if(new Set([a,b,c,d]).size===4){
  assert.equal(check(two,[a,b,c,d]).includes('fit the clues'),[a,b].includes('Lemon')&&[a,b].includes('Oat'));
 }
}
assert.match(check(two,['Lemon','Berry','Oat','Cocoa']),/Ellis’s request/);
assert.match(check(two,['Lemon','Cocoa','Berry','Oat']),/Rowan’s flight/);
one.slots[0].events.change();
assert.equal(one.status.textContent,'');
assert.notEqual(two.status.textContent,'');
two.open=false;two.events.toggle();
assert.equal(two.status.textContent,'');
assert(two.slots.every(s=>s.value===''));
assert.match(read('reading-shelf.html'),/data-idea="Mary’s Ice Cream Shop"[^\n]+ice-cream-flights\.html/);
console.log('PASS: both ice cream puzzles retain printed options and attribution; all distinct orders checked, missing/duplicate choices handled, status reset, no storage or network.');
