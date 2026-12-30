import assert from 'node:assert/strict';

const preference={matches:false};
globalThis.matchMedia=()=>preference;
const {frame}=await import('./school-seating.mjs');
const {scene,camera}=window.krownlandia;
const waterfall=scene.getObjectByName('Palace waterfalls'),garden=scene.getObjectByName('Garden fireflies'),
 forest=scene.getObjectByName('Forest fireflies · Woodland edge'),ring=scene.getObjectByName('Pond ripple');
assert(waterfall&&garden&&forest&&ring);
document.querySelector('#night').onclick();
assert(window.krownlandia.getState().night);
camera.position.set(-25,1.75,130);frame();
assert(garden.visible&&forest.visible&&waterfall.visible);
const sample=()=>[waterfall.instanceMatrix.version,garden.instanceMatrix.version,forest.instanceMatrix.version,ring.scale.x];
const moving=sample();frame(50);assert(sample().every((v,i)=>v!==moving[i]));
preference.matches=true;frame();
const still=sample();assert(still.slice(0,3).every((v,i)=>v>moving[i]));
for(let i=0;i<20;i++)frame(50);
assert.deepEqual(sample(),still);assert(garden.visible&&forest.visible&&waterfall.visible);
camera.position.set(0,1.75,30);frame();assert(!forest.visible);
camera.position.set(-25,1.75,130);frame();assert(forest.visible);assert.deepEqual(sample(),still);
preference.matches=false;frame(50);assert(sample().every((v,i)=>v!==still[i]));
console.log('PASS: live motion preference freezes and resumes ambient effects, retaining nearby night visibility.');

const stars=scene.getObjectByName('Krownlandia night sky');
const writes=[];
for(const [obj,key] of [[scene,'environmentIntensity'],[stars.material,'opacity'],[garden.material,'opacity'],[forest.material,'opacity']]){
 let value=obj[key],count=0;
 Object.defineProperty(obj,key,{get:()=>value,set(next){value=next;count++;}});
 writes.push(()=>count);
}
const lightWrites=()=>writes.map(read=>read());
for(let i=0;i<70;i++)frame(50);
const nightWrites=lightWrites();
for(let i=0;i<20;i++)frame(50);
assert.deepEqual(lightWrites(),nightWrites,'steady night does not repaint ambient lighting');
camera.position.x+=1;frame();
assert(stars.position.equals(camera.position),'visible sky still follows the moving camera');
assert.deepEqual(lightWrites(),nightWrites);
document.querySelector('#night').onclick();frame(50);
assert(lightWrites().every((n,i)=>n>nightWrites[i]),'day transition still updates every light value');
for(let i=0;i<70;i++)frame(50);
const dayWrites=lightWrites();
for(let i=0;i<20;i++)frame(50);
assert.deepEqual(lightWrites(),dayWrites,'steady day does not repaint ambient lighting');
assert(!stars.visible&&!garden.visible&&!forest.visible);
console.log('PASS: settled lighting skips repeated writes while fades, daylight visibility and sky tracking stay intact.');

const park=window.krownlandia,$=id=>document.querySelector('#'+id);
const cup=scene.getObjectByName('Served coffee'),steam=scene.getObjectByName('Coffee steam'),arm=scene.getObjectByName('Cafe barista waving arm');
camera.position.set(24,1.75,-18);frame();
assert.notEqual(arm.rotation.z,-.15,'normal approach starts the wave');
park.interact();
const order=()=>$('rewardBody').children.find(el=>el.className==='coffee-choice'&&!el.disabled).onclick();
order();frame(50);
assert(cup.visible&&steam.visible);
assert(cup.position.z< -19.6,'normal service slides the drink forward');
const animatedSteam=steam.instanceMatrix.version;
preference.matches=true;frame();
assert.equal(arm.rotation.z,-.15);assert.equal(cup.position.z,-19.5);assert(!steam.visible);
for(let i=0;i<3;i++)frame(20);
assert.equal(steam.instanceMatrix.version,animatedSteam);
preference.matches=false;frame();
assert.equal(cup.position.z,-19.5,'returning to full motion cannot rewind the served drink');
assert.equal(arm.rotation.z,-.15,'the interrupted wave does not restart');
assert(steam.visible);
preference.matches=true;const before=JSON.stringify(park.getState().rewards);order();frame();
assert(cup.visible&&!steam.visible);assert.equal(cup.position.z,-19.5);
assert.equal(JSON.stringify(park.getState().rewards),before,'a repeat order preserves existing reward state');
console.log('PASS: cafe reduced motion delivers drinks immediately, suppresses steam and gestures, and never rewinds an interrupted handoff.');

const hostMeshes=park.residents.people.map(p=>{
 const meshes=[];p.root.traverse(o=>{if(o.isMesh)meshes.push(o);});return meshes;
});
assert(hostMeshes.every(meshes=>meshes.length===12));
assert.equal(new Set(hostMeshes.flat().map(m=>m.geometry)).size,10);
assert.equal(new Set(hostMeshes.flat()).size,36,'individual host meshes and transforms remain independent');
for(const meshes of hostMeshes.slice(1)){
 assert.deepEqual(meshes.map(m=>m.geometry),hostMeshes[0].map(m=>m.geometry));
 assert.deepEqual(meshes.map(m=>m.position.toArray()),hostMeshes[0].map(m=>m.position.toArray()));
}
assert.equal(new Set(hostMeshes.map(meshes=>meshes[0].material)).size,3,'outfits remain distinct');
assert.equal(new Set(hostMeshes.map(meshes=>meshes[1].material)).size,3,'skin materials remain distinct');
assert.equal(new Set(hostMeshes.map(meshes=>meshes[11].material.map)).size,3,'name signs retain separate textures');
assert(hostMeshes.flat().every(m=>m.castShadow));
console.log('PASS: three village hosts share ten geometries while preserving independent meshes, poses, materials and name textures.');

