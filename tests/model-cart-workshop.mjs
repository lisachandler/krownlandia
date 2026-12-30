import assert from 'node:assert/strict';
import fs from 'node:fs';
const page=fs.readFileSync('dist/reports/model-cart-workshop.html','utf8');
const shelf=fs.readFileSync('dist/reports/reading-shelf.html','utf8');
const map=new Map();
function node(value=''){return {value,hidden:true,open:false,textContent:'',handlers:{},addEventListener(t,f){this.handlers[t]=f},fire(t){this.handlers[t]()},focus(){document.activeElement=this}}}
for(const [id,v] of Object.entries({'cart-builder':'','cart-delivery':'A','cart-base':'small','cart-wheels':'narrow','cart-check':'','cart-reset':'','cart-result':''})) {assert(page.includes('id="'+id+'"'));map.set(id,node(v))}
const read=(attribute)=>[...page.matchAll(new RegExp('<dd data-'+attribute+'="([^"]+)" data-width="(\\d+)"(?: data-weight="(\\d+)")? data-limit="(\\d+)">','g'))].map(([,k,width,weight,limit])=>({dataset:{[attribute]:k,width,weight,limit}}));
globalThis.document={getElementById:id=>map.get(id),querySelectorAll:q=>read(q==='[data-base]'?'base':'wheel'),activeElement:null};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('no saved results')}});
globalThis.fetch=()=>{throw Error('no network')};
await import('../dist/reports/model-cart-workshop.js');
const [panel,delivery,base,wheels,check,reset,result]=map.values();
assert(!panel.hidden&&!panel.open);
check.fire('click');assert.equal(result.textContent,'');
panel.open=true;
const expected={A:['medium/compact'],B:['small/narrow','small/compact']};
const observed={A:[],B:[]};
for(const d of ['A','B'])for(const b of ['small','medium','large'])for(const w of ['narrow','wide','compact']){
 delivery.value=d;base.value=b;wheels.value=w;check.fire('click');
 assert.match(result.textContent,/Cargo: .* Width: .* Weight: /);
 if(result.textContent.startsWith('All three rules pass.'))observed[d].push(b+'/'+w);
}
assert.deepEqual(observed,expected);
delivery.value='A';base.value='medium';wheels.value='wide';check.fire('click');
assert.match(result.textContent,/Width: 5 of 4 units — too wide/);
wheels.value='narrow';wheels.fire('change');assert.equal(result.textContent,'');
check.fire('click');assert.match(result.textContent,/Weight: 6 of 5 units — too heavy/);
reset.fire('click');assert.equal(document.activeElement,delivery);assert.equal(result.textContent,'');
delivery.value='B';base.value='large';panel.open=false;panel.fire('toggle');assert.deepEqual([delivery.value,base.value,wheels.value,result.textContent],['A','small','narrow','']);
assert.match(page,/Transformer’s Car Shop, credited to @Jauregui9821/);
assert.match(page,/Delivery A has one solution/);assert.match(page,/Delivery B has two solutions/);
assert.match(page,/no answers, creates no keepsakes, and awards no points/);
assert.match(shelf,/data-idea="Transformer’s Car Shop"><a href="model-cart-workshop.html"/);
console.log('PASS: all eighteen model combinations, three independent constraints, paper solutions, optional controls, change/reset, focus, close, catalog credit and no storage or network.');
