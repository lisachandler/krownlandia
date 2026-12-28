import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installCoffeeScene} from '../dist/coffee-scene.js';
const scene=new T.Scene(),camera=new T.PerspectiveCamera();
const texture=new T.Texture(),nameSign=new T.Mesh(new T.PlaneGeometry(10.3,.65),new T.MeshStandardMaterial({map:texture}));
const slogan=new T.Mesh(new T.PlaneGeometry(8.8,.28),new T.MeshStandardMaterial({map:texture}));scene.add(nameSign,slogan);
const update=installCoffeeScene({scene,camera,nameSign,slogan});
const machine=scene.getObjectByName('Cafe espresso machine'),tray=scene.getObjectByName('Cafe cup and saucer tray');
const traySlots=Array.from({length:8},(_,i)=>[-.35+i*.1,.096,.33]);
const originalPair=(x,y,z)=>[[-x,y,z],[x,y,z]];
const expected=[
 [machine,'Drip tray slots',new T.BoxGeometry(.025,.006,.25),'201b23',traySlots],
 [machine,'Brew heads',new T.CylinderGeometry(.1,.08,.1,16),'bdc5c9',originalPair(.22,.265,.3)],
 [machine,'Brew handles',new T.CylinderGeometry(.027,.027,.23,12),'201b23',originalPair(.22,.26,.43),Math.PI/2],
 [machine,'Brew spouts',new T.CylinderGeometry(.018,.018,.07,10),'bdc5c9',originalPair(.22,.19,.32)],
 [machine,'Brew buttons',new T.CylinderGeometry(.037,.037,.015,16),'f18ab9',originalPair(.22,.55,.287),Math.PI/2],
 [machine,'Machine feet',new T.CylinderGeometry(.04,.04,.1,12),'201b23',originalPair(.37,.05,0)],
 [tray,'Tray saucers',new T.CylinderGeometry(.19,.19,.025,24),'ffe7d4',originalPair(.23,.052,0)],
 [tray,'Tray cups',new T.CylinderGeometry(.12,.09,.19,24,1,true),'f18ab9',originalPair(.23,.16,0)],
 [tray,'Tray coffee',new T.CylinderGeometry(.107,.107,.008,24),'482c20',originalPair(.23,.246,0)],
 [tray,'Tray cup handles',new T.TorusGeometry(.06,.014,8,16),'f18ab9',[[-.1,.16,0],[.36,.16,0]],0,Math.PI/2]
];
const actual=new T.Matrix4(),pose=new T.Object3D();
for(const [group,name,geometry,color,positions,rx=0,ry=0] of expected){
 const mesh=group.getObjectByName(name);
 assert(mesh?.isInstancedMesh&&mesh.castShadow&&mesh.receiveShadow&&mesh.boundingBox&&mesh.boundingSphere,name);
 assert.equal(mesh.count,positions.length,name);
 assert.equal(mesh.geometry.type,geometry.type,name);
 assert.deepEqual(mesh.geometry.parameters,geometry.parameters,name);
 assert.equal(mesh.material.color.getHexString(),color,name);
 for(const [i,position] of positions.entries()){
  pose.position.fromArray(position);pose.rotation.set(rx,ry,0);pose.updateMatrix();
  mesh.getMatrixAt(i,actual);
  assert(actual.elements.every((n,j)=>Math.abs(n-pose.matrix.elements[j])<1e-6),name+' '+i);
 }
}
assert.equal(machine.children.length,13);
assert.equal(tray.children.length,5);
console.log('PASS: 26 repeated counter pieces use ten batches with the original geometry, transforms, colors, shadows and bounds.');

const entrance=scene.getObjectByName('Cafe entrance light'),interior=scene.getObjectByName('Cafe warm interior light');
camera.position.set(24,1.75,-10);const before=camera.position.clone();
for(const mix of [0,.5,1,.5,0]){update(1000,null,mix);assert.equal(nameSign.material.emissiveIntensity,.8*mix);assert.equal(slogan.material.emissiveIntensity,.65*mix);assert.equal(entrance.intensity,12*mix);assert.equal(interior.intensity,14+10*mix);assert(camera.position.equals(before));}
assert.equal(nameSign.material.emissiveMap,texture);assert(!entrance.castShadow);assert.equal(entrance.distance,8);
camera.position.set(0,1.75,100);update(2000,null,1);assert.equal(entrance.intensity,0);assert.equal(interior.intensity,0);assert.equal(nameSign.material.emissiveIntensity,.8);
camera.position.set(24,1.75,-18);update(2500,{serial:1,name:'The Pink Latte'},1);assert(scene.getObjectByName('Served coffee').visible);assert.equal(entrance.intensity,12);
console.log('PASS: sign and entrance fade through day/dusk/night, distance cutoff, preserved camera and drink service, no added shadow light. GPU appearance is not covered.');

scene.updateMatrixWorld(true);assert(machine&&tray);for(const object of [machine,tray]){const bounds=new T.Box3().setFromObject(object);assert(bounds.min.y>=1.39);assert(bounds.min.x>24.8&&bounds.max.x<28);assert(bounds.min.z>-20.7&&bounds.max.z<-19.3);}const machineBounds=new T.Box3().setFromObject(machine);assert(!machineBounds.containsPoint(new T.Vector3(24,1.7,-19.5)),'Drink handoff stays clear');update(3500,{serial:2,name:'Espresso'},1);assert(scene.getObjectByName('Served coffee').visible);assert.equal(scene.getObjectByName('Served coffee').scale.x,.72);console.log('PASS: detailed machine and cup tray sit on the counter, leave the handoff clear, and preserve espresso service.');

let writes=0;
for(const [object,key] of [[entrance,'intensity'],[interior,'intensity'],[nameSign.material,'emissiveIntensity'],[slogan.material,'emissiveIntensity']]){
 let value=object[key];
 Object.defineProperty(object,key,{get(){return value;},set(next){writes++;value=next;},configurable:true});
}
const normalHypot=Math.hypot;let ranges=0;
Math.hypot=(...args)=>{ranges++;return normalHypot(...args);};
try {
 for(let i=0;i<60;i++)update(3600+i,null,1);
 assert.equal(writes,0);
 assert.equal(ranges,60,'only barista proximity still runs on each stationary frame');
 camera.position.z=-49;
 update(4000,null,1);
 assert.equal(entrance.intensity,0);assert.equal(interior.intensity,0);
 assert.equal(writes,2);
 camera.position.z=-45;
 update(4100,null,1);
 assert.equal(entrance.intensity,0);assert.equal(interior.intensity,24);
 update(4200,null,.5);
 assert.equal(interior.intensity,19);assert.equal(nameSign.material.emissiveIntensity,.4);
 assert.equal(entrance.intensity,0);
} finally {Math.hypot=normalHypot;}
console.log('PASS: stationary café lighting avoids repeat writes and range checks while moving and fading still update independently.');
