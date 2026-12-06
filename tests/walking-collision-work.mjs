import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../dist/world.js',import.meta.url),'utf8');
const step=source.slice(source.indexOf('function stepWalking('),source.indexOf('function frame('));
assert.match(source,/!lounges\.seated&&!seating\.active\)\{stepWalking\(dt\)/);
function walker(x=0,z=0,wall=()=>false){
 const position={x,z},keys={},joy={x:0,y:0},velocity={x:0,z:0},probes=[];
 const walk=new Function('camera','keys','joy','velocity','yaw','blocked',step+';return stepWalking;')(
  {position},keys,joy,velocity,0,(x,z)=>{probes.push([x,z]);return wall(x,z);});
 return {walk,position,keys,joy,velocity,probes};
}
const idle=walker();
for(let i=0;i<240;i++)idle.walk(1/60);
assert.equal(idle.probes.length,0);
assert.deepEqual(idle.position,{x:0,z:0});
idle.keys.w=idle.keys.s=true;
idle.walk(1/60);
assert.equal(idle.probes.length,0,'equal opposing input should not check collision');
idle.keys.s=false;
idle.walk(.05);
assert.equal(idle.probes.length,1,'straight motion checks only the axis being moved');
assert.deepEqual(idle.probes[0],[0,idle.position.z]);
const moved=idle.position.z;
assert(moved<0);
idle.keys.w=false;idle.walk(.05);
assert(idle.position.z<moved,'existing smoothing still checks and moves after release');

const settled=walker(7,9);
settled.velocity.x=settled.velocity.z=Number.EPSILON;
settled.walk(.05);
assert.deepEqual(settled.position,{x:7,z:9});
assert.equal(settled.probes.length,0,'residual velocity that cannot change coordinates stays idle');

const corner=walker(0,0,x=>x>.03);
corner.keys.w=corner.keys.d=true;
corner.walk(.05);
assert.equal(corner.probes.length,2);
assert(corner.probes[0][0]>.03);
assert.equal(corner.probes[1][0],0,'second axis uses the accepted first-axis position');
assert.equal(corner.position.x,0);assert.equal(corner.velocity.x,0);assert(corner.position.z<0);
const stick=walker();
stick.joy.x=.5;stick.walk(.05);
assert(stick.position.x>0);assert.equal(stick.probes.length,1);
const sprint=walker();
sprint.keys.w=sprint.keys.shift=true;sprint.walk(.05);
assert(sprint.position.z<moved);
console.log('PASS: 240 idle frames and opposing controls skip wall probes; walking, coasting, sprinting, touch movement and sliding along walls remain checked.');
