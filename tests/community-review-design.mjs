import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8');
const page=read('community-review-design.html'),sample=JSON.parse(read('community-review-examples.json'));
assert.equal(sample.schemaVersion,1);
assert.equal(sample.status,'illustrative-only');
assert.deepEqual(sample.record,{proposalId:null,creatorId:null,reviewerId:null,policyId:null,decisionId:null,appealId:null,published:false,active:false});
const f=sample.fixture;
function expected(c){
 if(!c.authorized)return 'deny-authority';
 if(!c.independent)return 'recuse';
 if(c.reviewer!=='human')return 'recommendation-only';
 if(c.reviewedRevision!==f.proposalRevision||c.reviewedPolicy!==f.policyRevision)return 'return-for-review';
 if(!c.privacyClear)return 'request-redaction';
 if(!c.rightsClear)return 'request-rights-evidence';
 if(!c.accessible)return 'request-accessibility-revision';
 if(c.duplicate)return 'return-existing-decision';
 if(c.action==='appeal')return 'assign-appeal-review';
 return 'approve-for-publication-review';
}
const rows=[...page.matchAll(/<tr data-case="([^"]+)"><th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><\/tr>/g)];
assert.equal(rows.length,12);assert.equal(sample.cases.length,12);assert.equal(new Set(sample.cases.map(c=>c.key)).size,12);
for(const [i,c] of sample.cases.entries()){assert.equal(c.expected,expected(c),c.key);assert.deepEqual(rows[i].slice(1),[c.key,c.label,c.expected]);}
assert.equal(expected({...sample.cases[9],authorized:false}),'deny-authority');
assert.equal(expected({...sample.cases[9],reviewedRevision:1}),'return-for-review');
assert.equal(expected({...sample.cases[10],reviewer:'ai'}),'recommendation-only');
assert(!/<(?:script|form|input|button|iframe)\b/i.test(page));
const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
for(const [,href] of page.matchAll(/href="([^"]+)"/g)){const [file,anchor]=href.split('#');const target=file?read(file):page;if(anchor)assert(target.includes('id="'+anchor+'"'),href);}
for(const file of ['yet-to-build.html','creator-place-design.html','agent-delegation-design.html'])assert(read(file).includes('href="community-review-design.html"'));
console.log('PASS: 12 fictional review/appeal decisions, inactive records, exact table, linked designs and denial before duplicate handling. No service activated.');
