import assert from 'node:assert/strict';
import {createNavigator} from '../dist/navigation-core.js';

const blocked=(x,z)=>(x>-.2&&x<6.2&&z>3.1&&z<3.8)||(x>6.6&&x<9.1&&z>6.2&&z<13.6);
let checks=0;
const cached=createNavigator((x,z)=>{checks++;return blocked(x,z);},{staticEdges:true});
const original=createNavigator(blocked);
const start={x:.03,z:.04},target={x:11.2,z:16.3};
checks=0;
const first=cached.route(start,target),firstCost=checks;
assert(first.length>2);assert.deepEqual(first,original.route(start,target));
checks=0;
assert.deepEqual(cached.route(start,target),first);
assert(checks>0&&checks<firstCost/3,'repeated route skips fixed-edge samples but still checks the visitor approach');
for(const [a,b] of [[target,start],[{x:.33,z:1},target],[start,{x:1,z:14}],[{x:7,z:10},start]]){
 const actual=cached.route(a,b);
 assert.deepEqual(actual,original.route(a,b));
 for(let i=1;i<actual.length;i++)assert(cached.clear(actual[i-1],actual[i]));
}
// Callers with mutable collision tests get fresh edge samples by default.
let changed=false;
const dynamic=createNavigator((x,z)=>changed&&z>3.1&&z<3.8);
assert(dynamic.route(start,target).length);
changed=true;assert.equal(dynamic.route(start,target).length,0);
// An off-grid bend can reach two grid points; the nearer point is a dead end.
const bend={x:.48,z:.4},pocket={x:0,z:0},exit={x:1,z:0},beyond={x:6,z:0};
function distanceToBend(x,z,endX){
 const dx=bend.x-endX,dz=bend.z;
 const t=Math.max(0,Math.min(1,((x-endX)*dx+z*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-endX-t*dx,z-t*dz);
}
const bentPassage=(x,z)=>x<.8&&distanceToBend(x,z,0)>.07&&distanceToBend(x,z,1)>.07;
for(const staticEdges of [false,true]){
 const planner=createNavigator(bentPassage,{staticEdges});
 assert(planner.clear(bend,pocket)&&planner.clear(bend,exit));
 assert(!planner.clear(pocket,exit));
 const path=planner.route(bend,beyond);
 assert.deepEqual(path.slice(0,2),[bend,exit]);
 assert(Math.hypot(path.at(-1).x-beyond.x,path.at(-1).z-beyond.z)<1.8);
 for(let i=1;i<path.length;i++)assert(planner.clear(path[i-1],path[i]));
 assert.deepEqual(planner.route(pocket,beyond),[],'a blocked approach remains unreachable');
}
console.log('PASS: route caching, mutable checks and collision-checked fallback through an off-grid bend.');

// Search storage is allocated once after the first viable route and reused.
const originals={Float64Array,Int32Array,Uint32Array};
const allocations=[], expectedReverse=original.route(target,start);
try{
 for(const [name,Base] of Object.entries(originals)){
  globalThis[name]=class extends Base{constructor(...args){super(...args);allocations.push(name);}};
 }
 const planner=createNavigator(blocked,{staticEdges:true});
 assert(planner.route(start,target).length);
 assert.equal(allocations.length,4);
 const reverse=planner.route(target,start);
 assert.deepEqual(reverse,expectedReverse);
 assert.deepEqual(planner.route(start,{x:999,z:999}),[]);
 assert.deepEqual(planner.route(start,target),first);
 assert.equal(allocations.length,4);
}finally{Object.assign(globalThis,originals);}
console.log('PASS: route search arrays are reused across successful, reversed and unreachable routes.');
