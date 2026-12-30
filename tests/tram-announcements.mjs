import assert from 'node:assert/strict';
import {readFileSync} from "node:fs";
import * as T from '../dist/vendor/three.module.js';
import {installTram} from '../dist/tram.js';

const nodes=new Map(),messages=[];
function element(){
 const node={children:[],attrs:{},append(...children){this.children.push(...children)},replaceChildren(){this.children=[];},setAttribute(k,v){this.attrs[k]=v;},showModal(){this.open=true;},close(){this.open=false;},focus(){document.activeElement=this;},getContext(){return {fillRect(){},fillText(){}};}};
 let id='',text='';
 Object.defineProperties(node,{id:{set(value){id=value;nodes.set('#'+id,this);}},textContent:{get(){return text;},set(value){text=value;if(id==='tramAnnouncement')messages.push(value);}}});
 return node;
}
globalThis.document={createElement:element,querySelector(s){if(!nodes.has(s))nodes.set(s,element());return nodes.get(s)},head:element(),body:element()};
const camera=new T.PerspectiveCamera(),scene=new T.Scene(),at=(x,z)=>camera.position.set(x,1.75,z);
let guide=null,allowed=true,canSkip=true,starts=0,reduceMotion=false;
const tram=installTram({scene,camera,beforeBoard(){starts++;},pause(){},guideTo(point){guide=point;},canBoard:()=>allowed,canSkip:()=>canSkip,reduceMotion:()=>reduceMotion,onExit:({x,z})=>at(x,z)});
const $=s=>document.querySelector(s);
const pause=$('#tramPause'),cancel=$('#tramCancel'),dock=$('#tramRide'),world=$('#world');
assert.equal($('#tramAnnouncement').attrs.role,'status');
assert(document.body.children.includes($('#tramAnnouncement')),'arrival region remains outside the disappearing dock');
at(2.2,36);tram.open();$('#tramTo-meadow').onclick();
assert.equal(document.activeElement,pause);assert.equal(messages.at(-1),'Riding to Meadow Village.');
for(let i=0;i<20;i++)tram.update(.1,false);
assert.equal(messages.length,1);
pause.onclick();assert.equal(messages.at(-1),'Paused · Meadow Village.');
const stopped=camera.position.clone();tram.update(.1,false);assert(camera.position.equals(stopped));
pause.onclick();assert.equal(messages.at(-1),'Riding to Meadow Village.');
tram.update(30,false);assert(dock.hidden);assert.equal(messages.at(-1),'Arrived at Meadow Village.');
assert.equal(document.activeElement,world);assert.equal(camera.position.x,-29+2.2);
tram.open();$('#tramTo-park').onclick();cancel.focus();cancel.onclick();
assert(dock.hidden);assert.equal(messages.at(-1),'Returned to Meadow Village.');assert.equal(document.activeElement,world);
pause.onclick();assert.equal(messages.at(-1),'Returned to Meadow Village.');
tram.open();$('#tramTo-park').onclick();const different=element();different.focus();
tram.update(30,false);assert.equal(document.activeElement,different);assert.equal(messages.at(-1),'Arrived at Park entrance.');
console.log('PASS: tram announces intentional transitions without per-frame repetition and returns focus only from disappearing ride controls.');

const oldTarget=$('#tramTo-park'),menu=$('#tramMenu'),body=$('#tramBody');
for(const stop of tram.stops){
 const from=tram.stops.find(s=>s!==stop);
 at(from.x+2.2,from.z);tram.open();
 const option=$('#tramSkipAnimation'),target=$('#tramTo-'+stop.id);
 assert.equal(option.checked,false);assert.equal(option.type,'checkbox');
 assert(body.children.includes($('#tramSkipLabel')));
 assert.equal($('#tramSkipLabel').htmlFor,'tramSkipAnimation');
 option.checked=true;tram.open();assert.equal($('#tramSkipAnimation'),option);assert(option.checked);
 const count=messages.length,before=starts;
 allowed=false;target.onclick();assert.equal(starts,before);assert(menu.open);allowed=true;
 $('#tramTo-'+from.id).onclick();assert.equal(starts,before);
 at(60,25);target.onclick();assert.equal(starts,before);at(from.x+2.2,from.z);
 oldTarget.onclick();assert.equal(starts,before);
 target.focus();target.onclick();assert.equal(starts,before+1);assert(!tram.active&&dock.hidden&&!menu.open);
 assert.equal(camera.position.x,stop.x+2.2);assert.equal(camera.position.y,1.75);assert.equal(camera.position.z,stop.z);
 assert.equal(messages.length,count+1);assert.equal(messages.at(-1),'Arrived at '+stop.name+'.');
 assert.equal(document.activeElement,world);target.onclick();assert.equal(starts,before+1);
 const parked=camera.position.clone();tram.update(1,false);assert(camera.position.equals(parked));
}
at(60,25);tram.open();assert(!body.children.includes($('#tramSkipLabel')));
$('#tramTo-park').onclick();assert.equal(guide.name,'Park entrance tram stop');assert.equal(camera.position.x,60);
console.log('PASS: explicit one-trip choice, all five arrival platforms, no ride frames, focus, default animated ride, and stale/distant guards.');

