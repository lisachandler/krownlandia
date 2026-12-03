import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = name => readFileSync(new URL('../dist/' + name, import.meta.url), 'utf8');
const route = read('world.js').split("{id:'square-loop',")[1].split(']}]});')[0];
const [rest, stops] = route.split('],stops:[');
const page = read('reports/town-square-pace.html');
const entries = text => [...text.matchAll(/\{id:'([^']+)',name:'([^']+)'/g)].map(([,id,name]) => [id,name]);
const headings = [...page.matchAll(/<section id="([^"]+)"[^>]+>\s*<h2[^>]+>\d\. ([^<]+)/g)].map(([,id,name]) => [id,name]);
assert.equal(headings.length,3);
assert.deepEqual(headings,entries(stops));
assert.deepEqual([...page.matchAll(/<li><a href="#([^"]+)">([^<]+)/g)].map(([,id,name]) => [id,name]),headings);
const restSection = page.split('<section aria-labelledby="rest-title">')[1].split('</section>')[0];
assert.deepEqual([...restSection.matchAll(/<li>([^<]+)/g)].map(x => x[1]),entries(rest).map(x => x[1]));
assert.match(rest,/readingGuide:'\/reports\/town-square-pace.html'/);
for (const [handle, num] of [['elizabeths14',10],['lisachandler',15],['Jauregui9821',9],['cocovinny',11]]) {
  assert.match(page,new RegExp('@'+handle+',?[^<]{0,3}page '+num));
}
assert.match(page,/<details><summary>Follow the loop in the park/);
assert.doesNotMatch(page,/<(?:script|form|iframe|canvas)\b|https?:\/\//);
assert.match(read('reports/reading-shelf.html'),/href="town-square-pace.html">Town Square at your pace/);
assert.match(read('reports/first-visit.html'),/href="town-square-pace.html"/);
assert.match(read('reports/first-visit.html'),/id="walk-by-text"/);
assert.match(read('reports/alexandria-readings.html'),/Library of Alexandria/);
console.log('PASS: guide matches the actual loop order and benches; credits, optional directions and visitor links verified.');
