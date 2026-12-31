import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decodeComposition,installCompositionPractice} from '../dist/reports/composition-practice.js';
const chars='n012';
for(let i=0;i<4096;i++){
 const code=i.toString(4).padStart(6,'0').replace(/[0123]/g,x=>chars[x]);
 assert.deepEqual(decodeComposition('#composition-draft-'+code),code.match(/../g).map(pair=>pair.split('')));
}
for(const hash of ['','#composition','#composition-draft-123nnn','#composition-draft-00000','#composition-draft-0000000','#composition-draft-000000?x','#composition-draft-00000%30']) assert.equal(decodeComposition(hash),null);
let focused;
const input=()=>({value:'',addEventListener(k,f){this[k]=f},focus(){focused=this}});
const shapes=Array.from({length:3},input),colors=Array.from({length:3},input),marks=Array.from({length:3},()=>({})),summary={focus(){focused=this}},status={},reset={};
const panel={hidden:true,open:false,querySelectorAll:s=>s==='[data-shape]'?shapes:s==='[data-color]'?colors:marks,querySelector:s=>s==='summary'?summary:s==='#composition-description'?status:reset};
globalThis.localStorage={setItem(){throw Error('Unexpected storage write')}};
installCompositionPractice(panel,'#composition-draft-0nn122');
assert(!panel.hidden&&panel.open);assert.equal(focused,summary);
assert.deepEqual(marks.map(m=>m.className),['circle neutral','blank gold','square teal']);
assert.equal(status.textContent,'Left: no color, Circle; Center: Gold, no shape; Right: Teal, Square.');
shapes[1].value='1';shapes[1].change();
assert.equal(marks[1].className,'triangle gold');
panel.open=false;reset.onclick();assert.equal(shapes[1].value,'1');
panel.open=true;reset.onclick();assert.equal(focused,shapes[0]);assert(reset.disabled);
assert(marks.every(m=>m.className==='blank neutral'));
panel.open=false;installCompositionPractice(panel,'#composition-draft-bad');assert(!panel.open);assert(reset.disabled);
const html=readFileSync('dist/reports/arts-sampler.html','utf8');
assert(html.includes('id="composition-practice" hidden'));assert(html.includes('role="status" aria-atomic="true"'));assert(html.includes('src="composition-practice.js"'));assert(html.includes('credited to @elizabeths14'));
for(let i=0;i<3;i++){assert(html.includes('data-shape="'+i+'"'));assert(html.includes('data-color="'+i+'"'));}
console.log('PASS: 4096 draft combinations, malformed fragments, partial and complete designs, live text, reset/focus, collapsed independent practice and historical credit.');
