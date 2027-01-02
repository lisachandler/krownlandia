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
  ['scenic-0', 'alexandria readings', 'seatLibraryReading', 'alexandria-readings.html'],
  ['scenic-1', 'eldergrove stories', 'seatEldergroveStory', 'village-craft-guide.html#eldergrove-story'],
  ['scenic-2', 'krownlandia history reading', 'seatBuildersStory', 'making-of-krownlandia.html'],
  ['riverbend-viewing-bench', 'aqua discovery', 'seatRiverbendStory', 'aqua-discovery-observation.html'],
  ['bridge-bench', 'krown bridge story', 'seatBridgeStory', 'riverbend-discovery-walk.html#bridge-reading'],
];
const initial = JSON.stringify(a.getState().rewards);
a.camera.position.set(0, 1.75, 30);
frame();
for (const [key, query, control, reading] of cases) {
  const position = a.camera.position.clone();
  $('mapButton').onclick();
  $('mapScenicSeats').onclick();
  const list = $('mapLocations');
  const label = $(control).textContent;
  const row = $('mapGo-' + key);
  assert.ok(list.children.some(child => child === row || child.children.includes(row)), key + ' stays in Scenic seats');
  assert.ok(row.children[1].textContent.includes('choose ' + label + ' in View options'));
  assert.ok(guide.includes('<b>' + label + '</b>'));
  $('mapSearch').value = query;
  $('mapSearch').oninput({});
  const result = $('mapGo-' + key);
  const entry = list.children.find(child => child === result || child.children.includes(result));
  assert.ok(entry, query + ' finds its seat');
  if (reading) {
    const link = $('mapRead-' + key);
    assert.deepEqual(entry.children, [result, link], 'walking and reading are separate controls');
    assert.equal(link.href, '/reports/' + reading);
    assert.equal(link.target, '_blank');
    assert.equal(link.rel, 'noopener');
    assert.equal(link.onclick, undefined, 'reading cannot start a walk');
    assert.match(link.textContent, /new tab/);
    assert.ok(guide.includes('href="' + reading + '"'));
  } else {
    assert.equal(entry, result, 'no separate link without a matching text');
  }
  const first = list.children[0];
  $('mapResultsJump').onclick();
  assert.equal(document.activeElement, first.className === 'map-reading-result' ? first.children[0] : first);
  result.onclick();
  frame();
  assert.equal($('parkMap').open, false);
  assert.ok(a.camera.position.equals(position), 'Directions do not move the visitor');
  assert.ok($('guide').textContent.includes(result.children[0].textContent), 'Directions name the same seat');
}
assert.equal(JSON.stringify(a.getState().rewards), initial);
console.log('PASS: four scenic seat readings remain discoverable and searchable, keep their walking targets; the four corresponding text links are independent and result focus still works.');

a.camera.position.set(0,1.75,30);frame();
$('mapButton').onclick();
$('mapSearch').value='evening lights';$('mapSearch').oninput({});
const position=a.camera.position.clone();
for(const {id,name} of a.fireflyBenches.seats){
 const row=$('mapGo-firefly-'+id),link=$('mapRead-firefly-'+id);
 const group=$('mapLocations').children.find(child=>child.children.includes(row));
 assert.deepEqual(group.children,[row,link]);
 assert.equal(row.children[0].textContent,name);
 assert.equal(link.href,'/reports/evening-lights-walk.html#'+id);
 assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener');
 assert.equal(link.onclick,undefined);
 assert.ok(guide.includes('href="evening-lights-walk.html#'+id+'"'));
}
assert(a.camera.position.equals(position));
assert.equal(JSON.stringify(a.getState().rewards),initial);
console.log('PASS: Evening Lights map search shows three distinct text links beside the existing walking targets.');

$('mapSearch').value='revitalized living water';$('mapSearch').oninput({});
const waterWalk=$('mapGo-riverbend-display'), waterRead=$('mapRead-riverbend-display');
const waterRow=$('mapLocations').children.find(child=>child.children.includes(waterWalk));
const riverCraft=$('mapRead-riverbend-display-2');
assert.deepEqual(waterRow.children,[waterWalk,waterRead,riverCraft]);
assert.equal(riverCraft.href,'/reports/village-craft-guide.html#riverbend');
assert.equal(waterRead.href,'/reports/living-water-study.html#mirror-practice');
assert.equal(waterRead.target,'_blank');assert.equal(waterRead.rel,'noopener');assert.equal(waterRead.onclick,undefined);
assert.match(read('living-water-study.html'),/id="mirror-practice"/);
assert(a.camera.position.equals(position));
assert.equal(JSON.stringify(a.getState().rewards),initial);
console.log('PASS: the credited Riverbend reflection study is searchable and its text link is independent of walking directions.');

$('mapSearch').value='Lisa’s Sticker Shop';$('mapSearch').oninput({});
const stickerWalk=$('mapGo-generalstore-counter'),stickerRead=$('mapRead-generalstore-counter');
const stickerRow=$('mapLocations').children.find(child=>child.children.includes(stickerWalk));
assert.deepEqual(stickerRow.children,[stickerWalk,stickerRead]);
assert.equal(stickerRead.href,'/reports/sticker-strip.html');
assert.equal(stickerRead.target,'_blank');assert.equal(stickerRead.rel,'noopener');
assert.equal(stickerRead.onclick,undefined);
assert.match(read('sticker-strip.html'),/Lisa’s Sticker Shop is credited to @lisachandler/);
assert(a.camera.position.equals(position));
assert.equal(JSON.stringify(a.getState().rewards),initial);
console.log('PASS: Sticker Shop map search offers an independent practice link and keeps its walking target.');
