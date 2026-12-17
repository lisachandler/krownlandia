import './library-report.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const $=s=>document.querySelector('#'+s),a=window.krownlandia;
if(a.library.isOpen)$('libraryClose').onclick();
assert(a.library.open());const state=()=>JSON.stringify(a.getState().rewards),baseline=state(),cinema=$('libraryCinema'),prev=$('cinemaPrev'),next=$('cinemaNext'),shot=$('cinemaShot');
assert.equal(cinema.open,false);cinema.open=true;cinema.ontoggle();
const sampler=$('cinemaArtsSampler');
assert(cinema.children.includes(sampler));assert.equal(sampler.href,'reports/arts-sampler.html#storyboard');
assert.equal(sampler.target,'_blank');assert.equal(sampler.rel,'noopener');assert.equal(state(),baseline);
const drawings=new Set(),check=(i,name)=>{assert.equal(shot.textContent,'Shot '+i+' of 3 · '+name);assert.equal(prev.disabled,i===1);assert.equal(next.disabled,i===3);assert($('cinemaDescription').textContent.length>20);assert($('cinemaCaption').textContent.length>20);drawings.add($('cinemaDrawing').innerHTML);assert.equal(state(),baseline);};
check(1,'Wide');prev.onclick();check(1,'Wide');next.onclick();check(2,'Close');next.onclick();check(3,'Detail');next.onclick();check(3,'Detail');assert.equal(document.activeElement,prev);prev.onclick();check(2,'Close');prev.onclick();check(1,'Wide');assert.equal(document.activeElement,next);assert.equal(drawings.size,3);
next.onclick();cinema.open=false;cinema.ontoggle();assert.equal(document.activeElement,$('cinemaSummary'));cinema.open=true;cinema.ontoggle();check(1,'Wide');assert.equal($('libraryReport').open,false);$('libraryClose').onclick();next.onclick();check(1,'Wide');
console.log('PASS: three distinct drawings, text, bounds, focus, guarded navigation, reset, unchanged chapter/reward state.');

const paper=$('cinemaPaperStoryboard');
assert(cinema.children.includes(paper));
assert.equal(paper.href,'reports/arts-sampler.html#drop-in-the-plaza');
assert.equal(paper.target,'_blank');assert.equal(paper.rel,'noopener');
const arts=readFileSync(new URL('../dist/reports/arts-sampler.html',import.meta.url),'utf8');
const section=arts.match(/<section aria-labelledby="storyboard">([\s\S]+?)<\/section>/)[1];
assert.match(section,/@laloreto.*page 10/);assert.match(section,/id="drop-in-the-plaza"/);
assert.match(section,/Compare the order/);assert.doesNotMatch(section,/<(?:script|video|iframe)\b/);
const frames=[...section.matchAll(/<figure>\s*<svg viewBox="0 0 240 120" aria-hidden="true" focusable="false"><g [^>]+>(.*?)<\/g><\/svg>\s*<figcaption><b>(.*?)<\/b><span>(.*?)<\/span><span>(.*?)<\/span><\/figcaption>/g)];
assert.equal(frames.length,6);
assert(a.library.open());cinema.open=true;cinema.ontoggle();
for(const [,art,label,description,caption] of frames.slice(0,3)){
 assert($('cinemaDrawing').innerHTML.includes(art));
 assert.equal(shot.textContent,label);
 assert.equal($('cinemaDescription').textContent,description);
 assert.equal($('cinemaCaption').textContent,caption);
 next.onclick();
}
assert.equal(state(),baseline);
console.log('PASS: the no-3D storyboard matches all three original drawings and captions, preserves attribution and needs no script.');

const picker=$('cinemaProgram'),title=$('cinemaTitle'),description=$('cinemaDescription'),caption=$('cinemaCaption');
assert.equal($('cinemaPickerLabel').htmlFor,'cinemaProgram');
assert.deepEqual(picker.children.map(o=>o.textContent),['A Drop in the Plaza','A Light Across Riverbend']);
assert.match(section,/Riverbend’s lantern boats \(historical village description, page 3\)/);
assert(section.includes('id="light-across-riverbend"'));
picker.focus();picker.value='1';picker.onchange();
assert.equal(document.activeElement,picker);assert.equal(title.textContent,'A Light Across Riverbend');
assert.equal(paper.href,'reports/arts-sampler.html#light-across-riverbend');
assert(prev.disabled);assert(!next.disabled);
for(const [,drawing,name,note,line] of frames.slice(3)){
 assert($('cinemaDrawing').innerHTML.includes(drawing));
 assert.equal(shot.textContent,name);
 assert.equal(description.textContent,note);assert.equal(caption.textContent,line);
 next.onclick();
}
assert(next.disabled);assert.equal(document.activeElement,prev);
picker.value='invalid';picker.onchange();assert.equal(picker.value,'1');assert(next.disabled);
const here=a.camera.position.clone();a.camera.position.set(0,1.75,30);
picker.value='0';picker.onchange();assert.equal(picker.value,'1');assert.equal(title.textContent,'A Light Across Riverbend');
a.camera.position.copy(here);
picker.value='0';picker.onchange();check(1,'Wide');assert.equal(paper.href,'reports/arts-sampler.html#drop-in-the-plaza');
picker.value='1';picker.onchange();cinema.open=false;cinema.ontoggle();
assert.equal(document.activeElement,$('cinemaSummary'));
picker.value='0';picker.onchange();assert.equal(title.textContent,'A Light Across Riverbend');
cinema.open=true;cinema.ontoggle();check(1,'Wide');assert.equal(picker.value,'0');
$('libraryClose').onclick();picker.value='1';picker.onchange();assert.equal(title.textContent,'A Drop in the Plaza');
assert.equal(state(),baseline);
console.log('PASS: both programs match their no-3D readings, preserve focus, block closed or distant changes, and leave progress unchanged.');

