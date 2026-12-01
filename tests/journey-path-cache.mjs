import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installJourney} from '../dist/journey.js';
import './school-seating.mjs';

const camera=new T.PerspectiveCamera(),scene=new T.Scene();
const ride=installJourney({scene,camera,colliders:[],pause(){},onExit(){}});
const original=T.CatmullRomCurve3.prototype.getPoint;
let samples=0;
T.CatmullRomCurve3.prototype.getPoint=function (position,target){
 samples++;
 assert(target instanceof T.Vector3,'reuse the existing position vector');
 return original.call(this,position,target);
};
try {
 assert(ride.board());ride.update(.1,false);assert.equal(samples,1);
 const held=camera.position.clone();
 for(let i=0;i<24;i++)ride.update(.1,true);
 assert.equal(samples,1);assert(camera.position.equals(held));
 for(let i=0;i<60;i++)ride.update(.1,false);
 assert.equal(ride.state().phase,'stop');
 const atStop=samples;
 for(let i=0;i<24;i++)ride.update(.1,false);
 assert.equal(samples,atStop);
 document.querySelector('#journeyAction').onclick();ride.update(.1,false);
 assert.equal(samples,atStop+1);
 const {progress}=ride.state(),t=(1+progress*progress*(3-2*progress))/7;
 const points=[[-32,-36],[-43,-42],[-45,-54],[-40,-65],[-29,-67],[-22,-57],[-24,-44],[-32,-36]].map(([x,z])=>new T.Vector3(x,.35,z));
 const reference=original.call(new T.CatmullRomCurve3(points),t).setY(1.8);
 assert(camera.position.equals(reference));
 ride.exit();ride.board();ride.update(.1,false);assert.equal(samples,atStop+2);
}finally{T.CatmullRomCurve3.prototype.getPoint=original;}
console.log('PASS: Great Journey uses the same curve while moving and reuses its last sample at stops or during a hold.');
