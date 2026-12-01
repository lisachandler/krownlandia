import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../dist/reports/track-pace.html',import.meta.url),'utf8');
const rows=[...html.matchAll(/<tr><th scope="row">([^<]+)<\/th><td>(\d)<\/td><\/tr>/g)].map(([,name,limit])=>({cells:[{textContent:name},{textContent:limit}]}));
assert.equal(rows.length,6);
assert.match(html,/Race Track to @DanGyver \(page 10\)/);
assert.match(html,/<details id="paceInteractive" hidden>/);
const nodes=new Map([...html.matchAll(/\bid="([\w-]+)"/g)].map(([,id])=>[id,{attributes:{},setAttribute(name,value){this.attributes[name]=value;}}]));
const get=id=>nodes.get(id), panel=get('paceInteractive'), status=get('paceStatus');
panel.hidden=true;panel.open=false;get('paceCourse').rows=rows;
globalThis.document={getElementById:get};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('A puzzle must not access storage');}});
globalThis.fetch=()=>{throw Error('A puzzle must not request data');};
await import('../dist/reports/track-pace.js');
assert(!panel.hidden&&!panel.open);
const initial=status.textContent;
const choices=[get('paceEase'),get('paceHold'),get('paceUp')],undo=get('paceUndo'),reset=get('paceReset');
choices[2].onclick();assert.equal(status.textContent,initial);
panel.open=true;
const completed=[];
let rejected=0;
function walk(previous=[]){
 const depth=previous.length, start=previous.at(-1)??1;
 if(depth===rows.length){
  assert.match(status.textContent,/^Lap complete at pace 1\./);
  assert(choices.every(c=>c.attributes['aria-disabled']==='true'));
  const terminal=status.textContent;
  choices[1].onclick();assert.equal(status.textContent,terminal);
  completed.push(previous.join(', '));return;
 }
 const max=Number(rows[depth].cells[1].textContent);
 for(const [i,button] of choices.entries()){
  const next=start+i-1;
  button.onclick();
  if(next<1||next>max){
   rejected++;
   assert.match(status.textContent,next<1?/cannot go below 1/:/above the next section/);
   assert(status.textContent.includes('Next: '+rows[depth].cells[0].textContent));
   continue;
  }
  const accepted=[...previous,next];
  assert(status.textContent.includes('Chosen paces: '+accepted.join(', ')+'.'));
  walk(accepted);undo.onclick();
  assert(status.textContent.includes('Next: '+rows[depth].cells[0].textContent));
  if(previous.length)assert(status.textContent.includes('Chosen paces: '+previous.join(', ')+'.'));
  else assert(!status.textContent.includes('Chosen paces:'));
 }
}
walk();
assert.equal(new Set(completed).size,18);
assert(rejected>0);
const solutions=[...html.matchAll(/<b>([1-3](?:, [1-3]){5})<\/b>/g)].map(([,route])=>route);
assert.deepEqual(solutions,['2, 3, 2, 1, 2, 1','2, 2, 2, 1, 2, 1']);
for(const route of solutions)assert(completed.includes(route));
choices[2].onclick();
const mid=status.textContent;
panel.open=false;undo.onclick();reset.onclick();choices[1].onclick();assert.equal(status.textContent,mid);
panel.open=true;reset.onclick();assert.equal(status.textContent,'Back at the start. '+initial);
console.log('PASS: all '+completed.length+' feasible laps, paper solutions, invalid paces, collapsed controls, undo and reset without storage or network.');
