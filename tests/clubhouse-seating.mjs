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

const {Object3D}=await import('../dist/vendor/three.module.js');
const branch=tree.getObjectByName('Clubhouse canopy branches'),crown=tree.getObjectByName('Clubhouse canopy crowns'),posts=tree.getObjectByName('Clubhouse entrance posts');
assert.deepEqual([branch.count,crown.count,posts.count],[7,7,2]);
assert.deepEqual([branch.geometry.parameters.radiusTop,branch.geometry.parameters.radiusBottom,branch.geometry.parameters.height,branch.geometry.parameters.radialSegments],[.5,1,7,9]);
assert.deepEqual([crown.geometry.parameters.radius,crown.geometry.parameters.detail],[5.6,2]);
assert.deepEqual([posts.geometry.parameters.radiusTop,posts.geometry.parameters.radiusBottom,posts.geometry.parameters.height,posts.geometry.parameters.radialSegments],[.28,.4,4,12]);
assert.equal(branch.material,wall.material);
assert([branch,crown,posts].every(mesh=>mesh.isInstancedMesh&&mesh.castShadow&&mesh.receiveShadow&&mesh.boundingBox&&mesh.boundingSphere));
const originalPose=new Object3D();
function assertPose(batch,index){
 originalPose.updateMatrix();
 batch.getMatrixAt(index,matrix);
 assert.deepEqual(matrix.elements,originalPose.matrix.elements.map(Math.fround));
 assert(batch.boundingSphere.containsPoint(point.setFromMatrixPosition(matrix)));
}
for(let j=0;j<7;j++){
 const angle=j*Math.PI*2/7;
 originalPose.position.set(-30+Math.sin(angle)*4,10.7,151+Math.cos(angle)*4);
 originalPose.rotation.set(Math.cos(angle)*.65,0,Math.sin(angle)*-.65);originalPose.scale.set(1,1,1);assertPose(branch,j);
 originalPose.position.set(-30+Math.sin(angle)*4.2,14.3+(j%3)*.8,151+Math.cos(angle)*4.2);
 originalPose.rotation.set(0,0,0);originalPose.scale.set(1,.62,1);assertPose(crown,j);
}
originalPose.scale.set(1,1,1);
for(const [j,x] of [-32.4,-27.6].entries()){originalPose.position.set(x,2,158.4);assertPose(posts,j);}
console.log('PASS: all 16 canopy and entrance decorations retain geometry, poses, shadows and bounds in three shared meshes.');
