import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('dist/reports/make-believe-field-notes.html','utf8');
assert.match(html,/@Schmoneybags \(page 16\)/);
assert.match(html,/On paper or aloud[\s\S]*<details id="fieldNotebook" hidden>/);
const nodes=new Map();let focus;
globalThis.document={
 getElementById(id){
  assert(html.includes('id="'+id+'"'),id);
  if(!nodes.has(id))nodes.set(id,{open:false,hidden:true,value:'',addEventListener(k,fn){this[k]=fn;},replaceChildren(...nodes){this.options=nodes;},focus(){focus=id;}});
  return nodes.get(id);
 },
 createElement(tag){assert.equal(tag,'option');return {};}
};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('activity must not read or write saved data');}});
await import('../dist/reports/field-notebook.js');
const get=id=>nodes.get('field'+id),p=get('Notebook'),scene=get('Scene'),note=get('Note');
assert(!p.hidden);assert(!p.open);assert.match(get('Observation').textContent,/Three small marks/);
get('Build').click();assert.equal(note.textContent,'');
p.open=true;get('Build').click();assert.match(note.textContent,/Choose a possible explanation/);
for(const [key,observation] of [['sand',/Three small marks/],['leaves',/Five leaves/]]){
 scene.value=key;scene.change();
 assert.equal(get('Idea').value,'');assert.equal(get('Clue').value,'');
 for(const i of [0,1])for(const j of [0,1]){
  get('Idea').value=String(i);get('Clue').value=String(j);get('Build').click();
  assert.match(note.textContent,observation);
  assert(note.textContent.includes('It might be: '+get('Idea').options[i+1].textContent));
  assert(note.textContent.includes('I’d look for: '+get('Clue').options[j+1].textContent));
 }
}
get('Clue').change();assert.equal(note.textContent,'');
get('Clear').click();assert.equal(focus,'fieldScene');assert.equal(scene.value,'sand');
scene.value='leaves';scene.change();p.open=false;p.toggle();
assert.equal(scene.value,'sand');assert.equal(get('Idea').value,'');
console.log('PASS: fictional note choices, observation and explanation readback, reset focus, collapsed reset and no storage.');
