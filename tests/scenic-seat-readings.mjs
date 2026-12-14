import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { frame } from './school-seating.mjs';

const $ = id => document.querySelector('#' + id);
const a = window.krownlandia;
const read = name => readFileSync(new URL('../dist/reports/' + name, import.meta.url), 'utf8');
const guide = read('first-visit.html').split('<details id="scenic-seat-readings">')[1].split('</details>')[0];
for (const [, file, anchor] of guide.matchAll(/href="([^"#]+)(?:#([^"]+))?"/g)) {
  const html = read(file);
  if (anchor) assert.ok(html.includes('id="' + anchor + '"'), file + '#' + anchor);
}
const cases = [
  ['scenic-0', 'alexandria readings', 'seatLibraryReading'],
  ['scenic-1', 'eldergrove stories', 'seatEldergroveStory'],
  ['scenic-2', 'krownlandia history reading', 'seatBuildersStory'],
  ['bridge-bench', 'krown bridge story', 'seatBridgeStory'],
];
const initial = JSON.stringify(a.getState().rewards);
a.camera.position.set(0, 1.75, 30);
frame();
for (const [key, query, control] of cases) {
  const position = a.camera.position.clone();
  $('mapButton').onclick();
  $('mapScenicSeats').onclick();
  const list = $('mapLocations');
  const label = $(control).textContent;
  const row = $('mapGo-' + key);
  assert.ok(list.children.includes(row), key + ' stays in Scenic seats');
  assert.ok(row.children[1].textContent.includes('choose ' + label + ' in View options'));
  assert.ok(guide.includes('<b>' + label + '</b>'));
  $('mapSearch').value = query;
  $('mapSearch').oninput({});
  const result = $('mapGo-' + key);
  assert.ok(list.children.includes(result), query + ' finds its seat');
  result.onclick();
  frame();
  assert.equal($('parkMap').open, false);
  assert.ok(a.camera.position.equals(position), 'Directions do not move the visitor');
  assert.ok($('guide').textContent.includes(result.children[0].textContent), 'Directions name the same seat');
}
assert.equal(JSON.stringify(a.getState().rewards), initial);
console.log('PASS: four scenic seat readings remain discoverable and searchable, link to the same walking targets, and match the actual seated controls.');
