import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHAPTERS} from '../dist/journey-core.js';
const read=name=>readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8');
const page=read('great-journey-chapters.html');
const sections=[...page.matchAll(/<section aria-labelledby="(chapter-\d+)"><h2 id="\1">\d+\. ([^<]+)<\/h2>\s*<p>([^<]+)<\/p>\s*<p><b>In the ride:<\/b> ([^<]+)<\/p>\s*<p><b>Pause and imagine:<\/b> ([^<]+)<\/p>/g)];
assert.deepEqual(sections.map(([,id,title,text,action])=>[id,title,text,action]),CHAPTERS.map(({title,text,action},i)=>['chapter-'+(i+1),title,text,action]));
assert.equal(new Set(sections.map(x=>x[5])).size,6);
assert.deepEqual([...page.matchAll(/<li><a href="#(chapter-\d+)">([^<]+)/g)].map(x=>x.slice(1)),sections.map(x=>x.slice(1,3)));
assert.match(page,/<details><summary>Ride The Great Journey in 3D/);
assert.match(page,/does not complete the ride, award points or the Great Journey pin/);
assert.match(page,/@media print/);
assert.doesNotMatch(page,/<(?:script|iframe|form|canvas|audio|video)\b|https?:\/\//i);
const first=read('first-visit.html');
assert.match(first,/id="great-journey-motion"[^\n]+href="great-journey-chapters.html"/);
assert.match(read('reading-shelf.html'),/href="great-journey-chapters.html"/);
assert.match(read('yet-to-build.html'),/href="great-journey-chapters.html"/);
console.log('PASS: all six chapter titles, descriptions and actions match the ride; plain text, index, limits and visitor links verified.');

const exhibitSections=[...page.matchAll(/<section aria-labelledby="chapter-(\d+)">([\s\S]*?)<\/section>/g)];
const forms=[/stem.*Three rounded shapes/,/Three round platforms.*column/,/Three broad, faceted forms.*middle/,/Five posts.*round light/,/Five tall, faceted shapes.*different heights/,/Seven tapered points.*circle/];
assert.equal(exhibitSections.length,forms.length);
for(const [i,[,chapter,content]] of exhibitSections.entries()){
 assert.equal(Number(chapter),i+1);
 const descriptions=[...content.matchAll(/<details class="journey-exhibit"><summary>Describe the exhibit<\/summary><p>([^<]+)<\/p><\/details>/g)];
 assert.equal(descriptions.length,1);
 assert.match(descriptions[0][1],forms[i]);
}
console.log('PASS: every unchanged chapter has one optional description of its existing exhibit.');
