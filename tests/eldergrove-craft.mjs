import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.js';
const nodes=new Map();
function el(){return {children:[],attrs:{},set id(id){nodes.set(id,this)},append(...xs){this.children.push(...xs)},setAttribute(k,v){this.attrs[k]=v},showModal(){this.open=true},close(){this.open=false},focus(){document.activeElement=this},getContext(){return {fillRect(){},fillText(){}}}};}
globalThis.document={createElement:el,head:el(),body:el()};
const {installEldergrove}=await import('../dist/eldergrove.js');
let seat=null,records=0;const camera=new T.PerspectiveCamera();camera.position.set(46,1.75,119);
const scene=new T.Scene(),colliders=[];
const grove=installEldergrove({scene,camera,colliders,pause(){},getCurrentSeat:()=>seat,rewards:{state:()=>({done:[],claims:[],saved:true}),recordEldergrove(){records++}}});
const n=id=>nodes.get('eldergrove'+id),click=id=>n('Craft-'+id).onclick();
const model=scene.getObjectByName('Eldergrove practice plaque');
const parts=['oval plaque','square plaque','leaf motif','branch motif'].map(name=>model.getObjectByName('Eldergrove '+name));
const geometryIds=[];model.traverse(o=>{if(o.geometry)geometryIds.push(o.geometry.uuid)});
const modelBounds=new T.Box3().setFromObject(model);
assert(modelBounds.min.x>46.35&&modelBounds.max.x<47.25&&modelBounds.min.y>=.99-1e-5&&modelBounds.max.y<1.65&&modelBounds.min.z>116.45&&modelBounds.max.z<117.55);
assert(!model.visible);
const initialColliders=JSON.stringify(colliders);
function checkPlaque(shape,motif){
 assert.equal(model.visible,Boolean(shape));
 assert.deepEqual(parts.map(o=>o.visible),[shape==='oval',shape==='square',motif==='leaf',motif==='branches']);
 const ids=[];model.traverse(o=>{if(o.geometry)ids.push(o.geometry.uuid)});assert.deepEqual(ids,geometryIds);
 assert.equal(JSON.stringify(colliders),initialColliders);
}
assert(grove.open());assert.equal(n('Craft').open,false);assert.equal(n('Craft').hidden,false);click('oval');assert.match(n('CraftStatus').textContent,/Step 1/);n('Craft').open=true;click('leaf');click('finish');assert.match(n('CraftStatus').textContent,/Step 1/);
for(const shape of ['oval','square'])for(const motif of ['leaf','branches']){click(shape);checkPlaque(shape,null);assert.equal(n('Craft-'+shape).attrs['aria-pressed'],'true');click(motif);checkPlaque(shape,motif);assert.equal(document.activeElement,n('Craft-finish'));click('finish');checkPlaque(shape,motif);assert.match(n('CraftStatus').textContent,new RegExp('Finished: '+shape+' plaque with '+motif));const text=n('CraftStatus').textContent;click('oval');click('leaf');click('finish');assert.equal(n('CraftStatus').textContent,text);click('reset');checkPlaque(null,null);assert.equal(document.activeElement,n('Craft-oval'));assert(n('CraftPreview').hidden);}
click('square');n('Close').onclick();click('branches');assert.match(n('CraftStatus').textContent,/Step 2/);grove.open();assert.equal(n('Craft').open,false);n('Craft').open=true;camera.position.set(0,1.75,0);click('branches');assert.match(n('CraftStatus').textContent,/Step 2/);seat=grove.seats[2];click('branches');click('finish');assert.match(n('CraftStatus').textContent,/Finished/);assert.equal(records,0);assert.equal(grove.collection().length,0);
n('Close').onclick();seat=grove.seats[0];grove.open();assert(n('Craft').hidden);n('Craft').open=true;click('reset');assert.match(n('CraftStatus').textContent,/Finished/);assert.equal(n('CraftStatus').attrs.role,'status');
console.log('PASS four woodcraft designs, progression and repeat guards, focus, closed/collapsed/distant/wrong-topic guards, craft-bench access and unchanged discoveries/keepsakes. DOM simulation only.');
const plan=n('BenchPlan');
assert.equal(plan.href,'/reports/village-craft-guide.html#eldergrove-bench-plan');
assert.equal(plan.target,'_blank');assert.equal(plan.rel,'noopener');
const layout=n('BenchLayout'),result=n('LayoutReport');
assert(layout.children.some(row=>row.children.includes(plan)));
assert(!layout.open);n('LayoutMiddle').onclick();assert.match(result.textContent,/Choose where/);
layout.open=true;n('LayoutMiddle').onclick();assert.match(result.textContent,/Choose where/,'wrong topic cannot operate a hidden craft');
n('Close').onclick();seat=grove.seats[2];assert(grove.open());
assert(!layout.open);n('Craft').open=true;layout.open=true;
for(const [position,feedback] of [['Near',/Middle and Far.*touch/],['Middle',/Near and Far.*separates/],['Far',/Near and Middle.*touch/]]){
 n('Layout'+position).onclick();assert.match(result.textContent,feedback);
 for(const name of ['Near','Middle','Far'])assert.equal(n('Layout'+name).attrs['aria-pressed'],String(name===position));
}
n('Close').onclick();n('LayoutMiddle').onclick();assert.match(result.textContent,/Near and Middle.*touch/);
seat=null;camera.position.set(46,1.75,119);assert(grove.open());
assert(!layout.open);assert.match(result.textContent,/Choose where/);
n('Craft').open=true;layout.open=true;n('LayoutMiddle').onclick();assert.match(result.textContent,/separates/);
assert.equal(records,0);assert.equal(grove.collection().length,0);
console.log('PASS: all three imagined bench layouts, both access points, guard and reset, unchanged discovery and keepsakes.');

