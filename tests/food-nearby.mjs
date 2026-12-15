import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installFoodGuide} from '../dist/food-guide.js';
import {roastedMenu,roastedReturnPoint} from '../dist/rewards.js';
const nodes=new Map();function el(){return {children:[],attributes:{},focus(){document.activeElement=this},set id(v){nodes.set('#'+v,this)},append(...v){this.children.push(...v)},replaceChildren(...v){this.children=v},setAttribute(k,v){this.attributes[k]=v},showModal(){this.open=true},close(){this.open=false}};}
globalThis.document={head:el(),body:el(),createElement:el,querySelector(s){if(!nodes.has(s))nodes.set(s,el());return nodes.get(s)}};
let position={x:0,z:0},destination=null,pauses=0;
const lounge={id:'test',name:'Garden Rest',snack:'Oat bites',souvenir:'Flower charm',x:1,z:0},lounges={spots:[lounge]};
const guide=installFoodGuide({roastedReturnPoint,roastedMenu,pause:()=>pauses++,guideTo:p=>destination=p,lounges,getPosition:()=>position}),$=s=>document.querySelector(s),open=()=>$('#foodGuideButton').onclick(),names=()=>$('#foodGuidePlaces').children.map(n=>n.children?.[0]?.textContent);
open();assert.equal(names()[0],'Lisa’s Coffee Shop');$('#foodGuideNearest').onclick();assert.equal(names()[0],'Garden Rest');assert($('#foodGuideCount').textContent.endsWith('nearest first'));assert.equal($('#foodGuideNearest').attributes['aria-pressed'],'true');assert(!$('#foodGuideOrderNote').hidden);
const search=$('#foodGuideSearch');search.value='roast';search.oninput();assert.deepEqual(names(),['Roasted · Krown Palace']);$('#foodGuideGo-roasted').onclick();assert.deepEqual(destination,{x:0,z:-86.5,name:'Roasted · Krown Palace'});assert(!guide.isOpen);assert.deepEqual(position,{x:0,z:0});
position={x:34,z:-56.3};open();assert.equal(search.value,'roast');assert.deepEqual(names(),['Roasted · Krown Palace']);assert(!$('#foodGuideClear').hidden);$('#foodGuideClear').onclick();assert.equal(document.activeElement,search);assert($('#foodGuideClear').hidden);assert.equal(names()[0],'Circus popcorn stand');assert.equal(search.value,'');assert.equal($('#foodGuideSearch'),search);search.value='zzzz';search.oninput();assert($('#foodGuideCount').textContent.startsWith('0 places'));$('#foodGuideClose').onclick();open();assert.equal(search.value,'zzzz');assert($('#foodGuideCount').textContent.startsWith('0 places'));$('#foodGuideClear').onclick();$('#foodGuideNearest').onclick();assert.equal(names()[0],'Lisa’s Coffee Shop');assert($('#foodGuideOrderNote').hidden);
const distanceTexts=()=>$('#foodGuidePlaces').children.flatMap(card=>card.children.filter(n=>n.textContent?.includes('straight-line distance')).map(n=>n.textContent));
function checkWalkNames(){const labels=[];for(const card of $('#foodGuidePlaces').children){const name=card.children[0].textContent,button=card.children.find(n=>n.textContent===(name==='Roasted · Krown Palace'?'Walk to the food counter':'Walk here'));assert(button);assert.equal(button.attributes['aria-label'],name==='Roasted · Krown Palace'?'Walk to the Roasted food counter':'Walk to '+name);labels.push(button.attributes['aria-label']);}assert.equal(new Set(labels).size,labels.length);}
checkWalkNames();
assert.deepEqual(distanceTexts(),[],'default order stays compact');
$('#foodGuideNearest').onclick();assert.equal($('#foodGuideDistance-popcorn').textContent,'About 0 m away · straight-line distance');
checkWalkNames();search.value='garden rest';search.oninput();checkWalkNames();assert.equal($('#foodGuideGo-lounge-test').attributes['aria-label'],'Walk to Garden Rest');$('#foodGuideClear').onclick();
position={x:34,z:-46.3};$('#foodGuideClose').onclick();open();assert.equal($('#foodGuideDistance-popcorn').textContent,'About 10 m away · straight-line distance');
search.value='popcorn';search.oninput();assert.deepEqual(distanceTexts(),['About 10 m away · straight-line distance']);$('#foodGuideClear').onclick();
position=null;$('#foodGuideClose').onclick();open();assert($('#foodGuideNearest').disabled);assert.equal(names()[0],'Lisa’s Coffee Shop');assert.deepEqual(distanceTexts(),[]);assert(pauses>0);assert.deepEqual(lounges.spots,[lounge]);
console.log('PASS: nearest refreshments, search combination, unchanged walking targets/position, updated location on reopen, retained ordering, default-order toggle and unavailable-position fallback.');
const disabledOrder=$('#foodGuideNearest').attributes['aria-pressed'];$('#foodGuideNearest').onclick();assert.equal($('#foodGuideNearest').attributes['aria-pressed'],disabledOrder);
position={x:0,z:0};$('#foodGuideClose').onclick();open();const stale=$('#foodGuideGo-coffee');search.value='popcorn';search.oninput();const oldDestination=destination,pauseCount=pauses;stale.onclick();assert.equal(destination,oldDestination);assert.equal(pauses,pauseCount);assert(guide.isOpen,'replaced results cannot close the current guide');
const current=$('#foodGuideGo-popcorn');current.onclick();assert.equal(destination.name,'Circus popcorn stand');assert(!guide.isOpen);const afterGuide=pauses;current.onclick();$('#foodGuideClose').onclick();$('#foodGuideClear').onclick();$('#foodGuideNearest').onclick();assert.equal(pauses,afterGuide);assert.equal(search.value,'popcorn','closed controls preserve search');
open();assert.equal(search.value,'popcorn');const afterOpen=pauses,retainedRows=$('#foodGuidePlaces').children,retainedWalk=$('#foodGuideGo-popcorn');retainedWalk.focus();$('#foodGuide').scrollTop=120;open();assert.equal(pauses,afterOpen);assert.equal($('#foodGuidePlaces').children,retainedRows,'duplicate open preserves result elements');assert.equal(document.activeElement,retainedWalk,'duplicate open preserves focus');assert.equal($('#foodGuide').scrollTop,120,'duplicate open preserves scroll');current.onclick();assert(guide.isOpen,'old result stays inert after reopening');$('#foodGuideGo-popcorn').onclick();assert(!guide.isOpen);
console.log('PASS: closed and replaced-result directions are inert, disabled sorting is inert, closed controls preserve query and valid refreshed directions still work.');

