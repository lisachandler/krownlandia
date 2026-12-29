import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installSafari} from '../dist/safari.js';
import {createRewards} from '../dist/rewards-core.js';
import './school-seating.mjs';

const $=id=>document.querySelector('#'+id);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(66);
let exits=0, rewardData=null,reduced=false,allowed=true;
const rewards=createRewards({getItem:()=>rewardData,setItem:(_,value)=>{rewardData=value;}});
const ride=installSafari({
 scene,camera,pause(){},onExit(){exits++;},getProgress:rewards.state,
 recordSighting:slug=>rewards.mark('safari-sighting-'+slug),
 rewardClaimed:()=>rewards.status('safari').claimed,reduceMotion:()=>reduced,canSkip:()=>allowed,
});
const skip=$('safariSkip'),next=$('safariNext'),field=$('safariFieldGuide'),pause=$('safariPause'),paper=$('safariFieldPaper');
const slugs=['giraffe','elephant','zebra','lion','hippo','flamingo'];
const habitats=[[64,-24],[87,-26],[105,-43],[95,-66],[70,-65],[55,-48]];
const jeep=scene.getObjectByName('Safari vehicle');
skip.onclick();assert.equal(ride.state().phase,'idle');assert.equal(exits,0);
ride.board();
skip.focus();ride.update(.1,false,100);pause.onclick();
assert(ride.state().paused);assert.equal(ride.state().phase,'travel');
for(const [i,[x,z]] of habitats.entries()){
 assert(!skip.hidden);assert.equal(skip.textContent,'Skip drive');
 skip.onclick();
 assert.deepEqual([ride.state().phase,ride.state().stop,ride.state().progress,ride.state().paused],['stop',i,1,false]);
 assert(camera.position.distanceTo(new T.Vector3(x,2.05,z))<1e-9);
 assert(jeep.position.distanceTo(new T.Vector3(x,.1,z))<1e-9);
 assert($('safariTitle').textContent.startsWith((i+1)+' / 6'));assert.match($('safariText').textContent,/^Arrived at /);
 assert(!field.hidden&&!field.open&&skip.hidden&&pause.hidden);
 assert.equal(paper.href,'/reports/safari-field-guide.html#'+slugs[i]);assert.equal(paper.target,'_blank');
 assert.equal(document.activeElement,next);
 const landed=camera.position.clone();
 skip.onclick();
 for(let n=0;n<60;n++)ride.update(.1,false,100+n*100);
 assert(camera.position.equals(landed));assert.equal(ride.state().stop,i);
 assert.equal(rewards.state().done.length,i);
 assert(!rewards.status('safari').ready);assert(!ride.completed);
 field.open=true;$('safariRecordSighting').onclick();
 assert.equal(rewards.state().done.length,i+1);assert.equal(rewards.state().points,0);
 next.onclick();assert.equal(document.activeElement,skip);assert.equal(paper.href,undefined);
}
assert.equal(ride.collection()[0].id,'safari-notebook');
assert.equal(ride.state().phase,'return');assert.equal(skip.textContent,'Skip return drive');
assert.equal(exits,0);skip.onclick();assert(ride.completed);assert.equal(exits,1);
assert.deepEqual(camera.position.toArray(),[47,1.75,-24]);
assert(skip.hidden);assert.equal(document.activeElement,next);
assert.equal(rewards.state().points,0);
rewards.mark('safari-complete'); // Existing world update marks completion; the ride still grants no points.
assert.equal(rewards.claim('safari','task','gate'),0);
assert.equal(rewards.claim('safari','task','safari'),60);
assert.equal(rewards.claim('safari','task','safari'),0);
ride.update(.1,false,600);assert(next.hidden);
skip.onclick();assert.equal(exits,1);
ride.board();
assert(!skip.hidden);
for(let n=0;n<70;n++)ride.update(.1,false,700+n*100);
assert.equal(ride.state().phase,'stop');
assert.equal(ride.state().stop,0);
ride.exit();assert.equal(exits,2);assert(skip.hidden);
assert.equal(rewards.state().points,60);
console.log('PASS: Safari skips only the current leg, snaps to all six original viewpoints, preserves station claim and sightings, handles focus and replays normally.');

const still=$('safariStill');
assert(still.hidden);still.onclick();assert(still.hidden);
reduced=true;
const savedBefore=rewards.state();
ride.board();assert.deepEqual([ride.state().phase,ride.state().stop],['stop',0]);
assert.equal(still.getAttribute('aria-pressed'),'true');
for(const [i,[x,z]] of habitats.entries()){
 assert.deepEqual([ride.state().phase,ride.state().stop,ride.state().progress],['stop',i,1]);
 assert(camera.position.distanceTo(new T.Vector3(x,2.05,z))<1e-9);
 assert.equal(paper.href,'/reports/safari-field-guide.html#'+slugs[i]);
 assert(skip.hidden&&pause.hidden);
 ride.update(.1,false,900,true);assert(camera.position.distanceTo(new T.Vector3(x,2.05,z))<1e-9);
 next.focus();next.onclick();
 if(i<5)assert.equal(document.activeElement,next);
}
assert.equal(ride.state().phase,'idle');assert.equal(exits,3);assert(still.hidden);
assert.equal(document.activeElement,$('safariExit'),'claimed reward does not leave focus on a hidden button');
assert.deepEqual(rewards.state(),savedBefore,'no automatic sightings or reward changes');
ride.exit();ride.board();field.open=true;
still.onclick();assert.equal(still.getAttribute('aria-pressed'),'false');assert(field.open,'changing mode at a stop keeps the field note open');
next.onclick();assert.equal(ride.state().phase,'travel');ride.update(.1,false,1000,true);
assert(ride.state().progress>0&&ride.state().progress<1);
allowed=false;still.onclick();assert.equal(still.getAttribute('aria-pressed'),'false');skip.onclick();assert.equal(ride.state().phase,'travel');
allowed=true;pause.onclick();still.onclick();assert.equal(ride.state().phase,'stop');assert.equal(ride.state().stop,1);
assert(!ride.state().paused);assert.equal(still.getAttribute('aria-pressed'),'true');next.onclick();
assert.deepEqual([ride.state().phase,ride.state().stop],['stop',2]);
ride.exit();reduced=false;ride.board();assert.equal(still.getAttribute('aria-pressed'),'false');assert.equal(ride.state().phase,'travel');ride.exit();
assert.deepEqual(rewards.state(),savedBefore);
console.log('PASS: habitat-only default and manual override, six stationary stops with field notes, return, focus, blocked controls and replay; no additional sightings or rewards.');
