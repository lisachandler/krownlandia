import * as T from './vendor/three.module.js';
// Add only owner-confirmed events. Keep the production calendar empty until then.
const CONFIRMED_EVENTS=[];
export function installEventCalendar({pause,rewards,events=CONFIRMED_EVENTS,clock=()=>Date.now()}){
 const venues={square:{x:-7.5,z:50,name:'Town Square stage'},library:{x:30,z:40,name:'Library of Alexandria reading desk'},clubhouse:{x:-30,z:147,name:'Krownlandia Clubhouse Place Managers board'}};
 const anytime=[{id:'circus',name:'Crown Circus',point:{x:39,z:-51,name:'Crown Circus entrance'},description:'Enter the tent and choose Watch the circus show.'},{id:'safari',name:'Krownlandia Safari',point:{x:47,z:-26,name:'Safari boarding area'},description:'Approach the jeep and choose Board the safari.'},{id:'journey',name:'The Great Journey',point:{x:-30,z:-34,name:'The Great Journey boarding area'},description:'At the boarding area, choose Board The Great Journey.'},{id:'library',name:'Library of Alexandria',point:{x:30,z:40,name:'Library of Alexandria reading desk'},description:'Explore the three readings at the desk at your own pace. Original place idea: @Jauregui9821.'},{id:'produce',name:'Community Produce Garden',point:{x:-37,z:53,name:'Community Produce Garden watering bench'},description:'Visit the vegetable beds and use the watering bench if you have not tended them yet. Original place idea: @lisachandler.'}];
 const explicitTime=value=>typeof value==='string'&&/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value)&&Number.isFinite(Date.parse(value));
 const valid=events.filter(e=>e&&typeof e.id==='string'&&/^[a-z0-9-]+$/.test(e.id)&&typeof e.title==='string'&&e.title.trim()&&typeof e.description==='string'&&Object.hasOwn(venues,e.venue)&&['confirmed','canceled','postponed'].includes(e.status)&&explicitTime(e.start)&&explicitTime(e.end)&&Date.parse(e.end)>Date.parse(e.start));
 const dates=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
 const dialog=document.createElement('dialog');dialog.id='eventCalendar';dialog.setAttribute('aria-labelledby','eventCalendarTitle');
 const title=document.createElement('h2');title.id='eventCalendarTitle';title.textContent='What’s happening';
 const intro=document.createElement('p');intro.textContent='Event times are shown in Pacific Time. Status follows the published schedule, not a live attendance feed. Other visitors are not yet visible in this prototype.';
 const list=document.createElement('div');list.id='eventCalendarList';const updated=document.createElement('p');updated.id='eventCalendarUpdated';
 const activities=document.createElement('details');activities.id='eventCalendarAnytime';const summary=document.createElement('summary');summary.textContent='Available anytime · rides and discovery';activities.append(summary);
 const boundaries=[...new Set(valid.flatMap(e=>e.status==='confirmed'?[Date.parse(e.start),Date.parse(e.end)]:[Date.parse(e.end)]))].sort((a,b)=>a-b);
 const boundaryAfter=now=>boundaries.find(time=>time>now)??Infinity;
 let revision=0,lastMinute=null,lastStatus='',directions=[],lastCheck,nextBoundary;
 const statusKey=now=>JSON.stringify(valid.filter(e=>Date.parse(e.end)>now).map(e=>[e.id,e.status,e.status==='confirmed'&&Date.parse(e.start)<=now]));
 function direction(label,id,point,enabled=()=>true){const b=document.createElement('button');b.id=id;b.textContent=label;const version=revision;directions.push({id,button:b});b.onclick=()=>{if(!dialog.open||b.disabled||version!==revision||!enabled())return;pause();rewards.guideToPoint({...point});dialog.close();};return b;}
 function render(now=clock()){const focused=directions.find(d=>d.button===document.activeElement)?.id;directions=[];revision++;lastCheck=now;nextBoundary=boundaryAfter(now);lastMinute=Math.floor(now/60000);lastStatus=statusKey(now);list.replaceChildren();updated.textContent='As of: '+dates.format(now);const upcoming=valid.filter(e=>Date.parse(e.end)>now).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start)||a.id.localeCompare(b.id));
  if(!upcoming.length){const empty=document.createElement('p');empty.id='eventCalendarEmpty';empty.textContent='No confirmed upcoming events are scheduled yet. Check back for announcements, or explore the anytime activities below.';list.append(empty);}
  for(const e of upcoming){const card=document.createElement('article'),heading=document.createElement('h3'),status=document.createElement('p'),time=document.createElement('p'),description=document.createElement('p');heading.textContent=e.title;status.id='eventStatus-'+e.id;status.textContent=e.status==='canceled'?'Canceled':e.status==='postponed'?'Postponed · new time not announced':Date.parse(e.start)<=now?'Scheduled now':'Upcoming';time.textContent=(e.status==='confirmed'?'':'Previously scheduled: ')+dates.format(Date.parse(e.start))+' – '+dates.format(Date.parse(e.end));description.textContent=e.description;const location=document.createElement('p');location.textContent='Location: '+venues[e.venue].name;card.append(heading,status,time,location,description);if(e.status==='confirmed')card.append(direction('Walk to '+venues[e.venue].name,'eventGo-'+e.id,venues[e.venue],()=>Date.parse(e.end)>clock()));list.append(card);}
  activities.replaceChildren(summary);for(const a of anytime){const p=document.createElement('p');p.textContent=a.description;activities.append(direction('Walk to '+a.name,'eventAnytime-'+a.id,a.point),p);}
  if(focused)(directions.find(d=>d.id===focused)?.button||refresh).focus();
 }
 const refresh=document.createElement('button');refresh.id='eventCalendarRefresh';refresh.textContent='Refresh event status';refresh.onclick=()=>{if(dialog.open&&!refresh.disabled)render();};
 const close=document.createElement('button');close.id='eventCalendarClose';close.textContent='Back to the world';close.onclick=()=>{if(dialog.open&&!close.disabled){pause();dialog.close();}};
 dialog.append(title,intro,updated,list,activities,refresh,close);document.body.append(dialog);const css=document.createElement('link');css.rel='stylesheet';css.href='events.css';document.head.append(css);
 function open(){pause();if(!dialog.open)activities.open=false;render();if(!dialog.open)dialog.showModal();}
 const nav=document.createElement('button');nav.id='eventsButton';nav.textContent='What’s happening';nav.onclick=()=>{if(!nav.disabled)open();};document.querySelector('nav').append(nav);
 return {open,update(){
  if(!dialog.open)return;
  const now=clock(),minute=Math.floor(now/60000),crossed=now>=nextBoundary||now<lastCheck;
  lastCheck=now;
  if(crossed){
   if(statusKey(now)!==lastStatus){render(now);return;}
   nextBoundary=boundaryAfter(now);
  }
  if(minute!==lastMinute){lastMinute=minute;updated.textContent='As of: '+dates.format(now);}
 },get isOpen(){return !!dialog.open}};

}
export function installTownSquare({scene,camera,colliders,pause,rewards,getCurrentSeat=()=>null}){
 const calendar=installEventCalendar({pause,rewards});
 const portals=installCommunityPortals({scene,camera,colliders,pause,rewards});
 const root=new T.Group();root.name='Krownlandia Town Square';scene.add(root);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.72}),stone=mat('#e7d9b9'),navy=mat('#254668'),gold=mat('#dcb55d'),wood=mat('#80583e'),leaf=mat('#46744b'),pink=mat('#d587a1');
 const add=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;};
 const box=(x,y,z,w,h,d,m,solid=false)=>{const o=add(new T.BoxGeometry(w,h,d),m,x,y,z);if(solid)colliders.push({x,z,w:w/2+.3,d:d/2+.3});return o;};
 const transform=new T.Matrix4();
 function repeatSquare(name,geometry,material,positions){
  const batch=new T.InstancedMesh(geometry,material,positions.length);
  batch.name=name;batch.castShadow=batch.receiveShadow=true;
  positions.forEach(([x,y,z],i)=>batch.setMatrixAt(i,transform.makeTranslation(x,y,z)));
  batch.computeBoundingSphere();root.add(batch);
 }
 box(0,.09,50,23,.16,20,stone);
 repeatSquare('Town Square long paving borders',new T.BoxGeometry(.2,.1,20),gold,[-11,11].map(x=>[x,.19,50]));
 repeatSquare('Town Square end paving borders',new T.BoxGeometry(22,.1,.2),gold,[40,60].map(z=>[0,.19,z]));
 // A broad central aisle preserves the existing walking and tram route.
 repeatSquare('Town Square aisle strips',new T.BoxGeometry(.15,.08,20),navy,[-2.5,2.5].map(x=>[x,.19,50]));
 box(-8,.18,50,6,.25,5,wood);box(-11,1.9,50,.18,3.5,5,navy,true);box(-8,3.7,50,6.3,.18,5.4,navy);
 const stagePosts=[47.5,52.5].flatMap(z=>[[-5.2,1.9,z],[-10.8,1.9,z]]);
 for(const [x,,z] of stagePosts)colliders.push({x,z,w:.14/2+.3,d:.14/2+.3});
 repeatSquare('Town Square stage posts',new T.BoxGeometry(.14,3.7,.14),gold,stagePosts);
 function sign(lines,x,y,z,w,h,rotation=0){const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=384;const c=canvas.getContext('2d');c.fillStyle='#254668';c.fillRect(0,0,1024,384);c.fillStyle='#fff0c7';c.textAlign='center';lines.forEach((line,i)=>{c.font=(i===0?'bold 48px':'32px')+' Georgia';c.fillText(line,512,95+i*100);});const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const o=add(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide}),x,y,z);o.rotation.y=rotation;return o;}
 sign(['KROWNLANDIA TOWN SQUARE','A place to gather and imagine','Community idea: @lisachandler'],-10.87,2.5,50,4.7,1.75,Math.PI/2);
 box(-9.7,.7,50,.5,1.2,.8,wood,true);box(-9.6,1.4,50,.65,.13,1,stone); // Stage lectern.
 const glow=new T.MeshStandardMaterial({color:'#ffe1a0',emissive:'#ffc575',emissiveIntensity:.15});repeatSquare('Town Square stage globes',new T.SphereGeometry(.12,10,7),glow,Array.from({length:5},(_,i)=>[-5.05,3.5,48+i]));const light=new T.PointLight('#ffe0a0',0,13,1.5);light.position.set(-7,3.3,50);root.add(light);let lit=false;
 const seats=[],sideSeats=[],sideBacks=[];
 function bench(name,x,z,side){
  if(side){
   sideSeats.push([x,.62,z]);sideBacks.push([x+.4,1.08,z]);colliders.push({x,z,w:.9/2+.3,d:3/2+.3});
  }else{box(x,.62,z,3,.2,.9,wood,true);box(x,1.08,z+.4,3,.8,.12,navy);}
  seats.push({name,x,z,y:1.45,yaw:side?Math.PI/2:0,approach:{x:x+(side?-1.25:0),z:z+(side?0:-1.25)},kind:'square'});
 }
 bench('Town Square stage bench',-3.8,46.5,true);bench('Town Square stage bench',-3.8,54,true);bench('Town Square garden bench',8,52,true);bench('Town Square arrival bench',5,59,false);
 repeatSquare('Town Square side bench seats',new T.BoxGeometry(.9,.2,3),wood,sideSeats);
 repeatSquare('Town Square side bench backs',new T.BoxGeometry(.12,.8,3),navy,sideBacks);
 // Fasten the marker inside the garden bench backrest footprint.
 const hydrationSign=sign(['HYDRATION STATION','A place to pause','Community idea: @cocovinny'],8.333,1.08,52,2.3,.68,-Math.PI/2);
 hydrationSign.name='Hydration Station sign';hydrationSign.castShadow=false;

 const planters=[[-10,42],[10,42],[-10,59],[10,59]];
 for(const [x,z] of planters)colliders.push({x,z,w:1.1/2+.3,d:1.1/2+.3});
 repeatSquare('Town Square planter boxes',new T.BoxGeometry(1.1,.65,1.1),navy,planters.map(([x,z])=>[x,.35,z]));
 repeatSquare('Town Square planter trunks',new T.CylinderGeometry(.1,.14,2.5,10),wood,planters.map(([x,z])=>[x,1.6,z]));
 repeatSquare('Town Square planter canopies',new T.SphereGeometry(.85,12,8),leaf,planters.map(([x,z])=>[x,3,z]));
 repeatSquare('Town Square planter flowers',new T.SphereGeometry(.13,7,5),pink,
  planters.flatMap(([x,z])=>Array.from({length:5},(_,i)=>[x+Math.sin(i)*.38,.85,z+Math.cos(i)*.38])));
 box(8,1.5,45,.13,2.8,.13,gold,true);box(8,2.1,45,3.4,1.8,.16,navy,true);sign(['COMMUNITY BOARD','Welcome · Discover · Gather','Read the Town Square story'],8,2.1,45.12,3.2,1.4);
 const boardPoint={x:8,z:47,name:'Town Square community board'},stagePoint={x:-7.5,z:50,name:'Town Square stage'};
 const dogPark=installDogParkGarden({scene,camera,colliders,pause,getCurrentSeat,guideToStudio:()=>rewards.guideToPoint(podcast.point),guideToPoint:rewards.guideToPoint});
 const podcast=installOgWalks({scene,camera,colliders,pause,guideToSquare:()=>rewards.guideToPoint(boardPoint),guideToDogPark:()=>rewards.guideToPoint(dogPark.point)});
 const near=()=>Math.hypot(camera.position.x-boardPoint.x,camera.position.z-boardPoint.z)<1.8;
 const canRead=()=>near()||seats.includes(getCurrentSeat());
 const dialog=document.createElement('dialog');dialog.id='townSquareMenu';dialog.setAttribute('aria-labelledby','townSquareTitle');const title=document.createElement('h2');title.id='townSquareTitle';title.textContent='Krownlandia Town Square';const intro=document.createElement('p');intro.textContent='A gathering place from the original community places list, contributed by @lisachandler. Rest by the stage, explore nearby places, and imagine what you would bring to a community gathering.';const story=document.createElement('p');story.id='townSquareStory';story.hidden=true;story.textContent='Krownlandia began in the KROWN DAC and Token community in January 2020. Members imagined an ideal town together, contributing places, homes and activities. Town Square was a place for meeting townspeople and celebrating together. This square carries that community idea into the current 3D prototype.';
 const status=document.createElement('p');status.id='townSquareStatus';status.setAttribute('role','status');const actions=document.createElement('div');actions.id='townSquareActions';
 let actionTarget=actions;
 const button=(id,text,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=text;b.onclick=fn;actionTarget.append(b);return b;};
 const welcome=button('squareWelcome','Read our community welcome',()=>{if(welcome.disabled||!canRead()||!dialog.open)return;setStoryVisible(story.hidden);if(!story.hidden){rewards.completeSquareWelcome();updateStatus();}});welcome.setAttribute('aria-controls','townSquareStory');
 function setStoryVisible(visible){story.hidden=!visible;welcome.textContent=visible?'Hide community welcome':'Read our community welcome';welcome.setAttribute('aria-expanded',String(visible));}setStoryVisible(false);
 button('squareEvents','What’s happening · event calendar',()=>{if(!canRead()||!dialog.open)return;dialog.close();calendar.open();});
 const lights=button('squareLights','Light the stage',()=>{if(!canRead()||!dialog.open)return;lit=!lit;light.intensity=lit?28:0;glow.emissiveIntensity=lit?2:.15;lights.textContent=lit?'Turn stage lights off':'Light the stage';lights.setAttribute('aria-pressed',String(lit));});lights.setAttribute('aria-pressed','false');
 const directions=document.createElement('details');directions.id='squareDirections';const directionsTitle=document.createElement('summary');directionsTitle.textContent='Walking directions & rewards';const directionActions=document.createElement('div');directionActions.id='squareDirectionActions';directions.append(directionsTitle,directionActions);actionTarget=directionActions;
 const guide=p=>{if(!canRead()||!dialog.open)return;pause();rewards.guideToPoint(p);dialog.close();};button('squareStage','Walk to the stage',()=>guide(stagePoint));button('squareOffice','Visit Community Office Garden',()=>guide({x:14.7,z:-13.7,name:'Community Office Garden project board'}));button('squareHistory','Visit the history garden',()=>guide({x:-26,z:30,name:'Making of Krownlandia exhibit'}));button('squareTram','Walk to the village tram',()=>guide({x:2.2,z:36,name:'Park entrance tram stop'}));button('squareRewards','Find Town Square rewards',()=>{if(!canRead()||!dialog.open)return;pause();rewards.guideTo('square');dialog.close();});
 button('squareOgWalks','Walk to OG Walks studio',()=>{if(directions.open)guide(podcast.point);});
 const stageBench=seats[0];const rest=button('squareRest','Walk to a stage-view bench',()=>{if(rest.disabled)return;guide({...stageBench.approach,name:stageBench.name});});
 for(const p of portals.places)button('square-'+p.id,'Walk to '+p.name,()=>guide(p));
 const bulletin=document.createElement('details');bulletin.id='squareBulletin';
 const bulletinTitle=document.createElement('summary');bulletinTitle.textContent='Community Bulletin';
 const bulletinLink=document.createElement('a');bulletinLink.id='squareBulletinLink';
 bulletinLink.href='reports/community-bulletin.html';bulletinLink.target='_blank';bulletinLink.rel='noopener';
 bulletinLink.textContent='Read park updates (opens in a new tab)';
 bulletin.append(bulletinTitle,bulletinLink);
 const rhythm=document.createElement('details');rhythm.id='squareRhythm';
 const rhythmNode=(tag,id,text)=>{const el=document.createElement(tag);el.id=id;el.textContent=text;return el;};
 const rhythmSummary=rhythmNode('summary','squareRhythmSummary','Practice a four-beat rhythm');
 const rhythmIntro=rhythmNode('p','squareRhythmIntro','Tap or say each note at your own pace. Count a rest as one silent beat.');
 const patterns=[['Opening pattern',['Low note','High note','Rest','High note']],['Reply pattern',['High note','Rest','Low note','Low note']]];
 const patternChoices=rhythmNode('div','squareRhythmChoices','');patternChoices.setAttribute('role','group');patternChoices.setAttribute('aria-label','Choose a rhythm');
 const rhythmList=rhythmNode('ol','squareRhythmBeats','');
 const rhythmStatus=rhythmNode('p','squareRhythmStatus','');rhythmStatus.setAttribute('role','status');rhythmStatus.setAttribute('aria-atomic','true');
 let pattern=0,beat=0;const rhythmItems=[],patternButtons=[];
 const canPractice=()=>dialog.open&&rhythm.open&&canRead();
 const showBeat=()=>{
  const note=patterns[pattern][1][beat];
  rhythmItems.forEach((item,i)=>item.setAttribute('aria-current',i===beat?'step':'false'));
  const message='Beat '+(beat+1)+' of 4: '+(note==='Rest'?'Rest. Count one silent beat.':note+'.');
  if(rhythmStatus.textContent!==message)rhythmStatus.textContent=message;
 };
 const showPattern=()=>{
  patternButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pattern)));
  rhythmItems.forEach((item,i)=>{item.textContent=patterns[pattern][1][i];});
  showBeat();
 };
 for(let i=0;i<4;i++){const item=rhythmNode('li','squareRhythmBeat-'+i,'');rhythmItems.push(item);rhythmList.append(item);}
 patterns.forEach(([name],i)=>{
  const b=rhythmNode('button','squareRhythmPattern-'+i,name);b.type='button';
  b.onclick=()=>{if(!canPractice())return;pattern=i;beat=0;showPattern();};
  patternButtons.push(b);patternChoices.append(b);
 });
 const nextBeat=rhythmNode('button','squareRhythmNext','Next beat');nextBeat.type='button';
 nextBeat.onclick=()=>{if(!canPractice())return;beat=(beat+1)%4;showBeat();};
 const rhythmLink=rhythmNode('a','squareRhythmLink','Open the Rhythm Sampler for optional audio (new tab)');
 rhythmLink.href='/reports/rhythm-sampler.html';rhythmLink.target='_blank';rhythmLink.rel='noopener';
 const rhythmSource=rhythmNode('p','squareRhythmCredit','Inspired by Krown Concert Hall, credited to @dracrow (historical inventory, page 11). These patterns were made for the prototype.');
 rhythm.append(rhythmSummary,rhythmIntro,patternChoices,rhythmList,rhythmStatus,nextBeat,rhythmSource,rhythmLink);
 const reading=rhythmNode('details','squareBenchReading','');
 const readingTitle=rhythmNode('summary','squareBenchReadingTitle','A bench for the story');
 const readingBody=rhythmNode('div','squareBenchReadingBody','');
 const benchStory=["On the way to Town Square, Mina kept one hand over the paper boat in her pocket. It had a blue sail and a crease down the middle where she had changed her mind about which end was the front.", "The square was full of voices. At the stage, someone was telling a story about the river. Mina could hear the beginning whenever the wind turned toward her. She missed the middle every time.", "At the bench, a neighbor was drawing. Mina sat beside them and unfolded the boat. “What did I miss?” she asked.", "The neighbor turned the page around. There were three pictures: a bridge, a boat, and a shore. “I missed some words too,” they said. “I drew what I heard. I’m still waiting to find out which way the boat went.”", "Mina placed her paper boat between the bridge and the shore. “Perhaps it stopped to pick somebody up.”", "When the storyteller finished, she came over to see the drawings. She left space on the page beside the shore. “That’s a good place to start tomorrow’s story,” she said."];
 benchStory.forEach((line,i)=>readingBody.append(rhythmNode('p','squareBenchParagraph-'+i,line)));
 const retell=rhythmNode('details','squareBenchRetell','');
 retell.append(rhythmNode('summary','squareBenchRetellTitle','Try telling the story another way'),
  rhythmNode('p','squareBenchRetellText',"Retell it with three sounds, three short lines, or three pictures. Keep the same beginning and change what the neighbors find at the end. If you’re reading together, take turns choosing one detail to keep."));
 const readingCredit=rhythmNode('p','squareBenchReadingCredit','The fictional scene is a prototype reading inspired by Krownlandia Book Store, credited to @ThomasMDelonge (historical inventory, page 15). It does not count toward the community welcome reward.');
 const readingLink=rhythmNode('a','squareBenchReadingLink','Open the printable story (new tab)');
 readingLink.href='/reports/bench-for-the-story.html';readingLink.target='_blank';readingLink.rel='noopener';
 reading.append(readingTitle,readingBody,retell,readingCredit,readingLink);
 const architects=rhythmNode('details','squareArchitectsDay','');
 const architectsLink=rhythmNode('a','squareArchitectsDayLink','Open the Architects Day design exercise (new tab)');
 architectsLink.href='/reports/architects-day.html';architectsLink.target='_blank';architectsLink.rel='noopener';
 architectsLink.onclick=e=>{if(!dialog.open||!architects.open||!canRead())e.preventDefault();};
 architects.append(rhythmNode('summary','squareArchitectsDayTitle','Architects Day design exercise'),
  rhythmNode('p','squareArchitectsDayIntro','Imagine a visible cue for the trumpets and a quieter place to watch the parade. Try it on paper or aloud anytime; this is a design exercise.'),architectsLink);
 const close=document.createElement('button');close.id='townSquareClose';close.textContent='Return to the square';close.onclick=()=>{pause();dialog.close();};dialog.append(title,intro,story,status,actions,directions,bulletin,rhythm,reading,architects,close);document.body.append(dialog);const css=document.createElement('link');css.rel='stylesheet';css.href='town-square.css';document.head.append(css);
 function updateStatus(){const s=rewards.state();status.textContent=s.claims.includes('square:task')?'Welcome reward collected. Enjoy the square.':s.done.includes('square-welcome')?'Welcome explored · 20 task points are ready at the Town Square rewards station.':'Read the community welcome to unlock 20 task points.';if(!s.saved)status.textContent+=' Progress is available for this visit; browser storage is unavailable.';}
 function open(){if(dogPark.near)return dogPark.open();if(podcast.near)return podcast.open();if(portals.near)return portals.open();if(!canRead()||dialog.open)return false;pause();directions.open=false;bulletin.open=false;rhythm.open=false;reading.open=false;architects.open=false;retell.open=false;pattern=beat=0;showPattern();setStoryVisible(false);updateStatus();dialog.showModal();return true;}
 return {open,seats,boardPoint,stagePoint,podcast,dogPark,portalPlaces:portals.places,update:calendar.update,get interactLabel(){return dogPark.near?'Read Dog Park garden board':podcast.near?'Visit OG Walks studio':portals.near?.name||'Town Square community board'},get near(){return near()||!!portals.near||podcast.near||dogPark.near},get isOpen(){return dialog.open||calendar.isOpen||portals.isOpen||podcast.isOpen||dogPark.isOpen},get lightsOn(){return lit}};
}

