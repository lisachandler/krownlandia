import fs from 'node:fs';
import assert from 'node:assert/strict';
const source=fs.readFileSync(new URL('../dist/atmosphere.js',import.meta.url),'utf8');
const code=source.slice(source.indexOf('  const sound='),source.indexOf('  const direction='));
const events={},sound={setAttribute(k,v){this[k]=v}},document={hidden:false,createElement:()=>sound,querySelector:()=>({append(){}}),addEventListener:(k,f)=>events[k]=f};
const pending=[];let resumes=0,suspends=0,lastGain=0;
const node=()=>({frequency:{},gain:{setTargetAtTime:v=>lastGain=v},connect(next){return next},start(){},setPosition(){}});
class Audio{sampleRate=1;currentTime=0;destination={};createBuffer(){return{getChannelData:()=>new Float32Array(3)}}createBufferSource=node;createBiquadFilter=node;createPanner=node;createGain=node;resume(){resumes++;return new Promise(r=>pending.push(r))}suspend(){suspends++;return Promise.resolve()}}
const setPaused=new Function('document','window',code+';return setGraphicsPaused;')(document,{AudioContext:Audio});
const resolve=async()=>{assert(pending.length,'expected an outstanding audio resume');pending.shift()();await Promise.resolve();};
const start=sound.onclick();assert(sound.disabled);await sound.onclick();assert.equal(resumes,1,'rapid repeated requests cannot reverse the pending toggle');
setPaused(true);document.hidden=true;events.visibilitychange();await resolve();await start;
assert.equal(lastGain,0);assert.equal(sound['aria-pressed'],'true');assert(!sound.disabled);assert(suspends>0);
setPaused(false);assert.equal(resumes,1,'graphics recovery cannot resume audio in a hidden tab');
document.hidden=false;events.visibilitychange();await resolve();assert.equal(lastGain,.32);

setPaused(true);assert.equal(lastGain,0,'graphics loss mutes already playing audio');
setPaused(false);setPaused(true);setPaused(false);
await resolve();assert.equal(lastGain,0,'a stale resume cannot unmute a newer recovery');
await resolve();assert.equal(lastGain,.32);

setPaused(true);document.hidden=true;events.visibilitychange();
const before=resumes;document.hidden=false;events.visibilitychange();
assert.equal(resumes,before,'returning to a visible tab cannot resume while graphics are lost');
setPaused(false);assert.equal(resumes,before+1);
await sound.onclick();assert.equal(resumes,before+1,'turning sound off does not resume the audio engine');
await resolve();assert.equal(lastGain,0);assert.equal(sound['aria-pressed'],'false');assert(!sound.disabled);
setPaused(true);setPaused(false);assert.equal(resumes,before+1,'explicit off survives graphics recovery');
console.log('PASS: ambient sound respects graphics loss, tab visibility, late resumes, and explicit off.');

const T=await import('../dist/vendor/three.module.js');
const listenerCode=source.slice(source.indexOf('  const direction='),source.indexOf('  let stillRipples='));
const camera=new T.PerspectiveCamera();
const position=[],orientation=[];
const audio={state:'running',listener:{
 setPosition(...values){position.push(values);},
 setOrientation(...values){orientation.push(values);}
}};
const listener=new Function('T','camera','ac',`let audioOn=false,blocked=false,visibilityEpoch=0;${listenerCode}
return {tick:updateAudioListener,set(on,paused,epoch){audioOn=on;blocked=paused;visibilityEpoch=epoch;}};`)(T,camera,audio);
listener.tick();assert.equal(position.length,0);assert.equal(orientation.length,0);
listener.set(true,false,1);
for(let i=0;i<240;i++)listener.tick();
assert.deepEqual(position,[[0,0,0]]);assert.deepEqual(orientation.map(values=>values.map(v=>v||0)),[[0,0,-1,0,1,0]]);
camera.position.set(5,2,-3);listener.tick();
assert.deepEqual(position.at(-1),[5,2,-3]);assert.equal(orientation.length,1);
camera.rotation.y=Math.PI/2;listener.tick();
assert.equal(position.length,2);assert.equal(orientation.length,2);assert(Math.abs(orientation.at(-1)[0]+1)<1e-9);
listener.set(true,true,2);camera.position.z=-4;listener.tick();assert.equal(position.length,2);
listener.set(true,false,3);listener.tick();
assert.deepEqual(position.at(-1),[5,2,-4]);assert.equal(orientation.length,3);
const parent=new T.Group();parent.add(camera);parent.rotation.y=-Math.PI/2;listener.tick();
assert(Math.abs(orientation.at(-1)[2]+1)<1e-9,'world direction honors a parent transform');
parent.remove(camera);listener.tick();
assert(Math.abs(orientation.at(-1)[0]+1)<1e-9,'unparenting refreshes the previous world direction');
console.log('PASS: sound listener writes only changed pose fields while active, refreshes after interruption, and honors world orientation.');
