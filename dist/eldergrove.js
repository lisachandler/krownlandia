import * as T from './vendor/three.module.js';
export function installEldergrove({scene,camera,colliders,pause,rewards,getCurrentSeat=()=>null}){
 const root=new T.Group();root.name='Eldergrove · Great Elder Tree clearing';scene.add(root);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.85}),wood=mat('#755039'),bark=mat('#514332'),leaf=mat('#426a42'),leafLight=mat('#658c4c'),gold=mat('#d7b260'),path=mat('#b9ad89'),moss=mat('#517b48');
 const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;};
 const box=(x,y,z,w,h,d,m,solid=false)=>{const o=add(new T.BoxGeometry(w,h,d),m,x,y,z);if(solid)colliders.push({x,z,w:w/2+.3,d:d/2+.3});return o;};
 box(34,.03,119,27,.1,24,moss);box(26,.09,116,22,.13,3.2,path);box(35,.1,122,23,.12,3.2,path);box(25,.08,122,3.2,.1,12,path);box(44,.09,119,3.2,.12,14,path);
 add(new T.CylinderGeometry(9,9,.12,48),path,35,.12,116);add(new T.CylinderGeometry(6,6,.14,40),moss,35,.2,116);
 // Repeated scenery shares geometry; leave unique branches and collision data separate.
 const placement=new T.Object3D();
 function batch(name,geometry,material,positions){
  const mesh=new T.InstancedMesh(geometry,material,positions.length);
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
  positions.forEach(([x,y,z,height=1],i)=>{
   placement.position.set(x,y,z);placement.scale.y=height;
   placement.updateMatrix();mesh.setMatrixAt(i,placement.matrix);
  });
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh);
 }
 function boxBatch(name,w,h,d,material,positions,solid=false){
  if(solid)for(const [x,,z] of positions)colliders.push({x,z,w:w/2+.3,d:d/2+.3});
  batch(name,new T.BoxGeometry(w,h,d),material,positions);
 }
 // A broad ancient tree, with raised roots and high branches around an open walking ring.
 add(new T.CylinderGeometry(1.05,1.8,10,16),bark,35,5,116);colliders.push({x:35,z:116,r:2.5});
 const canopies=[[],[]];
 for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const pts=[[35+Math.sin(a)*2,.3,116+Math.cos(a)*2],[35+Math.sin(a)*1.1,4,116+Math.cos(a)*1.1],[35+Math.sin(a)*3,8,116+Math.cos(a)*3],[35+Math.sin(a)*5.5,10,116+Math.cos(a)*5.5]].map(p=>new T.Vector3(...p));add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,.28,7,false),bark,0,0,0);canopies[i%2].push([35+Math.sin(a)*4,11.5,116+Math.cos(a)*4,.75]);}
 const canopyShape=new T.SphereGeometry(3.7,12,9);
 batch('Elder Tree light canopy',canopyShape,leafLight,canopies[0]);
 batch('Elder Tree dark canopy',canopyShape,leaf,canopies[1]);
 const saplings=[[23,129],[31,130],[43,130],[49,126],[49,112],[45,105],[28,106]];
 for(const [x,z] of saplings)colliders.push({x,z,r:.45});
 batch('Clearing tree trunks',new T.CylinderGeometry(.2,.4,6,9),bark,saplings.map(([x,z])=>[x,3,z]));
 batch('Clearing tree foliage',new T.SphereGeometry(2.3,10,8),leaf,saplings.map(([x,z])=>[x,7,z]));
 const glow=new T.MeshStandardMaterial({color:'#ffe3a1',emissive:'#ffd070',emissiveIntensity:.6});
 const lamps=[[26,118],[42,121],[33,123]];
 boxBatch('Clearing lamp posts',.09,2.2,.09,wood,lamps.map(([x,z])=>[x,1.1,z]),true);
 batch('Clearing lamp globes',new T.SphereGeometry(.15,9,6),glow,lamps.map(([x,z])=>[x,2.3,z]));
 function sign(text,x,y,z,w){const c=document.createElement('canvas');c.width=1024;c.height=160;const ctx=c.getContext('2d');ctx.fillStyle='#203d31';ctx.fillRect(0,0,1024,160);ctx.fillStyle='#ffedbc';ctx.textAlign='center';ctx.font='42px Georgia';ctx.fillText(text,512,98);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;add(new T.PlaneGeometry(w,.8),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide}),x,y,z);}
 sign('ELDERGROVE · GREAT ELDER TREE',35,2.7,125,9);
 boxBatch('Clearing sign posts',.12,2.6,.12,wood,[31,39].map(x=>[x,1.3,125]),true);
 // Open craft shelter and a small interpretation garden.
 box(46,.15,118,4,.2,5,wood);box(46,3.4,118,4.8,.22,5.8,leaf);
 boxBatch('Woodcraft shelter posts',.14,3.4,.14,wood,[44,48].flatMap(x=>[115.5,120.5].map(z=>[x,1.7,z])),true);
 box(46,.9,117,2.5,.18,1.1,wood,true);boxBatch('Woodcraft table legs',.12,.8,.7,wood,[45,47].map(x=>[x,.4,117]));add(new T.CylinderGeometry(.35,.3,.22,12),gold,46,1.1,117);box(45.4,1.1,117,.5,.25,.3,wood);sign('WOODCRAFT',46,2.45,117,3.6);
 // An optional display model fits on the unused right-hand end of the
 // existing table; neither the old samples nor its collision bounds change.
 const plaqueModel=new T.Group();plaqueModel.name='Eldergrove practice plaque';plaqueModel.position.set(46.73,.99,117);root.add(plaqueModel);
 const plaqueWood=mat('#cc9d64'),inlay=mat('#4c6341');
 function plaquePart(parent,name,geometry,material,x,y,z){
  const mesh=new T.Mesh(geometry,material);mesh.name=name;mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 plaquePart(plaqueModel,'Eldergrove plaque stand',new T.BoxGeometry(.49,.08,.30),wood,0,.04,0);
 const square=plaquePart(plaqueModel,'Eldergrove square plaque',new T.BoxGeometry(.50,.50,.07),plaqueWood,0,.33,0);
 const oval=plaquePart(plaqueModel,'Eldergrove oval plaque',new T.CylinderGeometry(.28,.28,.07,32),plaqueWood,0,.34,0);
 oval.rotation.x=Math.PI/2;oval.scale.x=.86;
 // Flat raised inlays use simple original stylized motifs, not carving instructions.
 const leafMark=new T.Group();leafMark.name='Eldergrove leaf motif';plaqueModel.add(leafMark);
 const leafOutline=new T.Shape();leafOutline.moveTo(-.12,-.13);leafOutline.quadraticCurveTo(-.18,.08,.13,.17);leafOutline.quadraticCurveTo(.20,-.09,-.12,-.13);
 plaquePart(leafMark,'Leaf inlay',new T.ShapeGeometry(leafOutline),inlay,0,.33,.037);
 function stroke(parent,name,ax,ay,bx,by,material,width=.018){
  const length=Math.hypot(bx-ax,by-ay),mesh=plaquePart(parent,name,new T.BoxGeometry(width,length,.009),material,(ax+bx)/2,.33+(ay+by)/2,.041);
  mesh.rotation.z=-Math.atan2(bx-ax,by-ay);
 }
 stroke(leafMark,'Leaf vein',-.11,-.12,.10,.12,plaqueWood,.012);
 const branchMark=new T.Group();branchMark.name='Eldergrove branch motif';plaqueModel.add(branchMark);
 stroke(branchMark,'Branch stem',-.08,-.17,.07,.14,inlay);
 stroke(branchMark,'Branch left twig',-.015,-.03,-.15,.08,inlay);
 stroke(branchMark,'Branch right twig',.026,.05,.15,.11,inlay);
 stroke(branchMark,'Branch tip',.05,.09,.005,.18,inlay);
 function showPlaque(shape,motif){
  plaqueModel.visible=Boolean(shape);square.visible=shape==='square';oval.visible=shape==='oval';
  leafMark.visible=Boolean(shape)&&motif==='leaf';branchMark.visible=Boolean(shape)&&motif==='branches';
 }
 const stems=[],herbs=[[],[]];
 for(const x of [25,28]){
  box(x,.45,125,2,.7,1.6,wood,true);
  for(let i=0;i<6;i++){
   const px=x-.6+(i%3)*.6,pz=124.7+Math.floor(i/3)*.6;
   stems.push([px,.95,pz]);herbs[i%2].push([px,1.2,pz]);
  }
 }
 batch('Herb garden stems',new T.BoxGeometry(.035,.5,.035),leaf,stems);
 const herbShape=new T.SphereGeometry(.22,7,5);
 batch('Herb garden light foliage',herbShape,leafLight,herbs[0]);
 batch('Herb garden dark foliage',herbShape,leaf,herbs[1]);
 sign('FOREST HERB GARDEN',26.5,2.4,126,5);
 const benches=[[30,111,'Great Elder Tree storytelling bench'],[40,111,'Great Elder Tree storytelling bench'],[46,123,'Eldergrove craft lounge bench']];
 boxBatch('Eldergrove bench seats',3,.2,.85,wood,benches.map(([x,z])=>[x,.6,z]),true);
 boxBatch('Eldergrove bench backs',3,.85,.13,wood,benches.map(([x,z])=>[x,1.05,z+.4]));
 const seats=benches.map(([x,z,name])=>({name,x,z,y:1.45,yaw:x===46?0:Math.PI,approach:{x,z:z-1.3},kind:'eldergrove'}));
 const points=[{id:'tree',x:35,z:121,name:'Great Elder Tree',title:'Gather beneath the Great Elder Tree',text:'Eldergrove’s village description places the Great Elder Tree at its heart. The community gathers around it for seasonal festivals. This clearing begins a new 3D interpretation of that shared gathering place.'},{id:'craft',x:46,z:119,name:'Eldergrove woodcraft shelter',title:'A tradition of woodcraft',text:'Eldergrove’s artisans are known for wooden furniture and decorative objects. Imagine a useful object you could make for a neighbor. The little carving here celebrates that tradition.'},{id:'herbs',x:26.5,z:122.8,name:'Eldergrove herb garden',title:'Learn from the forest',text:'The original village description includes herbal knowledge and remedies made from forest plants. This small display celebrates that community tradition. It is a fictional exhibit, with no plant identification or treatment advice.'}];
 let active=0;const seen=()=>new Set(points.flatMap((p,i)=>rewards.state().done.includes('eldergrove-stop-'+p.id)?[i]:[])),owned=()=>rewards.state().done.includes('eldergrove-trail');const nearest=()=>points.findIndex(p=>Math.hypot(camera.position.x-p.x,camera.position.z-p.z)<1.65);
 const visit=document.createElement('button');visit.id='eldergroveVisitStop';visit.textContent='Walk to this discovery stop';visit.setAttribute('aria-describedby','eldergroveStatus');visit.onclick=()=>{if(!canAct()||visit.hidden||visit.disabled||seatTopic()<0||owned()||seen().has(active))return;pause();rewards.guideToPoint(points[active]);dialog.close();};
 const dialog=document.createElement('dialog');dialog.id='eldergroveMenu';dialog.setAttribute('aria-labelledby','eldergroveTitle');const title=document.createElement('h2');title.id='eldergroveTitle';const body=document.createElement('p');const credit=document.createElement('p');credit.textContent='Inspired by Eldergrove’s description on krownlandia.com. This clearing is the first visitable area of the village.';const status=document.createElement('p');status.id='eldergroveStatus';status.setAttribute('role','status');const discover=document.createElement('button');discover.id='eldergroveDiscover';const next=document.createElement('button');next.id='eldergroveNext';const reward=document.createElement('button');reward.id='eldergroveRewards';reward.textContent='Find Eldergrove rewards';reward.onclick=()=>{if(!canAct())return;pause();rewards.guideTo('eldergrove');dialog.close();};const close=document.createElement('button');close.id='eldergroveClose';close.textContent='Return to the clearing';close.onclick=()=>{pause();dialog.close();};dialog.append(title,body,credit,status,discover,visit,next,reward,close);document.body.append(dialog);
 const tramGuide=document.createElement('button');tramGuide.id='eldergroveTram';tramGuide.textContent='Walk to Eldergrove homes tram stop';tramGuide.onclick=()=>{if(!canAct())return;pause();rewards.guideToPoint({x:2.2,z:161,name:'Eldergrove homes tram stop'});dialog.close();};dialog.append(tramGuide);

 const checklist=document.createElement('p');checklist.id='eldergroveChecklist';dialog.append(checklist);
 const css=document.createElement('link');css.rel='stylesheet';css.href='eldergrove.css';document.head.append(css);
 const seatTopic=()=>{const i=seats.indexOf(getCurrentSeat());return i<0?-1:i===2?1:0;};
 const canAct=()=>dialog.open&&(nearest()===active||seatTopic()===active);
 const craft=createEldergroveCraft(()=>active===1&&canAct(),showPlaque);dialog.append(craft);
 const story=document.createElement('details');story.id='eldergroveBenchStory';
 const storyTitle=document.createElement('summary');storyTitle.textContent='A story to pass along';
 const fiction=document.createElement('p');fiction.id='eldergroveBenchFiction';fiction.textContent='At dusk, two walkers reached the Great Elder Tree with a carved leaf between them. One set it on the bench to mark the end of the walk. The other moved it to the empty seat beside them. “That’s where our next storyteller can sit,” they said.';
 const retell=document.createElement('p');retell.id='eldergroveBenchRetell';retell.textContent='Retell the moment from the next visitor’s point of view. What would they notice before anyone explained the leaf? Try giving the story an ending that leaves a place for someone else.';
 const storyCredit=document.createElement('small');storyCredit.id='eldergroveBenchCredit';storyCredit.textContent='New fiction for the prototype, inspired by the recorded Great Elder Tree and Eldergrove’s woodcraft tradition (village inventory, pages 2–4).';
 const storyPage=document.createElement('a');storyPage.id='eldergroveBenchStoryPage';storyPage.href='/reports/village-craft-guide.html#eldergrove-story';storyPage.target='_blank';storyPage.rel='noopener';storyPage.textContent='Read the story without 3D (new tab)';
 story.append(storyTitle,fiction,retell,storyCredit,storyPage);dialog.append(story);

 const reading=document.createElement('details');reading.id='eldergroveTextReading';
 const readingTitle=document.createElement('summary');readingTitle.textContent='Read this discovery without 3D';
 const readingLink=document.createElement('a');readingLink.id='eldergroveTextLink';
 readingLink.target='_blank';readingLink.rel='noopener';reading.append(readingTitle,readingLink);dialog.append(reading);

 function render(){const point=points[active];readingLink.href='/reports/eldergrove-discovery-walk.html#discovery-'+point.id;readingLink.textContent='Read about '+point.name+' (new tab)';craft.hidden=active!==1;story.hidden=active!==0;visit.hidden=seatTopic()<0||owned()||seen().has(active);checklist.textContent=points.map((p,i)=>(owned()||seen().has(i)?'✓ ':'○ ')+p.name).join(' · ');title.textContent=points[active].title;body.textContent=points[active].text;discover.textContent=seen().has(active)||owned()?'Discovery recorded':'Record this discovery';discover.disabled=seen().has(active)||owned()||seatTopic()>=0;if(seatTopic()>=0&&!seen().has(active)&&!owned())discover.textContent='Visit the discovery stop to record';const todo=points.findIndex((p,i)=>!seen().has(i));next.hidden=owned()||todo===-1;next.textContent=todo<0?'Trail complete':'Walk to '+points[todo].name;next.onclick=()=>{if(canAct()&&todo>=0){pause();rewards.guideToPoint(points[todo]);dialog.close();}};const collected=rewards.state().claims.includes('eldergrove:task');reward.textContent=owned()&&!collected?'Find my 20-point forest reward':'Find Eldergrove rewards';status.textContent=owned()?(collected?'Your Woodcarved Leaf and 20-point task reward are collected. You can display the leaf at home.':'Forest discoveries complete. Your Woodcarved Leaf is collected and your 20-point task reward is ready at the Eldergrove rewards station.'):seen().size+' / 3 places discovered · Explore all three to earn a Woodcarved Leaf and unlock 20 task points.';if(!rewards.state().saved)status.textContent+=' Progress lasts for this visit; browser storage is unavailable.';}
 discover.onclick=()=>{if(!canAct()||seatTopic()>=0||nearest()!==active||owned()||seen().has(active))return;rewards.recordEldergrove(points[active].id);render();};
 return {points,seats,progress:()=>({count:owned()?3:seen().size,next:owned()?null:points.find((p,i)=>!seen().has(i))}),collection:()=>owned()?[{id:'eldergrove-leaf',name:'Eldergrove Woodcarved Leaf',color:'#bb9159'}]:[],open(){const i=seatTopic()>=0?seatTopic():nearest();if(i<0||dialog.open)return false;active=i;craft.open=false;craft.resetBenchLayout();story.open=false;reading.open=false;pause();render();dialog.showModal();return true;},get near(){return nearest()>=0},get isOpen(){return dialog.open}};
}

