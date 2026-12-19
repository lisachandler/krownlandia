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
