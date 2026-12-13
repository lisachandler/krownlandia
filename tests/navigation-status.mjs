import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installNavigation} from '../dist/navigation.js';
const scene=new T.Scene(),navigate=installNavigation({scene,blocked:(x,z)=>x>4&&x<8});
assert.equal(navigate(0,{x:0,z:0},{x:12,z:0},true).unreachable,true);
assert.equal(scene.getObjectByName('Walking guidance trail').visible,false);
const reachable=navigate(2000,{x:10,z:0},{x:12,z:0},true);assert(!reachable.unreachable);assert(Number.isFinite(reachable.distance));
assert.equal(navigate(2100,{x:10,z:0},{x:12,z:0},false),null);assert(!scene.getObjectByName('Walking guidance trail').visible);
assert.equal(navigate(2200,{x:10,z:0},null,true),null);
console.log('PASS: no-route status, recovery from a reachable position and hiding/clearing trail.');

const openScene=new T.Scene(),guide=installNavigation({scene:openScene,blocked:()=>false});
const trail=openScene.getObjectByName('Walking guidance trail');
const target={x:0,z:20},start={x:0,z:0};
const before=guide(0,start,target,true),version=trail.instanceMatrix.version,count=trail.count;
assert(trail.visible&&count>3);
const snapshot=Array.from(trail.instanceMatrix.array.slice(0,count*16));
const breathingRoom=guide(16,{x:.1,z:0},target,true);
assert.deepEqual(breathingRoom.next,before.next);assert(breathingRoom.distance>before.distance);
assert.equal(trail.instanceMatrix.version,version);
assert.deepEqual(Array.from(trail.instanceMatrix.array.slice(0,count*16)),snapshot);
guide(32,start,target,false);assert.equal(trail.visible,false);
guide(48,start,target,true);assert.equal(trail.instanceMatrix.version,version);
guide(64,{x:0,z:1},target,true);guide(80,{x:0,z:2},target,true);
const advanced=guide(96,{x:0,z:3},target,true);
assert(advanced.distance<before.distance&&trail.count<count);
assert(trail.instanceMatrix.version>version);
const movedVersion=trail.instanceMatrix.version;
guide(112,{x:0,z:3},{x:8,z:3},true);
assert(trail.visible&&trail.instanceMatrix.version>movedVersion);
console.log('PASS: unchanged and re-shown trail reuses transforms; distance still updates; walking and new directions update markers.');

const hiddenScene=new T.Scene(),hiddenGuide=installNavigation({scene:hiddenScene,blocked:(x,z)=>x>4&&x<8});
const hiddenTrail=hiddenScene.getObjectByName('Walking guidance trail'),versionBefore=hiddenTrail.instanceMatrix.version;
assert.deepEqual(hiddenGuide(0,{x:3,z:0},{x:8.2,z:0},false,true),{unreachable:true});
assert.equal(hiddenTrail.visible,false);
const hiddenTarget={x:11.3,z:0},near=hiddenGuide(2000,{x:9,z:0},hiddenTarget,false,true);
assert(near.distance>0&&near.distance<2.4);
assert.equal(hiddenTrail.visible,false);
assert.equal(hiddenTrail.instanceMatrix.version,versionBefore);
assert.deepEqual(hiddenGuide(2016,{x:9,z:0},hiddenTarget,true,true),near);
assert(hiddenTrail.visible);
assert(hiddenTrail.instanceMatrix.version>versionBefore);
assert.equal(hiddenGuide(2032,{x:9,z:0},hiddenTarget,false,false),null);
assert.equal(hiddenTrail.visible,false);
console.log('PASS: hidden active directions retain route status and distance without writing marker transforms; pausing still stops guidance.');

const stillScene=new T.Scene();let samples=0;
const stillGuide=installNavigation({scene:stillScene,staticEdges:true,blocked:(x,z)=>{samples++;return x>4&&x<8;}});
const stillPosition=new T.Vector3(),farTarget={x:12,z:0},closeTarget={x:0,z:10};
assert.equal(stillGuide(0,stillPosition,farTarget,true).unreachable,true);
const afterSearch=samples;
for(let ms=1600;ms<=16000;ms+=1600)
 assert.equal(stillGuide(ms,stillPosition,farTarget,ms%3200===0,true).unreachable,true);
assert.equal(samples,afterSearch,'waiting and toggling trail visibility cause no route searches');
stillPosition.x=10;
assert(!stillGuide(16200,stillPosition,farTarget,true).unreachable,'movement on the same position object retries');
assert(samples>afterSearch);
assert.equal(stillGuide(16201,stillPosition,closeTarget,true).unreachable,true,'a new target bypasses the timer');
const sameTargetSamples=samples;
stillGuide(16202,stillPosition,null,false);
assert.equal(stillGuide(16203,stillPosition,closeTarget,true).unreachable,true);
assert(samples>sameTargetSamples,'clearing and restarting guidance does a fresh search');
let gateClosed=true;
const dynamicGuide=installNavigation({scene:new T.Scene(),blocked:x=>gateClosed&&x>4.3&&x<4.7});
assert.equal(dynamicGuide(0,{x:0,z:0},farTarget,true).unreachable,true);
gateClosed=false;
assert(!dynamicGuide(1600,{x:0,z:0},farTarget,true).unreachable,'dynamic collision providers retain stationary retries');
console.log('PASS: unchanged fixed routes stay idle; movement, destination changes and dynamic obstructions still recover.');