// Decorative design practice inspired by Eldergrove woodcraft; not tool-use instruction.
export function createEldergroveCraft(canUse,showPlaque=()=>{}){
 const panel=document.createElement('details');panel.id='eldergroveCraft';
 const summary=document.createElement('summary');summary.textContent='Woodcraft practice · design a plaque';
 const note=document.createElement('p');note.textContent='Eldergrove’s wooden decorative objects inspire this prototype activity. Choose a plaque and a forest motif. This is design practice, not carving instructions. Close this panel to see the design on the shelter table. Your design lasts until reload; no points or saved keepsakes are added.';
 const preview=document.createElement('div');preview.id='eldergroveCraftPreview';preview.setAttribute('aria-hidden','true');
 const status=document.createElement('p');status.id='eldergroveCraftStatus';status.setAttribute('role','status');
 const controls=document.createElement('div');let shape=null,motif=null,finished=false;
 const buttons={};const add=(id,label,action)=>{const b=document.createElement('button');b.type='button';b.id='eldergroveCraft-'+id;b.textContent=label;b.onclick=()=>{if(!panel.open||!canUse()||b.disabled)return;action();};buttons[id]=b;controls.append(b);return b;};
 for(const id of ['oval','square'])add(id,id==='oval'?'Oval plaque':'Square plaque',()=>{shape=id;render();});
 for(const id of ['leaf','branches'])add(id,id==='leaf'?'Leaf motif':'Branch motif',()=>{motif=id;render();buttons.finish.focus();});
 add('finish','Finish design',()=>{finished=true;render();buttons.reset.focus();});
 add('reset','Start another design',()=>{shape=motif=null;finished=false;render();buttons.oval.focus();});
 function render(){showPlaque(shape,motif);preview.hidden=!shape;preview.className='woodPlaque '+(shape||'');preview.textContent=motif==='leaf'?'Leaf':motif==='branches'?'Branches':'Choose a motif';
  status.textContent=finished?'Finished: '+shape+' plaque with '+motif+' motif. This practice design is not a saved keepsake.':!shape?'Step 1 of 2: choose an oval or square plaque.':!motif?'Step 2 of 2: choose a leaf or branch motif.':'Ready: '+shape+' plaque with '+motif+' motif. Finish or change your design.';
  for(const id of ['oval','square']){buttons[id].disabled=finished;buttons[id].setAttribute('aria-pressed',String(shape===id));}
  for(const id of ['leaf','branches']){buttons[id].disabled=finished||!shape;buttons[id].setAttribute('aria-pressed',String(motif===id));}
  buttons.finish.disabled=finished||!shape||!motif;buttons.reset.disabled=!shape;
  plaqueGuide.href='/reports/village-craft-guide.html#eldergrove'+(finished?'-plaque-'+shape+'-'+motif:'');
  plaqueGuide.textContent=finished?'Open this plaque without 3D (new tab)':'Try a plaque without 3D (new tab)';
 }
 const plaqueGuide=document.createElement('a');plaqueGuide.id='eldergrovePlaqueGuide';plaqueGuide.target='_blank';plaqueGuide.rel='noopener';
 const plaqueGuideRow=document.createElement('p');plaqueGuideRow.append(plaqueGuide);
 const benchGuide=document.createElement('a');benchGuide.id='eldergroveBenchPlan';benchGuide.href='/reports/village-craft-guide.html#eldergrove-bench-plan';benchGuide.target='_blank';benchGuide.rel='noopener';benchGuide.textContent='Plan a bench gathering on paper (new tab)';
 const benchGuideRow=document.createElement('p');benchGuideRow.append(benchGuide);
 const layout=document.createElement('details');layout.id='eldergroveBenchLayout';
 const layoutTitle=document.createElement('summary');layoutTitle.textContent='Plan a bench gathering';
 const layoutNote=document.createElement('p');layoutNote.textContent='Imagine a clear path and three spaces in a row: Near, Middle, Far. Leave one space open beside two adjoining bench places, so someone can join without sitting on the bench.';
 const layoutReport=document.createElement('p');layoutReport.id='eldergroveLayoutReport';layoutReport.setAttribute('role','status');
 const positions=['Near','Middle','Far'];
 const choices=positions.map((position,i)=>{
  const button=document.createElement('button');button.type='button';button.id='eldergroveLayout'+position;button.textContent='Leave '+position.toLowerCase()+' open';
  button.onclick=()=>{
   if(!panel.open||!layout.open||!canUse())return;
   choices.forEach((choice,j)=>choice.setAttribute('aria-pressed',String(j===i)));
   const places=positions.filter((_,j)=>j!==i).join(' and ');
   layoutReport.textContent=position+' is open. Bench places: '+places+'. '+(i===1?'The open space separates the two bench places.':'The bench places touch, the open space is beside them, and the path stays clear.');
  };
  return button;
 });
 panel.resetBenchLayout=()=>{layout.open=false;layoutReport.textContent='Choose where to leave the open space.';for(const button of choices)button.setAttribute('aria-pressed','false');};
 panel.resetBenchLayout();layout.append(layoutTitle,layoutNote,...choices,layoutReport,benchGuideRow);
 panel.append(summary,note,preview,status,controls,plaqueGuideRow,layout);render();return panel;
}
