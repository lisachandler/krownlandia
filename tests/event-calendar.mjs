import assert from 'node:assert/strict';
import {installEventCalendar} from '../dist/town-square.js';
const nodes=new Map();function el(){return {children:[],open:false,attributes:{},set id(v){nodes.set(v,this)},focus(){document.activeElement=this},setAttribute(k,v){this.attributes[k]=v},append(...v){this.children.push(...v)},replaceChildren(...v){this.children=v},showModal(){this.open=true},close(){this.open=false}};}
globalThis.document={createElement:el,body:el(),head:el(),querySelector:()=>nav};const nav=el(),$=id=>nodes.get(id);let now=Date.parse('2026-11-01T08:30:00Z'),target=null,pauses=0;
const options={pause:()=>pauses++,rewards:{guideToPoint:p=>target=p},clock:()=>now};
const empty=installEventCalendar(options);empty.open();assert($('eventCalendarEmpty').textContent.includes('No confirmed upcoming'));assert(!$('eventCalendarAnytime').open);assert.equal($('eventCalendarAnytime').children.length,11);$('eventCalendarAnytime').open=true;empty.open();assert($('eventCalendarAnytime').open);
const oldRide=$('eventAnytime-safari');$('eventCalendarRefresh').onclick();oldRide.onclick();assert.equal(target,null);$('eventAnytime-safari').onclick();assert.equal(target.name,'Safari boarding area');assert(!empty.isOpen);const p=pauses;$('eventAnytime-journey').onclick();$('eventCalendarRefresh').onclick();assert.equal(pauses,p);empty.open();assert(!$('eventCalendarAnytime').open);$('eventCalendarClose').onclick();
// Fixtures only: these are never included in the production calendar.
const fixture={id:'test-gathering',title:'Test gathering',description:'Test fixture only',venue:'square',status:'confirmed',start:'2026-11-01T09:00:00Z',end:'2026-11-01T10:00:00Z'};
const calendar=installEventCalendar({...options,events:[fixture,{...fixture,id:'canceled',status:'canceled'},{...fixture,id:'postponed',status:'postponed'},{...fixture,id:'invalid',start:'2026-11-01T01:00:00'}]});calendar.open();assert.equal($('eventCalendarList').children.length,3);assert.equal($('eventStatus-test-gathering').textContent,'Upcoming');assert.equal($('eventStatus-canceled').textContent,'Canceled');assert($('eventStatus-postponed').textContent.includes('new time not announced'));assert(!nodes.has('eventGo-canceled'));assert(!nodes.has('eventGo-postponed'));assert($('eventCalendarList').children[0].children[2].textContent.includes('PST'));
const before=$('eventGo-test-gathering');now=Date.parse('2026-11-01T09:30:00Z');calendar.update();assert.equal($('eventStatus-test-gathering').textContent,'Scheduled now');target=null;before.onclick();assert.equal(target,null);const valid=$('eventGo-test-gathering');valid.onclick();assert.equal(target.name,'Town Square stage');assert(!calendar.isOpen);
calendar.open();const ending=$('eventGo-test-gathering');now=Date.parse('2026-11-01T10:00:00Z');target=null;ending.onclick();assert.equal(target,null,'ended event cannot start directions before next refresh');calendar.update();assert($('eventCalendarEmpty'));assert.equal($('eventCalendarList').children.length,1);
console.log('PASS: honest empty production calendar, optional anytime activities, Pacific/DST labels, scheduled/canceled/postponed states, invalid and ended events, status refresh, stale/closed controls and manual directions.');
now=Date.parse('2026-11-01T08:30:00Z');calendar.open();const focused=$('eventGo-test-gathering');focused.focus();const ride=$('eventAnytime-safari'),stamp=$('eventCalendarUpdated').textContent;now+=60000;calendar.update();assert.equal($('eventGo-test-gathering'),focused);assert.equal($('eventAnytime-safari'),ride);assert.equal(document.activeElement,focused);assert.notEqual($('eventCalendarUpdated').textContent,stamp);
$('eventCalendarAnytime').open=true;now=Date.parse('2026-11-01T09:00:00Z');calendar.update();assert.notEqual($('eventGo-test-gathering'),focused);assert.equal(document.activeElement,$('eventGo-test-gathering'));assert($('eventCalendarAnytime').open);assert.equal($('eventStatus-test-gathering').textContent,'Scheduled now');now=Date.parse('2026-11-01T10:00:00Z');calendar.update();assert.equal(document.activeElement,$('eventCalendarRefresh'),'focus moves to refresh when the focused event ends');
const anytime=$('eventAnytime-safari');anytime.focus();$('eventCalendarRefresh').onclick();assert.equal(document.activeElement,$('eventAnytime-safari'));assert.notEqual(document.activeElement,anytime);$('eventCalendarClose').onclick();const closedStamp=$('eventCalendarUpdated').textContent;now+=60000;calendar.update();assert.equal($('eventCalendarUpdated').textContent,closedStamp);
console.log('PASS: stable controls between status changes, current time labels, focus retained across start/manual refresh, safe focus after event end, expanded details preserved and no closed refresh.');