// New places requested by Lisa; managerial credit is not an original-document attribution.
export function installCommunityPortals({scene,camera,colliders,pause,rewards}){
 const places=[
  {id:'living-sim',name:'Living Sim Portal',x:-20,z:46,kind:'Community portal',keywords:'maxigram living simulation external',detail:'Place manager: @maxigram · Opens an external site',url:'https://xeroemoji.grok.me/',action:'Visit Living Sim',description:'A doorway to the Living Sim. Choose the link below to visit its separate website in a new tab.',color:'#77cfc0'},
  {id:'emoji-house',name:'Emoji House',x:-20,z:56,kind:'Community pavilion',keywords:'maxigram emoji sticker signal art pack',detail:'Place manager: @maxigram · Preferred sticker collection',url:null,action:'View the Signal sticker pack',description:'Home of Krownlandia’s preferred emoji and sticker collection. View or add the pack through Signal. Individual artwork is not yet displayed in Krownlandia.',color:'#e7b4d9'}
 ];
 const root=new T.Group();root.name='Community portals · @maxigram';scene.add(root);
 for(const p of places){
  const stone=new T.MeshStandardMaterial({color:'#233e50',roughness:.8}),accent=new T.MeshStandardMaterial({color:p.color,roughness:.6,emissive:p.color,emissiveIntensity:.18});
  const box=(x,y,z,w,h,d,m,solid=false)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);if(solid)colliders.push({x,z,w:w/2+.3,d:d/2+.3});};
  box(p.x,.1,p.z-1,6,.18,5,stone);
  for(const dx of [-2.3,2.3])box(p.x+dx,1.8,p.z-1,.35,3.6,.45,accent,true);
  box(p.x,3.6,p.z-1,5, .4,.65,accent);box(p.x,4,p.z-1,5.8,.15,3,stone);
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const c=canvas.getContext('2d');c.fillStyle='#233e50';c.fillRect(0,0,1024,256);c.fillStyle='#fff4dc';c.textAlign='center';c.font='bold 64px Georgia';c.fillText(p.name,512,95);c.font='36px sans-serif';c.fillText('Place manager: @maxigram',512,175);const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(4.4,1.1),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide}));sign.position.set(p.x,2.65,p.z-1);root.add(sign);
 }
 const near=()=>places.find(p=>Math.hypot(camera.position.x-p.x,camera.position.z-p.z)<1.8);
 const dialog=document.createElement('dialog');dialog.id='communityPortal';dialog.setAttribute('aria-labelledby','communityPortalTitle');
 const title=document.createElement('h2');title.id='communityPortalTitle';const manager=document.createElement('p');manager.textContent='Place manager: @maxigram';const description=document.createElement('p');const link=document.createElement('a');link.id='communityPortalLink';link.hidden=true;link.target='_blank';link.rel='noopener noreferrer';const notice=document.createElement('p');notice.id='communityPortalNotice';
 const nearby=document.createElement('details');nearby.id='communityPortalNearby';const nearbyTitle=document.createElement('summary');nearbyTitle.textContent='Explore nearby';const nearbyList=document.createElement('div');nearby.append(nearbyTitle,nearbyList);
 let selected=null,revision=0;
 function refreshNearby(p){const version=++revision;nearby.open=false;nearbyList.replaceChildren();const targets=[...places.filter(other=>other!==p),{id:'square',name:'Town Square community board',x:8,z:47}];for(const point of targets){const button=document.createElement('button');button.id='communityPortalWalk-'+point.id;button.textContent='Walk to '+point.name;button.onclick=()=>{if(button.disabled||version!==revision||!dialog.open||near()!==p||selected!==p)return;pause();rewards.guideToPoint({x:point.x,z:point.z,name:point.name});dialog.close();};nearbyList.append(button);}}

 link.onclick=e=>{if(!dialog.open||near()!==selected||!selected?.url)e.preventDefault();};
 const close=document.createElement('button');close.id='communityPortalClose';close.textContent='Back to Krownlandia';close.onclick=()=>{pause();dialog.close();};dialog.append(title,manager,description,link,notice,nearby,close);document.body.append(dialog);
 return {places,get near(){return near()},get isOpen(){return dialog.open},open(){const p=near();if(!p||dialog.open)return false;selected=p;refreshNearby(p);title.textContent=p.name;description.textContent=p.description;link.hidden=!p.url;
  if(p.url){link.textContent=p.action+' ↗';link.href=p.url;notice.textContent='Opens '+(p.id==='emoji-house'?'Signal':'Living Sim')+' in a new tab. Progress and accounts are separate.';}
  else{link.textContent='';link.removeAttribute('href');notice.textContent='This copy of the park does not include an external destination for '+p.name+'.';}
  pause();dialog.showModal();return true;}};
}

