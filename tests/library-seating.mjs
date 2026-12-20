import {frame} from './school-seating.mjs';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {createRewards} from '../dist/rewards-core.js';
const a=window.krownlandia,$=s=>document.querySelector(s),button=$('#seatLibraryReading');frame();
assert(button.hidden);assert.equal(button.onclick(),false);assert.equal(a.library.open(),false);const points=a.getState().rewards.points;
for(const [i,seat]of a.library.seats.entries()){
 a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());frame();assert(!button.hidden);const position=a.camera.position.clone();
 $('#mapButton').onclick();frame();assert.equal(button.onclick(),false);$('#mapClose').onclick();frame();
 $('#seatViewOptions').open=true;assert(button.onclick());frame();assert(a.library.isOpen);assert(a.seating.active);assert(a.camera.position.equals(position));assert(!$('#seatViewOptions').open);assert.equal(button.onclick(),false);
 if(i===0){assert($('#libraryClaim').disabled);$('#libraryClaim').onclick();assert.equal(a.library.collection().length,0);}
 if(i===2){assert(!$('#libraryClaim').disabled);$('#libraryClaim').onclick();$('#libraryClaim').onclick();assert.equal(a.library.collection().length,1);}
 $('#libraryClose').onclick();frame();assert(a.seating.active);assert(a.camera.position.equals(position));a.seating.stand();frame();assert(!a.blocked(a.camera.position.x,a.camera.position.z));assert(button.hidden);
}
assert.equal(a.library.progress().count,3);assert.equal(a.getState().rewards.points,points);assert(createRewards(localStorage).state().done.includes('library-read'));
const other=a.school.seats[0];a.camera.position.set(other.approach.x,1.75,other.approach.z);frame();assert(a.seating.sit());frame();assert(button.hidden);assert.equal(a.library.open(),false);a.seating.stand();
console.log('PASS: two library chairs and two terrace benches support anchored reading, unread-page continuation, modal guards, explicit one-time bookmark, saved progress, safe standing and unrelated-seat exclusion.');


const libraryRoot=window.krownlandia.scene.getObjectByName('Library of Alexandria');
const expectedBooks=Array.from({length:4},()=>[]),expectedShelves=[];
for(const x of [25.5,34.5])for(let row=0;row<3;row++){
 expectedShelves.push([x,.6+row,30.6,1]);
 for(let i=0;i<12;i++)expectedBooks[(i+row)%4].push([x-2.2+i*.39,1+row,30.65,.55+(i%3)*.09]);
}
const matrix=new T.Matrix4(),position=new T.Vector3();
for(const [name,color,expected] of [
 ['shelf boards','d4ad54',expectedShelves],
 ...['214e71','a64a53','5c7256','c29a4e'].map((color,i)=>['book spines '+i,color,expectedBooks[i]])
]){
 const batch=libraryRoot.getObjectByName('Alexandria '+name);
 assert(batch?.isInstancedMesh&&batch.boundingSphere&&batch.castShadow&&batch.receiveShadow);
 assert.equal(batch.count,expected.length);assert.equal(batch.material.color.getHexString(),color);
 for(const [i,[x,y,z,height]] of expected.entries()){
  batch.getMatrixAt(i,matrix);position.setFromMatrixPosition(matrix);
  assert(position.distanceTo(new T.Vector3(x,y,z))<1e-5);
  assert(Math.abs(matrix.elements[5]-height)<1e-5);
 }
}
assert.equal(new Set(libraryRoot.children.filter(o=>o.name.startsWith('Alexandria book spines')).map(o=>o.geometry)).size,1);
console.log('PASS: all 72 book spines and six shelf boards share five meshes with unchanged sizes, placements, colors and shadows.');
