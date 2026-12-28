import {STATIONS} from './rewards-core.js';

// This map activity has no destination, reward action or persistence.
function installBowling(map) {
 const make=(tag,id,text)=>{const node=document.createElement(tag);node.id=id;if(text)node.textContent=text;return node;};
 const card=make('details','mapBowling'), opener=make('summary','bowlingOpener','Krown Bowling · tabletop practice');
 const intro=make('p','bowlingIntro','Choose an aim for each of two rolls. Only standing pins in that group fall.');
 const label=make('label','bowlingLabel','Aim '), aim=make('select','bowlingAim');
 label.htmlFor='bowlingAim';
 const groups={Left:[2,4,7,8],Center:[1,2,3,5],Right:[3,6,9,10]};
 for(const [name,pins] of Object.entries(groups)){
  const option=document.createElement('option');option.value=name;option.textContent=name+' · '+pins.join(', ');aim.append(option);
 }
 const roll=make('button','bowlingRoll','Roll'), restart=make('button','bowlingRestart','Restart rack');
 const status=make('p','bowlingStatus');status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
 const credit=make('small','bowlingCredit','Krown Bowling · @mariromero22, community inventory p. 10. This tabletop game is a new interpretation.');
 let standing,rolls;
 function describe(hit=''){
  status.textContent=hit+'Rolls: '+rolls+' of 2. Standing pins: '+[...standing].join(', ')+'.'+(rolls===2?' Rack finished.':'');
 }
 function reset(){standing=new Set([1,2,3,4,5,6,7,8,9,10]);rolls=0;aim.value='Center';aim.disabled=roll.disabled=false;describe();}
 function close(){card.open=false;reset();}
 roll.onclick=()=>{
  if(!map.open||!card.open||rolls>=2)return;
  const hit=groups[aim.value].filter(pin=>standing.delete(pin));rolls++;
  describe(hit.length?'Knocked down '+hit.join(', ')+'. ':'No more pins fell. ');
  if(rolls===2){aim.disabled=roll.disabled=true;restart.focus();}
 };
 restart.onclick=()=>{if(map.open&&card.open){reset();aim.focus();}};
 card.ontoggle=()=>{if(!card.open)reset();};
 const paper=make('a','bowlingPaper','Try bowling on paper (new tab)');
 paper.href='/reports/bowling-practice.html';paper.target='_blank';paper.rel='noopener';
 card.append(opener,intro,label,aim,roll,restart,status,credit,paper);map.append(card);close();
 return {close,open(){if(map.open){card.open=true;opener.focus();}}};
}

