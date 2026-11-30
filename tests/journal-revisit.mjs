import {frame} from './school-seating.mjs';
import assert from 'node:assert/strict';
const a=window.krownlandia,$=s=>document.querySelector(s);
for(const id of ['cafe','library']){
 const spot=a.lounges.spots.find(s=>s.id===id);a.camera.position.set(spot.x,1.75,spot.z+1.3);frame();a.lounges.open(spot);$('#loungeCollect').onclick();$('#loungeClose').onclick();
 a.journal.open();$('#journalFilter-collected').onclick();const search=$('#journalSearch');search.value=spot.souvenir;search.oninput();const cards=$('#journalItems').children.filter(n=>n.className==='journal-card');assert.equal(cards.length,1);const revisit=$('#journalRevisit-lounge-'+id);assert.equal(revisit.textContent,'Revisit '+spot.name);assert(cards[0].children.includes($('#journalDisplay-lounge-'+id)),'home display action retained');
 const progress=JSON.stringify(a.getState().rewards),collection=JSON.stringify(a.lounges.collection()),position=a.camera.position.clone();revisit.onclick();frame();assert(!a.journal.isOpen);assert($('#guide').textContent.includes(spot.name));assert(a.camera.position.equals(position));assert.equal(JSON.stringify(a.getState().rewards),progress);assert.equal(JSON.stringify(a.lounges.collection()),collection);const guide=$('#guide').textContent;revisit.onclick();assert.equal($('#guide').textContent,guide);
 a.journal.open();assert.equal(search.value,spot.souvenir);assert.equal($('#journalItems').children.filter(n=>n.className==='journal-card').length,1);$('#journalClose').onclick();
}
assert(a.journal.items().filter(i=>i.revisitName).length===a.lounges.spots.length);
console.log('PASS: collected lounge keepsakes retain home display and gain named revisit directions; search/filter persist and camera, rewards and collection remain unchanged.');

const coffee=a.lounges.spots.find(s=>s.id==='cafe'),search=$('#journalSearch');
a.journal.open();search.value=coffee.souvenir;search.oninput();
const itemId='#journalDisplay-lounge-cafe';
const keepBefore=JSON.stringify(a.getState().rewards),collectionBefore=JSON.stringify(a.lounges.collection());
const cameraBefore=a.camera.position.clone(),homeBefore=a.villages.home;
$(itemId).onclick();
assert(!a.journal.isOpen&&a.villages.isOpen);
assert.equal($('#selectedHomeDisplay').children[0].textContent,coffee.souvenir);
const back=$('#homeDisplayBackToJournal');
back.onclick();assert(a.journal.isOpen&&!a.villages.isOpen);
assert.equal(search.value,coffee.souvenir);assert.equal($('#journalItems').children.filter(n=>n.className==='journal-card').length,1);
assert.equal(document.activeElement,$(itemId));
$('#journalClose').onclick();a.villages.open();
back.onclick();assert(!a.journal.isOpen&&a.villages.isOpen);
$('#villageClose').onclick();
a.journal.open();$(itemId).onclick();
back.onclick();assert(!a.journal.isOpen&&a.villages.isOpen,'stale return cannot leave a later home display');
$('#homeDisplayBackToJournal').onclick();assert(a.journal.isOpen&&!a.villages.isOpen);
assert.equal(JSON.stringify(a.getState().rewards),keepBefore);
assert.equal(JSON.stringify(a.lounges.collection()),collectionBefore);
assert.equal(a.villages.home,homeBefore);assert(a.camera.position.equals(cameraBefore));
console.log('PASS: back from a keepsake display restores journal search, filter, and focus; stale controls are inert and progress is unchanged.');
