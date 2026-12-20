import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../dist/'+path,import.meta.url),'utf8');
const page=read('reports/dragon-sharing.html');
const school=read('magic-school.js');
const rounds=JSON.parse(school.match(/const rounds=(.*?),choices=/)[1]);
assert.match(page,/@prabathsilva \(page 16\)/);
assert.match(page,/Check the bonus[\s\S]*<details id="dragon-practice" hidden>/);
const labels=page.match(/<select id="dragon-round">([\s\S]+?)<\/select>/)[1];
assert.deepEqual([...labels.matchAll(/<option value="\d+">(\d+) stones, (\d+) dragons/g)].map(m=>m.slice(1).map(Number)),rounds);
const ids=['practice','round','give','undo','share-status'];
const els=Object.fromEntries(ids.map(id=>['dragon-'+id,{events:{},attrs:{},addEventListener(k,f){this.events[k]=f;},setAttribute(k,v){this.attrs[k]=v;}}]));
globalThis.document={getElementById:id=>els[id]};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('sharing practice must not use storage');}});
const [panel,round,give,undo,status]=ids.map(id=>els['dragon-'+id]);panel.open=false;panel.hidden=true;round.value='0';
await import('../dist/reports/dragon-sharing.js');
assert(!panel.open&&!panel.hidden);
const idle=status.textContent;give.events.click();assert.equal(status.textContent,idle);
panel.open=true;
for(const [i,[stones,dragons]] of rounds.entries()){
 round.value=String(i);round.events.change();
 const share=Math.floor(stones/dragons),left=stones%dragons;
 for(let j=0;j<share;j++){
  assert.equal(give.attrs['aria-disabled'],'false');
  give.events.click();assert.match(status.textContent,new RegExp('^'+(j+1)+' stones? per dragon\\.'));
 }
 assert.match(status.textContent,new RegExp(left+' stones? left in the pile'));
 assert.equal(give.attrs['aria-disabled'],'true');
 const complete=status.textContent;give.events.click();assert.equal(status.textContent,complete);
 assert.match(complete,left?/Another round needs 4 stones/:/All the stones were shared equally/);
 undo.events.click();assert.equal(give.attrs['aria-disabled'],'false');give.events.click();assert.equal(status.textContent,complete);
}
panel.open=false;panel.events.toggle();assert.equal(round.value,'0');assert.equal(status.textContent,idle);
console.log('PASS: four Magic School puzzles, all full rounds and remainders, undo, guards, paper fallback and no saved state.');
