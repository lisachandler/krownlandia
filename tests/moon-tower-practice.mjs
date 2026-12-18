import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../dist/reports/moon-tower-lookout.html',import.meta.url),'utf8');
assert.match(html,/@munere \(page 11\)/);
assert.match(html,/Choose what your scene shows[\s\S]*See one way to tell it[\s\S]*<details id="moon-practice" hidden>/);
assert.match(html,/id="moon-feedback" role="status"/);
const ids=['practice','scene','view','check','feedback'];
const elements=Object.fromEntries(ids.map(id=>['moon-'+id,{events:{},addEventListener(event,fn){this.events[event]=fn;}}]));
globalThis.document={getElementById:id=>elements[id]};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('exercise used storage');}});
const [panel,scene,view,check,feedback]=ids.map(id=>elements['moon-'+id]);
Object.assign(panel,{hidden:true,open:false});scene.value='both';view.value='';
await import('../dist/reports/moon-tower-practice.js');
assert(!panel.hidden&&!panel.open&&check.disabled);
panel.open=true;
for(const [goal,correct] of Object.entries({both:'river',blocked:'garden',left:'steps'})){
 scene.value=goal;scene.events.change();
 for(const [position,evidence] of Object.entries({
  steps:/moon is left.*lamp is outside/, garden:/see the lamp.*roof hides the moon/, river:/lamp to the left.*moon to the right/,
 })){
  view.value=position;view.events.change();
  assert(!check.disabled);assert.equal(feedback.textContent,'');
  check.events.click();
  assert.match(feedback.textContent,evidence);
  assert.match(feedback.textContent,position===correct?/fits the scene/:/Try another/);
 }
}
panel.open=false;panel.events.toggle();
assert(check.disabled&&view.value==='');assert.equal(scene.value,'both');
check.events.click();assert.equal(feedback.textContent,'');
console.log('PASS: all nine scene/viewpoint pairs, source credit, paper fallback, clear-on-close and no storage.');