const navigation=$('eventsButton');navigation.disabled=true;const beforeDisabled=pauses;navigation.onclick();assert(!calendar.isOpen);assert.equal(pauses,beforeDisabled);navigation.disabled=false;navigation.onclick();assert(calendar.isOpen);
const refreshButton=$('eventCalendarRefresh'),closeButton=$('eventCalendarClose'),retained=$('eventAnytime-safari'),timeBefore=$('eventCalendarUpdated').textContent;
retained.focus();refreshButton.disabled=true;now+=60000;refreshButton.onclick();assert.equal($('eventAnytime-safari'),retained);assert.equal(document.activeElement,retained);assert.equal($('eventCalendarUpdated').textContent,timeBefore);
closeButton.disabled=true;const beforeClose=pauses;closeButton.onclick();assert(calendar.isOpen);assert.equal(pauses,beforeClose);
refreshButton.disabled=false;refreshButton.onclick();assert.notEqual($('eventAnytime-safari'),retained);assert.notEqual($('eventCalendarUpdated').textContent,timeBefore);assert.equal(document.activeElement,$('eventAnytime-safari'));
closeButton.disabled=false;closeButton.onclick();assert(!calendar.isOpen);const afterClose=pauses;refreshButton.onclick();closeButton.onclick();assert.equal(pauses,afterClose);
console.log('PASS: disabled calendar navigation, refresh and close are inert; enabled actions recover and closed actions remain inert.');

for(const [id,expected] of [['library',{x:30,z:40,name:'Library of Alexandria reading desk'}],['produce',{x:-37,z:53,name:'Community Produce Garden watering bench'}]]){calendar.open();target=null;$('eventAnytime-'+id).onclick();assert.deepEqual(target,expected);assert(!calendar.isOpen);}
console.log('PASS: library and produce-garden anytime directions use the existing interaction approaches.');

const minute=Date.parse('2026-11-01T11:00:00Z');
const brief=installEventCalendar({...options,events:[{...fixture,id:'same-minute',start:new Date(minute+10_000).toISOString(),end:new Date(minute+40_000).toISOString()}]});
now=minute;brief.open();
const initial=$('eventGo-same-minute');initial.focus();
now=minute+9_999;brief.update();assert.equal($('eventGo-same-minute'),initial);
now=minute+10_000;brief.update();assert.equal($('eventStatus-same-minute').textContent,'Scheduled now');
assert.equal(document.activeElement,$('eventGo-same-minute'));
now=minute+9_999;brief.update();assert.equal($('eventStatus-same-minute').textContent,'Upcoming','a backwards clock adjustment restores upcoming status');
now=minute+40_000;brief.update();
assert(!$('eventCalendarList').children.some(card=>card.children.some(child=>child.textContent===fixture.title)));
assert.equal(document.activeElement,$('eventCalendarRefresh'));
console.log('PASS: exact start/end in one minute, backward clock adjustment, skipped boundaries, and focus after the event ends.');
