import assert from 'node:assert/strict';
import {createMeadowWeaving} from '../dist/villages.js';
const nodes=new Map();let focus;
globalThis.document={createElement(){return {children:[],style:{},set id(v){nodes.set(v,this)},setAttribute(){},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},focus(){focus=this}}}};
let active=true;const p=createMeadowWeaving(()=>active),b=id=>nodes.get(id),click=id=>b(id).onclick();
assert.equal(b('weaveFinish').disabled,true);click('weaveRose');assert.equal(b('weaveUndo').disabled,true);
p.open=true;for(let i=0;i<6;i++)click(i%2?'weaveGold':'weaveRose');
assert.equal(focus,b('weaveFinish'));assert.equal(b('weaveRose').disabled,true);assert.match(b('weavingStatus').textContent,/rose, gold, rose, gold, rose, gold/);
click('weaveUndo');assert.equal(b('weaveFinish').disabled,true);click('weaveGold');click('weaveFinish');assert.equal(focus,b('weaveRestart'));assert.match(b('weavingStatus').textContent,/Finished/);click('weaveUndo');assert.equal(b('weaveUndo').disabled,true);
click('weaveRestart');assert.equal(focus,b('weaveRose'));assert.equal(b('weaveUndo').disabled,true);
active=false;click('weaveRose');assert.equal(b('weaveUndo').disabled,true);
active=true;click('weaveGold');p.open=false;click('weaveRose');p.open=true;assert.match(b('weavingStatus').textContent,/Pattern: gold\./);
assert.equal(createMeadowWeaving(()=>true).open,undefined); // A new page starts collapsed and empty.
console.log('PASS weaving progression, undo, finish, focus, collapse and inactive-dialog guards');

const designs=[];
const sampler=createMeadowWeaving(()=>active,(rows,finished)=>designs.push({rows,finished}));
const latest=()=>designs.at(-1);
const snapshot=()=>latest().rows;
active=true;sampler.open=true;
assert(b('weaveRepeat').disabled);click('weaveRepeat');assert.deepEqual(snapshot(),[]);
for(let size=1;size<=5;size++)for(let bits=0;bits<(1<<size);bits++){
 const seed=Array.from({length:size},(_,i)=>(bits>>i)&1?'gold':'rose');
 for(const color of seed)click(color==='rose'?'weaveRose':'weaveGold');
 assert(!b('weaveRepeat').disabled);
 click('weaveRepeat');
 assert.deepEqual(snapshot(),Array.from({length:6},(_,i)=>seed[i%seed.length]));
 assert.equal(focus,b('weaveFinish'));
 assert(b('weaveRepeat').disabled);
 assert.equal(b('weaveUndo').textContent,'Undo repeated rows');
 click('weaveUndo');assert.deepEqual(snapshot(),seed);assert.equal(focus,b('weaveRepeat'));
 click('weaveRestart');
}
click('weaveGold');sampler.open=false;click('weaveRepeat');assert.deepEqual(snapshot(),['gold']);
sampler.open=true;active=false;click('weaveRepeat');assert.deepEqual(snapshot(),['gold']);
active=true;click('weaveRepeat');click('weaveFinish');assert(latest().finished);
click('weaveUndo');assert.equal(snapshot().length,6);
click('weaveRestart');assert.deepEqual(snapshot(),[]);
console.log('PASS repeat and batch undo for all 62 starting sequences, empty/full and inactive guards, focus and finish');
