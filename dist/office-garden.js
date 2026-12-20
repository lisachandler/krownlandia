import * as T from './vendor/three.module.js';
export function installOfficeGarden({scene,camera,colliders,pause,rewards,getCurrentSeat=()=>null,ogStudio}){
 const group=new T.Group();group.name='Community Office Garden';scene.add(group);
 const white=new T.MeshStandardMaterial({color:'#fff5e3'}),wood=new T.MeshStandardMaterial({color:'#956c48'}),leaf=new T.MeshStandardMaterial({color:'#427752'}),pink=new T.MeshStandardMaterial({color:'#e68caf'}),navy=new T.MeshStandardMaterial({color:'#204c54'}),glass=new T.MeshPhysicalMaterial({color:'#b9e2df',transparent:true,opacity:.38,roughness:.15,side:T.DoubleSide});
 const part=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;};
 const box=(x,y,z,w,h,d,m,solid=false)=>{const o=part(new T.BoxGeometry(w,h,d),m,x,y,z);if(solid)colliders.push({x,z,w:w/2+.25,d:d/2+.25});return o;};
 box(14.7,.05,-12,4.6,.1,20,white);box(14.7,.12,-18.5,4.4,.15,6.5,wood);
 const pose=new T.Matrix4();
 function gardenBatch(name,geometry,material,positions){
  const mesh=new T.InstancedMesh(geometry,material,positions.length);
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
  positions.forEach(([x,y,z],i)=>mesh.setMatrixAt(i,pose.makeTranslation(x,y,z)));
  mesh.computeBoundingSphere();group.add(mesh);
 }
 // White arches face the same arrival side as Lisa's Coffee Shop.
 const archDepths=[-12,-21.7],archPosts=archDepths.flatMap(z=>[12.6,16.8].map(x=>[x,1.3,z]));
 for(const [x,,z] of archPosts)colliders.push({x,z,r:.15});
 gardenBatch('Office Garden arch posts',new T.CylinderGeometry(.11,.15,2.6,12),white,archPosts);
 const arch=Array.from({length:25},(_,i)=>{const a=i*Math.PI/24;return new T.Vector3(14.7+Math.cos(a)*2.1,2.6+Math.sin(a)*.8,0);});
 gardenBatch('Office Garden arch crowns',new T.TubeGeometry(new T.CatmullRomCurve3(arch),32,.14,8,false),white,archDepths.map(z=>[0,0,z]));
 box(14.7,3.5,-18.5,4.5,.1,6.8,glass);
 gardenBatch('Office Garden roof ribs',new T.BoxGeometry(.09,.1,6.8),white,[12.6,14.7,16.8].map(x=>[x,3.56,-18.5]));
 box(14.7,1.35,-21.7,4.2,2.7,.18,white,true);box(12.6,.5,-18.5,.14,1,6.2,white,true);box(12.6,1.8,-18.5,.06,1.6,6.2,glass);
 function sign(lines,x,y,z,w,h,rotation=0){const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#204c54';ctx.fillRect(0,0,1024,512);ctx.textAlign='center';ctx.fillStyle='#fff1cd';lines.forEach((line,i)=>{ctx.font=(i===0?'bold 46px':'34px')+' sans-serif';ctx.fillText(line,512,115+i*115);});const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;const o=part(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide}),x,y,z);o.rotation.y=rotation;return o;}
 sign(['COMMUNITY OFFICE GARDEN','Imagine · Create · Connect','Community idea: @lisachandler'],14.7,3.95,-11.85,4.7,1.15);
 const seats=[];for(const x of [13.6,15.8]){box(x,1,-20,1.4,.13,.85,wood,true);for(const dx of [-.5,.5])box(x+dx,.5,-20,.08,1,.5,white);box(x,.57,-18.4,.68,.14,.7,navy,true);box(x,.99,-18.08,.68,.75,.09,wood);for(const dx of [-.23,.23])box(x+dx,.28,-18.4,.07,.55,.5,wood);box(x,.1+1,-20,.55,.04,.36,white);box(x+.43,1.2,-20,.12,.22,.12,pink);seats.push({name:'Community Office Garden work chair',x,z:-18.4,y:1.4,yaw:0,approach:{x,z:-16.95},kind:'office'});}
 // A Pyramid Garden study fits on the west desk beside its existing paper and mug.
 let tierBase=1+.13/2;
 for(const [width,height,material] of [[.30,.08,navy],[.22,.08,leaf],[.14,.08,leaf],[.07,.08,pink]]){
  const tier=box(13.12,tierBase+height/2,-20,width,height,width,material);
  tier.name='Pyramid Garden study';
  tierBase+=height;
 }
 part(new T.CylinderGeometry(.6,.6,.12,20),wood,16,1,-7.2);part(new T.CylinderGeometry(.06,.1,.9,10),white,16,.5,-7.2);colliders.push({x:16,z:-7.2,r:.6});box(16,.56,-5.5,.75,.15,.7,navy,true);box(16,1,-5.15,.75,.75,.1,wood);seats.push({name:'Community Office Garden terrace chair',x:16,z:-5.5,y:1.4,yaw:0,approach:{x:16,z:-4.15},kind:'office'});
 // Small herb planters leave the central walking aisle open.
 const planterDepths=[-10,-15],plantPositions=[[],[]];
 for(const z of planterDepths){
  colliders.push({x:16.6,z,w:.5/2+.25,d:.8/2+.25});
  for(let i=0;i<5;i++)plantPositions[i%2].push([16.6+Math.sin(i)*.1,.85,z+Math.cos(i)*.22]);
 }
 gardenBatch('Office Garden planter boxes',new T.BoxGeometry(.5,.65,.8),wood,planterDepths.map(z=>[16.6,.35,z]));
 const plantGeo=new T.SphereGeometry(.13,7,5);
 gardenBatch('Office Garden greenery',plantGeo,leaf,plantPositions[0]);
 gardenBatch('Office Garden pink blooms',plantGeo,pink,plantPositions[1]);
 box(16.95,1.6,-13.7,.1,1.5,1.6,wood,true);sign(['PROJECT BOARD','Explore a community idea','Library · Square · Garden'],16.86,1.7,-13.7,1.5,1.2,-Math.PI/2);
 const boardPoint={x:14.7,z:-13.7,name:'Community Office Garden project board'};
 const near=()=>Math.hypot(camera.position.x-boardPoint.x,camera.position.z-boardPoint.z)<1.5;
 const canRead=()=>near()||seats.includes(getCurrentSeat());
 const dialog=document.createElement('dialog');dialog.id='officeGardenMenu';dialog.setAttribute('aria-labelledby','officeGardenTitle');const title=document.createElement('h2');title.id='officeGardenTitle';title.textContent='Community Office Garden';const intro=document.createElement('p');intro.textContent='An indoor/outdoor coworking garden with white arches, beside Lisa’s Coffee Shop. Based on @lisachandler’s contribution to the original Krownlandia places list.';const about=document.createElement('details');about.id='officeGardenAbout';const aboutSummary=document.createElement('summary');aboutSummary.textContent='About this garden';const study=document.createElement('p');study.id='officePyramidStudy';study.textContent='Pyramid Garden study: Four square tiers narrow toward a pink cap on the west worktable. This tabletop interpretation takes its name from Pyramid Garden (@ajayblee, historical inventory page 13).';const studyGuide=document.createElement('a');studyGuide.id='officePyramidGuide';studyGuide.href='/reports/green-corner.html#pyramid-study';studyGuide.target='_blank';studyGuide.rel='noopener';studyGuide.textContent='Try the Pyramid Garden study without 3D (new tab)';about.append(aboutSummary,intro,study,studyGuide);const invitation=document.createElement('p');invitation.textContent='Explore an original community idea, then follow walking directions to its place in the world.';const choices=document.createElement('div');choices.id='officeProjects';choices.setAttribute('role','group');choices.setAttribute('aria-label','Community ideas');const detail=document.createElement('p');detail.id='officeProjectDetail';detail.setAttribute('role','status');detail.setAttribute('aria-atomic','true');const status=document.createElement('p');status.id='officeGardenStatus';status.setAttribute('role','status');const reward=document.createElement('button');reward.id='officeGardenReward';reward.textContent='Guide me to garden rewards';reward.onclick=()=>{if(!canRead()||!dialog.open)return;pause();rewards.guideTo('office');dialog.close();};const close=document.createElement('button');close.id='officeGardenClose';close.textContent='Return to the garden';close.onclick=()=>{pause();dialog.close();};document.body.append(dialog);const css=document.createElement('link');css.rel='stylesheet';css.href='office-garden.css';document.head.append(css);
 let selected=null;const destinations={library:{x:30,z:40,name:'Library of Alexandria reading desk'},square:{x:8,z:47,name:'Town Square community board'},produce:{x:-37,z:53,name:'Community Produce Garden watering bench'}};const visit=document.createElement('button');visit.id='officeProjectVisit';visit.hidden=true;visit.onclick=()=>{if(!selected||!canRead()||!dialog.open)return;pause();rewards.guideToPoint(destinations[selected]);dialog.close();};visit.setAttribute('aria-describedby','officeProjectDetail');
 const projects=[['library','Library of Alexandria','Original place contribution: @Jauregui9821. Imagine a welcoming reading space: what would you like visitors to discover there?'],['square','Krownlandia Town Square','Original place contribution: @lisachandler. Imagine a community gathering: what activity would bring neighbors together?'],['produce','Community Produce Garden','Original place contribution: @lisachandler. Imagine a shared harvest: what would you grow and share with your neighbors?']];
 function updateStatus(){const state=rewards.state();reward.textContent=state.claims.includes('office:task')?'Revisit garden rewards · task claimed':state.done.includes('office-idea')?'Find my 20-point garden reward':'Guide me to garden rewards';status.textContent=state.claims.includes('office:task')?'Your garden task reward has been collected. Keep exploring ideas or enjoy a seat.':state.done.includes('office-idea')?'Idea explored · 20 task points are ready at the garden rewards station.':'Explore an idea to unlock 20 task points at the garden rewards station.';if(!state.saved)status.textContent+=' Progress is available for this visit; browser storage is unavailable.';}
 for(const [id,name,text] of projects){const b=document.createElement('button');b.id='officeProject-'+id;b.textContent='Explore '+name;b.setAttribute('aria-pressed','false');b.onclick=()=>{if(!canRead()||!dialog.open)return;selected=id;detail.textContent=text+' This place is now open to explore in Krownlandia.';visit.textContent='Visit '+name;visit.hidden=false;for(const [projectId] of projects)document.querySelector('#officeProject-'+projectId).setAttribute('aria-pressed',String(projectId===id));rewards.completeOfficeIdea();updateStatus();};choices.append(b);}
 choices.append(visit);
 const green=document.createElement('details');green.id='officeGreenCorner';
 const greenTitle=document.createElement('summary');greenTitle.textContent='Plan a green corner';
 const greenCredit=document.createElement('p');greenCredit.textContent='Inspired by Green World Park (@gorayii, historical inventory page 15). These small layouts are new prototype ideas, not a reconstruction.';
 const greenLabel=document.createElement('label');greenLabel.htmlFor='greenCornerPlan';greenLabel.textContent='Choose a layout to compare';
 const greenPlan=document.createElement('select');greenPlan.id='greenCornerPlan';
 const greenFeedback=document.createElement('p');greenFeedback.id='greenCornerFeedback';greenFeedback.setAttribute('role','status');
 const plans=[
  ['', 'Choose a layout', 'Imagine a small park entrance with room for one path, two beds and a bench.'],
  ['direct', 'Direct path', 'A straight path keeps the crossing short. Place the bench in a side bay so a person stopping to rest does not block the route.'],
  ['loop', 'Loop around the beds', 'A loop lets visitors see both sides of the planting beds, but takes more path space. Leave room for people to pass at the bench.'],
  ['edge', 'Path along the edge', 'Keeping the path to one side leaves a larger planted area together. Orient the bench toward the beds and keep its approach out of the planting.']
 ];
 for(const [value,label] of plans){const option=document.createElement('option');option.value=value;option.textContent=label;greenPlan.append(option);}
 function resetGreen(){green.open=false;greenPlan.value='';greenFeedback.textContent=plans[0][2];}
 greenPlan.onchange=()=>{if(!canRead()||!dialog.open||!green.open)return;greenFeedback.textContent=(plans.find(([value])=>value===greenPlan.value)||plans[0])[2];};
 const greenGuide=document.createElement('a');greenGuide.id='greenCornerGuide';greenGuide.href='/reports/green-corner.html';greenGuide.target='_blank';greenGuide.rel='noopener';greenGuide.textContent='Compare the layouts without 3D (new tab)';
 const guideRow=document.createElement('p');guideRow.append(greenGuide);
 green.append(greenTitle,greenCredit,greenLabel,greenPlan,greenFeedback,guideRow);
 dialog.append(title,invitation,choices,detail,status,reward,about,green,close);
 resetGreen();
 function open(){if(!canRead()||dialog.open)return false;pause();about.open=false;resetGreen();selected=null;visit.hidden=true;for(const [id] of projects)document.querySelector('#officeProject-'+id).setAttribute('aria-pressed','false');detail.textContent='Choose a community idea to read its credit and get directions.';updateStatus();dialog.showModal();return true;}
 const terrakinn=ogStudio&&installTerrakinnOffice({scene,camera,colliders,pause,guideToPoint:p=>rewards.guideToPoint(p),ogStudio});
 return {open,seats,boardPoint,terrakinn,get near(){return near()},get isOpen(){return dialog.open}};
}

