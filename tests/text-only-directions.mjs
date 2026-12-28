import {frame} from './school-seating.mjs';
import assert from 'node:assert/strict';

const a=window.krownlandia, $=id=>document.querySelector('#'+id);
const trail=a.scene.getObjectByName('Walking guidance trail');
const direction=$('textDirections');
const toolbar=$('menuGroup-explore');
assert(toolbar.children.some(group=>group.children.includes(direction)));
const {boardPoint,stagePoint}=a.townSquare;
const saved=process.env.KROWNLANDIA_TEST_TEXT_DIRECTIONS==='saved';
const key='krownlandia-text-directions-v1';
assert.equal(direction.getAttribute('aria-pressed'),String(saved));
const at=p=>a.camera.position.set(p.x,1.75,p.z);
at(boardPoint);frame();assert(a.townSquare.open());
$('squareStage').onclick();frame();
assert.equal(trail.visible,!saved);
if(saved){
 assert.doesNotMatch($('guide').textContent,/gold trail/);
 direction.onclick();frame();
 assert.equal(localStorage.getItem(key),'0');
 assert(trail.visible);
}
assert.match($('guide').textContent,/follow the gold trail/);
const points=a.getState().rewards.points;
direction.onclick();frame();
assert.equal(localStorage.getItem(key),'1');
assert(!trail.visible);
assert.match($('guide').textContent,/Town Square stage · \d+ m · (ahead|behind you|to your (left|right))/);
assert.doesNotMatch($('guide').textContent,/gold trail/);
at(stagePoint);frame(1601);
assert.equal($('walkingGuideStatus').textContent,'Arrived at Town Square stage.');
assert(!trail.visible);
at(boardPoint);frame(1601);direction.onclick();frame();
assert(trail.visible);
assert.equal(localStorage.getItem(key),'0');
const write=localStorage.setItem;
localStorage.setItem=()=>{throw Error('Storage unavailable');};
try{
 direction.onclick();frame();
 assert.equal(direction.getAttribute('aria-pressed'),'true');
 assert(!trail.visible);
 assert.equal(localStorage.getItem(key),'0');
}finally{localStorage.setItem=write;}
assert.equal(a.getState().rewards.points,points);
console.log('PASS: Text-only directions honor the initial preference, save toggles, work with failed storage writes, and preserve arrival and points.');
