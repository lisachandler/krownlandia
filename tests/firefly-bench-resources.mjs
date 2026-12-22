import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installFireflyBenches} from '../dist/firefly-benches.js';

let canvases=0;
const labels=[];
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas');canvases++;
 return {getContext:()=>({fillRect(){},fillText(...args){labels.push(args);}})};
}};
const scene=new T.Scene(),colliders=[];
const {seats}=installFireflyBenches({scene,colliders});
const root=scene.getObjectByName('Forest firefly viewing benches');
assert.equal(canvases,1);
assert.deepEqual(labels,[['FIREFLY WATCH · NIGHT',384,80]]);
const signs=root.children.filter(mesh=>mesh.geometry.type==='PlaneGeometry');
const boxes=root.children.filter(mesh=>mesh.geometry.type==='BoxGeometry');
assert.equal(signs.length,3);
assert.equal(boxes.length,24);
assert.equal(new Set(boxes.map(b=>b.geometry)).size,6);
assert(boxes.every(b=>b.castShadow&&b.receiveShadow));
assert(signs.every(sign=>sign.material===signs[0].material&&sign.geometry===signs[0].geometry&&sign.frustumCulled&&!sign.castShadow));
for(const [i,{x,z,approach}] of seats.entries()){
 const face=i===1?1:-1;
 assert.deepEqual(signs[i].position.toArray(),[x,1.77,z-face*.4]);
 assert.deepEqual(approach,{x,z:z+face*1.4});
 assert.deepEqual(colliders[i],{x,z,w:1.7,d:.75});
}
console.log('PASS: one sign texture and six box geometries serve three locally culled benches with unchanged sign and approach positions.');
