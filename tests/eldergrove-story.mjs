import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {frame} from './school-seating.mjs';
const a=window.krownlandia,$=id=>document.querySelector('#'+id),forest=a.eldergrove;
const panel=$('eldergroveBenchStory'),progress=()=>JSON.stringify(a.getState().rewards),before=progress();
const guide=readFileSync(new URL('../dist/reports/village-craft-guide.html',import.meta.url),'utf8');
assert.match(guide,/href="#eldergrove-story"/);
const reading=guide.match(/<section id="eldergrove-story">([\s\S]+?)<\/section>/)[1];
for(const [part,id] of [['fiction','Fiction'],['retell','Retell'],['credit','Credit']]){
 assert.equal(reading.match(new RegExp('<p class="eldergrove-'+part+'">([^<]+)</p>'))[1],$('eldergroveBench'+id).textContent);
}
const link=$('eldergroveBenchStoryPage');
assert.equal(link.href,'/reports/village-craft-guide.html#eldergrove-story');
assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener');
for(const [i,p] of forest.points.entries()){
 a.camera.position.set(p.x,1.75,p.z);frame();assert(forest.open());
 assert.equal(panel.hidden,i!==0);assert.equal(panel.open,false);
 if(i===0)panel.open=true;
 $('eldergroveClose').onclick();
}
for(const [i,seat] of forest.seats.entries()){
 a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());frame();
 const pose=a.camera.position.clone();
 assert(forest.open());assert.equal(panel.hidden,i===2);assert.equal(panel.open,false);
 if(i<2)panel.open=true;
 assert.equal($('eldergroveDiscover').disabled,true);
 $('eldergroveClose').onclick();assert(a.seating.active);assert(a.camera.position.equals(pose));
 a.seating.stand();frame();
}
assert.equal(progress(),before);
console.log('PASS: the story matches the no-3D guide, opens collapsed at the tree and both storytelling benches, and leaves progress unchanged.');
