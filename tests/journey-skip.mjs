import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {CHAPTERS} from '../dist/journey-core.js';
import {installJourney} from '../dist/journey.js';
import './school-seating.mjs';

const camera=new T.PerspectiveCamera(),scene=new T.Scene(),$=id=>document.querySelector('#'+id);
const points=[[-32,-36],[-43,-42],[-45,-54],[-40,-65],[-29,-67],[-22,-57],[-24,-44],[-32,-36]].map(([x,z])=>new T.Vector3(x,.35,z));
const curve=new T.CatmullRomCurve3(points);
let allowed=true,claimed=false,exits=0,guidance=null;
const ride=installJourney({scene,camera,colliders:[],pause(){},onExit(){exits++;},rewardClaimed:()=>claimed,guideTo:id=>{guidance=id},canSkip:()=>allowed});
const skip=$('journeySkip'),motion=$('journeyMotion'),action=$('journeyAction'),status=$('journeyMotionStatus');
skip.onclick();assert.equal(ride.state().phase,'idle');assert.equal(exits,0);
assert(ride.board());$('journeyCompact').onclick();assert(!skip.hidden);
motion.onclick();allowed=false;skip.onclick();
assert.equal(ride.state().phase,'travel');assert.equal(motion.textContent,'Resume ride');
allowed=true;
for(const [i,ch] of CHAPTERS.entries()){
 assert.equal(skip.textContent,'Skip to chapter');
 skip.focus();skip.onclick();
 assert.deepEqual([ride.state().phase,ride.state().stop,ride.state().progress],['stop',i,1]);
 assert(camera.position.distanceTo(curve.getPoint((i+1)/7).setY(1.8))<1e-9);
 assert.equal(document.activeElement,action);assert.equal(action.textContent,ch.action);
 assert(status.textContent.includes(ch.title));
 assert(skip.hidden&&motion.hidden&&!ride.completed);assert.equal(guidance,null);
 skip.onclick();ride.update(.1,false);assert.equal(ride.state().stop,i);
 action.onclick();assert.equal(document.activeElement,skip);
}
assert.equal(ride.state().phase,'return');assert(!ride.completed);assert.equal(skip.textContent,'Skip return travel');
skip.onclick();assert(ride.completed);assert.equal(exits,1);
assert.deepEqual(camera.position.toArray(),[-29,1.75,-33]);assert.equal(document.activeElement,action);
assert.equal(action.textContent,'Find my reward');assert.equal(guidance,null);
skip.onclick();assert.equal(exits,1);action.onclick();assert.equal(guidance,'journey');

claimed=true;assert(ride.board());ride.update(.1,false);assert.equal(ride.state().phase,'travel');
for(let i=0;i<61;i++)ride.update(.1,false);
assert.equal(ride.state().phase,'stop');action.onclick();
for(let i=1;i<6;i++){skip.onclick();action.onclick();}
skip.focus();skip.onclick();assert.equal(exits,2);
assert(action.hidden);assert.equal(document.activeElement,$('journeyExit'));
ride.exit();assert(ride.board());assert(!skip.hidden);ride.exit();skip.onclick();assert.equal(exits,3);
console.log('PASS: skip uses each usual chapter pose, preserves required actions and reward guidance, handles focus, pause, unavailable controls, replay and exit.');
