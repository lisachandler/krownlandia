export function installSeating({camera,blocked,lounges,extraSeats=[],keyboardAvailable=()=>true,onSit,onStand,watchCircus,openStudio=()=>false,openWhisperingStory=()=>false,openEldergroveStory=()=>false,openRiverbendStory=()=>false,openBuildersStory=()=>false,openBridgeStory=()=>false,openOfficeBoard=()=>false,openSquareBoard=()=>false,openDogParkBoard=()=>false,openGardenNotes=()=>false,openClubhouseBoard=()=>false,openLibraryReading=()=>false,openSchoolLesson=()=>false,watchRiverFestival=()=>false,riverFestivalActive=()=>false,takePhoto=()=>false,onFace=()=>{},onLookUp=()=>{}}){
 const seats=[];
 function add(name,x,z,y=1.4,yaw=Math.PI,dx=0,dz=1.5,kind='bench'){seats.push({name,x,z,y,yaw,approach:{x:x+dx,z:z+dz},kind});}
 for(const side of [-1,1])for(let z=22;z>-78;z-=15)if(z%2===0)add('Garden bench',side*12,z,1.5);
 for(const [x,z] of [[20,-17],[28,-17],[27,-7]])for(const offset of [-1.25,1.25])add("Lisa’s coffee chair",x+offset,z,1.35,Math.PI,0,1.3,'chair');
 for(const x of [-7,7])for(const dx of [-1.4,1.4])add('Roasted dining chair',x+dx,-88,1.32,Math.PI,0,1.3,'chair');
 for(const side of [-1,1])for(let i=0;i<3;i++)add('Circus audience bench',39+side*5.7,-65+i*2,1.5,side*Math.PI/2,-side*1.8,0,'circus');
 for(const s of lounges.spots)add(s.name+' bench',s.x,s.z-1.1,1.35,Math.PI,0,2.4,'lounge');
 seats.push(...extraSeats);
 for(const s of seats)if(blocked(s.approach.x,s.approach.z)){
  let found=false;for(let r=1.6;r<=3.6&&!found;r+=.4)for(let i=0;i<24&&!found;i++){const a=i*Math.PI/12,p={x:s.x+Math.sin(a)*r,z:s.z+Math.cos(a)*r};if(!blocked(p.x,p.z)){s.approach=p;found=true;}}
  if(!found)throw Error('Seat needs a clear approach: '+s.name);
 }
 // Index the final approaches once. A seat within two units can only be in
 // the visitor's cell or a neighboring cell. Keep the original order for ties.
 const reach=2,grid=new Map(),cell=value=>Math.floor(value/reach),key=(x,z)=>x+','+z;
 for(const seat of seats){
  const x=cell(seat.approach.x),z=cell(seat.approach.z);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   const k=key(x+dx,z+dz),nearby=grid.get(k);
   if(nearby)nearby.push(seat);else grid.set(k,[seat]);
  }
 }
 const noSeats=[];
 const button=document.createElement('button');button.id='sitNearby';button.hidden=true;document.body.append(button);
 const dock=document.createElement('div');dock.id='seatControls';dock.hidden=true;document.body.append(dock);
 const label=document.createElement('span');const leave=document.createElement('button');leave.id='standFromSeat';leave.textContent='Stand up';
 const show=document.createElement('button');show.id='seatWatchCircus';show.textContent='Watch circus';show.onclick=watchCircus;dock.append(label,show,leave);
 const viewOptions=document.createElement('details');viewOptions.id='seatViewOptions';const viewTitle=document.createElement('summary');viewTitle.textContent='View options';const viewActions=document.createElement('div');const face=document.createElement('button');face.id='seatFaceForward';face.textContent='Face forward';face.onclick=()=>{if(!current||!enabled)return;onFace(current);viewOptions.open=false;};const photo=document.createElement('button');photo.id='seatPhoto';photo.textContent='Take photo';photo.onclick=()=>{if(!current||!enabled)return false;viewOptions.open=false;return takePhoto();};const lookUp=document.createElement('button');lookUp.id='seatLookUp';lookUp.textContent='Look up';lookUp.onclick=()=>{if(!current||!enabled)return;onLookUp();viewOptions.open=false;};const festival=document.createElement('button');festival.id='seatRiverFestival';festival.textContent='Start lantern boats';festival.hidden=true;festival.onclick=()=>{if(!enabled||current?.kind!=='riverbend'||riverFestivalActive())return false;const started=watchRiverFestival();if(started)viewOptions.open=false;return started;};const schoolLesson=document.createElement('button');schoolLesson.id='seatSchoolLesson';schoolLesson.textContent='Open lantern lesson';schoolLesson.hidden=true;schoolLesson.onclick=()=>openSeatPanel('school',schoolLesson,openSchoolLesson);viewActions.append(face,lookUp,photo,festival,schoolLesson);viewOptions.append(viewTitle,viewActions);dock.append(viewOptions);
 const reading=document.createElement('button');reading.id='seatLibraryReading';reading.textContent='Open library readings';reading.hidden=true;reading.onclick=()=>openSeatPanel('library',reading,openLibraryReading);viewActions.append(reading);
 const style=document.createElement('link');style.rel='stylesheet';style.href='seating.css';document.head.append(style);
 let current=null,nearest=null,exit=null,enabled=false;
 let seatPanelReturn=null;
 function openSeatPanel(kind,trigger,open){
  if(!enabled||current?.kind!==kind)return false;
  const seat=current,hadFocus=document.activeElement===trigger;
  const opened=open();
  if(opened){
   viewOptions.open=false;
   seatPanelReturn=hadFocus?{seat,trigger}:null;
  }
  return opened;
 }
 function restoreSeatPanelFocus(){
  if(!seatPanelReturn)return;
  const {seat,trigger}=seatPanelReturn;
  seatPanelReturn=null;
  const focus=document.activeElement;
  // Leave focus alone if the visitor already moved to another visible control.
  if(current===seat&&(!focus||focus===document.body||focus===trigger||focus.closest?.('dialog:not([open])')))viewTitle.focus();
 }
 let lastX,lastZ;
 function updateNearest(){
  const {x,z}=camera.position;
  if(x===lastX&&z===lastZ)return;
  lastX=x;lastZ=z;
  nearest=null;let best=reach;
  for(const s of grid.get(key(cell(x),cell(z)))??noSeats){const d=Math.hypot(x-s.approach.x,z-s.approach.z);if(d<best&&clearLine(camera.position,s.approach)){best=d;nearest=s;}}
 }
 function clearLine(a,b){const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.2);for(let i=0;i<=n;i++){const t=n?i/n:0;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;}
 function sit(){if(!enabled||current)return false;updateNearest();if(!nearest)return false;const s=nearest;if(blocked(camera.position.x,camera.position.z)||!clearLine(camera.position,s.approach))return false;exit={x:camera.position.x,z:camera.position.z};onSit(s);current=s;lastX=lastZ=undefined;viewOptions.open=false;button.hidden=true;dock.hidden=false;label.textContent=(s.kind==='bed'?'Resting · ':'Seated · ')+s.name;syncSeatActions();syncFestival();return true;}
 function stand(){if(!current)return;const destination=exit&&!blocked(exit.x,exit.z)?exit:current.approach;current=null;seatPanelReturn=null;viewOptions.open=false;dock.hidden=true;syncSeatActions();onStand(destination);}
 button.onclick=sit;leave.onclick=stand;
 const board=document.createElement('button');board.id='seatClubhouseBoard';board.textContent='Open Place Managers board';board.hidden=true;board.onclick=()=>openSeatPanel('clubhouse',board,openClubhouseBoard);viewActions.append(board);
 const garden=document.createElement('button');garden.id='seatGardenNotes';garden.textContent='Open garden notes';garden.hidden=true;garden.onclick=()=>openSeatPanel('produce',garden,openGardenNotes);viewActions.append(garden);
 const square=document.createElement('button');square.id='seatSquareBoard';square.textContent='Open Town Square board';square.hidden=true;square.onclick=()=>openSeatPanel('square',square,openSquareBoard);viewActions.append(square);
 const dogPark=document.createElement('button');dogPark.id='seatDogParkBoard';dogPark.textContent='Read Dog Park garden board';dogPark.hidden=true;dogPark.onclick=()=>openSeatPanel('dog-park',dogPark,openDogParkBoard);viewActions.append(dogPark);
 const office=document.createElement('button');office.id='seatOfficeBoard';office.textContent='Open community project board';office.hidden=true;office.onclick=()=>openSeatPanel('office',office,openOfficeBoard);viewActions.append(office);
 const bridgeStory=document.createElement('button');bridgeStory.id='seatBridgeStory';bridgeStory.textContent='Read Krown Bridge story';bridgeStory.hidden=true;bridgeStory.onclick=()=>openSeatPanel('bridge',bridgeStory,openBridgeStory);viewActions.append(bridgeStory);
 const buildersStory=document.createElement('button');buildersStory.id='seatBuildersStory';buildersStory.textContent='Read Making of Krownlandia';buildersStory.hidden=true;buildersStory.onclick=()=>openSeatPanel('builders',buildersStory,openBuildersStory);viewActions.append(buildersStory);
 const riverStory=document.createElement('button');riverStory.id='seatRiverbendStory';riverStory.textContent='Read Riverbend stories';riverStory.hidden=true;riverStory.onclick=()=>openSeatPanel('riverbend',riverStory,openRiverbendStory);viewActions.append(riverStory);
 const elderStory=document.createElement('button');elderStory.id='seatEldergroveStory';elderStory.textContent='Read Eldergrove story';elderStory.hidden=true;elderStory.onclick=()=>openSeatPanel('eldergrove',elderStory,openEldergroveStory);viewActions.append(elderStory);
 const pinesStory=document.createElement('button');pinesStory.id='seatPinesStory';pinesStory.textContent='Open forest story prompts';pinesStory.hidden=true;pinesStory.onclick=()=>{if(!enabled||current?.kind!=='whispering-pines')return false;const opened=openWhisperingStory(viewTitle);if(opened)viewOptions.open=false;return opened;};viewActions.append(pinesStory);
 const studioArt=document.createElement('button');studioArt.id='seatStudioArt';studioArt.textContent='Arrange a composition';studioArt.hidden=true;studioArt.onclick=()=>{if(!enabled||current?.kind!=='composition-studio')return false;const opened=openStudio(viewTitle);if(opened)viewOptions.open=false;return opened;};viewActions.append(studioArt);
 const seatActions={circus:show,riverbend:festival,school:schoolLesson,library:reading,clubhouse:board,produce:garden,square,'dog-park':dogPark,office,bridge:bridgeStory,builders:buildersStory,eldergrove:elderStory,'whispering-pines':pinesStory,'composition-studio':studioArt};
 // Riverbend has two actions; both are available at the same seat.
 const actionEntries=[...Object.entries(seatActions),['riverbend',riverStory]];
 function hide(node,hidden){if(node.hidden!==hidden)node.hidden=hidden;}
 function syncSeatActions(){for(const [kind,action] of actionEntries)hide(action,current?.kind!==kind);}
 function syncFestival(){
  if(current?.kind!=='riverbend')return;
  const playing=riverFestivalActive();
  if(festival.disabled!==playing)festival.disabled=playing;
  const text=playing?'Lantern boats playing':'Start lantern boats';
  if(festival.textContent!==text)festival.textContent=text;
 }
 syncSeatActions();
 addEventListener('keydown',e=>{if(!keyboardAvailable()||e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input,textarea,select,dialog,[contenteditable="true"],#error,#gatewayReading'))return;if(e.key.toLowerCase()==='f'&&!e.repeat&&enabled){if(current)stand();else sit();}});
 return {sit,stand,seats,get currentSeat(){return current},get active(){return !!current},get selected(){return nearest},update(available){
  enabled=available;syncFestival();
  if(!available&&viewOptions.open)viewOptions.open=false;
  // Seat approaches and walking colliders are fixed once the scene is built.
  if(available&&!current)updateNearest();
  else {nearest=null;lastX=lastZ=undefined;}
  hide(button,!nearest||!!current);
  if(nearest){const text='F · '+(nearest.kind==='bed'?'Rest':'Sit')+' · '+nearest.name;if(button.textContent!==text)button.textContent=text;}
  hide(dock,!current||!available);
  if(available)restoreSeatPanelFocus();
 }};
}