const clearing=scene.getObjectByName('Eldergrove · Great Elder Tree clearing');
const fixtures=[
 ['Clearing lamp posts',[.09,2.2,.09],[[26,1.1,118],[42,1.1,121],[33,1.1,123]],true],
 ['Clearing sign posts',[.12,2.6,.12],[[31,1.3,125],[39,1.3,125]],true],
 ['Woodcraft shelter posts',[.14,3.4,.14],[[44,1.7,115.5],[44,1.7,120.5],[48,1.7,115.5],[48,1.7,120.5]],true],
 ['Woodcraft table legs',[.12,.8,.7],[[45,.4,117],[47,.4,117]],false],
 ['Eldergrove bench seats',[3,.2,.85],[[30,.6,111],[40,.6,111],[46,.6,123]],true],
 ['Eldergrove bench backs',[3,.85,.13],[[30,1.05,111.4],[40,1.05,111.4],[46,1.05,123.4]],false]
];
const fixtureNames=new Set(fixtures.map(([name])=>name));
const batches=clearing.children.filter(mesh=>mesh.isInstancedMesh&&!fixtureNames.has(mesh.name));
assert.deepEqual(batches.map(mesh=>mesh.count),[4,3,7,7,3,12,6,6]);
assert(batches.every(mesh=>mesh.castShadow&&mesh.receiveShadow&&mesh.boundingSphere));
assert.equal(clearing.children.filter(mesh=>mesh.geometry?.type==='TubeGeometry').length,7);
assert.deepEqual(colliders.filter(c=>c.r),[{x:35,z:116,r:2.5},...[[23,129],[31,130],[43,130],[49,126],[49,112],[45,105],[28,106]].map(([x,z])=>({x,z,r:.45}))]);
const transform=new T.Matrix4(),position=new T.Vector3(),orientation=new T.Quaternion(),scale=new T.Vector3();
for(const [batch,idx,x,y,z,h] of [
 [0,0,35,11.5,120,.75],[1,0,35+Math.sin(2*Math.PI/7)*4,11.5,116+Math.cos(2*Math.PI/7)*4,.75],
 [2,0,23,3,129,1],[3,6,28,7,106,1],[4,2,33,2.3,123,1],
 [5,0,24.4,.95,124.7,1],[6,0,24.4,1.2,124.7,1],[7,5,28.6,1.2,125.3,1]
]){
 batches[batch].getMatrixAt(idx,transform);transform.decompose(position,orientation,scale);
 assert(position.distanceTo(new T.Vector3(x,y,z))<1e-5);
 assert(scale.distanceTo(new T.Vector3(1,h,1))<1e-5);
}
console.log('PASS: eight scenery batches preserve 48 pieces, representative transforms, shadows, unique branches and tree clearances.');
for(const [name,[w,h,d],positions,solid] of fixtures){
 const mesh=clearing.getObjectByName(name);
 assert(mesh?.isInstancedMesh&&mesh.castShadow&&mesh.receiveShadow&&mesh.boundingSphere);
 assert.equal(mesh.count,positions.length);
 const {width,height,depth}=mesh.geometry.parameters;
 assert.deepEqual([width,height,depth],[w,h,d]);
 assert.equal(mesh.material.color.getHexString(),'755039');
 positions.forEach(([x,y,z],i)=>{
  mesh.getMatrixAt(i,transform);transform.decompose(position,orientation,scale);
  assert(position.distanceTo(new T.Vector3(x,y,z))<1e-5);
  assert(scale.distanceTo(new T.Vector3(1,1,1))<1e-5&&orientation.angleTo(new T.Quaternion())<1e-5);
  const matching=colliders.filter(c=>c.x===x&&c.z===z&&c.w===w/2+.3&&c.d===d/2+.3);
  assert.equal(matching.length,solid?1:0);
 });
 assert(!clearing.children.some(o=>!o.isInstancedMesh&&o.geometry?.parameters?.width===w&&o.geometry.parameters.height===h&&o.geometry.parameters.depth===d));
}
assert.deepEqual(grove.seats.map(({approach})=>approach),[{x:30,z:109.7},{x:40,z:109.7},{x:46,z:121.7}]);
console.log('PASS: six wooden fixture batches preserve all 17 transforms, material, shadows, collision boundaries and bench approaches.');