const hypot=Math.hypot, atan2=Math.atan2;
const car=scene.getObjectByName('Village tram');
let measures=0,headings=0,poses=0;
const carSet=car.position.set.bind(car.position);
car.position.set=(...args)=>{poses++;return carSet(...args)};
function update(dt,blocked){
 Math.hypot=(...args)=>{measures++;return hypot(...args)};
 Math.atan2=(...args)=>{headings++;return atan2(...args)};
 try{tram.update(dt,blocked);}finally{Math.hypot=hypot;Math.atan2=atan2;}
}
function near(a,b){assert(Math.abs(a-b)<1e-10,`${a} does not match ${b}`);}
for(const from of tram.stops) for(const to of tram.stops){
 if(from===to)continue;
 const points=tram.route(from,to);
 let segment=0,distance=0;
 function reference(dt){
  let remaining=dt*7;
  while(remaining>0&&segment<points.length-1){
   const a=points[segment],b=points[segment+1],length=hypot(b.x-a.x,b.z-a.z);
   const step=Math.min(remaining,length-distance);distance+=step;remaining-=step;
   if(distance>=length){segment++;distance=0;}
  }
  if(segment===points.length-1)return null;
  const a=points[segment],b=points[segment+1],dx=b.x-a.x,dz=b.z-a.z;
  return [a.x+dx*(distance/hypot(dx,dz)),a.z+dz*(distance/hypot(dx,dz)),atan2(-dx,-dz)];
 }
 at(from.x+2.2,from.z);assert(tram.board(to));
 update(0,false);
 const initial=reference(0),beforePause=poses;
 pause.onclick();tram.look(50,-25);
 camera.position.set(999,999,999);camera.rotation.set(0,0,0);
 for(let i=0;i<15;i++)update(.12,i%2===0);
 assert.equal(poses,beforePause);near(camera.position.x,initial[0]);near(camera.position.z,initial[1]);
 near(car.rotation.y,initial[2]);near(camera.rotation.y,initial[2]-.2);near(camera.rotation.x,.1);
 pause.onclick();
 update(.12,true);assert.equal(poses,beforePause,'modal pause also keeps the carriage still');
 for(let i=0;i<150&&tram.active;i++){
  const dt=[.15,.55,2.75,1.2][i%4],p=reference(dt);
  update(dt,false);
  if(p){
   assert(tram.active);near(camera.position.x,p[0]);near(camera.position.z,p[1]);
   near(car.rotation.y,p[2]);near(camera.rotation.y,p[2]-.2);
  }else{
   assert(!tram.active);near(camera.position.x,to.x+2.2);near(camera.position.z,to.z);
   assert.equal(messages.at(-1),'Arrived at '+to.name+'.');
  }
 }
 assert(!tram.active);
}
assert.equal(measures,0,'ride updates reuse leg lengths');
assert.equal(headings,0,'ride updates reuse leg headings');
console.log('PASS: 20 directed stop pairs match the previous path calculation; paused car reuses its pose and the view still follows look input.');

