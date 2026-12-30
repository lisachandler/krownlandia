import './school-seating.mjs';
import {installCircus} from '../dist/circus.js';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
const a=window.krownlandia,$=s=>document.querySelector(s);let guides=[],pauses=0,claimed=false;
const scene=new a.scene.constructor(),colliders=[];
const c=installCircus({scene,camera:a.camera,colliders,guideTo:id=>guides.push(id),guideToPoint:p=>guides.push(p.name),pause:()=>pauses++,rewardClaimed:()=>claimed,getSeats:()=>[{name:'Audience bench',approach:{x:35,z:-61}}]});
a.camera.position.set(39,1.75,-57);
const click=id=>$('#'+id).onclick(),open=()=>click('circusProgramButton');
for(const id of ['circusProgramWatch','circusProgramEntrance','circusProgramSeat','circusProgramPopcorn','circusProgramReward','circusProgramClose','circusReplay','circusReward'])click(id);
assert(!c.active);assert.equal(guides.length,0);assert.equal(pauses,0);
open();click('circusProgramWatch');assert(c.active);assert(!c.isOpen);click('circusReward');assert.equal(guides.length,0);
open();assert($('#circusProgramWatch').disabled);click('circusProgramWatch');assert(c.isOpen);c.update(36,true);assert(!c.completed);click('circusProgramClose');c.update(36,false);assert(c.completed);
open();assert.equal(click('circusReplay'),false);click('circusReward');assert.equal(guides.length,0);click('circusProgramClose');assert(click('circusReplay'));assert(c.active);c.update(36,false);
claimed=true;click('circusReward');assert.equal(guides.length,0);claimed=false;click('circusReward');assert.deepEqual(guides,['circus']);click('circusReward');assert.equal(guides.length,1);
for(const id of ['circusProgramEntrance','circusProgramSeat','circusProgramPopcorn']){open();click(id);assert(!c.isOpen);const n=guides.length;click(id);assert.equal(guides.length,n);}
assert.deepEqual(guides,['circus','Krown Circus entrance','Audience bench','Circus popcorn stand']);
console.log('PASS: closed/disabled program actions, finished-show replay and reward guards, modal pause, normal starts and directions.');

const juggler=scene.getObjectByName('Circus juggler'),light=scene.getObjectByName('Circus performance light');
const ball=juggler.children.at(-1),progress=$('#circusProgress');
const setPosition=ball.position.set.bind(ball.position),copyColor=light.color.copy.bind(light.color);
let poses=0,lights=0,progressWrites=0,progressValue=progress.value;
ball.position.set=(...args)=>{poses++;return setPosition(...args);};
light.color.copy=(color)=>{lights++;return copyColor(color);};
Object.defineProperty(progress,'value',{get(){return progressValue;},set(value){progressWrites++;progressValue=value;}});
const counts=()=>[poses,lights,progressWrites];
function steady(paused){
 const before=counts();for(let i=0;i<20;i++)c.update(.05,paused);
 assert.deepEqual(counts(),before);
}
c.update(.05,false);steady(false);
assert(c.start());c.update(1,false);const moving=counts();c.update(1,false);
assert(counts().every((n,i)=>n===moving[i]+1));
click('circusPause');c.update(.05,false);steady(false);
click('circusPause');steady(true);
c.update(34,false);assert(c.completed&&!c.active);assert(juggler.rotation.x>0);steady(false);
click('circusStop');c.update(.05,false);assert.equal(juggler.rotation.x,0);steady(false);
assert.deepEqual(guides,['circus','Krown Circus entrance','Audience bench','Circus popcorn stand']);
console.log('PASS: idle, paused and finished frames avoid duplicate pose, light and progress writes; active motion and pose reset are preserved.');


