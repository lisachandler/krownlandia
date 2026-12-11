import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.js';
import {createRewards,STATIONS} from '../dist/rewards-core.js';
const nodes=new Map();
function element(){return {
 children:[],append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},
 setAttribute(){},focus(){},showModal(){this.open=true;},close(){this.open=false;},
 getContext(){return {fillRect(){},fillText(){}};},
};}
globalThis.document={head:element(),body:element(),createElement:element,querySelector(key){if(!nodes.has(key))nodes.set(key,element());return nodes.get(key);}};
const $=id=>document.querySelector('#'+id);
let writes=0,label='';
Object.defineProperty($('pins'),'textContent',{get:()=>label,set:v=>{label=v;writes++;}});
let saved=JSON.stringify({claims:['journey:task','cafe:pin'],done:['great-journey','coffee-order'],meal:{name:'Harvest Roast',status:'ready'}});
globalThis.localStorage={getItem:()=>saved,setItem:(_k,value)=>{saved=value;}};
const source=readFileSync(new URL('../dist/rewards.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace(/export function /g,'function ');
let reads=0;
const instrument=(...args)=>{
 const model=createRewards(...args),read=model.state;
 model.state=()=>{reads++;return read();};return model;
};
const install=new Function('T','STATIONS','createRewards',source+';return installRewards;')(T,STATIONS,instrument);
const rewards=install({scene:new T.Scene(),colliders:[],pause(){}});
const ref=(x,z)=>STATIONS.reduce((best,s)=>{
 const d=Math.hypot(x-s.x,z-s.z);return d<best.d?{id:s.id,d}:best;
},{id:null,d:2.8}).id;
let now=0;
const update=(x,z,extra={},dt=1)=>rewards.update(now+=dt,{x,z,playing:false,...extra});
let calls=0;
const hypot=Math.hypot;
Math.hypot=(...args)=>{calls++;return hypot(...args);};
try{
 const baselineReads=reads;
 update(20,-9);
 assert.equal(rewards.near,'cafe');assert.equal(calls,STATIONS.length);
 assert.equal(label,'Collection · 2 / 4 · view in Rewards');assert.equal(writes,1);
 const bowl=rewards.roastedOrder;
 assert.deepEqual(bowl,{name:'Harvest Roast',status:'ready'});assert(Object.isFrozen(bowl));
 for(let n=0;n<240;n++){update(20,-9,{},16);assert.strictEqual(rewards.roastedOrder,bowl);}
 assert.equal(calls,STATIONS.length);assert.equal(reads,baselineReads);assert.equal(writes,1);
 for(const [x,z] of [...STATIONS.map(s=>[s.x,s.z]),[20,-6.21],[20,-6.19],[0,500]]){
  const want=ref(x,z),before=calls;
  update(x,z);assert.equal(rewards.near,want);
  assert.equal(calls-before,STATIONS.length);
 }
 const beforeCollect=calls;update(0,500,{collected:true});assert.equal(calls,beforeCollect);
 assert.equal(label,'Collection · 3 / 4 · view in Rewards');assert.equal(writes,2);
 // The older world label is still corrected when another control changes its text.
 $('pins').textContent='Temporary label';
 update(0,500,{collected:true});assert.match(label,/Collection · 3 \/ 4/);
}finally{Math.hypot=hypot;}
assert(rewards.hasTaskClaim('journey'),'restored task claim is visible without making a reward snapshot');
assert(!rewards.hasTaskClaim('safari'));
const button=document.querySelector('nav').children.find(n=>n.id==='rewardButton');
assert.equal(button.textContent,'Rewards · '+rewards.state().points+' pts');
let buttonText=button.textContent,buttonWrites=0;
Object.defineProperty(button,'textContent',{get:()=>buttonText,set:v=>{buttonText=v;buttonWrites++;}});
const cafe=STATIONS.find(s=>s.id==='cafe'),fountain=STATIONS.find(s=>s.id==='fountain'),safari=STATIONS.find(s=>s.id==='safari');
for(let n=0;n<151;n++)update(cafe.x,cafe.z,{playing:true},100);
assert(rewards.state().done.includes('rest'),'Stationary cafe dwell still advances');
update(fountain.x,fountain.z,{playing:true},10);
assert(!rewards.state().done.includes('night-water'));
update(fountain.x,fountain.z,{playing:true,night:true},10);
assert(rewards.state().done.includes('night-water'),'Night eligibility updates even when stationary');
update(safari.x,safari.z,{safariCompleted:true,collected:true});
rewards.open('safari');
const claim=$('rewardBody').children.find(child=>child.textContent?.startsWith('Claim task'));
assert(claim&&!claim.disabled);
claim.onclick();
assert(rewards.hasTaskClaim('safari'),'new claim is visible immediately');
update(safari.x,safari.z,{safariCompleted:true,collected:true});
assert.equal(label,'Collection · 4 / 4 · view in Rewards');
assert.deepEqual(rewards.state().pins,['great-journey','lisas-coffee','safari-explorer']);
assert.equal(JSON.parse(saved).claims.filter(id=>id==='safari:task').length,1);
rewards.open('safari');$('rewardClose').onclick();
const readsAfterClaim=reads;
const beforeRefresh=buttonWrites;
update(safari.x,safari.z,{},501);
assert.equal(reads,readsAfterClaim,'closed button refresh need not copy the reward passport');
assert.equal(buttonText,'Rewards · '+rewards.state().points+' pts');
update(safari.x,safari.z,{},501);
assert(buttonWrites<=beforeRefresh+1,'unchanged totals should not rewrite the button');

console.log('PASS: 240 stationary frames skip distance scans, full reward snapshots (including Roasted), and label writes; movement, restored pins, cafe dwell, night eligibility and new claims remain correct.');
