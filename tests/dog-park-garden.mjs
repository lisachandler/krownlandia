import assert from 'node:assert/strict';
import {frame} from './school-seating.mjs';
import {createNavigator} from '../dist/navigation-core.js';
const park=window.krownlandia,garden=park.townSquare.dogPark,studio=park.townSquare.podcast,$=id=>document.querySelector('#'+id);
assert.equal(garden.root.name,'Dog Park practice garden');
assert.equal(garden.seats.length,2);
for(const b of garden.bounds)assert(park.blocked(b.x,b.z));
for(const x of [41.5,48.5])for(let z=33.4;z<=41.6;z+=.4)assert(!park.blocked(x,z),'side path');
for(const z of [33.4,41.6])for(let x=41.5;x<=48.5;x+=.4)assert(!park.blocked(x,z),'cross path');
const nav=createNavigator(park.blocked,{staticEdges:true});
for(const other of [{x:0,z:30},park.library.deskPoint,studio.point,...garden.seats.map(s=>s.approach)]){
 for(const [start,end] of [[other,garden.point],[garden.point,other]]){
  const route=nav.route(start,end);assert(route.length>1);
  assert(Math.hypot(route.at(-1).x-end.x,route.at(-1).z-end.z)<1.8);
  assert(route.slice(1).every((p,i)=>nav.clear(route[i],p)));
 }
}
const before=JSON.stringify(park.getState().rewards);
park.camera.position.set(0,1.75,30);frame();assert(!garden.open());
$('mapButton').onclick();$('mapSearch').value='Dog Park';$('mapSearch').oninput();
assert.equal($('mapLocations').children.length,1);
const start=park.camera.position.clone();$('mapGo-dog-park').onclick();frame();
assert.match($('guide').textContent,/Dog Park practice garden board/);assert(park.camera.position.equals(start));
for(const seat of garden.seats){
 park.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert.equal(park.seating.selected.name,seat.name);
 assert(park.seating.sit());frame();assert.equal(park.camera.position.x,seat.x);
 park.seating.stand();frame();assert(!park.blocked(park.camera.position.x,park.camera.position.z));
}
park.camera.position.set(garden.point.x,1.75,garden.point.z);frame();
assert.match($('interact').textContent,/Dog Park/);park.interact();assert(garden.isOpen);
assert.match($('dogParkGardenCredit').textContent,/@johnsonlaz.*page 11/);
assert.equal($('dogParkGardenGuide').href,'/reports/dog-park-plan.html');
const atGarden=park.camera.position.clone();
park.camera.position.copy(start);$('dogParkGardenStudio').onclick();assert(garden.isOpen);
park.camera.position.copy(atGarden);$('dogParkGardenStudio').onclick();frame();
assert(!garden.isOpen);assert.match($('guide').textContent,/OG Walks Podcast Studio/);assert(park.camera.position.equals(atGarden));
park.camera.position.set(studio.point.x,1.75,studio.point.z);frame();assert(studio.open());
$('ogWalksDogPark').onclick();assert(studio.isOpen);
$('ogDogPark').open=true;$('ogWalksDogPark').onclick();frame();assert(!studio.isOpen);
assert.match($('guide').textContent,/Dog Park practice garden board/);
assert.equal(JSON.stringify(park.getState().rewards),before);
console.log('PASS: open loop, routes, benches, accessible board, optional studio directions and unchanged rewards.');
