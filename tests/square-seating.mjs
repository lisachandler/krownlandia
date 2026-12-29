import {frame} from './school-seating.mjs';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {createRewards} from '../dist/rewards-core.js';
const a=window.krownlandia,$=s=>document.querySelector(s),square=a.townSquare,button=$('#seatSquareBoard');frame();
assert(button.hidden);assert.equal(button.onclick(),false);assert.equal(square.open(),false);const points=a.getState().rewards.points;
$('#squareLights').onclick();assert(!square.lightsOn,'closed controls cannot change lighting');
for(const [i,seat]of square.seats.entries()){
 a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());frame();const position=a.camera.position.clone();assert(!button.hidden);
 $('#mapButton').onclick();frame();assert.equal(button.onclick(),false);$('#mapClose').onclick();frame();$('#seatViewOptions').open=true;
 assert(button.onclick());frame();assert(square.isOpen);assert(!$('#seatViewOptions').open);assert.equal(button.onclick(),false);assert(a.seating.active);assert(a.camera.position.equals(position));
 const lit=square.lightsOn;$('#squareLights').onclick();assert.equal(square.lightsOn,!lit);assert(a.camera.position.equals(position));
 assert.equal(a.scene.getObjectByName('Town Square stage globes').material.emissiveIntensity,square.lightsOn?2:.15);
 if(!i){assert(!a.getState().rewards.done.includes('square-welcome'));$('#squareWelcome').onclick();assert(a.getState().rewards.done.includes('square-welcome'));assert(!$('#townSquareStory').hidden);}
 if(i===2){$('#squareStage').onclick();frame();assert(!square.isOpen);assert(a.seating.active);assert(a.camera.position.equals(position));assert(button.onclick());frame();}
 $('#townSquareClose').onclick();frame();assert(a.seating.active);assert(a.camera.position.equals(position));a.seating.stand();frame();assert(!a.blocked(a.camera.position.x,a.camera.position.z));assert(button.hidden);
}
assert.equal(a.getState().rewards.points,points);assert(createRewards(localStorage).state().done.includes('square-welcome'));
const other=a.school.seats[0];a.camera.position.set(other.approach.x,1.75,other.approach.z);frame();assert(a.seating.sit());frame();assert(button.hidden);assert.equal(square.open(),false);const lit=square.lightsOn;$('#squareLights').onclick();assert.equal(square.lightsOn,lit);a.seating.stand();
a.camera.position.set(square.boardPoint.x,1.75,square.boardPoint.z);frame();assert(square.open());assert.equal(square.open(),false);$('#townSquareClose').onclick();
console.log('PASS: all four square benches, anchored welcome/light controls, modal and duplicate-open guards, saved welcome without automatic points, seated directions, safe standing and unrelated-seat exclusion.');


const planters=[[-10,42],[10,42],[-10,59],[10,59]];
const root=a.scene.getObjectByName('Krownlandia Town Square'),matrix=new T.Matrix4(),point=new T.Vector3();
for(const [name,color,positions] of [
 ['stage globes','ffe1a0',Array.from({length:5},(_,i)=>[-5.05,3.5,48+i])],
 ['planter boxes','254668',planters.map(([x,z])=>[x,.35,z])],
 ['planter trunks','80583e',planters.map(([x,z])=>[x,1.6,z])],
 ['planter canopies','46744b',planters.map(([x,z])=>[x,3,z])],
 ['planter flowers','d587a1',planters.flatMap(([x,z])=>Array.from({length:5},(_,i)=>[x+Math.sin(i)*.38,.85,z+Math.cos(i)*.38]))]
]){
 const batch=root.getObjectByName('Town Square '+name);
 assert(batch?.isInstancedMesh&&batch.castShadow&&batch.receiveShadow&&batch.boundingSphere);
 assert.equal(batch.count,positions.length);assert.equal(batch.material.color.getHexString(),color);
 for(const [i,xyz] of positions.entries()){
  batch.getMatrixAt(i,matrix);point.setFromMatrixPosition(matrix);
  assert(point.distanceTo(new T.Vector3(...xyz))<1e-5);
 }
}
for(const [x,z] of planters)assert(a.blocked(x,z));
for(let z=40;z<=60;z+=.25)assert(!a.blocked(0,z),'clear central aisle');
console.log('PASS: five Town Square batches preserve all 37 placements, material colors, shadow flags, planter obstacles and central aisle.');

const solidChecks=[];
for(const [name,color,size,positions,solid] of [
 ['long paving borders','dcb55d',[.2,.1,20],[[-11,.19,50],[11,.19,50]],false],
 ['end paving borders','dcb55d',[22,.1,.2],[[0,.19,40],[0,.19,60]],false],
 ['aisle strips','254668',[.15,.08,20],[[-2.5,.19,50],[2.5,.19,50]],false],
 ['stage posts','dcb55d',[.14,3.7,.14],[[-5.2,1.9,47.5],[-10.8,1.9,47.5],[-5.2,1.9,52.5],[-10.8,1.9,52.5]],true],
 ['side bench seats','80583e',[.9,.2,3],[[-3.8,.62,46.5],[-3.8,.62,54],[8,.62,52]],true],
 ['side bench backs','254668',[.12,.8,3],[[-3.4,1.08,46.5],[-3.4,1.08,54],[8.4,1.08,52]],false]
]){
 const mesh=root.getObjectByName('Town Square '+name);
 assert(mesh?.isInstancedMesh&&mesh.boundingSphere&&mesh.castShadow&&mesh.receiveShadow,name);
 assert.equal(mesh.count,positions.length,name);
 const {width,height,depth}=mesh.geometry.parameters;
 assert.deepEqual([width,height,depth],size,name);
 assert.equal(mesh.material.color.getHexString(),color,name);
 positions.forEach(([x,y,z],i)=>{
  mesh.getMatrixAt(i,matrix);point.setFromMatrixPosition(matrix);
  assert(point.distanceTo(new T.Vector3(x,y,z))<1e-5,name);
  if(solid)solidChecks.push([x,z]);
 });
}
for(const [x,z] of solidChecks)assert(a.blocked(x,z));
for(const seat of square.seats)assert(!a.blocked(seat.approach.x,seat.approach.z));
console.log('PASS: six batches preserve sixteen paving, stage and bench pieces, their shadows, and the solid boundaries and approaches.');
