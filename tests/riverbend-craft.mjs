import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.js';
const nodes=new Map();
function element(tag){return {tag,children:[],attrs:{},set id(id){nodes.set(id,this)},append(...xs){this.children.push(...xs)},setAttribute(k,v){this.attrs[k]=v},replaceChildren(...xs){this.children=xs},showModal(){this.open=true},close(){this.open=false},focus(){document.activeElement=this},getContext(){return {fillRect(){},fillText(){},measureText(){return {width:100}}}}};}
globalThis.document={createElement:element,head:element('head'),body:element('body')};
const {installRiverbend}=await import('../dist/riverbend.js');
const camera=new T.PerspectiveCamera();camera.position.set(-41,1.75,133.5);
let discoveries=0,seat=null;
const scene=new T.Scene(),colliders=[];
const river=installRiverbend({scene,camera,colliders,pause(){},rewards:{state:()=>({claims:[],done:[],saved:true}),completeRiverbend(){discoveries++}},getCurrentSeat:()=>seat});
const root=scene.getObjectByName('Riverbend riverside preview');
const model=root.getObjectByName('Riverbend practice pottery'),sample=root.getObjectByName('Riverbend pottery display sample');
assert(model&&!model.visible&&sample.visible);
assert.deepEqual(model.position.toArray(),[-40.2,1.9,131.7]);
const potteryMeshes=[];model.traverse(o=>{if(o.isMesh)potteryMeshes.push(o);});
const geometryIds=potteryMeshes.map(o=>o.geometry.id);
model.updateWorldMatrix(true,true);
for(const shape of ['bowl','vase']){
 const group=model.getObjectByName('Riverbend practice '+shape);
 const bounds=new T.Box3().setFromObject(group);
 assert(bounds.min.y>=1.899&&bounds.max.y<=2.52);
 assert(bounds.min.x>=-40.55&&bounds.max.x<=-39.85);
 assert(bounds.min.z>=131.35&&bounds.max.z<=132.05);
}
assert(colliders.some(c=>c.x===-41&&c.z===131.7&&c.w===1.75&&c.d===.75));
function expectPottery(shape='',pattern=''){
 assert.equal(model.visible,Boolean(shape));assert.equal(sample.visible,!shape);
 for(const id of ['bowl','vase']){
  assert.equal(model.getObjectByName('Riverbend practice '+id).visible,id===shape);
  for(const mark of ['waves','dots'])assert.equal(model.getObjectByName('Riverbend '+id+' '+mark).visible,id===shape&&mark===pattern);
 }
 const current=[];model.traverse(o=>{if(o.isMesh)current.push(o.geometry.id);});
 assert.deepEqual(current,geometryIds,'no geometry allocated during practice');
}
expectPottery();
const posts=root.getObjectByName('Riverbend rail posts');
const stations=[...Array.from({length:20},(_,i)=>132+2*i),174];
assert(posts.isInstancedMesh&&posts.castShadow&&posts.receiveShadow);
assert.equal(posts.count,21);
assert.equal(posts.material.color.getHex(),0x866344);
const {width,height,depth}=posts.geometry.parameters;
assert.deepEqual([width,height,depth],[.12,1.1,.12]);
const pose=new T.Matrix4();
for(const [i,z] of stations.entries()){
 posts.getMatrixAt(i,pose);
 assert.deepEqual(pose.elements,[1,0,0,0,0,1,0,0,0,0,1,0,Math.fround(-45.6),Math.fround(.55),z,1]);
 assert(posts.boundingSphere.containsPoint(new T.Vector3(-45.6,.55,z)));
}
assert.deepEqual(colliders.filter(x=>x.x===-45.6),[
 ...stations.map(z=>({x:-45.6,z,w:.31,d:.31})),
 {x:-45.6,z:151,w:.31,d:19.25},
]);
assert.equal(root.children.filter(x=>x.name.startsWith('Riverbend lantern boat ')).length,3);
console.log('PASS: all 21 rail posts, shared geometry and shadows, bridge gap and unchanged rail collisions.');
const $=id=>nodes.get('riverbend'+id),click=id=>$('Craft-'+id).onclick();
assert(river.open());assert.equal($('Craft').open,false);
const potteryLink=$('PotteryGuide'),potteryBase='/reports/village-craft-guide.html#riverbend-pottery';
assert.equal(potteryLink.href,potteryBase);assert.equal(potteryLink.target,'_blank');assert.equal(potteryLink.rel,'noopener');
const study=$('WaterStudy'),studyLink=$('WaterStudyLink');
assert(study.children.includes(studyLink)&&!study.open);
const observation=$('ObservationLink'),prompt=$('ObservationPrompt');
assert(study.children.includes(prompt)&&study.children.some(row=>row.children.includes(observation)));
assert.match(prompt.textContent,/@kyriakos, historical inventory page 13/);
assert.equal(observation.href,'/reports/aqua-discovery-observation.html');
assert.equal(observation.target,'_blank');assert.equal(observation.rel,'noopener');assert.equal(observation.onclick,undefined);
assert.equal(studyLink.href,'/reports/living-water-study.html');
assert.equal(studyLink.target,'_blank');assert.equal(studyLink.rel,'noopener');
const studyPage=readFileSync(new URL('../dist'+studyLink.href,import.meta.url),'utf8');
assert.match(studyPage,/@Cooprativeos[^<]*page 15/);
for (const id of ['bank','reflection','surface','mirror-practice']) assert(studyPage.includes('<h2 id="'+id+'">'));
assert.doesNotMatch(studyPage,/<(?:script|form|iframe)\b/);
study.open=true;$('Close').onclick();assert(river.open());assert(!study.open);
assert.equal(discoveries,0);click('bowl');assert.match($('CraftStatus').textContent,/Step 1/);
$('Craft').open=true;click('waves');click('finish');assert.match($('CraftStatus').textContent,/Step 1/);
for(const shape of ['bowl','vase'])for(const pattern of ['waves','dots']){
 click(shape);expectPottery(shape);assert.equal($('Craft-'+shape).attrs['aria-pressed'],'true');assert.match($('CraftStatus').textContent,/Step 2/);
 click(pattern);expectPottery(shape,pattern);assert.equal(potteryLink.href,potteryBase+'-'+shape+'-'+pattern);assert.equal($('Craft-finish').disabled,false);assert($('Vessel').className.includes(pattern));click('finish');expectPottery(shape,pattern);assert.match($('CraftStatus').textContent,new RegExp('Finished: your '+shape));
 const finished=$('CraftStatus').textContent;click('bowl');click('dots');click('finish');assert.equal($('CraftStatus').textContent,finished);
 assert.equal(document.activeElement,$('Craft-revise'));
 $('Craft').open=false;click('revise');assert.equal($('CraftStatus').textContent,finished);
 $('Craft').open=true;click('revise');
 assert.equal(document.activeElement,$('Craft-'+shape));
 assert.equal($('Craft-'+pattern).attrs['aria-pressed'],'true');
 click(shape==='bowl'?'vase':'bowl');
 assert.equal($('Craft-'+pattern).attrs['aria-pressed'],'true');
 click('finish');assert.match($('CraftStatus').textContent,/Finished/);

 click('reset');expectPottery();assert.equal(potteryLink.href,potteryBase);assert.equal(document.activeElement,$('Craft-bowl'));assert($('Vessel').hidden);
}
click('vase');expectPottery('vase');$('Close').onclick();expectPottery('vase');click('waves');assert.match($('CraftStatus').textContent,/Step 2/);
river.open();assert.equal($('Craft').open,false);$('Craft').open=true;camera.position.set(0,1.75,0);click('waves');assert.match($('CraftStatus').textContent,/Step 2/);
seat=river.seats[0];click('waves');click('finish');expectPottery('vase','waves');assert.match($('CraftStatus').textContent,/Finished: your vase with river waves/);
assert.equal(discoveries,0,'practice does not alter discovery eligibility');
assert.equal($('CraftStatus').attrs.role,'status');assert.equal($('Vessel').attrs['aria-hidden'],'true');
console.log('PASS: tabletop display stays within its original footprint; all four designs, finish, reset and closed-panel preview reuse existing geometry.');
console.log('PASS: four pottery designs, step guards, finish/restart, focus target, collapsed reopen, closed/distant guards, seated use and unchanged discovery eligibility. DOM simulation only.');

