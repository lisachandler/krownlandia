import * as T from './vendor/three.module.js';
export function installLibrary({scene,camera,colliders,pause,rewards,getNearbyPlaces=()=>[],getCurrentSeat=()=>null}){
 const root=new T.Group();root.name='Library of Alexandria';scene.add(root);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.7}),stone=mat('#eee0c6'),navy=mat('#183e64'),gold=mat('#d4ad54'),wood=mat('#67452e'),paper=mat('#fff1cb');
 const add=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;};
 const box=(x,y,z,w,h,d,m,solid=false)=>{const o=add(new T.BoxGeometry(w,h,d),m,x,y,z);if(solid)colliders.push({x,z,w:w/2+.3,d:d/2+.3});return o;};
 // Open doorway, generous aisle and a terrace connected to the square.
 box(30,.09,41,17,.16,24,stone);box(20,.08,54,25,.14,3,stone);box(30,.09,52,5,.16,7,stone);
 box(30,2.7,29,16,5.4,.3,stone,true);for(const x of [22,38]){box(x,.8,36,.3,1.6,14,stone,true);box(x,4.6,36,.3,1.6,14,stone);for(const z of [30,35,42])box(x,2.7,z,.4,5.4,.4,navy,true);}
 for(const x of [25,35])box(x,2.7,43,6,5.4,.3,stone,true);box(30,4.8,43,4,1.2,.3,navy);box(30,5.5,36,17,.3,15,navy);box(30,5.72,36,17.3,.14,15.3,gold);
 const glass=new T.MeshPhysicalMaterial({color:'#8bbbd5',transparent:true,opacity:.25,roughness:.2,side:T.DoubleSide,depthWrite:false});for(const x of [22.02,37.98])box(x,2.7,36,.04,2.2,12,glass);
 function sign(lines,x,y,z,w,h){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#183e64';ctx.fillRect(0,0,1024,256);ctx.fillStyle='#fff0c7';ctx.textAlign='center';lines.forEach((s,i)=>{ctx.font=(i?'30':'46')+'px Georgia';ctx.fillText(s,512,90+i*85);});const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;add(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide}),x,y,z);}
 sign(['LIBRARY OF ALEXANDRIA','Community idea: @Jauregui9821'],30,4.85,43.2,10,1.4);
 const colors=['#214e71','#a64a53','#5c7256','#c29a4e'].map(mat);
 const shelves=[],bookSlots=colors.map(()=>[]),pose=new T.Matrix4();
 for(const x of [25.5,34.5]){
  box(x,1.7,30.2,5,3.2,.65,wood,true);
  for(let row=0;row<3;row++){
   shelves.push([x,.6+row,30.6,1]);
   for(let i=0;i<12;i++)bookSlots[(i+row)%4].push([x-2.2+i*.39,1+row,30.65,.55+(i%3)*.09]);
  }
 }
 function shelfBatch(name,geometry,material,slots){
  const batch=new T.InstancedMesh(geometry,material,slots.length);
  batch.name=name;batch.castShadow=batch.receiveShadow=true;
  slots.forEach(([x,y,z,height],i)=>batch.setMatrixAt(i,pose.makeScale(1,height,1).setPosition(x,y,z)));
  batch.computeBoundingSphere();root.add(batch);
 }
 shelfBatch('Alexandria shelf boards',new T.BoxGeometry(5,.12,.6),gold,shelves);
 const bookGeometry=new T.BoxGeometry(.27,1,.36);
 bookSlots.forEach((slots,i)=>shelfBatch('Alexandria book spines '+i,bookGeometry,colors[i],slots));
 const seats=[];for(const x of [26,34]){box(x,.95,34.5,2.5,.15,1.3,wood,true);for(const dx of [-1,1])box(x+dx,.45,34.5,.12,.9,.7,gold);box(x,.6,36.2,.9,.18,.85,navy,true);box(x,1.05,36.6,.9,.85,.12,navy);seats.push({name:'Alexandria reading chair',x,z:36.2,y:1.4,yaw:0,approach:{x,z:37.6},kind:'library'});box(x,1.06,34.5,.8,.07,.6,paper);}
 box(30,.9,38,1.8,1.6,.75,wood,true);box(30,1.75,38,2,.15,1,gold);sign(['READ · DISCOVER · IMAGINE','Explore three short community readings'],30,2.35,38.08,3.5,.8);
 for(const x of [25,35]){box(x,.6,50,3,.18,.9,wood,true);box(x,1.05,50.4,3,.8,.12,navy);seats.push({name:'Alexandria reading terrace bench',x,z:50,y:1.4,yaw:0,approach:{x,z:48.7},kind:'library'});}
 box(35,.8,47,1.4,.12,1.1,wood,true);box(35,.4,47,.18,.8,.18,gold);add(new T.CylinderGeometry(.14,.1,.23,12),paper,34.7,.98,47);for(let i=0;i<3;i++)add(new T.SphereGeometry(.11,8,6),gold,35.1+i*.12,.98,47);
 sign(['READING TERRACE','Virtual tea · oat bites · bookmark keepsake'],30,2.7,51.5,6,.85);for(const x of [27,33])box(x,1.3,51.5,.1,2.6,.1,gold,true);
 const deskPoint={x:30,z:40,name:'Library of Alexandria reading desk'},terracePoint={x:30,z:48,name:'Alexandria reading terrace'};
 const near=()=>Math.hypot(camera.position.x-deskPoint.x,camera.position.z-deskPoint.z)<1.7;
 const canRead=()=>near()||seats.includes(getCurrentSeat());
 const chapters=[['Community beginnings','Krownlandia began on January 22, 2020, in the KROWN DAC and Token community. @gorayii contributed its name, and Lisa Chandler (@lisachandler) is its designer. Community members imagined places and activities together. What would make a shared town feel welcoming to you?'],['Places imagined together','The community plan names Eldergrove, Meadowbrook, Riverbend, Stonehearth, Sunvale and Whispering Pines. The Library of Alexandria was contributed by @Jauregui9821. These original ideas guide the growing world; the current prototype housing has its own names. Which place would you like to learn more about?'],['A page for tomorrow','A community grows through what people share: stories, skills, experiments and care. Imagine a book you would bring to this library. What could another visitor learn from it? This reading collection is a new interpretation for the current Krownlandia prototype, inspired by the original community library idea.']];
 const dialog=document.createElement('dialog');dialog.id='libraryMenu';dialog.setAttribute('aria-labelledby','libraryTitle');const title=document.createElement('h2');title.id='libraryTitle';title.textContent='Library of Alexandria';const credit=document.createElement('p');credit.textContent='Community place idea: @Jauregui9821. Explore three short readings, then collect your Alexandria Bookmark.';const tabs=document.createElement('div');tabs.id='libraryChapters';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Community readings');const story=document.createElement('section');story.id='libraryStory';story.setAttribute('aria-labelledby','libraryReadingTitle');story.setAttribute('aria-live','polite');story.setAttribute('aria-atomic','true');const status=document.createElement('p');status.id='libraryStatus';status.setAttribute('role','status');const claim=document.createElement('button');claim.id='libraryClaim';const actions=document.createElement('div');actions.id='libraryActions';
 const nextReading=document.createElement('button');nextReading.id='libraryNextReading';nextReading.textContent='Read next unexplored page';nextReading.setAttribute('aria-describedby','libraryStatus');
 const seen=()=>new Set([0,1,2].filter(i=>rewards.state().done.includes('library-page-'+i))),buttons=[];let page=0;const owned=()=>rewards.state().done.includes('library-read');
 function render(){nextReading.hidden=owned()||seen().size===3;story.replaceChildren();const h=document.createElement('h3');h.id='libraryReadingTitle';h.textContent=chapters[page][0];const p=document.createElement('p');p.textContent=chapters[page][1];story.append(h,p);buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===page));b.textContent=(owned()||seen().has(i)?'✓ ':'')+(i+1)+'. '+chapters[i][0];});claim.disabled=owned()||seen().size<3;claim.textContent=owned()?'Alexandria Bookmark collected':'Collect Alexandria Bookmark';const collected=rewards.state().claims.includes('library:task');status.textContent=owned()?(collected?'Your Alexandria Bookmark and 20-point task reward are collected. You can display the bookmark at home.':'Your bookmark is collected. Your 20-point task reward is ready at the library rewards station.'):seen().size===3?'All three readings explored. Collect your Alexandria Bookmark below to unlock the 20-point task reward.':seen().size+' / 3 readings explored';rewardLink.textContent=owned()&&!collected?'Find my 20-point library reward':'Find library rewards';if(!rewards.state().saved)status.textContent+=' · Progress is available for this visit; browser storage is unavailable.';}
 chapters.forEach((c,i)=>{const b=document.createElement('button');b.id='libraryChapter-'+i;b.textContent=(i+1)+'. '+c[0];b.onclick=()=>{if(!dialog.open||!canRead())return;page=i;rewards.recordLibraryPage(i);render();};tabs.append(b);buttons.push(b);});claim.onclick=()=>{if(dialog.open&&canRead()&&seen().size===3&&!owned()){rewards.completeLibrary();render();}};
 nextReading.onclick=()=>{if(!dialog.open||!canRead()||nextReading.disabled||nextReading.hidden||owned())return;const next=[0,1,2].find(i=>!seen().has(i));if(next===undefined)return;page=next;rewards.recordLibraryPage(page);render();buttons[page].focus();};
 function action(id,label,fn){const b=document.createElement('button');b.id=id;b.textContent=label;b.onclick=()=>{if(!dialog.open||b.disabled)return;fn();};actions.append(b);return b;}
 const terraceSeat=seats.find(s=>s.name==='Alexandria reading terrace bench');action('libraryTerrace','Walk to a reading terrace bench',()=>{rewards.guideToPoint({...terraceSeat.approach,name:terraceSeat.name});dialog.close();});const rewardLink=action('libraryRewards','Find library rewards',()=>{rewards.guideTo('library');dialog.close();});action('libraryClose','Return to the library',()=>{pause();dialog.close();});dialog.append(title,credit,tabs,nextReading,story,status,claim,actions);document.body.append(dialog);const css=document.createElement('link');css.rel='stylesheet';css.href='library.css';document.head.append(css);
 // Original KROWN Cinema program; the reading and reward models are deliberately not used here.
 const cinema=document.createElement('details');cinema.id='libraryCinema';
 const cineNode=(tag,id,text)=>{const el=document.createElement(tag);el.id=id;el.textContent=text;return el;};
 const summary=cineNode('summary','cinemaSummary','KROWN Cinema · storyboard');
 const film=cineNode('h3','cinemaTitle','A Drop in the Plaza');
 const pickerLabel=cineNode('label','cinemaPickerLabel','Choose a storyboard');pickerLabel.htmlFor='cinemaProgram';
 const picker=cineNode('select','cinemaProgram','');
 const label=cineNode('p','cinemaShot','');label.setAttribute('role','status');label.setAttribute('aria-atomic','true');
 const frameArt=cineNode('div','cinemaDrawing','');frameArt.setAttribute('aria-hidden','true');
 const desc=cineNode('p','cinemaDescription',''),caption=cineNode('p','cinemaCaption','');
 const prev=cineNode('button','cinemaPrev','Previous shot'),next=cineNode('button','cinemaNext','Next shot');prev.type=next.type='button';
 const controls=cineNode('div','cinemaControls','');controls.append(prev,next);
 const transcript=cineNode('details','cinemaTranscript','');
 const transcriptTitle=cineNode('summary','cinemaTranscriptTitle','Read all three shots here');
 const transcriptList=cineNode('ol','cinemaTranscriptList','');
 transcript.append(transcriptTitle,transcriptList);
 const plazaShots=[
 ['Wide','A wide oval basin surrounds the fountain’s stacked tiers.','From the plaza, the basin looks wide enough to hold the sky.','<ellipse cx="120" cy="90" rx="98" ry="17"/><ellipse cx="120" cy="88" rx="87" ry="11"/><path d="M114 86V68q-29-2-32-12h76q-3 10-32 12v18M116 55V40q-15-1-18-8h44q-3 7-18 8v15"/><path class="spray" d="M120 31Q94 1 71 72m49-41q26-30 49 41"/>'],
 ['Close','A curved stream breaks into small beads. A single drop hangs over the rim.','Up close, the arc breaks into beads. One hangs above the rim.','<path class="spray" d="M-8 114Q54-12 128 34"/><g fill="#b6eff1" stroke="none"><circle cx="143" cy="42" r="3"/><circle cx="156" cy="53" r="2.5"/><path d="M177 61q-12 17 0 19q12-2 0-19"/></g><path d="M122 109q64-20 132-17"/>'],
 ['Detail','Three concentric ripples widen around a point on the water.','The drop is gone. A circle widens where it fell.','<g class="spray"><ellipse cx="116" cy="66" rx="17" ry="6"/><ellipse cx="116" cy="66" rx="47" ry="16"/><ellipse cx="116" cy="66" rx="86" ry="30"/></g>']
 ];
 const riverShots=[["Wide","A low bridge spans the river. A small lantern boat waits beside the near bank.","At the bank, one little light is ready to follow the current.","<path d=\"M1 92h238M0 113h240M30 87v-16q90-71 180 0v16M26 70q94-75 188 0M62 53v13m116-13v13\"/><path d=\"M30 99h28l-6 5H36zM43 97v-7h5v7\"/><path class=\"spray\" d=\"M83 99h31m20 8h48m15-9h17\"/>"],["Close","A paper lantern sits inside the boat. Two short lines of water trail behind the hull.","The boat turns toward the bridge, carrying its small square of light.","<path d=\"M47 77h146l-25 22H74zM88 77V42h55v35m-62-35 35-19 35 19m-47 0v35m23-35v35\"/><circle class=\"spray\" cx=\"116\" cy=\"57\" r=\"8\"/><path class=\"spray\" d=\"M18 89h31m140 14h39M29 108h29\"/>"],["Detail","The lantern’s reflection breaks into three bright marks in the ripples.","The boat slips onward. The river keeps the light for a moment longer.","<path d=\"M15 35q45 12 97 0t108 0M2 63q60 12 120 0t110 0M21 93q52 12 101 0t99 0\"/><path class=\"spray\" d=\"M106 38h21m-29 25h41m-32 30h20\"/>"]];
 const programs=[
  {title:'A Drop in the Plaza',anchor:'drop-in-the-plaza',shots:plazaShots},
  {title:'A Light Across Riverbend',anchor:'light-across-riverbend',shots:riverShots}
 ];
 for(const [i,program] of programs.entries()){const option=document.createElement('option');option.value=String(i);option.textContent=program.title;picker.append(option);}
 let shot=0,programIndex=0;
 const canWatch=()=>cinema.open&&dialog.open&&canRead();
 function drawShot(i){shot=i;const {shots}=programs[programIndex];const [name,description,line,art]=shots[i];label.textContent='Shot '+(i+1)+' of '+shots.length+' · '+name;
  frameArt.innerHTML='<svg viewBox="0 0 240 120" focusable="false"><g fill="none" stroke="#f3d597" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+art+'</g></svg>';desc.textContent=description;caption.textContent=line;
  prev.disabled=i===0;next.disabled=i===shots.length-1;
 }
 function moveShot(step){if(!canWatch())return;const i=shot+step;if(i<0||i>=programs[programIndex].shots.length)return;drawShot(i);if(next.disabled)prev.focus();else if(prev.disabled)next.focus();}
 prev.onclick=()=>moveShot(-1);next.onclick=()=>moveShot(1);
 function drawTranscript(){
  if(!transcript.open||!canWatch()){transcriptList.replaceChildren();return;}
  const {title,shots}=programs[programIndex];
  transcriptList.setAttribute('aria-label',title+' · all shots');
  transcriptList.replaceChildren(...shots.map(([scale,description,line])=>{
   const item=document.createElement('li');
   const heading=document.createElement('strong');heading.textContent=scale;
   const text=document.createElement('p');text.textContent=description;
   const quote=document.createElement('p');quote.className='cinema-transcript-caption';quote.textContent=line;
   item.append(heading,text,quote);return item;
  }));
 }
 transcript.ontoggle=drawTranscript;
 function resetTranscript(){transcript.open=false;transcriptList.replaceChildren();}
 function selectProgram(i){
  programIndex=i;picker.value=String(i);
  const program=programs[i];film.textContent=program.title;
  paperStoryboard.href='reports/arts-sampler.html#'+program.anchor;
  drawShot(0);if(transcript.open)drawTranscript();
 }
 picker.onchange=()=>{
  const i=programs.findIndex((_,index)=>picker.value===String(index));
  if(!canWatch()||i<0){picker.value=String(programIndex);return;}
  if(i!==programIndex)selectProgram(i);
 };
 cinema.ontoggle=()=>{if(cinema.open&&canWatch()){selectProgram(0);}else if(!cinema.open){resetTranscript();if(dialog.open&&cinemaWasOpen)summary.focus();}cinemaWasOpen=cinema.open;};
 let cinemaWasOpen=false;
 const sampler=cineNode('a','cinemaArtsSampler','Try your own three-shot story (new tab)');
 sampler.href='reports/arts-sampler.html#storyboard';sampler.target='_blank';sampler.rel='noopener';
 const paperStoryboard=cineNode('a','cinemaPaperStoryboard','Read all three shots without 3D (new tab)');
 paperStoryboard.href='reports/arts-sampler.html#drop-in-the-plaza';paperStoryboard.target='_blank';paperStoryboard.rel='noopener';
 cinema.append(summary,pickerLabel,picker,film,label,frameArt,desc,caption,controls,transcript,cineNode('small','cinemaCredit','KROWN Cinema idea: @laloreto. Storyboard and drawings created for this park prototype.'),paperStoryboard,sampler);
 const seasons=cineNode('details','librarySeasons','');
 const seasonsTitle=cineNode('summary','librarySeasonsTitle','Four Seasons · illustrated exhibit');
 const seasonsCredit=cineNode('p','librarySeasonsCredit','Four Seasons idea: @Jauregui9821, page 15. These four views of an imagined park path are new illustrations for the prototype.');
 const seasonChoices=cineNode('div','seasonChoices','');seasonChoices.setAttribute('role','group');seasonChoices.setAttribute('aria-label','Choose a season');
 const seasonStyle=document.createElement('link');seasonStyle.rel='stylesheet';seasonStyle.href='season-art.css';document.head.append(seasonStyle);
 const seasonArt=cineNode('div','seasonArt','');seasonArt.className='season-art';seasonArt.setAttribute('aria-hidden','true');
 const seasonCaption=cineNode('p','seasonCaption','');seasonCaption.setAttribute('role','status');
 const views=[
  ['spring','Spring','Pale blossoms line the path above low green shoots.'],
  ['summer','Summer','A full green canopy casts broad shade along the path.'],
  ['autumn','Autumn','Amber leaves gather along the edges of the path.'],
  ['winter','Winter','Snow borders a clear path beneath bare branches.']
 ];
 const seasonButtons=views.map(([,name],i)=>{const b=cineNode('button','seasonChoice'+i,name);b.type='button';b.onclick=()=>{if(seasons.open&&dialog.open&&canRead()&&!b.disabled)showSeason(i);};seasonChoices.append(b);return b;});
 function showSeason(i){
  seasonArt.dataset.season=views[i][0];
  seasonCaption.textContent=views[i][1]+' · '+views[i][2];
  seasonButtons.forEach((b,index)=>b.setAttribute('aria-pressed',String(index===i)));
 }
 const seasonReading=cineNode('a','seasonReading','Compare all four seasons without 3D (new tab)');seasonReading.href='reports/four-seasons.html';seasonReading.target='_blank';seasonReading.rel='noopener';
 seasons.append(seasonsTitle,seasonsCredit,seasonChoices,seasonArt,seasonCaption,seasonReading);showSeason(0);
 const nearby=document.createElement('details');nearby.id='libraryNearby';const nearbyTitle=document.createElement('summary');nearbyTitle.textContent='Explore nearby';const nearbyList=document.createElement('div');nearby.append(nearbyTitle,nearbyList);const report=document.createElement('details');report.id='libraryReport';const reportTitle=document.createElement('summary');reportTitle.textContent='Krownlandia project reports';const reportInfo=document.createElement('p');reportInfo.textContent='November 5, 2026 · Version 247 · Five-page project summary. Includes built places, visitor features, community credits and work still to verify.';const reportLink=document.createElement('a');reportLink.id='libraryReportLink';reportLink.href='reports/krownlandia-built-so-far.pdf';reportLink.target='_blank';reportLink.rel='noopener';reportLink.textContent='Open project summary (PDF, new tab)';report.append(reportTitle,reportInfo,reportLink);for(const [id,path,label] of [['libraryOpenSource','open-source-resources.html','Krownlandia: Open source resources'],['libraryRoadmap','yet-to-build.html','Krownlandia: Yet to build'],['libraryReadingShelf','reading-shelf.html','Reading Shelf · activities without 3D'],['libraryTextReadings','alexandria-readings.html','Read the three community chapters without 3D']]){const link=document.createElement('a');link.id=id;link.href='reports/'+path;link.target='_blank';link.rel='noopener';link.textContent=label+' (new tab)';report.append(link);}dialog.replaceChildren(title,credit,tabs,nextReading,story,status,claim,cinema,seasons,report,nearby,actions);
 function refreshNearby(){cinemaWasOpen=false;cinema.open=false;resetTranscript();seasons.open=false;showSeason(0);report.open=false;nearby.open=false;nearbyList.replaceChildren();for(const point of getNearbyPlaces()){const button=document.createElement('button');button.id='libraryWalk-'+point.id;button.textContent='Walk to '+point.name;button.onclick=()=>{if(!canRead()||!dialog.open)return;pause();rewards.guideToPoint({x:point.x,z:point.z,name:point.name});dialog.close();};nearbyList.append(button);}nearby.hidden=nearbyList.children.length===0;}
 return {seats,deskPoint,terracePoint,progress:()=>({count:owned()?3:seen().size}),collection:()=>owned()?[{id:'alexandria-bookmark',name:'Alexandria Bookmark',color:'#d4ad54'}]:[],open(){if(!canRead()||dialog.open)return false;pause();const unread=[0,1,2].find(i=>!seen().has(i));if(!owned()&&unread!==undefined)page=unread;rewards.recordLibraryPage(page);render();refreshNearby();dialog.showModal();return true;},get near(){return near()},get isOpen(){return dialog.open}};
}
