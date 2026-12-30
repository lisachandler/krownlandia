import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installStonehearth} from '../dist/stonehearth.js';
const nodes=new Map();let dialog,other=false;
function el(){const handlers={};return {dataset:{},children:[],attrs:{},set id(id){nodes.set(id,this);if(id==='stonehearthMenu')dialog=this},append(...v){this.children.push(...v)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){handlers[k]=f},focus(){document.activeElement=this},showModal(){this.open=true},close(){this.open=false;handlers.close?.()},getContext(){return {fillRect(){},fillText(){}}}};}
const trigger=el();globalThis.document={createElement:el,head:el(),body:el(),querySelector:s=>s==='#interact'?trigger:other?{open:true}:dialog?.open?dialog:null};
let allowed=false,pauses=0;const scene=new T.Scene(),camera=new T.PerspectiveCamera(),colliders=[];camera.position.set(-15,1.75,138);
const a=installStonehearth({scene,camera,colliders,pause(){pauses++},canUse:()=>allowed});
const n=id=>nodes.get(id),click=id=>n('stonehearth-'+id).onclick(),status=()=>n('stonehearthStatus').textContent;
assert(!a.open());allowed=true;other=true;assert(!a.open());other=false;assert(a.open());assert.equal(document.activeElement,n('stonehearthClose'));assert(!n('stonehearthPractice').open);click('tile0');assert.match(status(),/Top left: empty/);n('stonehearthPractice').open=true;
const mirror=n('stonehearthMirrorStatus');assert(n('stonehearth-mirror').disabled);
click('mirror');assert(mirror.hidden);
const meshes=a.root.children.length,materials=new Set(a.root.children.map(x=>x.material)).size;
for(let pattern=0;pattern<16;pattern++){for(let i=0;i<4;i++){const surface=pattern&(1<<i)?'Striped':'Smooth';click(surface);click('tile'+i);assert.match(n('stonehearth-tile'+i).textContent,new RegExp(surface));}const top=Boolean(pattern&1)===Boolean(pattern&2),bottom=Boolean(pattern&4)===Boolean(pattern&8);
 const prior=status();click('mirror');assert(!mirror.hidden);assert.equal(status(),prior);
 assert.match(mirror.textContent,top&&bottom?/Both rows match/:top?/top row matches/:bottom?/bottom row matches/:/Both rows differ/);
 click('finish');assert.match(status(),/^Finished/);assert(!n('stonehearth-mirror').disabled);assert.equal(document.activeElement,n('stonehearth-reset'));const done=status();click('tile0');assert.equal(status(),done);click('reset');assert.equal(document.activeElement,n('stonehearth-Smooth'));assert(mirror.hidden);assert(n('stonehearth-mirror').disabled);}
click('tile0');const before=status();n('stonehearthClose').onclick();assert.equal(document.activeElement,trigger);click('tile1');assert.equal(status(),before);assert(a.open());assert.equal(status(),before);n('stonehearthPractice').open=true;allowed=false;click('tile1');assert.equal(status(),before);allowed=true;camera.position.set(0,1.75,0);click('tile1');assert.equal(status(),before);n('stonehearthClose').onclick();assert(!a.open());assert.equal(a.root.children.length,meshes);assert.equal(new Set(a.root.children.map(x=>x.material)).size,materials);assert.equal(colliders.length,3);assert.equal(n('stonehearthStatus').attrs.role,'status');assert(pauses>0);
console.log('PASS 16 stone patterns, closed/collapsed/distant/playing/modal guards, focus return, reopen persistence, fixed scene resources and no storage/rewards dependencies. DOM simulation only.');

