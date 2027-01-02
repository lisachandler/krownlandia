import * as T from './vendor/three.module.js';
export function installRiverbend({scene,camera,colliders,pause,rewards,getCurrentSeat=()=>null,getVillagePlaces=()=>[],reduceMotion=()=>false}){
 const root=new T.Group();root.name='Riverbend riverside preview';scene.add(root);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.85}),stone=mat('#b1aaa0'),wood=mat('#866344'),green=mat('#385e53'),clay=mat('#b77851'),reed=mat('#bda576');
 const part=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;};
 const box=(x,y,z,w,h,d,m,solid=false)=>{const o=part(new T.BoxGeometry(w,h,d),m,x,y,z);if(solid)colliders.push({x,z,w:w/2+.25,d:d/2+.25});return o;};
 const water=part(new T.PlaneGeometry(6,42),new T.MeshStandardMaterial({color:'#548e9c',roughness:.24,metalness:.25}),-49,.18,153);water.rotation.x=-Math.PI/2;water.name='Riverbend water';colliders.push({x:-49,z:151.375,w:3.25,d:19.625},{x:-49,z:174.15,w:3.25,d:.1});
 box(-43,.12,153,5,.2,44,stone);box(-33,.1,130,24,.15,3,stone);box(-36,.1,165,16,.15,3,stone);
 // The rail posts are identical. Leave a gap at the existing bridge crossing.
 const postZ=Array.from({length:22},(_,i)=>132+i*2).filter(z=>z!==172);
 const postX=-45.6,postWidth=.12,postDepth=.12,postHeight=1.1;
 const posts=new T.InstancedMesh(new T.BoxGeometry(postWidth,postHeight,postDepth),wood,postZ.length);
 posts.name='Riverbend rail posts';posts.castShadow=posts.receiveShadow=true;
 const postPose=new T.Matrix4();
 postZ.forEach((z,i)=>{
  posts.setMatrixAt(i,postPose.makeTranslation(postX,postHeight/2,z));
  colliders.push({x:postX,z,w:postWidth/2+.25,d:postDepth/2+.25});
 });
 posts.computeBoundingSphere();root.add(posts);
 box(-45.6,.95,151,.12,.12,38,wood,true);
 const rippleMat=new T.MeshStandardMaterial({color:'#a1c8ca',transparent:true,opacity:.35});for(let i=0;i<25;i++)box(-49+Math.sin(i*2)*1.6,.195,134+i*1.55,1.1,.01,.035,rippleMat);
 const boats=[];for(let i=0;i<3;i++){const boat=new T.Group();boat.name='Riverbend lantern boat '+(i+1);root.add(boat);const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;boat.add(o);return o;};const hull=add(new T.SphereGeometry(1,12,8),wood,0,.35,0);hull.scale.set(.65,.24,1.65);add(new T.BoxGeometry(.09,.8,.09),wood,0,.6,0);const glow=new T.MeshStandardMaterial({color:'#ffdc8d',emissive:'#ffb44a',emissiveIntensity:.75});add(new T.SphereGeometry(.28,12,8),glow,0,1.1,0);const reflection=add(new T.CircleGeometry(.5,16),new T.MeshBasicMaterial({color:'#ffca73',transparent:true,opacity:.12,depthWrite:false}),0,.205,.1);reflection.rotation.x=-Math.PI/2;reflection.scale.set(.7,1.7,1);reflection.castShadow=false;boats.push({boat,glow,reflection,offset:i*Math.PI*2/3});}
 let elapsed=0,active=false,held=false,finished=false,motionHold=false,lastReduced=false;
 const inArea=()=>camera.position.x>=-45&&camera.position.x<=-39&&camera.position.z>=130&&camera.position.z<=175;
 let posedElapsed,posedActive,litNight;
 function pose(night=0){
  if(posedElapsed!==elapsed||posedActive!==active){
   posedElapsed=elapsed;posedActive=active;
   for(const b of boats){const angle=b.offset+elapsed/36*Math.PI*2;b.boat.position.set(-49+Math.sin(angle)*1.3,active?Math.sin(elapsed*1.7+b.offset)*.035:0,153+Math.cos(angle)*16);b.boat.rotation.y=Math.atan2(1.3*Math.cos(angle),-16*Math.sin(angle));b.reflection.position.y=.205-b.boat.position.y;}
  }
  const level=Number(night);
  if(litNight!==level){litNight=level;for(const b of boats){b.glow.emissiveIntensity=.55+level*1.3;b.reflection.material.opacity=.08+level*.2;}}
 }
 pose();

 box(-41,1,131.7,3,1.8,1,wood,true);
 part(new T.CylinderGeometry(.22,.35,.55,16),clay,-41.8,2.15,131.7);
 const sample=part(new T.CylinderGeometry(.22,.35,.55,16),clay,-40.2,2.15,131.7);sample.name='Riverbend pottery display sample';
 const basketSample=part(new T.CylinderGeometry(.4,.3,.38,16),reed,-41,2.05,131.7);
 basketSample.name='Riverbend basket display sample';
 const basketModel=new T.Group();basketModel.name='Riverbend practice basket';basketModel.position.set(-41,1.9,131.7);root.add(basketModel);
 const basketColors={light:mat('#d8b77a'),dark:mat('#805032')};
 const basketPiece=(name,g,y)=>{const mesh=new T.Mesh(g,basketColors.light);mesh.name=name;mesh.position.y=y;mesh.castShadow=mesh.receiveShadow=true;basketModel.add(mesh);return mesh;};
 const basketBase=basketPiece('Riverbend basket base',new T.CylinderGeometry(.23,.23,.045,24),.0225);
 const basketBands=Array.from({length:4},(_,i)=>{
  const r=.23+i*.027,top=r+.027;
  return basketPiece('Riverbend basket band '+(i+1),new T.LatheGeometry([[r,.0],[top,.08],[top-.025,.08],[r-.025,0],[r,0]].map(([x,y])=>new T.Vector2(x,y)),32),.04+i*.08);
 });
 const basketHandles=Object.fromEntries([['arched',.25],['low',.10]].map(([name,height])=>{
  const points=Array.from({length:25},(_,i)=>{const a=Math.PI*i/24;return new T.Vector3(.325*Math.cos(a),height*Math.sin(a),0);});
  return [name,basketPiece('Riverbend basket '+name+' handle',new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.025,8,false),.36)];
 }));
 function showBasket(bands,handle){
  basketSample.visible=!bands.length;basketModel.visible=Boolean(bands.length);
  basketBase.visible=Boolean(bands.length);
  basketBands.forEach((mesh,i)=>{mesh.visible=Boolean(bands[i]);if(bands[i])mesh.material=basketColors[bands[i]];});
  for(const [name,mesh] of Object.entries(basketHandles))mesh.visible=bands.length===4&&handle===name;
 }
 // Replace only the right-hand display sample while practicing. Prebuild the four
 // possible combinations; the furniture footprint and its collider do not change.
 const potteryModel=new T.Group();potteryModel.name='Riverbend practice pottery';potteryModel.position.set(-40.2,1.9,131.7);root.add(potteryModel);
 const glaze=mat('#603528'),dotGeometry=new T.SphereGeometry(.025,8,6);
 const potteryShapes={};
 for(const [id,profile,bandRadius,bandHeight] of [
  ['bowl',[[0,0],[.13,0],[.20,.055],[.29,.14],[.30,.19],[.30,.29],[.27,.29],[.27,.20],[.19,.09],[.12,.04],[0,.04]],.30,.24],
  ['vase',[[0,0],[.14,0],[.21,.08],[.24,.18],[.24,.36],[.20,.43],[.13,.49],[.15,.61],[.12,.61],[.10,.49],[.17,.41],[.21,.34],[.21,.19],[.16,.07],[0,.04]],.24,.27],
 ]){
  const group=new T.Group();group.name='Riverbend practice '+id;potteryModel.add(group);
  function piece(parent,geometry,material){const mesh=new T.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;}
  piece(group,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32),clay);
  const waves=new T.Group();waves.name='Riverbend '+id+' waves';group.add(waves);
  const points=Array.from({length:64},(_,i)=>{const a=i*Math.PI*2/64,r=bandRadius+.012;return new T.Vector3(r*Math.sin(a),bandHeight+.025*Math.sin(6*a),r*Math.cos(a));});
  piece(waves,new T.TubeGeometry(new T.CatmullRomCurve3(points,true),96,.012,6,true),glaze);
  const dots=new T.Group();dots.name='Riverbend '+id+' dots';group.add(dots);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,r=bandRadius+.012;piece(dots,dotGeometry,glaze).position.set(r*Math.sin(a),bandHeight,r*Math.cos(a));}
  potteryShapes[id]={group,waves,dots};
 }
 function showPottery(shape,pattern){
  sample.visible=!shape;potteryModel.visible=Boolean(shape);
  for(const [id,{group,waves,dots}] of Object.entries(potteryShapes)){
   group.visible=id===shape;waves.visible=id===shape&&pattern==='waves';dots.visible=id===shape&&pattern==='dots';
  }
 }
 box(-43,.6,143,.8,.2,2.8,wood,true);box(-42.65,1.05,143,.12,.9,2.8,wood);const seats=[{name:'Riverbend lantern-boat viewing bench',x:-43,z:143,y:1.5,yaw:Math.PI/2,approach:{x:-41.5,z:143},kind:'riverbend'}];
 function sign(text,x,y,z,w,h){const c=document.createElement('canvas');c.width=Math.round(w*160);c.height=Math.round(h*160);const ctx=c.getContext('2d');ctx.fillStyle='#315a4a';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#fff0c8';ctx.textAlign='center';ctx.textBaseline='middle';let size=c.height*.5;ctx.font=size+'px Georgia';size*=Math.min(1,c.width*.92/ctx.measureText(text).width);ctx.font=size+'px Georgia';ctx.fillText(text,c.width/2,c.height/2);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;part(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide}),x,y,z);}
 sign('RIVERBEND RIVERSIDE',-41,3.1,131.9,6,.8);
 const boardPoint={x:-41,z:133.5,name:'Riverbend riverside discovery display'};const near=()=>Math.hypot(camera.position.x-boardPoint.x,camera.position.z-boardPoint.z)<1.5;
 const canRead=()=>near()||seats.includes(getCurrentSeat());
 const dialog=document.createElement('dialog');dialog.id='riverbendMenu';dialog.setAttribute('aria-labelledby','riverbendTitle');const title=document.createElement('h2');title.id='riverbendTitle';title.textContent='Riverbend Riverside';const intro=document.createElement('p');intro.textContent='The original Riverbend village description celebrates a gently flowing river, fishing and agriculture, lantern boats at its annual River Festival, pottery and woven baskets. This small riverside preview and its location are a new interpretation; three cottages are now open nearby, with a short lantern-boat preview inspired by the annual festival.';const story=document.createElement('p');story.id='riverbendStory';story.setAttribute('role','status');const status=document.createElement('p');status.id='riverbendStatus';const actions=document.createElement('div');const topics=[['festival','River Festival','The original village celebrates an annual River Festival with lantern-adorned boats lighting the river at night. Try the optional 36-second lantern-boat preview here. It is a local scenic animation, not a scheduled community event.'],['crafts','Pottery and baskets','Riverbend’s craftspeople make pottery and woven baskets for markets and festivals. Look for the earthenware vessels and basket at this display.'],['river','Life beside the river','Fishing and agriculture support Riverbend in the original description, alongside cobblestone streets and cottages. Three cottages are now open along the northern lane.']];for(const [id,label,text]of topics){const b=document.createElement('button');b.id='riverbendTopic-'+id;b.textContent=label;b.onclick=()=>{if(!canRead()||!dialog.open)return;story.textContent=text;rewards.completeRiverbend();refresh();};actions.append(b);}const reward=document.createElement('button');reward.id='riverbendRewards';reward.textContent='Find riverside rewards';reward.onclick=()=>{if(!canRead()||!dialog.open)return;pause();rewards.guideTo('riverbend');dialog.close();};const close=document.createElement('button');close.id='riverbendClose';close.textContent='Return to the riverside';close.onclick=()=>dialog.close();dialog.append(title,intro,actions,story,status,reward,close);document.body.append(dialog);const css=document.createElement('link');css.rel='stylesheet';css.href='riverbend.css';document.head.append(css);
 // Practice craft: session-only, separate from discovery and reward eligibility.
 const workshop=document.createElement('details');workshop.id='riverbendCraft';
 const craftSummary=document.createElement('summary');craftSummary.textContent='Try pottery · optional';
 const craftNote=document.createElement('p');craftNote.textContent='A playful interpretation of Riverbend’s pottery tradition (historical description, page 3). Choose a shape and decoration, then finish your practice piece. No timer, points or purchases. Close this panel to see your design on the riverside display. Your design lasts until this page reloads; it is not a saved keepsake.';
 const vessel=document.createElement('div');vessel.id='riverbendVessel';vessel.setAttribute('aria-hidden','true');
 const craftStatus=document.createElement('p');craftStatus.id='riverbendCraftStatus';craftStatus.setAttribute('role','status');craftStatus.setAttribute('aria-atomic','true');
 let craftShape='',craftPattern='',craftFinished=false;
 const shapeButtons=[],patternButtons=[];
 const canCraft=()=>dialog.open&&workshop.open&&canRead();
 function craftChoices(legendText,options,kind,buttons){
  const group=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=legendText;group.append(legend);
  for(const [id,label] of options){const button=document.createElement('button');button.type='button';button.id='riverbendCraft-'+id;button.textContent=label;button.onclick=()=>{if(!canCraft()||craftFinished||(kind==='pattern'&&!craftShape))return;if(kind==='shape')craftShape=id;else craftPattern=id;renderCraft();};buttons.push({button,id});group.append(button);}return group;
 }
 const shapes=craftChoices('1. Shape the clay',[['bowl','Bowl'],['vase','Vase']],'shape',shapeButtons);
 const patterns=craftChoices('2. Add a decoration',[['waves','River waves'],['dots','Pebble dots']],'pattern',patternButtons);
 const finishCraft=document.createElement('button');finishCraft.type='button';finishCraft.id='riverbendCraft-finish';finishCraft.textContent='3. Finish practice piece';finishCraft.onclick=()=>{if(!canCraft()||!craftShape||!craftPattern||craftFinished)return;craftFinished=true;renderCraft();reviseCraft.focus();};
 const reviseCraft=document.createElement('button');reviseCraft.type='button';reviseCraft.id='riverbendCraft-revise';reviseCraft.textContent='Revise this piece';
 reviseCraft.onclick=()=>{if(!canCraft()||!craftFinished)return;craftFinished=false;renderCraft();shapeButtons.find(({id})=>id===craftShape).button.focus();};
 const resetCraft=document.createElement('button');resetCraft.type='button';resetCraft.id='riverbendCraft-reset';resetCraft.textContent='Start another piece';resetCraft.onclick=()=>{if(!canCraft())return;craftShape='';craftPattern='';craftFinished=false;renderCraft();shapeButtons[0].button.focus();};
 function renderCraft(){
  for(const {button,id} of shapeButtons){button.disabled=craftFinished;button.setAttribute('aria-pressed',String(craftShape===id));}
  for(const {button,id} of patternButtons){button.disabled=!craftShape||craftFinished;button.setAttribute('aria-pressed',String(craftPattern===id));}
  finishCraft.disabled=!craftShape||!craftPattern||craftFinished;
  reviseCraft.hidden=!craftFinished;resetCraft.disabled=!craftShape;
  vessel.className='craft-vessel '+craftShape+' '+craftPattern;vessel.hidden=!craftShape;
  showPottery(craftShape,craftPattern);
  const hasDesign=Boolean(craftShape&&craftPattern);
  potteryGuide.href=potteryGuideBase+(hasDesign?'-'+craftShape+'-'+craftPattern:'');
  potteryGuide.textContent=hasDesign?'Preview this design without 3D (new tab)':'Preview a pottery design without 3D (new tab)';
  const design=craftShape+' with '+(craftPattern==='waves'?'river waves':'pebble dots');
  craftStatus.textContent=craftFinished?'Finished: your '+design+'. Revise it here, or start another piece.':!craftShape?'Step 1 of 3 · Choose a bowl or vase.':!craftPattern?'Step 2 of 3 · Your '+craftShape+' is shaped. Choose a decoration.':'Step 3 of 3 · Your '+design+' is ready to finish.';
 }
 const potteryGuideBase='/reports/village-craft-guide.html#riverbend-pottery';
 const potteryGuide=document.createElement('a');potteryGuide.id='riverbendPotteryGuide';potteryGuide.target='_blank';potteryGuide.rel='noopener';
 const potteryGuideRow=document.createElement('p');potteryGuideRow.append(potteryGuide);
 workshop.append(craftSummary,craftNote,shapes,patterns,vessel,craftStatus,finishCraft,reviseCraft,resetCraft,potteryGuideRow);dialog.append(workshop);renderCraft();
 const basket=createBasketPractice({canUse:()=>dialog.open&&canRead(),showBasket});dialog.append(basket.panel);
 const casting=createCastingPractice(()=>dialog.open&&canRead());dialog.append(casting.panel);
 const waterStudy=document.createElement('details');waterStudy.id='riverbendWaterStudy';waterStudy.open=false;
 const waterTitle=document.createElement('summary');waterTitle.textContent='Notice the water · optional';
 const waterPrompt=document.createElement('p');waterPrompt.textContent='Picture the quiet bank, a reflection and a patch of broken light. Which detail would you share with someone who couldn’t see the river? This prototype reading draws on Revitalized Living Water (@Cooprativeos, historical inventory page 15).';
 const waterLink=document.createElement('a');waterLink.id='riverbendWaterStudyLink';waterLink.href='/reports/living-water-study.html';waterLink.target='_blank';waterLink.rel='noopener';waterLink.textContent='Read Three ways to notice water (new tab)';
 const observationPrompt=document.createElement('p');observationPrompt.id='riverbendObservationPrompt';observationPrompt.textContent='From the riverbank or bench, describe one detail you can see, such as the outline of a boat or the light on the water. What might you infer from it? Name one thing you cannot tell from that detail alone. You can also imagine the scene or describe it aloud. This practice is inspired by Aqua Discovery (@kyriakos, historical inventory page 13); it does not record answers or award points.';
 const observationLink=document.createElement('a');observationLink.id='riverbendObservationLink';observationLink.href='/reports/aqua-discovery-observation.html';observationLink.target='_blank';observationLink.rel='noopener';observationLink.textContent='Try the fictional observation cards (new tab)';
 const observationRow=document.createElement('p');observationRow.append(observationLink);
 waterStudy.append(waterTitle,waterPrompt,waterLink,observationPrompt,observationRow);dialog.append(waterStudy);
 const previewNote=document.createElement('p');previewNote.textContent='Lantern-boat preview · 36 seconds. Watch from the bank or viewing bench. Night view makes the lanterns brighter. Choose the still view to hold the boats at their starting points. With reduced motion, either option starts still. This scenic preview does not add points.';
 const startButton=document.createElement('button');startButton.id='riverFestivalStart';startButton.textContent='Start lantern-boat preview';startButton.onclick=()=>launch(false);
 const stillButton=document.createElement('button');stillButton.id='riverFestivalStill';stillButton.textContent='View lantern boats still';stillButton.onclick=()=>launch(true);
 const benchButton=document.createElement('button');benchButton.id='riverFestivalBench';benchButton.textContent='Find the river viewing bench';benchButton.onclick=()=>{if(!canRead()||!dialog.open)return;pause();rewards.guideToPoint({...seats[0].approach,name:seats[0].name});dialog.close();};dialog.append(previewNote,startButton,stillButton,benchButton);
 const stillGuide=document.createElement('a');stillGuide.id='riverFestivalStillGuide';stillGuide.href='/reports/village-craft-guide.html#riverbend-lanterns';stillGuide.target='_blank';stillGuide.rel='noopener';stillGuide.textContent='Read about the lantern boats without motion (new tab)';
 const stillRow=document.createElement('p');stillRow.append(stillGuide);dialog.append(stillRow);
 const villageLinks=document.createElement('details');villageLinks.id='riverbendVillageLinks';const villageSummary=document.createElement('summary');villageSummary.textContent='Explore the village';const villageList=document.createElement('div');villageLinks.append(villageSummary,villageList);dialog.append(villageLinks);
 function refreshVillageLinks(){villageLinks.open=false;villageList.replaceChildren();for(const point of getVillagePlaces()){const button=document.createElement('button');button.id='riverbendWalk-'+point.id;button.textContent='Walk to '+point.name;button.onclick=()=>{if(!canRead()||!dialog.open)return;pause();rewards.guideToPoint({x:point.x,z:point.z,name:point.name});dialog.close();};villageList.append(button);}villageLinks.hidden=villageList.children.length===0;}
 const dock=document.createElement('div');dock.id='riverFestival';dock.hidden=true;const label=document.createElement('span');label.id='riverFestivalStatus';const hold=document.createElement('button');hold.id='riverFestivalPause';hold.textContent='Pause';hold.setAttribute('aria-describedby',label.id);hold.onclick=()=>{if(active&&!dock.hidden){held=!held;motionHold=false;hold.textContent=held?'Resume':'Pause';}};const stop=document.createElement('button');stop.id='riverFestivalStop';stop.textContent='Stop';stop.onclick=()=>{active=false;held=false;finished=false;motionHold=false;elapsed=0;pose(lastNight);dock.hidden=true;};dock.append(label,hold,stop);document.body.append(dock);let lastNight=0,lastStatus='';
 function setPreviewStatus(text){if(lastStatus!==text){lastStatus=text;label.textContent=text;}}
 const motionMessage='Lantern boats are still · Choose Resume to start movement';
 function launch(still){if(canRead()&&dialog.open&&start(still))hold.focus();}
 function start(still=false){if(active||!inArea())return false;pause();elapsed=0;active=true;lastReduced=!!reduceMotion();held=motionHold=still||lastReduced;finished=false;dialog.close();hold.hidden=false;hold.textContent=held?'Resume':'Pause';stop.textContent='Stop';dock.hidden=false;pose(lastNight);setPreviewStatus(held?motionMessage:'Lantern boats · 36s');return true;}
 function update(dt,blocked=false,night=0){lastNight=night;if((active||finished)&&!inArea()){stop.onclick();return;}const reduced=!!reduceMotion();if(reduced&&!lastReduced&&active&&!held){held=motionHold=true;hold.textContent='Resume';}lastReduced=reduced;if(active&&!held&&!blocked){elapsed=Math.min(36,elapsed+Math.max(0,Math.min(dt,.1)));if(elapsed>=36){active=false;finished=true;stop.textContent='Dismiss';if(document.activeElement===hold)stop.focus();hold.hidden=true;}}pose(night);const hidden=blocked||(!active&&!finished);if(dock.hidden!==hidden)dock.hidden=hidden;if(active)setPreviewStatus(motionHold?motionMessage:(held||blocked?'Paused · ':'Lantern boats · ')+Math.ceil(36-elapsed)+'s');else if(finished)setPreviewStatus('Preview finished · Visit the display to replay');}
 function refresh(){const st=rewards.state();status.textContent=st.claims.includes('riverbend:task')?'Your Riverbend discovery reward is collected.':st.done.includes('riverbend-board')?'Story explored · 20 task points are ready at the Riverbend rewards station.':'Explore one story to unlock 20 task points.';if(!st.saved)status.textContent+=' Progress lasts for this visit only.';}
 return {seats,boardPoint,start,update,state:()=>({active,paused:held,elapsed,finished}),get near(){return near()},get isOpen(){return dialog.open},open(){if(!canRead()||dialog.open)return false;pause();story.textContent='Choose a Riverbend story to explore.';refresh();refreshVillageLinks();workshop.open=false;basket.panel.open=false;casting.close();waterStudy.open=false;dialog.showModal();return true;}};
}

