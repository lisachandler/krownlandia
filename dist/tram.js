import * as T from './vendor/three.module.js';
export function installTram({scene,camera,beforeBoard,onExit,pause,guideTo,canBoard,canSkip=()=>true,getOnwardPlace=()=>null,reduceMotion=()=>false}){
 const rideSpeed=7;
 const stops=[{id:'park',name:'Park entrance',x:0,z:36},{id:'meadow',name:'Meadow Village',x:-29,z:76},{id:'harbor',name:'Bluewater Village',x:29,z:76},{id:'woodland',name:'Woodland Village',x:0,z:116},{id:'eldergrove',name:'Eldergrove homes',x:0,z:161}];
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.65}),green=mat('#244f46'),gold=mat('#deb45c'),cream=mat('#f5e5be'),dark=mat('#242a2b'),path=mat('#d8c9a4');
 function box(parent,x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
 box(scene,3.5,.035,96,7,.13,4,path);box(scene,7,.035,106,4,.13,24,path);
 box(scene,7,.035,126,4,.13,24,path);box(scene,3.5,.035,136,7,.13,4,path);
 function instances(parent,name,geometry,material,positions,{rotateZ=0,shadows=true}={}){
  const mesh=new T.InstancedMesh(geometry,material,positions.length),transform=new T.Matrix4().makeRotationZ(rotateZ);
  positions.forEach(([x,y,z],i)=>mesh.setMatrixAt(i,transform.setPosition(x,y,z)));
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=shadows;mesh.computeBoundingSphere();parent.add(mesh);
 }
 instances(scene,'Tram platforms',new T.BoxGeometry(1.6,.18,4),cream,stops.map(s=>[s.x+2.2,.1,s.z]));
 instances(scene,'Tram signposts',new T.BoxGeometry(.08,3,.08),gold,stops.map(s=>[s.x+3,1.5,s.z]));
 for(const s of stops){const c=document.createElement('canvas');c.width=768;c.height=192;const ctx=c.getContext('2d');ctx.fillStyle='#244f46';ctx.fillRect(0,0,768,192);ctx.fillStyle='#fff0c7';ctx.textAlign='center';ctx.font='bold 48px serif';ctx.fillText('VILLAGE TRAM',384,73);ctx.font='36px sans-serif';ctx.fillText(s.name,384,145);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;const sign=new T.Mesh(new T.PlaneGeometry(3,.75),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide}));sign.position.set(s.x+3,3,s.z);scene.add(sign);}
 const car=new T.Group();car.name='Village tram';scene.add(car);
 box(car,0,.6,0,2.1,.35,3.8,green);box(car,0,3.05,0,2.4,.2,4.1,green);
 const corners=[-1,1].flatMap(x=>[-1.7,1.7].map(z=>[x,z]));
 instances(car,'Tram supports',new T.BoxGeometry(.06,2.1,.06),gold,corners.map(([x,z])=>[x,1.9,z]));
 instances(car,'Tram wheels',new T.CylinderGeometry(.4,.4,.2,16),dark,corners.map(([x,z])=>[x,.4,z*.7]),{rotateZ:Math.PI/2,shadows:false});
 instances(car,'Tram benches',new T.BoxGeometry(.45,.15,2.8),cream,[-.75,.75].map(x=>[x,1,0]));
 car.position.set(0,0,36);
 const $=s=>document.querySelector(s),dialog=document.createElement('dialog');dialog.id='tramMenu';dialog.setAttribute('aria-labelledby','tramTitle');const title=document.createElement('h2');title.id='tramTitle';title.textContent='Village tram';const body=document.createElement('div');body.id='tramBody';const close=document.createElement('button');close.id='tramClose';close.textContent='Close';close.onclick=()=>dialog.close();const guide=document.createElement('details');guide.id='tramTextOptions';const guideTitle=document.createElement('summary');guideTitle.textContent='Read the tram guide';const textGuide=document.createElement('a');textGuide.id='tramTextGuide';textGuide.href='/reports/village-tram-guide.html';textGuide.target='_blank';textGuide.rel='noopener';textGuide.textContent='Open the text guide (new tab)';guide.append(guideTitle,textGuide);dialog.append(title,body,guide,close);document.body.append(dialog);
 const dock=document.createElement('div');dock.id='tramRide';dock.hidden=true;const status=document.createElement('span');status.id='tramStatus';const toggle=document.createElement('button');toggle.id='tramPause';toggle.textContent='Pause';const cancel=document.createElement('button');cancel.id='tramCancel';cancel.textContent='Return to departure';const skipRide=document.createElement('button');skipRide.type='button';skipRide.id='tramSkipRide';skipRide.textContent='Skip to destination';dock.append(status,toggle,skipRide,cancel);document.body.append(dock);
 const announcement=document.createElement('p');announcement.id='tramAnnouncement';announcement.setAttribute('role','status');announcement.setAttribute('aria-atomic','true');document.body.append(announcement);
 function say(text){if(announcement.textContent!==text)announcement.textContent=text;}
 function rideStatus(paused){const text=(paused?'Paused · ':'Riding to ')+ride.to.name;if(status.textContent!==text)status.textContent=text;return text;}
 const css=document.createElement('link');css.rel='stylesheet';css.href='tram.css';document.head.append(css);const nav=document.createElement('button');nav.id='tramButton';nav.textContent='Village tram';$('nav').append(nav);
 let ride=null,manualPause=false,lookYaw=0,lookPitch=0,menuRevision=0;
 const nearest=()=>stops.find(s=>Math.hypot(camera.position.x-s.x,camera.position.z-s.z)<4)||null;
 const forestBranch=[{x:7,z:116},{x:7,z:96},{x:0,z:96},{x:0,z:76}];
 const branch=s=>s.id==='eldergrove'?[s,{x:0,z:136},{x:7,z:136},...forestBranch]:s.id==='woodland'?[s,...forestBranch]:[s,{x:0,z:76}];
 // Join at the first shared junction, so neighboring forest stops avoid a trip back to the park.
 function route(a,b){const aa=branch(a),bb=branch(b);const ai=aa.findIndex(p=>bb.some(q=>p.x===q.x&&p.z===q.z)),bi=bb.findIndex(q=>q.x===aa[ai].x&&q.z===aa[ai].z);return [...aa.slice(0,ai+1),...bb.slice(0,bi).reverse()].filter((p,i,arr)=>!i||Math.hypot(p.x-arr[i-1].x,p.z-arr[i-1].z)>.01);}
 function finish(s,reason,focusWorld=false){
  const hadRideFocus=document.activeElement===toggle||document.activeElement===cancel||document.activeElement===skipRide;
  ride=null;manualPause=false;dock.hidden=true;car.position.set(s.x,0,s.z);onExit({x:s.x+2.2,z:s.z});
  if(reason)say((reason==='return'?'Returned to ':'Arrived at ')+s.name+'.');
  else say('');
  if(focusWorld||hadRideFocus)$('#world')?.focus();
 }
 function board(destination,skipAnimation=false){
  const from=nearest();if(!from||from.id===destination.id||ride||!canBoard())return false;
  beforeBoard();
  if(skipAnimation){dialog.close();finish(destination,'arrival',true);return true;}
  const path=route(from,destination);
  const legs=path.slice(0,-1).map((start,i)=>{
   const end=path[i+1],dx=end.x-start.x,dz=end.z-start.z;
   return {x:start.x,z:start.z,dx,dz,length:Math.hypot(dx,dz),yaw:Math.atan2(-dx,-dz)};
  });
  ride={from,to:destination,legs,segment:0,t:0,posedSegment:-1,posedT:0};lookYaw=lookPitch=0;manualPause=false;toggle.textContent='Pause';
  car.position.set(from.x,0,from.z);dialog.close();dock.hidden=false;say(rideStatus(false)+'.');toggle.focus();return true;
 }
 function render(){
  const revision=++menuRevision;
  body.replaceChildren();const here=nearest(),p=document.createElement('p');
  p.textContent=ride?'A trip is in progress.':here?'Board at '+here.name+'. Choose your destination.':'Choose a stop for walking directions. Board when you arrive.';body.append(p);
  let skip=null;
  if(here&&!ride){
   skip=document.createElement('input');skip.id='tramSkipAnimation';skip.type='checkbox';skip.checked=reduceMotion()===true;
   const label=document.createElement('label');label.id='tramSkipLabel';label.htmlFor='tramSkipAnimation';
   const text=document.createElement('span');text.textContent='Skip the ride animation for this trip';
   label.append(skip,text);body.append(label);
  }
  for(const stop of stops){
   const b=document.createElement('button');b.id='tramTo-'+stop.id;b.type='button';
   b.textContent=(here?'Ride to ':'Guide me to ')+stop.name;b.disabled=!!ride||here?.id===stop.id;
   b.onclick=()=>{
    if(!dialog.open||revision!==menuRevision||b.disabled||ride)return;
    if(here){if(nearest()?.id===here.id)board(stop,skip?.checked===true);}
    else{guideTo({x:stop.x+2.2,z:stop.z,name:stop.name+' tram stop'});dialog.close();}
   };
   body.append(b);
  }
  const onward=here&&!ride?getOnwardPlace(here.id):null;
  if(onward){
   const details=document.createElement('details');details.id='tramOnward';
   const summary=document.createElement('summary');summary.textContent='Walk from this platform';
   const walk=document.createElement('button');walk.type='button';walk.id='tramOnwardWalk';walk.textContent='Walk to '+onward.name;
   walk.onclick=()=>{
    if(!dialog.open||!details.open||walk.disabled||revision!==menuRevision||ride||nearest()?.id!==here.id)return;
    pause();guideTo({x:onward.x,z:onward.z,name:onward.name});dialog.close();
   };
   details.append(summary,walk);body.append(details);
  }
  if(here&&!ride){
   const timing=document.createElement('details');timing.id='tramTiming';
   const summary=document.createElement('summary');summary.textContent='Compare ride times';
   const note=document.createElement('p');note.textContent='Approximate animation time from '+here.name+', without pauses. Skipping the animation still takes you to the same platform.';
   const list=document.createElement('ul');
   for(const stop of stops){
    if(stop===here)continue;
    const path=route(here,stop);
    const distance=path.slice(1).reduce((sum,end,i)=>sum+Math.hypot(end.x-path[i].x,end.z-path[i].z),0);
    const item=document.createElement('li');item.textContent=stop.name+': about '+Math.round(distance/rideSpeed)+' seconds';list.append(item);
   }
   timing.append(summary,note,list);body.append(timing);
  }
 }
 function open(){if(dialog.open)return;pause();if(!ride)say('');render();guide.open=false;dialog.showModal();}nav.onclick=open;toggle.onclick=()=>{if(!ride)return;manualPause=!manualPause;toggle.textContent=manualPause?'Resume':'Pause';say(rideStatus(manualPause)+'.');};cancel.onclick=()=>{if(ride)finish(ride.from,'return');};
 skipRide.onclick=()=>{if(ride&&!dock.hidden&&!dialog.open&&!skipRide.disabled&&canSkip()){pause();finish(ride.to,'arrival',true);}};
 return {stops,route,open,board,get near(){return nearest()},get active(){return !!ride},get isOpen(){return dialog.open},cancel(){if(ride)finish(ride.from);},look(dx,dy){lookYaw-=dx*.004;lookPitch=Math.max(-1.1,Math.min(1.1,lookPitch-dy*.004));},update(dt,paused){
  if(!ride)return;
  let remaining=paused||manualPause?0:dt*rideSpeed;
  while(remaining>0){
   const {length}=ride.legs[ride.segment],step=Math.min(remaining,length-ride.t);
   ride.t+=step;remaining-=step;
   if(ride.t>=length){
    ride.segment++;ride.t=0;
    if(ride.segment===ride.legs.length){finish(ride.to,'arrival');return;}
   }
  }
  const leg=ride.legs[ride.segment];
  if(ride.segment!==ride.posedSegment||ride.t!==ride.posedT){
   const fraction=ride.t/leg.length;
   car.position.set(leg.x+leg.dx*fraction,0,leg.z+leg.dz*fraction);
   car.rotation.y=leg.yaw;ride.posedSegment=ride.segment;ride.posedT=ride.t;
  }
  // The world refreshes camera rotation before rides; reapply the view even while stopped.
  camera.position.set(car.position.x,2.05,car.position.z);
  camera.rotation.set(lookPitch,leg.yaw+lookYaw,0);
  rideStatus(manualPause||paused);
 }};
}
