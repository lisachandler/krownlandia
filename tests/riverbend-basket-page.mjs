import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync('dist/reports/village-craft-guide.html', 'utf8');
assert.match(html, /<details id="basket-practice" hidden>/);
assert.match(html, /Try it on paper/);
assert.match(html, /type="module" src="riverbend-basket\.js"/);
assert.match(readFileSync('dist/riverbend.js', 'utf8'), /village-craft-guide\.html#riverbend/);
const make = () => ({ value: '', events: {}, addEventListener(event, callback) { this.events[event] = callback; }, focus() { this.focused = true; } });
const bands = Array.from({ length: 4 }, make);
const controls = Object.fromEntries(['handle','description','clear'].map(k => ['#basket-'+k, make()]));
const basket = { hidden: true, querySelector: key => controls[key], querySelectorAll: () => bands };
globalThis.document = { querySelector: () => basket };
await import('../dist/reports/riverbend-basket.js');
assert.equal(basket.hidden, false);
const [handle, result, reset] = Object.values(controls);
assert.match(result.textContent, /^0 of 4/);
for (let mask=0; mask<16; mask++) {
  for (const [i,band] of bands.entries()) band.value = mask & (1 << i) ? 'dark' : 'light';
  for (const style of ['arched','low']) {
    handle.value = style;
    handle.events.change();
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
console.log('PASS: all 32 basket previews, band order, partial feedback, clear, focus and optional guide delivery');
