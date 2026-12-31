import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync('dist/reports/village-craft-guide.html', 'utf8');
assert.match(html, /<details id="basket-practice" hidden>/);
assert.match(html, /Try it on paper/);
assert.match(html, /type="module" src="riverbend-basket\.js"/);
assert.match(readFileSync('dist/riverbend.js', 'utf8'), /village-craft-guide\.html#riverbend/);
const make = () => ({ value: '', attrs:{}, setAttribute(k,v){this.attrs[k]=v;}, events: {}, addEventListener(event, callback) { this.events[event] = callback; }, focus() { this.focused = true; } });
const bands = Array.from({ length: 4 }, make);
const controls = Object.fromEntries(['handle','description','clear'].map(k => ['#basket-'+k, make()]));
const marks=Array.from({length:4},make), grip=make(), summary=make();
controls['#basket-sketch-handle']=grip;controls.summary=summary;
const basket = { hidden: true, open: false, scrollIntoView() { this.scrolled = true; }, querySelector: key => controls[key], querySelectorAll: key => key==='[data-band]'?bands:marks };
globalThis.document = { querySelector: () => basket };
globalThis.location = {hash: '#riverbend-baskets'};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('basket preview used storage');}});
globalThis.fetch=()=>{throw Error('basket preview used network');};
await import('../dist/reports/riverbend-basket.js');
assert.equal(basket.hidden, false);
const [handle, result, reset] = Object.values(controls);
assert.match(result.textContent, /^0 of 4/);
for (let mask=0; mask<16; mask++) {
  for (const [i,band] of bands.entries()) band.value = mask & (1 << i) ? 'dark' : 'light';
  for (const style of ['arched','low']) {
    handle.value = style;
    handle.events.change();
    assert.deepEqual(marks.map(m=>m.attrs.fill),bands.map(b=>b.value==='light'?'#d8b77a':'#805032'));
    assert(marks.every(m=>m.attrs['stroke-dasharray']==='none'));
    assert.match(grip.attrs.d,style==='arched'?/C 12 4 /:/C 12 30 /);
    assert.equal(result.textContent, `Basket preview: ${bands.map(b => b.value).join(', ')}, bottom to top, with a ${style} handle.`);
  }
}
bands[1].value = ''; bands[1].events.change();
assert.match(result.textContent, /^3 of 4 bands chosen\. Bottom to top: dark, empty, dark, dark/);
reset.events.click();
assert.equal(handle.value, '');
assert(bands.every(band => band.value === ''));
assert(bands[0].focused);
assert.match(result.textContent, /^0 of 4/);
assert(marks.every(m=>m.attrs.fill==='none'&&m.attrs['stroke-dasharray']==='3 2'));assert.equal(grip.attrs.d,'');
console.log('PASS: all 32 basket previews, band order, partial feedback, clear, focus and optional guide delivery');

for(let mask=0;mask<16;mask++)for(const style of ['arched','low']){
  const design = Array.from({length:4},(_,i)=>mask & (1<<i) ? 'dark' : 'light');
  location.hash = '#riverbend-baskets-'+design.map(color=>color[0]).join('')+'-'+style;
  basket.open=basket.scrolled=false;
  await import('../dist/reports/riverbend-basket.js?'+mask+style);
  assert(basket.open&&basket.scrolled&&summary.focused);
  assert.deepEqual(bands.map(b=>b.value),design);
  assert.equal(handle.value,style);
}
for(let len=1;len<=4;len++)for(let mask=0;mask<2**len;mask++){
 const pattern=Array.from({length:len},(_,i)=>mask&(1<<i)?'d':'l').join('').padEnd(4,'n');
 location.hash='#riverbend-baskets-'+pattern+'-none';
 basket.open=basket.scrolled=false;summary.focused=false;
 await import('../dist/reports/riverbend-basket.js?partial='+pattern);
 assert(basket.open&&basket.scrolled&&summary.focused);
 assert.deepEqual(bands.map(b=>b.value),[...pattern].map(c=>c==='d'?'dark':c==='l'?'light':''));
 assert.equal(handle.value,'');assert.equal(grip.attrs.d,'');
 assert.deepEqual(marks.map(m=>m.attrs.fill),[...pattern].map(c=>c==='d'?'#805032':c==='l'?'#d8b77a':'none'));
}
for(const invalid of ['#riverbend-baskets','#riverbend-baskets-ldld-tall','#riverbend-baskets-ldxd-low','#riverbend-baskets-ldl-low','#riverbend-baskets-lndn-none','#riverbend-baskets-ldnn-low','#riverbend-baskets-nnnn-none']){
  location.hash=invalid;basket.open=basket.scrolled=false;
  bands.forEach(b=>b.value='');handle.value='';
  await import('../dist/reports/riverbend-basket.js?invalid='+encodeURIComponent(invalid));
  assert(!basket.open&&!basket.scrolled);
  assert.match(result.textContent,/^0 of 4/);
}
console.log('PASS: all 32 linked designs open and retain exact band order; plain and malformed fragments leave practice collapsed.');

console.log('PASS: all 30 incomplete prefixes transferred, visual bands and handle match choice, incorrect fragments rejected.');
