import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = file => readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
const page=read('reports/village-craft-guide.html'),river=read('riverbend.js');
const section=page.split('<section id="riverbend">')[1].split('</section>')[0];
assert.match(section,/pottery and woven baskets \(page 3\)/);
assert.match(section, /<h3 id="riverbend-pottery">/);
assert.match(section, /<h3 id="riverbend-baskets">/);
assert.match(section,/Try it on paper or aloud:[\s\S]+<details id="pottery-practice" hidden>/);
assert.match(section,/<svg[^>]+aria-hidden="true" focusable="false"/);
assert.match(section,/id="pottery-description" role="status"/);
for(const [type,id,label] of [['shape','bowl','Bowl'],['shape','vase','Vase'],['pattern','waves','River waves'],['pattern','dots','Pebble dots']]){
 const control=section.split('<select id="pottery-'+type+'">')[1].split('</select>')[0];
 assert(control.includes('<option value="'+id+'">'+label+'</option>'));
 assert(river.includes("['"+id+"','"+label+"']"));
}
assert.match(river,/potteryGuideBase='\/reports\/village-craft-guide.html#riverbend-pottery'/);
assert.match(page,/src="riverbend-pottery.js"/);
assert.match(page,/@media print[^\n]+#pottery-practice/);
const element=()=>({hidden:true,value:'',textContent:'',attrs:{},events:{},addEventListener(k,f){this.events[k]=f},setAttribute(k,v){this.attrs[k]=v}});
const names=['practice','shape','pattern','profile','band','description'];
const els=Object.fromEntries(names.map(n=>['pottery-'+n,element()]));
globalThis.document={getElementById:id=>els[id]};
globalThis.location={hash:'#riverbend-pottery'};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('preview used storage')}});
globalThis.fetch=()=>{throw Error('preview used network')};
const [panel,shape,pattern,profile,band,description]=names.map(n=>els['pottery-'+n]);
const handoffs=[];
panel.scrollIntoView=()=>{assert(panel.open&&!panel.hidden);handoffs.push(description.textContent);};
panel.querySelector=tag=>{
 assert.equal(tag,'summary');
 return {focus(options){assert.deepEqual(options,{preventScroll:true});assert.equal(handoffs.at(-1),description.textContent);handoffs.push('focused');}};
};
shape.value='bowl';pattern.value='waves';
await import('../dist/reports/riverbend-pottery.js');
assert(!panel.hidden&&!panel.open);assert.deepEqual(handoffs,[]);
const bowl=profile.attrs.d,waves=band.attrs.d;
assert.match(description.textContent,/Wide, shallow bowl with a band of river waves/);
pattern.value='dots';pattern.events.change();
assert.equal(profile.attrs.d,bowl);assert.notEqual(band.attrs.d,waves);
const dots=band.attrs.d;
assert.match(description.textContent,/Wide, shallow bowl with a band of pebble dots/);
shape.value='vase';shape.events.change();
assert.notEqual(profile.attrs.d,bowl);assert.equal(band.attrs.d,dots);
const vase=profile.attrs.d;
assert.match(description.textContent,/Tall, narrow-necked vase with a band of pebble dots/);
panel.open=false;panel.events.toggle();panel.open=true;panel.events.toggle();
assert.equal(profile.attrs.d,vase);assert.equal(band.attrs.d,dots);
pattern.value='waves';pattern.events.change();
assert.equal(profile.attrs.d,vase);assert.equal(band.attrs.d,waves);
assert.match(description.textContent,/Tall, narrow-necked vase with a band of river waves/);
console.log('PASS: four combinations agree with park choices; text, no-JavaScript fallback and no storage or network verified.');

assert.match(river, /guideBase = '\/reports\/village-craft-guide.html#riverbend-baskets'/);

for(const pickedShape of ['bowl','vase'])for(const pickedPattern of ['waves','dots']){
 const id='riverbend-pottery-'+pickedShape+'-'+pickedPattern;
 assert(section.includes('id="'+id+'"'));
 location.hash='#'+id;panel.open=false;shape.value='bowl';pattern.value='waves';
 await import('../dist/reports/riverbend-pottery.js?'+id);
 assert(panel.open&&!panel.hidden);
 assert.deepEqual(handoffs.slice(-2),[description.textContent,'focused']);
 assert.equal(shape.value,pickedShape);assert.equal(pattern.value,pickedPattern);
 assert.equal(profile.attrs.d,pickedShape==='bowl'?bowl:vase);
 assert.equal(band.attrs.d,pickedPattern==='waves'?waves:dots);
}
location.hash='#riverbend-pottery-vase-unknown';panel.open=false;shape.value='bowl';pattern.value='waves';
await import('../dist/reports/riverbend-pottery.js?invalid-link');
assert(!panel.open);assert.equal(shape.value,'bowl');assert.equal(pattern.value,'waves');
assert.equal(handoffs.length,8,'Only four valid links move the preview and focus');
console.log('PASS: each park design opens, reveals and focuses the matching guide preview; plain or invalid links do not interrupt reading.');
