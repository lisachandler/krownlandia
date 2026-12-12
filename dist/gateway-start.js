import {createVisit,VISIT_STORAGE_KEY} from './visit-core.js';

function installGatewayBackup(){
 const panel=document.querySelector('#gatewayBackup'),prepare=document.querySelector('#gatewayBackupPrepare'),download=document.querySelector('#gatewayBackupDownload'),status=document.querySelector('#gatewayBackupStatus');
 const inspect=document.querySelector('#gatewayBackupInspect'),file=document.querySelector('#gatewayBackupFile'),inspection=document.querySelector('#gatewayBackupInspection');
 const changes=document.querySelector('#gatewayBackupChanges'),changeList=document.querySelector('#gatewayBackupChangeList');
 const recheck=document.querySelector('#gatewayBackupRecheck');
 let url=null,revision=0,inspectionRevision=0,compareSelected=null;
 const describe=({points,keepsakes,home})=>points+' points · '+keepsakes+(keepsakes===1?' keepsake':' keepsakes')+' · Home: '+home+'.';
 function clearChanges(){changes.open=false;changes.hidden=true;changeList.replaceChildren();}
 function clearComparison(){compareSelected=null;recheck.hidden=true;clearChanges();}
 function resetInspection(){inspectionRevision++;file.value='';inspection.textContent='';clearComparison();}
 recheck.onclick=()=>{if(panel.open&&inspect.open&&compareSelected)compareSelected(true);};
 inspect.hidden=false;
 inspect.ontoggle=()=>{if(!inspect.open)resetInspection();};
 file.onchange=async()=>{
  if(!panel.open||!inspect.open)return;
  const request=++inspectionRevision,selected=file.files?.[0];
  const active=()=>request===inspectionRevision&&panel.open&&inspect.open;
  clearComparison();
  inspection.textContent=selected?'Checking your backup…':'';
  if(!selected)return;
  try{
   if(selected.size>100000)throw Error('Backup is too large.');
   const {parseBackup,exportBackup,describeBackupChanges}=await import('./backup-core.js');
   if(!active())return;
   const text=await selected.text();
   if(!active())return;
   const {summary,createdAt,data}=parseBackup(text);
   const date=createdAt?'Created '+new Date(createdAt).toLocaleString()+' (your local time). ':'Creation time unavailable. ';
   compareSelected=(refreshed=false)=>{
    let browser, currentData=null, comparison='';
     try{
      const current=parseBackup(exportBackup(localStorage));currentData=current.data;
      if(Object.values(current.data).every(value=>value===null))browser='No saved park data found in this browser.';
      else{
       browser='This browser: '+describe(current.summary);
       if(summary.points<current.summary.points||summary.keepsakes<current.summary.keepsakes){
        comparison=' This file has fewer points or keepsakes than this browser.';
       }
      }
     }catch{browser='Saved progress in this browser could not be read.';}
     changeList.replaceChildren(...describeBackupChanges(currentData,data).map(text=>{
      const row=document.createElement('li');row.textContent=text;return row;
     }));changes.hidden=false;
     inspection.textContent=(refreshed?'Comparison refreshed. ':'')+'Backup file: '+date+describe(summary)+' '+browser+comparison+' No progress was changed.';
   };
   compareSelected();
   recheck.hidden=false;
  }catch{
   if(active()){clearComparison();inspection.textContent='This file could not be read as a Krownlandia backup. No progress was changed.';}
  }
 };
 function clearDownload(){
  download.onclick=null;download.hidden=true;download.removeAttribute('href');download.removeAttribute('download');
  if(url){URL.revokeObjectURL(url);url=null;}
 }
 function reset(){
  revision++;clearDownload();status.textContent='';prepare.disabled=false;inspect.open=false;resetInspection();
 }
 panel.ontoggle=()=>{if(!panel.open)reset();};
 prepare.onclick=async()=>{
  if(!panel.open||prepare.disabled)return;
  const request=++revision;
  clearDownload();prepare.disabled=true;status.textContent='Preparing your backup…';
  try{
   const {BACKUP_KEYS,exportBackup,parseBackup}=await import('./backup-core.js');
   if(request!==revision||!panel.open)return;
   const text=exportBackup(localStorage),data=parseBackup(text);
   if(Object.values(data.data).every(value=>value===null)){
    status.textContent='No saved park progress was found in this browser.';return;
   }
   url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
   download.href=url;download.download='krownlandia-progress-'+data.createdAt.replace(/[:.]/g,'-')+'.json';
   download.onclick=event=>{
    if(request!==revision||!panel.open||download.hidden){event.preventDefault();return;}
    try{
     if(BACKUP_KEYS.every(key=>(localStorage.getItem(key)??null)===data.data[key]))return;
    }catch{
     status.textContent='Could not check for newer progress. Downloading your prepared copy.';
     return;
    }
    event.preventDefault();
    const hadFocus=document.activeElement===download;
    clearDownload();
    status.textContent='Saved progress changed. Prepare a new backup before downloading.';
    if(hadFocus)prepare.focus();
   };
   download.hidden=false;status.textContent='Backup ready. Choose Download backup file.';
  }catch{
   if(request===revision&&panel.open)status.textContent='Could not prepare a backup. Your browser storage may be unavailable or the saved data could not be read.';
  }finally{
   if(request===revision)prepare.disabled=false;
  }
 };
 return ()=>{panel.open=false;reset();};
}

