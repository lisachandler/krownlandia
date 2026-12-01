import assert from 'node:assert/strict';
import {installJourney} from '../dist/journey.js';
import './school-seating.mjs';

const a=window.krownlandia,$=id=>document.querySelector('#'+id),scene=new a.scene.constructor();
let exits=0;
const ride=installJourney({scene,camera:a.camera,colliders:[],pause:()=>{},onExit:()=>exits++});
const motion=$('journeyMotion'),status=$('journeyMotionStatus'),action=$('journeyAction');
const advance=()=>{for(let n=0;n<61;n++)ride.update(.1,false);};
assert(ride.board());assert.equal(motion.hidden,false);
$('journeyCompact').onclick();assert.equal(motion.hidden,false);
ride.update(.1,false);const before=ride.state().progress,camera=a.camera.position.clone();
motion.focus();motion.onclick();
assert.equal(motion.textContent,'Resume ride');assert.match(status.textContent,/Journey paused/);
for(let n=0;n<20;n++)ride.update(.1,n%2===0);
assert.equal(ride.state().progress,before);assert(a.camera.position.equals(camera));
motion.onclick();assert.match(status.textContent,/Journey resumed/);
ride.update(.1,true);assert.equal(ride.state().progress,before);assert.equal(motion.textContent,'Pause ride');
advance();assert.equal(ride.state().phase,'stop');assert.equal(motion.hidden,true);assert.equal(document.activeElement,action);
motion.onclick();assert.equal(motion.textContent,'Pause ride');
for(let i=0;i<6;i++){assert.equal(ride.state().phase,'stop');action.onclick();if(i<5)advance();}
assert.equal(ride.state().phase,'return');assert.equal(motion.hidden,false);
motion.onclick();advance();assert(!ride.completed);assert.equal(ride.state().phase,'return');
motion.focus();motion.onclick();advance();assert(ride.completed);assert.equal(exits,1);assert(motion.hidden);assert.equal(document.activeElement,action);
ride.exit();assert(ride.board());assert.equal(motion.textContent,'Pause ride');motion.onclick();ride.exit();
motion.onclick();assert.equal(status.textContent,'');assert.equal(exits,2);assert(ride.board());assert.equal(motion.textContent,'Pause ride');
console.log('PASS: Great Journey motion pauses between chapters and on return; compact mode, focus, overlapping holds, completion, exit and replay remain usable.');

// The full world can reset orientation while paused; the ride still owns the view.
ride.update(.1,false);
const heldCamera=a.camera.position.clone(),heldRotation=a.camera.quaternion.clone();
motion.onclick();
for(let i=0;i<6;i++){
 a.camera.quaternion.identity();
 ride.update(.1,false);
 assert(a.camera.position.equals(heldCamera));
 assert(a.camera.quaternion.angleTo(heldRotation)<1e-7);
}
motion.onclick();ride.update(.1,false);
assert(!a.camera.position.equals(heldCamera));
