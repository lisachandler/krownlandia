import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('dist/reports/village-craft-guide.html','utf8');
const paper=html.match(/<p id="sewing-paper-pattern"><b>([^<]+)<\/b>([^<]+)<\/p>/);
const SEWING_PATTERN=['Short','Long','Short','Short','Long','Short'];
const handlers={},nodes={};
let focus=null;
const panel={
  hidden:true,open:false,
  querySelector:id=>nodes[id]??={attrs:{},setAttribute(name,value){this.attrs[name]=value;},focus(){focus=id;},addEventListener(name,fn){this[name]=fn;}},
  addEventListener:(name,fn)=>handlers[name]=fn
};
globalThis.document={querySelector:id=>id==='#stitch-practice'?panel:{textContent:paper[1]+paper[2]}};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('sampler must not read or write saved data');}});
await import('../dist/reports/sewing-practice.js');
const get=id=>nodes['#guide-stitch-'+id],status=get('status'),short=get('short'),long=get('long');
assert.equal(panel.hidden,false);assert.equal(panel.open,false);
short.click();assert.match(status.textContent,/^Stitch 1 of 6/);assert.equal(get('undo').attrs['aria-disabled'],'true');
panel.open=true;
for(const [i,stitch] of SEWING_PATTERN.entries()){
  (stitch==='Short'?long:short).click();
  assert.match(status.textContent,new RegExp('does not match.*Stitch '+(i+1)+' of 6'));
  (stitch==='Short'?short:long).click();
}
assert.match(status.textContent,/Sampler complete/);
assert(status.textContent.includes(SEWING_PATTERN.join(', ')));
assert.equal(short.attrs['aria-disabled'],'true');
const finished=status.textContent;short.click();assert.equal(status.textContent,finished);
get('undo').click();assert.match(status.textContent,/Last stitch removed.*Stitch 6/);
get('reset').click();assert.equal(focus,'#guide-stitch-short');assert.match(status.textContent,/^Stitch 1 of 6/);
short.click();panel.open=false;handlers.toggle();assert.match(status.textContent,/^Stitch 1 of 6/);
panel.open=true;short.click();assert.match(status.textContent,/^Stitch 2 of 6/);
console.log('PASS: paper pattern parity, valid and invalid stitches, full readback, undo, restart focus, close reset, and no storage.');
