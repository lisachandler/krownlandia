import {meadowDraftLink,compareMarketLoomRows} from '../dist/reports/meadowbrook-pattern.js';
import './video-runtime.mjs';
import {exportBackup,parseBackup,restoreBackup,describeBackupChanges} from '../dist/backup-core.js';
import {createNeighbors} from '../dist/neighbors-core.js';
globalThis.createNeighbors=createNeighbors;
// Deterministic scene/interaction checks, not a substitute for GPU visual QA.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as Real from '../dist/vendor/three.module.js';
import {CHAPTERS,createJourney} from '../dist/journey-core.js';
import {createNavigator} from '../dist/navigation-core.js';
import {createVisit} from '../dist/visit-core.js';
globalThis.createVisit=createVisit;
import {STATIONS,createRewards} from '../dist/rewards-core.js';
const nodes=new Map(),handlers={},ctx={fillRect(){},strokeRect(){},fillText(){},measureText(text){return{width:text.length*(parseFloat(this.font)||48)*.6}}};
function el(){return{set id(v){nodes.set('#'+v,this)},style:{},dataset:{},classList:{values:new Set(),add(v){this.values.add(v)},remove(v){this.values.delete(v)},toggle(v,on){if(on)this.values.add(v);else this.values.delete(v)},contains(v){return this.values.has(v)}},children:[],firstElementChild:{style:{}},append(...v){this.children.push(...v)},replaceChildren(...v){this.children=v},addEventListener(){},setAttribute(){},removeAttribute(name){delete this[name]},click(){this.clicked=true},focus(){document.activeElement=this},toBlob(callback){callback(new Blob(['mock PNG'],{type:'image/png'}))},remove(){},getContext(){return ctx},showModal(){this.open=true},close(){this.open=false}}}
globalThis.document={head:el(),body:el(),querySelector(s){if(!nodes.has(s))nodes.set(s,el());return nodes.get(s)},createElement:el,addEventListener(){}};
const saved=new Map();
saved.set('krownlandia-visit-v1',JSON.stringify({x:2,z:28,yaw:0,pitch:0,night:false}));
Object.assign(globalThis,{window:{},innerWidth:1280,innerHeight:800,devicePixelRatio:1,addEventListener:(n,f)=>handlers[n]=f,localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}});
let next;globalThis.requestAnimationFrame=f=>next=f;
let testRenderer;class Renderer{constructor(){testRenderer=this;this.domElement=el();this.shadowMap={}}setSize(){}setPixelRatio(value){this.pixelRatio=value}render(){}}
class Environment{fromScene(){return{texture:new Real.Texture()}}dispose(){}}
const T={...Real,WebGLRenderer:Renderer,PMREMGenerator:Environment};
function source(file){return fs.readFileSync(new URL('../dist/'+file,import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace(/export function /g,'function ');}
globalThis.installFireflyBenches=new Function('T',source('firefly-benches.js')+';return installFireflyBenches;')(T);
globalThis.installFoodGuide=new Function(source('food-guide.js')+';return installFoodGuide;')();
globalThis.installCommunityWalk=new Function(source('community-walk.js')+';return installCommunityWalk;')();
const enrich=new Function('T',source('atmosphere.js')+';return enrich;')(T);
const {finishGardens,batchStatic}=new Function('T',source('scenery.js')+';return {finishGardens,batchStatic};')(T);
const installRewards=new Function('T','STATIONS','createRewards',source('rewards.js')+';return installRewards;')(T,STATIONS,createRewards);
const installJourney=new Function('T','CHAPTERS','createJourney',source('journey.js')+';return installJourney;')(T,CHAPTERS,createJourney);
const enrichCourtyard=new Function('T',source('courtyard.js')+';return enrichCourtyard;')(T);
const installParkMap=new Function('STATIONS',source('park-map.js')+';return installParkMap;')(STATIONS);
const installCoffeeScene=new Function('T',source('coffee-scene.js')+';return installCoffeeScene;')(T);
const installInterface=new Function(source('interface.js')+';return installInterface;')();
const enrichSafariLandscape=new Function('T',source('safari-landscape.js')+';return enrichSafariLandscape;')(T);
const installSafari=new Function('T','createJourney','enrichSafariLandscape',source('safari.js')+';return installSafari;')(T,createJourney,enrichSafariLandscape);
const installPhotography=new Function('URL','setTimeout','clearTimeout',source('photography.js')+';return installPhotography;')({createObjectURL:()=> 'blob:test-photo',revokeObjectURL(){}},()=>0,()=>{});
const installRoasted=new Function('T',source('roasted.js')+';return installRoasted;')(T);
const installNavigation=new Function('T','createNavigator',source('navigation.js')+';return installNavigation;')(T,createNavigator);
globalThis.installMagicSchool=new Function('T',source('magic-school.js')+';return installMagicSchool;')(T);
globalThis.installBridge=new Function('T',source('bridge.js')+';return installBridge;')(T);
globalThis.installRiverbend=new Function('T',source('riverbend.js')+';return installRiverbend;')(T);
globalThis.installGeneralStore=new Function('T',source('general-store.js')+';return installGeneralStore;')(T);
globalThis.installClubhouse=new Function('T',source('clubhouse.js')+';return installClubhouse;')(T);
globalThis.installProduceGarden=new Function('T',source('produce-garden.js')+';return installProduceGarden;')(T);
globalThis.installWhisperingPines=new Function('T',source('whispering-pines.js')+';return installWhisperingPines;')(T);
globalThis.installCompositionStudio=new Function('T',source('composition-studio.js')+';return installCompositionStudio;')(T);
globalThis.installStonehearth=new Function('T',source('stonehearth.js')+';return installStonehearth;')(T);
globalThis.installEldergrove=new Function('T',source('eldergrove.js')+';return installEldergrove;')(T);
globalThis.installLibrary=new Function('T',source('library.js')+';return installLibrary;')(T);
globalThis.installTownSquare=new Function('T',source('town-square.js')+';return installTownSquare;')(T);
globalThis.installOfficeGarden=new Function('T',source('office-garden.js')+';return installOfficeGarden;')(T);
globalThis.installBuilders=new Function('T',source('builders.js')+';return installBuilders;')(T);
globalThis.installHelp=new Function(source('help.js')+';return installHelp;')();
globalThis.installBackup=new Function('exportBackup','parseBackup','restoreBackup','describeBackupChanges',source('backup.js')+';return installBackup;')(exportBackup,parseBackup,restoreBackup,describeBackupChanges);
globalThis.installJournal=new Function(source('journal.js')+';return installJournal;')();
globalThis.installResidents=new Function('T',source('residents.js')+';return installResidents;')(T);
globalThis.installTram=new Function('T',source('tram.js')+';return installTram;')(T);
globalThis.installVillages=new Function('T','batchStatic','meadowDraftLink','compareMarketLoomRows',source('villages.js')+';return installVillages;')(T,batchStatic,meadowDraftLink,compareMarketLoomRows);
globalThis.installSeating=new Function(source('seating.js')+';return installSeating;')();
globalThis.installLounges=new Function('T','STATIONS',source('lounges.js')+';return installLounges;')(T,STATIONS);
globalThis.installPopcorn=new Function('T',source('popcorn.js')+';return installPopcorn;')(T);
globalThis.installCircus=new Function('T',source('circus.js')+';return installCircus;')(T);
const installGraphics=new Function(source('graphics.js')+';return installGraphics;')();
new Function('T','enrich','finishGardens','batchStatic','installRewards','installJourney','enrichCourtyard','installParkMap','installCoffeeScene','installInterface','installSafari','installPhotography','installRoasted','installNavigation','installGraphics',source('world.js'))(T,enrich,finishGardens,batchStatic,installRewards,installJourney,enrichCourtyard,installParkMap,installCoffeeScene,installInterface,installSafari,installPhotography,installRoasted,installNavigation,installGraphics);
let ms=0;const frame=()=>next(ms+=16);frame();
const a=window.krownlandia;document.querySelector('#enter').onclick();
const planner=createNavigator(a.blocked), school=a.school, lounge=a.lounges.spots.find(s=>s.id==='school');assert(lounge);
for(const p of [school.deskPoint,...school.seats.map(s=>s.approach),{x:-57,z:150},{x:lounge.x,z:lounge.z+1.3}]){assert(!a.blocked(p.x,p.z),'clear '+JSON.stringify(p));assert(planner.route({x:-43,z:172.5},p).length,'reachable '+JSON.stringify(p));}
const button=i=>document.querySelector('#schoolLantern-'+i),done=()=>a.getState().rewards.done.includes('school-pattern');
button(0).onclick();assert.equal(button(0).textContent,'Lantern 1: Unlit');assert(!done());
a.camera.position.set(-57,1.75,137.5);frame();a.interact();assert(school.isOpen);assert(document.querySelector('#schoolMenu').children.some(n=>n.textContent?.includes('@elizabeths14')));
const before=a.camera.position.clone();handlers.keydown({key:'w',preventDefault(){}});frame();assert(a.camera.position.equals(before));handlers.blur();
button(0).onclick();button(1).onclick();button(2).onclick();assert(!done());button(1).onclick();button(2).onclick();assert(!done());button(2).onclick();assert(done());assert(a.scene.getObjectByName('Magic School completed lantern star').visible);assert(button(0).disabled);document.querySelector('#schoolClose').onclick();
for(const seat of school.seats){a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());frame();a.seating.stand();assert(!a.blocked(a.camera.position.x,a.camera.position.z));}
a.camera.position.set(-57,1.75,150);frame();a.interact();const task=document.querySelector('#rewardBody').children.find(n=>n.textContent?.startsWith('Claim task'));assert(task&&!task.disabled);const points=a.getState().rewards.points;task.onclick();task.onclick();assert.equal(a.getState().rewards.points,points+20);document.querySelector('#rewardClose').onclick();
const restored=createRewards(localStorage),scene=new T.Scene(),classroomBounds=[];installMagicSchool({scene,camera:a.camera,colliders:classroomBounds,pause(){},rewards:{state:()=>restored.state()}});assert(scene.getObjectByName('Magic School completed lantern star').visible);assert(button(2).disabled);assert.equal(button(2).textContent,'Lantern 3: Rose');
a.camera.position.set(lounge.x,1.75,lounge.z+1.3);frame();a.interact();document.querySelector('#loungeSnack').onclick();document.querySelector('#loungeCollect').onclick();assert(a.journal.items().find(i=>i.id==='lounge-school').owned);const backup=parseBackup(exportBackup(localStorage));assert(backup.data['krownlandia-lounge-souvenirs-v1'].includes('school'));assert(JSON.stringify(backup).includes('school-pattern'));
console.log('PASS: school walking routes, contributor credit, paused movement, remote and incorrect puzzle guards, solution, restored lanterns/star, two usable chairs, one-time reward, lounge keepsake and backup.');

const classroom=scene.getObjectByName('Magic School · lantern classroom');
const byName=[
 ['side walls',[-60.3,-53.7],2.2,140,[.24,4.4,9],'eee0c5',true],
 ['window bases',[-59.4,-54.6],.6,144.5,[1.7,1.2,.24],'625078',true],
 ['window lintels',[-59.4,-54.6],4.1,144.5,[1.7,.6,.24],'625078',false],
 ['desktops',[-58.8,-55.2],1,138.8,[1.3,.15,1],'8a694b',true],
 ['desk supports',[-58.8,-55.2],.5,138.8,[.12,1,.12],'d9b46c',false],
 ['chair seats',[-58.8,-55.2],.6,140.5,[.85,.2,.8],'625078',true],
 ['chair backs',[-58.8,-55.2],1,140.85,[.85,.8,.12],'8a694b',false],
];
const pose=new T.Matrix4(),position=new T.Vector3();
const expectedBounds=[{x:-57,z:135.5,w:6.8/2+.2,d:.24/2+.2}];
assert.equal(classroom.children.filter(o=>o.isInstancedMesh).length,7);
for(const [label,xs,y,z,dimensions,color,solid] of byName){
 const mesh=classroom.getObjectByName('Magic School '+label);
 assert(mesh?.isInstancedMesh&&mesh.castShadow&&mesh.receiveShadow&&mesh.boundingSphere);
 assert.equal(mesh.count,2);
 const {width,height,depth}=mesh.geometry.parameters;
 assert.deepEqual([width,height,depth],dimensions);
 assert.equal(mesh.material.color.getHexString(),color);
 for(const [i,x] of xs.entries()){
  mesh.getMatrixAt(i,pose);
  position.setFromMatrixPosition(pose);
  assert(position.distanceTo(new T.Vector3(x,y,z))<1e-5);
  assert.deepEqual(pose.elements.slice(0,12),[1,0,0,0,0,1,0,0,0,0,1,0]);
  if(solid)expectedBounds.push({x,z,w:width/2+.2,d:depth/2+.2});
 }
}
const byPosition=(a,b)=>a.x-b.x||a.z-b.z;
assert.deepEqual(classroomBounds.toSorted(byPosition),expectedBounds.toSorted(byPosition));
assert.equal(classroom.children.filter(o=>o.material?.transparent&&!o.isInstancedMesh&&!o.castShadow).length,2);
assert.equal(classroom.children.filter(o=>!o.isInstancedMesh&&o.geometry?.type==='OctahedronGeometry').length,4);
console.log('PASS: seven classroom meshes preserve all 14 fixtures, shadows and collision shapes; transparent panes and lanterns remain independent.');