const host=park.residents.people[0];
preference.matches=false;camera.position.set(host.x+1,1.75,host.z+1);frame(20);
assert.notEqual(host.arm.rotation.z,.08);assert.notEqual(host.root.position.y,0);
preference.matches=true;frame(20);
assert.equal(host.arm.rotation.z,.08);assert.equal(host.root.position.y,0);
const yaw=host.root.rotation.y;camera.position.set(host.x-1,1.75,host.z+1);
frame(40);assert.equal(host.root.rotation.y,yaw);
$('rewardClose').onclick();
assert(park.residents.open());assert.match($('residentTitle').textContent,new RegExp(host.name));
$('residentClose').onclick();
preference.matches=false;frame(20);
assert.notEqual(host.arm.rotation.z,.08);assert.notEqual(host.root.rotation.y,yaw);
assert(park.residents.progress().met.includes(host.id));
console.log('PASS: village hosts stay still with reduced motion; greeting progress and normal animation still work.');

// Use the host update directly so only host animation contributes to the transform changes.
const residents=park.residents;
camera.position.set(host.x+6,1.75,host.z);residents.update(500);
assert.notEqual(host.root.position.y,0,'nearby hosts still bob outside waving range');
assert.equal(host.arm.rotation.z,.08);
assert(residents.people.slice(1).every(p=>p.root.position.y===0&&p.arm.rotation.z===.08));
camera.position.set(host.x+12,1.75,host.z);residents.update(600);
assert.equal(host.root.position.y,0,'the facing cutoff also resets idle motion');
for(const ms of [700,800,900]){
 residents.update(ms);
 assert(residents.people.every(p=>p.root.position.y===0&&p.arm.rotation.z===.08));
}
camera.position.set(host.x+1,1.75,host.z);residents.update(1000);
assert.notEqual(host.root.position.y,0);
assert.notEqual(host.arm.rotation.z,.08);
console.log('PASS: distant village hosts rest at their base pose and animate again on approach.');

const river=park.riverbend,point=river.boardPoint,boat=scene.getObjectByName('Riverbend lantern boat 1');
const riverRewards=JSON.stringify(park.getState().rewards);
camera.position.set(point.x,1.75,point.z);frame();
preference.matches=true;frame();
assert(river.open());assert.equal($('riverFestivalStillGuide').href,'/reports/village-craft-guide.html#riverbend-lanterns');
$('riverFestivalStart').onclick();assert(river.state().paused);assert.equal($('riverFestivalPause').textContent,'Resume');
const stillBoat=boat.position.clone();
for(let i=0;i<6;i++)frame(50);
assert(boat.position.equals(stillBoat));assert.equal(river.state().elapsed,0);
preference.matches=false;frame(50);assert(boat.position.equals(stillBoat));assert(river.state().paused);
$('riverFestivalPause').onclick();frame(50);assert(river.state().elapsed>0);
const movingBoat=boat.position.clone(),elapsed=river.state().elapsed;
preference.matches=true;frame(50);assert(river.state().paused);assert.equal(river.state().elapsed,elapsed);assert(boat.position.equals(movingBoat));
$('riverFestivalPause').onclick();frame(50);assert(!river.state().paused);assert(river.state().elapsed>elapsed);
$('riverFestivalStop').onclick();assert(!river.state().active);
assert.equal(JSON.stringify(park.getState().rewards),riverRewards);
console.log('PASS: Riverbend boats start still with reduced motion, freeze on a live switch, and resume only by visitor choice.');

const pip=scene.getObjectByName('Pip the gardener'),crown=scene.getObjectByName('Founder’s Krown pickup');
assert(pip&&crown&&crown.visible);
preference.matches=false;
camera.position.set(-8,1.75,-9);frame(50);
assert.equal(pip.rotation.y,Math.PI/2);
const spin=crown.rotation.y;frame(50);assert.notEqual(crown.rotation.y,spin);
preference.matches=true;
camera.position.set(-10,1.75,-9);frame(50);
assert.equal(pip.rotation.y,Math.PI/2);assert.equal(crown.rotation.y,0);assert.equal(crown.position.y,1.3);
for(let i=0;i<6;i++)frame(50);
assert.equal(crown.rotation.y,0);assert.equal(crown.position.y,1.3);
park.interact();assert($('talk').open,'Pip still opens the welcome');
$('closeTalk').onclick();
preference.matches=false;frame(50);
assert.equal(pip.rotation.y,-Math.PI/2);
assert.notEqual(crown.rotation.y,0);
let angles=0;
const atan2=Math.atan2;
try{
 Math.atan2=(x,z)=>{if(x===-1&&z===0)angles++;return atan2(x,z);};
 for(let i=0;i<5;i++)frame(50);
}finally{Math.atan2=atan2;}
assert.equal(angles,0,'idle frames do not recompute Pip’s heading');
camera.position.set(18,1.75,-47);preference.matches=true;frame(50);
park.interact();assert(park.getState().collected);assert(!crown.visible);
const finalSpin=crown.rotation.y,finalHeight=crown.position.y;
preference.matches=false;for(let i=0;i<6;i++)frame(50);
assert.equal(crown.rotation.y,finalSpin);assert.equal(crown.position.y,finalHeight);
console.log('PASS: still first-visit characters, live motion switch, stationary facing reuse, welcome, crown collection and no hidden animation.');
