import './school-seating.mjs';
import assert from 'node:assert/strict';
import {frame} from './school-seating.mjs';
const $=s=>document.querySelector(s),a=window.krownlandia;
$('#rewardButton').onclick();const h=$('#rewardHistory');assert(!h.open);assert(!h.hidden);h.open=true;h.ontoggle();
assert.equal($('#rewardHistory-all').textContent,a.getState().rewards.points+' points');assert($('#rewardHistoryLegacy').textContent.includes('legacy points'));
assert(h.children[1].textContent.includes('not verified leaderboard'));const total=$('#rewardHistory-all');
frame(600);assert.equal($('#rewardHistory-all'),total,'refresh keeps existing nodes');
$('#rewardClose').onclick();$('#rewardButton').onclick();assert(!h.open,'fresh reopening collapses history');
const before=JSON.stringify(a.getState().rewards);h.open=true;h.ontoggle();assert.equal(JSON.stringify(a.getState().rewards),before,'viewing history does not award points');
$('#rewardClose').onclick();console.log('PASS: collapsed optional private history, truthful labels, current point total, stable refresh nodes, reopening and read-only behavior.');

const clock=Date.now;
let time=Date.parse('2026-12-13T18:15:00Z'),writes=0;
try{
 Date.now=()=>time;
 $('#rewardButton').onclick();h.open=true;h.ontoggle();
 const date=$('#rewardHistoryDate');
 let display=date.textContent;
 Object.defineProperty(date,'textContent',{get:()=>display,set:value=>{writes++;display=value;}});
 for(let i=0;i<10;i++)frame(600);
 assert.equal(writes,0,'unchanged history caption is not rewritten');
 time+=3600000;frame(600);
 assert.equal(writes,1);assert.match(display,/11 GMT-8/);
}finally{Date.now=clock;$('#rewardClose').onclick();}
console.log('PASS: stable operation skips history writes while the Pacific hour still refreshes.');
