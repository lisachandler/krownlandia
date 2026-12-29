import {frame} from './school-seating.mjs';
import assert from 'node:assert/strict';
const a=window.krownlandia, $=s=>document.querySelector(s);
const geometries=new Map(),colors=new Map(),signs=new Set();
let meshes=0;
assert.equal(a.lounges.spots.length,23);
for(const spot of a.lounges.spots){
 const group=a.scene.getObjectByName(spot.name);
 assert.deepEqual(group.position.toArray(),[spot.x,0,spot.z]);
 assert.equal(spot.treat.parent,group);
 assert.equal(spot.treat.visible,false);
 const floor=group.children[0],bench=group.children[1],sign=group.children.at(-1);
 assert.deepEqual(floor.position.toArray(),[0,.1,0]);
 assert.deepEqual(bench.position.toArray(),[0,.57,-1.1]);
 assert.equal(bench.material.color.getHexString(),spot.color.slice(1));
 assert.deepEqual(sign.position.toArray(),[0,2.35,-1.45]);
 assert(sign.material.map?.isCanvasTexture);
 signs.add(sign.material.map);
 group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  meshes++;
  const key=mesh.geometry.type+JSON.stringify(mesh.geometry.parameters);
  if(geometries.has(key))assert.equal(mesh.geometry,geometries.get(key),key);
  else geometries.set(key,mesh.geometry);
  if(!mesh.material.map){
   const color=mesh.material.color.getHexString();
   if(colors.has(color))assert.equal(mesh.material,colors.get(color),color);
   else colors.set(color,mesh.material);
  }
  assert.equal(mesh.castShadow,mesh.parent===group);
  assert.equal(mesh.receiveShadow,mesh.parent===group);
 });
}
assert.equal(signs.size,23,'every lounge retains its own sign texture');
assert(geometries.size<meshes/10,'identical geometry should be reused across lounges');
const [first,other]=a.lounges.spots;
const before=JSON.stringify(a.getState().rewards);
a.camera.position.set(first.x,1.75,first.z+1.1);frame();
assert(a.lounges.open(first));$('#loungeSnack').onclick();
assert(first.treat.visible);assert(!other.treat.visible);
assert.equal(JSON.stringify(a.getState().rewards),before);
$('#loungeClose').onclick();
console.log(`PASS: ${meshes} lounge meshes use ${geometries.size} shared geometries and ${colors.size} color materials; unique signs, transforms, shadows, independent snacks and unchanged rewards.`);
