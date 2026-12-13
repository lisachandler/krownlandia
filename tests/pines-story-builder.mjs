import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL('../dist/'+path,import.meta.url),'utf8');
const html = read('reports/pines-story-workshop.html');
const park = read('whispering-pines.js');
const nodes = new Map();
function add(id, props = {}) {
  const listeners = {};
  const node = {...props,addEventListener(type,fn){listeners[type]=fn;},fire(type){listeners[type]();}};
  nodes.set(id,node);
  return node;
}
const panel = add('story-builder',{hidden:true,open:false});
assert.match(html,/<details id="story-builder" hidden>/);
assert.match(html,/@michaelnottoli in the historical inventory \(page 13\)/);
assert.match(html,/<p id="story-result" role="status" aria-atomic="true"><\/p>/);
const lines = [...html.matchAll(/<span id="line-([^"]+)">([^<]+)<\/span>/g)];
assert.equal(lines.length,6);
for (const [,id,textContent] of lines) {
  assert(park.includes(textContent),'keeps the in-park line: '+id);
  add('line-'+id,{textContent});
}
const parts = ['beginning','discovery','ending'];
const options = parts.map(part => {
  const id = 'story-'+part;
  assert(html.includes('<label for="'+id+'">'));
  const select = html.split('<select id="'+id+'">')[1].split('</select>')[0];
  const values = [...select.matchAll(/<option value="([^"]+)">/g)].map(match=>match[1]);
  assert.equal(values.length,2);
  return values;
});
const picks = parts.map(part => add('story-'+part,{value:''}));
const button = add('story-read');
const result = add('story-result',{textContent:''});
globalThis.document = {getElementById:id=>nodes.get(id)};
await import('../dist/reports/pines-story-builder.js');
assert(!panel.hidden);
button.fire('click'); assert.equal(result.textContent,'');
panel.open = true;
button.fire('click'); assert.equal(result.textContent,'Choose a beginning first.');
picks[0].value = options[0][0];
button.fire('click'); assert.equal(result.textContent,'Choose a discovery first.');
picks[1].value = options[1][0];
button.fire('click'); assert.equal(result.textContent,'Choose an ending first.');
for (const a of options[0]) for (const b of options[1]) for (const c of options[2]) {
  const combination = [a,b,c];
  for (let i=0;i<3;i++) picks[i].value=combination[i];
  picks[2].fire('change');
  assert.equal(result.textContent,'','editing a choice clears a stale draft');
  button.fire('click');
  assert.equal(result.textContent,combination.map(id=>nodes.get('line-'+id).textContent).join(' '));
}
panel.open = false;panel.fire('toggle');
assert.deepEqual(picks.map(pick=>pick.value),['','','']);
assert.equal(result.textContent,'');
panel.open = true;panel.fire('toggle');
button.fire('click');assert.equal(result.textContent,'Choose a beginning first.');
console.log('PASS: all eight stories use the original lines; partial, edited and reopened drafts behave correctly.');