// Owner-requested prototype set. The window is a viewing point, not a broadcast.
export function installOgWalks({scene,camera,colliders,pause,guideToSquare,guideToDogPark=()=>{}}){
 const root=new T.Group();root.name='OG Walks Podcast Studio';root.position.set(16,0,31);scene.add(root);
 const point={x:16,z:35.8,name:'OG Walks Podcast Studio viewing window'};
 const bounds={x:16,z:31,w:3.65,d:2.65};colliders.push(bounds);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.82});
 const wood=mat('#65422f'),gold=mat('#c59a58'),navy=mat('#25374c'),red=mat('#782a3c'),linen=mat('#d6bf9e'),cream=mat('#f1d9b8'),gray=mat('#3e4148'),dark=mat('#202228');
 const boxGeo=new T.BoxGeometry(),roundGeo=new T.SphereGeometry(1,12,8);
 const part=(geo,m,x,y,z,w,h,d,name)=>{
  const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);if(name)mesh.name=name;root.add(mesh);return mesh;
 };
 const box=(m,x,y,z,w,h,d,name)=>part(boxGeo,m,x,y,z,w,h,d,name);
 const round=(m,x,y,z,w,h,d,name)=>part(roundGeo,m,x,y,z,w,h,d,name);
 box(wood,0,.08,0,6.8,.16,4.7);box(navy,0,1.75,-2.28,6.8,3.5,.14);box(navy,0,3.48,0,7.1,.22,4.9);
 for(const side of [-1,1]){
  box(navy,side*3.34,1.75,0,.13,3.5,4.6);box(gold,side*3.33,1.76,2.26,.18,3.5,.19);
  box(wood,side*2.4,1.7,-2.16,.6,2.5,.11);
 }
 box(wood,0,.2,2.3,6.65,.37,.23);box(gold,0,2.83,2.3,6.7,.11,.25);
 const pane=new T.MeshBasicMaterial({color:'#cce7f0',transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide});
 const window=part(new T.PlaneGeometry(),pane,0,1.62,2.31,6.53,2.38,1,'OG Walks clear front viewing window');window.renderOrder=4;
 box(linen,0,.07,3.85,6.7,.13,2.9,'OG Walks viewing promenade');
 const sign=document.createElement('canvas');sign.width=768;sign.height=112;
 const ctx=sign.getContext('2d');ctx.fillStyle='#572538';ctx.fillRect(0,0,768,112);ctx.fillStyle='#ffdc93';ctx.textAlign='center';ctx.font='bold 62px Georgia';ctx.fillText('OG WALKS',384,77);
 const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace;
 part(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:tex}),0,3.13,2.44,3.9,.57,1,'OG Walks marquee');
 const studioLight=new T.MeshBasicMaterial({color:'#ffe0aa'});
 box(studioLight,-1.9,3.33,.8,1.2,.06,.27);box(studioLight,2.08,3.33,.8,1.2,.06,.27);
 // Host and desk face the viewing window; the rest area sits off to the right.
 box(red,-1.65,.42,-.91,1.84,.65,.82,'OG host bench');box(red,-1.65,.91,-1.32,1.84,.64,.17);
 round(gray,-1.65,.96,-.66,.47,.62,.37,'OG · dark gray pit bull');
 round(gray,-1.65,1.59,-.39,.39,.35,.30);
 round(gray,-1.65,1.47,-.07,.27,.20,.22);
 round(dark,-1.65,1.53,.11,.12,.074,.068);
 for(const side of [-1,1]){
  round(gray,-1.65+side*.32,1.79,-.41,.13,.16,.09).rotation.z=-side*.36;
  round(dark,-1.65+side*.16,1.64,-.125,.044,.047,.034);
  round(gray,-1.65+side*.28,.72,-.16,.13,.22,.29);
 }
 box(wood,-1.62,.51,.82,2.58,.86,.68,'OG recording desk');box(wood,-1.62,.98,.82,2.78,.14,.81);
 box(dark,-2.41,1.09,.78,.46,.085,.31,'Podcast sound mixer');
 box(dark,-.59,1.26,.88,.08,.47,.08);box(dark,-.86,1.5,.59,.062,.063,.76).rotation.y=.63;
 round(dark,-1.09,1.5,.30,.16,.07,.08,'Podcast boom microphone');
 box(dark,-2.74,1.21,.86,.055,.35,.06);box(dark,-2.74,1.41,.87,.25,.13,.18,'Studio camera');
 for(const [x,z,yaw] of [[1.28,-1.16,0],[2.63,.52,-Math.PI/2]]){
  const sofa=new T.Group();sofa.position.set(x,0,z);sofa.rotation.y=yaw;sofa.name='OG rest couch';root.add(sofa);
  const cushion=(m,cx,cy,cz,w,h,d)=>{const item=new T.Mesh(boxGeo,m);item.position.set(cx,cy,cz);item.scale.set(w,h,d);sofa.add(item);return item;};
  cushion(linen,0,.29,0,1.56,.48,.78);cushion(linen,0,.66,-.33,1.56,.55,.18);
  cushion(red,-.42,.62,-.21,.35,.36,.18).rotation.z=.19;
  cushion(cream,.32,.62,-.21,.38,.34,.19).rotation.z=-.17;
 }
 const info=document.createElement('dialog');info.id='ogWalksStudio';info.setAttribute('aria-labelledby','ogWalksTitle');
 const node=(tag,id,content)=>{const n=document.createElement(tag);n.id=id;n.textContent=content;return n;};
 const title=node('h2','ogWalksTitle','OG Walks Podcast Studio');
 const copy=node('p','ogWalksDescription','Look through the clear window for OG’s recording desk, boom mic and camera. The tall, dark gray pit bull takes breaks on the pillow-filled couches between theme park walks and shows. This prototype set does not carry a live broadcast.');
 const art=node('a','ogWalksConcept','View the studio concept (new tab)');art.href='/reports/og-walks-studio.html';art.target='_blank';art.rel='noopener';
 const close=node('button','ogWalksClose','Back to the promenade');close.type='button';close.onclick=()=>{if(info.open)info.close();};
 const walk=node('button','ogWalksSquare','Walk to the Town Square board');walk.type='button';
 walk.onclick=()=>{if(!info.open||!near())return;pause();guideToSquare();info.close();};
 const rundown=node('details','ogRundown','');
 const list=node('ol','ogRundownOrder',''),status=node('p','ogRundownStatus','');
 status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
 const start=['Closing note','Guest interview','Park walk'];let order=start.slice();
 const active=()=>info.open&&rundown.open&&near();
 function renderOrder(){
  order.forEach((segment,i)=>slots[i].textContent=segment);
  status.textContent='Running order: '+order.join(', ')+'. '+(order[2]!=='Closing note'?'Keep the closing note last.':order[0]!=='Park walk'?'Put the park walk before the interview.':'Ready to rehearse.');
 }
 const slots=start.map((_,i)=>node('li','ogRundownSlot-'+i,''));list.append(...slots);
 const swap=(i,label)=>{
  const b=node('button','ogRundownSwap-'+i,label);b.type='button';
  b.onclick=()=>{if(!active())return;[order[i],order[i+1]]=[order[i+1],order[i]];renderOrder();};
  return b;
 };
 rundown.append(node('summary','ogRundownTitle','Plan a practice episode'),
  node('p','ogRundownClues','Put the park walk before the guest interview, and end with the closing note. Swap neighboring segments to try an order.'),
  list,swap(0,'Swap first and second'),swap(1,'Swap second and third'),status,
  node('small','ogRundownCredit','Inspired by the Krownlandia airtime puzzle shop, credited to @tytomiwa (historical inventory, page 11). This is a practice schedule.'));
 const nearby=node('details','ogDogPark','');
 const garden=node('button','ogWalksDogPark','Walk to the Dog Park garden board');garden.type='button';
 garden.onclick=()=>{if(!info.open||!near()||!nearby.open)return;pause();guideToDogPark();info.close();};
 nearby.append(node('summary','ogDogParkTitle','Explore nearby'),garden);
 info.append(title,copy,art,rundown,nearby,walk,close);document.body.append(info);
 const near=()=>Math.hypot(camera.position.x-point.x,camera.position.z-point.z)<1.7;
 return {point,bounds,get near(){return near()},get isOpen(){return info.open},open(){
  if(!near()||info.open||document.querySelector('dialog[open]')?.open)return false;
  pause();rundown.open=false;nearby.open=false;order=start.slice();renderOrder();info.showModal();return true;
 }};
}

