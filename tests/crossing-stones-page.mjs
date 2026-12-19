import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = name => readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
const page = read('reports/crossing-stones.html');
const club = read('clubhouse.js');
const ref = new Function(club.slice(club.indexOf('const crossingStart'),club.indexOf('export function installClubhouse')) + ';return {crossingMove,crossingStart,crossingGoal,crossingHint}')();
assert.match(page,/@laloreto[^.]+\(page 10\)/);
assert.match(page,/<details id="crossing-play" hidden>/);
assert.match(page,/<details><summary>Reveal one eight-move solution/);
assert.match(page,/@media print[^\n]+#crossing-play/);
assert.match(page,/src="crossing-stones.js"/);
assert.match(club,/crossingPaper.href='\/reports\/crossing-stones.html'/);
let focused;
const node=()=>({events:{},attributes:{},hidden:true,open:false,textContent:'',
 addEventListener(name,f){this.events[name]=f},setAttribute(name,val){this.attributes[name]=val},focus(){focused=this}});
const nodes=Object.fromEntries(['play','hint','undo','reset','progress',...Array.from({length:5},(_,i)=>'space-'+(i+1))].map(k=>['crossing-'+k,node()]));
globalThis.document={getElementById:id=>nodes[id]};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('no storage expected')}});
globalThis.fetch=()=>{throw Error('no network expected')};
await import('../dist/reports/crossing-stones.js');
const panel=nodes['crossing-play'], undo=nodes['crossing-undo'], reset=nodes['crossing-reset'], status=nodes['crossing-progress'];
const cells=Array.from({length:5},(_,i)=>nodes['crossing-space-'+(i+1)]);
const labels={S:'Sun',M:'Moon','.':'Gap'};
function check(board){
 cells.forEach((c,i)=>{
  assert.equal(c.textContent,(i+1)+': '+labels[board[i]]);
  assert.equal(c.attributes['aria-disabled'],String(!ref.crossingMove(board,i)));
 });
}
assert(!panel.hidden&&!panel.open);
cells[1].events.click();check(ref.crossingStart);
panel.open=true;
const visited=new Set(),hint=nodes['crossing-hint'];
const before=status.textContent;
panel.open=false;hint.events.click();assert.equal(status.textContent,before);
panel.open=true;
let histories=0;
function walk(board,history=[]){
 check(board);
 hint.events.click();
 assert(status.textContent.startsWith(ref.crossingHint(board,history)),board);
 check(board);
 histories++;
 visited.add(board);
 for(let i=0;i<5;i++){
  const next=ref.crossingMove(board,i);
  cells[i].events.click();
  if(next){walk(next,[...history,board]);undo.events.click();assert.equal(focused,cells[i]);}
  check(board);
 }
}
walk(ref.crossingStart);
assert.equal(histories,33);assert(visited.size>10&&visited.has(ref.crossingGoal));
for(const space of page.match(/id="crossing-solution">([^<]+)/)[1].split(', '))cells[+space-1].events.click();
check(ref.crossingGoal);assert.match(status.textContent,/traded ends in 8 moves/);
panel.open=false;reset.events.click();check(ref.crossingGoal);
panel.open=true;reset.events.click();check(ref.crossingStart);
assert.equal(focused,cells[1]);assert(undo.disabled&&reset.disabled);
console.log('PASS: every reachable board matches Clubhouse legal moves; read-only hints on all 33 histories, paper solution, undo, reset, guards, focus and local-only behavior verified.');