const nav=$('#foodGuideButton');nav.disabled=true;const pausedBefore=pauses;nav.onclick();assert(!guide.isOpen);assert.equal(pauses,pausedBefore);nav.disabled=false;open();
assert.equal(search.attributes['aria-describedby'],'foodGuideCount');
const walk=$('#foodGuideGo-popcorn'),before=destination;walk.disabled=true;walk.onclick();assert.equal(destination,before);assert(guide.isOpen);
const close=$('#foodGuideClose');close.disabled=true;close.onclick();assert(guide.isOpen);close.disabled=false;
const clear=$('#foodGuideClear');clear.disabled=true;clear.onclick();assert.equal(search.value,'popcorn');clear.disabled=false;
search.disabled=true;const resultBefore=$('#foodGuidePlaces').children;search.value='roast';search.oninput();assert.equal($('#foodGuidePlaces').children,resultBefore);search.disabled=false;search.oninput();assert.deepEqual(names(),['Roasted · Krown Palace']);
$('#foodGuideGo-roasted').onclick();assert(!guide.isOpen);assert.equal(destination.name,'Roasted · Krown Palace');
console.log('PASS: disabled navigation, search, clear, close and walking controls are inert; enabled search and directions recover; search describes its result count.');

open();
for(const [query,expected] of [['broccoli',['Rainbow Roast']],['crown quinoa',['Mediterranean Roast']],['barley',['Harvest Roast']],['chickpeas',['Rainbow Roast','Mediterranean Roast']],['broccoli barley',[]]]){
 search.value=query;search.oninput();
 assert.deepEqual(names(),expected.length?['Roasted · Krown Palace']:[undefined]);
 if(expected.length){const menu=$('#foodGuidePlaces').children[0].children[1].textContent;assert.deepEqual(menu.split('\n').map(line=>line.split(' · ')[0]),expected);assert(menu.toLowerCase().includes(query.split(' ').at(-1)));}
}
console.log('PASS: ingredient searches identify matching bowls and do not combine ingredients across recipes.');

