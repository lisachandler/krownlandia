import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync(new URL('../dist/reports/passing-lanes.html',import.meta.url),'utf8');
const rows=[...page.matchAll(/<tr data-player="([^"]+)" data-to="([^"]*)"><th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><\/tr>/g)];
const labels=new Map(rows.map(([,player,,label])=>[player,label]));
assert.equal(rows.length,7);
for(const [,player,to,,text] of rows){
 assert.equal(text,player==='striker'?'Shoot':to.split(' ').map(id=>labels.get(id)).join(' or '));
}
assert.match(page,/credits Soccer Stadium to @DanGyver \(page 10\)/);
assert.match(page,/<details id="passingInteractive" hidden>/);
assert.match(page,/Keeper, Left back, Pivot, Striker/);
assert.doesNotMatch(page,/<(?:audio|video|canvas|iframe|form)\b|https?:\/\//i);
const el=()=>({hidden:false,attributes:{},setAttribute(name,value){this.attributes[name]=value;},focus(){document.activeElement=this;}});
const ids=new Map([...page.matchAll(/id="passing([^"]+)"/g)].map(([,id])=>[id,el()]));
const get=id=>ids.get(id);
globalThis.document={getElementById:id=>ids.get(id.slice(7)),activeElement:null};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('Puzzle touched saved progress');}});
globalThis.fetch=()=>{throw Error('Puzzle requested a network resource');};
get('Pitch').rows=rows.map(([,player,to,label])=>({dataset:{player,to},cells:[{textContent:label}]}));
get('Challenges').children=[...page.matchAll(/<li data-marked="([^"]+)"(?: data-first="([^"]+)")?>(.*?)<\/li>/g)]
 .map(([,marked,first,text])=>({dataset:{marked,first},textContent:text.replace(/<[^>]*>/g,'')}));
const panel=get('Interactive'),scenario=get('Scenario'),status=get('Status'),first=get('First'),second=get('Second'),shoot=get('Shoot'),undo=get('Undo'),reset=get('Reset');
scenario.value='0';panel.hidden=true;panel.open=false;
await import('../dist/reports/passing-lanes.js');
assert(!panel.hidden&&!panel.open);
first.onclick();assert.equal(status.textContent,'Keeper has the ball.');
panel.open=true;
function options(){return [first,second].filter(b=>!b.hidden).map(b=>b.textContent);}
function pass(label){
 const button=[first,second].find(b=>!b.hidden&&b.textContent==='Pass to '+label);
 assert(button,label+' is reachable');button.focus();button.onclick();
}
const routes=[];
function enumerate(picks=[]){
 if(!shoot.hidden){shoot.focus();shoot.onclick();assert.equal(document.activeElement,reset);routes.push({picks,result:status.textContent});undo.onclick();assert.match(status.textContent,/Shot undone/);return;}
 for(const next of options()){pass(next.slice(8));enumerate([...picks,next.slice(8)]);undo.onclick();}
}
enumerate();
assert.deepEqual(routes.map(r=>r.picks),[['Left back','Left wing','Striker'],['Right back','Right wing','Striker']]);
assert(routes.every(r=>r.result.includes('Three-pass route found.')&&r.result.includes('3 passes.')));
assert.equal(undo.attributes['aria-disabled'],'true');
scenario.value='1';scenario.onchange();assert.match(get('Goal').textContent,/Start with a pass to the left back/);
pass('Left back');assert.deepEqual(options(),['Pass to Pivot']);second.onclick();assert.match(status.textContent,/Left back has the ball/);
pass('Pivot');pass('Striker');assert.equal(document.activeElement,shoot);
shoot.onclick();assert.match(status.textContent,/Challenge met/);
const finished=status.textContent;shoot.onclick();assert.equal(status.textContent,finished);
reset.onclick();assert.match(status.textContent,/Back with the keeper/);
pass('Right back');pass('Right wing');pass('Pivot');pass('Striker');shoot.onclick();assert.match(status.textContent,/misses the challenge.*4 passes/);
undo.onclick();undo.onclick();assert.match(status.textContent,/Pivot has the ball/);
panel.open=false;
reset.onclick();assert.match(status.textContent,/Pivot has the ball/);
console.log('PASS: printed pitch matches the buttons, two three-pass routes, marked targets, challenge scoring, focus, undo, reset, and no storage or network.');