const inRideSkip=$('#tramSkipRide');
assert(dock.children.includes(inRideSkip));
assert.equal(inRideSkip.textContent,'Skip to destination');
for(let i=0;i<tram.stops.length;i++){
 const from=tram.stops[i],to=tram.stops[(i+1)%tram.stops.length];
 at(from.x+2.2,from.z);tram.open();$('#tramTo-'+to.id).onclick();
 tram.update(.2,false);
 if(i%2===0)pause.onclick();
 const ridePosition=camera.position.clone(),count=messages.length;
 canSkip=false;inRideSkip.onclick();assert(tram.active&&camera.position.equals(ridePosition));
 canSkip=true;tram.open();inRideSkip.onclick();assert(tram.active&&camera.position.equals(ridePosition));$('#tramClose').onclick();
 const before=starts;inRideSkip.focus();inRideSkip.onclick();
 assert(!tram.active&&dock.hidden);
 assert.equal(camera.position.x,to.x+2.2);assert.equal(camera.position.z,to.z);
 assert.equal(document.activeElement,world);
 assert.equal(messages.length,count+1);
 assert.equal(messages.at(-1),'Arrived at '+to.name+'.');
 inRideSkip.onclick();tram.update(.1,false);assert.equal(starts,before);assert.equal(messages.length,count+1);
}
console.log('PASS: skip during moving or paused trips, all five arrival platforms, modal and disabled-input guards, one announcement and focus return.');