const arch=n('stonehearthArch'),archStatus=n('stonehearthArchStatus');
const model=a.root.getObjectByName('Stonehearth tabletop arch');
const parts=Object.fromEntries(['stand','left','right','key'].map(id=>[id,model.getObjectByName('Stonehearth arch '+id)]));
const visible=()=>Object.keys(parts).filter(id=>parts[id].visible).sort();
assert.deepEqual(visible(),[]);
const footprint=new T.Box3().setFromObject(model);
assert(footprint.min.x>=-16.5&&footprint.max.x<=-13.5&&footprint.min.z>=139.4&&footprint.max.z<=140.6);
assert(footprint.min.y>=1.0249&&footprint.max.y<2.12);
const modelResources=model.children.map(p=>p.children.length);
assert.deepEqual(modelResources,[0,2,5,5,1]);
const archStep=id=>n('stonehearthArch-'+id);
const paperLink=()=>n('stonehearthArchPaper').href;
const paperBase='reports/village-craft-guide.html#stonehearth-arch';
const linkFor=prefix=>paperBase+(prefix.length?'-'+prefix.join('-'):'');
const validPrefixes=[['stand']];
const {readFileSync}=await import('node:fs');
const guide=readFileSync(new URL('../dist/reports/village-craft-guide.html',import.meta.url),'utf8');
const paper=guide.match(/<ol id="stonehearthArchSequence">(.+?)<\/ol>/)[1];
const ordered=[...paper.matchAll(/<li>([^<]+)<\/li>/g)].map(([,label])=>label);
const ids=['stand','left','right','key','lift'];
assert.deepEqual(ids.map(id=>archStep(id).textContent),ordered);
assert.equal(n('stonehearthArchPaper').href,'reports/village-craft-guide.html#stonehearth-arch');
assert.equal(n('stonehearthArchPaper').rel,'noopener');
assert.equal(archStatus.attrs.role,'status');
camera.position.set(-15,1.75,138);assert(a.open());assert(!arch.open);
const startMessage=archStatus.textContent;
archStep('stand').onclick();assert.equal(archStatus.textContent,startMessage);
arch.open=true;
archStep('key').onclick();assert.match(archStatus.textContent,/Place both sides before/);
archStep('lift').onclick();assert.match(archStatus.textContent,/Add the keystone before/);
archStep('left').onclick();assert.match(archStatus.textContent,/Set the model stand first/);
for(const sides of [['left','right'],['right','left']]){
 const sequence=['stand',...sides,'key','lift'];
 for(let i=2;i<=5;i++)validPrefixes.push(sequence.slice(0,i));
 archStep('stand').onclick();assert.equal(paperLink(),linkFor(sequence.slice(0,1)));assert.deepEqual(visible(),['stand']);assert.match(archStatus.textContent,/Next: Place the left side or Place the right side/);
 archStep(sides[0]).onclick();assert.equal(paperLink(),linkFor(sequence.slice(0,2)));assert.deepEqual(visible(),[sides[0],'stand'].sort());
 archStep('key').onclick();assert.match(archStatus.textContent,/Place both sides before/);assert.equal(paperLink(),linkFor(sequence.slice(0,2)));
 const held=archStatus.textContent;archStep(sides[0]).onclick();assert.equal(archStatus.textContent,held);
 n('stonehearthClose').onclick();archStep(sides[1]).onclick();assert.equal(archStatus.textContent,held);
 assert(a.open());assert(!arch.open);assert.deepEqual(visible(),[sides[0],'stand'].sort());arch.open=true;
 camera.position.set(0,1.75,0);archStep(sides[1]).onclick();assert.equal(archStatus.textContent,held);
 camera.position.set(-15,1.75,138);allowed=false;archStep(sides[1]).onclick();assert.equal(archStatus.textContent,held);allowed=true;
 archStep(sides[1]).onclick();assert.equal(paperLink(),linkFor(sequence.slice(0,3)));assert.deepEqual(visible(),['left','right','stand']);assert.match(archStatus.textContent,/Next: Add the keystone/);
 archStep('key').onclick();assert.equal(paperLink(),linkFor(sequence.slice(0,4)));assert.deepEqual(visible(),['key','left','right','stand']);assert.match(archStatus.textContent,/Next: Remove the stand/);
 archStep('lift').onclick();assert.equal(paperLink(),linkFor(sequence));assert.deepEqual(visible(),['key','left','right']);assert.match(archStatus.textContent,/^Model arch complete/);
 assert(ids.every(id=>archStep(id).attrs['aria-disabled']==='true'));
 archStep('undo').onclick();assert.equal(paperLink(),linkFor(sequence.slice(0,4)));assert.deepEqual(visible(),['key','left','right','stand']);assert.match(archStatus.textContent,/Last step undone: Remove the stand.*Next: Remove the stand/);
 archStep('undo').onclick();assert.equal(paperLink(),linkFor(sequence.slice(0,3)));assert.deepEqual(visible(),['left','right','stand']);assert.match(archStatus.textContent,/Next: Add the keystone/);
 archStep('undo').onclick();assert.equal(paperLink(),linkFor(sequence.slice(0,2)));assert.equal(archStep(sides[0]).attrs['aria-disabled'],'true');
 assert.equal(archStep(sides[1]).attrs['aria-disabled'],'false');
 assert.equal(archStep('stand').attrs['aria-disabled'],'true');

 archStep('reset').onclick();assert.equal(paperLink(),paperBase);assert.deepEqual(visible(),[]);assert.deepEqual(model.children.map(p=>p.children.length),modelResources);assert.equal(archStatus.textContent,startMessage);assert.equal(document.activeElement,archStep('stand'));
}
assert.equal(status(),before);assert.equal(a.root.children.length,meshes);assert.equal(colliders.length,3);
console.log('PASS: both model arch orders, rejected steps, optional controls, stable scene, and paper sequence parity.');

