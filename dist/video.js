import {photoFilename} from './photography.js';
export function installVideo({renderer,pause=()=>{},getContext=()=>({})}){
 const make=(tag,id,text)=>{const e=document.createElement(tag);e.id=id;if(text)e.textContent=text;return e;};
 const nav=make('button','recordVideo','Record video');document.querySelector('nav').append(nav);
 const dialog=make('dialog','videoPanel');dialog.setAttribute('aria-labelledby','videoTitle');
 const title=make('h2','videoTitle','Record your visit');
 const intro=make('p','videoIntro','Record up to 30 seconds of the 3D scene. Silent video only—no menus, webcam or microphone. Recording may reduce performance.');
 const status=make('p','videoStatus');status.setAttribute('role','status');
 const preview=make('video','videoPreview');preview.controls=true;preview.playsInline=true;preview.hidden=true;preview.setAttribute('aria-label','Your recorded Krownlandia clip');
 const download=make('a','videoDownload','Download clip');download.hidden=true;
 const start=make('button','videoStart','Start recording');
 const panelStop=make('button','videoPanelStop','Stop recording');panelStop.hidden=true;
 const discard=make('button','videoDiscard','Discard clip');discard.hidden=true;
 const confirm=make('div','videoDiscardConfirm');confirm.hidden=true;confirm.setAttribute('role','group');confirm.setAttribute('aria-labelledby','videoDiscardQuestion');
 const question=make('p','videoDiscardQuestion','Discard this clip from the page? This cannot be undone. Any file already downloaded is kept.');
 const keep=make('button','videoKeep','Keep clip'),remove=make('button','videoDiscardNow','Discard this clip');confirm.append(question,keep,remove);
 const close=make('button','videoClose','Back to the world');
 const note=make('p','videoNote','Clips stay in this page only. A finished recording replaces the previous clip; if recording fails, the previous one remains. Download before leaving. Nothing is uploaded or included in progress backups.');
 dialog.append(title,intro,status,preview,download,discard,confirm,start,panelStop,close,note);document.body.append(dialog);
 const stop=make('button','videoStop','Stop recording');stop.hidden=true;document.body.append(stop);
 const css=make('link','videoStyle');css.rel='stylesheet';css.href='video.css';document.head.append(css);
 const canvas=renderer.domElement,Recorder=globalThis.MediaRecorder;
 const maxClipBytes=24*1024*1024;
 let active=null,clipUrl=null,clipBytes=0,interval=null,timeout=null,readyNotice=false,issue=false,discardPending=false;
 const supported=typeof Recorder==='function'&&typeof canvas.captureStream==='function';
 const unavailable=()=>renderer.getContext?.()?.isContextLost?.()===true;
 function controls(){panelStop.hidden=!active;panelStop.setAttribute('aria-disabled',String(!active||!!active.stopping));stop.setAttribute('aria-disabled',String(!!active?.stopping));panelStop.textContent=active?.stopping?'Finishing clip…':'Stop recording';nav.textContent=active?'Recording…':issue?'Recording issue':clipUrl?'Video ready · preview':'Record video';preview.hidden=download.hidden=!!active||!clipUrl;start.disabled=!supported||!!active||unavailable()||discardPending;discard.hidden=!clipUrl||!!active;confirm.hidden=!discardPending;start.textContent=clipUrl?'Record new clip (replace current)':'Start recording';stop.hidden=!active&&!readyNotice;if(!active){stop.textContent=issue?'Recording issue':'Preview clip';}}
 function focusClipAction(){(clipUrl?download:start.disabled?close:start).focus?.();}
 function cancelDiscard(){discardPending=false;controls();}
 function releaseClip(){preview.pause();preview.removeAttribute('src');preview.load?.();if(clipUrl)URL.revokeObjectURL(clipUrl);clipUrl=null;clipBytes=0;preview.hidden=true;download.hidden=true;download.removeAttribute('href');download.removeAttribute('download');}
 discard.onclick=()=>{if(!dialog.open||discard.disabled||!clipUrl||active||discardPending)return;discardPending=true;controls();keep.focus?.();};
 keep.onclick=()=>{if(!dialog.open||keep.disabled||!discardPending)return;cancelDiscard();discard.focus?.();};
 remove.onclick=()=>{if(!dialog.open||remove.disabled||!discardPending||!clipUrl||active)return;releaseClip();discardPending=false;readyNotice=false;issue=false;status.textContent='Clip discarded from this page. Downloaded files and park progress are unchanged.';controls();start.focus?.();};
 function cleanup(session){clearInterval(interval);clearTimeout(timeout);clearTimeout(session.stopTimer);interval=timeout=null;for(const track of session.stream.getTracks())track.stop();}
 function finish(session){
  if(active!==session)return;const moveFocus=dialog.open&&document.activeElement===panelStop;cleanup(session);active=null;
  function fail(message){session.chunks=[];issue=true;readyNotice=!dialog.open;status.textContent=message+(clipUrl?' Your previous clip is still available.':'');controls();if(moveFocus&&!document.hidden)focusClipAction();}
  if(session.failed||!session.chunks.length){fail(session.failureMessage||'Recording could not be completed. Try a shorter clip or another browser.');return;}
  try{
   const type=session.recorder.mimeType||session.chunks[0].type||'video/webm';
   const blob=new Blob(session.chunks,{type});session.chunks=[];
   if(!blob.size){fail('No video was captured. Please try again.');return;}
   const nextUrl=URL.createObjectURL(blob);
   releaseClip();
   clipBytes=blob.size;clipUrl=nextUrl;preview.src=clipUrl;download.href=clipUrl;download.download=session.filename.replace(/\.png$/,type.includes('mp4')?'.mp4':'.webm');
  }catch{fail('The browser could not prepare the recording. Please try again.');return;}
  issue=false;readyNotice=!dialog.open;status.textContent='Clip ready. Preview and download it before leaving.';controls();if(moveFocus&&!document.hidden)focusClipAction();
 }
 function end(reason='Recording stopped.'){
  if(!active||active.stopping)return;const session=active;session.stopping=true;controls();clearInterval(interval);clearTimeout(timeout);stop.textContent='Finishing clip…';status.textContent=reason;
  session.stopTimer=setTimeout(()=>{if(active!==session)return;session.failed=true;session.failureMessage='The browser did not finish this recording. The incomplete clip was discarded; you can try again or use Take photo.';finish(session);},10000);
  try{if(session.recorder.state!=='inactive')session.recorder.stop();else finish(session);}catch{session.failed=true;finish(session);}
 }
 function open(){if(dialog.open)return;const fromNotice=readyNotice&&document.activeElement===stop;readyNotice=false;pause();controls();dialog.showModal();if(fromNotice)focusClipAction();else if(active)panelStop.focus?.();}
 nav.onclick=()=>{if(!nav.disabled)open();};close.onclick=()=>{if(dialog.open&&!close.disabled){preview.pause();cancelDiscard();dialog.close();pause();}};
 dialog.addEventListener('close',()=>{preview.pause();cancelDiscard();});
 start.onclick=()=>{
  if(!dialog.open||start.disabled||active)return;
  let stream;try{
   if(!supported||unavailable())throw Error('Unavailable');
   stream=canvas.captureStream(24);
   const type=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(t=>Recorder.isTypeSupported?.(t));
   const recorder=new Recorder(stream,{...(type?{mimeType:type}:{}),videoBitsPerSecond:4000000});
   const session={stream,recorder,chunks:[],bytes:0,failed:false,filename:photoFilename(getContext()),started:Date.now()};
   recorder.ondataavailable=e=>{if(active!==session||!e.data?.size)return;session.bytes+=e.data.size;if(session.bytes+clipBytes>maxClipBytes){session.failed=true;session.failureMessage=clipUrl?'The replacement reached the memory limit. Try a shorter clip, or download and discard the previous clip first.':'This recording reached its memory limit and was discarded. Try a shorter clip or Lightweight graphics.';end('Recording reached its memory limit.');return;}session.chunks.push(e.data);};
   recorder.onstop=()=>finish(session);recorder.onerror=()=>{if(active!==session)return;session.failed=true;session.failureMessage='The browser interrupted recording. Try again or use Take photo.';end('Recording was interrupted.');};
   active=session;recorder.start(1000);readyNotice=false;issue=false;
   preview.pause();
   status.textContent='Recording the 3D scene. Stop anytime; recording ends after 30 seconds.';controls();dialog.close();stop.focus?.();
   interval=setInterval(()=>{if(active===session)stop.textContent='Stop recording · '+Math.min(30,Math.floor((Date.now()-session.started)/1000))+'/30s';},1000);
   stop.textContent='Stop recording · 0/30s';timeout=setTimeout(()=>end('30-second clip finished.'),30000);
  }catch{if(stream)for(const t of stream.getTracks())t.stop();active=null;controls();status.textContent='Video recording is unavailable right now. Try another browser or use Take photo.';}
 };
 panelStop.onclick=()=>{if(dialog.open&&!panelStop.disabled&&!panelStop.hidden&&active&&!active.stopping)end();};
 stop.onclick=()=>{if(stop.disabled||stop.hidden||active?.stopping)return;if(active)end();else if(readyNotice&&(clipUrl||issue))open();};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)end('Recording stopped when this page was hidden.');});
 canvas.addEventListener('webglcontextlost',()=>end('Recording stopped while graphics recover.'));
 canvas.addEventListener('webglcontextrestored',controls);
 globalThis.addEventListener?.('pagehide',()=>{
  const session=active;active=null;
  if(session){cleanup(session);session.chunks=[];try{if(session.recorder.state!=='inactive')session.recorder.stop();}catch{}}
  releaseClip();discardPending=false;readyNotice=false;issue=false;
  status.textContent=supported?'Page-local clips were cleared when you left. You can record a new clip; downloaded files are unchanged.':'This browser does not support scene recording. You can still use Take photo.';controls();
 });
 status.textContent=supported?'Ready when you are.':'This browser does not support scene recording. You can still use Take photo.';controls();
 return {get isOpen(){return dialog.open},get recording(){return !!active}};
}
