import assert from 'node:assert/strict';
import {frame} from './school-seating.mjs';

const a=window.krownlandia;
const by=id=>document.querySelector('#'+id);
const interact=by('interact'),place=by('place'),stop=by('stopDirections'),rest=by('findRest');
const watch=(node,key)=>{
 let value=node[key],count=0;
 Object.defineProperty(node,key,{get:()=>value,set(next){value=next;count++;}});
 return ()=>count;
};
frame();
const writes=[watch(interact,'hidden'),watch(interact,'textContent'),watch(place,'textContent'),watch(stop,'disabled'),watch(rest,'disabled')];
const counts=()=>writes.map(f=>f());
const steady=()=>{
 const before=counts();
 for(let i=0;i<120;i++)frame();
 assert.deepEqual(counts(),before,'steady frames do not rewrite park labels or controls');
};
steady();
const first=counts();
a.camera.position.set(-9,1.75,-9);frame();
assert.equal(interact.textContent,'E · Talk to Pip');
assert.equal(interact.hidden,false);
assert.notEqual(counts()[1],first[1]);
assert.notEqual(counts()[2],first[2]);
by('mapButton').onclick();frame();
assert.equal(interact.hidden,true);
by('mapClose').onclick();frame();
assert.equal(interact.hidden,false);
steady();
stop.onclick();frame();assert.equal(stop.disabled,true);
const seat=a.school.seats[0];
a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());frame();
assert.equal(interact.hidden,true);assert.equal(rest.disabled,true);
a.seating.stand();frame();assert.equal(rest.disabled,false);
steady();
console.log('PASS: steady frames skip repeated HUD writes, with prompt, place, modal, direction and seat transitions unchanged.');