// A new place requested by Lisa, separate from the historical Community Office Garden.
function installTerrakinnOffice({scene,camera,colliders,pause,guideToPoint,ogStudio}){
 const x=-14,z=32,root=new T.Group();root.name='Terrakinn Office';root.position.set(x,0,z);scene.add(root);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.78});
 const graphite=mat('#273544'),silver=mat('#658597'),floor=mat('#abbfcc'),aqua=new T.MeshBasicMaterial({color:'#86ddf4'});
 const cube=new T.BoxGeometry();
 function box(name,m,dx,y,dz,w,h,d,solid=false){
  const o=new T.Mesh(cube,m);o.name=name;o.position.set(dx,y,dz);o.scale.set(w,h,d);root.add(o);
  if(solid)colliders.push({x:x+dx,z:z+dz,w:w/2+.3,d:d/2+.3});
  return o;
 }
 box('Level office floor',floor,0,.05,0,5.8,.1,4.6);
 box('Entrance apron',floor,0,.047,2.7,3.4,.094,1.1);
 box('Back wall',graphite,0,1.6,-2.24,5.8,3.2,.16,true);
 for(const side of [-1,1]){
  box('Side wall',graphite,side*2.82,1.6,0,.16,3.2,4.5,true);
  box('Entrance pier',silver,side*2.05,1.6,2.2,1.54,3.2,.2,true);
  box('Worktable',silver,side*1.85,.48,-.65,1.2,.88,.95,true);
 }
 box('Office roof',graphite,0,3.21,0,5.95,.15,4.7);
 box('Entrance header',graphite,0,2.93,2.24,3,.64,.24);
 box('Ceiling light',aqua,0,3.1,.2,2,.04,.15);
 box('Robotics study',aqua,-1.85,1.22,-.65,.24,.55,.22).rotation.z=.34;
 box('Virtual world study',aqua,1.85,1.26,-.65,.62,.42,.12);
 function sign(name,lines,dx,y,dz,w,h){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#192b3b';ctx.fillRect(0,0,512,128);
  ctx.textAlign='center';ctx.fillStyle='#dcf8ff';ctx.font='bold 42px sans-serif';ctx.fillText(lines[0],256,55);
  ctx.font='24px sans-serif';ctx.fillText(lines[1],256,102);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));
  mesh.name=name;mesh.position.set(dx,y,dz);root.add(mesh);
 }
 sign('Terrakinn entrance sign',['TERRAKINN','OFFICE'],0,2.95,2.38,2.7,.6);
 sign('Office directory sign',['TERRAKINN','ANIMATRONICS · ROBOTICS · VIRTUAL WORLDS'],0,1.8,-2.14,3.8,1);
 const point={id:'terrakinn-office',x,z:z-1.1,name:'Terrakinn Office directory',kind:'Office',keywords:'terrakinn terrakin lisa chandler animatronics robotics virtual worlds',detail:'Run by @lisachandler'};
 const near=()=>Math.hypot(camera.position.x-point.x,camera.position.z-point.z)<1.35;
 const n=(tag,id,copy)=>{const el=document.createElement(tag);el.id=id;el.textContent=copy;return el;};
 const dialog=n('dialog','terrakinnOffice','');dialog.setAttribute('aria-labelledby','terrakinnTitle');
 const title=n('h2','terrakinnTitle','Terrakinn Office');
 const copy=n('p','terrakinnDescription','Run by @lisachandler, Terrakinn focuses on animatronics, robotics and virtual worlds. It manages the OG Walks and Krownlandia brands.');
 const info=n('a','terrakinnRead','Read the company profile and see the logo (new tab)');
 info.href='/reports/terrakinn-office.html';info.target='_blank';info.rel='noopener';
 const walk=n('button','terrakinnWalk','Walk to OG Walks');walk.type='button';
 walk.onclick=()=>{if(!dialog.open||!near())return;pause();guideToPoint(ogStudio());dialog.close();};
 const close=n('button','terrakinnClose','Back to the office');close.type='button';close.onclick=()=>{if(dialog.open)dialog.close();};
 dialog.append(title,copy,info,walk,close);document.body.append(dialog);
 return {point,get inside(){return Math.abs(camera.position.x-x)<2.8&&Math.abs(camera.position.z-z)<2.24;},get near(){return near();},get isOpen(){return dialog.open;},
  open(){if(!near()||dialog.open)return false;pause();dialog.showModal();close.focus();return true;}};
}
