import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('dist/reports/village-craft-guide.html','utf8');
const paper=html.match(/<p id="sewing-paper-pattern"><b>([^<]+)<\/b>([^<]+)<\/p>/);
const SEWING_PATTERN=['Short','Long','Short','Short','Long','Short'];
const handlers={},nodes={};
const cells=Array.from({length:6},()=>({dataset:{}}));
nodes['#guide-stitch-preview']={children:cells};
const preview=count=>assert.deepEqual(cells.map(cell=>cell.dataset.length),SEWING_PATTERN.map((length,i)=>i<count?length:''));
let focus=null;
const panel={
  hidden:true,open:false,
  querySelector:id=>nodes[id]??={attrs:{},setAttribute(name,value){this.attrs[name]=value;},focus(){focus=id;},addEventListener(name,fn){this[name]=fn;}},
  addEventListener:(name,fn)=>handlers[name]=fn
};
const paperLine={textContent:paper[1]+paper[2]};
assert.match(html,/<label><input type="checkbox" id="guide-stitch-memory"[^>]*> Try from memory/);
assert.match(html,/@media print[^\n]+#sewing-paper-pattern\[hidden\]\{display:block\}/);
globalThis.document={querySelector:id=>id==='#stitch-practice'?panel:paperLine};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('sampler must not read or write saved data');}});
await import('../dist/reports/sewing-practice.js');
const get=id=>nodes['#guide-stitch-'+id],status=get('status'),short=get('short'),long=get('long');
assert.equal(panel.hidden,false);assert.equal(panel.open,false);preview(0);
assert(html.includes('<div id="guide-stitch-preview" aria-hidden="true">'+'<span></span>'.repeat(6)+'</div>'));
short.click();assert.match(status.textContent,/^Stitch 1 of 6/);assert.equal(get('undo').attrs['aria-disabled'],'true');
panel.open=true;
for(const [i,stitch] of SEWING_PATTERN.entries()){
  (stitch==='Short'?long:short).click();
  assert.match(status.textContent,new RegExp('does not match.*Stitch '+(i+1)+' of 6'));preview(i);
  (stitch==='Short'?short:long).click();preview(i+1);
}
assert.match(status.textContent,/Sampler complete/);
assert(status.textContent.includes(SEWING_PATTERN.join(', ')));
assert.equal(short.attrs['aria-disabled'],'true');
const finished=status.textContent;short.click();assert.equal(status.textContent,finished);
get('undo').click();preview(5);assert.match(status.textContent,/Last stitch removed.*Stitch 6/);
get('reset').click();preview(0);assert.equal(focus,'#guide-stitch-short');assert.match(status.textContent,/^Stitch 1 of 6/);
short.click();panel.open=false;handlers.toggle();assert.match(status.textContent,/^Stitch 1 of 6/);
panel.open=true;short.click();assert.match(status.textContent,/^Stitch 2 of 6/);
const memory=get('memory');memory.checked=true;memory.change();
assert(paperLine.hidden);preview(1);assert.match(status.textContent,/^Stitch 2 of 6\. Your stitches: Short\.$/);
short.click();assert.match(status.textContent,/does not match.*Stitch 2 of 6\./);
long.click();assert.match(status.textContent,/^Stitch 3 of 6\. Your stitches: Short, Long\.$/);
memory.checked=false;memory.change();assert(!paperLine.hidden);
assert.match(status.textContent,/^Stitch 3 of 6: short\./);
memory.checked=true;memory.change();panel.open=false;handlers.toggle();
assert(!memory.checked&&!paperLine.hidden);preview(0);
assert.match(status.textContent,/^Stitch 1 of 6: short\./);
console.log('PASS: memory hides the pattern and future clues, preserves progress on switching and restores hints on close.');
console.log('PASS: paper pattern parity, valid and invalid stitches, full readback, undo, restart focus, close reset, and no storage.');
