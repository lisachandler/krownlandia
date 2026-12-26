import {frame} from './school-seating.mjs';
import assert from 'node:assert/strict';
import {createRewards} from '../dist/rewards-core.js';
const a=window.krownlandia,$=s=>document.querySelector(s),button=$('#seatClubhouseBoard');frame();
assert(button.hidden);assert.equal(button.onclick(),false);assert.equal(a.clubhouse.open(),false);const points=a.getState().rewards.points;
for(const seat of a.clubhouse.seats){
 a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());frame();assert(!button.hidden);const position=a.camera.position.clone();
 $('#mapButton').onclick();frame();assert.equal(button.onclick(),false);$('#mapClose').onclick();frame();
 $('#seatViewOptions').open=true;assert(button.onclick());frame();assert(a.clubhouse.isOpen);assert(a.seating.active);assert(a.camera.position.equals(position));assert(!$('#seatViewOptions').open);assert.equal(button.onclick(),false);
 $('#clubhouseTopic-care').onclick();assert(a.getState().rewards.done.includes('clubhouse-board'));
 $('#clubhouseWalk-tram').onclick();frame();assert(!a.clubhouse.isOpen);assert(a.seating.active);assert(a.camera.position.equals(position));assert(!a.tram.active);
 assert(button.onclick());frame();$('#clubhouseClose').onclick();frame();assert(a.seating.active);assert(a.camera.position.equals(position));a.seating.stand();frame();assert(!a.blocked(a.camera.position.x,a.camera.position.z));assert(button.hidden);
}
assert.equal(a.getState().rewards.points,points);assert(createRewards(localStorage).state().done.includes('clubhouse-board'));
const other=a.school.seats[0];a.camera.position.set(other.approach.x,1.75,other.approach.z);frame();assert(a.seating.sit());frame();assert(button.hidden);assert.equal(a.clubhouse.open(),false);a.seating.stand();
console.log('PASS: four Clubhouse chairs, anchored reading and directions, modal guard, saved task without automatic points, safe standing and unrelated-seat exclusion.');

const {Matrix4,Vector3}=await import('../dist/vendor/three.module.js');
const tree=a.scene.getObjectByName('Krownlandia Clubhouse · giant tree');
const wall=tree.getObjectByName('Clubhouse trunk walls'),ridge=tree.getObjectByName('Clubhouse bark ridges');
assert.equal(wall.count,29);assert.equal(ridge.count,29);
assert.deepEqual([wall.geometry.parameters.width,wall.geometry.parameters.height,wall.geometry.parameters.depth],[1.65,6.3,1]);
assert.deepEqual([ridge.geometry.parameters.radiusTop,ridge.geometry.parameters.radiusBottom,ridge.geometry.parameters.height],[.12,.2,6.4]);
assert([wall,ridge].every(batch=>batch.isInstancedMesh&&batch.castShadow&&batch.receiveShadow&&batch.boundingSphere));
let i=0;
const matrix=new Matrix4(),point=new Vector3();
for(let step=0;step<32;step++){
 const angle=step*Math.PI/16;if(Math.cos(angle)>.94)continue;
 const x=-30+Math.sin(angle)*7.6,z=151+Math.cos(angle)*7.6;
 const expectedWall=new Matrix4().makeRotationY(angle).setPosition(x,3.15,z);
 const expectedRidge=new Matrix4().makeTranslation(-30+Math.sin(angle)*8.12,3.2,151+Math.cos(angle)*8.12);
 for(const [mesh,expected] of [[wall,expectedWall],[ridge,expectedRidge]]){
  mesh.getMatrixAt(i,matrix);
  assert.deepEqual(matrix.elements,expected.elements.map(Math.fround));
  assert(mesh.boundingSphere.containsPoint(point.setFromMatrixPosition(matrix)));
 }
 assert(a.blocked(x,z));i++;
}
assert(!a.blocked(-30,158.6),'main trunk opening is still walkable');
console.log('PASS: all 58 trunk parts keep their exact placements, shadows and walkable entrance in two shared meshes.');
