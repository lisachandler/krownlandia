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
