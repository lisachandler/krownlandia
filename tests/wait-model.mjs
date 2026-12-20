import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = name => readFileSync(new URL('../dist/reports/'+name, import.meta.url), 'utf8');
const html = read('compare-wait-times.html');
assert.match(html, /@ghobson \(historical inventory, page 10\)/);
assert.match(html, /<details><summary>Check the changed wait/);
assert.match(html, /<details id="wait-model" hidden>/);
assert.match(html, /<label for="wait-replacement">/);
assert.match(html, /id="wait-result" role="status" aria-atomic="true"/);
assert.match(read('reading-shelf.html'), /href="compare-wait-times.html"/);
const rows = [...html.matchAll(/<tr><th scope="row">(\d+)<\/th><td>(\d+)<\/td><td>(\d+)<\/td><\/tr>/g)]
  .map(([,index,a,b]) => ({cells:[index,a,b].map(textContent => ({textContent}))}));
assert.equal(rows.length, 5);
const options = [...html.matchAll(/<option value="(\d+)">/g)].map(([,value]) => ({value}));
const node = () => ({textContent:'', listeners:{}, addEventListener(type,callback){this.listeners[type]=callback;}});
const panel = {...node(), open:false, hidden:true};
const input = {...node(), options, selectedIndex:0,
  get value(){return options[this.selectedIndex]?.value ?? '';}};
const result = node(), check = node(), observation={...node(),value:'0-4'};
assert.equal([...html.matchAll(/<option value="[01]-[0-4]"/g)].length,10);
const nodes = {'wait-model':panel,'wait-replacement':input,'wait-result':result,'wait-check':check,
  'wait-observations':{tBodies:[{rows}]},'wait-observation':observation};
globalThis.document = {getElementById:id => nodes[id]};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('Unexpected storage access');}});
globalThis.fetch = () => {throw Error('Unexpected network access');};
await import('../dist/reports/compare-wait-times.js');
assert(!panel.hidden && !panel.open);
check.listeners.click();
assert.equal(result.textContent,'');
panel.open=true;
for (const [i, average, longest, recommendation] of [
  [0,3,7,'Robin would choose Willow Gate.'],
  [1,2.8,6,'Robin has no preference: the longest waits tie.'],
  [2,2.4,4,'Robin would choose Alder Gate.'],
  [3,1.8,3,'Robin would choose Alder Gate.'],
  [4,4,12,'Robin would choose Willow Gate.'],
]) {
  input.selectedIndex=i;
  input.listeners.change();
  assert.equal(result.textContent,'');
  check.listeners.click();
  assert.equal(result.textContent,`Alder wait 5: 12 → ${options[i].value} minutes. Alder Gate: average ${average}, middle 2, longest ${longest} minutes. Willow Gate: average 4, middle 4, longest 6 minutes. Finley would choose Alder Gate. ${recommendation}`);
}
observation.value='1-2';input.selectedIndex=3;observation.listeners.change();
assert.equal(result.textContent,'');check.listeners.click();
assert.match(result.textContent,/Willow wait 3: 4 → 1 minutes.*Willow Gate: average 3.4, middle 3, longest 6 minutes/);
observation.value='0-1';input.selectedIndex=4;check.listeners.click();
assert.match(result.textContent,/Alder wait 2: 2 → 12 minutes.*Alder Gate: average 6, middle 3, longest 12 minutes.*Willow Gate: average 4, middle 4, longest 6 minutes/);
observation.value='1-4';check.listeners.click();assert.match(result.textContent,/Robin has no preference: the longest waits tie/);
panel.open=false;
panel.listeners.toggle();
assert.equal(observation.value,'0-4');
assert.equal(input.selectedIndex,0);
assert.equal(result.textContent,'');
console.log('PASS: published paper values and both gates, default trials, middle changes, non-cumulative comparisons and ties, keyboard-native inputs and disclosure reset; no network or storage.');
