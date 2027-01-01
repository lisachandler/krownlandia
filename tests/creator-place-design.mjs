import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8');
const page=read('creator-place-design.html');const draft=JSON.parse(read('creator-place-draft-example.json'));
const parcels=['riverbend-parcels.json','whispering-pines-parcels.json'].flatMap(name=>JSON.parse(read(name)).parcels);
const candidate=parcels.find(p=>p.id===draft.candidateParcelId);assert(candidate);assert.equal(candidate.category,'community-shop');assert.equal(candidate.bounds,null);assert.equal(candidate.approach,null);
assert.equal(draft.status,'illustrative-draft-only');assert.equal(draft.schemaVersion,1);assert.equal(draft.revision,1);assert.equal(draft.template,'craft-studio');
for(const key of ['placeId','activityId','allocatedFootprint'])assert.equal(draft[key],null);assert.deepEqual(draft.assets,[]);assert.equal(draft.rewardProposal.requiresApproval,true);
for(const key of ['verifiedRuleId','points','dailyLimit'])assert.equal(draft.rewardProposal[key],null);
assert.deepEqual(draft.reviewGates,{authorIdentity:'not-established',parcelPermission:'not-established',footprintAndPublicRoutes:'not-surveyed',accessibility:'not-tested',assetRights:'not-reviewed',contentModeration:'not-reviewed',rewardPolicy:'not-approved',publication:'not-authorized'});
for(const key of ['title','candidateParcelId','offering','activity','accessibleEquivalent'])assert(draft[key]);assert(page.includes(draft.title));assert(page.includes(draft.candidateParcelId));assert(page.includes('not submitted'));assert(!/<(?:script|form|iframe|input|button)\b/i.test(page));
const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
for(const [,href] of page.matchAll(/href="([^"]+)"/g)){const [file,anchor]=href.split('#');const target=file?read(file):page;if(anchor)assert(target.includes(`id="${anchor}"`),href);}
for(const file of ['yet-to-build.html','participation-rule-design.html'])assert(read(file).includes('href="creator-place-design.html"'));
console.log('PASS: illustrative draft references an unlocated community/shop parcel, no assigned IDs or points, all eight gates remain unapproved, no executable controls, linked pages and anchors resolve.');
