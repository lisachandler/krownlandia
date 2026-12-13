import * as T from './vendor/three.module.js';
import {createNavigator} from './navigation-core.js';
export function installNavigation({scene,blocked,staticEdges=false}){
 const planner=createNavigator(blocked,{staticEdges}),dots=new T.InstancedMesh(new T.CircleGeometry(.12,10),new T.MeshBasicMaterial({color:'#ffe09b',transparent:true,opacity:.85,depthWrite:false}),160);
 dots.name='Walking guidance trail';dots.frustumCulled=false;dots.visible=false;scene.add(dots);const d=new T.Object3D();d.rotation.set(-Math.PI/2,0,0);
 const drawn=[];let path=[],legs=[],head=0,targetX,targetZ,last=-Infinity,startX,startZ;
 let measured=null,measuredX,measuredZ,measuredTarget,measuredVisible;
 const navigate=(ms,position,target,visible,active=visible)=>{
  if(!target){targetX=targetZ=undefined;measured=null;dots.visible=false;return null;}
  if(!active){dots.visible=false;return null;}
  const {x,z}=position;
  while(head<path.length-1&&Math.hypot(path[head].x-x,path[head].z-z)<1){head++;measured=null;}
  // Fixed scenery cannot produce a different route from an unchanged start.
  const retry=!staticEdges||x!==startX||z!==startZ;
  if(target.x!==targetX||target.z!==targetZ||(retry&&ms-last>1500&&(!path.length||Math.hypot(path[head].x-x,path[head].z-z)>2))){
   startX=x;startZ=z;
   path=planner.route({x,z},target);
   // The path is fixed between replans. Only the visitor's approach and any
   // gaps left by nearby omitted points need live distance calculations.
   legs=path.map((p,i)=>i?Math.hypot(p.x-path[i-1].x,p.z-path[i-1].z):0);
   head=0;targetX=target.x;targetZ=target.z;last=ms;measured=null;
  }
  if(!path.length){dots.visible=false;return {unreachable:true};}
  // Reuse a settled path measurement until the visitor, path or rendering mode changes.
  if(measured&&x===measuredX&&z===measuredZ&&target===measuredTarget&&visible===measuredVisible){
   dots.visible=dots.count>0;
   return measured;
  }
  let next=null,length=0,previous=-1,count=0,changed=false;
  for(let i=head;i<path.length;i++){
   const p=path[i],dx=p.x-x,dz=p.z-z;
   if(Math.abs(dx)<=.65&&Math.abs(dz)<=.65&&Math.hypot(dx,dz)<=.65)continue;
   next??=p;
   length+=previous<0?Math.hypot(dx,dz):previous===i-1?legs[i]:Math.hypot(p.x-path[previous].x,p.z-path[previous].z);
   previous=i;
   if(!visible||count>=160)continue;
   const lastPoint=drawn[count];
   if(!lastPoint||lastPoint.x!==p.x||lastPoint.z!==p.z){
    d.position.set(p.x,.19,p.z);d.updateMatrix();dots.setMatrixAt(count,d.matrix);drawn[count]=p;changed=true;
   }
   count++;
  }
  dots.count=count;dots.visible=count>0;
  if(changed)dots.instanceMatrix.needsUpdate=true;
  measuredX=x;measuredZ=z;measuredTarget=target;measuredVisible=visible;
  return measured={next:next??target,distance:length};
 };
 navigate.canReach=(position,target)=>planner.route(position,target).length>0;
 // Score real planned walks. The straight-line gap is a lower bound once
 // the final grid-to-approach distance is included, even near a wall.
 navigate.shortestApproach=(position,places)=>{
  const candidates=places.map(place=>({place,lower:Math.hypot(position.x-place.approach.x,position.z-place.approach.z)}))
   .sort((a,b)=>a.lower-b.lower);
  let closest=null,best=Infinity;
  for(const {place,lower} of candidates){
   if(lower>=best)break;
   const target=place.approach;
   if(blocked(target.x,target.z))continue;
   const walk=planner.route(position,target);
   if(!walk.length)continue;
   let length=Math.hypot(walk.at(-1).x-target.x,walk.at(-1).z-target.z);
   for(let i=1;i<walk.length;i++)length+=Math.hypot(walk[i].x-walk[i-1].x,walk[i].z-walk[i-1].z);
   if(length<best){closest=place;best=length;}
  }
  return closest;
 };
 return navigate;
}