// Basket practice is independent of pottery/rewards.
let writes=0;globalThis.localStorage={getItem(){return null},setItem(){writes++}};
const basket=id=>$('Basket'+id),bclick=id=>basket(id).onclick();
const basketLink=basket('Guide'), basketBase='/reports/village-craft-guide.html#riverbend-baskets';
assert.equal(basketLink.href,basketBase);assert.equal(basketLink.target,'_blank');assert.equal(basketLink.rel,'noopener');
assert.equal(basket('').open,false);bclick('light');assert.match(basket('Status').textContent,/Bands 0/);
basket('').open=true;bclick('arched');bclick('Finish');assert.match(basket('Status').textContent,/Bands 0/);
const basketModel=root.getObjectByName('Riverbend practice basket'),basketSample=root.getObjectByName('Riverbend basket display sample');
assert(!basketModel.visible&&basketSample.visible);
const basketParts=Array.from({length:4},(_,i)=>basketModel.getObjectByName('Riverbend basket band '+(i+1)));
const basketGeometry=basketModel.children.map(o=>o.geometry.id);
const basketBounds=new T.Box3().setFromObject(basketModel);
assert(basketBounds.min.x>=-41.36&&basketBounds.max.x<=-40.64&&basketBounds.min.y>=1.899&&basketBounds.max.y<=2.56&&basketBounds.min.z>=131.35&&basketBounds.max.z<=132.05);
for(let n=0;n<16;n++)for(const handle of ['arched','low']){
 const bands=Array.from({length:4},(_,i)=>n&(1<<i)?'dark':'light');
 bands.forEach((color,i)=>{bclick(color);assert(basketModel.visible&&!basketSample.visible);assert.equal(basketParts.filter(o=>o.visible).length,i+1);assert.equal(basketParts[i].material.color.getHexString(),color==='light'?'d8b77a':'805032');assert.equal(basketLink.href,basketBase+'-'+bands.slice(0,i+1).map(c=>c[0]).join('').padEnd(4,'n')+'-none');});assert.equal(document.activeElement,basket('arched'));
 bclick('dark');assert.equal(basket('Preview').children.length,4,'fifth band ignored');
 bclick(handle);for(const id of ['arched','low'])assert.equal(basketModel.getObjectByName('Riverbend basket '+id+' handle').visible,id===handle);assert.equal(document.activeElement,basket('Finish'));
 assert.equal(basket(handle).attrs['aria-pressed'],'true');bclick('Finish');
 assert.equal(basketLink.href,basketBase+'-'+bands.map(color=>color[0]).join('')+'-'+handle);
 assert.equal(document.activeElement,basket('Reset'));assert.match(basket('Status').textContent,new RegExp('Finished basket with a '+handle));
 assert(basket('Status').textContent.includes(bands.join(', ')));const result=basket('Status').textContent;
 for(const id of ['light','Undo','arched','Finish'])bclick(id);assert.equal(basket('Status').textContent,result);
 assert(!basket('Revise').hidden);
 bclick('Edit1');assert.equal(basket('Status').textContent,result);
 bclick('Revise');assert.equal(basketLink.href,basketBase+'-'+bands.map(color=>color[0]).join('')+'-'+handle);assert.equal(document.activeElement,basket('Edit0'));
 assert(basket('Edits').open);assert(!basket('Finish').disabled);
 assert.equal(basket(handle).attrs['aria-pressed'],'true');
 const revised=[...bands];revised[1]=revised[1]==='light'?'dark':'light';
 bclick('Edit1');assert.equal(basketParts[1].material.color.getHexString(),revised[1]==='light'?'d8b77a':'805032');assert(basket('Status').textContent.includes(revised.join(', ')));
 assert(basket('Status').textContent.includes(handle+' handle'));
 bclick('Finish');assert.match(basket('Status').textContent,/Finished basket/);
 assert.equal(basketLink.href,basketBase+'-'+revised.map(color=>color[0]).join('')+'-'+handle);
 bclick('Reset');assert.equal(basketLink.href,basketBase);assert.equal(document.activeElement,basket('light'));assert(basket('Preview').hidden);assert(!basketModel.visible&&basketSample.visible);assert.deepEqual(basketModel.children.map(o=>o.geometry.id),basketGeometry);
}
for(let i=0;i<4;i++)bclick('light');bclick('low');bclick('Undo');assert.equal(basket('Finish').disabled,true);assert.equal(basket('low').attrs['aria-pressed'],'false');assert.equal(document.activeElement,basket('light'));
bclick('dark');assert.match(basket('Status').textContent,/Choose a handle/);bclick('arched');bclick('Finish');
const done=basket('Status').textContent;basket('').open=false;bclick('Reset');assert.equal(basket('Status').textContent,done);
$('Close').onclick();basket('').open=true;bclick('Reset');assert.equal(basket('Status').textContent,done);
assert(river.open());assert.equal(basket('').open,false);assert.equal(basket('Status').textContent,done);
basket('').open=true;seat=null;bclick('Reset');assert.equal(basket('Status').textContent,done,'distant guard');
seat=river.seats[0];bclick('Reset');assert.match(basket('Status').textContent,/Bands 0/,'bench access');
assert.equal(discoveries,0);assert.equal(writes,0);assert.equal(basket('Status').attrs.role,'status');assert.equal(basket('Preview').attrs['aria-hidden'],'true');
assert.match($('CraftStatus').textContent,/Finished: your vase/,'pottery independent');
const cast=id=>$('Cast'+id);
const festivalBefore=river.state();
cast('Near').onclick();assert.equal(cast('Reel').disabled,true);
cast('').open=true;seat=null;cast('Far').onclick();assert.equal(cast('Reel').disabled,true);
seat=river.seats[0];
for(const [id,pattern] of [['Near',/ring by the bank/],['Far',/curved wake/]]){
 cast(id).onclick();assert.equal(document.activeElement,cast('Reel'));assert(cast('Near').disabled&&cast('Far').disabled);
 cast(id==='Far'?'Near':'Far').onclick();cast('Reel').onclick();assert.match(cast('Status').textContent,pattern);assert.equal(document.activeElement,cast(id));assert(cast('Reel').disabled);
}
cast('Far').onclick();$('Close').onclick();cast('Reel').onclick();assert.match(cast('Status').textContent,/drifts/);
assert(river.open());assert.equal(cast('').open,false);assert(cast('Reel').disabled);
seat=null;camera.position.set(-41,1.75,133.5);cast('').open=true;cast('Near').onclick();assert.match(cast('Status').textContent,/rests beside/);
cast('').open=false;cast('').ontoggle();assert(cast('Reel').disabled);
assert.deepEqual(river.state(),festivalBefore);assert.equal(discoveries,0);assert.equal(writes,0);
console.log('PASS: both casts, board and bench, guarded actions, focus, reset, and unchanged boat/reward/storage state.');
installRiverbend({scene:new T.Scene(),camera,colliders:[],pause(){},rewards:{state:()=>({claims:[],done:[],saved:true})},getCurrentSeat:()=>null});
assert.equal(basket('').open,false);assert.match(basket('Status').textContent,/Bands 0/,'new page starts empty');
console.log('PASS: all 32 basket patterns/handles, undo invalidation, stage focus, collapsed/closed/distant guards, reopen/reload, seated access, independent pottery and zero storage/reward writes. DOM simulation only.');