assert.match(guide,/<details id="guide-arch" hidden>/);
assert.match(guide,/<p id="guide-arch-status" role="status" aria-atomic="true"><\/p>/);
assert.match(guide,/<script type="module" src="stonehearth-arch.js"><\/script>/);
const local = () => {
 const node=el(),handlers={};node.addEventListener=(type,fn)=>{handlers[type]=fn;};
 node.fire=type=>handlers[type]();return node;
};
const disclosure=local(),controls=local(),message=local(),restart=local(),undo=local();
disclosure.hidden=true;disclosure.open=false;
const pageNodes={'guide-arch':disclosure,'guide-arch-controls':controls,'guide-arch-status':message,'guide-arch-reset':restart,'guide-arch-undo':undo,
 stonehearthArchSequence:{children:ordered.map(textContent=>({textContent}))}};
globalThis.document={getElementById:id=>pageNodes[id],createElement:local};
globalThis.window={location:{hash:'#stonehearth-arch'}};
await import('../dist/reports/stonehearth-arch.js');
assert(!disclosure.hidden);assert(!disclosure.open);
const steps=controls.children;
assert.deepEqual(steps.map(step=>step.textContent),ordered);
const choose=i=>steps[i].fire('click');
const empty=message.textContent;
choose(0);assert.equal(message.textContent,empty);
disclosure.open=true;
choose(3);assert.match(message.textContent,/Place both sides before/);
choose(4);assert.match(message.textContent,/Add the keystone before/);
choose(1);assert.match(message.textContent,/Set the model stand first/);
for(const pair of [[1,2],[2,1]]){
 choose(0);choose(pair[0]);choose(3);
 assert.match(message.textContent,/Place both sides before/);
 choose(pair[1]);choose(3);choose(4);
 assert.match(message.textContent,/^Model arch complete/);
 assert(steps.every(step=>step.attrs['aria-disabled']==='true'));
 assert(message.textContent.includes(ordered[pair[0]]+'; '+ordered[pair[1]]));
 undo.fire('click');assert.match(message.textContent,/Last step undone: Remove the stand/);
 undo.fire('click');undo.fire('click');
 assert.equal(steps[pair[0]].attrs['aria-disabled'],'true');
 assert.equal(steps[pair[1]].attrs['aria-disabled'],'false');
 undo.fire('click');
 assert.equal(steps[0].attrs['aria-disabled'],'true');
 undo.fire('click');
 assert.equal(document.activeElement,steps[0]);
 assert.equal(undo.attrs['aria-disabled'],'true');
 choose(0);
 restart.fire('click');assert.equal(message.textContent,empty);
 assert.equal(document.activeElement,steps[0]);
}
choose(0);choose(1);disclosure.open=false;disclosure.fire('toggle');assert.equal(message.textContent,empty);
disclosure.open=true;choose(2);assert.match(message.textContent,/Set the model stand first/);
console.log('PASS: non-3D arch uses the same five moves, rejects premature moves, accepts both orders and clears on close.');

