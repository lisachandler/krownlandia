import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {frame} from './school-seating.mjs';
import {createNavigator} from '../dist/navigation-core.js';

const park=window.krownlandia,studio=park.townSquare.podcast,$=id=>document.querySelector('#'+id);
const model=park.scene.getObjectByName('OG Walks Podcast Studio');
assert(model);
const glass=model.getObjectByName('OG Walks clear front viewing window');
assert(glass.material.transparent&&glass.material.opacity<.2&&!glass.material.depthWrite);
assert(model.getObjectByName('OG · dark gray pit bull'));
assert(model.getObjectByName('Podcast boom microphone'));
assert.equal(model.children.filter(x=>x.name==='OG rest couch').length,2);
assert(park.blocked(studio.bounds.x,studio.bounds.z));
for(const x of [13,16,19])for(const z of [34.2,35.8,37])assert(!park.blocked(x,z),'clear viewing promenade');
const nav=createNavigator(park.blocked,{staticEdges:true});
for(const other of [{x:0,z:30},park.townSquare.boardPoint,park.library.deskPoint]){
 for(const [start,end] of [[other,studio.point],[studio.point,other]]){
  const route=nav.route(start,end);assert(route.length>1);
  assert(Math.hypot(route.at(-1).x-end.x,route.at(-1).z-end.z)<1.8);
  assert(route.slice(1).every((p,i)=>nav.clear(route[i],p)));
 }
}
park.camera.position.set(0,1.75,30);frame();assert.equal(studio.open(),false);
const before=JSON.stringify(park.getState().rewards);
$('mapButton').onclick();$('mapSearch').value='OG Walks';$('mapSearch').oninput();
assert.equal($('mapLocations').children.length,1);
$('mapGo-og-walks').onclick();frame();assert.match($('guide').textContent,/OG Walks Podcast Studio/);
park.camera.position.set(studio.point.x,1.75,studio.point.z);frame();
assert.match($('interact').textContent,/OG Walks studio/);park.interact();assert(studio.isOpen);
assert.match($('ogWalksDescription').textContent,/does not carry a live broadcast/);
assert.equal($('ogWalksConcept').href,'/reports/og-walks-studio.html');
const start=park.camera.position.clone();
park.camera.position.set(0,1.75,30);$('ogWalksSquare').onclick();assert(studio.isOpen,'out of range cannot choose directions');
park.camera.position.copy(start);$('ogWalksSquare').onclick();frame();assert(!studio.isOpen);
assert.match($('guide').textContent,/Town Square community board/);assert(park.camera.position.equals(start));
const board=park.townSquare.boardPoint;park.camera.position.set(board.x,1.75,board.z);frame();
const boardPosition=park.camera.position.clone();
assert(park.townSquare.open());$('squareOgWalks').onclick();assert(park.townSquare.isOpen,'collapsed shortcut is inert');
$('squareDirections').open=true;$('squareOgWalks').onclick();frame();
assert(!park.townSquare.isOpen);assert.match($('guide').textContent,/OG Walks Podcast Studio/);
assert(park.camera.position.equals(boardPosition));
assert.equal(JSON.stringify(park.getState().rewards),before);
for(const seat of park.townSquare.seats.slice(0,1)){
 park.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(park.seating.sit());
 assert(park.townSquare.open());$('squareDirections').open=true;$('squareOgWalks').onclick();frame();
 assert(park.seating.active);assert.match($('guide').textContent,/Stand up to continue to OG Walks/);
}
assert.equal(JSON.stringify(park.getState().rewards),before);
const report=readFileSync(new URL('../dist/reports/og-walks-studio.html',import.meta.url),'utf8');
assert.match(report,/approved studio concept artwork/);assert.doesNotMatch(report,/<script|<video|<iframe/);
console.log('PASS: OG studio and clear promenade, routes to gate, Town Square and Library, map search, optional panel and unchanged rewards.');

if(park.seating.active)park.seating.stand();
park.camera.position.set(studio.point.x,1.75,studio.point.z);frame();assert(studio.open());
const puzzle=$('ogRundown'),status=$('ogRundownStatus'),swap=i=>$('ogRundownSwap-'+i).onclick();
const original=status.textContent,orders=new Set();let ready=0;
assert(!puzzle.open);swap(0);assert.equal(status.textContent,original);
puzzle.open=true;
for(let i=0;i<6;i++){
 const order=$('ogRundownOrder').children.map(li=>li.textContent);
 orders.add(order.join(','));
 assert(status.textContent.includes(order.join(', ')));
 const solved=order.join(',')==='Park walk,Guest interview,Closing note';
 assert.equal(status.textContent.includes('Ready to rehearse'),solved);
 if(solved)ready++;
 swap(i%2);
}
assert.equal(orders.size,6);assert.equal(ready,1);
swap(0);const changed=status.textContent;assert.notEqual(changed,original);
park.camera.position.set(0,1.75,30);swap(1);assert.equal(status.textContent,changed);
$('ogWalksClose').onclick();swap(1);assert.equal(status.textContent,changed);
park.camera.position.set(studio.point.x,1.75,studio.point.z);frame();assert(studio.open());
assert(!puzzle.open);assert.equal(status.textContent,original);
assert.match($('ogRundownCredit').textContent,/@tytomiwa.*page 11/);
assert.match(report,/airtime-puzzle\.html/);assert.equal(JSON.stringify(park.getState().rewards),before);
console.log('PASS: OG practice schedule checks all six orders, guards closed/distant controls, resets on reopening and preserves rewards.');