const idleScene=new T.Scene(),idleGuide=installNavigation({scene:idleScene,blocked:()=>false,staticEdges:true});
const idleTrail=idleScene.getObjectByName('Walking guidance trail');
const pos=new T.Vector3(0,1.75,18),goal={x:0,z:72,name:'Village trail'};
idleGuide(0,pos,goal,true);
const expected=idleGuide(16,pos,goal,true), countIdle=idleTrail.count, matrixVersion=idleTrail.instanceMatrix.version;
assert(countIdle>12);
const hypot=Math.hypot;let distances=0;
Math.hypot=(...args)=>{distances++;return hypot(...args);};
try{
 for(let i=0;i<60;i++){
  pos.y=i/10;
  const actual=idleGuide(32+i*16,pos,goal,true);
  assert.equal(actual,expected);
 }
 assert(distances<=60,'waiting does not rescan each route skip distance and marker segment');
 assert.equal(idleTrail.count,countIdle);assert.equal(idleTrail.instanceMatrix.version,matrixVersion);
 assert.equal(idleGuide(1000,pos,goal,false,false),null);assert(!idleTrail.visible);
 assert.equal(idleGuide(1016,pos,goal,true,true),expected);assert(idleTrail.visible);
 const textOnly=idleGuide(1032,pos,goal,false,true);assert.deepEqual(textOnly,expected);assert(!idleTrail.visible);
 distances=0;
 for(let i=1;i<=40;i++)assert.equal(idleGuide(1032+i*16,pos,goal,false,true),textOnly);
 assert(distances<=40);assert.equal(idleTrail.instanceMatrix.version,matrixVersion);
 const shown=idleGuide(1700,pos,goal,true);assert.deepEqual(shown,expected);assert(idleTrail.visible);
 assert.equal(idleTrail.instanceMatrix.version,matrixVersion);
 pos.z+=1;const afterMove=idleGuide(1800,pos,goal,true);assert(afterMove.distance<expected.distance);
 assert.notEqual(afterMove,expected);assert(idleTrail.count<countIdle);
 const newGoal={x:7,z:80};assert.notDeepEqual(idleGuide(1820,pos,newGoal,true),afterMove);
 assert.equal(idleGuide(1840,pos,null,true),null);assert(!idleTrail.visible);
 assert(idleGuide(1860,pos,newGoal,true).distance>0);assert(idleTrail.visible);
}finally{Math.hypot=hypot;}
console.log('PASS: stationary route measurements are no longer scanned for visible or text-only guidance; transitions, distances and marker reuse stay consistent.');

const movingScene=new T.Scene(),moving=installNavigation({scene:movingScene,blocked:()=>false,staticEdges:true});
const longGoal={x:0,z:100},startMove={x:0,z:0};
moving(0,startMove,longGoal,true);
// The straight path starts with the duplicate origin then runs along grid cells 1 to 99.
let reference=[startMove,...Array.from({length:100},(_,z)=>({x:0,z}))];
const movingTrail=movingScene.getObjectByName('Walking guidance trail');
let calls=0;
Math.hypot=(...args)=>{calls++;return hypot(...args);};
try{
 for(let i=0;i<90;i++){
  const position={x:(i%3===0?.2:0),z:(i+1)*.08}, visible=i%5!==0;
  while(reference.length>1&&hypot(reference[0].x-position.x,reference[0].z-position.z)<1)reference.shift();
  const kept=reference.filter(p=>hypot(p.x-position.x,p.z-position.z)>.65);
  let expected=0,prior=position;
  for(const point of kept){expected+=hypot(point.x-prior.x,point.z-prior.z);prior=point;}
  assert.deepEqual(moving(16*(i+1),position,longGoal,visible,true),{next:kept[0]??longGoal,distance:expected});
  assert.equal(movingTrail.visible,visible&&kept.length>0);
  assert.equal(movingTrail.count,visible?kept.length:0);
  if(visible)for(const [j,p] of kept.entries())assert.equal(movingTrail.instanceMatrix.array[j*16+14],p.z);
 }
 assert(calls<450,`expected at most five live distances per frame on average, got ${calls}`);
}finally{Math.hypot=hypot;}
console.log('PASS: 90 moving frames retain exact distance, next waypoint and visible markers while reusing fixed segment lengths.');

const detour = installNavigation({scene:new T.Scene(),staticEdges:true,
 blocked:(x,z)=>x>1.1&&x<2.9&&Math.abs(z)<10});
const restOrigin={x:0,z:0}, behindWall={approach:{x:4,z:0}}, sameSide={approach:{x:-7,z:0}},
 blockedRest={approach:{x:2,z:0}}, far={approach:{x:20,z:20}};
assert(detour.canReach(restOrigin,behindWall.approach),'the closer seat is reachable by a detour');
assert.equal(detour.shortestApproach(restOrigin,[far,behindWall,sameSide,blockedRest]),sameSide);
assert.equal(detour.shortestApproach(restOrigin,[blockedRest,behindWall]),behindWall);
assert.equal(detour.shortestApproach(restOrigin,[blockedRest]),null);
assert.equal(detour.shortestApproach(restOrigin,[]),null);
console.log('PASS: rest directions prefer a shorter planned walk over a closer seat across a wall.');