// Map includes the courtyard and residential paths: x -63..55, z -92..180.
export function installParkMap({pause,guideTo,rewards,guideToPoint=()=>{},destinations=()=>[],readSafari=()=>null}){
 const $=s=>document.querySelector(s),style=document.createElement('link');style.rel='stylesheet';style.href='park-map.css';document.head.append(style);
 const button=document.createElement('button');button.textContent='Park map';button.id='mapButton';$('nav').append(button);
 const dialog=document.createElement('dialog');dialog.id='parkMap';dialog.setAttribute('aria-labelledby','mapTitle');
 dialog.innerHTML='<div class="map-heading"><div><span class="label">EXPLORE KROWNLANDIA</span><h2 id="mapTitle">Your park map</h2></div><button id="mapClose">Close</button></div><p id="mapSummary"></p><div class="map-layout"><div id="mapDrawing" aria-label="Map of the courtyard and rewards stations"><svg viewBox="-63 -92 118 272" aria-hidden="true"><rect x="-63" y="-92" width="118" height="272" fill="#294d43"/><path d="M0 37V-79 M-38 -25H0 M0 -50H40 M-30 -25V-35" fill="none" stroke="#c6b990" stroke-width="7"/><circle cx="0" cy="-35" r="17" fill="#c6b990"/><circle cx="0" cy="-35" r="6.6" fill="#58aebc" stroke="#ead9ad" stroke-width="1"/><ellipse cx="24" cy="-51" rx="5" ry="5" fill="#58aebc"/><rect x="-14" y="-90" width="28" height="9" rx="2" fill="#d9cba4"/><path d="M-8 14H8" stroke="#f1c962" stroke-width="3"/><rect x="-30" y="-22" width="12" height="8" fill="#94b9be"/><rect x="18" y="-22" width="12" height="8" fill="#ed80b1"/><path d="M-32 -36L-43 -42 -45 -54 -40 -65 -29 -67 -22 -57 -24 -44Z" fill="#183c43" stroke="#e8bd67" stroke-width="1"/></svg><span id="mapVisitor" aria-label="Your position">▲</span></div><div id="mapLocations"></div></div><p class="map-note">Numbers mark rewards stations. Select a destination for a direction and distance while you walk. Guidance points toward the station; follow the paths around obstacles.</p>';
 document.body.append(dialog);let snapshot={x:0,z:30,yaw:0},selected=null,view='courtyard',rewardsOnly=false,resultRevision=0;
 const courtyardDrawing="<svg viewBox=\"-63 -92 118 272\" aria-hidden=\"true\"><rect x=\"-63\" y=\"-92\" width=\"118\" height=\"272\" fill=\"#294d43\"/><path d=\"M0 37V-79 M-38 -25H0 M0 -50H40 M-30 -25V-35\" fill=\"none\" stroke=\"#c6b990\" stroke-width=\"7\"/><circle cx=\"0\" cy=\"-35\" r=\"17\" fill=\"#c6b990\"/><circle cx=\"0\" cy=\"-35\" r=\"6.6\" fill=\"#58aebc\" stroke=\"#ead9ad\" stroke-width=\"1\"/><ellipse cx=\"24\" cy=\"-51\" rx=\"5\" ry=\"5\" fill=\"#58aebc\"/><rect x=\"-14\" y=\"-90\" width=\"28\" height=\"9\" rx=\"2\" fill=\"#d9cba4\"/><path d=\"M-8 14H8\" stroke=\"#f1c962\" stroke-width=\"3\"/><rect x=\"-30\" y=\"-22\" width=\"12\" height=\"8\" fill=\"#94b9be\"/><rect x=\"18\" y=\"-22\" width=\"12\" height=\"8\" fill=\"#ed80b1\"/><path d=\"M-32 -36L-43 -42 -45 -54 -40 -65 -29 -67 -22 -57 -24 -44Z\" fill=\"#183c43\" stroke=\"#e8bd67\" stroke-width=\"1\"/></svg>";
 const safariDrawing='<svg viewBox="38 -88 90 85" aria-hidden="true"><rect x="38" y="-88" width="90" height="85" fill="#69774a"/><path d="M48 -28L64 -24 87 -26 105 -43 95 -66 70 -65 55 -48Z" fill="none" stroke="#dec28d" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="87" cy="-15" rx="6" ry="5" fill="#699aab"/><ellipse cx="70" cy="-77" rx="6" ry="3" fill="#699aab"/><ellipse cx="61" cy="-44" rx="6" ry="5" fill="#699aab"/><path d="M97 -79L100 -83 105 -78 101 -75Z" fill="#ac9b80"/><circle cx="65" cy="-15" r="7" fill="#829552"/><circle cx="116" cy="-42" r="8" fill="#a8ac68"/><circle cx="48" cy="-28" r="2" fill="#f8df96"/></svg>';
 const habitats=[['Acacia savanna','Giraffes',65,-15,'giraffe'],['The waterhole','Elephants',87,-15,'elephant'],['Open grassland','Zebras',116,-42,'zebra'],['Rocky savanna','Lions',102,-77,'lion'],['Riverbank','Hippos',70,-77,'hippo'],['Shallow wetlands','Flamingos',61,-44,'flamingo']];
 const tabs=document.createElement('div');tabs.id='mapViews';for(const [id,title] of [['courtyard','Park & villages'],['safari','Safari route']]){const tab=document.createElement('button');tab.id='mapView'+id;tab.textContent=title;tab.onclick=()=>{view=id;render();};tabs.append(tab);}dialog.append(tabs);

 const searchBox=document.createElement('div');searchBox.id='mapSearchBox';const searchLabel=document.createElement('label');searchLabel.htmlFor='mapSearch';searchLabel.textContent='Find a destination or activity';const search=document.createElement('input');search.id='mapSearch';search.type='search';search.placeholder='Try coffee, fishing or bowling';search.value='';const clear=document.createElement('button');clear.id='mapSearchClear';clear.textContent='Clear search';const count=document.createElement('p');count.id='mapSearchCount';count.setAttribute('role','status');search.setAttribute('aria-describedby','mapSearchCount');const scenic=document.createElement('button');scenic.id='mapScenicSeats';scenic.textContent='Scenic seats';scenic.onclick=()=>{rewardsOnly=false;search.value='scenic';render();};const crafts=document.createElement('button');crafts.id='mapCraftActivities';crafts.textContent='Craft activities';crafts.onclick=()=>{rewardsOnly=false;search.value='craft activity';render();};const collect=document.createElement('button');collect.id='mapCollectRewards';collect.textContent='Rewards to collect';collect.onclick=()=>{rewardsOnly=!rewardsOnly;search.value='';render();};const shortcuts=document.createElement('div');shortcuts.id='mapShortcuts';shortcuts.append(scenic,crafts,collect);searchBox.append(searchLabel,search,clear,shortcuts,count);dialog.append(searchBox);let composing=false,renderedInput;
 function refreshSearch(){if(search.value!==renderedInput)render();}
 search.oncompositionstart=()=>{composing=true;};
 search.oncompositionend=()=>{composing=false;refreshSearch();};
 search.oninput=event=>{if(!composing&&!event?.isComposing)refreshSearch();};clear.onclick=()=>{search.value='';rewardsOnly=false;render();search.focus();};
 const resultsJump=document.createElement('button');
 resultsJump.id='mapResultsJump';resultsJump.type='button';resultsJump.textContent='Go to results';
 resultsJump.setAttribute('aria-controls','mapLocations');resultsJump.hidden=true;
 searchBox.append(resultsJump);
 const locations=$('#mapLocations');let firstResult=null;
 function focusResults(){
  if(composing||!dialog.open||view!=='courtyard'||resultsJump.hidden||!firstResult)return false;
  firstResult.focus();return true;
 }
 resultsJump.onclick=focusResults;
 search.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&focusResults())e.preventDefault();
 };
 const orientation=document.createElement('details');orientation.id='mapOrientation';
 const orientationTitle=document.createElement('summary');orientationTitle.textContent='Where am I on the map?';
 const orientationInfo=document.createElement('p');orientationInfo.id='mapOrientationInfo';
 const orientationCredit=document.createElement('small');orientationCredit.textContent='The historical inventory credits Map to @josecarrerag (page 15). This map and its directions are prototype interpretations.';
 const orientGo=document.createElement('button');orientGo.id='mapOrientationGo';orientGo.hidden=true;
 orientGo.onclick=()=>{
  if(!dialog.open||!orientation.open||orientGo.disabled||orientGo.hidden||view!=='courtyard')return;
  const location=nearestLandmark();
  if(!location)return;
  selected=location.station.id;guideTo(selected);dialog.close();
 };
 orientation.append(orientationTitle,orientationInfo,orientGo,orientationCredit);dialog.append(orientation);
 orientation.ontoggle=()=>{if(orientation.open)updateOrientation();else orientGo.hidden=true;};
 const headings=['north','northeast','east','southeast','south','southwest','west','northwest'];
 const heading=angle=>headings[(Math.round(angle*4/Math.PI)%8+8)%8];
 let landmarkX,landmarkZ,landmarkResult=null,drawnLandmark,drawnHeading;
 function nearestLandmark(){
  const {x,z,yaw}=snapshot;
  if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(yaw)||x< -63||x>55||z< -92||z>180)return null;
  if(x===landmarkX&&z===landmarkZ)return landmarkResult;
  landmarkX=x;landmarkZ=z;
  let station=null,distance=Infinity;
  for(const item of STATIONS){
   const d=Math.hypot(item.x-x,item.z-z);
   if(d<distance){station=item;distance=d;}
  }
  return landmarkResult=station?{station,distance,bearing:heading(Math.atan2(station.x-x,z-station.z))}:null;
 }
 function updateOrientation(){
  if(!dialog.open||!orientation.open||view!=='courtyard')return;
  const location=nearestLandmark(),facing=location?heading(-snapshot.yaw):null;
  if(location===drawnLandmark&&facing===drawnHeading&&orientGo.hidden===!location)return;
  drawnLandmark=location;drawnHeading=facing;
  const note=location?'Facing '+facing+' on the map. Nearest rewards landmark: '+location.station.name+
   (location.distance<1?' · less than 1 m away.':' · about '+Math.round(location.distance)+' m '+location.bearing+' in a straight line.')+
   ' Choose walking directions to follow the paths.':'Outside the park map. Switch to Safari route for its habitats.';
  if(orientationInfo.textContent!==note)orientationInfo.textContent=note;
  if(orientGo.hidden!==!location)orientGo.hidden=!location;
  if(location){
   const label='Walk to '+location.station.name;
   if(orientGo.textContent!==label)orientGo.textContent=label;
  }
 }
 const normalize=value=>value.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\bcrown\b/g,'krown');
 const position=(node,x,z)=>{node.style.left=((view==='safari'?(x-38)/90:(x+63)/118)*100)+'%';node.style.top=((view==='safari'?(z+88)/85:(z+92)/272)*100)+'%';};
 function render(currentRide){
  const revision=++resultRevision,renderedResultView=view;
  const whenCurrent=(button,action)=>()=>{
   if(dialog.open&&view===renderedResultView&&revision===resultRevision&&!button.disabled&&!button.hidden)action();
  };
  renderedInput=search.value;
  const query=normalize(search.value),words=query?query.split(' '):[],matches=text=>{const searchable=normalize(text);return words.every(word=>searchable.includes(word));};
  orientation.hidden=view==='safari';if(orientation.hidden)orientation.open=false;
  searchBox.hidden=view==='safari';clear.hidden=!search.value&&!rewardsOnly;clear.textContent=rewardsOnly?'Clear search and filter':'Clear search';collect.setAttribute('aria-pressed',String(rewardsOnly));scenic.setAttribute('aria-pressed',String(query==='scenic'&&!rewardsOnly));crafts.setAttribute('aria-pressed',String(query==='craft activity'&&!rewardsOnly));dialog.classList.toggle('map-searching',(!!query||rewardsOnly)&&view!=='safari');let resultCount=0;
  const st=rewards();$('#mapSummary').textContent=st.visits+' of '+STATIONS.length+' stations visited · '+st.points+' points';
  const list=locations;list.replaceChildren();firstResult=null;resultsJump.hidden=true;
  // Reuse the background, player arrow and marker nodes until the map view changes.
  for(const marker of placeMarkers)marker.remove();placeMarkers.length=0;
  if(drawnView!==view){drawnView=view;markers.clear();
  $('#mapDrawing').innerHTML=(view==='safari'?safariDrawing:courtyardDrawing.replace('</svg>','<rect x="-52" y="132" width="6" height="42" fill="#58aebc"/><path d="M0 40V176 M-46 76H46 M-18 116H35 M7 96V136H0 M25 128V140H0 M0 161H50 M-18 160H0 M-57 130V176 M-57 172.5H-43 M-43 132V177" stroke="#c6b990" stroke-width="4" fill="none"/><path d="M-47 64h36v8h-36z M11 64h36v8H11z M-18 104h36v8h-36z M10.5 149h37v8h-37z" fill="#ecd2a2"/></svg>').replace('</svg>','<circle cx="39" cy="-62" r="9" fill="#ae2442" stroke="#fff0cf" stroke-width="2"/><path d="M39 -53V-50" stroke="#e5b553" stroke-width="3"/></svg>'))+'<span id="mapVisitor" aria-label="Your position">▲</span>';
  $('#mapDrawing').style.aspectRatio=view==='safari'?'90 / 85':'118 / 272';$('#mapDrawing').setAttribute('aria-label',view==='safari'?'Safari habitats and ride route':'Courtyard and rewards stations');
   if(view==='courtyard')STATIONS.forEach((s,i)=>mapMarker(i,'button',s.x,s.z));
  }
  for(const node of markers.values())node.hidden=true;
  for(const id of ['courtyard','safari'])$('#mapView'+id).setAttribute('aria-pressed',String(view===id));
  $('#parkMap .map-note').textContent=view==='safari'?'The line shows the safari route. Numbers mark animal habitats. The white arrow is your position when you are in this area. Open the map during the ride to pause and check your progress.':'Numbers mark rewards stations. Select a destination for walking directions. Distances are direct estimates; follow the paths around obstacles.';
  if(view==='safari'){
   const ride=currentRide??readSafari(),seen=ride?.active?Math.min(6,Math.max(0,ride.stop+(ride.phase==='stop'?1:0))):st.done.includes('safari-complete')?6:0;
   $('#mapSummary').textContent=(ride?.active?'This safari: ':'Safari progress: ')+seen+' / 6 habitats reached';
   habitats.forEach(([name,animal,x,z,slug],i)=>{const marker=mapMarker(i,'span',x,z);marker.className='map-marker'+(i<seen?' visited':'');const row=document.createElement('div');row.className='map-location habitat-row';const title=document.createElement('strong');title.textContent=(i+1)+'. '+name;const info=document.createElement('span');info.textContent=animal+' · '+(i<seen?'Reached':'Ahead on the route');const note=document.createElement('a');note.href='/reports/safari-field-guide.html#'+slug;note.target='_blank';note.rel='noopener';note.textContent='Read about '+animal.toLowerCase()+' (new tab)';row.append(title,info,note);list.append(row);});
   if(!ride?.active){const go=document.createElement('button');go.id='mapSafariEntrance';go.textContent='Guide me to the safari entrance';go.onclick=whenCurrent(go,()=>{guideTo('safari');dialog.close();});list.append(go);}drawVisitor();return;
  }
  const walkingRows=[],distance=p=>Math.hypot(p.x-snapshot.x,p.z-snapshot.z),distanceLabel=d=>'About '+Math.round(d)+' m away';
  STATIONS.forEach((s,i)=>{
   if(!matches(s.name+' rewards station'))return;
   const visited=st.claims.includes(s.id+':arrival'),taskDone=st.claims.includes(s.id+':task'),ready=st.done.includes(s.task.id)&&!taskDone;
   if(rewardsOnly&&visited&&!ready)return;resultCount++;
   const choose=()=>{selected=s.id;guideTo(s.id);dialog.close();};
   const marker=mapMarker(i,'button',s.x,s.z);marker.className='map-marker'+(visited?' visited':'');marker.setAttribute('aria-label',s.name+(visited?', visited':'')+'. Guide me');marker.onclick=whenCurrent(marker,choose);
   const row=document.createElement('button');row.id='mapGo-'+s.id;row.className='map-location';row.onclick=whenCurrent(row,choose);
   const name=document.createElement('strong');name.textContent=(i+1)+'. '+s.name;
   const meters=distance(s),detail=document.createElement('span');detail.textContent=distanceLabel(meters)+' · '+(visited?'Arrival collected':'Arrival +'+s.arrival)+' · '+(taskDone?'Task collected':ready?'Task ready: +'+s.task.points:'Task +'+s.task.points);
   row.append(name,detail);walkingRows.push({row,meters});
  });
  if(query&&!rewardsOnly)for(const place of destinations().filter(p=>matches(p.name+' '+p.kind+' '+(p.keywords||'')))){resultCount++;const choose=()=>{selected=place.id;guideToPoint({x:place.x,z:place.z,name:place.name});dialog.close();};const row=document.createElement('button');row.id='mapGo-'+place.id;row.className='map-location';row.onclick=whenCurrent(row,choose);const name=document.createElement('strong');name.textContent=place.name;const meters=distance(place),detail=document.createElement('span');detail.textContent=place.kind+' · '+distanceLabel(meters)+' · Walking directions'+(place.detail?' · '+place.detail:'');row.append(name,detail);walkingRows.push({row,meters,reading:place.reading,additionalReading:place.additionalReading,id:place.id});const marker=document.createElement('button');marker.className='map-marker';marker.textContent=place.kind[0];marker.setAttribute('aria-label',place.name+'. Walking directions');marker.onclick=whenCurrent(marker,choose);position(marker,place.x,place.z);$('#mapDrawing').append(marker);placeMarkers.push(marker);}
  if(query||rewardsOnly)walkingRows.sort((a,b)=>a.meters-b.meters);
  for(const {row,reading,additionalReading,id} of walkingRows){
   firstResult??=row;
   if(!reading){list.append(row);continue;}
   const group=document.createElement('div');group.className='map-reading-result';
   group.append(row);
   for(const [i,[file,label]] of [reading,additionalReading].filter(Boolean).entries()){
    const link=document.createElement('a');link.id='mapRead-'+id+(i?'-'+(i+1):'');
    link.href='/reports/'+file;link.textContent=label+' (new tab)';
    link.target='_blank';link.rel='noopener';group.append(link);
   }
   list.append(group);
  }
  const tabletop=query&&!rewardsOnly&&matches('Krown Bowling tabletop practice recreation pins two rolls');
  if(tabletop){
   const play=document.createElement('button');play.type='button';play.id='mapPlayBowling';play.className='map-location';
   const title=document.createElement('strong');title.textContent='Krown Bowling';
   const hint=document.createElement('span');hint.textContent='Tabletop practice · Play here in the map';
   play.append(title,hint);play.onclick=whenCurrent(play,()=>bowling.open());firstResult??=play;list.append(play);
  }
  const searchSummary=rewardsOnly?(resultCount?resultCount+' station'+(resultCount===1?'':'s')+' with arrival points or completed-task points to collect. Nearest first; distances are direct estimates, and walking routes may be longer.':query?'No rewards match this search. Clear search to see all stations.':'No rewards ready to collect. Complete more activities to unlock task points.'):query?(tabletop?(resultCount?resultCount+' walking destination'+(resultCount===1?'':'s')+' and ':'')+'1 activity to play in the map.':resultCount?resultCount+' matching destination'+(resultCount===1?'':'s'):'No destinations found. Try a place name, home, lounge or picnic, or clear the search.'):'Search destinations, find Craft activities or Scenic seats, or choose Rewards to collect.';
  resultsJump.hidden=!(query||rewardsOnly)||!(resultCount||tabletop);
  count.textContent=searchSummary+(query&&!rewardsOnly&&resultCount>1?' Walking results are nearest first by straight-line distance.':'');
  drawVisitor();
 }
 const bowling=installBowling(dialog);
 let drawnView=null;
 const markers=new Map(),placeMarkers=[];
 function mapMarker(i,tag,x,z){
  let marker=markers.get(i);
  if(!marker){
   marker=document.createElement(tag);marker.textContent=String(i+1);position(marker,x,z);
   $('#mapDrawing').append(marker);markers.set(i,marker);
  }
  marker.hidden=false;return marker;
 }
 function open(){composing=false;bowling.close();orientation.open=false;orientGo.hidden=true;pause();const ride=readSafari();view=ride?.active?'safari':'courtyard';render(ride);dialog.showModal();}
 let lastArrow=null;
 function drawVisitor(){
  const {x,z,yaw}=snapshot,visitor=$('#mapVisitor');
  if(!lastArrow||lastArrow.node!==visitor||lastArrow.view!==view||lastArrow.x!==x||lastArrow.z!==z||lastArrow.yaw!==yaw){
   visitor.hidden=view==='safari'?(x<38||x>128||z<-88||z>-3):(x<-63||x>55||z<-92||z>180);
   position(visitor,x,z);visitor.style.transform='translate(-50%,-50%) rotate('+(-yaw*180/Math.PI)+'deg)';
   lastArrow={node:visitor,view,x,z,yaw};
  }
  updateOrientation();
 }
 function update(state){snapshot=state;if(dialog.open)drawVisitor();}
 button.onclick=open;$('#mapClose').onclick=()=>dialog.close();
 dialog.onclose=()=>{
  if(dialog.open||$('dialog[open]')?.open)return;
  // The map opens from a menu item which is hidden once the dialog appears.
  const active=document.activeElement;
  if(!active||active===document.body||active===button||dialog.contains(active))$('#parkMenuToggle')?.focus();
 };
 return {open,update,get isOpen(){return dialog.open},get selected(){return selected}};
}
