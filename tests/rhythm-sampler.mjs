import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=new URL('../dist/reports/',import.meta.url);
const html=readFileSync(new URL('rhythm-sampler.html',dir),'utf8');
assert.match(html,/Krown Concert Hall, credited to @dracrow/);
assert.doesNotMatch(html,/\bautoplay\b|https?:\/\//i);
assert.deepEqual(html.match(/<script\b[^>]*>[\s\S]*?<\/script>/g),['<script type="module" src="rhythm-compose.js"></script>']);
assert.match(html,/<details id="rhythm-compose" hidden>/);
assert.match(readFileSync(new URL('arts-sampler.html',dir),'utf8'),/href="rhythm-sampler.html"/);
for(const [name,pattern,rest] of [['opening',['Low note','High note','Rest','High note'],2],['reply',['High note','Rest','Low note','Low note'],1]]){
 const section=html.match(new RegExp('<section aria-labelledby="'+name+'">([\\s\\S]*?)</section>'))[1];
 assert.deepEqual([...section.matchAll(/<li>([^<]+)/g)].map(m=>m[1]),pattern);
 assert.match(section,new RegExp('<audio controls preload="none"[^>]+src="rhythm-'+name+'\\.wav"'));
 const bytes=readFileSync(new URL('rhythm-'+name+'.wav',dir));
 assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WAVE');
 assert.equal(bytes.readUInt16LE(22),1);assert.equal(bytes.readUInt32LE(24),8000);
 assert.equal(bytes.readUInt16LE(34),16);assert.equal(bytes.length,44+32000);
 for(let beat=0;beat<4;beat++){
  const segment=bytes.subarray(44+beat*8000,44+(beat+1)*8000);
  assert.equal(segment.every(x=>x===0),beat===rest,'only the listed rest is silent');
 }
}
console.log('PASS: documented four-beat patterns, matching rests, local audio metadata and opt-in controls.');

const nodes=new Map();let focus;
globalThis.document={getElementById(id){
 assert(html.includes('id="'+id+'"'));
 if(!nodes.has(id))nodes.set(id,{open:false,hidden:true,value:'',addEventListener(event,fn){this[event]=fn;},focus(){focus=id;}});
 return nodes.get(id);
}};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('no saved data');}});
await import('../dist/reports/rhythm-compose.js');
const get=id=>nodes.get('rhythm-'+id),panel=get('compose'),result=get('result'),read=get('read'),beats=[1,2,3,4].map(i=>get('beat-'+i));
assert.equal(panel.hidden,false);assert.equal(panel.open,false);
read.click();assert.equal(result.textContent,'');
panel.open=true;
beats[0].value='Low note';read.click();assert.match(result.textContent,/beat 2/);
let passed=0;
const options=['Low note','High note','Rest'];
for(const a of options)for(const b of options)for(const c of options)for(const d of options){
 const pattern=[a,b,c,d];
 beats.forEach((beat,i)=>{beat.value=pattern[i];});read.click();
 if(pattern.filter(v=>v==='Rest').length===1){
  assert.equal(result.textContent,pattern.map((v,i)=>'Beat '+(i+1)+': '+v+'.').join(' '));passed++;
 }else assert.match(result.textContent,/exactly one rest/);
}
assert.equal(passed,32);
beats[0].change();assert.equal(result.textContent,'');
get('reset').click();assert.equal(focus,'rhythm-beat-1');
beats[0].value='High note';panel.open=false;panel.toggle();assert(beats.every(beat=>beat.value===''));
console.log('PASS: all 81 complete patterns, the one-rest rule, ordered text, collapse/reset, and no storage.');
