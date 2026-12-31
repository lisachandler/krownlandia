import {frame} from './school-seating.mjs';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {readFileSync} from 'node:fs';
const a=window.krownlandia,$=s=>document.querySelector(s),club=a.clubhouse,p=club.boardPoint;
const guide=()=>$('#guide').textContent;
a.camera.position.set(p.x,1.75,p.z);frame();const progress=JSON.stringify(a.getState().rewards);
const original=guide();$('#clubhouseRewards').onclick();assert.equal(guide(),original,'closed rewards control is inert');
assert(club.open());const old=$('#clubhouseWalk-tram');$('#clubhouseClose').onclick();old.onclick();assert.equal(guide(),original,'closed direction is inert');
assert(club.open());old.onclick();assert(club.isOpen,'replaced direction cannot close the new panel');assert.equal(guide(),original);
const current=$('#clubhouseWalk-tram');current.disabled=true;current.onclick();assert(club.isOpen);assert.equal(guide(),original);current.disabled=false;
const reward=$('#clubhouseRewards');reward.disabled=true;reward.onclick();assert(club.isOpen);assert.equal(guide(),original);reward.disabled=false;
a.camera.position.set(0,1.75,0);reward.onclick();current.onclick();assert(club.isOpen);assert.equal(guide(),original,'remote controls are inert');
a.camera.position.set(p.x,1.75,p.z);current.onclick();assert(!club.isOpen);frame();assert(guide().includes('tram'));
assert(club.open());const before=a.camera.position.clone();reward.onclick();assert(!club.isOpen);frame();assert(guide().includes('Clubhouse'));assert(a.camera.position.equals(before));
assert.equal(JSON.stringify(a.getState().rewards),progress,'directions do not change reward progress');
console.log('PASS: closed, remote, disabled and replaced clubhouse controls are inert; current directions and reward guidance work without moving or changing progress.');

assert(club.open());const panel=$('#clubCrossing'),status=$('#crossingStatus'),move=i=>$('#crossingCell'+i).onclick();
assert(!panel.open);const first=status.textContent;move(1);assert.equal(status.textContent,first);
panel.open=true;move(2);assert.equal(status.textContent,first,'gap cannot move');
a.camera.position.set(0,1.75,0);move(1);assert.equal(status.textContent,first);a.camera.position.set(p.x,1.75,p.z);
move(1);move(0);assert.match(status.textContent,/No moves left/);
$('#crossingUndo').onclick();assert.match(status.textContent,/Move undone/);
$('#crossingReset').onclick();assert.equal(status.textContent,first);
const puzzleLink=$('#crossingPaperGuide');
assert(panel.children.some(row=>row.children.includes(puzzleLink)));
assert.equal(puzzleLink.href,'/reports/crossing-stones.html');assert.equal(puzzleLink.target,'_blank');assert.equal(puzzleLink.rel,'noopener');
const puzzle=readFileSync(new URL('../dist'+puzzleLink.href,import.meta.url),'utf8');
assert.match(puzzle,/@laloreto in the historical inventory \(page 10\)/);assert.deepEqual(puzzle.match(/<script\b[^>]*>[\s\S]*?<\/script>/g),['<script type="module" src="crossing-stones.js"></script>']);
assert.match(puzzle,/<details><summary>Reveal one eight-move solution<\/summary>/);
const solution=puzzle.match(/id="crossing-solution">([0-9, ]+)</)[1].split(', ').map(Number);
assert.equal(solution.length,8);
for(const mirror of [false,true]){
 for(const space of solution)move((mirror?6-space:space)-1);
 assert.match(status.textContent,/Crossing complete.*8 moves/);
 if(!mirror)$('#crossingReset').onclick();
}
assert.match(status.textContent,/Crossing complete.*8 moves/);
assert.deepEqual([0,1,2,3,4].map(i=>$('#crossingCell'+i).dataset.kind),['M','M','.','S','S']);
$('#clubhouseClose').onclick();$('#crossingReset').onclick();assert.match(status.textContent,/Crossing complete/);
assert(club.open());assert(!panel.open);assert.equal(status.textContent,first);assert.equal(JSON.stringify(a.getState().rewards),progress);
console.log('PASS: Game Club legal and blocked moves, eight-move solution, undo, reset, range, reopen and unchanged rewards.');

