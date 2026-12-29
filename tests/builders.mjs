import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.js';
import {createRewards} from '../dist/rewards-core.js';
import {installBuilders} from '../dist/builders.js';
const nodes=new Map(),saved=new Map();
function element(){return {children:[],set id(value){this._id=value;nodes.set(value,this)},get id(){return this._id},append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},setAttribute(){},showModal(){this.open=true},close(){this.open=false},getContext(){return {fillRect(){},strokeRect(){},fillText(){}}}};}
globalThis.document={createElement:element,head:element(),body:element()};
const storage={getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)};
const camera=new T.PerspectiveCamera();camera.position.set(-26,1.75,30);let target;
const setup=()=>{const model=createRewards(storage);const rewards={state:model.state,recordBuildersPage:id=>model.mark('builders-page-'+id),completeBuilders:()=>model.mark('builders-story'),guideTo:id=>{target=id}};const scene=new T.Scene(),colliders=[];return {model,scene,colliders,exhibit:installBuilders({scene,camera,colliders,pause(){},rewards})};};
let {model,exhibit,scene,colliders}=setup();
exhibit.open();assert(model.state().done.includes('builders-page-0'));assert(nodes.get('buildersClaim').disabled);
nodes.get('buildersChapter-1').onclick();nodes.get('buildersClose').onclick();
({model,exhibit}=setup());assert(model.state().done.includes('builders-page-0'));assert(model.state().done.includes('builders-page-1'));assert(!model.state().done.includes('builders-page-2'));
exhibit.open();assert(nodes.get('buildersStory').children[0].textContent==='The current 3D prototype');assert(!nodes.get('buildersClaim').disabled);assert.equal(exhibit.collection().length,0);assert(!model.status('builders').ready);
camera.position.set(0,1.75,0);nodes.get('buildersClaim').onclick();assert.equal(exhibit.collection().length,0);
camera.position.set(-26,1.75,30);nodes.get('buildersClaim').onclick();nodes.get('buildersClaim').onclick();assert.equal(exhibit.collection().length,1);assert.equal(model.state().points,0);assert(nodes.get('buildersStatus').textContent.includes('20-point task reward is ready'));
nodes.get('buildersRewards').onclick();assert.equal(target,'builders');assert(!exhibit.isOpen);assert.equal(model.state().points,0);
assert.equal(model.claim('builders','task','builders'),20);assert.equal(model.claim('builders','task','builders'),0);exhibit.open();assert(nodes.get('buildersStatus').textContent.includes('already collected'));
// Older saves containing only the collected crown remain complete.
const key=[...saved.keys()][0];saved.set(key,JSON.stringify({done:['builders-story'],claims:[]}));({model,exhibit}=setup());exhibit.open();assert.equal(exhibit.collection().length,1);assert(nodes.get('buildersClaim').disabled);assert(nodes.get('buildersChapters').children.every(b=>b.textContent.startsWith('✓ ')));
console.log('PASS: history chapters persist across reload, resume at next unread, require crown collection in person, guide to rewards, award once, and preserve legacy crowns.');
const lab=nodes.get('buildersLabelLab'),first=nodes.get('buildersLabelFeedback-0'),second=nodes.get('buildersLabelFeedback-1');
const choose=(q,i)=>nodes.get('buildersLabelChoice-'+q+'-'+i).onclick();
const beforeLab=JSON.stringify(model.state()),beforeStorage=JSON.stringify([...saved]);
assert(!lab.open);
choose(0,0);assert.equal(first.textContent,'');
lab.open=true;
choose(0,1);assert.match(first.textContent,/could be a guess/);assert.equal(second.textContent,'');
choose(0,0);assert.match(first.textContent,/Observation/);
choose(1,1);assert.match(second.textContent,/would not show/);
choose(1,0);assert.match(second.textContent,/useful evidence/);
camera.position.set(0,1.75,0);choose(0,1);assert.match(first.textContent,/Observation/);
nodes.get('buildersClose').onclick();camera.position.set(-26,1.75,30);choose(1,1);assert.match(second.textContent,/useful evidence/);
assert.deepEqual([JSON.stringify(model.state()),JSON.stringify([...saved])],[beforeLab,beforeStorage]);
assert(exhibit.open());assert(!lab.open);assert.equal(first.textContent,'');assert.equal(second.textContent,'');
assert.match(nodes.get('buildersLabelCredit').textContent,/@ajayblee.*page 13/);
const guide=nodes.get('buildersLabelSheet');
assert.equal(guide.href,'/reports/house-museum-labels.html');assert.equal(guide.rel,'noopener');
const report=readFileSync(new URL('../dist'+guide.href,import.meta.url),'utf8');
assert(report.includes(nodes.get('buildersLabelObject').textContent.replace('Fictional object: ','')));
assert.match(report,/Making of Krownlandia → Try a museum label/);
console.log('PASS: fictional key, credited practice, feedback, proximity and visibility guards, fresh reopening, and no reward writes.');

