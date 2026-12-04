import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync(new URL('../dist/reports/golf-route-practice.html',import.meta.url),'utf8');
const rows=[...page.matchAll(/<tr><th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)];
const graph=Object.fromEntries(rows.map(([,from,short,long])=>[from,{Short:short,Long:long}]));
assert.deepEqual(Object.keys(graph),['Tee','Bend','Near green','Far green']);
const routes=[];
function play(place,shots=[],stops=[]){
 if(place==='Cup'){routes.push({shots,stops});return;}
 if(shots.length>=3)return;
 for(const [choice,next] of Object.entries(graph[place]))play(next,[...shots,choice],[...stops,next]);
}
play('Tee');
assert.deepEqual(routes.filter(r=>r.shots.length<=2).map(r=>r.shots),[['Long','Short']]);
assert.deepEqual(routes.filter(r=>r.shots.every(s=>s==='Short')).map(r=>r.stops),[['Bend','Near green','Cup']]);
assert.deepEqual(routes.filter(r=>r.stops.includes('Far green')).map(r=>r.shots),[['Short','Long','Short'],['Long','Long','Short']]);
assert.equal((page.match(/<details>/g)||[]).length,3);
assert.match(page,/Krownlandia Pines and Bluffs Golf Courses.*page 11/);
const optionalModule='<script type="module" src="golf-route-practice.js"></script>';
assert(page.includes(optionalModule));
assert.match(page,/<details id="route-practice" hidden>/);
assert.doesNotMatch(page.replace(optionalModule,''),/<(?:script|form|iframe)\b/);

const node=()=>({events:{},children:[],addEventListener(k,f){this.events[k]=f;},append(v){this.children.push(v);},replaceChildren(){this.children=[];},focus(){this.focused=true;}});
const [short,long,reset,status,history]=Array.from({length:5},node);
short.dataset={shot:'Short'};long.dataset={shot:'Long'};
const panel={open:false,hidden:true,querySelectorAll:()=>[short,long],querySelector:k=>({'#route-reset':reset,'#route-status':status,'#route-history':history})[k]};
globalThis.document={querySelector:()=>panel,querySelectorAll:()=>rows.map(([,from,s,l])=>({cells:[from,s,l].map(textContent=>({textContent}))})),createElement:node};
await import('../dist/reports/golf-route-practice.js');
assert(!panel.hidden);
short.events.click();assert.match(status.textContent,/Tee.*0 strokes/);
panel.open=true;
for(const r of routes){
 reset.events.click();
 assert(short.focused&&history.children.length===0);
 let place='Tee';
 for(const shot of r.shots){
  const button=shot==='Short'?short:long;
  assert.equal(button.textContent,shot+' to '+graph[place][shot]);
  place=graph[place][shot];
  button.events.click();
 }
 assert.equal(status.textContent,`At the cup. ${r.shots.length} strokes.${r.stops.includes('Far green')?' Far green visited.':''}`);
 assert.deepEqual(history.children.map(x=>x.textContent),r.shots.map((shot,i)=>shot+' to '+r.stops[i]));
 assert(short.disabled&&long.disabled&&reset.focused);
 short.events.click();assert.equal(history.children.length,r.shots.length);
}
reset.events.click();
for(const shot of [short,long,long,long,short]) shot.events.click();
assert.match(status.textContent,/At the cup.*5 strokes.*Far green/);
assert.deepEqual(history.children.map(x=>x.textContent),['Short to Bend','Long to Far green','Long to Bend','Long to Far green','Short to Cup']);
console.log('PASS: all printed routes, a looping route, shot previews, route recap, collapsed/completed guards and reset focus.');
