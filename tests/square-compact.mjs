import {frame} from './school-seating.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const a=window.krownlandia,$=s=>document.querySelector(s),square=a.townSquare;
a.camera.position.set(square.boardPoint.x,1.75,square.boardPoint.z);frame();const before=JSON.stringify(a.getState().rewards);assert(square.open());
const directions=$('#squareDirections');assert(!directions.open);assert.equal($('#townSquareActions').children.length,3);assert.equal($('#squareDirectionActions').children.length,9);
for(const id of ['squareStage','squareOgWalks','squareRest','squareOffice','squareHistory','squareTram','squareRewards','square-living-sim','square-emoji-house'])assert($('#squareDirectionActions').children.includes($('#'+id)));
directions.open=true;assert.equal(square.open(),false);assert(directions.open,'duplicate open preserves current disclosure');const position=a.camera.position.clone();$('#squareStage').onclick();frame();assert(!square.isOpen);assert(a.camera.position.equals(position));assert($('#guide').textContent.includes('stage'));assert(square.open());assert(!directions.open,'new opening starts compact');$('#townSquareClose').onclick();
const seat=square.seats[0];a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());assert(square.open());assert(!directions.open);directions.open=true;const seated=a.camera.position.clone();$('#square-emoji-house').onclick();assert(a.seating.active);assert(a.camera.position.equals(seated));assert.equal(JSON.stringify(a.getState().rewards),before);
console.log('PASS: three primary actions, nine grouped shortcuts, compact reopening, duplicate-open continuity and seated/standing guidance without progress changes.');

assert(square.open());
const bulletin=$('#squareBulletin'),link=$('#squareBulletinLink');
const matches=$('#townSquareMenu').children.filter(section=>section.children.some(node=>node.href==='reports/community-bulletin.html'));
assert.deepEqual(matches,[bulletin],'the full world contains one bulletin disclosure');

assert(!bulletin.open);
assert(bulletin.children.includes(link));assert.equal(link.href,'reports/community-bulletin.html');
assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener');assert.match(link.textContent,/new tab/i);
assert(!$('#eventCalendar').open);
assert.equal(JSON.stringify(a.getState().rewards),before);
bulletin.open=true;
assert.equal(square.open(),false);assert(bulletin.open,'duplicate open keeps the current reading');
$('#townSquareClose').onclick();
assert(square.open());assert(!bulletin.open,'reopening collapses the bulletin');
$('#townSquareClose').onclick();
console.log('PASS: optional Town Square bulletin links to a separate same-site news page without opening the calendar or changing rewards.');

assert(square.open());
const rhythm=$('#squareRhythm'),rhythmStatus=$('#squareRhythmStatus'),next=$('#squareRhythmNext');
const rhythmLink=$('#squareRhythmLink'),report=readFileSync(new URL('../dist'+rhythmLink.href,import.meta.url),'utf8');
assert.equal(rhythmLink.href,'/reports/rhythm-sampler.html');assert.equal(rhythmLink.rel,'noopener');
assert.match($('#squareRhythmCredit').textContent,/@dracrow.*page 11/);
assert(!rhythm.open);
next.onclick();assert.equal(rhythmStatus.textContent,'Beat 1 of 4: Low note.');
rhythm.open=true;
for(const [choice,section] of ['opening','reply'].entries()){
 $('#squareRhythmPattern-'+choice).onclick();
 const body=report.split('<section aria-labelledby="'+section+'">')[1].split('</section>')[0];
 const expected=[...body.matchAll(/<li>([^<]+)<\/li>/g)].map(m=>m[1]);
 assert.equal(expected.length,4);
 assert.deepEqual($('#squareRhythmBeats').children.map(beat=>beat.textContent),expected);
 for(const [beat,note] of expected.entries()){
  assert.equal(rhythmStatus.textContent,'Beat '+(beat+1)+' of 4: '+(note==='Rest'?'Rest. Count one silent beat.':note+'.'));
  next.onclick();
 }
 assert.match(rhythmStatus.textContent,/^Beat 1 of 4:/);
}
assert(a.seating.active);assert(a.camera.position.equals(seated));
assert.equal(JSON.stringify(a.getState().rewards),before);
$('#townSquareClose').onclick();
next.onclick();assert.equal(rhythmStatus.textContent,'Beat 1 of 4: High note.');
assert(square.open());assert(!rhythm.open);assert.equal(rhythmStatus.textContent,'Beat 1 of 4: Low note.');
$('#townSquareClose').onclick();
a.seating.stand();
a.camera.position.set(square.boardPoint.x,1.75,square.boardPoint.z);frame();
assert(square.open());rhythm.open=true;a.camera.position.set(0,1.75,28);next.onclick();
assert.equal(rhythmStatus.textContent,'Beat 1 of 4: Low note.','distant controls cannot advance');
console.log('PASS: rhythm patterns match the sampler, including rests; seated use, close guards and reset preserve rewards.');

$('#townSquareClose').onclick();
a.camera.position.set(seat.approach.x,1.75,seat.approach.z);frame();assert(a.seating.sit());assert(square.open());
const reading=$('#squareBenchReading'),retell=$('#squareBenchRetell'),storyLink=$('#squareBenchReadingLink');
assert(!reading.open&&!retell.open);
assert.equal(storyLink.href,'/reports/bench-for-the-story.html');
assert.equal(storyLink.target,'_blank');assert.equal(storyLink.rel,'noopener');
const storyPage=readFileSync(new URL('../dist'+storyLink.href,import.meta.url),'utf8');
const book=storyPage.match(/<article aria-label="Story">([\s\S]+?)<\/article>/)[1];
assert.deepEqual($('#squareBenchReadingBody').children.map(p=>p.textContent),[...book.matchAll(/<p>([^<]+)<\/p>/g)].map(m=>m[1]));
assert(storyPage.includes($('#squareBenchRetellText').textContent));
assert.match($('#squareBenchReadingCredit').textContent,/@ThomasMDelonge.*page 15/);
reading.open=retell.open=true;
assert(!square.open());assert(reading.open&&retell.open);
$('#townSquareClose').onclick();
assert(square.open());assert(!reading.open&&!retell.open);
assert.equal(JSON.stringify(a.getState().rewards),before);
console.log('PASS: optional seated story matches its paper edition, resets on reopening, and leaves the welcome reward untouched.');

const architects=$('#squareArchitectsDay'),exercise=$('#squareArchitectsDayLink');
const opened=()=>{let prevented=false;exercise.onclick({preventDefault(){prevented=true;}});return !prevented;};
assert(!architects.open&&!opened());
assert.equal(exercise.href,'/reports/architects-day.html');
assert.equal(exercise.target,'_blank');assert.equal(exercise.rel,'noopener');
assert.match(readFileSync(new URL('../dist'+exercise.href,import.meta.url),'utf8'),/Architects Day: Design a welcome/);
architects.open=true;
assert(opened(),'a seated guest can follow the open disclosure link');
assert(a.seating.active&&a.camera.position.equals(seated));
assert(!$('#eventCalendar').open);assert.equal(JSON.stringify(a.getState().rewards),before);
$('#townSquareClose').onclick();
assert(!opened(),'closed dialog cannot open the exercise');
assert(square.open());assert(!architects.open);
console.log('PASS: Architects Day opens as an optional reading from the square without starting an event or recording progress.');
