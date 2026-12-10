import assert from 'node:assert/strict';
import {installInterface} from '../dist/interface.js';

const nodes=new Map();
function element(tag='div'){
 const attrs={},events={};
 return {tag,attrs,events,children:[],textContent:'',set id(v){nodes.set('#'+v,this);},
  classList:{add(){},toggle(){}},setAttribute(k,v){attrs[k]=v;},append(...items){this.children.push(...items);},
  replaceChildren(...items){this.children=items;},addEventListener(k,f){events[k]=f;},
  closest(tag){return tag===this.tag?this:null;},focus(){document.activeElement=this;}};
}
for(const id of ['nav','#night','#quest','#mapButton'])nodes.set(id,element(id==='#mapButton'?'button':'div'));
globalThis.document={head:element(),body:element(),createElement:element,querySelector:s=>nodes.get(s)};
let message='Krown Bridge · 18 m · to your right',reads=0;
const menu=installInterface({readDirections:()=>{reads++;return message;}});
menu.organize();
const nav=nodes.get('nav'), read=nodes.get('#readDirections'), readout=nodes.get('#directionReadout'), toggle=nodes.get('#parkMenuToggle');
assert(nav.children[0].children[1].children.includes(read));
assert(nav.children[0].children.includes(readout));
assert.equal(readout.attrs.role,'status');
function click(button){button.onclick?.();nav.events.click({target:button});}
click(read);assert.equal(reads,0);
toggle.onclick();read.focus();click(read);
assert(menu.isOpen);assert.equal(document.activeElement,read);
assert.equal(readout.textContent,'Krown Bridge · 18 m · to your right');
message='Arrived · Krown Bridge';assert.equal(reads,1);
click(read);assert.equal(readout.textContent,message);
let prevented=false;nav.events.keydown({key:'Escape',preventDefault(){prevented=true;}});
assert(prevented&&!menu.isOpen);assert.equal(document.activeElement,toggle);
assert.equal(readout.textContent,'');
toggle.onclick();message='';click(read);
assert.equal(readout.textContent,'Choose a destination in the Park map.');
click(nodes.get('#mapButton'));assert(!menu.isOpen);assert.equal(readout.textContent,'');
console.log('PASS: directions read on demand, latest status, retained button focus, dismissal and no stale readout.');