const chapterPage=readFileSync(new URL('../dist/reports/making-of-krownlandia.html',import.meta.url),'utf8');
assert.doesNotMatch(chapterPage,/<(?:script|canvas|iframe|form)\b/);
const publishedChapters=[...chapterPage.matchAll(/<h2 id="[^"]+">([^<]+)<\/h2>\s*<p>([^<]+)<\/p>/g)];
assert.equal(publishedChapters.length,3);
for(const [index,[,heading,paragraph]] of publishedChapters.entries()){
 nodes.get('buildersChapter-'+index).onclick();
 const [title,text]=nodes.get('buildersStory').children;
 assert.equal(heading,title.textContent);
 assert.equal(paragraph,text.textContent);
}
assert.match(chapterPage,/does not record chapters, award points, or collect the Builder’s Krown/);
console.log('PASS: the script-free exhibit edition preserves all three in-park chapters and separates reading from progress.');

const garden=scene.getObjectByName('Making of Krownlandia garden');
const modelCrown=garden.getObjectByName('Builders garden Krown');
assert.deepEqual(modelCrown.position.toArray(),[-26,4.25,28]);
const matrix=new T.Matrix4(),expectedPose=new T.Matrix4();
const expectedFlowers=(parity)=>[-31,-21].flatMap(x=>Array.from({length:6},(_,j)=>{
 const i=2*j+parity;return [x+Math.sin(i*2.4)*.43,.78,28+i*.27];
}));
const specs=[
 ['History garden Krown tips',new T.ConeGeometry(.15,.8,6),'e9bd59',false,Array.from({length:5},(_,i)=>[Math.sin(i*Math.PI*2/5)*.62,.3,Math.cos(i*Math.PI*2/5)*.62])],
 ['History garden gold flowers',new T.SphereGeometry(.16,7,5),'e9bd59',true,expectedFlowers(0)],
 ['History garden pink flowers',new T.SphereGeometry(.16,7,5),'e887b3',true,expectedFlowers(1)]
];
for(const [name,geometry,color,shadow,positions] of specs){
 const mesh=garden.getObjectByName(name);
 assert(mesh?.isInstancedMesh&&mesh.boundingBox&&mesh.boundingSphere,name);
 assert.equal(mesh.count,positions.length,name);
 assert.equal(mesh.geometry.type,geometry.type,name);
 assert.deepEqual(mesh.geometry.parameters,geometry.parameters,name);
 assert.equal(mesh.material.color.getHexString(),color,name);
 assert.equal(mesh.castShadow,shadow,name);assert.equal(mesh.receiveShadow,shadow,name);
 for(const [i,position] of positions.entries()){
  mesh.getMatrixAt(i,matrix);expectedPose.makeTranslation(...position);
  assert(matrix.elements.every((value,j)=>Math.abs(value-expectedPose.elements[j])<1e-6),name+' '+i);
 }
}
assert.equal(modelCrown.children.length,2);
assert.equal(garden.children.filter(mesh=>mesh.geometry?.type==='SphereGeometry').length,2);
assert.deepEqual(colliders,[{x:-26,z:28,w:2+.35,d:.4+.35},{x:-31,z:29.5,w:.75+.35,d:2+.35},{x:-21,z:29.5,w:.75+.35,d:2+.35},{x:-26,z:36,w:1.6+.35,d:.45+.35}]);
console.log('PASS: all 29 decorations keep their dimensions, positions, colors and shadows; planter and bench collision shapes are unchanged.');

const edition=nodes.get('buildersTextEdition'),editionLink=nodes.get('buildersTextLink');
assert(edition.children.includes(editionLink));assert(!edition.open);
assert.equal(editionLink.href,'/reports/making-of-krownlandia.html');
assert.equal(editionLink.target,'_blank');assert.equal(editionLink.rel,'noopener');
assert.equal(editionLink.onclick,undefined);
const beforeEdition=JSON.stringify(model.state());
edition.open=true;
assert(exhibit.isOpen);assert.equal(JSON.stringify(model.state()),beforeEdition);
nodes.get('buildersClose').onclick();assert(exhibit.open());assert(!edition.open);
console.log('PASS: the text edition is a separate, optional link that cannot record progress.');
