import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STATIONS} from '../dist/rewards-core.js';
const read=name=>readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8');
const page=read('participation-rule-design.html');
const rows=[...page.matchAll(/<section id="([^"]+)" data-station="([^"]+)" data-task="([^"]+)" data-points="(\d+)">([\s\S]*?)<\/section>/g)];
assert.deepEqual(rows.map(r=>r[1]),['cafe','roasted','produce','riverbend','library']);
for(const [,id,station,task,points,body] of rows){const live=STATIONS.find(s=>s.id===station);assert.equal(id,station);assert.equal(live.arrival,10);assert.equal(task,live.task.id);assert.equal(Number(points),live.task.points);assert(body.includes(live.task.label+' · '+points+' points'));for(const label of ['Future offering','Proposed evidence','Accessible equivalent'])assert(body.includes(`<dt>${label}</dt>`));}
const anchors=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(anchors).size,anchors.length);
for(const [,href] of page.matchAll(/href="([^"]+)"/g)){const [file,anchor]=href.split('#');const target=file?read(file):page;if(anchor)assert(target.includes(`id="${anchor}"`),href);}
assert(!/<(?:script|form|iframe|input|button)\b/i.test(page));assert(page.includes('Proposed only.'));assert(page.includes('not passing production tests'));
for(const name of ['reward-passport-guide.html','yet-to-build.html'])assert(read(name).includes('href="participation-rule-design.html"'));
console.log('PASS: five live task references and amounts match, proposed rule sections and all local links resolve, script-free design and optional roadmap/passport links.');
