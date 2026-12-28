import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync('dist/reports/garden-practice.html','utf8');
const park=readFileSync('dist/produce-garden.js','utf8');
assert.match(page,/@lisachandler, historical inventory page 15/);
assert.match(page,/@josefan12, page 16/);
const start=[...page.matchAll(/<b data-start-crop>([^<]+)<\/b>/g)].map(m=>m[1]);
assert.deepEqual(start,park.match(/const names=\[([^\]]+)\]/)[1].split(',').map(s=>s.slice(1,-1)));
const state={},nodes=new Map();
let focus;
const selects=Object.fromEntries(['carrot','tomato','leafy'].map(key=>[key,{
  value:'',options:[],append(option){this.options.push(option);}
}]));
const form={elements:{namedItem:key=>selects[key]},
  reset(){for(const select of Object.values(selects))select.value='';},
  addEventListener(event,fn){this[event]=fn;}
};
globalThis.document={
  createElement:tag=>{assert.equal(tag,'option');return {};},
  querySelectorAll:()=>start.map(textContent=>({textContent})),
  getElementById(id){
    assert(page.includes('id="'+id+'"'));
    if(id==='care-choices')return form;
    if(!nodes.has(id))nodes.set(id,{open:false,hidden:true,addEventListener(event,fn){this[event]=fn;},focus(){focus=id;}});
    return nodes.get(id);
  }
};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('practice does not use storage');}});
await import('../dist/reports/garden-layout.js');
const get=id=>nodes.get('crop-'+id), run=(...ops)=>ops.forEach(op=>get(op).click());
const board=get('board'), status=get('layout');
const check=(order,moves,success=false)=>{
  assert.equal(status.textContent,order.map((n,i)=>'Bed '+(i+1)+': '+start[n]+'.').join(' ')+
    ' '+moves+'.'+(success?' This matches the target layout.':''));
};
assert(!board.hidden&&!board.open);
run('left','right','rotate','reset');check([0,1,2],'0 moves: 0 swaps, 0 rotations');
board.open=true;
run('rotate');check([2,0,1],'1 move: 0 swaps, 1 rotation');
run('rotate');check([1,2,0],'2 moves: 0 swaps, 2 rotations');
run('right');check([1,0,2],'3 moves: 1 swap, 2 rotations',true);
run('rotate');check([2,1,0],'4 moves: 1 swap, 3 rotations');
run('left');check([1,2,0],'5 moves: 2 swaps, 3 rotations');
run('left');check([2,1,0],'6 moves: 3 swaps, 3 rotations');
run('right');check([2,0,1],'7 moves: 4 swaps, 3 rotations');
run('left');check([0,2,1],'8 moves: 5 swaps, 3 rotations');
run('reset');assert.equal(focus,'crop-left');check([0,1,2],'0 moves: 0 swaps, 0 rotations');
run('left');check([1,0,2],'1 move: 1 swap, 0 rotations',true);
board.open=false;board.toggle();check([0,1,2],'0 moves: 0 swaps, 0 rotations');
assert.match(page,/three moves[\s\S]*same layout in one move/);
console.log('PASS: six layouts, two routes to the goal, move counts, paper solution, reset and no storage.');

const care=nodes.get('care-board'), result=nodes.get('care-result');
assert(!care.hidden&&!care.open);
for(const select of Object.values(selects))assert.deepEqual(select.options.map(o=>o.value),['','water','support','observe']);
const submit=()=>{let stopped=false;form.submit({preventDefault(){stopped=true;}});assert(stopped);};
submit();assert(!result.textContent);
care.open=true;
Object.assign(selects.carrot,{value:'water'});
Object.assign(selects.tomato,{value:'observe'});
Object.assign(selects.leafy,{value:'support'});
submit();assert.equal(result.textContent,'Recheck the clue for: tomato, leafy.');
selects.tomato.value='support';form.change();assert.equal(result.textContent,'');
submit();assert.equal(result.textContent,'Recheck the clue for: leafy.');
selects.leafy.value='observe';submit();assert.equal(result.textContent,'All three actions match their clues.');
care.open=false;care.toggle();assert.equal(result.textContent,'');
assert(Object.values(selects).every(select=>select.value===''));
console.log('PASS: optional garden care exercise, selective retry feedback and reset on close.');
