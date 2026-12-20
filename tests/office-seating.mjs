import {frame} from './school-seating.mjs';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {createRewards} from '../dist/rewards-core.js';
import {createNavigator} from '../dist/navigation-core.js';
const a=window.krownlandia,$=s=>document.querySelector(s),office=a.officeGarden,button=$('#seatOfficeBoard'),planner=createNavigator(a.blocked);frame();
assert(button.hidden);assert.equal(button.onclick(),false);assert.equal(office.open(),false);const points=a.getState().rewards.points;
$('#officeProject-library').onclick();assert(!a.getState().rewards.done.includes('office-idea'));
const destinations=[['library',a.library.deskPoint],['square',a.townSquare.boardPoint],['produce',a.produceGarden.boardPoint]];
for(const [i,seat]of office.seats.entries()){
 a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());frame();const position=a.camera.position.clone();assert(!button.hidden);
 $('#mapButton').onclick();frame();assert.equal(button.onclick(),false);$('#mapClose').onclick();frame();$('#seatViewOptions').open=true;
 assert(button.onclick());frame();assert(office.isOpen);assert(!$('#seatViewOptions').open);assert.equal(button.onclick(),false);assert($('#officeProjectVisit').hidden);assert(a.seating.active);assert(a.camera.position.equals(position));
 const [id,p]=destinations[i];$('#officeProject-'+id).onclick();assert(a.getState().rewards.done.includes('office-idea'));assert($('#officeProjectDetail').textContent.includes(i?'@lisachandler':'@Jauregui9821'));assert(!$('#officeProjectVisit').hidden);assert(planner.route(seat.approach,p).length);
 $('#officeProjectVisit').onclick();frame();assert(!office.isOpen);assert(a.seating.active);assert(a.camera.position.equals(position));assert(button.onclick());frame();assert($('#officeProjectVisit').hidden,'stale project selection clears on reopening');$('#officeGardenClose').onclick();frame();a.seating.stand();frame();assert(!a.blocked(a.camera.position.x,a.camera.position.z));assert(button.hidden);assert($('#guide').textContent.includes(p.name));
}
assert.equal(a.getState().rewards.points,points);assert(createRewards(localStorage).state().done.includes('office-idea'));
const other=a.school.seats[0];a.camera.position.set(other.approach.x,1.75,other.approach.z);frame();assert(a.seating.sit());frame();assert(button.hidden);assert.equal(office.open(),false);a.seating.stand();
a.camera.position.set(office.boardPoint.x,1.75,office.boardPoint.z);frame();assert(office.open());assert.equal(office.open(),false);$('#officeGardenClose').onclick();
console.log('PASS: three office chairs, anchored project reading and directions, source credits, saved task without automatic points, fresh selection, modal/remote guards and standing-board access.');


const garden=a.scene.getObjectByName('Community Office Garden');
const matrix=new T.Matrix4(),pos=new T.Vector3(),oldPos=new T.Vector3();
const depths=[-12,-21.7],planterDepths=[-10,-15];
const plants=i=>planterDepths.flatMap(z=>i.map(n=>[16.6+Math.sin(n)*.1,.85,z+Math.cos(n)*.22]));
for(const [name,positions,color] of [
 ['arch posts',depths.flatMap(z=>[12.6,16.8].map(x=>[x,1.3,z])),'fff5e3'],
 ['arch crowns',depths.map(z=>[0,0,z]),'fff5e3'],
 ['roof ribs',[12.6,14.7,16.8].map(x=>[x,3.56,-18.5]),'fff5e3'],
 ['planter boxes',planterDepths.map(z=>[16.6,.35,z]),'956c48'],
 ['greenery',plants([0,2,4]),'427752'],['pink blooms',plants([1,3]),'e68caf']
]){
 const batch=garden.getObjectByName('Office Garden '+name);
 assert(batch?.isInstancedMesh&&batch.boundingSphere&&batch.castShadow&&batch.receiveShadow);
 assert.equal(batch.count,positions.length);assert.equal(batch.material.color.getHexString(),color);
 for(const [i,xyz] of positions.entries()){
  batch.getMatrixAt(i,matrix);pos.setFromMatrixPosition(matrix);
  assert(pos.distanceTo(new T.Vector3(...xyz))<1e-5);
 }
}
const crowns=garden.getObjectByName('Office Garden arch crowns'),positions=crowns.geometry.attributes.position;
for(const [i,z] of depths.entries()){
 const points=Array.from({length:25},(_,n)=>{const a=n*Math.PI/24;return new T.Vector3(14.7+Math.cos(a)*2.1,2.6+Math.sin(a)*.8,z);});
 const original=new T.TubeGeometry(new T.CatmullRomCurve3(points),32,.14,8,false);
 crowns.getMatrixAt(i,matrix);
 for(let j=0;j<positions.count;j++){
  pos.fromBufferAttribute(positions,j).applyMatrix4(matrix);oldPos.fromBufferAttribute(original.attributes.position,j);
  assert(pos.distanceTo(oldPos)<1e-5);
 }
 original.dispose();
}
for(const z of planterDepths){assert(a.blocked(16.6,z));assert(!a.blocked(14.7,z));}
console.log('PASS: six Office Garden batches preserve 21 placements, arch shapes, shadow settings and clear planter aisle.');