// Every valid ordered prefix links to a real fallback anchor and restores the corresponding buttons.
const cases=[...validPrefixes.map(prefix=>({hash:linkFor(prefix).split('#')[1],prefix})),
 ...['stonehearth-arch','stonehearth-arch-left','stonehearth-arch-stand-key','stonehearth-arch-stand-stand','stonehearth-arch-stand-right-lift','stonehearth-arch-stand-left-right-key-lift-left','stonehearth-arch-stand-unknown','stonehearth-arch-stand-','other'].map(hash=>({hash,prefix:[]}))];
for(const [i,{hash,prefix}] of cases.entries()){
 const panel=local(),controls=local(),status=local(),undo=local(),reset=local(),summary=local();
 let scrolls=0;panel.hidden=true;panel.open=false;panel.scrollIntoView=()=>{scrolls++};panel.querySelector=sel=>sel==='summary'?summary:null;
 const nodes={'guide-arch':panel,'guide-arch-controls':controls,'guide-arch-status':status,'guide-arch-undo':undo,'guide-arch-reset':reset,stonehearthArchSequence:{children:ordered.map(textContent=>({textContent}))}};
 document.getElementById=id=>nodes[id];document.activeElement=null;window.location.hash='#'+hash;
 await import('../dist/reports/stonehearth-arch.js?case='+i);
 assert.equal(panel.hidden,false);assert.equal(panel.open,Boolean(prefix.length));
 assert.equal(scrolls,prefix.length?1:0);assert.equal(document.activeElement,prefix.length?summary:null);
 assert.deepEqual(controls.children.map((step,j)=>step.attrs['aria-disabled']),ids.map(id=>String(prefix.includes(id))));
 if(prefix.length){assert(guide.includes('id="'+hash+'"'));assert.match(status.textContent,/Continued from your workbench model/);assert(status.textContent.includes(prefix.map(id=>ordered[ids.indexOf(id)]).join('; ')));
  undo.fire('click');assert.equal(controls.children[ids.indexOf(prefix.at(-1))].attrs['aria-disabled'],'false');
  panel.open=false;panel.fire('toggle');assert(controls.children.every(step=>step.attrs['aria-disabled']==='false'));
 }else assert.equal(status.textContent,'Next: Set the model stand.');
}
console.log('PASS: all nine valid model-prefix links, exact undo order, fallback anchors, focus, close reset, and malformed links.');


