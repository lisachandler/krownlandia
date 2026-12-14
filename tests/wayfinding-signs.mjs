import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../dist/reports/wayfinding-signs.html', import.meta.url), 'utf8');
assert.match(html, /@ed033[^<]+\(page 15\)/);
assert.match(html, /<details id="fork-practice" hidden>/);
assert.match(html, /label for="fork-limit"/);
assert.match(html, /label for="fork-bench"/);
assert.match(html, /role="status"/);
assert.match(html, /Compare with one possible sign/);
assert.match(html, /@media print[^\n]+#fork-practice/);

const make = (value = '') => ({ value, textContent: '', hidden: true, addEventListener(name, fn) {
  assert.equal(name, 'change');
  this.change = fn;
} });
const panel = make(), limit = make('60'), bench = make('open'), result = make();
const nodes = {'fork-practice': panel, 'fork-limit': limit, 'fork-bench': bench, 'fork-result': result};
globalThis.document = { getElementById: id => nodes[id] };
Object.defineProperty(globalThis, 'localStorage', { get() { throw Error('Comparison must not access storage'); } });
globalThis.fetch = () => { throw Error('Comparison must not access the network'); };
await import('../dist/reports/wayfinding-signs.js');
assert.equal(panel.hidden, false);
assert.match(result.textContent, /^Only the garden path fits.*40 steps, then 60 steps\.$/);
bench.value = 'closed';
bench.change();
assert.match(result.textContent, /^Neither route fits.*100 steps without a rest\.$/);
for (const [value, open, closed] of [
  ['50', 'Neither route fits', 'Neither route fits'],
  ['60', 'Only the garden path fits', 'Neither route fits'],
  ['65', 'Both routes fit', 'Only the direct path fits'],
  ['100', 'Both routes fit', 'Both routes fit'],
]) {
  limit.value = value;
  for (const [state, expected] of [['open', open], ['closed', closed]]) {
    bench.value = state;
    limit.change();
    assert.ok(result.textContent.startsWith(expected), `${state}, ${value}: ${result.textContent}`);
  }
}
console.log('PASS: all eight wayfinding comparisons, boundary distances, labeled controls and paper fallback.');
