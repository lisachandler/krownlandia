import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {frame} from './school-seating.mjs';
import {createNavigator} from '../dist/navigation-core.js';

const park=window.krownlandia,office=park.terrakinn,$=id=>document.querySelector('#'+id);
assert(park.scene.getObjectByName('Terrakinn entrance sign'));
assert(park.scene.getObjectByName('Office directory sign'));
const points=[{x:0,z:30},park.townSquare.podcast.point,park.townSquare.boardPoint,park.officeGarden.boardPoint];
const nav=createNavigator(park.blocked,{staticEdges:true});
for(const p of points)for(const [start,end] of [[p,office.point],[office.point,p]]){
 const route=nav.route(start,end);
 assert(route.length>1,end.name??JSON.stringify(end));
 assert(nav.clear(route.at(-1),end));
}
for(const dx of [-.75,0,.75])assert(nav.clear({x:office.point.x+dx,z:36},{x:office.point.x+dx,z:office.point.z}),'level unobstructed entrance');
assert(park.blocked(-16.05,34.2)&&park.blocked(-11.18,32),'walls block movement');
const progress=JSON.stringify(park.getState().rewards);
park.camera.position.set(0,1.75,30);frame();assert(!office.open());
$('mapButton').onclick();$('mapSearch').value='Terrakin';$('mapSearch').oninput();
assert.equal($('mapLocations').children.length,1);
$('mapGo-terrakinn-office').onclick();frame();assert.match($('guide').textContent,/Terrakinn Office/);
park.camera.position.set(office.point.x,1.75,office.point.z);frame();
assert.match($('interact').textContent,/Terrakinn office directory/);
park.interact();assert(office.isOpen);
assert.equal(document.activeElement,$('terrakinnClose'));
assert.equal($('terrakinnRead').href,'/reports/terrakinn-office.html');
park.camera.position.set(0,1.75,30);$('terrakinnWalk').onclick();assert(office.isOpen);
park.camera.position.set(office.point.x,1.75,office.point.z);
const start=park.camera.position.clone();$('terrakinnWalk').onclick();frame();
assert(!office.isOpen);assert(park.camera.position.equals(start));
assert.match($('guide').textContent,/OG Walks Podcast Studio/);
assert.equal(JSON.stringify(park.getState().rewards),progress);
const profile=readFileSync(new URL('../dist/reports/terrakinn-office.html',import.meta.url),'utf8');
assert.match(profile,/@lisachandler.*animatronics, robotics and virtual worlds/);
assert.match(profile,/The Terrakinn logo is available in the hosted edition/);
assert.doesNotMatch(profile,/<script|<iframe/);
for(const page of ['reading-shelf','og-walks-studio']){
 assert.match(readFileSync(new URL('../dist/reports/'+page+'.html',import.meta.url),'utf8'),/href="terrakinn-office.html"/);
}
console.log('PASS: Terrakinn entrance, two-way paths, search and directory, text fallback and unchanged rewards.');
