import assert from 'node:assert/strict';
import {installSeating} from '../dist/seating.js';

let writes=0;
const nodes=new Map();
function element(){
 const values={hidden:false,disabled:false,textContent:'',open:false};
 const node={children:[],append(...children){this.children.push(...children);},focus(){document.activeElement=this;},set id(value){nodes.set(value,this)}};
 for(const key of Object.keys(values))Object.defineProperty(node,key,{get:()=>values[key],set:value=>{writes++;values[key]=value;}});
 return node;
}
globalThis.document={createElement:element,body:element(),head:element()};
globalThis.addEventListener=()=>{};
const camera={position:{x:-41.5,z:143}};
const river={kind:'riverbend',name:'Riverbend bench',approach:{x:-41.5,z:143}};
const school={kind:'school',name:'Classroom chair',approach:{x:-50,z:140}};
let lanterns=false,collisionReads=0,obstructed=false,opens=true;
const seating=installSeating({camera,blocked:()=>{collisionReads++;return obstructed},lounges:{spots:[]},extraSeats:[river,school],onSit(){},onStand(){},watchCircus(){},riverFestivalActive:()=>lanterns,openRiverbendStory:()=>opens,openSchoolLesson:()=>opens});
const get=id=>nodes.get(id);
function steady(available){
 writes=0;collisionReads=0;
 for(let i=0;i<240;i++)seating.update(available);
 assert.equal(collisionReads,0,'steady frames reuse the seat approach result');
 assert.equal(writes,0,'unchanged frames do not rewrite seating controls');
}
seating.update(true);
assert.equal(seating.selected,river);assert.match(get('sitNearby').textContent,/Riverbend bench/);
steady(true);
obstructed=true;
assert.equal(seating.sit(),false,'the sit action still checks that the approach is clear');
obstructed=false;
seating.update(false);assert.equal(seating.selected,null);
seating.update(true);assert(collisionReads>0,'reopening runs the seat approach check again');
assert(seating.sit());assert(!get('seatRiverFestival').hidden&&!get('seatRiverbendStory').hidden);
assert(get('seatSchoolLesson').hidden);seating.update(true);steady(true);
lanterns=true;seating.update(true);
assert(get('seatRiverFestival').disabled);assert.equal(get('seatRiverFestival').textContent,'Lantern boats playing');steady(true);
const options=get('seatViewOptions');options.open=true;seating.update(false);
assert(!options.open);assert(get('seatControls').hidden);steady(false);
lanterns=false;seating.update(true);assert(!get('seatRiverFestival').disabled);assert(!get('seatControls').hidden);
seating.stand();assert(get('seatRiverFestival').hidden&&get('seatRiverbendStory').hidden);
seating.update(true);
camera.position={...school.approach};
assert(seating.sit(),'movement between frames selects the new nearby seat');
assert.equal(seating.currentSeat,school);
assert(!get('seatSchoolLesson').hidden&&get('seatRiverbendStory').hidden);steady(true);
const summary=options.children[0],lesson=get('seatSchoolLesson');
function openLesson(){
 options.open=true;lesson.focus();
 assert(lesson.onclick());assert(!options.open);
 seating.update(false);assert(get('seatControls').hidden);
}
openLesson();
document.activeElement=document.body;
seating.update(false);assert.equal(document.activeElement,document.body);
seating.update(true);assert.equal(document.activeElement,summary);
assert(!get('seatControls').hidden);
openLesson();
get('standFromSeat').focus();
seating.update(true);assert.equal(document.activeElement,get('standFromSeat'),'do not steal focus from other controls');
opens=false;options.open=true;lesson.focus();
assert.equal(lesson.onclick(),false);assert(options.open);
seating.update(true);assert.equal(document.activeElement,lesson);
opens=true;openLesson();
seating.stand();document.activeElement=document.body;
seating.update(true);assert.equal(document.activeElement,document.body,'standing cancels the pending return');
camera.position={...river.approach};assert(seating.sit());
options.open=true;const story=get('seatRiverbendStory');story.focus();
assert(story.onclick());seating.update(false);document.activeElement=story;seating.update(true);
assert.equal(document.activeElement,summary,'Riverbend reading also returns from its now-hidden launcher');
console.log('PASS: seated panels return keyboard focus to View options without overriding focus elsewhere or returning after standing.');
console.log('PASS: stable frames skip approach checks and control writes; seat, preview and modal transitions still update them.');

const at=(name,x,z)=>({name,kind:'bench',x,z,approach:{x,z}});
const first=at('first in tie',-1,201), second=at('second in tie',1,201);
const near=at('across two cell edges',2.2,202.2);
const remapped=at('needs a clear approach',18,214);
const seatingGrid=installSeating({camera,lounges:{spots:[]},extraSeats:[first,second,near,remapped],
 blocked:(x,z)=>x===18&&z===214,onSit(){},onStand(){},watchCircus(){}});
function brute(x,z){
 let best=2,expected=null;
 for(const seat of seatingGrid.seats){
  const p=seat.approach,d=Math.hypot(x-p.x,z-p.z);
  if(d>=best)continue;
  const steps=Math.ceil(d/.2);
  let clear=true;
  for(let i=0;i<=steps;i++){
   const t=steps?i/steps:0;
   if(x+(p.x-x)*t===18&&z+(p.z-z)*t===214){clear=false;break;}
  }
  if(clear){best=d;expected=seat;}
 }
 return expected;
}
for(const [x,z] of [[0,201],[-2.99,201],[-3,201],[1.99,201.99],[2,204],[18,214],[remapped.approach.x,remapped.approach.z]]){
 camera.position={x,z};seatingGrid.update(true);assert.equal(seatingGrid.selected,brute(x,z));
}
camera.position={x:0,z:201};seatingGrid.update(true);assert.equal(seatingGrid.selected,first);
assert.notDeepEqual(remapped.approach,{x:18,z:214});
console.log('PASS: seat lookup matches the full scan at cell boundaries, strict range, ties and repaired approaches.');