const transcript=$('cinemaTranscript'),transcriptList=$('cinemaTranscriptList');
assert(a.library.open());cinema.open=true;cinema.ontoggle();next.onclick();check(2,'Close');
assert(!transcript.open);assert.equal(transcriptList.children.length,0);
transcript.open=true;transcript.ontoggle();
assert.deepEqual(transcriptList.children.map(item=>item.children.map(x=>x.textContent)),
 frames.slice(0,3).map(([, , name,note,line])=>[name.split(' · ').at(-1),note,line]));
check(2,'Close');
picker.value='1';picker.onchange();
assert.deepEqual(transcriptList.children.map(item=>item.children.map(x=>x.textContent)),
 frames.slice(3).map(([, , name,note,line])=>[name.split(' · ').at(-1),note,line]));
next.onclick();check(2,'Close');
transcript.open=false;transcript.ontoggle();assert.equal(transcriptList.children.length,0);check(2,'Close');
transcript.open=true;transcript.ontoggle();cinema.open=false;cinema.ontoggle();
assert(!transcript.open);assert.equal(transcriptList.children.length,0);
$('libraryClose').onclick();assert.equal(state(),baseline);
console.log('PASS: optional transcripts share program text, preserve the current shot, reset on close and do not change progress.');

assert.match(section,/<details id="shot-order" hidden>/);
assert.match(section,/<label for="shot-program">Storyboard<\/label>/);
const widgets = new Map();
function widget(id, state = {}) {
 const events = {};
 const node = {...state,children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},
  replaceChildren(...children){this.children=children;},addEventListener(type,fn){events[type]=fn;},fire(type){events[type]();}};
 widgets.set(id,node);
 return node;
}
const editor = widget('shot-order',{open:false,hidden:true});
const program = widget('shot-program',{value:'0'}),status = widget('shot-order-status'),results = widget('shot-order-captions');
const swap=widget('shot-swap'),rotate=widget('shot-rotate'),reset=widget('shot-reset');
const figureGroup=shots=>({querySelectorAll:()=>shots.map(([, , name,note,line])=>({
 querySelector:()=>({textContent:name}),querySelectorAll:()=>[note,line].map(textContent=>({textContent}))
}))});
globalThis.document={
 getElementById:id=>widgets.get(id),
 querySelectorAll:selector=>{
  assert.equal(selector,'section[aria-labelledby="storyboard"] .storyboardFrames');
  return [figureGroup(frames.slice(0,3)),figureGroup(frames.slice(3))];
 },
 createElement:tag=>{assert.equal(tag,'li');return {};}
};
await import('../dist/reports/shot-order.js');
assert(!editor.hidden&&!editor.open);
const original = status.textContent;
swap.fire('click');assert.equal(status.textContent,original);
editor.open=true;
for(let i=0;i<2;i++){
 program.value=String(i);program.fire('change');
 const seen=new Set();
 for(let j=0;j<6;j++){
  const order=status.textContent.match(/Shot order: ([^.]+)\./)[1].split(', ');
  seen.add(order.join(', '));
  assert.deepEqual(results.children.map(node=>node.textContent),order.map(scale=>{
   const shot=frames.slice(i*3,i*3+3).find(([, , name])=>name.endsWith(' · '+scale));
   return scale+': '+shot.slice(3).join(' ');
  }));
  (j===2?swap:rotate).fire('click');
 }
 assert.equal(seen.size,6);
 reset.fire('click');assert.equal(status.textContent,original);
 assert.equal(reset.attributes['aria-disabled'],'true');
}
editor.open=false;editor.fire('toggle');assert.equal(program.value,'0');assert.equal(status.textContent,original);
console.log('PASS: all six reading orders work for both films, preserve the original captions, and reset on close.');
