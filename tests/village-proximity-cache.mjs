import assert from 'node:assert/strict';
import './school-seating.mjs';

const {camera,villages}=window.krownlandia;
const at=(x,z)=>camera.position.set(x,1.75,z);
const homes=villages.homes, crafts=villages.craftPlaces;
let homeChecks=0,craftChecks=0;
for(const [group,count] of [[homes,()=>homeChecks++],[crafts,()=>craftChecks++]]){
 const find=group.find;
 group.find=function(...args){count();return find.apply(this,args);};
}
function check(home,mail,craft){
 assert.equal(villages.near,home);
 assert.equal(villages.mailboxNear,mail);
 assert.equal(villages.craftNear,craft);
 assert.equal(villages.visitedVillage,home?.village);
}
function steady(home,mail,craft){
 const before=[homeChecks,craftChecks];
 for(let i=0;i<120;i++){
  camera.rotation.y=i*.01;
  check(home,mail,craft);
 }
 assert.deepEqual([homeChecks,craftChecks],before);
}
for(const home of homes){
 at(home.x,home.z);check(home,null,null);steady(home,null,null);
 at(home.mailbox.x,home.mailbox.z);check(null,home,null);steady(null,home,null);
}
for(const craft of crafts){
 at(craft.x,craft.z);check(null,null,craft);steady(null,null,craft);
 villages.openCraft();assert(villages.isOpen);
 document.querySelector('#villageMenu').close();
 at(craft.x,craft.z+1.7);assert.equal(villages.craftNear,null);
 villages.openCraft();assert.equal(villages.isOpen,false,'an action must see camera movement before the next frame');
}
const near=homes[0];
at(near.x+4.01,near.z);assert.equal(villages.near,null);
at(near.x+3.99,near.z);assert.equal(villages.near,near);
at(near.mailbox.x,near.mailbox.z+1.26);assert.equal(villages.mailboxNear,null);
at(near.mailbox.x,near.mailbox.z+1.24);assert.equal(villages.mailboxNear,near);
console.log('PASS: turning reuses village lookups; all homes, mailboxes, craft approaches, and changed ranges are detected immediately.');