// Local practice only: no storage, rewards, timers or network calls.
function createBasketPractice({canUse,showBasket}) {
  const make = (tag, id, text) => {
    const node = document.createElement(tag);
    if (id) node.id = 'riverbendBasket' + id;
    if (text) node.textContent = text;
    return node;
  };
  const panel = make('details', '');
  panel.id = 'riverbendBasket'; panel.open = false;
  const summary = make('summary', 'Summary', 'Try basket weaving · optional');
  const note = make('p', 'Note', 'Inspired by Riverbend’s woven baskets (historical description, page 3). Add four bands, then choose a handle. These colors and steps are a playful prototype, not real basket-making instructions. No timer, points or purchases. Close this panel to see your basket on the riverside display. Your design lasts until reload; it is not a saved keepsake.');
  const preview = make('div', 'Preview'); preview.setAttribute('aria-hidden', 'true');
  const status = make('p', 'Status'); status.setAttribute('role', 'status'); status.setAttribute('aria-atomic', 'true');
  const bands = [], colors = ['light', 'dark'];
  let handle = '', finished = false;
  const allowed = () => panel.open && canUse();
  const button = (id, label, action) => {
    const b = make('button', id, label); b.type = 'button';
    b.onclick = () => { if (allowed()) action(); }; return b;
  };
  const bandGroup = make('fieldset'); bandGroup.append(make('legend', null, '1. Weave four bands'));
  const bandButtons = colors.map(color => button(color, 'Add ' + color + ' band', () => {
    if (finished || bands.length >= 4) return;
    bands.push(color); render(); if (bands.length === 4) handleButtons[0].focus();
  }));
  bandGroup.append(...bandButtons);
  const undo = button('Undo', 'Undo last band', () => {
    if (finished || !bands.length) return;
    bands.pop(); handle = ''; render(); bandButtons[0].focus();
  }); bandGroup.append(undo);
  const handleGroup = make('fieldset'); handleGroup.append(make('legend', null, '2. Choose a handle'));
  const handles = ['arched', 'low'];
  const handleButtons = handles.map(value => button(value, value === 'arched' ? 'Arched handle' : 'Low handle', () => {
    if (finished || bands.length !== 4) return;
    handle = value; render(); finish.focus();
  })); handleGroup.append(...handleButtons);
  const edits = make('details', 'Edits');
  edits.append(make('summary', 'EditTitle', 'Change one band'));
  const editButtons = Array.from({length:4}, (_,i)=>button('Edit'+i, '', ()=>{
    if(!edits.open||finished||bands.length!==4)return;
    bands[i]=bands[i]===colors[0]?colors[1]:colors[0];render();
  }));
  edits.append(...editButtons);
  const revise = button('Revise', 'Revise finished basket', ()=>{
    if(!finished)return;
    finished=false;render();edits.open=true;editButtons[0].focus();
  });
  const finish = button('Finish', '3. Finish basket', () => {
    if (finished || bands.length !== 4 || !handle) return;
    finished = true; render(); reset.focus();
  });
  const reset = button('Reset', 'Start another basket', () => {
    bands.length = 0; handle = ''; finished = false; render(); bandButtons[0].focus();
  });
  const guide = make('a', 'Guide');
  const guideBase = '/reports/village-craft-guide.html#riverbend-baskets';
  guide.target = '_blank'; guide.rel = 'noopener';
  function render() {
    guide.href = bands.length ? guideBase + '-' + bands.map(color => color[0]).join('').padEnd(4,'n') + '-' + (handle || 'none') : guideBase;
    guide.textContent = bands.length ? 'Open this basket pattern without 3D (new tab)' : 'Plan a basket pattern without 3D (new tab)';
    bandButtons.forEach(b => { b.disabled = finished || bands.length === 4; });
    handleButtons.forEach((b, i) => { b.disabled = finished || bands.length !== 4; b.setAttribute('aria-pressed', String(handle === handles[i])); });
    undo.disabled = finished || !bands.length;
    revise.hidden = revise.disabled = !finished;
    edits.hidden = finished || bands.length !== 4;
    if(edits.hidden)edits.open=false;
    editButtons.forEach((b,i)=>{
      b.disabled=edits.hidden;
      b.textContent='Band '+(i+1)+(i===0?' (bottom)':i===3?' (top)':'')+
        ': '+(bands[i]||'empty')+' · switch to '+(bands[i]===colors[0]?colors[1]:colors[0]);
    });
    finish.disabled = finished || bands.length !== 4 || !handle;
    reset.disabled = !bands.length;
    showBasket(bands,handle);
    preview.className = 'basket-preview ' + handle; preview.hidden = !bands.length;
    preview.replaceChildren(...bands.map((color, i) => {
      const row = make('div'); row.className = 'basket-band ' + color + (i % 2 ? ' offset' : ''); return row;
    }));
    const pattern = bands.length ? ' Bands from bottom to top: ' + bands.join(', ') + '.' : '';
    status.textContent = (finished ? 'Finished basket with a ' + handle + ' handle.'
      : bands.length < 4 ? 'Bands ' + bands.length + ' of 4. Add a light or dark band.'
      : !handle ? 'Four bands woven. Choose a handle.' : 'Your basket is ready to finish with a ' + handle + ' handle.') + pattern;
  }
  panel.append(summary, note, bandGroup, handleGroup, edits, preview, status, finish, revise, reset, guide);
  render(); return {panel};
}


