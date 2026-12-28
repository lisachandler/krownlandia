import * as T from './vendor/three.module.js';
export function installStonehearth({scene,camera,colliders,pause,canUse=()=>false}){
 const root=new T.Group();root.name='Stonehearth masonry courtyard';scene.add(root);
 const stone=new T.MeshStandardMaterial({color:'#a49b88',roughness:.95}),dark=new T.MeshStandardMaterial({color:'#655f55',roughness:.9}),path=new T.MeshStandardMaterial({color:'#c3b89e',roughness:1}),bounds=[];
 function box(x,y,z,w,h,d,material,solid=false){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);if(solid){const c={x,z,w:w/2+.3,d:d/2+.3};colliders.push(c);bounds.push(c);}return mesh;}
 box(-15,.06,140,8,.12,6,path);box(-15,.07,134,3,.12,8,path);box(-15,.9,140,3,.25,1.2,stone,true);for(const x of [-16,-14])box(x,.4,140,.35,.8,.8,dark);box(-15,.45,142.4,5.4,.9,.4,stone,true);box(-18,.9,138,.2,1.8,.2,dark,true);
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=192;const ctx=canvas.getContext('2d');ctx.fillStyle='#302f2b';ctx.fillRect(0,0,768,192);ctx.fillStyle='#fff3ce';ctx.textAlign='center';ctx.font='46px Georgia';ctx.fillText('STONEHEARTH',384,78);ctx.font='30px sans-serif';ctx.fillText('Masonry courtyard',384,137);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const sign=new T.Mesh(new T.PlaneGeometry(1.8,.7),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide}));sign.position.set(-18,1.8,138);root.add(sign);
 const point={x:-15,z:138,name:'Stonehearth masonry workbench'},near=()=>Math.hypot(camera.position.x-point.x,camera.position.z-point.z)<1.65;
 const dialog=document.createElement('dialog');dialog.id='stonehearthMenu';dialog.setAttribute('aria-labelledby','stonehearthTitle');
 const title=document.createElement('h2');title.id='stonehearthTitle';title.textContent='Stonehearth masonry courtyard';
 const note=document.createElement('p');note.textContent='Stonehearth’s recorded village description celebrates stone architecture and masonry. This level courtyard and pattern practice are prototype interpretations. The historical Stonecarver’s Fair is not a scheduled event here.';
 const panel=document.createElement('details');panel.id='stonehearthPractice';const summary=document.createElement('summary');summary.textContent='Arrange a stone pattern';
 const help=document.createElement('p');help.textContent='Choose a surface, then each of four positions. This decorative practice lasts until reload, with no points or saved keepsakes.';
 const status=document.createElement('p');status.id='stonehearthStatus';status.setAttribute('role','status');
 const tiles=document.createElement('div');tiles.className='stonehearthTiles';const controls=document.createElement('div');let selected='Smooth',finished=false,values=Array(4).fill(null);const buttons={};
 const canAct=()=>dialog.open&&panel.open&&near()&&canUse();
 function button(id,label,parent,action){const b=document.createElement('button');b.id='stonehearth-'+id;b.type='button';b.textContent=label;b.onclick=()=>{if(!canAct()||b.disabled)return;action();};buttons[id]=b;parent.append(b);return b;}
 for(const surface of ['Smooth','Striped'])button(surface,surface+' surface',controls,()=>{selected=surface;render();});
 const mirrorStatus=document.createElement('p');mirrorStatus.id='stonehearthMirrorStatus';mirrorStatus.setAttribute('role','status');mirrorStatus.hidden=true;
 const clearMirror=()=>{mirrorStatus.hidden=true;mirrorStatus.textContent='';};
 const positions=['Top left','Top right','Bottom left','Bottom right'];positions.forEach((name,i)=>button('tile'+i,name,tiles,()=>{values[i]=selected;clearMirror();render();}));
 button('mirror','Check left and right',controls,()=>{
  const top=values[0]===values[1],bottom=values[2]===values[3];
  mirrorStatus.hidden=false;
  mirrorStatus.textContent=top&&bottom?'Both rows match left to right. Your pattern mirrors across the middle.':
   top?'The top row matches left to right; the bottom row differs.':
   bottom?'The bottom row matches left to right; the top row differs.':'Both rows differ left to right.';
 });
 button('finish','Finish pattern',controls,()=>{finished=true;render();buttons.reset.focus();});button('reset','Clear / start another',controls,()=>{values=Array(4).fill(null);finished=false;clearMirror();render();buttons.Smooth.focus();});
 function render(){positions.forEach((name,i)=>{const b=buttons['tile'+i];b.textContent=name+': '+(values[i]||'empty');b.disabled=finished;b.dataset.surface=values[i]||'';});for(const s of ['Smooth','Striped']){buttons[s].disabled=finished;buttons[s].setAttribute('aria-pressed',String(selected===s));}buttons.mirror.disabled=values.some(v=>!v);buttons.finish.disabled=finished||buttons.mirror.disabled;buttons.reset.disabled=values.every(v=>!v);status.textContent=(finished?'Finished pattern. ':selected+' surface selected. ')+positions.map((p,i)=>p+': '+(values[i]||'empty')).join('; ')+'.';}
 // The tabletop exercise stays separate from the existing surface pattern.
 const arch=document.createElement('details');arch.id='stonehearthArch';
 const archTitle=document.createElement('summary');archTitle.textContent='Assemble a model arch';
 const archHelp=document.createElement('p');archHelp.textContent='Fit the paper pieces in order. Set a stand, place both sides in either order, add the keystone, then remove the stand. This is an imaginary model, not building instructions.';
 const archStatus=document.createElement('p');archStatus.id='stonehearthArchStatus';archStatus.setAttribute('role','status');archStatus.setAttribute('aria-atomic','true');
 const archControls=document.createElement('div');
 const steps=[
  {id:'stand',label:'Set the model stand',needs:[],early:''},
  {id:'left',label:'Place the left side',needs:['stand'],early:'Set the model stand first.'},
  {id:'right',label:'Place the right side',needs:['stand'],early:'Set the model stand first.'},
  {id:'key',label:'Add the keystone',needs:['left','right'],early:'Place both sides before adding the keystone.'},
  {id:'lift',label:'Remove the stand',needs:['key'],early:'Add the keystone before removing the stand.'}
 ];
 const placed=new Set(),archButtons=[];
 const archActive=()=>dialog.open&&arch.open&&near()&&canUse();
 function showArch(note=''){
  for(const [i,step] of steps.entries())archButtons[i].setAttribute('aria-disabled',String(placed.has(step.id)));
  for(const control of [archUndo,archReset])control.setAttribute('aria-disabled',String(!placed.size));
  const remaining=steps.filter(step=>!placed.has(step.id)&&step.needs.every(id=>placed.has(id))).map(step=>step.label);
  const recap=steps.filter(step=>placed.has(step.id)).map(step=>step.label);
  archStatus.textContent=(note?note+' ':'')+(placed.has('lift')?'Model arch complete.':'Next: '+remaining.join(' or ')+'.')+(recap.length?' Steps done: '+recap.join('; ')+'.':'');
 }
 for(const step of steps){
  const b=document.createElement('button');b.id='stonehearthArch-'+step.id;b.type='button';b.textContent=step.label;
  b.onclick=()=>{
   if(!archActive()||placed.has(step.id))return;
   if(!step.needs.every(id=>placed.has(id))){showArch(step.early);return;}
   placed.add(step.id);showArch();
  };
  archButtons.push(b);archControls.append(b);
 }
 const archUndo=document.createElement('button');archUndo.id='stonehearthArch-undo';archUndo.type='button';archUndo.textContent='Undo last step';
 archUndo.onclick=()=>{
  if(!archActive()||!placed.size)return;
  const last=[...placed].at(-1);
  placed.delete(last);showArch('Last step undone: '+steps.find(step=>step.id===last).label+'.');
  if(!placed.size)archButtons[0].focus();
 };
 const archReset=document.createElement('button');archReset.id='stonehearthArch-reset';archReset.type='button';archReset.textContent='Start the model again';
 archReset.onclick=()=>{if(!archActive()||!placed.size)return;placed.clear();showArch();archButtons[0].focus();};
 const paper=document.createElement('a');paper.id='stonehearthArchPaper';paper.href='reports/village-craft-guide.html#stonehearth-arch';paper.target='_blank';paper.rel='noopener';paper.textContent='Try the paper or spoken model (new tab)';
 arch.append(archTitle,archHelp,archControls,archStatus,archUndo,archReset,paper);showArch();
 const close=document.createElement('button');close.id='stonehearthClose';close.textContent='Return to the courtyard';close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>{pause();document.querySelector('#interact')?.focus();});
 const patternGuide=document.createElement('a');patternGuide.href='/reports/village-craft-guide.html#stonehearth';patternGuide.target='_blank';patternGuide.rel='noopener';patternGuide.textContent='Arrange a stone pattern without 3D (new tab)';
 const patternGuideRow=document.createElement('p');patternGuideRow.append(patternGuide);
 const repairLink=document.createElement('a');repairLink.id='stonehearthRepairGuide';repairLink.href='/reports/village-craft-guide.html#stonehearth-repair';repairLink.target='_blank';repairLink.rel='noopener';repairLink.textContent='Try the missing-tile puzzle on paper or aloud (new tab)';
 const repairGuideRow=document.createElement('p');repairGuideRow.append(repairLink);
 panel.append(summary,help,tiles,controls,status,mirrorStatus,patternGuideRow,repairGuideRow);dialog.append(title,note,panel,arch,close);document.body.append(dialog);const css=document.createElement('link');css.rel='stylesheet';css.href='stonehearth.css';document.head.append(css);render();
 return {point,bounds,root,get near(){return near()},get isOpen(){return dialog.open},open(){if(!near()||!canUse()||dialog.open||document.querySelector('dialog[open]')?.open)return false;pause();panel.open=false;arch.open=false;dialog.showModal();close.focus();return true;}};
}
