import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STATIONS} from '../dist/rewards-core.js';
import {installParkMap} from '../dist/park-map.js';

const nodes=new Map();
function element(){return {children:[],get firstElementChild(){return this.children[0]??null},style:{},attributes:{},classList:{toggle(){}},set id(v){nodes.set('#'+v,this)},append(...items){for(const item of items)item.parentElement=this;this.children.push(...items)},replaceChildren(...items){this.children=items},setAttribute(k,v){this.attributes[k]=v},remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(item=>item!==this);},focus(){document.activeElement=this},showModal(){this.open=true},close(){this.open=false}};}
globalThis.document={head:element(),body:element(),createElement:element,querySelector(s){if(!nodes.has(s))nodes.set(s,element());return nodes.get(s)}};
const $=s=>document.querySelector(s);
let state={visits:0,points:0,claims:[],done:[]},paused=0,guided=null;
let walk=null;const recreationPlaces=[];
let rideState=null,rideReads=0;
const map=installParkMap({readSafari:()=>{rideReads++;return rideState;},pause:()=>paused++,guideTo:id=>guided=id,guideToPoint:p=>walk=p,rewards:()=>state,destinations:()=>[{id:'scenic-test',name:'Forest bench',kind:'Scenic seating',x:0,z:20},...recreationPlaces]});
const drawing=$('#mapDrawing');let drawingWrites=0;
Object.defineProperty(drawing,'innerHTML',{set(){drawingWrites++;this.children=[]}});
const rows=()=>$('#mapLocations').children;
map.open();$('#mapCollectRewards').onclick();
assert.equal(rows().length,STATIONS.length);
assert.equal($('#mapCollectRewards').attributes['aria-pressed'],'true');
assert.equal(state.points,0);
state.claims=STATIONS.map(s=>s.id+':arrival');state.visits=STATIONS.length;
map.open();assert.equal(rows().length,0);
assert($('#mapSearchCount').textContent.includes('Complete more activities'));
const first=STATIONS[0];state.done=[first.task.id];
map.open();assert.equal(rows().length,1);
assert(rows()[0].children[1].textContent.includes('Task ready'));
$('#mapSearch').value='nonexistent-place';$('#mapSearch').oninput();assert.equal(rows().length,0);assert($('#mapSearchCount').textContent.includes('No rewards match'));
$('#mapSearch').value=first.name;$('#mapSearch').oninput();assert.equal(rows().length,1);
rows()[0].onclick();assert.equal(guided,first.id);assert(!map.isOpen);assert.equal(state.points,0);assert(!state.claims.includes(first.id+':task'));
state.claims.push(first.id+':task');map.open();assert.equal(rows().length,0);
$('#mapScenicSeats').onclick();assert.equal(rows().length,1);assert.equal($('#mapCollectRewards').attributes['aria-pressed'],'false');
$('#mapCollectRewards').onclick();$('#mapSearchClear').onclick();assert.equal(rows().length,STATIONS.length);
$('#mapCollectRewards').onclick();$('#mapView'+'safari').onclick();assert($('#mapSearchBox').hidden);$('#mapView'+'courtyard').onclick();assert.equal(rows().length,0);
map.open();assert.equal(rows().length,0);assert.equal($('#mapCollectRewards').attributes['aria-pressed'],'true');assert(paused>0);
// Distance ordering follows the visitor, preserves station marker numbers, and never mutates rewards.
state={visits:0,points:0,claims:[],done:[]};
for(const target of [STATIONS[0],STATIONS.at(-1)]){
 map.update({x:target.x,z:target.z,yaw:0});map.open();
 assert(rows()[0].children[0].textContent.endsWith(target.name));
 assert(rows()[0].children[0].textContent.startsWith((STATIONS.indexOf(target)+1)+'.'));
 assert(rows()[0].children[1].textContent.startsWith('About 0 m away'));
 const distances=rows().map(row=>Number(row.children[1].textContent.match(/About (\d+) m/)[1]));
 assert(distances.every((d,i)=>!i||d>=distances[i-1]));
 rows()[0].onclick();assert.equal(guided,target.id);assert.equal(state.points,0);
}
map.update({x:0,z:17,yaw:0});map.open();$('#mapScenicSeats').onclick();assert(rows()[0].children[1].textContent.includes('About 3 m away'));
console.log('PASS: nearest-first rewards, current-position refresh, stable station numbers, direct distance labels and scenic seating distances.');
console.log('PASS: arrival and ready-task filtering, claimed/unfinished exclusions, search and empty states, scenic/reset/safari compatibility, guidance and unchanged rewards.');

