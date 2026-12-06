import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const safari=read('safari.js'), page=read('reports/safari-field-guide.html');
const sections=[...page.matchAll(/<section id="([^"]+)"><h2>([^<]+)<\/h2>\s*<p class="field-fact">([^<]+)<\/p>\s*<p class="field-look"><b>In the park scene:<\/b> ([^<]+)<\/p>\s*<p><a href="([^"]+)">/g)]
 .map(([,slug,animal,fact,look,url])=>({slug,animal,fact,look,url}));
const live=[...safari.matchAll(/\{animal:'([^']+)',slug:'([^']+)',fact:'([^']+)',look:'([^']+)'\}/g)]
 .map(([,animal,slug,fact,look])=>({slug,animal,fact,look,url:'https://animals.sandiegozoo.org/animals/'+slug}));
assert.equal(live.length,6);assert.deepEqual(sections,live);
for(const {slug} of live)assert(page.includes('href="#'+slug+'"'));
assert.match(safari,/fieldPaper\.href='\/reports\/safari-field-guide\.html#'\+note\.slug/);
assert.match(safari,/field\.append\(fieldTitle,fieldFact,fieldLook,fieldSource,fieldPaperRow\)/);
assert.match(page,/does not record sightings, earn the Safari Field Notebook, or change ride progress/);
assert.doesNotMatch(page,/<(?:script|iframe|form|video|audio)\b/);
console.log('PASS: all six Safari notes, observation prompts, individual source links, and index destinations match the ride without requiring 3D.');
