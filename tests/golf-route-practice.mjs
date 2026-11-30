import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync(new URL('../dist/reports/golf-route-practice.html',import.meta.url),'utf8');
const rows=[...page.matchAll(/<tr><th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)];
const graph=Object.fromEntries(rows.map(([,from,short,long])=>[from,{Short:short,Long:long}]));
assert.deepEqual(Object.keys(graph),['Tee','Bend','Near green','Far green']);
const routes=[];
function play(place,shots=[],stops=[]){
 if(place==='Cup'){routes.push({shots,stops});return;}
 if(shots.length>=3)return;
 for(const [choice,next] of Object.entries(graph[place]))play(next,[...shots,choice],[...stops,next]);
}
play('Tee');
assert.deepEqual(routes.filter(r=>r.shots.length<=2).map(r=>r.shots),[['Long','Short']]);
assert.deepEqual(routes.filter(r=>r.shots.every(s=>s==='Short')).map(r=>r.stops),[['Bend','Near green','Cup']]);
assert.deepEqual(routes.filter(r=>r.stops.includes('Far green')).map(r=>r.shots),[['Short','Long','Short'],['Long','Long','Short']]);
assert.equal((page.match(/<details>/g)||[]).length,3);
assert.match(page,/Krownlandia Pines and Bluffs Golf Courses.*page 11/);
assert.doesNotMatch(page,/<(?:script|form|iframe)\b/);
console.log('PASS: route enumeration confirms the three printed solutions and no script is required.');