const search=$('#mapSearch');map.open();assert.equal(search.value,'scenic');assert.equal(rows().length,1);assert.equal($('#mapSearch'),search);
search.value='missing destination';search.oninput();$('#mapClose').onclick();map.open();assert.equal(search.value,'missing destination');assert.equal(rows().length,0);assert($('#mapSearchCount').textContent.includes('clear the search'));
$('#mapSearchClear').onclick();assert.equal(document.activeElement,search);assert.equal(rows().length,STATIONS.length);assert.equal(search.value,'');
$('#mapScenicSeats').onclick();rideState={active:true,stop:0,phase:'stop'};
const readsBeforeRide=rideReads;
for(let i=0;i<240;i++)map.update({x:60,z:-24,yaw:0});
assert.equal(rideReads,readsBeforeRide,'closed frames do not read ride state');
map.open();assert.equal(rideReads,readsBeforeRide+1);
assert.match($('#mapSummary').textContent,/This safari: 1 \/ 6 habitats reached/);
for(let i=0;i<30;i++)map.update({x:60,z:-24,yaw:i/100});
assert.equal(rideReads,readsBeforeRide+1,'position updates do not copy ride state');assert($('#mapSearchBox').hidden);assert.equal(search.value,'scenic');assert.equal(rows().length,6);
const fieldPage=readFileSync(new URL('../dist/reports/safari-field-guide.html',import.meta.url),'utf8');
const fieldAnchors=[...fieldPage.matchAll(/<section id="([a-z]+)"><h2>/g)].map(m=>m[1]);
assert.deepEqual(rows().map(row=>row.children[2].href),fieldAnchors.map(id=>'/reports/safari-field-guide.html#'+id));
assert(rows().every(row=>row.children[2].target==='_blank'&&row.children[2].rel==='noopener'&&row.children[2].onclick===undefined));

rideState={active:false};map.update({x:0,z:10,yaw:0});map.open();assert(!$('#mapSearchBox').hidden);assert.equal(search.value,'scenic');assert.equal(rows().length,1);assert(rows()[0].children[1].textContent.includes('About 10 m away'));
$('#mapCollectRewards').onclick();assert.equal($('#mapSearchClear').textContent,'Clear search and filter');$('#mapSearchClear').onclick();assert.equal($('#mapCollectRewards').attributes['aria-pressed'],'false');assert($('#mapSearchClear').hidden);
console.log('PASS: retained query/filter and empty search, explicit clear/focus, unchanged input, safari auto-view and refreshed distances after returning.');

map.open();$('#mapCraftActivities').onclick();assert.equal(search.value,'craft activity');assert.equal($('#mapCraftActivities').attributes['aria-pressed'],'true');assert.equal($('#mapCollectRewards').attributes['aria-pressed'],'false');assert.equal(rows().length,0);$('#mapScenicSeats').onclick();assert.equal($('#mapCraftActivities').attributes['aria-pressed'],'false');$('#mapCraftActivities').onclick();$('#mapSearchClear').onclick();assert.equal(search.value,'');assert.equal($('#mapCraftActivities').attributes['aria-pressed'],'false');assert.equal(document.activeElement,search);console.log('PASS craft shortcut query, pressed state, no-result state, switching shortcuts and clear focus.');

