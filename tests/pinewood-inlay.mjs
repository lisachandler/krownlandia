import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const craft = readFileSync(new URL('../dist/reports/village-craft-guide.html', import.meta.url), 'utf8');
const shelf = readFileSync(new URL('../dist/reports/reading-shelf.html', import.meta.url), 'utf8');
const pines = readFileSync(new URL('../dist/whispering-pines.js', import.meta.url), 'utf8');
assert.match(craft, /id="whispering-pines"[\s\S]*Try it on paper:[\s\S]*<details id="inlay-practice" hidden>/);
assert.match(craft, /@media print[^\n]+#inlay-practice(?:,#[\w-]+)*\{display:none\}/);
assert.match(craft, /type="module" src="pinewood-inlay.js"/);
assert.match(shelf, /href="village-craft-guide.html"[^\n]+pinewood inlay/);
assert.match(pines, /craftLink.href='\/reports\/village-craft-guide.html#whispering-pines'/);

const make = () => ({
  value: '', textContent: '', hidden: true, events: {},
  addEventListener(name, listener) { this.events[name] = listener; },
  focus() { this.focused = true; },
});
const names = ['left', 'center', 'right'];
const lookup = Object.fromEntries(['practice', ...names, 'clear', 'status'].map(name => ['inlay-' + name, make()]));
globalThis.document = {getElementById: id => lookup[id]};
const [left, center, right] = names.map(name => lookup['inlay-' + name]);
for (const name of names) {
  assert.match(craft, new RegExp('<label for="inlay-' + name + '">[^<]+</label><select id="inlay-' + name + '"><option value="">Empty</option><option value="pine">Pinewood</option><option value="amber">Amber inlay</option>'));
}
await import('../dist/reports/pinewood-inlay.js');
const practice = lookup['inlay-practice'], status = lookup['inlay-status'];
assert.equal(practice.hidden, false);
assert.equal(status.textContent, '0 of 3 slots filled.');
right.value = 'pine'; right.events.change();
assert.equal(status.textContent, '1 of 3 slots filled.');
left.value = 'pine'; left.events.change();
assert.equal(status.textContent, '2 of 3 slots filled.');

const expected = [
  'try a different center', 'ends differ', 'center contrasts', 'ends differ',
  'ends differ', 'center contrasts', 'ends differ', 'try a different center',
];
let n = 0;
for (const l of ['pine', 'amber']) for (const c of ['pine', 'amber']) for (const r of ['pine', 'amber']) {
  [left.value, center.value, right.value] = [l, c, r];
  center.events.change();
  assert(status.textContent.includes(expected[n++]));
}
practice.open = false; practice.events.toggle();
practice.open = true; practice.events.toggle();
assert.deepEqual([left.value, center.value, right.value], ['amber','amber','amber']);
lookup['inlay-clear'].events.click();
assert.deepEqual([left.value, center.value, right.value], ['', '', '']);
assert.equal(status.textContent, '0 of 3 slots filled.');
assert.equal(left.focused, true);
console.log('PASS: paper fallback, discoverability, eight complete patterns, partial state, reopening, and clear/focus.');
