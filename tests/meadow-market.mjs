import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createMeadowMarket} from '../dist/villages.js';
let nodes,focus;globalThis.document={createElement(){return {children:[],set id(v){nodes.set(v,this)},setAttribute(){},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},focus(){focus=this}}}};
for(const pattern of [['apples','carrots','greens'],['apples','apples','apples'],['greens','carrots','greens']]){
 nodes=new Map();let active=true,visits=0;const p=createMeadowMarket(()=>active,()=>visits++),b=id=>nodes.get(id),click=id=>b(id).onclick();
 const link=b('marketPaper');
 assert(p.children.some(n=>n.children.includes(link)),'the guide link stays inside the market disclosure');
 assert(!p.open);assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener');
 const [path,id]=link.href.split('#'),guide=readFileSync(new URL('../dist'+path,import.meta.url),'utf8');
 assert(guide.includes('href="#'+id+'"'));
 const section=guide.split('<section id="'+id+'">')[1].split('</section>')[0];
 assert.match(section,/produce markets \(page 2\)/);
 assert.match(section,/first, second, and third/);
 for(const item of ['apples','carrots','greens']){
  const name=b('market-'+item).textContent.replace(/^Add /,'');
  assert(section.toLowerCase().includes('<b>'+name+'</b>'));
 }
 click('market-apples');assert.equal(b('marketUndo').disabled,true);p.open=true;click('marketVisit');assert.equal(visits,0);
 for(const item of pattern)click('market-'+item);assert.equal(focus,b('marketFinish'));assert.equal(b('market-apples').disabled,true);click('market-apples');assert.equal(b('marketBaskets').children.length,3);
 click('marketUndo');assert.equal(b('marketFinish').disabled,true);click('market-'+pattern[2]);click('marketFinish');assert.equal(focus,b('marketVisit'));assert.match(b('marketStatus').textContent,/Table ready/);assert.equal(b('marketUndo').disabled,true);
 active=false;click('marketVisit');assert.equal(visits,0);active=true;p.open=false;click('marketVisit');assert.equal(visits,0);p.open=true;click('marketVisit');assert.equal(visits,1);
 click('marketReset');assert.equal(focus,b('market-apples'));assert.equal(b('marketVisit').disabled,true);click('market-carrots');click('marketUndo');assert.equal(focus,b('market-apples'));
}
console.log('PASS market combinations, repeat choices, undo, finish, reset, focus and inactive/collapsed guards');
// Exercise the actual village directory and navigation wiring without a renderer.
const {installVillages}=await import('../dist/villages.js');
const T=await import('../dist/vendor/three.module.js');
nodes=new Map();const make=document.createElement;const ctx={fillRect(){},fillText(){},measureText(){return {width:100}}};
document.createElement=()=>Object.assign(make(),{style:{},addEventListener(n,fn){this['on'+n]=fn},getContext(){return ctx},showModal(){this.open=true},close(){this.open=false;this.onclose?.()}});document.head=document.createElement();document.body=document.createElement();const nav=document.createElement();document.querySelector=()=>nav;
let writes=0,guided=null,allowed=true;globalThis.localStorage={getItem(){return null},setItem(){writes++}};
const scene=new T.Scene(),camera=new T.PerspectiveCamera();camera.position.set(0,1.7,28);
const village=installVillages({scene,camera,colliders:[],canCraft:()=>allowed,pause(){},guideTo(p){guided=p},getSouvenirs:()=>[]});
village.open();const panel=nodes.get('meadowMarket');assert.equal(panel.open,false);panel.open=true;
for(const id of ['apples','carrots','greens'])nodes.get('market-'+id).onclick();nodes.get('marketFinish').onclick();nodes.get('marketVisit').onclick();assert.deepEqual(guided,{x:-40,z:97,name:'Meadow Picnic Garden'});assert.equal(village.isOpen,false);assert.equal(writes,0);
village.open();assert.equal(panel.open,false);assert.match(nodes.get('marketStatus').textContent,/Table ready/);assert.equal(writes,0);
console.log('PASS village integration: collapsed reopening, retained table, existing garden destination, closed dialog and no save writes');

nodes.get('villageMenu').close();camera.position.set(-28,1.7,92);allowed=false;village.openCraft();assert(!village.isOpen);allowed=true;village.openCraft();assert(village.isOpen);assert.equal(focus,nodes.get('weaveRose'));allowed=false;nodes.get('weaveRose').onclick();assert.equal(nodes.get('weaveUndo').disabled,true);allowed=true;nodes.get('weaveRose').onclick();assert.equal(nodes.get('weaveUndo').disabled,false);nav.hidden=true;nodes.get('villageMenu').close();assert.equal(nav.hidden,false);assert.equal(focus,nav,'Close returns focus to interaction control');nodes.get('weaveGold').onclick();assert.match(nodes.get('weavingStatus').textContent,/Pattern: rose\./);assert.equal(writes,0);console.log('PASS craft permission guard, stale closed controls, close focus return and zero storage writes');