const card=$('#mapBowling'),aim=$('#bowlingAim'),roll=$('#bowlingRoll'),restart=$('#bowlingRestart'),status=$('#bowlingStatus');
const paperLink=$('#bowlingPaper');
assert.equal(paperLink.parentElement,card,'paper link stays inside the optional card');
assert.equal(paperLink.target,'_blank');assert.equal(paperLink.rel,'noopener');
assert.equal(paperLink.href,'/reports/bowling-practice.html');
const paper=readFileSync(new URL('../dist'+paperLink.href,import.meta.url),'utf8');
const rowsOnPaper=[...paper.matchAll(/<th scope="row">(Left|Center|Right)<\/th><td>([\d, ]+)<\/td>/g)];
assert.deepEqual(rowsOnPaper.map(([,name,pins])=>name+' · '+pins),aim.children.map(o=>o.textContent));
assert.match(paper,/@mariromero22 in the historical inventory \(page 10\)/);
assert.equal([...paper.matchAll(/<details><summary>/g)].length,3);
const optionalRackModule='<script type="module" src="bowling-practice.js"></script>';
assert(paper.includes(optionalRackModule));
assert.doesNotMatch(paper.replace(optionalRackModule,''),/<script\b|<form\b/);
const saved=JSON.stringify(state),priorGuidance=guided;
card.open=true;roll.onclick();aim.value='Left';roll.onclick();
assert.match(status.textContent,/Rolls: 2 of 2. Standing pins: 6, 9, 10\./);
assert.equal(document.activeElement,restart);assert(roll.disabled);
const end=status.textContent;roll.onclick();assert.equal(status.textContent,end);
restart.onclick();assert.equal(document.activeElement,aim);roll.onclick();roll.onclick();
assert.match(status.textContent,/No more pins fell.*Standing pins: 4, 6, 7, 8, 9, 10/);
assert.match(paper,/Pins 4, 6, 7, 8, 9, 10 are still standing/);
for(const [first,second] of [['Left','Right'],['Right','Left'],['Center','Right'],['Center','Left']]){
 restart.onclick();aim.value=first;roll.onclick();aim.value=second;roll.onclick();
 assert(status.textContent.includes(first==='Center'?(second==='Right'?'Standing pins: 4, 7, 8.':'Standing pins: 6, 9, 10.'):'Standing pins: 1, 5.'));
}
assert.match(paper,/Left and Right leave only 1 and 5/);
assert.match(paper,/Eight pins/);
card.open=false;card.ontoggle();card.open=true;aim.value='Right';roll.onclick();
assert.match(status.textContent,/Rolls: 1 of 2. Standing pins: 1, 2, 4, 5, 7, 8/);
$('#mapClose').onclick();map.open();assert.equal(card.open,false);
assert.match(status.textContent,/Rolls: 0 of 2. Standing pins: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10/);
assert.equal(JSON.stringify(state),saved);assert.equal(guided,priorGuidance);
console.log('PASS: bowling overlap, misses, two-roll limit, reset, focus targets, map reopen and unchanged rewards/guidance.');

recreationPlaces.push({id:'display',name:'Riverside display',kind:'Craft activity',keywords:'fishing recreation',x:1,z:2});
function find(term){search.value=term;search.oninput();}
find('bowling');assert.equal(rows().length,1);assert.match($('#mapSearchCount').textContent,/1 activity to play/);
const selected=map.selected;rows()[0].onclick();
assert(map.isOpen&&card.open);assert.equal(document.activeElement,$('#bowlingOpener'));assert.equal(walk,null);assert.equal(map.selected,selected);
find('recreation');assert.equal(rows().length,2);assert.match($('#mapSearchCount').textContent,/1 walking destination and 1 activity/);
find('fishing');assert.equal(rows().length,1);rows()[0].onclick();assert(!map.isOpen);assert.deepEqual(walk,{x:1,z:2,name:'Riverside display'});
map.open();$('#mapCollectRewards').onclick();find('bowling');assert.equal(rows().length,0);assert.equal(JSON.stringify(state),saved);
console.log('PASS: play here versus walking directions, mixed count, tabletop focus, reward-only exclusion and unchanged progress.');

state={visits:0,points:0,claims:[],done:[]};map.open();
const mapWrites=drawingWrites,markers=[...drawing.children],firstMarker=markers.find(m=>m.textContent==='1');
assert.deepEqual(markers.map(m=>Number(m.textContent)),STATIONS.map((_,i)=>i+1));
search.value='nothingmatches';search.oninput();
assert.equal(drawingWrites,mapWrites);assert.deepEqual(drawing.children,markers);
assert(markers.every(m=>m.hidden));const oldGuide=guided;firstMarker.onclick();assert.equal(guided,oldGuide);
search.value=STATIONS[0].name;search.oninput();
assert.equal(drawingWrites,mapWrites);assert(drawing.children.includes(firstMarker));assert(!firstMarker.hidden);
firstMarker.onclick();assert.equal(guided,STATIONS[0].id);assert(!map.isOpen);
map.open();$('#mapViewsafari').onclick();assert.equal(drawingWrites,mapWrites+1);assert.equal(drawing.children.length,6);
$('#mapViewcourtyard').onclick();assert.equal(drawingWrites,mapWrites+2);
assert(!drawing.children.includes(firstMarker));
console.log('PASS: search and reopening reuse map artwork and markers; hidden markers are inert; changing map view redraws once.');

