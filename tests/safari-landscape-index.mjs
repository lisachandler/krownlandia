import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {enrichSafariLandscape} from '../dist/safari-landscape.js';

// Cross both positive and negative cell boundaries, including the grid origin.
const stops=[{x:62,z:-77},{x:71,z:-59},{x:80,z:-46},{x:90,z:-29},{x:110,z:-5},{x:123,z:0}];
const route=Array.from({length:181},(_,i)=>({x:56+i*.38,z:-91+i*.52+6*Math.sin(i*.31)}));
const root=new T.Group();
enrichSafariLandscape({root,curve:{getPoints(n){assert.equal(n,180);return route;}},stops});
let seed=8401;
const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const clear=(x,z)=>route.every(p=>(x-p.x)**2+(z-p.z)**2>12)&&stops.every(s=>(x-s.x)**2+(z-s.z)**2>50);
const pose=new T.Object3D(),matrix=new T.Matrix4(),color=new T.Color();
function check(mesh,i,x,y,z,sx,sy,sz,rx,ry,rz){
 pose.position.set(x,y,z);pose.scale.set(sx,sy,sz);pose.rotation.set(rx,ry,rz);pose.updateMatrix();
 mesh.getMatrixAt(i,matrix);
 assert.deepEqual(matrix.elements,pose.matrix.elements.map(Math.fround));
}
const grass=root.getObjectByName('Safari grass');
let count=0;
for(let i=0;i<6000&&count<1800;i++){
 const x=51+random()*78,z=-86+random()*87;if(!clear(x,z))continue;
 const h=.25+random()*.5,sx=.06+random()*.06,sz=.06+random()*.06,ry=random()*Math.PI,rz=(random()-.5)*.2;
 const expected=new T.Color(random()>.55?'#b6aa64':'#78844b');
 check(grass,count,x,h/2,z,sx,h,sz,0,ry,rz);grass.getColorAt(count++,color);
 assert.deepEqual(color.toArray(),expected.toArray().map(Math.fround));
}
assert.equal(grass.count,count);
const shrubs=root.getObjectByName('Safari shrubs');count=0;
for(let i=0;i<110;i++){
 const x=53+random()*78,z=-87+random()*88;if(!clear(x,z))continue;
 const s=.5+random()*.65;check(shrubs,count++,x,s*.4,z,s,s*.6,s*.85,0,random()*6.28,0);
}
assert.equal(shrubs.count,count);
const rocks=root.getObjectByName('Safari outcrop rocks');count=0;
for(let i=0;i<28;i++){
 const a=random()*6.28,r=4+random()*5,x=103+Math.cos(a)*r,z=-79+Math.sin(a)*r;if(!clear(x,z))continue;
 const s=.6+random()*1.2,ry=random()*6.28,rx=random()*.2;check(rocks,count++,x,s*.4,z,s,s*.7,s*.8,rx,ry,0);
}
assert.equal(rocks.count,count);
console.log('PASS: every seeded grass, shrub and rock transform matches the original full route scan, including grass colors.');