const patternGuide=readFileSync(new URL('../dist/reports/village-craft-guide.html',import.meta.url),'utf8');
assert.match(patternGuide,/<details id="stone-pattern" hidden>/);
assert.match(patternGuide,/id="stone-result" role="status"/);
const patternIds=['pattern','check','clear','result','tile-0','tile-1','tile-2','tile-3'];
const patternNodes=Object.fromEntries(patternIds.map(id=>['stone-'+id,local()]));
document.getElementById=id=>patternNodes[id];
const [patternPanel,patternCheck,patternClear,patternResult,...patternTiles]=patternIds.map(id=>patternNodes['stone-'+id]);
patternPanel.open=false;patternPanel.hidden=true;
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('tile practice must not use storage');}});
await import('../dist/reports/stonehearth-pattern.js');
assert(!patternPanel.hidden&&!patternPanel.open&&patternCheck.disabled);
patternPanel.open=true;
for(let pattern=0;pattern<16;pattern++){
 patternTiles.forEach((tile,i)=>{tile.value=pattern&(1<<i)?'Striped':'Smooth';tile.fire('change');});
 const before=patternTiles.map(tile=>tile.value);
 const top=before[0]===before[1],bottom=before[2]===before[3];
 patternCheck.fire('click');
 assert.match(patternResult.textContent,top?(bottom?/Both rows match/:/top row matches.*bottom row differs/):(bottom?/bottom row matches.*top row differs/:/Both rows differ/));
 assert.deepEqual(patternTiles.map(tile=>tile.value),before);
}
patternTiles[3].value='';patternTiles[3].fire('change');
assert(patternCheck.disabled);patternCheck.fire('click');assert.match(patternResult.textContent,/3 of 4/);
patternClear.fire('click');assert.equal(document.activeElement,patternTiles[0]);assert(patternClear.disabled);
patternTiles[0].value='Smooth';patternTiles[0].fire('change');patternPanel.open=false;patternPanel.fire('toggle');
assert(patternTiles.every(tile=>tile.value===''));
console.log('PASS: no-3D Stonehearth pattern mirrors for all sixteen layouts; partial-state, clear focus, close reset and no storage.');

const repairIds=['stone-repair-controls','stone-repair-form','stone-repair-result','repair-middle','repair-bottom-left','repair-bottom-center','repair-bottom-right'];
assert.match(patternGuide,/<details id="stone-repair-controls" hidden>/);
assert.match(patternGuide,/<select id="repair-middle" required>/);
assert.match(patternGuide,/<button type="reset">Start the repair again/);
const repairNodes=Object.fromEntries(repairIds.map(id=>[id,local()]));
document.getElementById=id=>repairNodes[id];
const [repairPanel,repairForm,repairResult,repairMiddle,...repairBottom]=repairIds.map(id=>repairNodes[id]);
const formEvents={};
repairForm.addEventListener=(type,fn)=>{formEvents[type]=fn;};
repairPanel.open=false;repairPanel.hidden=true;repairResult.textContent='';
await import('../dist/reports/stonehearth-repair.js');
assert(!repairPanel.hidden&&!repairPanel.open);
const submit=()=>{let prevented=false;formEvents.submit({preventDefault(){prevented=true;}});assert(prevented);};
repairMiddle.value='striped';
submit();assert.equal(repairResult.textContent,'');
repairPanel.open=true;repairMiddle.value='';
submit();assert.equal(repairResult.textContent,'');
repairMiddle.value='striped';
repairBottom.forEach((tile,i)=>{tile.value=i===1?'smooth':'striped';});
submit();
assert.equal(repairResult.textContent,'Middle row: both rules pass. Bottom row: the ends match; there are 2 striped tiles.');
repairMiddle.value='smooth';
repairBottom.forEach((tile,i)=>{tile.value=i===0?'striped':'smooth';});
formEvents.change();assert.equal(repairResult.textContent,'');
submit();
assert.equal(repairResult.textContent,'Middle row: the ends match, but there are no striped tiles. Bottom row: the ends differ; there is 1 striped tile.');
repairMiddle.value='striped';
repairBottom.forEach((tile,i)=>{tile.value=i===1?'striped':'smooth';});
submit();
assert.equal(repairResult.textContent,'Middle row: both rules pass. Bottom row: both rules pass.');
formEvents.reset();assert.equal(repairResult.textContent,'');
console.log('PASS: the repair separates the two rules, handles one or both failures, clears stale feedback, and never saves a design.');