// Walk every legal play history, using the paper solutions as the independent oracle.
const hint=$('#crossingHint'),undo=$('#crossingUndo');
const board=()=>[0,1,2,3,4].map(i=>$('#crossingCell'+i).dataset.kind).join('');
hint.onclick();assert.equal(status.textContent,first);
panel.open=true;a.camera.position.set(0,1.75,0);hint.onclick();assert.equal(status.textContent,first);
a.camera.position.set(p.x,1.75,p.z);
const solutions=[solution,solution.map(space=>6-space)];
const viable=path=>solutions.filter(full=>path.every((space,i)=>full[i]===space));
let checked=0,wrongWithMoves=0,deepUndo=0,goals=0;
function traverse(path=[]){
 const before=board(),legal=[1,2,3,4,5].filter(space=>{
  const gap=before.indexOf('.'),delta=gap-(space-1);
  return before[space-1]==='S'?[1,2].includes(delta):before[space-1]==='M'&&[-1,-2].includes(delta);
 });
 hint.focus();hint.onclick();checked++;
 assert.equal(board(),before,'hint does not move any piece');
 assert.equal(document.activeElement,hint,'hint does not move focus');
 const candidates=viable(path);
 if(before==='MM.SS'){
  goals++;assert.match(status.textContent,/already traded ends.*8 moves/);assert(candidates.length>0);
 }else if(candidates.length){
  const choice=status.textContent.match(/from space (\d) to space (\d)/);
  assert(choice,'expected a move suggestion');
  assert(candidates.some(full=>full[path.length]===Number(choice[1])));
  assert.equal(Number(choice[2]),before.indexOf('.')+1);
 }else{
  const undoCount=Number(status.textContent.match(/Undo (\d+) moves?/ )?.[1]);
  let expected=1;
  while(!viable(path.slice(0,path.length-expected)).length)expected++;
  assert.equal(undoCount,expected);
  if(expected>1)deepUndo++;
  if(legal.length)wrongWithMoves++;
 }
 for(const from of legal){
  move(from-1);traverse([...path,from]);undo.onclick();assert.equal(board(),before);
 }
}
traverse();
assert.equal(goals,2);assert(checked>30&&wrongWithMoves>0&&deepUndo>0);
$('#clubhouseClose').onclick();const closedHint=status.textContent;hint.onclick();assert.equal(status.textContent,closedHint);
assert(club.open());assert(!panel.open);assert.equal(status.textContent,first);
assert.equal(JSON.stringify(a.getState().rewards),progress);
console.log('PASS: read-only hints for all '+checked+' reachable play histories, including recoverable dead ends, complete boards, and blocked controls.');

const sewing=$('#clubSewing'),stitchStatus=$('#sewingStatus'),short=$('#sewingShort'),long=$('#sewingLong');
const sampler=a.scene.getObjectByName('Clubhouse stitch sampler');
assert(sampler?.isGroup);
const [cloth,...threads]=sampler.children;
assert.equal(threads.length,6);
assert.equal(new Set(threads.map(t=>t.geometry)).size,1);
assert.equal(new Set(threads.map(t=>t.material)).size,1);
const table=a.scene.getObjectByName('Clubhouse round meeting table');
a.scene.updateMatrixWorld(true);
for(const piece of [cloth,...threads]){
 const bounds=new T.Box3().setFromObject(piece);
 assert(bounds.min.y>=table.position.y+.1&&bounds.max.y<table.position.y+.24);
 for(const x of [bounds.min.x,bounds.max.x])for(const z of [bounds.min.z,bounds.max.z])assert(Math.hypot(x-table.position.x,z-table.position.z)<1.8);
}
const expectSampler=count=>{
 assert.equal(sampler.visible,count>0);
 assert.deepEqual(threads.map(t=>t.visible),threads.map((_,i)=>i<count));
};
expectSampler(0);
const paper=$('#sewingPaperGuide');
assert(sewing.children.includes(paper));
assert.equal(paper.href,'reports/village-craft-guide.html#sewing-club');
assert.equal(paper.target,'_blank');assert.equal(paper.rel,'noopener');
assert(!sewing.open);short.onclick();assert.match(stitchStatus.textContent,/Stitch 1 of 6/);
sewing.open=true;long.onclick();assert.match(stitchStatus.textContent,/does not match.*Stitch 1/);
const memory=$('#sewingFromMemory');
assert.equal(memory.checked,false);
short.onclick();expectSampler(1);assert.match(stitchStatus.textContent,/Stitch 2 of 6: long/);
memory.checked=true;memory.onchange();
assert.match(stitchStatus.textContent,/Stitch 2 of 6\. Your stitches: Short/);
short.onclick();expectSampler(1);assert.match(stitchStatus.textContent,/does not match.*Stitch 2 of 6\./);
long.onclick();expectSampler(2);assert.match(stitchStatus.textContent,/Stitch 3 of 6\. Your stitches: Short, Long/);
memory.checked=false;memory.onchange();assert.match(stitchStatus.textContent,/Stitch 3 of 6: short/);
$('#sewingReset').onclick();

a.camera.position.set(0,1.75,0);short.onclick();assert.match(stitchStatus.textContent,/Stitch 1/);
a.camera.position.set(p.x,1.75,p.z);
for(const [i,button] of [short,long,short,short,long,short].entries()){button.onclick();expectSampler(i+1);}
assert.deepEqual(threads.map(t=>t.scale.y),[.12,.27,.12,.12,.27,.12]);
assert.match(stitchStatus.textContent,/Sampler complete/);
$('#sewingUndo').onclick();expectSampler(5);assert.match(stitchStatus.textContent,/Last stitch removed.*Stitch 6/);
$('#sewingReset').onclick();expectSampler(0);assert.equal(document.activeElement,short);
short.onclick();memory.checked=true;memory.onchange();$('#clubhouseClose').onclick();expectSampler(1);long.onclick();assert.match(stitchStatus.textContent,/Stitch 2/);expectSampler(1);
assert(club.open());assert(!sewing.open);assert.match(stitchStatus.textContent,/Stitch 1/);assert.equal(memory.checked,false);expectSampler(0);
assert.equal(JSON.stringify(a.getState().rewards),progress);
console.log('PASS: Sewing Club wrong choice, complete sampler, undo, reset, closed and remote guards, reopen and unchanged rewards.');
