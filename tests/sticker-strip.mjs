import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../dist/'+path,import.meta.url),'utf8');
const page=read('reports/sticker-strip.html'),store=read('general-store.js');
assert.match(page,/@lisachandler.*\(page 10\)/);
assert.match(page,/Try it on paper or aloud[\s\S]+<details id="sticker-practice" hidden>/);
assert.match(store,/stickerGuide\.href='\/reports\/sticker-strip\.html'/);
const choices=[...store.matchAll(/\['[♛✿★]','([^']+)'\]/g)].map(m=>m[1]);
assert.deepEqual(choices,['Krown','Flower','Star']);
let focused;
const mock=()=>({events:{},hidden:true,open:false,addEventListener(k,f){this.events[k]=f;},focus(){focused=this;}});
const ids=['practice','left','middle','right','readback','clear'];
const nodes=Object.fromEntries(ids.map(k=>['sticker-'+k,mock()]));
globalThis.document={getElementById:id=>nodes[id]};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('No storage expected');}});
globalThis.fetch=()=>assert.fail('No network expected');
await import('../dist/reports/sticker-strip.js');
const [panel,left,middle,right,status,clear]=ids.map(k=>nodes['sticker-'+k]);
assert(!panel.hidden&&!panel.open&&clear.disabled);
panel.open=true;
for(const a of ['Empty',...choices])for(const b of ['Empty',...choices])for(const c of ['Empty',...choices]){
 left.value=a;middle.value=b;right.value=c;right.events.change();
 assert.equal(status.textContent,`Left: ${a} · Middle: ${b} · Right: ${c}.`);
 assert.equal(clear.disabled,[a,b,c].every(x=>x==='Empty'));
}
clear.events.click();assert.equal(focused,left);assert(clear.disabled);
middle.value='Star';middle.events.change();panel.open=false;panel.events.toggle();
assert.equal(status.textContent,'Left: Empty · Middle: Empty · Right: Empty.');
console.log('PASS: all 64 strips, park stamp parity, left-to-right readback, clear focus, close reset and no storage or network.');