const orientation=$('#mapOrientation'),orientationInfo=$('#mapOrientationInfo');
guided=null;walk=null;
map.open();assert.equal(orientation.open,false);
const landmark=STATIONS[0];
map.update({x:landmark.x,z:landmark.z,yaw:0});
orientation.open=true;orientation.ontoggle();
assert.match(orientationInfo.textContent,/Facing north/);
assert(orientationInfo.textContent.includes(landmark.name+' · less than 1 m away'));
map.update({x:landmark.x,z:landmark.z,yaw:-Math.PI/2});
assert.match(orientationInfo.textContent,/Facing east/);
map.update({x:landmark.x,z:landmark.z,yaw:Math.PI/2});
assert.match(orientationInfo.textContent,/Facing west/);
const bearings=['north','northeast','east','southeast','south','southwest','west','northwest'];
for(const [i,bearing] of bearings.entries()){
 const angle=i*Math.PI/4;
 map.update({x:landmark.x-2*Math.sin(angle),z:landmark.z+2*Math.cos(angle),yaw:Math.PI/2});
 assert.match(orientationInfo.textContent,/Facing west/);
 assert(orientationInfo.textContent.includes(landmark.name+' · about 2 m '+bearing+' in a straight line.'));
}
map.update({x:landmark.x+.2,z:landmark.z,yaw:0});
assert.match(orientationInfo.textContent,/less than 1 m away/);
assert.equal(guided,null,'compass bearings do not start a route');
map.update({x:90,z:-30,yaw:0});
assert.match(orientationInfo.textContent,/Outside the park map/);
$('#mapViewsafari').onclick();assert(orientation.hidden);assert.equal(orientation.open,false);
$('#mapViewcourtyard').onclick();assert(!orientation.hidden);assert.equal(orientation.open,false);
assert.equal(guided,null);assert.equal(walk,null);
const orientGo=$('#mapOrientationGo');
orientGo.onclick();assert.equal(guided,null,'collapsed orientation cannot choose a route');
orientation.open=true;orientation.ontoggle();assert(orientGo.hidden);
orientGo.onclick();assert.equal(guided,null,'out of bounds cannot choose a route');
const nearer=STATIONS[1];
map.update({x:nearer.x,z:nearer.z,yaw:0});
assert.equal(orientGo.textContent,'Walk to '+nearer.name);assert(!orientGo.hidden);
assert.equal(guided,null);
$('#mapViewsafari').onclick();orientGo.onclick();assert.equal(guided,null,'Safari cannot choose a park landmark');
$('#mapViewcourtyard').onclick();orientation.open=true;orientation.ontoggle();
orientGo.onclick();assert.equal(guided,nearer.id);assert.equal(map.selected,nearer.id);assert(!map.isOpen);
guided=null;orientGo.onclick();assert.equal(guided,null,'closed map cannot choose a route');
map.open();
console.log('PASS: optional map text orientation follows heading and nearest landmark; only explicit in-bounds selection starts a route.');

$('#mapClose').onclick();
const arrow=$('#mapVisitor');let transforms=0,currentTransform=arrow.style.transform;
Object.defineProperty(arrow.style,'transform',{get:()=>currentTransform,set:value=>{currentTransform=value;transforms++;}});
map.update({x:4,z:22,yaw:-Math.PI/2});
map.update({x:7,z:24,yaw:Math.PI/2});
assert.equal(transforms,0,'closed map does not redraw the arrow');
map.open();assert.equal(transforms,1);assert.match(arrow.style.transform,/rotate\(-90deg\)/);
assert.equal(arrow.style.left,((7+63)/118)*100+'%');
map.update({x:7,z:24,yaw:Math.PI/2});assert.equal(transforms,1,'unchanged heading and position do not repaint');
$('#mapViewsafari').onclick();assert.equal(transforms,2);assert(arrow.hidden);
$('#mapViewcourtyard').onclick();assert.equal(transforms,3);assert(!arrow.hidden);
$('#mapClose').onclick();
console.log('PASS: closed map retains the latest position without DOM writes; opening and switching map views refresh the arrow.');

