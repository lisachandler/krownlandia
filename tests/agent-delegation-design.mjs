import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8');
const page=read('agent-delegation-design.html'),sample=JSON.parse(read('agent-delegation-examples.json')),draft=JSON.parse(read('creator-place-draft-example.json'));
assert.equal(sample.status,'illustrative-only');assert.equal(sample.schemaVersion,1);
assert.deepEqual(sample.grant,{grantId:null,sponsorId:null,agentId:null,placeId:null,policyRevision:null,expiresAt:null,active:false});
const policy=sample.fixturePolicy;
assert.equal(policy.draftRef,draft.draftId);assert.equal(policy.draftRevision,draft.revision);assert.equal(draft.placeId,null);
assert.deepEqual(policy.allowedActions,['read-template','propose-description']);
function expected(c){
 if(!c.sponsorAuthorized)return 'deny-sponsor';
 if(c.revoked)return 'deny-revoked';
 if(c.expired)return 'deny-expired';
 if(c.draftRef!==policy.draftRef)return 'deny-scope';
 if(!policy.allowedActions.includes(c.action))return 'deny-action';
 if(c.action==='read-template')return 'allow-read';
 if(c.requestState==='changed-payload')return 'deny-conflict';
 if(c.requestState==='same-payload')return 'return-original';
 if(c.expectedRevision!==policy.draftRevision)return 'deny-stale';
 if(c.writesUsed>=policy.illustrativeWriteBudget)return 'deny-limit';
 return 'allow-draft';
}
const rows=[...page.matchAll(/<tr data-case="([^"]+)"><th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><\/tr>/g)];
assert.equal(rows.length,sample.cases.length);
assert.equal(new Set(sample.cases.map(c=>c.key)).size,14);
for(const [i,c] of sample.cases.entries()){
 assert.equal(c.expected,expected(c),c.key);
 assert.deepEqual(rows[i].slice(1),[c.key,c.label,c.expected]);
 assert(Number.isSafeInteger(c.writesUsed)&&c.writesUsed>=0);
}
for(const action of ['publish','change-points','cast-vote','read-private-profile'])assert.equal(expected({...sample.cases[1],action}),'deny-action');
assert.equal(expected({...sample.cases[2],revoked:true}),'deny-revoked');
assert.equal(expected({...sample.cases[2],expired:true}),'deny-expired');
assert.equal(expected({...sample.cases[2],sponsorAuthorized:false}),'deny-sponsor');
assert.equal(expected({...sample.cases[2],writesUsed:2}),'return-original');
assert(!/<(?:script|form|input|button|iframe)\b/i.test(page));
const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
for(const [,href] of page.matchAll(/href="([^"]+)"/g)){const [file,anchor]=href.split('#');const target=file?read(file):page;if(anchor)assert(target.includes('id="'+anchor+'"'),href);}
for(const f of ['yet-to-build.html','creator-place-design.html'])assert(read(f).includes('href="agent-delegation-design.html"'));
console.log('PASS: 14 fictional scope/revision/expiry/revocation/budget/idempotency cases, denial before retry, inactive grant, exact table and links. No service simulated or activated.');