village.openCraft();
const comparison=nodes.get('weaveMarketComparison'), result=nodes.get('weaveMarketResult');
const press=id=>nodes.get(id).onclick();
assert(!comparison.open);
press('weaveMarketCheck');assert(!result.textContent);
comparison.open=true;allowed=false;press('weaveMarketCheck');assert(!result.textContent);
allowed=true;press('weaveMarketCheck');assert.match(result.textContent,/1 of 6/);
press('weaveGold');assert.equal(result.textContent,'');
press('weaveRepeat');press('weaveMarketCheck');assert.match(result.textContent,/3, 4/);
press('weaveUndo');press('weaveGold');press('weaveRepeat');press('weaveFinish');
const finishedSampler=nodes.get('weavingStatus').textContent;
press('weaveMarketCheck');assert.match(result.textContent,/All six loom rows match/);
assert.equal(nodes.get('weavingStatus').textContent,finishedSampler);
nodes.get('villageMenu').close();assert(!comparison.open);assert(!result.textContent);
village.open();
nodes.get('meadowWeaving').open=panel.open=comparison.open=true;
press('weaveMarketCheck');assert.match(result.textContent,/All six loom rows match/);
press('marketReset');assert.equal(result.textContent,'');
press('weaveMarketCheck');assert.match(result.textContent,/Fill all three market baskets/);
assert.equal(nodes.get('weavingStatus').textContent,finishedSampler);
assert.equal(writes,0);
console.log('PASS loom comparison from the table and directory, row-specific results, reset, inactive guards and no storage writes');

// Both links reflect the same live drafts; partial/finished/reset operations stay independent.
const marketLink=nodes.get('marketPaper'),loomLink=nodes.get('weavePaper');
assert.equal(marketLink.href,'/reports/village-craft-guide.html#meadowbrook-market-draft-empty-rggrgg');
press('market-apples');
assert.equal(loomLink.href,'/reports/village-craft-guide.html#meadowbrook-draft-a-rggrgg');
press('market-carrots');press('market-greens');press('marketFinish');
assert.equal(marketLink.href,'/reports/village-craft-guide.html#meadowbrook-market-draft-acg-rggrgg');
press('weaveRestart');assert.match(marketLink.href,/-draft-acg-empty$/);
press('marketReset');assert.equal(marketLink.href,'/reports/village-craft-guide.html#meadowbrook-market');
assert.equal(loomLink.href,'/reports/village-craft-guide.html#meadowbrook');
assert.equal(writes,0);
console.log('PASS: live paired market/loom handoffs update through finish and independent reset.');

// The actual scene uses separate fixed-shape batches per basket, without allocating
// new geometry on an edit or adding an obstacle to any of the three trays.
const types=['Apples','Carrots','Leafy greens'],ids=['apples','carrots','greens'];
const groups=Array.from({length:3},(_,i)=>types.map(type=>scene.getObjectByName('Meadowbrook basket '+(i+1)+' '+type)));
const basketsModels=Array.from({length:3},(_,i)=>scene.getObjectByName('Meadowbrook market basket '+(i+1)));
assert(basketsModels.every(b=>b.geometry===basketsModels[0].geometry));
for(const [i,slot] of groups.entries()){
 const x=-24+(i-1)*.58;
 const baseBounds=new T.Box3().setFromObject(basketsModels[i]);
 assert(baseBounds.min.x>=x-.251&&baseBounds.max.x<=x+.251&&baseBounds.min.z>=89.674&&baseBounds.max.z<=90.326);
 for(const [j,group] of slot.entries()){
  assert(group.children.length===2&&group.children.every(m=>m.isInstancedMesh&&m.castShadow&&m.receiveShadow));
  assert.equal(group.children[0].geometry.type,j===1?'ConeGeometry':'SphereGeometry');
  assert.equal(group.children[0].count,j===2?9:3);
  assert(group.children.every((m,k)=>m.geometry===groups[0][j].children[k].geometry));
  const box=new T.Box3().setFromObject(group);
  assert(box.min.x>=x-.251&&box.max.x<=x+.251,'within basket width: '+group.name);
  assert(box.min.z>=89.674&&box.max.z<=90.326,'within basket depth: '+group.name);
  assert(box.min.y>=1.078&&box.max.y<=1.37,'within tabletop height: '+group.name+' '+box.min.y+' '+box.max.y);
 }
}
const meshIds=groups.flat(2).flatMap(g=>g.children.map(m=>[m.id,m.geometry.id,m.material.id]));
const activeModels=()=>groups.map(slot=>slot.map(g=>g.visible));
const expectedModels=choices=>[0,1,2].map(i=>types.map((_,j)=>choices[i]===j));
for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){
 const chosen=[a,b,c];
 assert.deepEqual(activeModels(),expectedModels([]));
 chosen.forEach((j,i)=>{press('market-'+ids[j]);assert.deepEqual(activeModels(),expectedModels(chosen.slice(0,i+1)));});
 press('marketUndo');assert.deepEqual(activeModels(),expectedModels(chosen.slice(0,2)));
 press('market-'+ids[c]);press('marketFinish');
 assert.deepEqual(activeModels(),expectedModels(chosen));
 assert.deepEqual(groups.flat(2).flatMap(g=>g.children.map(m=>[m.id,m.geometry.id,m.material.id])),meshIds);
 press('marketReset');
}
assert.deepEqual(activeModels(),expectedModels([]));
assert.equal(writes,0);
console.log('PASS: all 27 market arrangements, distinct recognizable shape geometry, basket bounds, independent visibility, undo/reset and geometry reuse.');
