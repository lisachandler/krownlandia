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
const a=window.krownlandia;document.querySelector('#enter').onclick();const planner=createNavigator(a.blocked);for(let x=-58;x<=-42;x+=.25)assert(!a.blocked(x,172.5),'bridge crossing '+x);assert(a.blocked(-49,170.5),'water before bridge');assert(a.blocked(-49,174),'bridge rail');assert(a.blocked(-62,168));assert(a.blocked(-57,100));const lounge=a.lounges.spots.find(s=>s.id==='bridge');assert(lounge);for(const p of [a.bridge.boardPoint,a.bridge.seats[0].approach,{x:-57,z:156},{x:lounge.x,z:lounge.z+1.3}]){assert(!a.blocked(p.x,p.z),'clear '+JSON.stringify(p));assert(planner.route({x:-43,z:172.5},p).length,'reachable '+JSON.stringify(p));}
a.camera.position.set(-57,1.75,168);frame();a.interact();assert(document.querySelector('#bridgeMenu').open);assert(document.querySelector('#bridgeMenu').children.some(n=>n.textContent?.includes('@ed033')));const before=a.camera.position.clone();handlers.keydown({key:'w',preventDefault(){}});frame();assert(a.camera.position.equals(before));handlers.blur();document.querySelector('#bridgeTopic-story').onclick();assert(a.getState().rewards.done.includes('bridge-board'));document.querySelector('#bridgeClose').onclick();const seat=a.bridge.seats[0];a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());frame();assert.equal(a.camera.rotation.y,-Math.PI/2);a.seating.stand();assert(!a.blocked(a.camera.position.x,a.camera.position.z));
a.camera.position.set(-57,1.75,156);frame();a.interact();const task=document.querySelector('#rewardBody').children.find(n=>n.textContent?.startsWith('Claim task'));assert(task&&!task.disabled);const points=a.getState().rewards.points;task.onclick();task.onclick();assert.equal(a.getState().rewards.points,points+20);document.querySelector('#rewardClose').onclick();const visit=createVisit(localStorage,a.blocked);assert(visit.save({x:-57,z:168,yaw:0,pitch:0,night:true,destination:{...a.bridge.boardPoint}}));assert.equal(visit.read().x,-57);assert.equal(visit.read().destination.x,-57);assert(parseBackup(exportBackup(localStorage)).data['krownlandia-visit-v1'].includes('-57'));document.querySelector('#mapButton').onclick();frame();assert(!document.querySelector('#mapVisitor').hidden);const left=parseFloat(document.querySelector('#mapVisitor').style.left);assert(left>0&&left<100);document.querySelector('#mapClose').onclick();a.camera.position.set(lounge.x,1.75,lounge.z+1.3);frame();a.interact();document.querySelector('#loungeCollect').onclick();assert(a.journal.items().find(i=>i.id==='lounge-bridge').owned);assert(parseBackup(exportBackup(localStorage)).data['krownlandia-lounge-souvenirs-v1'].includes('bridge'));console.log('PASS: continuous bridge crossing, protected water edges, west-bank bounds, board/seating/reward/lounge routes, contributor credit, pause, one-time reward, saved west-bank position and destination, visible map marker, souvenir and backup',lounge.x,lounge.z);


const bridgeRoot=a.scene.getObjectByName('Krown Bridge and west-bank lookout');
const postPositions=[171,174].flatMap(z=>Array.from({length:9},(_,i)=>[-53+i,.65,z]));
const pose=new T.Matrix4(),center=new T.Vector3();
for(const [name,positions,color] of [
 ['Bridge deck seams',Array.from({length:36},(_,i)=>[-58.75+i*.5,.268,172.5]),'d0b68c'],
 ['Bridge rail posts',postPositions,'886344'],
 ['Bridge rail caps',postPositions.map(([x,,z])=>[x,1.42,z]),'d6b264']
]){
 const mesh=bridgeRoot.getObjectByName(name);
 assert(mesh?.isInstancedMesh&&mesh.castShadow&&mesh.receiveShadow&&mesh.boundingSphere);
 assert.equal(mesh.count,positions.length);assert.equal(mesh.material.color.getHexString(),color);
 positions.forEach(([x,y,z],i)=>{
  mesh.getMatrixAt(i,pose);center.setFromMatrixPosition(pose);
  assert(center.distanceTo(new T.Vector3(x,y,z))<1e-5);
 });
}
assert.equal(bridgeRoot.children.filter(m=>m.isInstancedMesh).length,3);
for(const [x,,z] of postPositions)assert(a.blocked(x,z));
console.log('PASS: three bridge batches preserve all 72 placements, materials, shadows and blocked rail positions.');