const localStation=STATIONS[0];
const local={id:'near-walk',name:'Near walk',kind:'Rest stop',keywords:'rewards',x:localStation.x+.1,z:localStation.z};
const far={id:'far-walk',name:'Far walk',kind:'Rest stop',keywords:'rewards',x:localStation.x+1000,z:localStation.z};
recreationPlaces.push(far,local);
map.update({x:localStation.x,z:localStation.z,yaw:0});map.open();$('#mapSearchClear').onclick();find('rewards');
assert.equal(rows().length,STATIONS.length+2);
assert.match(rows()[0].children[0].textContent,new RegExp('^1\\. '+localStation.name));
assert.equal(rows()[1].children[0].textContent,'Near walk');
assert.equal(rows().at(-1).children[0].textContent,'Far walk');
assert.match($('#mapSearchCount').textContent,/nearest first by straight-line distance/);
rows()[1].onclick();assert.equal(walk.name,'Near walk');assert(!map.isOpen);
map.update({x:far.x,z:far.z,yaw:0});map.open();
assert.equal(rows()[0].children[0].textContent,'Far walk','reopening uses the latest visitor position');
find('');
assert.deepEqual(rows().map(row=>row.children[0].textContent),STATIONS.map((s,i)=>(i+1)+'. '+s.name));
console.log('PASS: map search interleaves nearby stations and other destinations while unfiltered station order stays intact.');

const jump=$('#mapResultsJump');
const pressEnter=(options={})=>{
 let prevented=false;
 search.onkeydown({key:'Enter',...options,preventDefault(){prevented=true}});
 return prevented;
};
const beforeJump={guided,walk,selected:map.selected,progress:JSON.stringify(state)};
assert(jump.hidden,'unfiltered map does not show a search-results shortcut');
search.focus();find('scenic');
assert(!jump.hidden);assert.equal(document.activeElement,search,'typing keeps focus in the field');
assert.equal(pressEnter({isComposing:true}),false);assert.equal(document.activeElement,search);
const scenicResult=rows()[0], scenicStatus=$('#mapSearchCount').textContent;
search.oncompositionstart();search.value='bowl';
search.oninput({isComposing:true});
assert.equal(rows()[0],scenicResult);assert.equal($('#mapSearchCount').textContent,scenicStatus);
search.oninput();assert.equal(rows()[0],scenicResult,'the composition flag guards input even without an event flag');
assert.equal(pressEnter(),false);jump.onclick();assert.equal(document.activeElement,search);
search.value='bowling';search.oncompositionend();
const committedResult=rows()[0];
assert.equal(committedResult,$('#mapPlayBowling'));
search.oninput({isComposing:false});assert.equal(rows()[0],committedResult,'final input with the same text does not rebuild');
assert.equal(document.activeElement,search);
assert(pressEnter());assert.equal(document.activeElement,rows()[0]);assert(map.isOpen);
find('bowling');jump.onclick();
assert.equal(document.activeElement,rows()[0]);assert.equal(rows()[0],$('#mapPlayBowling'));assert(!card.open);
find('missing destination');search.focus();assert(jump.hidden);assert.equal(pressEnter(),false);jump.onclick();
assert.equal(document.activeElement,search);
$('#mapCollectRewards').onclick();assert(!jump.hidden);jump.onclick();assert.equal(document.activeElement,rows()[0]);
$('#mapViewsafari').onclick();assert(jump.hidden);assert.equal(pressEnter(),false);
$('#mapViewcourtyard').onclick();assert(!jump.hidden);
$('#mapClose').onclick();assert.equal(pressEnter(),false);
assert.deepEqual({guided,walk,selected:map.selected,progress:JSON.stringify(state)},beforeJump);
console.log('PASS: explicit map result focus for search, rewards and bowling, with no automatic route, activity or progress change.');

const realHypot=Math.hypot;
let landmarkChecks=0;
Math.hypot=(...args)=>{landmarkChecks++;return realHypot(...args);};
try{
 map.open();landmarkChecks=0;
 map.update({x:landmark.x+0.1,z:landmark.z,yaw:0});
 assert.equal(landmarkChecks,0,'collapsed orientation does not scan stations');
 orientation.open=true;orientation.ontoggle();
 assert.equal(landmarkChecks,STATIONS.length);
 for(let i=0;i<240;i++)map.update({x:landmark.x+0.1,z:landmark.z,yaw:i*Math.PI/2});
 assert.equal(landmarkChecks,STATIONS.length,'turning and stationary frames reuse position-only station distances');
 map.update({x:landmark.x+0.1,z:landmark.z,yaw:-Math.PI/2});
 assert.match(orientationInfo.textContent,/Facing east/);
 assert.equal(orientGo.textContent,'Walk to '+landmark.name);
 map.update({x:90,z:-30,yaw:0});
 assert(orientGo.hidden);assert.match(orientationInfo.textContent,/Outside/);
 map.update({x:nearer.x,z:nearer.z,yaw:0});
 assert.equal(landmarkChecks,2*STATIONS.length);
 assert.equal(orientGo.textContent,'Walk to '+nearer.name);
 orientation.open=false;orientation.ontoggle();assert(orientGo.hidden);
 orientation.open=true;orientation.ontoggle();assert(!orientGo.hidden);
 assert.equal(landmarkChecks,2*STATIONS.length);
 orientGo.onclick();assert.equal(guided,nearer.id);assert(!map.isOpen);
 assert.equal(landmarkChecks,2*STATIONS.length);
}finally{Math.hypot=realHypot;}
console.log('PASS: map compass reuses nearest landmark during 240 stationary or turning updates, refreshes on position change, and keeps route selection explicit.');

