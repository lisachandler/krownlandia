import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.js';

// Evaluate the authored garden section, with real Three geometry and captured placement fixtures.
const source=readFileSync('dist/world.js','utf8').split('// Garden trees and flowering beds, seeded for stable placement.')[1].split('// Eastern discovery pond and pin, western gardener.')[0];
const scene=new T.Scene(),colliders=[],flowers=[],beds=[];
const materials=['wood','leaf','trim','white'].map(name=>new T.MeshStandardMaterial({name}));
const [wood,leaf,trim,white]=materials;
const mat=color=>new T.MeshStandardMaterial({color});
const box=(...args)=>{beds.push(args.slice(0,6));if(args[7])colliders.push({x:args[0],z:args[2],w:args[3]/2+.4,d:args[5]/2+.4});};
const sphere=(x,y,z,r,m)=>flowers.push([x,y,z,r,m.color.getHex()]);
const result=new Function('T','scene','colliders','wood','leaf','trim','white','mat','box','sphere',source+'\nreturn seed;')(T,scene,colliders,wood,leaf,trim,white,mat,box,sphere);

// Original v668 garden formulas and random sequence, before the instance conversion.
let seed=42;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const expected=new Map(),oldColliders=[],oldFlowers=[],oldBeds=[];
for(let i=0;i<65;i++){
 const s=i%2?-1:1,x=s*(14+rand()*35),z=24-rand()*117;
 if((Math.abs(z+18)<10&&Math.abs(x)<33)||(x<-18&&z<-30&&z>-75)||(x>35&&z<-15&&z>-38)||(x>27&&z<-43&&z>-77))continue;
 const h=3+rand()*4,key=Math.floor(x/40)+','+Math.floor(z/40);
 for(const part of ['trunks','canopies'])if(!expected.has(key+' '+part))expected.set(key+' '+part,[]);
 expected.get(key+' trunks').push({position:[x,h/2,z],geometry:new T.CylinderGeometry(.23,.23,h,32),scale:[1,1,1]});
 for(let j=0;j<3;j++)expected.get(key+' canopies').push({position:[x+(rand()-.5)*1.3,h+j*.6,z],geometry:new T.SphereGeometry(1.6+rand(),16,12),scale:[1,1.1,1]});
 oldColliders.push({x,z,r:.6});
}
for(let s of [-1,1])for(let z=5;z>-75;z-=11){
 if(z<-24&&z>-47)continue;
 oldBeds.push([s*10,.25,z,4,.5,6],[s*10,.55,z,3.7,.12,5.7]);
 oldColliders.push({x:s*10,z,w:2.4,d:3.4});
 for(let i=0;i<18;i++){const x=s*10+(rand()-.5)*3.5,zz=z+(rand()-.5)*5.5;
 oldFlowers.push([x,.8+rand()*.2,zz,.18,[0xef6e9c,0xf6ce57,0x9271c8,0xffffff][i%4]]);}
}
assert.equal(result,seed);
assert.deepEqual(colliders,oldColliders);
assert.deepEqual(flowers,oldFlowers);
assert.deepEqual(beds,oldBeds);
assert.equal(scene.children.length,expected.size);
assert.equal(new Set(scene.children.map(m=>m.geometry)).size,2);
const matrix=new T.Matrix4(),original=new T.Vector3(),actual=new T.Vector3();
let pieces=0;
for(const batch of scene.children){
 const key=batch.name.replace('Garden trees ','');
 const entries=expected.get(key);assert(entries,key);assert.equal(batch.count,entries.length);
 assert(batch.isInstancedMesh&&batch.castShadow&&batch.receiveShadow&&batch.frustumCulled);
 assert.equal(batch.material,key.endsWith('trunks')?wood:leaf);
 assert(batch.boundingBox&&batch.boundingSphere);
 for(const [i,entry] of entries.entries()){
  batch.getMatrixAt(i,matrix);pieces++;
  const old=entry.geometry.attributes.position,now=batch.geometry.attributes.position;
  assert.equal(now.count,old.count);
  for(let j=0;j<old.count;j++){
   original.fromBufferAttribute(old,j).multiply(new T.Vector3(...entry.scale)).add(new T.Vector3(...entry.position));
   actual.fromBufferAttribute(now,j).applyMatrix4(matrix);
   assert(original.distanceTo(actual)<.00002,key+' vertex '+j);
   // Bounding sphere and box contain geometry within floating point tolerance.
   assert(batch.boundingSphere.distanceToPoint(actual)<.00002);
   assert(batch.boundingBox.distanceToPoint(actual)<.00002);
  }
 }
}
assert.equal(pieces,168);assert(scene.children.length<40);
scene.updateMatrixWorld(true);
const camera=new T.PerspectiveCamera(60,1.6,.1,40);camera.position.set(0,2,24);camera.lookAt(0,2,-15);camera.updateMatrixWorld();
const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
const visible=scene.children.filter(batch=>frustum.intersectsObject(batch));
assert(visible.length>0&&visible.length<scene.children.length);
console.log('PASS: 42 trees and 168 pieces across '+scene.children.length+' local batches; vertex equivalence, shared geometry, original flower sequence, collisions and local frustum exclusion.');
