import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STATIONS} from '../dist/rewards-core.js';
const read=name=>readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8');
const html=read('player-ranking-profile-design.html');
const sample=JSON.parse(read('player-ranking-examples.json'));
assert.equal(sample.schemaVersion,1);
assert.equal(sample.status,'illustrative-only');
for(const key of ['policyRevision','accountIds','publicProfileLinks','receivingAddresses'])assert.equal(sample[key],null);
const opted=sample.exampleParticipants.filter(p=>p.optedIn);
assert.equal(opted.length,2);
assert.deepEqual(sample.exampleParticipants.filter(p=>!p.optedIn),[{alias:null,optedIn:false,credits:null,correction:null,redemption:null}]);
assert.equal(new Set(opted.map(p=>p.alias)).size,opted.length);
const totals=opted.map(p=>{
 const credits=p.credits.map(c=>({...c}));
 for(const c of credits){assert(STATIONS.some(s=>s.id===c.place));assert(c.activity.startsWith('sample-'));assert(Number.isSafeInteger(c.points)&&c.points>0);}
 if(p.correction){const c=credits[p.correction.creditIndex];assert(p.correction.points>0&&p.correction.points<=c.points);assert.notEqual(c.period,p.correction.postedPeriod);c.points-=p.correction.points;}
 const earned=credits.reduce((sum,c)=>sum+c.points,0);
 assert(earned>=p.redemption);
 return {alias:p.alias,credits,earned,available:earned-p.redemption};
});
const rank=entries=>{let prior=null,r=0;return entries.sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([alias,points],i)=>{if(points!==prior)r=i+1;prior=points;return [r,alias,points];});};
assert.deepEqual(rank([['A',50],['B',50],['C',40]]),[[1,'A',50],[1,'B',50],[3,'C',40]]);
const value=(p,key)=>key==='park-earned'?p.earned:key==='park-balance'?p.available:p.credits.filter(c=>key==='cafe-period-a'?c.place==='cafe'&&c.activity==='sample-hospitality'&&c.period==='A':c.place==='library'&&c.activity==='sample-reading'&&c.period==='B').reduce((sum,c)=>sum+c.points,0);
assert.deepEqual(sample.boards.map(b=>b.key),['park-earned','park-balance','cafe-period-a','library-period-b']);
for(const b of sample.boards){
 assert.deepEqual(b.rows,rank(totals.map(p=>[p.alias,value(p,b.key)])));
 const block=html.split('<table id="'+b.key+'">')[1].split('</table>')[0];
 assert(block.includes('<caption>'+b.caption+'</caption>'));
 const actual=[...block.matchAll(/<tr><td>(\d+)<\/td><th scope="row">([^<]+)<\/th><td>(\d+)<\/td><\/tr>/g)].map(m=>[Number(m[1]),m[2],Number(m[3])]);
 assert.deepEqual(actual,b.rows);
}
assert(!/<(?:script|form|input|button|iframe)\b/i.test(html));
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
for(const [,href] of html.matchAll(/href="([^"]+)"/g)){const [file,anchor]=href.split('#');const target=file?read(file):html;if(anchor)assert(target.includes('id="'+anchor+'"'),href);}
for(const name of ['yet-to-build.html','reward-passport-guide.html','points-ledger-design.html'])assert(read(name).includes('href="player-ranking-profile-design.html"'));
console.log('PASS: fictional earned/balance scores, original correction scope and period, competition ties, excluded private example, static table equivalence and linked pages. No live rankings or profiles.');
