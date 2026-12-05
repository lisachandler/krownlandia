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
globalThis.document={
  querySelectorAll:()=>start.map(textContent=>({textContent})),
  getElementById(id){
    assert(page.includes('id="'+id+'"'));
    if(!nodes.has(id))nodes.set(id,{open:false,hidden:true,addEventListener(event,fn){this[event]=fn;},focus(){focus=id;}});
    return nodes.get(id);
  }
};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('practice does not use storage');}});
await import('../dist/reports/garden-layout.js');
const get=id=>nodes.get('crop-'+id), run=(...ops)=>ops.forEach(op=>get(op).click());
const board=get('board'), status=get('layout');
const check=(order,success=false)=>{
  assert.equal(status.textContent,order.map((n,i)=>'Bed '+(i+1)+': '+start[n]+'.').join(' ')+(success?' This matches the target layout.':''));
};
assert(!board.hidden&&!board.open);
run('left','right','rotate','reset');check([0,1,2]);
board.open=true;
run('rotate');check([2,0,1]);
run('rotate');check([1,2,0]);
run('right');check([1,0,2],true);
run('rotate');check([2,1,0]);
run('left');check([1,2,0]);
run('left');check([2,1,0]);
run('right');check([2,0,1]);
run('left');check([0,2,1]);
run('reset');assert.equal(focus,'crop-left');check([0,1,2]);
run('left');check([1,0,2],true);
board.open=false;board.toggle();check([0,1,2]);
console.log('PASS: six layouts, both swaps, rotation, printed solution, optional reset and no storage.');
