import {frame} from './school-seating.mjs';
import assert from 'node:assert/strict';
import {createNavigator} from '../dist/navigation-core.js';
const a=window.krownlandia,$=s=>document.querySelector(s),button=$('#seatGardenNotes'),garden=a.produceGarden;
const progress=JSON.stringify(a.getState().rewards);frame();assert(button.hidden);assert.equal(button.onclick(),false);
for(const seat of garden.seats){
 a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());frame();const position=a.camera.position.clone();assert(!button.hidden);
 $('#mapButton').onclick();frame();assert.equal(button.onclick(),false);$('#mapClose').onclick();frame();
 assert(button.onclick());frame();assert(!$('#produceNotes').open);assert($('#produceWater').hidden);assert(!$('#produceFindWater').hidden);assert.equal(button.onclick(),false);
 for(const [crop,word]of [['carrots','orange'],['tomatoes','red'],['greens','rounded']]){$('#produceCrop-'+crop).onclick();assert($('#produceNote').textContent.includes(word));}
 $('#produceWater').onclick();assert(!garden.watered);assert.equal(JSON.stringify(a.getState().rewards),progress);assert(a.camera.position.equals(position));
 assert(createNavigator(a.blocked).route(seat.approach,garden.boardPoint));$('#produceFindWater').onclick();frame();assert(!garden.isOpen);assert(a.seating.active);assert(a.camera.position.equals(position));
 assert(button.onclick());assert($('#produceNote').textContent.includes('rounded'));$('#produceClose').onclick();frame();a.seating.stand();frame();assert(!a.blocked(a.camera.position.x,a.camera.position.z));assert(button.hidden);assert($('#guide').textContent.includes('watering bench'));
}
a.camera.position.set(garden.boardPoint.x,1.75,garden.boardPoint.z);frame();assert(garden.open());assert(!$('#produceWater').hidden);assert($('#produceFindWater').hidden);$('#produceWater').onclick();assert(garden.watered);const done=JSON.stringify(a.getState().rewards);$('#produceWater').onclick();assert.equal(JSON.stringify(a.getState().rewards),done);assert.equal(a.getState().rewards.points,JSON.parse(progress).points);$('#produceClose').onclick();frame();
const other=a.school.seats[0];a.camera.position.set(other.approach.x,1.75,other.approach.z);frame();assert(a.seating.sit());frame();assert(button.hidden);assert.equal(garden.open(),false);a.seating.stand();
console.log('PASS: both garden benches, anchored notes, retained crop choice, modal guards, no remote watering, reachable care bench, explicit one-time watering and unrelated-seat exclusion.');
const {Matrix4, Vector3, Quaternion, Euler}=await import('../dist/vendor/three.module.js');
const batches=a.scene.getObjectByName('Community Produce Garden').children.filter(mesh=>mesh.name==='Produce Garden plant batch');
assert.deepEqual(batches.map(mesh=>mesh.count),[9,27,9,9,9,9]);
assert(batches.every(mesh=>mesh.isInstancedMesh&&mesh.castShadow&&mesh.receiveShadow&&mesh.boundingSphere));
const m=new Matrix4(),position=new Vector3(),rotation=new Quaternion(),scale=new Vector3();
for(const [group,i,x,y,z,tilt,height] of [[0,0,-45.25,.88,44.2,0,1],[1,0,-45.32,1.17,44.2,-.35,1],[2,0,-37.25,1.3,44.2,0,1],[3,0,-37.25,1.3,44.2,0,1],[4,0,-37.08,1.35,44.33,0,1],[5,8,-42.75,1,51.8,0,.65]]){
 batches[group].getMatrixAt(i,m);m.decompose(position,rotation,scale);
 assert(position.distanceTo(new Vector3(x,y,z))<1e-5);
 assert(Math.abs(new Euler().setFromQuaternion(rotation).z-tilt)<1e-5);
 assert(scale.distanceTo(new Vector3(1,height,1))<1e-5);
}
console.log('PASS: 72 plant pieces use six shared meshes with original representative poses and shadows.');

const produce=a.scene.getObjectByName('Community Produce Garden');
for(const [name,dimensions,positions] of [
 ['Raised beds',[4,.65,3],[[-44,.42,45],[-36,.42,45],[-44,.42,51]]],
 ['Bed soil',[3.7,.08,2.7],[[-44,.77,45],[-36,.77,45],[-44,.77,51]]],
 ['Sign posts',[.15,3.1,.15],[[-46,1.55,40],[-34,1.55,40]]],
 ['Care table legs',[.12,1,.7],[[-38,.5,51],[-36,.5,51]]],
 ['Bench seats',[3,.2,.85],[[-44,.6,56],[-35,.6,56]]],
 ['Bench backs',[3,.8,.12],[[-44,1.05,56.4],[-35,1.05,56.4]]],
]){
 const mesh=produce.getObjectByName('Produce Garden · '+name);
 assert(mesh.isInstancedMesh&&mesh.castShadow&&mesh.receiveShadow);
 assert.equal(mesh.count,positions.length);
 assert.deepEqual(['width','height','depth'].map(k=>mesh.geometry.parameters[k]),dimensions);
 for(const [i,xyz] of positions.entries()){
  mesh.getMatrixAt(i,m);
  assert.deepEqual(m.elements,new Matrix4().makeTranslation(...xyz).elements.map(Math.fround));
  assert(mesh.boundingSphere.containsPoint(new Vector3(...xyz)));
 }
}
for(const [x,z] of [[-44,45],[-36,45],[-44,51],[-46,40],[-34,40],[-44,56],[-35,56]])assert(a.blocked(x,z));
console.log('PASS: six fixture batches preserve all 14 dimensions and placements, shadows and garden obstacles.');
