import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {CHAPTERS} from '../dist/journey-core.js';
import {installJourney} from '../dist/journey.js';
import './school-seating.mjs';

const camera=new T.PerspectiveCamera(),scene=new T.Scene(),$=id=>document.querySelector('#'+id);
const points=[[-32,-36],[-43,-42],[-45,-54],[-40,-65],[-29,-67],[-22,-57],[-24,-44],[-32,-36]].map(([x,z])=>new T.Vector3(x,.35,z));
const curve=new T.CatmullRomCurve3(points);
let reduced=false,allowed=true,claimed=false,exits=0,guidance=null,claimReads=0;
const ride=installJourney({scene,camera,colliders:[],pause(){},onExit(){exits++;},rewardClaimed:()=>{claimReads++;return claimed;},guideTo:id=>{guidance=id},canSkip:()=>allowed,reduceMotion:()=>reduced});
const skip=$('journeySkip'),motion=$('journeyMotion'),action=$('journeyAction'),status=$('journeyMotionStatus'),chapter=$('journeyChapterLink'),compact=$('journeyCompact');
skip.onclick();assert.equal(ride.state().phase,'idle');assert.equal(exits,0);
for(let i=0;i<240;i++)ride.update(.016,false);assert.equal(claimReads,0,'idle ride never reads claims');
assert(ride.board());compact.onclick();assert(!skip.hidden&&chapter.hidden);assert.equal(chapter.target,'_blank');assert.equal(chapter.rel,'noopener');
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
 assert(chapter.hidden);compact.onclick();assert(!chapter.hidden);
 assert.equal(chapter.href,'/reports/great-journey-chapters.html#chapter-'+(i+1));
 assert.equal(ride.state().phase,'stop');assert.equal(guidance,null);
 compact.onclick();assert(chapter.hidden);assert.equal(chapter.href,undefined);
 compact.onclick();assert(!chapter.hidden);
 assert(skip.hidden&&motion.hidden&&!ride.completed);assert.equal(guidance,null);
 skip.onclick();ride.update(.1,false);assert.equal(ride.state().stop,i);
 action.onclick();assert(chapter.hidden);assert.equal(chapter.href,undefined);assert.equal(document.activeElement,skip);
 compact.onclick();
}
assert.equal(ride.state().phase,'return');assert(chapter.hidden);assert.equal(claimReads,0,'travel and chapter stops do not read claims');assert(!ride.completed);assert.equal(skip.textContent,'Skip return travel');
skip.onclick();assert(ride.completed);assert.equal(exits,1);
assert.deepEqual(camera.position.toArray(),[-29,1.75,-33]);assert.equal(document.activeElement,action);
assert.equal(action.textContent,'Find my reward');assert.equal(guidance,null);assert.equal(claimReads,1,'one direct read on arrival');
skip.onclick();assert.equal(exits,1);action.onclick();assert.equal(guidance,'journey');

claimed=true;assert(ride.board());ride.update(.1,false);assert.equal(ride.state().phase,'travel');
for(let i=0;i<61;i++)ride.update(.1,false);
assert.equal(ride.state().phase,'stop');action.onclick();
for(let i=1;i<6;i++){skip.onclick();action.onclick();}
skip.focus();skip.onclick();assert.equal(exits,2);
assert(action.hidden);assert.equal(document.activeElement,$('journeyExit'));
ride.exit();assert(ride.board());assert(!skip.hidden);ride.exit();skip.onclick();assert.equal(exits,3);
console.log('PASS: skip uses each usual chapter pose, preserves required actions and reward guidance, handles focus, pause, unavailable controls, replay and exit; chapter links match each stop and hide in compact mode and travel.');

const still=$('journeyStill');
assert(still.hidden);
still.onclick();assert(still.hidden,'closed mode control is inert');
reduced=true;claimed=false;
assert(ride.board());assert.equal(ride.state().phase,'stop');assert.equal(ride.state().stop,0);
assert.equal(still.getAttribute('aria-pressed'),'true');assert(!still.hidden);
for(let i=0;i<6;i++){
 assert.deepEqual([ride.state().phase,ride.state().stop,ride.state().progress],['stop',i,1]);
 const pose=camera.position.clone();
 for(let j=0;j<4;j++)ride.update(.1,false);
 assert(camera.position.equals(pose),'chapter view is held');
 assert.equal(action.textContent,CHAPTERS[i].action);
 action.focus();
 action.onclick();
 if(i<5)assert.equal(document.activeElement,action);
}
assert.equal(ride.state().phase,'idle');assert.equal(exits,4);
assert.equal(action.textContent,'Find my reward');assert.equal(document.activeElement,action);assert(still.hidden);
ride.exit();
assert(ride.board());still.onclick();assert.equal(still.getAttribute('aria-pressed'),'false');
action.onclick();assert.equal(ride.state().phase,'travel');ride.update(.1,false);
assert(ride.state().progress>0&&ride.state().progress<1);
allowed=false;still.onclick();assert.equal(still.getAttribute('aria-pressed'),'false');assert.equal(ride.state().phase,'travel');
allowed=true;motion.onclick();still.onclick();assert.equal(ride.state().phase,'stop');assert.equal(ride.state().stop,1);assert.equal(still.getAttribute('aria-pressed'),'true');
action.onclick();assert.equal(ride.state().stop,2);assert.equal(ride.state().phase,'stop');
ride.exit();reduced=false;assert(ride.board());assert.equal(still.getAttribute('aria-pressed'),'false');assert.equal(ride.state().phase,'travel');ride.exit();
console.log('PASS: reduced motion starts at chapter one, each action is required, all subsequent travel and return are skipped; manual override, pause, replay and unavailable controls are respected.');
