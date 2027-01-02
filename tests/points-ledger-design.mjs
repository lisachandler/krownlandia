import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STATIONS} from '../dist/rewards-core.js';
const read=name=>readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8');
const page=read('points-ledger-design.html'),sample=JSON.parse(read('points-ledger-examples.json'));
assert.equal(sample.schemaVersion,1);assert.equal(sample.status,'illustrative-only');
for(const key of ['participantId','ledgerId','policyRevision','redemptionAuthorization','availableByPlace'])assert.equal(sample[key],null);
assert.equal(sample.startingEarned,0);assert.equal(sample.startingAvailable,0);
let earned=sample.startingEarned,available=sample.startingAvailable;
const events=new Map(),placeTotals={},periodTotals={},activityTotals={},reversals=new Set(),corrections=new Map();
const credit=(event,delta)=>{
 for(const [totals,key] of [[placeTotals,event.place],[periodTotals,event.period],[activityTotals,event.activity]])totals[key]=(totals[key]??0)+delta;
 earned+=delta;available+=delta;
};
const displayRows=[...page.matchAll(/<tr data-example="(\d+)"><th scope="row">([^<]+)<\/th><td>(\d+)<\/td><td>(\d+)<\/td><\/tr>/g)];
assert.equal(displayRows.length,sample.steps.length);
for(const [i,event] of sample.steps.entries()){
 assert(Number.isSafeInteger(event.points)&&event.points>0);
 if(event.kind==='retry'){
  const original=events.get(event.id);assert.equal(original.kind,'redemption');assert.equal(original.points,event.points);
 }else{
  assert(!events.has(event.id));
  if(event.kind==='participation-credit'){
   assert(STATIONS.some(s=>s.id===event.place));assert(event.activity.startsWith('sample-'));credit(event,event.points);
  }else if(event.kind==='redemption'){
   assert(available>=event.points);available-=event.points;
  }else if(event.kind==='non-earned-credit'){
   available+=event.points;
  }else if(event.kind==='participation-correction'){
   const original=events.get(event.target);assert.equal(original.kind,'participation-credit');
   const total=(corrections.get(original.id)??0)+event.points;assert(total<=original.points);assert(available>=event.points);
   corrections.set(original.id,total);credit(original,-event.points);
  }else if(event.kind==='redemption-reversal'){
   const original=events.get(event.target);assert.equal(original.kind,'redemption');assert.equal(original.points,event.points);assert(!reversals.has(event.target));
   reversals.add(event.target);available+=event.points;
  }else if(event.kind==='rejected-redemption'){
   assert(available<event.points);
  }else assert.fail('Unexpected example event kind');
  events.set(event.id,event);
 }
 assert(earned>=0&&available>=0);
 assert.equal(earned,event.earnedAfter);assert.equal(available,event.availableAfter);
 assert.deepEqual(displayRows[i].slice(1),[String(i+1),event.label,String(earned),String(available)]);
}
assert.equal(earned,90);assert.equal(available,105);assert.deepEqual(placeTotals,sample.finalEarnedByPlace);assert.deepEqual(periodTotals,sample.finalEarnedByPeriod);assert.deepEqual(activityTotals,sample.finalEarnedByActivity);
assert.deepEqual(sample.legacyExample,{deviceLocalPoints:180,verifiedEarnedContribution:0,availableContribution:0});
assert(page.includes('lifetime earned is 90 and available is 105'));assert(page.includes('Planning only'));assert(!/<(?:script|form|input|button|iframe)\b/i.test(page));
const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
for(const [,href] of page.matchAll(/href="([^"]+)"/g)){const [file,anchor]=href.split('#');const target=file?read(file):page;if(anchor)assert(target.includes('id="'+anchor+'"'),href);}
for(const name of ['yet-to-build.html','reward-passport-guide.html','participation-rule-design.html'])assert(read(name).includes('href="points-ledger-design.html"'));
console.log('PASS: inert example arithmetic, credit/debit/retry/correction/reversal/grant/rejection, original scope and period attribution, legacy exclusion, all table values and reading links. No service simulated or activated.');
