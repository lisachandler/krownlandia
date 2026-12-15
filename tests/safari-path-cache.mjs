import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installSafari} from '../dist/safari.js';
import './school-seating.mjs';

const scene=new T.Scene(),camera=new T.PerspectiveCamera(66);
let rewardReads=0, claimed=false, exits=0;
const ride=installSafari({scene,camera,pause(){},onExit(){exits++;},rewardClaimed(){rewardReads++;return claimed;}});
const ground=[[48,-28],[64,-24],[87,-26],[105,-43],[95,-66],[70,-65],[55,-48],[48,-28]];
const lookAt=[[65,2.1,-15],[87,2.1,-15],[116,2.1,-42],[102,2.1,-77],[70,2.1,-77],[61,2.1,-44],[48,2,-28]];
const referenceCurve=new T.CatmullRomCurve3(ground.map(([x,z])=>new T.Vector3(x,.16,z)));
const viewer=new T.PerspectiveCamera(),focus=new T.Vector3(...lookAt[0]);
const jeep=scene.getObjectByName('Safari vehicle'),$=id=>document.querySelector('#'+id);
const getPoint=T.CatmullRomCurve3.prototype.getPoint;
let samples=0, time=0, scratch, lastT=-1, yaw=0, pitch=0;
T.CatmullRomCurve3.prototype.getPoint=function(t,out){
 samples++;
 assert(out instanceof T.Vector3);
 if(scratch)assert.equal(out,scratch);
 else scratch=out;
 return getPoint.call(this,t,out);
};
function step(modal=false){
 const before=samples;ride.update(.1,modal,time+=100);
 const state=ride.state();
 if(!state.active){assert.equal(samples,before);return;}
 const i=state.phase==='return'?6:state.stop,t=state.phase==='stop'?1:state.progress;
 const sample=(i+t*t*(3-2*t))/7;
 assert.equal(samples,before+Number(sample!==lastT));
 lastT=sample;
 const expected=getPoint.call(referenceCurve,sample).setY(2.05);
 assert(camera.position.distanceTo(expected)<1e-9);
 assert(jeep.position.distanceTo(expected.clone().setY(.1))<1e-9);
 focus.lerp(new T.Vector3(...lookAt[i]),1-Math.exp(-.1*2.5));
 viewer.position.copy(expected);viewer.lookAt(focus);
 assert(Math.abs(jeep.rotation.y-viewer.rotation.y)<1e-9);
 assert(Math.abs(camera.rotation.y-(viewer.rotation.y+yaw))<1e-9);
 assert(Math.abs(camera.rotation.x-Math.max(-1.1,Math.min(1.1,viewer.rotation.x+pitch)))<1e-9);
}
try{
 for(let n=0;n<10;n++)step();
 assert.equal(rewardReads,0);
 ride.board();step();step();
 const stationary=samples;
 $('safariPause').onclick();
 ride.look(-100,75);yaw=.4;pitch=-.3;
 camera.position.set(5,5,5);
 for(let n=0;n<20;n++)step();
 assert.equal(samples,stationary);
 $('safariPause').onclick();
 for(let n=0;n<20;n++)step(true);
 assert.equal(samples,stationary);
 $('safariPace').onclick();step();assert.equal(samples,stationary+1);
 $('safariPace').onclick();
 for(let habitat=0;habitat<6;habitat++){
  for(let n=0;n<70&&ride.state().phase!=='stop';n++)step();
  assert.equal(ride.state().stop,habitat);
  assert.equal(ride.state().phase,'stop');
  const atStop=samples;
  for(let n=0;n<10;n++)step();
  assert.equal(samples,atStop);
  $('safariNext').onclick();yaw=pitch=0;step();
 }
 assert.equal(ride.state().phase,'return');assert.equal(rewardReads,0);
 $('safariPause').onclick();const onReturn=samples;step();assert.equal(samples,onReturn);
 $('safariPause').onclick();
 for(let n=0;n<70&&ride.active;n++)step();
 assert(ride.completed);assert.equal(exits,1);
 assert.match($('safariText').textContent,/are ready/);
 claimed=true;step();
 assert.match($('safariText').textContent,/already collected/);
 assert($('safariNext').hidden);
 const settledReads=rewardReads;
 $('safariExit').onclick();step();assert.equal(rewardReads,settledReads);
 ride.board();lastT=-1;focus.set(...lookAt[0]);step();
 assert.equal(rewardReads,settledReads);
 ride.exit();assert.equal(exits,2);step();
}finally{T.CatmullRomCurve3.prototype.getPoint=getPoint;}
console.log('PASS: identical Safari coordinates and orientation through all six stops, pause modes, pacing, return and replay; no repeated samples or hidden reward reads.');

const comfortScene=new T.Scene(), comfortCamera=new T.PerspectiveCamera(66);
const comfort=installSafari({scene:comfortScene,camera:comfortCamera,pause(){},onExit(){}});
const habitat=comfortScene.getObjectByName('Safari habitats');
const animal=habitat.children.find(o=>o.name.startsWith('Safari giraffe '));
const ripple=habitat.children.find(o=>o.geometry?.type==='RingGeometry');
assert(animal&&ripple);
const pose=()=>[animal.rotation.y,animal.getObjectByName('giraffe head movement').rotation.x,ripple.scale.x,ripple.material.opacity];
comfort.update(.1,false,100,true);
const still=pose();
for(let ms=200;ms<2300;ms+=100)comfort.update(.1,false,ms,true);
assert.deepEqual(pose(),still,'reduced-motion startup holds a fixed scenery pose');
comfort.update(.1,false,2400);
const moving=pose();
assert.notDeepEqual(moving,still);
comfort.board();
comfort.update(.1,false,2500,true);
assert.deepEqual(pose(),moving,'changing the preference holds the current pose');
const progress=comfort.state().progress, cameraStart=comfortCamera.position.clone();
comfort.update(.1,false,2600,true);
assert(comfort.state().progress>progress);
assert(!comfortCamera.position.equals(cameraStart));
assert.deepEqual(pose(),moving);
comfort.update(.1,false,2700,false);
assert.notDeepEqual(pose(),moving);
console.log('PASS: Safari scenery holds on startup and live motion changes without altering ride travel.');
