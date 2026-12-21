import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const safari=read('safari.js'), page=read('reports/safari-field-guide.html');
const sections=[...page.matchAll(/<section id="([^"]+)"><h2>([^<]+)<\/h2>\s*<p class="field-fact">([^<]+)<\/p>\s*<p class="field-look"><b>In the park scene:<\/b> ([^<]+)<\/p>\s*<p><a href="([^"]+)">/g)]
 .map(([,slug,animal,fact,look,url])=>({slug,animal,fact,look,url}));
const live=[...safari.matchAll(/\{animal:'([^']+)',slug:'([^']+)',fact:'([^']+)',look:'([^']+)'\}/g)]
 .map(([,animal,slug,fact,look])=>({slug,animal,fact,look,url:'https://animals.sandiegozoo.org/animals/'+slug}));
assert.equal(live.length,6);assert.deepEqual(sections,live);
for(const {slug} of live)assert(page.includes('href="#'+slug+'"'));
assert.match(safari,/fieldPaper\.href='\/reports\/safari-field-guide\.html#'\+note\.slug/);
assert.match(safari,/field\.append\(fieldTitle,fieldFact,fieldLook,fieldSource,fieldPaperRow\)/);
assert.match(page,/does not record sightings, earn the Safari Field Notebook, or change ride progress/);
assert.doesNotMatch(page,/<(?:iframe|form|video|audio)\b/);
console.log('PASS: all six Safari notes, observation prompts, individual source links, and index destinations match the ride without requiring 3D.');

assert.match(page,/<a href="#compare">Compare two habitats<\/a>/);
assert.match(page,/<details id="field-compare" hidden>/);
assert.match(page,/<p id="field-status" role="status" aria-atomic="true">/);
assert.deepEqual(page.match(/<script\b[^>]*>[\s\S]*?<\/script>/g),['<script type="module" src="safari-compare.js"></script>']);
const createNode=(tag='')=>({tag,textContent:'',value:'',open:false,hidden:true,children:[],events:{},
  append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},
  addEventListener(name,fn){this.events[name]=fn;}
});
const ids=['field-compare','field-first','field-second','field-results','field-status','field-show','field-journal','field-prompt-first','field-prompt-second','field-note-first','field-note-second','field-note-evidence'];
const nodes=Object.fromEntries(ids.map(id=>[id,createNode()]));
const [panel, first, second, results, status, show]=ids.map(id=>nodes[id]);
globalThis.document={getElementById:id=>nodes[id],createElement:createNode,querySelectorAll:()=>sections.map(note=>({
 textContent:note.fact,parentElement:{id:note.slug,querySelector:selector=>({
  textContent:selector==='h2'?note.animal:'In the park scene: '+note.look
 })}
}))};
globalThis.fetch=()=>{throw Error('The comparison must not fetch');};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('The comparison must not use storage');}});
await import('../dist/reports/safari-compare.js');
assert(!panel.hidden&&!panel.open);
assert.deepEqual(first.children.map(option=>option.value),live.map(note=>note.slug));
assert.deepEqual(second.children.map(option=>option.value),live.map(note=>note.slug));
show.events.click();assert.equal(status.textContent,'');
panel.open=true;show.events.click();assert.match(status.textContent,/Choose two animals/);
for(const a of live)for(const b of live){
 first.value=a.slug;second.value=b.slug;show.events.click();
 if(a===b){assert(results.hidden);assert.match(status.textContent,/different/);continue;}
 assert(!results.hidden);
 assert.deepEqual(results.children.map(card=>card.children.map(node=>node.href??node.textContent)),
 [a,b].map(note=>[note.animal,'Wildlife note: '+note.fact,'In the park scene: '+note.look,'#'+note.slug]));
}
first.events.change();assert(results.hidden);assert.equal(status.textContent,'');
panel.open=false;panel.events.toggle();
assert.deepEqual([first.value,second.value,results.children.length],['','',0]);
console.log('PASS: all Safari note pairings, missing and duplicate selections, stale results and closing, with no storage or network.');

const journal=nodes['field-journal'], draft=nodes['field-note-first'];
panel.open=true;
first.value=live[0].slug;second.value=live[1].slug;show.events.click();
assert(!journal.hidden&&!journal.open);
assert.match(nodes['field-prompt-first'].textContent,new RegExp(live[0].animal));
assert.match(nodes['field-prompt-second'].textContent,new RegExp(live[1].animal));
journal.open=true;draft.value='A comparison in progress';
show.events.click();assert.equal(draft.value,'A comparison in progress');assert(journal.open);
second.events.change();assert(journal.hidden);assert.equal(draft.value,'A comparison in progress');
second.value=live[2].slug;show.events.click();
assert(!journal.hidden&&!journal.open);assert.equal(draft.value,'');
draft.value='Second draft';panel.open=false;panel.events.toggle();
assert(journal.hidden);assert.equal(draft.value,'');
console.log('PASS: optional writing prompts follow the displayed evidence; same-pair drafts are preserved and clearing follows the stated rules.');
