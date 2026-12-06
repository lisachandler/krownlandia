import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installSafari} from '../dist/safari.js';
import {createRewards} from '../dist/rewards-core.js';
import './school-seating.mjs';

const $=id=>document.querySelector('#'+id);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(66);
let exits=0, rewardData=null;
const rewards=createRewards({getItem:()=>rewardData,setItem:(_,value)=>{rewardData=value;}});
const ride=installSafari({
 scene,camera,pause(){},onExit(){exits++;},getProgress:rewards.state,
 recordSighting:slug=>rewards.mark('safari-sighting-'+slug),
 rewardClaimed:()=>rewards.status('safari').claimed,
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
