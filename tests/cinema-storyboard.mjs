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
assert.equal(frames.length,3);
assert(a.library.open());cinema.open=true;cinema.ontoggle();
for(const [,art,label,description,caption] of frames){
 assert($('cinemaDrawing').innerHTML.includes(art));
 assert.equal(shot.textContent,label);
 assert.equal($('cinemaDescription').textContent,description);
 assert.equal($('cinemaCaption').textContent,caption);
 next.onclick();
}
assert.equal(state(),baseline);
console.log('PASS: the no-3D storyboard matches all three original drawings and captions, preserves attribution and needs no script.');