const textGuide=$('#tramTextGuide'), textOptions=$('#tramTextOptions');
assert.equal(textGuide.href,'/reports/village-tram-guide.html');
assert.equal(textGuide.target,'_blank');assert.equal(textGuide.rel,'noopener');
assert(textOptions.children.includes(textGuide));
const page=readFileSync(new URL('../dist'+textGuide.href,import.meta.url),'utf8');
assert.deepEqual([...page.matchAll(/<li data-stop="([^"]+)">([^<]+)<\/li>/g)].map(([,id,name])=>({id,name})),tram.stops.map(({id,name})=>({id,name})));
assert.doesNotMatch(page,/<(?:script|form|iframe)\b/);
const onward=page.match(/<details id="tram-after-arrival"><summary>[^<]+<\/summary>[\s\S]+?<\/details>/)[0];
assert.deepEqual([...onward.matchAll(/<dt><b>([^<]+)<\/b><\/dt>/g)].map(match=>match[1]),tram.stops.map(stop=>stop.name));
for(const [,path,anchor] of onward.matchAll(/href="([^"#]+)(?:#([^"]+))?"/g)){
 const linked=readFileSync(new URL('../dist/reports/'+path,import.meta.url),'utf8');
 if(anchor)assert(linked.includes('id="'+anchor+'"'),path+'#'+anchor);
}
assert.match(onward,/Riverbend\? It has no tram platform/);
assert.match(page,/<details><summary>Options for less motion<\/summary>/);
for(const label of ['Skip the ride animation for this trip','Skip to destination','Return to departure'])assert(page.includes('<b>'+label+'</b>'));
assert.match(readFileSync(new URL('../dist/reports/first-visit.html',import.meta.url),'utf8'),/href="village-tram-guide.html"/);
$('#tramClose').onclick();const spot=camera.position.clone(),beforeGuide=starts;tram.open();
assert(!textOptions.open);textOptions.open=true;tram.open();assert(textOptions.open,'repeat open preserves the disclosure');
$('#tramClose').onclick();tram.open();assert(!textOptions.open,'fresh open collapses the guide');
assert(camera.position.equals(spot));assert.equal(starts,beforeGuide);
console.log('PASS: tram menu and First Visit link to a script-free guide with the exact five boardable stops and motion controls.');

$('#tramClose').onclick();
for(const from of tram.stops){
 at(from.x+2.2,from.z);
 const startCount=starts,position=camera.position.clone();
 tram.open();
 const timing=$('#tramTiming');
 assert(body.children.includes(timing)&&!timing.open);
 assert.equal(timing.children[0].textContent,'Compare ride times');
 assert(timing.children[1].textContent.includes(from.name));
 timing.open=true;
 assert.equal(starts,startCount);
 assert(camera.position.equals(position),'comparing trips does not move the visitor');
 const destinations=tram.stops.filter(to=>to!==from);
 const items=timing.children[2].children;
 assert.equal(items.length,destinations.length);
 for(const [i,to] of destinations.entries()){
  const prefix=to.name+': about ';
  assert(items[i].textContent.startsWith(prefix));
  const seconds=Number(items[i].textContent.slice(prefix.length).replace(/ seconds$/,''));
  assert(Number.isInteger(seconds)&&seconds>0);
  $('#tramTo-'+to.id).onclick();
  assert(tram.active);
  tram.update(seconds-.51,false);assert(tram.active,'ride still going before the rounding interval');
  tram.update(1.02,false);assert(!tram.active,'ride finishes within the rounding interval');
  at(from.x+2.2,from.z);tram.open();
 }
 $('#tramClose').onclick();
}
at(60,25);tram.open();assert(!body.children.some(node=>node.id==='tramTiming'));
assert.match(page,/<b>Compare ride times<\/b>/);
console.log('PASS: all 20 estimates match animated travel within rounding, with times collapsed at platforms and absent away from them.');

const guideTrips=page.match(/<details id="tram-times">([\s\S]+?)<\/details>/)?.[1];
assert(guideTrips);
assert.match(guideTrips,/<caption>Animated trips by departure and destination<\/caption>/);
const paired=[...guideTrips.matchAll(/<tr data-from="([^"]+)" data-to="([^"]+)"><th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><td>(\d+) seconds<\/td><\/tr>/g)].map(m=>m.slice(1));
assert.equal(paired.length,20);
for(const [index,[fromId,toId,fromName,toName,t]] of paired.entries()){
 const from=tram.stops[Math.floor(index/4)],to=tram.stops.filter(s=>s!==from)[index%4];
 assert.deepEqual([fromId,toId,fromName,toName],[from.id,to.id,from.name,to.name]);
 $('#tramClose').onclick();at(from.x+2.2,from.z);tram.open();
 assert($('#tramTiming').children[2].children.some(item=>item.textContent===to.name+': about '+t+' seconds'));
}
console.log('PASS: the optional script-free time table matches all 20 in-park comparisons.');

const tramCar=scene.getObjectByName('Village tram');
const matrices=new T.Matrix4(),position=new T.Vector3();
function checkBatch(parent,name,expected,shadows=true){
 const batch=parent.children.find(o=>o.name===name);
 assert(batch?.isInstancedMesh&&batch.boundingSphere);
 assert.equal(batch.count,expected.length);
 assert.equal(batch.castShadow,shadows);assert.equal(batch.receiveShadow,shadows);
 for(const [i,xyz] of expected.entries()){
  batch.getMatrixAt(i,matrices);
  assert(position.setFromMatrixPosition(matrices).distanceTo(new T.Vector3(...xyz))<1e-5);
 }
 return batch;
}
checkBatch(scene,'Tram platforms',tram.stops.map(s=>[s.x+2.2,.1,s.z]));
checkBatch(scene,'Tram signposts',tram.stops.map(s=>[s.x+3,1.5,s.z]));
const corners=[[-1,-1.7],[-1,1.7],[1,-1.7],[1,1.7]];
checkBatch(tramCar,'Tram supports',corners.map(([x,z])=>[x,1.9,z]));
checkBatch(tramCar,'Tram benches',[[-.75,1,0],[.75,1,0]]);
const wheelBatch=checkBatch(tramCar,'Tram wheels',corners.map(([x,z])=>[x,.4,z*.7]),false);
wheelBatch.getMatrixAt(0,matrices);
assert(new T.Vector3(0,1,0).transformDirection(matrices).distanceTo(new T.Vector3(-1,0,0))<1e-5);
assert.equal(tramCar.children.filter(o=>o.isMesh).length,5);
const signMeshes=scene.children.filter(o=>o.isMesh&&o.material.map);
assert.equal(signMeshes.length,tram.stops.length);
assert.equal(new Set(signMeshes.map(o=>o.material.map)).size,tram.stops.length);
console.log('PASS: tram batches preserve platform and car placements, wheel orientation, shadows and individual signs.');

$('#tramClose').onclick();at(2.2,36);reduceMotion=true;tram.open();
const direct=$('#tramSkipAnimation');assert.equal(direct.checked,true);
direct.checked=false;tram.open();assert.equal(direct.checked,false,'reopening an active dialog preserves override');
$('#tramTo-meadow').onclick();assert(tram.active,'unchecked preference preserves animation');
tram.update(30,false);assert(!tram.active);
tram.open();assert.equal($('#tramSkipAnimation').checked,true,'each fresh trip follows device preference');
$('#tramTo-park').onclick();assert(!tram.active);assert.equal(camera.position.z,36);assert.equal(camera.position.x,2.2);
assert.equal(messages.at(-1),'Arrived at Park entrance.');assert.equal(document.activeElement,world);
reduceMotion=false;tram.open();assert.equal($('#tramSkipAnimation').checked,false);$('#tramClose').onclick();
assert.match(page,/device requests reduced motion/);
console.log('PASS: device reduced-motion default, deliberate animated override, fresh trip preference, direct platform arrival and focus.');