$('#mapSearchClear').onclick();
recreationPlaces.push(
 {id:'cafe-test',name:'Lisa’s Café (West Terrace)',kind:'Food',x:3,z:4});
for(const [query,match] of [
 ['Roasted · Crown Palace','Roasted · Krown Palace'],
 ['“ROASTED”—KROWN PALACE','Roasted · Krown Palace'],
 ["Lisa's Cafe (West Terrace)",'Lisa’s Café (West Terrace)'],
 ['terrace / cafe','Lisa’s Café (West Terrace)']
]){
 find(query);
 assert.deepEqual(rows().map(row=>row.children[0].textContent.replace(/^\d+\. /,'')),[match]);
}
find('Roasted · West Terrace');assert.equal(rows().length,0);
find('... — ()');assert.equal(rows().length,STATIONS.length);
assert(!$('#mapSearchClear').hidden);
$('#mapSearchClear').onclick();assert.equal(document.activeElement,search);
console.log('PASS: pasted destination punctuation, accent and spelling aliases, all-word matching and punctuation-only reset.');

map.open();find('scenic');
const oldRow=$('#mapGo-scenic-test');
const oldMarker=drawing.children.find(node=>node.attributes['aria-label']==='Forest bench. Walking directions');
assert(oldMarker);
const noRoute=()=>assert.deepEqual({guided,walk,selected:map.selected},previousSelection);
const previousSelection={guided,walk,selected:map.selected};
find('bowling');const oldBowling=$('#mapPlayBowling');
oldRow.onclick();oldMarker.onclick();noRoute();assert(map.isOpen);
find(STATIONS[0].name);const oldStation=$('#mapGo-'+STATIONS[0].id);
oldBowling.onclick();assert(!card.open);noRoute();
$('#mapViewsafari').onclick();const safariEntrance=$('#mapSafariEntrance');
oldStation.onclick();noRoute();assert(map.isOpen);
$('#mapViewcourtyard').onclick();safariEntrance.onclick();noRoute();
const station=$('#mapGo-'+STATIONS[0].id);
$('#mapClose').onclick();station.onclick();noRoute();
map.open();station.onclick();noRoute();
const current=$('#mapGo-'+STATIONS[0].id);
current.disabled=true;current.onclick();noRoute();assert(map.isOpen);
current.disabled=false;current.onclick();assert.equal(guided,STATIONS[0].id);assert(!map.isOpen);
map.open();$('#mapViewsafari').onclick();$('#mapSafariEntrance').onclick();assert.equal(guided,'safari');assert(!map.isOpen);
console.log('PASS: replaced, closed and disabled map actions are inert; current routes and Safari directions still work.');

const mapDialog=$('#parkMap'),menuButton=$('#parkMenuToggle'),launcher=$('#mapButton'),closeButton=$('#mapClose');
mapDialog.contains=node=>node===closeButton;
for(const former of [document.body,launcher,closeButton]){
 map.open();former.focus();
 closeButton.onclick();mapDialog.onclose();
 assert.equal(document.activeElement,menuButton);
}
const unrelated=$('#night');
map.open();closeButton.onclick();unrelated.focus();mapDialog.onclose();
assert.equal(document.activeElement,unrelated,'Keep focus that has already moved somewhere useful');
map.open();closeButton.onclick();map.open();unrelated.focus();mapDialog.onclose();
assert.equal(document.activeElement,unrelated,'Ignore a delayed close when the map has reopened');
closeButton.onclick();
const otherDialog=$('dialog[open]');otherDialog.open=true;document.body.focus();mapDialog.onclose();
assert.equal(document.activeElement,document.body,'Leave a newly opened dialog alone');
otherDialog.open=false;
console.log('PASS: keyboard focus returns to the visible menu after map dismissal without overriding new focus or another dialog.');
