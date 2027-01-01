import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8');
const page=read('voting-board-design.html'), draft=JSON.parse(read('voting-board-examples.json'));
assert.equal(draft.schemaVersion,1);assert.equal(draft.status,'illustrative-drafts-only');
for(const k of ['eligibilityPolicy','visibilityPolicy','approvedRoles'])assert.equal(draft[k],null);
assert.equal(draft.questions.length,2);assert.deepEqual(draft.questions.map(q=>q.scope),['place','park']);
assert.deepEqual(draft.questions[0].displayLocations,['Town Square']);assert.deepEqual(draft.questions[1].displayLocations,['Town Square','Library of Alexandria']);
for(const q of draft.questions){
  assert.equal(q.state,'draft');assert.equal(q.revision,1);
  for(const k of ['canonicalQuestionId','placeId','opensAt','closesAt','abstentionPolicy','results'])assert.equal(q[k],null);
  assert.equal(q.review,'not-approved');assert.equal(q.publication,'not-authorized');assert.equal(q.pointsEffect,'none');
  assert(page.includes(q.title));assert(page.includes('id="'+q.exampleKey+'"'));
  assert.equal(new Set(q.options.map(o=>o.key)).size,q.options.length);
  for(const o of q.options)assert(page.includes(o.label));
}
assert(page.includes('@maxigram')&&page.includes('page 16'));assert(!/<(?:script|form|input|button|iframe)\b/i.test(page));
assert(page.includes('No vote, response, identity'));assert(page.includes('(question ID, eligible identity)'));
const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
for(const [,href] of page.matchAll(/href="([^"]+)"/g)){const [file,anchor]=href.split('#');const target=file?read(file):page;if(anchor)assert(target.includes('id="'+anchor+'"'),href);}
for(const name of ['community-choice.html','community-bulletin.html','yet-to-build.html'])assert(read(name).includes('href="voting-board-design.html"'));
assert(read('community-choice.html').includes('Nothing is submitted, counted or scheduled.'));
console.log('PASS: two inert draft scopes, canonical shared example, no authorized IDs/dates/results or permissions, historical credit, script-free design and valid reading links.');