const plaqueLink=n('PlaqueGuide');
n('Craft').open=true;n('Craft-reset').onclick();
assert(n('Craft').children.some(row=>row.children.includes(plaqueLink)));
assert.equal(plaqueLink.href,'/reports/village-craft-guide.html#eldergrove');
assert.equal(plaqueLink.target,'_blank');assert.equal(plaqueLink.rel,'noopener');
const plaqueBase='/reports/village-craft-guide.html#eldergrove';
for(const outline of ['oval','square'])for(const motif of ['leaf','branches']){
 n('Craft-'+outline).onclick();
 n('Craft-'+motif).onclick();
 assert.equal(plaqueLink.href,plaqueBase);
 n('Craft-finish').onclick();
 assert.equal(plaqueLink.href,plaqueBase+'-plaque-'+outline+'-'+motif);
 assert.match(plaqueLink.textContent,/Open this plaque/);
 n('Craft-reset').onclick();
 assert.equal(plaqueLink.href,plaqueBase);
}
assert.equal(records,0);assert.equal(grove.collection().length,0);
const guide=readFileSync(new URL('../dist/reports/village-craft-guide.html',import.meta.url),'utf8');
const plaque=guide.split('<section id="eldergrove">')[1].split('</section>')[0];
assert.match(plaque,/Try it on paper:[\s\S]+<details id="plaque-practice" hidden>/);
assert.match(plaque,/<svg[^>]+aria-hidden="true" focusable="false"/);
assert.match(plaque,/id="plaque-description" role="status"/);
assert.match(guide,/src="eldergrove-plaque.js"/);
const ids=['practice','shape','motif','outline','mark','description'];
const ui=Object.fromEntries(ids.map(id=>['plaque-'+id,{...el(),hidden:true,events:{},addEventListener(type,fn){this.events[type]=fn;}}]));
document.getElementById=id=>ui[id];
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('plaque used storage');}});
const [previewPanel,shape,motif,outline,mark,description]=ids.map(id=>ui['plaque-'+id]);
shape.value='oval';motif.value='leaf';
globalThis.location={hash:'#eldergrove'};
let scrolled=0;
previewPanel.scrollIntoView=()=>{assert(!previewPanel.hidden&&previewPanel.open);scrolled++;};
await import('../dist/reports/eldergrove-plaque.js');
assert(!previewPanel.hidden&&!previewPanel.open);
const ovalLeaf=[outline.attrs.d,mark.attrs.d];
assert.match(description.textContent,/Oval.*single leaf/);
motif.value='branches';motif.events.change();
const branch=mark.attrs.d;
assert.notEqual(branch,ovalLeaf[1]);
assert.equal(outline.attrs.d,ovalLeaf[0]);assert.match(description.textContent,/Oval.*forked branch/);
shape.value='square';shape.events.change();
const square=outline.attrs.d;
assert.notEqual(square,ovalLeaf[0]);assert.equal(mark.attrs.d,branch);assert.match(description.textContent,/Square.*forked branch/);
motif.value='leaf';motif.events.change();
assert.equal(outline.attrs.d,square);assert.equal(mark.attrs.d,ovalLeaf[1]);assert.match(description.textContent,/Square.*single leaf/);
previewPanel.open=true;previewPanel.events.toggle();assert.match(description.textContent,/Square.*single leaf/);
assert.equal(scrolled,0);
for(const outline of ['oval','square'])for(const forest of ['leaf','branches']){
 globalThis.location.hash='#eldergrove-plaque-'+outline+'-'+forest;
 previewPanel.open=false;previewPanel.hidden=true;
 await import('../dist/reports/eldergrove-plaque.js?design='+outline+forest);
 assert.equal(shape.value,outline);assert.equal(motif.value,forest);
 assert(previewPanel.open&&!previewPanel.hidden);
 assert.match(description.textContent,new RegExp(outline+'.*'+(forest==='leaf'?'single leaf':'forked branch'),'i'));
}
assert.equal(scrolled,4);
globalThis.location.hash='#eldergrove-plaque-square-invalid';
previewPanel.open=false;
shape.value='oval';motif.value='leaf';
await import('../dist/reports/eldergrove-plaque.js?design=invalid');
assert(!previewPanel.open);assert.equal(shape.value,'oval');assert.equal(motif.value,'leaf');assert.equal(scrolled,4);
console.log('PASS: all four finished designs carry into the sketch, reset and invalid links use the ordinary panel, and there are no reward or storage writes.');

const forestPage=readFileSync(new URL('../dist/reports/eldergrove-discovery-walk.html',import.meta.url),'utf8');
n('Close').onclick();seat=null;
for(const point of grove.points){
 camera.position.set(point.x,1.75,point.z);
 assert(grove.open());assert(!n('TextReading').open);
 const link=n('TextLink');
 assert.equal(link.href,'/reports/eldergrove-discovery-walk.html#discovery-'+point.id);
 assert.match(link.textContent,new RegExp(point.name));
 assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener');assert.equal(link.onclick,undefined);
 assert(forestPage.includes('id="discovery-'+point.id+'"'));
 n('TextReading').open=true;
 n('Close').onclick();
}
assert.equal(records,0);
console.log('PASS: each discovery opens its own reading in a separate tab without recording progress.');
