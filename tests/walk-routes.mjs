import {frame} from './west-bank-links.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createNavigator} from '../dist/navigation-core.js';
const a=window.krownlandia,$=s=>document.querySelector(s),open=()=>$('#communityWalkButton').onclick();
const before=a.camera.position.clone(),progress=JSON.stringify(a.getState().rewards),planner=createNavigator(a.blocked);
open();assert.equal(a.communityWalk.route,'community');assert.equal(a.communityWalk.stops.length,5);
$('#communityWalkRoute-riverbend').onclick();assert.equal(a.communityWalk.route,'riverbend');assert.equal(a.communityWalk.stops.length,3);assert.equal($('#communityWalkTitle').textContent,'Riverbend Discovery Walk');assert($('#communityWalkProgress').textContent.startsWith('0 / 3'));
let from={x:0,z:30};for(const stop of a.communityWalk.stops){assert(!a.blocked(stop.point.x,stop.point.z));assert(planner.route(from,stop.point).length,'route to '+stop.name);$('#communityWalkGo-'+stop.id).onclick();assert(!a.communityWalk.isOpen);open();assert.equal(a.communityWalk.route,'riverbend');from=stop.point;}
assert($('#communityWalkStops').children.some(card=>card.children?.some(n=>n.textContent?.includes('@ed033'))));assert($('#communityWalkStops').children.some(card=>card.children?.some(n=>n.textContent?.includes('@elizabeths14'))));
$('#communityWalkRoute-community').onclick();assert.equal(a.communityWalk.stops.length,5);assert($('#communityWalkProgress').textContent.startsWith('0 / 5'));$('#communityWalkClose').onclick();assert(a.camera.position.equals(before));assert.equal(JSON.stringify(a.getState().rewards),progress);assert(!a.riverbend.state().active);
console.log('PASS: original walk preserved, three connected Riverbend destinations, route selection retained, credits, unchanged position/progress and no automatic activity.');
open();$('#communityWalkRoute-eldergrove').onclick();
assert.equal(a.communityWalk.route,'eldergrove');assert.equal(a.communityWalk.stops.length,3);
assert.equal($('#communityWalkTitle').textContent,'Eldergrove Discovery Walk');
const forestReading=$('#communityWalkReading'),forestLink=$('#communityWalkReadingLink');
assert(!forestReading.hidden&&!forestReading.open);
assert.equal(forestLink.href,'/reports/eldergrove-discovery-walk.html');assert.equal(forestLink.target,'_blank');assert.equal(forestLink.rel,'noopener');
const forestGuide=readFileSync(new URL('../dist/reports/eldergrove-discovery-walk.html',import.meta.url),'utf8');
const forestStops=[...forestGuide.matchAll(/<h2 id="[^"]+">[1-3]\. ([^<]+)<\/h2>/g)].map(m=>m[1]);
assert.deepEqual(forestStops,a.communityWalk.stops.map(s=>s.name));
for(const id of ['clearing','homes','clubhouse']){assert(forestGuide.includes('href="#'+id+'"'));assert(forestGuide.includes('<section id="'+id+'"'));}
assert.doesNotMatch(forestGuide,/<(?:script|form|iframe)\b/);
const forestReadings=forestGuide.match(/<details id="forest-readings"><summary>[^<]+<\/summary>[\s\S]*?<\/details>/)[0];
assert.deepEqual([...forestReadings.matchAll(/<h3 data-discovery="([^"]+)" id="discovery-\1">([^<]+)<\/h3>/g)].map(([,id,name])=>({id,name})),a.eldergrove.points.map(({id,name})=>({id,name})));
assert.match(forestReadings,/do not record discoveries or award a Woodcarved Leaf/);
forestReading.open=true;
assert($('#communityWalkProgress').textContent.startsWith('0 / 3'));
from={x:0,z:30};for(const stop of a.communityWalk.stops){assert(!a.blocked(stop.point.x,stop.point.z));assert(planner.route(from,stop.point).length,'forest route to '+stop.name);$('#communityWalkGo-'+stop.id).onclick();assert(!a.communityWalk.isOpen);open();assert.equal(a.communityWalk.route,'eldergrove');assert(!forestReading.open);from=stop.point;}
assert.deepEqual(a.communityWalk.stops[1].point,a.villages.homes.find(h=>h.id==='eldergrove-1').door);
assert.equal(JSON.stringify(a.getState().rewards),progress);assert(a.camera.position.equals(before));
$('#communityWalkClose').onclick();
const first=a.eldergrove.points[0];a.camera.position.set(first.x,1.75,first.z);a.eldergrove.open();$('#eldergroveDiscover').onclick();$('#eldergroveClose').onclick();
open();assert.deepEqual(a.communityWalk.stops[0].point,a.eldergrove.progress().next);assert.notDeepEqual(a.communityWalk.stops[0].point,first);
assert($('#communityWalkProgress').textContent.startsWith('0 / 3'),'Partial discoveries do not finish the walk activity');
$('#communityWalkClose').onclick();
console.log('PASS: three reachable forest stops, retained route, home doorway, next unrecorded forest discovery, partial-progress status and read-only directions.');

const beforeCraft=a.camera.position.clone(),craftProgress=JSON.stringify(a.getState().rewards);
open();$('#communityWalkRoute-crafts').onclick();
assert.equal(a.communityWalk.route,'crafts');
assert.equal($('#communityWalkTitle').textContent,'Village Craft Trail');
const craftReading=$('#communityWalkReading'),craftLink=$('#communityWalkReadingLink');
assert(!craftReading.hidden&&!craftReading.open);
assert.equal(craftLink.href,'/reports/village-craft-guide.html#craft-trail');
assert.equal(craftLink.target,'_blank');assert.equal(craftLink.rel,'noopener');
const guide=readFileSync(new URL('../dist/reports/village-craft-guide.html',import.meta.url),'utf8');
const card=guide.match(/<section id="craft-trail"[^>]*>([\s\S]*?)<\/section>/)[1];
const paperStops=[...card.match(/<ol>([\s\S]*?)<\/ol>/)[1].matchAll(/<a href="#([^"]+)">([^<]+)/g)].map(([,id,name])=>({id,name}));
assert.deepEqual(paperStops.map(stop=>stop.name),a.communityWalk.stops.map(stop=>stop.name));
assert.equal(new Set(paperStops.map(s=>s.id)).size,5);
for(const stop of paperStops)assert(guide.includes('<section id="'+stop.id+'">'));
assert.doesNotMatch(card,/<script|<iframe|<form/);
assert.match(card,/href="village-craft-trail-card.html"/);
const printCard=readFileSync(new URL('../dist/reports/village-craft-trail-card.html',import.meta.url),'utf8');
const stopsWithPrompts=[...card.matchAll(/<li><a href="#([^"]+)">([^<]+)<\/a> — ([^<]+)<\/li>/g)].map(m=>m.slice(1));
const printedStops=[...printCard.matchAll(/<h2><a href="village-craft-guide.html#([^"]+)">([^<]+)<\/a><\/h2><p>([^<]+)<\/p>/g)].map(m=>m.slice(1));
assert.deepEqual(printedStops,stopsWithPrompts);
assert.equal(printedStops.length,5);
assert.equal([...printCard.matchAll(/class="note" aria-hidden="true"/g)].length,5);
assert.doesNotMatch(printCard,/<(?:script|canvas|iframe|form)\b/);
craftReading.open=true;
assert.deepEqual(a.communityWalk.stops.map(s=>s.id),['meadowbrook-crafts','riverbend-crafts','eldergrove-crafts','stonehearth-crafts','pines-crafts']);
assert.deepEqual(a.communityWalk.stops[0].point,a.villages.craftPlaces.find(p=>p.id==='meadow-loom'));
assert.deepEqual(a.communityWalk.stops.at(-1).point,a.whisperingPines.seats[0].approach);
for(const id of ['Progress','Next','Rewards','Ready','Filters'])assert($('#communityWalk'+id).hidden,id);
assert.equal($('#communityWalkStops').children.length,5);
const detour=a.communityWalk.stops[0].detour,market=a.villages.craftPlaces.find(p=>p.id==='meadow-market');
const detourPanel=$('#communityWalkDetour-meadowbrook-market'),detourButton=$('#communityWalkGo-meadowbrook-market'),detourGuide=$('#communityWalkDetourGuide-meadowbrook-market');
assert.equal(detour.point,market);
assert.match(card,/<details id="market-to-loom">/);
assert.equal(detourGuide.href,'/reports/village-craft-guide.html#market-to-loom');
assert(planner.route(a.communityWalk.stops[0].point,market).length);
assert(!detourPanel.open);detourButton.onclick();assert(a.communityWalk.isOpen);
detourPanel.open=true;detourButton.onclick();assert(!a.communityWalk.isOpen);
open();assert(!$('#communityWalkDetour-meadowbrook-market').open);
detourButton.onclick();assert(a.communityWalk.isOpen,'a previously rendered detour cannot trigger after reopening');

let start={x:2,z:28};
for(const [i,stop] of a.communityWalk.stops.entries()){
 const link=$('#communityWalkStopGuide-'+stop.id);
 assert.equal(link.href,'/reports/village-craft-guide.html#'+paperStops[i].id);
 assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener');
 assert.match(link.textContent,/without 3D \(new tab\)/);
 assert.equal(link.onclick,undefined);
 assert(!a.blocked(stop.point.x,stop.point.z));
 assert(planner.route(start,stop.point).length,stop.name);
 $('#communityWalkGo-'+stop.id).onclick();assert(!a.communityWalk.isOpen);
 open();assert.equal(a.communityWalk.route,'crafts');assert(!craftReading.open);start=stop.point;
}
$('#communityWalkRoute-community').onclick();
for(const id of ['Progress','Next','Rewards','Filters'])assert(!$('#communityWalk'+id).hidden,id);
$('#communityWalkClose').onclick();
assert(a.camera.position.equals(beforeCraft));
assert.equal(JSON.stringify(a.getState().rewards),craftProgress);
console.log('PASS: five connected Village Craft Trail stops with directions, retained selection, no reward tracking, and unchanged position/progress.');

open();$('#communityWalkRoute-photo').onclick();
assert.equal(a.communityWalk.route,'photo');
const framing=$('#communityWalkFraming'),framingLink=$('#communityWalkFramingLink');
assert(!framing.hidden&&!framing.open);
assert.equal(framingLink.href,'/reports/arts-sampler.html#photo-walk-views');
assert.equal(framingLink.target,'_blank');assert.equal(framingLink.rel,'noopener');
framing.open=true;
assert($('#communityWalk').children.some(node=>node.textContent?.includes('@AlexHM')));
const photoStops=a.communityWalk.stops;
const photoGuide=readFileSync('dist/reports/arts-sampler.html','utf8');
const photoList=photoGuide.match(/<dl id="photo-walk-stops">([\s\S]*?)<\/dl>/)[1];
const describedStops=[...photoList.matchAll(/<dt id="[^"]+">([^<]+)<\/dt><dd>([^<]+) <small>([^<]+)<\/small><\/dd>/g)].map(match=>match.slice(1));
assert.deepEqual(describedStops,photoStops.map(stop=>[stop.name,stop.description,stop.credit]));
assert.deepEqual(photoStops.map(stop=>stop.id),['photo-garden','photo-terrace','photo-bridge']);
assert.deepEqual(photoStops.map(stop=>stop.credit.split(' · ')[1]),['@lisachandler','@Jauregui9821','@ed033']);
for(const id of ['Progress','Next','Rewards','Ready','Filters'])assert($('#communityWalk'+id).hidden,id);
let previous={x:2,z:28};
for(const stop of photoStops){
 const link=$('#communityWalkStopGuide-'+stop.id);
 assert.equal(link.href,'/reports/arts-sampler.html#'+stop.id);
 assert(photoList.includes('<dt id="'+stop.id+'">'+stop.name+'</dt>'));
 assert.equal(link.rel,'noopener');assert.equal(link.target,'_blank');
 assert.match(link.textContent,/prompt \(new tab\)/);
 assert.equal(link.onclick,undefined);
 assert(!a.blocked(stop.point.x,stop.point.z));
 assert(planner.route(previous,stop.point).length,'Photo Walk reaches '+stop.name);
 $('#communityWalkGo-'+stop.id).onclick();assert(!a.communityWalk.isOpen);
 open();assert.equal(a.communityWalk.route,'photo');assert(!framing.open);previous=stop.point;
}
$('#communityWalkRoute-community').onclick();assert(framing.hidden);$('#communityWalkClose').onclick();
assert(a.camera.position.equals(beforeCraft));
assert.equal(JSON.stringify(a.getState().rewards),craftProgress);
console.log('PASS: Photo Walk offers three reachable, credited viewpoints with no automatic movement or reward tracking.');

open();$('#communityWalkRoute-square-loop').onclick();
assert.equal(a.communityWalk.route,'square-loop');
assert($('#communityWalk').children.some(node=>node.textContent?.includes('@elizabeths14')));
const loop=a.communityWalk.stops;
assert.deepEqual(loop.map(stop=>stop.id),['pace-stage','pace-terrace','pace-board']);
for(const {id} of loop){
 const link=$('#communityWalkStopGuide-'+id);
 assert.equal(link.href,'/reports/town-square-pace.html#'+id);
 assert.equal(link.target,'_blank');
 assert.equal(link.rel,'noopener');
 assert.equal(link.onclick,undefined);
}
for(const id of ['Progress','Next','Rewards','Ready','Filters'])assert($('#communityWalk'+id).hidden,id);
previous={x:2,z:28};
for(const stop of [...loop,loop[0]]){
 assert(!a.blocked(stop.point.x,stop.point.z));
 assert(planner.route(previous,stop.point).length,'Loop leg to '+stop.name);
 $('#communityWalkGo-'+stop.id).onclick();assert(!a.communityWalk.isOpen);
 open();assert.equal(a.communityWalk.route,'square-loop');previous=stop.point;
}
$('#communityWalkClose').onclick();
assert(a.camera.position.equals(beforeCraft));
assert.equal(JSON.stringify(a.getState().rewards),craftProgress);
open();
const rest=$('#communityWalkRest');
assert(!rest.open&&!rest.hidden);
const benches=[
 ['pace-stage',a.townSquare.seats[0]],
 ['pace-terrace',a.library.seats.find(s=>s.name==='Alexandria reading terrace bench')],
 ['pace-garden',a.townSquare.seats.find(s=>s.name==='Town Square garden bench')]
];
assert.equal(rest.children[1].children.length,4);
assert.match(rest.children[1].children[3].textContent,/Hydration Station.*@cocovinny \(page 11\)/);
const sign=a.scene.getObjectByName('Hydration Station sign'),garden=benches[2][1];
assert(sign);assert.equal(sign.position.z,garden.z);
assert(sign.position.x>garden.x&&sign.position.x<garden.x+.45);
assert(sign.geometry.parameters.width<3&&sign.geometry.parameters.height<.8);
assert(!a.blocked(garden.approach.x,garden.approach.z));

let oldBench;
for(const [i,[id,seat]] of benches.entries()){
 assert(planner.route(loop[i].point,seat.approach).length,'bench detour from '+loop[i].name);
 const button=$('#communityWalkBench-'+id);
 assert.equal(button.textContent,'Walk to '+seat.name);
 button.onclick();assert(a.communityWalk.isOpen,'collapsed rest controls stay inactive');
 rest.open=true;button.onclick();assert(!a.communityWalk.isOpen);
 open();assert(!rest.open);oldBench=button;
}
const outings=$('#communityWalkOutings');
assert(!outings.hidden&&!outings.open);
const legs=[
 [loop[0].name,benches[0][1].name],
 [loop[0].name,loop[1].name],
 [loop[0].name,loop[2].name,benches[2][1].name]
];
assert.deepEqual(outings.children[2].children.map(section=>section.children[0].textContent),
 ['Pause by the stage','Walk to a reading seat','Visit the board and rest nearby']);
let oldOuting;
for(const [i,names] of legs.entries())for(const [j,name] of names.entries()){
 const button=$('#communityWalkOuting-'+i+'-'+j);
 assert.equal(button.textContent,'Walk to '+name);
 button.onclick();assert(a.communityWalk.isOpen);
 outings.open=true;button.onclick();assert(!a.communityWalk.isOpen);
 open();assert(!outings.open);oldOuting=button;
}
$('#communityWalkRoute-photo').onclick();assert(rest.hidden&&outings.hidden);
oldOuting.onclick();assert(a.communityWalk.isOpen,'stale outing cannot redirect another walk');
oldBench.onclick();assert(a.communityWalk.isOpen,'stale bench cannot redirect another walk');
$('#communityWalkClose').onclick();
assert(!a.seating.active);
assert(a.camera.position.equals(beforeCraft));
assert.equal(JSON.stringify(a.getState().rewards),craftProgress);
console.log('PASS: three accessible stops plus the return leg, credited loop, retained directions and unchanged progress and viewpoint.');

const scoutStart=a.camera.position.clone(),scoutProgress=JSON.stringify(a.getState().rewards);
open();$('#communityWalkRoute-og-scout').onclick();
assert.equal(a.communityWalk.route,'og-scout');
const scout=a.communityWalk.stops;
assert.deepEqual(scout.map(s=>s.id),['og-scout-stage','og-scout-board','og-scout-studio']);
assert.deepEqual(scout.map(s=>s.point),[a.townSquare.stagePoint,a.townSquare.boardPoint,a.townSquare.podcast.point]);
assert.match(scout[2].credit,/@tytomiwa, page 11/);
assert(!$('#communityWalkReading').hidden&&!$('#communityWalkReading').open);
assert.equal($('#communityWalkReadingLink').href,'/reports/og-walks-studio.html#scout-card');
const scoutGuide=readFileSync('dist/reports/og-walks-studio.html','utf8');
const scoutList=scoutGuide.match(/<ol id="scout-card-stops">([\s\S]*?)<\/ol>/)[1];
const cueCards=[...scoutList.matchAll(/<li><b>([^<]+)<\/b><p>([^<]+)<\/p><\/li>/g)];
assert.deepEqual(cueCards.map(([,name])=>name),scout.map(stop=>stop.name));
cueCards.forEach(([,name,cue],i)=>assert(scout[i].description.startsWith(cue),name));
assert.match(scoutGuide,/<b>Optional pause:<\/b> Town Square stage bench/);
assert.match(scoutGuide,/@lisachandler.*@tytomiwa \(page 11\)/);
assert.doesNotMatch(scoutGuide,/<(?:script|form|audio|video)\b/);
for(const id of ['Progress','Next','Rewards','Ready','Filters'])assert($('#communityWalk'+id).hidden,id);
let last={x:0,z:30};
for(const stop of scout){
 assert(!a.blocked(stop.point.x,stop.point.z));
 assert(planner.route(last,stop.point).length,stop.name);
 last=stop.point;
 $('#communityWalkGo-'+stop.id).onclick();assert(!a.communityWalk.isOpen);
 open();assert.equal(a.communityWalk.route,'og-scout');
}
assert(!rest.open&&!rest.hidden);rest.open=true;
$('#communityWalkBench-og-scout-rest').onclick();assert(!a.communityWalk.isOpen);
assert(a.camera.position.equals(scoutStart));assert.equal(JSON.stringify(a.getState().rewards),scoutProgress);
console.log('PASS: OG scouting connects three published stops and a bench, with no automatic movement or saved rewards.');

const nightStart=a.camera.position.clone(),nightProgress=JSON.stringify(a.getState());
open();$('#communityWalkRoute-evening-lights').onclick();
assert.equal(a.communityWalk.route,'evening-lights');
const evening=a.communityWalk.stops;
assert.deepEqual(evening.map(s=>s.point),a.fireflyBenches.seats.map(s=>s.approach));
assert.deepEqual(evening.map(s=>s.id),['evening-woodland','evening-clearing','evening-homes']);
const eveningPage=readFileSync(new URL('../dist/reports/evening-lights-walk.html',import.meta.url),'utf8');
assert.deepEqual([...eveningPage.matchAll(/<h2 id="[^"]+">[1-3]\. ([^<]+)<\/h2>/g)].map(x=>x[1]),evening.map(s=>s.name));
assert.match(eveningPage,/@Cooprativeos[^<]*page 15/);
assert.doesNotMatch(eveningPage,/<(?:script|form|iframe)\b/);
assert(!$('#communityWalkReading').open&&!$('#communityWalkReading').hidden);
assert.equal($('#communityWalkReadingLink').href,'/reports/evening-lights-walk.html');
for(const id of ['woodland','clearing','homes']){
 const link=$('#communityWalkStopGuide-evening-'+id);
 assert.equal(link.href,'/reports/evening-lights-walk.html#'+id);
 assert.equal(link.target,'_blank');
 assert.equal(link.rel,'noopener');
 assert.equal(link.onclick,undefined);
}
for(const id of ['Progress','Next','Rewards','Ready','Filters'])assert($('#communityWalk'+id).hidden,id);
for(const stop of evening){
 for(const other of evening.filter(s=>s!==stop))assert(planner.route(other.point,stop.point).length,stop.name);
 assert(!a.blocked(stop.point.x,stop.point.z));
 $('#communityWalkGo-'+stop.id).onclick();assert(!a.communityWalk.isOpen);
 open();assert.equal(a.communityWalk.route,'evening-lights');
}
$('#communityWalkClose').onclick();
assert(a.camera.position.equals(nightStart));assert(!a.seating.active);
assert.equal(JSON.stringify(a.getState()),nightProgress);
console.log('PASS: all six directed firefly-bench legs, text guide parity, no auto-sit or lighting, and unchanged visitor progress.');

const onwardNames = ['Town Square stage','Meadowbrook weaving table','Bluewater Terrace','Woodland Lantern Circle','Great Elder Tree'];
for (const [i, stop] of a.tram.stops.entries()) {
 a.camera.position.set(stop.x+2.2,1.75,stop.z); frame();
 const start=a.camera.position.clone(), saved=JSON.stringify(a.getState().rewards);
 a.tram.open();
 const onward=$('#tramOnward'), walk=$('#tramOnwardWalk');
 assert.equal(walk.textContent,'Walk to '+onwardNames[i]);
 walk.onclick();assert(a.tram.isOpen);
 onward.open=true;walk.onclick();frame();
 assert(!a.tram.isOpen&&!a.tram.active);assert(a.camera.position.equals(start));
 assert($('#guide').textContent.includes(onwardNames[i]));
 assert.equal(JSON.stringify(a.getState().rewards),saved);
}
console.log('PASS: all five tram platforms offer the named onward walk without boarding, moving, or awarding progress.');
