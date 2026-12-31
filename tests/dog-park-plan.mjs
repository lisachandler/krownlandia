import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html = readFileSync('dist/reports/dog-park-plan.html','utf8');
const nodes = {};
for (const id of ['s','sw','w','nw','n','ne','e','se','rest-choice','path-choice','route-status','route-reset','route-practice']) {
  assert(html.includes('id="'+id+'"'),id);
  nodes[id]={attributes:new Set(),small:{textContent:''},handlers:{},
    toggleAttribute(key,on){if(on)this.attributes.add(key);else this.attributes.delete(key);},
    querySelector(){return this.small;}, addEventListener(event,fn){this.handlers[event]=fn;},
    focus(){document.activeElement=this;}};
}
nodes['rest-choice'].value='nw';nodes['path-choice'].value='open';
globalThis.document={getElementById:id=>nodes[id]};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('No storage');}});
globalThis.fetch=()=>{throw Error('No network');};
const {planWalk}=await import('../dist/reports/dog-park-plan.js');
const legal={
 nw:{open:['s','sw','w','nw'],west:['s','se','e','ne','n','nw'],east:['s','sw','w','nw'],both:null},
 ne:{open:['s','se','e','ne'],west:['s','se','e','ne'],east:['s','sw','w','nw','n','ne'],both:null}
};
for(const [rest,scenarios] of Object.entries(legal)){
 for(const [availability,route] of Object.entries(scenarios)){
  const result=planWalk(rest,availability);
  assert.deepEqual(result.route,route);
  nodes['rest-choice'].value=rest;nodes['path-choice'].value=availability;nodes['path-choice'].handlers.change();
  for(const id of ['s','sw','w','nw','n','ne','e','se']){
   assert.equal(nodes[id].attributes.has('data-route'),Boolean(route?.includes(id)));
   assert.equal(nodes[id].attributes.has('data-closed'),result.closed.includes(id));
   assert.equal(nodes[id].small.textContent,result.closed.includes(id)?'Closed':route?.includes(id)?'On route':'');
   assert(!(route?.includes(id)&&result.closed.includes(id)));
  }
  if(route) assert(nodes['route-status'].textContent.includes((route.length-1)*2+' for the return trip'));
  else assert.match(nodes['route-status'].textContent,/unreachable/);
 }
}
assert.equal(planWalk('bad','open'),null);assert.equal(planWalk('nw','toString'),null);
nodes['route-reset'].handlers.click();
assert.equal(nodes['rest-choice'].value,'nw');assert.equal(nodes['path-choice'].value,'open');assert.equal(document.activeElement,nodes['rest-choice']);
assert.equal(nodes['route-practice'].hidden,false);
assert.match(html,/@johnsonlaz \(page 11\)/);
assert.match(html,/not live closures, real-world directions or animal-care guidance/);
assert.match(html,/<details id="route-practice" hidden>/);
assert.match(html,/<p id="route-status" role="status" aria-atomic="true">/);
assert.match(html,/<details><summary>Read a worked comparison/);
assert.match(readFileSync('dist/reports/og-walks-studio.html','utf8'),/href="dog-park-plan.html"/);
assert.match(readFileSync('dist/reports/yet-to-build.html','utf8'),/Dog Park @johnsonlaz<\/td><td>11<\/td><td>Inspired <a href="dog-park-plan.html"/);
console.log('PASS: eight layouts, accessible route labels and closure readback, reset, attribution and no persistence.');
