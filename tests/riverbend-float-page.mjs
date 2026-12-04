import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const park=readFileSync('dist/riverbend.js','utf8'), guide=readFileSync('dist/reports/village-craft-guide.html','utf8');
assert.match(guide,/<details id="cast-practice" hidden>/);
assert.match(guide,/Imagine the bank on one side and moving water farther out/);
assert.match(guide,/src="riverbend-float\.js"/);
assert.match(park,/village-craft-guide\.html#riverbend-casting/);
const make=()=>({events:{},addEventListener(k,f){this.events[k]=f;},focus(){this.focused=true;}});
const [bank,current,reel,status]=Array.from({length:4},make);
const panel={...make(),open:false,hidden:true,querySelector:k=>({'#guide-cast-bank':bank,'#guide-cast-current':current,'#guide-cast-reel':reel,'#guide-cast-status':status})[k]};
globalThis.document={querySelector:()=>panel};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('Casting should not touch storage');}});
await import('../dist/reports/riverbend-float.js');
assert(!panel.hidden&&reel.disabled);
bank.events.click();assert.match(status.textContent,/Line ready/);
panel.open=true;
for(const [b,motion,finish] of [[bank,'rests beside the bank','leaving a ring'],[current,'drifts along the current','a curved wake']]){
 b.events.click();
 assert(status.textContent.includes(motion)&&park.includes(status.textContent));
 assert(bank.disabled&&current.disabled&&!reel.disabled&&reel.focused);
 const line=status.textContent;current.events.click();assert.equal(status.textContent,line);
 reel.events.click();
 assert(status.textContent.includes(finish)&&park.includes(status.textContent));
 assert(reel.disabled&&!bank.disabled&&!current.disabled&&b.focused);
}
current.events.click();panel.open=false;reel.events.click();assert.match(status.textContent,/drifts/);
panel.events.toggle();assert(reel.disabled);assert.match(status.textContent,/Line ready/);
console.log('PASS: both cast and reel outcomes match the park, focus is restored, and collapsed controls are inert.');
