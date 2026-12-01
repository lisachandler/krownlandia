import * as T from './vendor/three.module.js';
import {createNavigator} from './navigation-core.js';
export function installNavigation({scene,blocked,staticEdges=false}){
 const planner=createNavigator(blocked,{staticEdges}),dots=new T.InstancedMesh(new T.CircleGeometry(.12,10),new T.MeshBasicMaterial({color:'#ffe09b',transparent:true,opacity:.85,depthWrite:false}),160);
 dots.name='Walking guidance trail';dots.frustumCulled=false;dots.visible=false;scene.add(dots);const d=new T.Object3D();d.rotation.set(-Math.PI/2,0,0);
 const drawn=[];let path=[],targetX,targetZ,last=-Infinity,startX,startZ;
 let measured=null,measuredX,measuredZ,measuredTarget,measuredVisible;
 const navigate=(ms,position,target,visible,active=visible)=>{
  if(!target){targetX=targetZ=undefined;measured=null;dots.visible=false;return null;}
  if(!active){dots.visible=false;return null;}
  const {x,z}=position;
  while(path.length>1&&Math.hypot(path[0].x-x,path[0].z-z)<1){path.shift();measured=null;}
  // Fixed scenery cannot produce a different route from an unchanged start.
  const retry=!staticEdges||x!==startX||z!==startZ;
  if(target.x!==targetX||target.z!==targetZ||(retry&&ms-last>1500&&(!path.length||Math.hypot(path[0].x-x,path[0].z-z)>2))){
   startX=x;startZ=z;
   path=planner.route({x,z},target);targetX=target.x;targetZ=target.z;last=ms;measured=null;
  }
  if(!path.length){dots.visible=false;return {unreachable:true};}
  // Reuse a settled path measurement until the visitor, path or rendering mode changes.
  if(measured&&x===measuredX&&z===measuredZ&&target===measuredTarget&&visible===measuredVisible){
   dots.visible=dots.count>0;
   return measured;
  }
  let next=null,length=0,previous=position,count=0,changed=false;
  for(const p of path){
   if(Math.hypot(p.x-position.x,p.z-position.z)<=.65)continue;
   next??=p;
   length+=Math.hypot(p.x-previous.x,p.z-previous.z);previous=p;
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
 return navigate;
}
