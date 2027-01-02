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
const a=window.krownlandia;document.querySelector('#enter').onclick();const planner=createNavigator(a.blocked);const homes=a.villages.homes.filter(h=>h.village==='riverbend');assert.equal(homes.length,3);
for(const h of homes){for(const p of [h.door,h.mailbox,...a.villages.seats.filter(s=>s.homeId===h.id).map(s=>s.approach)]){assert(!a.blocked(p.x,p.z),'clear '+h.id+JSON.stringify(p));assert(planner.route({x:2.2,z:161},p).length,'tram route '+h.id+JSON.stringify(p));}a.camera.position.set(h.x,1.75,h.z);frame();assert.equal(a.getState().near,'home');a.interact();document.querySelector('#chooseHome').onclick();assert.equal(saved.get('krownlandia-home-v1'),h.id);document.querySelector('#homeColor-ocean').onclick();document.querySelector('#villageClose').onclick();}
assert(a.getState().rewards.done.includes('visit-riverbend'));const data=parseBackup(exportBackup(localStorage)).data;assert.equal(data['krownlandia-home-v1'],'riverbend-3');assert.equal(Object.keys(JSON.parse(data['krownlandia-home-decor-v1'])).filter(id=>id.startsWith('riverbend')).length,3);const c=a.villages.commons.find(c=>c.id==='riverbend');assert(planner.route({x:-43,z:165},{x:c.x,z:c.z+5}).length);a.camera.position.set(-8,1.75,161);frame();a.interact();const task=document.querySelector('#rewardBody').children.find(n=>n.textContent?.startsWith('Claim task'));assert(task&&!task.disabled);const points=a.getState().rewards.points;task.onclick();task.onclick();assert.equal(a.getState().rewards.points,points+20);console.log('PASS: three Riverbend homes, all furniture/mailboxes reachable from tram, saved choice, independent decor, backup, riverside-to-courtyard route and one-time housing reward');
// The planning-only catalog uses existing approach points and does not allocate property.
const catalog=JSON.parse(fs.readFileSync(new URL('../dist/reports/riverbend-parcels.json',import.meta.url),'utf8'));
const page=fs.readFileSync(new URL('../dist/reports/riverbend-land-plan.html',import.meta.url),'utf8');
assert.equal(catalog.schemaVersion,1);assert.equal(catalog.status,'planning-only');assert.equal(catalog.village,'riverbend');
const parcels=catalog.parcels,ids=parcels.map(p=>p.id);assert.equal(new Set(ids).size,ids.length);assert.equal(ids.length,9);
const inBounds=(p,b)=>p.x>=b[0]&&p.x<=b[2]&&p.z>=b[1]&&p.z<=b[3];
const residential=parcels.filter(p=>p.category==='residential');assert.deepEqual(residential.map(p=>p.homeId),homes.map(h=>h.id));
for(const h of homes){const p=residential.find(p=>p.homeId===h.id);assert.deepEqual(p.approach,h.door);assert.equal(p.mapId,'home-'+h.id);assert(inBounds(h,p.bounds));assert(inBounds(h.mailbox,p.bounds));}
const court=parcels.find(p=>p.category==='community');assert.deepEqual(court.bounds,[c.x-5,c.z-5,c.x+5,c.z+5]);assert.deepEqual(court.approach,{x:c.x,z:c.z+5});assert.equal(court.mapId,'commons-'+c.id);
const river=parcels.find(p=>p.id==='rb-river-walk');assert.deepEqual(river.approach,{x:a.riverbend.boardPoint.x,z:a.riverbend.boardPoint.z});assert.equal(river.mapId,'riverbend-display');
for(const p of parcels){assert.match(p.id,/^rb-[a-z0-9-]+$/);assert(page.includes(`id="${p.id}"`));assert(page.includes(`<code>${p.id}</code>`));assert(page.includes(p.label));if(p.bounds){const [x1,z1,x2,z2]=p.bounds;assert(x1<x2&&z1<z2);assert(p.bounds.every(Number.isFinite));if(p.approach){assert(inBounds(p.approach,p.bounds));assert(!a.blocked(p.approach.x,p.approach.z),'clear parcel approach '+p.id);assert(planner.route({x:2.2,z:161},p.approach).length,'reachable parcel approach '+p.id);}}else{assert(['community-shop','reserved'].includes(p.category));assert.equal(p.approach,null);assert.equal(p.mapId,null);assert.equal(p.homeId,null);}assert(!Object.hasOwn(p,'owner'));}
for(let i=0;i<residential.length;i++)for(let j=i+1;j<residential.length;j++)assert(residential[i].bounds[2]<residential[j].bounds[0]);
assert(a.blocked(-49,153),'water remains inaccessible');assert(!/<script\b|<form\b|<iframe\b/i.test(page));assert(page.includes('riverbend-parcels.json'));
for(const name of ['riverbend-discovery-walk.html','yet-to-build.html'])assert(fs.readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8').includes('href="riverbend-land-plan.html"'));
console.log('PASS: nine planning IDs, preserved home and courtyard references, six clear existing approaches, protected water, two unlocated placeholders, read-only linked catalog');

const eldCatalog=JSON.parse(fs.readFileSync(new URL('../dist/reports/eldergrove-parcels.json',import.meta.url),'utf8'));
const eldPage=fs.readFileSync(new URL('../dist/reports/eldergrove-land-plan.html',import.meta.url),'utf8');
const pinesCatalog=JSON.parse(fs.readFileSync(new URL('../dist/reports/whispering-pines-parcels.json',import.meta.url),'utf8'));
assert.equal(eldCatalog.schemaVersion,1);assert.equal(eldCatalog.status,'planning-only');assert.equal(eldCatalog.village,'eldergrove');
const ep=eldCatalog.parcels;
assert.equal(ep.length,10);
const allIds=[...ids,...pinesCatalog.parcels.map(p=>p.id),...ep.map(p=>p.id)];assert.equal(new Set(allIds).size,allIds.length);
const eh=a.villages.homes.filter(h=>h.village==='eldergrove');
assert.deepEqual(ep.filter(p=>p.category==='residential').map(p=>p.homeId),eh.map(h=>h.id));
for(const h of eh){const p=ep.find(p=>p.homeId===h.id);assert.equal(p.mapId,'home-'+h.id);assert.deepEqual(p.approach,h.door);assert(inBounds(h,p.bounds));assert(inBounds(h.mailbox,p.bounds));}
const ec=a.villages.commons.find(c=>c.id==='eldergrove'),eTable=ep.find(p=>p.id==='eg-woodland-table');assert.equal(eTable.mapId,'commons-eldergrove');assert.deepEqual(eTable.bounds,[ec.x-5,ec.z-5,ec.x+5,ec.z+5]);assert.deepEqual(eTable.approach,{x:ec.x,z:ec.z+5});
for(const point of a.eldergrove.points){const p=ep.find(p=>p.mapId==='eldergrove-'+point.id);assert.deepEqual(p.approach,{x:point.x,z:point.z});}
for(const p of ep){assert.match(p.id,/^eg-[a-z0-9-]+$/);assert(eldPage.includes('id="'+p.id+'"'));assert(eldPage.includes('<code>'+p.id+'</code>'));assert(eldPage.includes(p.label));if(p.bounds){assert(p.bounds.every(Number.isFinite));assert(p.bounds[0]<p.bounds[2]&&p.bounds[1]<p.bounds[3]);assert(inBounds(p.approach,p.bounds));assert(!a.blocked(p.approach.x,p.approach.z),'clear Eldergrove parcel '+p.id);if(p.id!=='eg-homes-path')assert(planner.route({x:2.2,z:161},p.approach).length,'reachable Eldergrove parcel '+p.id);}else{assert(['community-shop','reserved'].includes(p.category));assert.equal(p.approach,null);assert.equal(p.mapId,null);assert.equal(p.homeId,null);}assert(!Object.hasOwn(p,'owner'));}
assert(!/<script\b|<form\b|<iframe\b/i.test(eldPage));assert(eldPage.includes('eldergrove-parcels.json'));
for(const name of ['eldergrove-discovery-walk.html','yet-to-build.html'])assert(fs.readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8').includes('href="eldergrove-land-plan.html"'));
console.log('PASS: ten Eldergrove planning IDs unique across three catalogs, preserved homes and discovery references, eight clear existing approaches, two unlocated placeholders and linked read-only catalog');
