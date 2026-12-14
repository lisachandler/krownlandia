import assert from 'node:assert/strict';
import {frame} from './school-seating.mjs';

const park=window.krownlandia,$=id=>document.querySelector('#'+id);
const home=park.villages.homes.find(h=>h.id==='eldergrove-2');
park.camera.position.set(home.x,1.75,home.z);frame();
park.villages.open();
const activate=(id,target=id)=>{
 const before=$(id);
 before.focus();before.onclick();
 assert.notEqual($(id),before,'action refreshed its control');
 assert.equal(document.activeElement,$(target));
 return before;
};
activate('chooseHome','guideHome');
assert.equal(park.villages.home,home.id);
const old=activate('homeColor-rose');
activate('homeColor-ocean');
old.onclick();
assert.equal(document.activeElement,$('homeColor-ocean'));
assert.equal(home.display.key.split(':')[0],'ocean');
activate('homePorchLight');
activate('homeDisplay-school-first-star');
activate('homeDisplay-clear');
$('villageClose').onclick();
park.villages.openDisplay('school-first-star');
activate('selectedHomeDisplayApply','selectedHomeDisplayVisit');
assert.equal($('selectedHomeDisplayApply').disabled,true);
assert.equal(home.display.key,'ocean:school-first-star');
console.log('PASS: choosing a home, colors, lantern, display, clearing and journal handoff preserve keyboard focus; replaced controls are inert.');

const {readFileSync}=await import('node:fs');
const guide=readFileSync(new URL('../dist/reports/homes-and-keepsakes.html',import.meta.url),'utf8');
const neighborhoods=guide.match(/<details id="home-neighborhoods">([\s\S]*?)<\/details>/)?.[1];
assert(neighborhoods);
const actual=[...neighborhoods.matchAll(/<dt data-neighborhood="([^"]+)">([^<]+)<\/dt><dd>([\s\S]*?)<\/dd>/g)].map(m=>m.slice(1));
assert.deepEqual(actual.map(row=>row.slice(0,2)),park.villages.villages.map(({id,name})=>[id,name]));
for(const [id,name,note] of actual){
 assert.deepEqual(park.villages.homes.filter(h=>h.village===id).map(h=>h.name),[1,2,3].map(n=>name+' · Home '+n));
 assert(note.includes('<b>'+park.villages.commons.find(c=>c.id===id).name+'</b>'));
 const stop=park.tram.stops.find(s=>s.id===id);
 if(stop)assert(note.includes(stop.name));
 else assert.match(note,/There is no Riverbend platform/);
}
assert.equal(park.villages.home,home.id);
console.log('PASS: all five text neighborhoods match the in-park homes, gathering spots and tram stop availability.');

$('villageClose').onclick();
park.journal.open();
const starHint=()=>$('journalItems').children.find(card=>card.children[0]?.textContent==='First Lesson Star').children[2].textContent;
assert.match(starHint(),/Displayed at your home base · Eldergrove · Home 2\./);
$('journalClose').onclick();
const elsewhere=park.villages.homes.find(h=>h.id==='meadow-1');
park.camera.position.set(elsewhere.x,1.75,elsewhere.z);frame();
park.journal.open();assert.match(starHint(),/Eldergrove · Home 2/,'a visit is not a base change');
$('journalClose').onclick();
park.villages.open();$('chooseHome').onclick();
$('villageClose').onclick();park.journal.open();
assert.match(starHint(),/Available for your home/);
$('journalClose').onclick();
park.camera.position.set(home.x,1.75,home.z);frame();park.villages.open();$('chooseHome').onclick();
assert.equal(home.display.key,'ocean:school-first-star','changing the base did not move the displayed keepsake');
$('homeDisplay-clear').onclick();$('villageClose').onclick();park.journal.open();
assert.match(starHint(),/Available for your home/);assert(park.journal.items().find(item=>item.id==='school-first-star').owned);
console.log('PASS: journal reflects the chosen home frame, separate visits, base changes and clearing without losing the keepsake.');