search.value='container return';search.oninput();assert.deepEqual(names(),['Roasted · Krown Palace']);
const oldReturn=$('#foodGuideReturn'),prior=destination;
search.value='popcorn';search.oninput();oldReturn.onclick();assert.equal(destination,prior);assert(guide.isOpen);
search.value='container return';search.oninput();const returnWalk=$('#foodGuideReturn');
returnWalk.disabled=true;returnWalk.onclick();assert(guide.isOpen);returnWalk.disabled=false;
returnWalk.onclick();assert(!guide.isOpen);assert.deepEqual(destination,{x:-7,z:-86,name:'Roasted container return'});
assert(Math.hypot(destination.x+7,destination.z+84.5)<2);assert.deepEqual(position,{x:0,z:0});
console.log('PASS: bowl return directions reach the existing interaction area; stale and disabled controls cannot redirect visitors.');

const read = name => readFileSync(new URL('../dist/reports/'+name,import.meta.url),'utf8');
const bowlGuide=read('roasted-bowl-guide.html');
const expectedBowls=[...bowlGuide.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)].map(match=>match.slice(1));
assert.deepEqual(expectedBowls,roastedMenu());
assert.doesNotMatch(bowlGuide,/<(?:script|form|iframe|canvas)\b/);
const orderedActions=['Walk to the food counter','Pick up my bowl','Walk to the container return','Return this bowl'];
let last=-1;
for(const action of orderedActions){const offset=bowlGuide.indexOf('<b>'+action+'</b>');assert(offset>last);last=offset;}
assert.match(bowlGuide,/@lisachandler \(page 15\)/);
assert.match(read('first-visit.html'),/<details id="first-roasted">[\s\S]*?href="roasted-bowl-guide.html"/);
assert.match(read('garden-practice.html'),/href="roasted-bowl-guide.html"/);
open();
const reading=$('#foodGuideReading'), link=$('#foodGuideRoastedReading');
assert(!reading.open);
assert.equal(link.href,'/reports/roasted-bowl-guide.html');assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener');
const keepDestination=destination;reading.open=true;open();assert(reading.open);
$('#foodGuideClose').onclick();open();assert(!reading.open);assert.equal(destination,keepDestination);
console.log('PASS: script-free bowl guide matches live menu and order of steps, with optional links and no automatic directions.');

const jump=$('#foodGuideResultsJump');
$('#foodGuideClear').onclick();assert(jump.hidden);
search.value='roast';search.oninput();
assert(!jump.hidden);
let prevented=0;
const press=(flags={})=>search.onkeydown({key:'Enter',preventDefault:()=>prevented++,...flags});
const beforeJump=destination;
press({isComposing:true});press({ctrlKey:true});assert.equal(prevented,0);
press();assert.equal(prevented,1);
assert.equal(document.activeElement,$('#foodGuidePlaces').children[0].children[0]);
assert.equal(document.activeElement.textContent,'Roasted · Krown Palace');
assert.equal(document.activeElement.tabIndex,-1);
assert.equal(destination,beforeJump);assert(guide.isOpen);
search.oncompositionstart();search.value='popcorn';search.oninput({isComposing:true});
assert.deepEqual(names(),['Roasted · Krown Palace']);press();assert.equal(prevented,1);
search.oncompositionend();assert.deepEqual(names(),['Circus popcorn stand']);
const rendered=$('#foodGuidePlaces').children;search.oninput();assert.equal($('#foodGuidePlaces').children,rendered);
jump.onclick();assert.equal(document.activeElement,rendered[0].children[0]);
search.value='not a snack';search.oninput();assert(jump.hidden);
press();assert.equal(prevented,1);
$('#foodGuideClose').onclick();jump.onclick();assert.equal(destination,beforeJump);
console.log('PASS: search jumps focus to the matching place without choosing directions, waits for composed input and handles no results.');