// Small open garden interpreting the documented Dog Park idea, not a pet simulation.
export function installDogParkGarden({scene,camera,colliders,pause,getCurrentSeat=()=>null,guideToStudio,guideToPoint}){
 const root=new T.Group();root.name='Dog Park practice garden';scene.add(root);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.88});
 const grass=mat('#72935a'),path=mat('#cbbd9e'),wood=mat('#805b3d'),navy=mat('#34574b'),gold=mat('#d3b16b');
 const cube=new T.BoxGeometry(),bounds=[],seats=[];
 function box(name,m,x,y,z,w,h,d,solid=false){
  const mesh=new T.Mesh(cube,m);mesh.name=name;mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
  mesh.castShadow=solid||y>.2;mesh.receiveShadow=true;root.add(mesh);
  if(solid){const b={x,z,w:w/2+.3,d:d/2+.3};bounds.push(b);colliders.push(b);}
  return mesh;
 }
 // Surveyed footprint x40.5–49.5, z31–43. Flush, open paths; no fenced enclosure.
 box('Dog Park lawn',grass,45,.03,37,9,.1,12);
 box('Dog Park north path',path,45,.09,33.4,9,.07,1.8);
 box('Dog Park south path',path,45,.09,41.6,9,.07,1.8);
 for(const [side,x] of [['West',41.5],['East',48.5]])
  box('Dog Park '+side+' path',path,x,.09,37.5,1.8,.07,6.4);
 for(const [side,x] of [['Northwest',42.5],['Northeast',47.5]]){
  box(side+' rest seat',wood,x,.55,31.65,1.65,.16,.7,true);
  box(side+' rest back',navy,x,.99,31.35,1.65,.76,.12);
  for(const dx of [-.6,.6])box(side+' rest support',gold,x+dx,.3,31.65,.12,.48,.56);
  seats.push({name:'Dog Park '+side.toLowerCase()+' rest bench',x,z:31.65,y:1.4,yaw:Math.PI,approach:{x,z:33.1},kind:'dog-park',id:side.toLowerCase()});
 }
 // A small fixed interpretation board, approached from the southern loop.
 box('Dog Park board support',wood,45,.95,38.6,.18,1.9,.18);
 box('Dog Park board',navy,45,1.55,38.6,2.2,1.06,.16,true);
 const canvas=document.createElement('canvas');canvas.width=880;canvas.height=424;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#34574b';ctx.fillRect(0,0,880,424);ctx.fillStyle='#fff2d1';ctx.textAlign='center';
 ctx.font='bold 69px Georgia';ctx.fillText('DOG PARK',440,115);
 ctx.font='41px sans-serif';ctx.fillText('Practice garden',440,196);ctx.fillText('Community idea: @johnsonlaz',440,287);ctx.font='32px sans-serif';ctx.fillText('Explore a simple walking loop',440,365);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(2.1,1.012),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide}));
 sign.name='Dog Park garden credit sign';sign.position.set(45,1.55,38.69);root.add(sign);
 const point={x:45,z:40.2,name:'Dog Park practice garden board'};
 const near=()=>!getCurrentSeat()&&Math.hypot(camera.position.x-point.x,camera.position.z-point.z)<1.6;
 const seated=()=>{const s=getCurrentSeat();return seats.includes(s)&&Math.hypot(camera.position.x-s.x,camera.position.z-s.z)<.2;};
 const canRead=()=>near()||seated();
 const node=(tag,id,text)=>{const el=document.createElement(tag);el.id=id;el.textContent=text;return el;};
 const dialog=node('dialog','dogParkGarden','');dialog.setAttribute('aria-labelledby','dogParkGardenTitle');
 const guide=node('a','dogParkGardenGuide','Try the imaginary path closure exercise (new tab)');guide.href='/reports/dog-park-plan.html';guide.target='_blank';guide.rel='noopener';
 guide.onclick=e=>{if(!dialog.open||!canRead())e.preventDefault();};
 const walk=node('button','dogParkGardenStudio','Walk to the OG Walks studio');walk.type='button';
 walk.onclick=()=>{if(!dialog.open||!canRead())return;pause();guideToStudio();dialog.close();};
 const destinations=node('details','dogParkGardenDestinations','');
 destinations.append(node('summary','dogParkGardenRestTitle','Choose where to rest'));
 for(const seat of seats){
  const b=node('button','dogParkGardenRest-'+seat.id,'Walk to '+seat.name);b.type='button';
  b.onclick=()=>{if(!dialog.open||!canRead()||!destinations.open)return;pause();guideToPoint({...seat.approach,name:seat.name});dialog.close();};
  destinations.append(b);
 }
 const emporium=node('details','dogParkEmporium','');
 emporium.append(node('summary','dogParkEmporiumTitle','Pet Emporium practice'));
 const shelfLink=node('a','dogParkEmporiumGuide','Plan a Pet Emporium display (new tab)');
 shelfLink.href='/reports/pet-emporium-shelves.html';shelfLink.target='_blank';shelfLink.rel='noopener';
 shelfLink.onclick=e=>{if(!dialog.open||!canRead()||!emporium.open)e.preventDefault();};
 emporium.append(node('p','dogParkEmporiumIntro','Arrange imaginary food, toy and supply cards in a shelf puzzle. Inspired by @lisachandler’s recorded Pet Emporium idea (page 10).'),shelfLink);
 const close=node('button','dogParkGardenClose','Return to the garden');close.type='button';close.onclick=()=>dialog.close();
 dialog.append(node('h2','dogParkGardenTitle','Dog Park practice garden'),
  node('p','dogParkGardenCredit','Inspired by Dog Park, credited to @johnsonlaz (historical inventory, page 11). The open loop and two rest benches are a new prototype interpretation; there are no simulated pets, fenced exercise areas or rewards.'),
  node('p','dogParkGardenIntro','Follow either side of the loop to the two benches. Both paths are open here; the separate planning exercise imagines what would happen if paths were closed.'),guide,destinations,emporium,walk,close);
 document.body.append(dialog);
 return {root,point,bounds,seats,get near(){return near()},get isOpen(){return dialog.open},open(){if(!canRead()||dialog.open||document.querySelector('dialog[open]')?.open)return false;pause();destinations.open=false;emporium.open=false;dialog.showModal();return true;}};
}