function createCastingPractice(canRead){
 const make=(tag,id,text)=>{const n=document.createElement(tag);n.id='riverbendCast'+id;if(text)n.textContent=text;return n;};
 const panel=make('details',''),summary=make('summary','Summary','Try a riverside cast');
 const note=make('p','Note','Riverbend’s page-3 village description mentions fishing. Try an imagined float cast from the bank. There is no timer, catch or score.');
 const status=make('p','Status');status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
 const near=make('button','Near','Cast near the bank'),far=make('button','Far','Cast into the current'),reel=make('button','Reel','Reel in');
 let cast=null;
 function show(line){status.textContent=line;near.disabled=far.disabled=cast!==null;reel.disabled=cast===null;}
 function reset(){cast=null;show('Line ready. Choose where to cast.');}
 for(const [button,water] of [[near,'bank'],[far,'current']]){
  button.type='button';button.onclick=()=>{
   if(!panel.open||!canRead()||cast!==null)return;
   cast=water;show(water==='bank'?'The float rests beside the bank. Reel in when ready.':'The float drifts along the current. Reel in when ready.');reel.focus();
  };
 }
 reel.type='button';reel.onclick=()=>{
  if(!panel.open||!canRead()||cast===null)return;
  const last=cast;cast=null;show(last==='bank'?'The float lifts out, leaving a ring by the bank. Your line is ready again.':'The float trails a curved wake back to shore. Your line is ready again.');(last==='bank'?near:far).focus();
 };
 const guide=make('a','Guide','Try the float exercise without 3D (new tab)');
 guide.href='/reports/village-craft-guide.html#riverbend-casting';guide.target='_blank';guide.rel='noopener';
 const guideRow=document.createElement('p');guideRow.append(guide);
 panel.append(summary,note,near,far,reel,status,guideRow);panel.ontoggle=()=>{if(!panel.open)reset();};
 reset();return {panel,close(){panel.open=false;reset();}};
}
