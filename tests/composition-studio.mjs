import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installCompositionStudio} from '../dist/composition-studio.js';
const nodes=new Map();let dialog,other=false,current=null,allowed=false,pauses=0;
function el(){const handlers={};return {children:[],attrs:{},set id(id){nodes.set(id,this);if(id==='studioMenu')dialog=this},append(...v){this.children.push(...v)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){handlers[k]=f},focus(){document.activeElement=this},showModal(){this.open=true},close(){this.open=false;handlers.close?.()},getContext(){return {fillRect(){},fillText(){}}}};}
const trigger=el(),seatedTrigger=el();globalThis.document={createElement:el,head:el(),body:el(),querySelector:s=>s==='#interact'?trigger:other?{open:true}:dialog?.open?dialog:null};globalThis.requestAnimationFrame=f=>f();globalThis.localStorage={setItem(){throw Error('No storage writes permitted')}};
const camera=new T.PerspectiveCamera();camera.position.set(24,1.75,168.5);const scene=new T.Scene(),colliders=[];
const options={scene,camera,colliders,pause(){pauses++},canUse:()=>allowed,getCurrentSeat:()=>current};const a=installCompositionStudio(options),n=id=>nodes.get(id),click=k=>n('studio'+k).onclick();

assert(!a.open());allowed=true;other=true;assert(!a.open());other=false;assert(a.open());const details=n('studioActivity'),desc=n('studioDescription'),empty=desc.textContent,count=a.root.children.length;click('Circle');assert.equal(desc.textContent,empty);details.open=true;
assert.equal(n('studioPractice').href,'reports/arts-sampler.html#composition');assert.equal(n('studioPractice').target,'_blank');assert.equal(n('studioPractice').rel,'noopener');
const board=a.root.getObjectByName('Express Yourself studio board');
const positions=['Left','Center','Right'],shapes=['Circle','Triangle','Square'],colors=['Rose','Gold','Teal'];
const colorHex={Rose:'b74c72',Gold:'a46f11',Teal:'247676'};
const artwork=positions.map(pos=>shapes.map(shape=>board.getObjectByName('Studio display '+pos+' '+shape)));
assert(artwork.flat().every(m=>!m.visible));
assert.equal(colliders.length,2);
for(const [i,slot] of artwork.entries())for(const [j,mesh] of slot.entries()){
 assert.equal(mesh.geometry,artwork[0][j].geometry);
 assert.equal(mesh.position.x,(i-1)*.70);
 mesh.geometry.computeBoundingBox();
 const bounds=mesh.geometry.boundingBox.clone().translate(mesh.position);
 assert(bounds.min.x>=-1.2&&bounds.max.x<=1.2&&bounds.min.y>=-.36&&bounds.max.y<=-.03);
 assert(bounds.min.z>0&&bounds.max.z<.01);
}
const ids=artwork.flat().map(m=>[m.id,m.geometry.id]);
for(const [i,pos] of positions.entries()){
 click(pos);
 for(const [j,shape] of shapes.entries())for(const color of colors){
  click(shape);click(color);
  assert(desc.textContent.includes(pos+': '+color+', '+shape));
  assert.deepEqual(artwork[i].map(m=>m.visible),shapes.map((_,k)=>k===j));
  assert.equal(artwork[i][j].material.color.getHexString(),colorHex[color]);
 }
}
assert.deepEqual(artwork.flat().map(m=>[m.id,m.geometry.id]),ids);
assert.equal(n('studioPractice').href,'reports/arts-sampler.html#composition-draft-222222');click('Finish');assert(desc.textContent.startsWith('Finished.'));click('Rose');assert(!desc.textContent.startsWith('Finished.'));const last=desc.textContent;
dialog.close();assert.equal(document.activeElement,trigger);click('Reset');assert.equal(desc.textContent,last);assert(a.open());assert(!details.open);details.open=true;
allowed=false;click('Reset');allowed=true;camera.position.set(0,1.75,0);click('Reset');current={kind:'composition-studio'};click('Reset');assert.equal(desc.textContent,last);dialog.close();assert(!a.open());current=a.seats[0];assert(a.open(seatedTrigger));details.open=true;click('Reset');assert.equal(desc.textContent,empty);assert(artwork.flat().every(m=>!m.visible));assert(n('studioFinish').disabled);click('Triangle');assert.equal(n('studioPractice').href,'reports/arts-sampler.html#composition-draft-1nnnnn');assert(artwork[0][1].visible);assert.equal(artwork[0][1].material.color.getHexString(),'655f55');dialog.close();assert(artwork[0][1].visible);assert.equal(document.activeElement,seatedTrigger);assert.equal(count,a.root.children.length);
installCompositionStudio({...options,scene:new T.Scene(),colliders:[]});assert.equal(n('studioDescription').textContent,empty);console.log('PASS board display: all shape/color choices, shared geometry, board bounds, partial choices, reset, close/reopen and unchanged collisions.');console.log('PASS studio shapes/colors, text, edit/reset, collapse, reopen, reload, guards, focus and no storage writes.');