// Keep recovery separate from the game module so failed dependency loads are caught too.
export async function startGateway(loadWorld=()=>import('./world.js')){
 try{
  await loadWorld();
  return true;
 }catch(error){
  for(const selector of ['#world','#welcome','#quest','#crosshair','#joystick','#place','#interact','nav']){
   const control=document.querySelector(selector);
   control.hidden=true;
   control.inert=true;
  }
  document.querySelector('#gatewayRecoveryTools').append(document.querySelector('#gatewayBackup'));
  document.querySelector('#gatewayReading').hidden=false;
  document.querySelector('#gatewayReadingTitle').focus();
  console.error('Krownlandia 3D startup failed.',error);
  return false;
 }
}
// The text gateway and its links work without loading the park or creating WebGL.
export function installGatewayEntry(loadWorld){
 const $=selector=>document.querySelector(selector);
 const entry=$('#enter'),gate=$('#startAtGate'),status=$('#gatewayLoading');
 const closeBackup=installGatewayBackup();
 // Preview only; world.js still validates saved positions against actual scenery.
 const visit=createVisit({getItem:key=>localStorage.getItem(key)},()=>false);
 const summary=$('#resumeInfo');
 let loading=false,hasSavedVisit;
 function refreshVisit(){
  if(loading)return;
  const saved=Boolean(visit.read());
  if(saved===hasSavedVisit)return;
  hasSavedVisit=saved;
  entry.textContent=saved?'Continue exploring':'Enter the courtyard';
  if(!saved&&document.activeElement===gate)entry.focus();
  gate.hidden=!saved;
  summary.hidden=!saved;
  summary.textContent=saved?'Saved visit found. Start at the gate to keep your rewards, home and keepsakes while changing your starting spot.':'';
 }
 const visitChanged=event=>{
  if(event.key!==null&&event.key!==VISIT_STORAGE_KEY)return;
  try{if(event.storageArea!==localStorage)return;}catch{return;}
  refreshVisit();
 };
 refreshVisit();
 addEventListener('storage',visitChanged);
 addEventListener('pageshow',refreshVisit);
 async function enter(useGate){
  if(loading)return;
  loading=true;
  removeEventListener('storage',visitChanged);
  removeEventListener('pageshow',refreshVisit);
  closeBackup();
  // Keep the focused button in place while import is pending. Ignore repeat activations.
  entry.setAttribute('aria-disabled','true');gate.setAttribute('aria-disabled','true');
  status.textContent='Loading the 3D park…';
  if(!await startGateway(loadWorld))return;
  entry.removeAttribute('aria-disabled');gate.removeAttribute('aria-disabled');
  status.textContent='';
  document.body.classList.remove('gateway-pending');
  (useGate?gate:entry).onclick();
  $('#world').focus();
 }
 entry.onclick=()=>enter(false);
 gate.onclick=()=>enter(true);
}

installGatewayEntry();