const waterStudy=readFileSync(new URL('../dist/reports/living-water-study.html',import.meta.url),'utf8');
assert.match(waterStudy,/@Cooprativeos in the historical inventory \(page 15\)/);
const compare=waterStudy.match(/<details id="water-compare"><summary>Compare two drawings of the same branch<\/summary>([\s\S]*?)<\/details>/)?.[1];
assert(compare);
const drawings=[...compare.matchAll(/<figure>\s*<svg[^>]*aria-hidden="true" focusable="false">([\s\S]+?)<\/svg>\s*<figcaption>([\s\S]+?)<\/figcaption>/g)];
assert.equal(drawings.length,2);
const path=(drawing,part)=>drawing[1].match(new RegExp('<path class="'+part+'" d="([^"]+)"'))[1];
assert.equal(path(drawings[0],'waterline'),path(drawings[1],'waterline'));
assert.equal(path(drawings[0],'branch'),path(drawings[1],'branch'));
assert.notEqual(path(drawings[0],'branch reflection'),path(drawings[1],'branch reflection'));
assert.match(drawings[0][2],/Still patch.*upside down/);assert.match(drawings[1][2],/Rippling patch.*short, offset pieces/);
assert.doesNotMatch(waterStudy,/<(?:script|form|canvas|iframe)\b/);
console.log('PASS: optional reflection comparison has matching branches, distinct reflections and text alternatives.');