const tent=scene.getObjectByName('Krown Circus Tent');
const matrix=new T.Matrix4(),actual=new T.Vector3(),expected=new T.Vector3();
for(const [part,y,make,segments] of [
 ['roof',7.9,a=>new T.ConeGeometry(9,7,2,1,true,a,Math.PI/12),Array.from({length:24},(_,i)=>i)],
 ['wall',2.3,a=>new T.CylinderGeometry(9,9,4.4,2,1,true,a,Math.PI/12),Array.from({length:22},(_,i)=>i+1)]
]){
 for(const [parity,color,hex] of [[0,'red','ae2442'],[1,'cream','fff0cf']]){
  const batch=tent.getObjectByName('Circus '+part+' · '+color);
  const indices=segments.filter(i=>i%2===parity);
  assert(batch.isInstancedMesh&&batch.boundingSphere&&batch.castShadow&&batch.receiveShadow);
  assert.equal(batch.count,indices.length);assert.equal(batch.material.color.getHexString(),hex);
  assert.equal(batch.material.side,T.DoubleSide);
  for(const [index,segment] of indices.entries()){
   batch.getMatrixAt(index,matrix);
   const original=make(segment*Math.PI/12),from=original.attributes.position,base=batch.geometry.attributes.position;
   assert.equal(base.count,from.count);
   for(let j=0;j<from.count;j++){
    actual.fromBufferAttribute(base,j).applyMatrix4(matrix);
    expected.fromBufferAttribute(from,j);expected.y+=y;
    assert(actual.distanceTo(expected)<1e-5);
   }
   original.dispose();
  }
 }
}
const supports=tent.getObjectByName('Circus wall supports');
assert(supports.isInstancedMesh&&supports.castShadow&&supports.receiveShadow);
assert.equal(supports.count,12);
for(let i=0;i<12;i++){
 const angle=(i+.5)*Math.PI/6;
 supports.getMatrixAt(i,matrix);actual.setFromMatrixPosition(matrix);expected.set(Math.sin(angle)*9,2.3,Math.cos(angle)*9);
 assert(actual.distanceTo(expected)<1e-5);
}
assert.equal(tent.children.filter(o=>o.isInstancedMesh).length,5);
assert.equal(colliders.filter(o=>o.r===.55).length,45);
console.log('PASS: all tent stripe vertices, colors and entrance gap match the original; twelve support positions and 45 shell colliders are preserved.');

// A fresh performance: still presentation changes the pose clock, never the reward clock.
let reduced=true;
const stillScene=new T.Scene();
const quiet=installCircus({scene:stillScene,camera:a.camera,colliders:[],guideTo:()=>{},rewardClaimed:()=>false,reduceMotion:()=>reduced});
const stillButton=$('#circusStill'),stillChoice=$('#circusProgramStill'),stillProgress=$('#circusProgress');
const stillJuggler=stillScene.getObjectByName('Circus juggler'),stillHoop=stillScene.getObjectByName('Circus aerial hoop'),stillLight=stillScene.getObjectByName('Circus performance light');
const pose=()=>[...stillJuggler.rotation.toArray(),...stillJuggler.children.at(-1).position.toArray(),...stillHoop.rotation.toArray(),...stillLight.position.toArray(),...stillLight.color.toArray()];
a.camera.position.set(39,1.75,-57);open();assert(stillChoice.checked&&!stillChoice.disabled);click('circusProgramWatch');assert(quiet.active&&!quiet.completed);assert.equal(stillButton.getAttribute('aria-pressed'),'true');
quiet.update(1,false);const first=pose();quiet.update(10,false);assert.deepEqual(pose(),first);assert.equal(stillProgress.value,11);assert(!quiet.completed);
quiet.update(1,false);const second=pose();assert.notDeepEqual(second,first);assert.equal(stillProgress.value,12);quiet.update(6,false);assert.deepEqual(pose(),second);
click('circusPause');quiet.update(10,false);assert.equal(stillProgress.value,18);assert.deepEqual(pose(),second);click('circusPause');
open();assert(stillChoice.checked&&stillChoice.disabled);click('circusStill');assert.equal(stillButton.getAttribute('aria-pressed'),'true');quiet.update(20,true);assert.equal(stillProgress.value,18);click('circusProgramClose');
quiet.update(6,false);const third=pose();assert.notDeepEqual(third,second);quiet.update(11,false);assert.deepEqual(pose(),third);assert.equal(stillProgress.value,35);assert(!quiet.completed);
quiet.update(1,false);assert(quiet.completed&&!quiet.active);assert(stillButton.hidden);assert(stillJuggler.rotation.x>0);assert(!$('#circusReward').hidden);
reduced=false;assert(click('circusReplay'));assert.equal(stillButton.getAttribute('aria-pressed'),'false');quiet.update(1,false);const movingPose=pose();quiet.update(1,false);assert.notDeepEqual(pose(),movingPose);
click('circusStill');quiet.update(0,false);const manualStill=pose();quiet.update(2,false);assert.deepEqual(pose(),manualStill);assert.equal(stillProgress.value,4);click('circusStill');quiet.update(1,false);assert.notDeepEqual(pose(),manualStill);
click('circusStop');quiet.update(0,false);assert(!quiet.active);assert(stillButton.hidden);
reduced=true;open();assert(stillChoice.checked);stillChoice.checked=false;click('circusProgramWatch');assert.equal(stillButton.getAttribute('aria-pressed'),'false');a.camera.position.set(0,1.75,0);quiet.update(0,false);assert(!quiet.active&&stillButton.hidden);
a.camera.position.set(39,1.75,-57);assert(quiet.start());assert.equal(stillButton.getAttribute('aria-pressed'),'true');click('circusStop');
console.log('PASS: still-act device default, program override, three fixed poses, manual toggle, pause, modal and departure guards, 36-second completion and replay.');
