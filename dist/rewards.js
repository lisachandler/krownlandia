import * as T from './vendor/three.module.js';
import {STATIONS,createRewards} from './rewards-core.js';
export function roastedReturnPoint(){return {x:-7,z:-86,name:'Roasted container return'};}
export function roastedMenu(){return [['Rainbow Roast','Sweet potato, carrots, broccoli, chickpeas, brown rice, and lemon-tahini dressing. Contains sesame.'],['Mediterranean Roast','Zucchini, eggplant, peppers, chickpeas, quinoa, olive oil, and herbs.'],['Harvest Roast','Squash, cauliflower, Brussels sprouts, lentils, barley, and rosemary. Contains gluten.']];}
export function installRewards({scene,colliders,pause,stillWater=()=>false,getHomes=()=>[]}){
 const stylesheet=document.createElement('link');stylesheet.rel='stylesheet';stylesheet.href='rewards.css';document.head.append(stylesheet);
 let storage;try{storage=localStorage;}catch{storage={getItem(){throw Error()},setItem(){throw Error()}};}
 const model=createRewards(storage),$=s=>document.querySelector(s),pinLabel=$('#pins');
 const pinLabels=Array.from({length:5},(_,count)=>'Collection · '+count+' / 4 · view in Rewards');
 const dialog=document.createElement('dialog');dialog.id='rewards';dialog.innerHTML='<div class="reward-header"><div><span class="label">KROWNLANDIA REWARDS</span><h2 id="rewardTitle">Your park passport</h2></div><button id="rewardClose" aria-label="Close rewards">Close</button></div><p id="rewardSummary"></p><div id="passportSearchControls"><label for="passportSearch">Find a station or activity</label><div><input id="passportSearch" type="search" placeholder="Try coffee, circus, or vegetables" maxlength="100"><button id="passportSearchClear" type="button">Clear search</button></div><p id="passportSearchCount" role="status"></p></div><div id="rewardBody"></div><p id="rewardMessage" role="status"></p><small id="rewardStorage"></small>';document.body.append(dialog);
 const button=document.createElement('button');button.id='rewardButton';button.textContent='Rewards · 0 pts';$('nav').append(button);
 const collectionTab=document.createElement('button');collectionTab.id='collectionTab';collectionTab.textContent='My pin collection';dialog.append(collectionTab);collectionTab.onclick=()=>{if(current==='shop'&&near==='shop')model.mark('collection');current='collection';$('#rewardMessage').textContent='';render();};
 let drink=null,drinkSerial=0;
 let passportFilter='all';
 const search=$('#passportSearch'),searchControls=$('#passportSearchControls'),searchCount=$('#passportSearchCount');search.value='';const normalizeSearch=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\bcrown\b/g,'krown').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();search.oninput=()=>render();$('#passportSearchClear').onclick=()=>{search.value='';render();search.focus();};
 let current=null,near=null,stationX=NaN,stationZ=NaN,last=null,dwell=0,renderAt=0,target=null,snapshot={},renderSignature='';
 const score=document.createElement('details');score.id='fountainScore';score.hidden=true;
 score.innerHTML='<summary id="scoreTitle">Dancing Fountain</summary><p>Three patterns for the Royal Plaza Fountain. Read at your own pace or play once for 12 seconds.</p>';
 for(const [name,shape,description] of [
  ['Ring','M2 22q6 -10 12 0q6 -10 12 0q6 -10 12 0q6 -10 12 0','Low arcs spread evenly around the rim.'],
  ['Pairs','M2 22q6 -32 12 0q6 -6 12 0q6 -32 12 0q6 -6 12 0','Opposite arcs rise together, with low gaps between them.'],
  ['Krown','M2 22q3 -32 6 0q3 -6 6 0q3 -32 6 0q3 -6 6 0q3 -32 6 0q3 -6 6 0q3 -32 6 0q3 -6 6 0','Four high points alternate with lower arcs.']
 ]){const row=document.createElement('p');row.innerHTML='<svg width="60" height="28" viewBox="0 0 52 28" aria-hidden="true"><path d="'+shape+'" fill="none" stroke="currentColor" stroke-width="2"/></svg> <b>'+name+'</b> · '+description;score.append(row);}
 const play=document.createElement('button');play.id='fountainPlay';play.type='button';play.textContent='Play once';
 const stage=document.createElement('span');stage.id='fountainStage';stage.setAttribute('role','status');score.append(play,stage);dialog.append(score);
 let started=null;
 function stopFountain(){started=null;play.textContent='Play once';stage.textContent='';}
 function canPlay(){return dialog.open&&score.open&&current==='fountain'&&near==='fountain'&&snapshot.playing&&!document.hidden&&!stillWater();}
 play.onclick=()=>{if(started!==null){stopFountain();return;}if(canPlay()){started=last;play.textContent='Stop';stage.textContent='Ring';}};
 const scoreGuide=document.createElement('p');scoreGuide.innerHTML='<a href="/reports/arts-sampler.html#fountain-score" target="_blank" rel="noopener">Read and rearrange the score without 3D (opens in a new tab)</a>';score.append(scoreGuide);
 score.ontoggle=()=>{if(!score.open)stopFountain();};
 dialog.onclose=()=>{score.open=false;stopFountain();};
 function fountainTime(ms){if(!score.open&&started===null)return -1;
  const still=stillWater();if(still&&!play.hidden&&document.activeElement===play)$('#scoreTitle').focus();play.hidden=still;
  if(started===null||!canPlay()||ms-started>=12000){if(started!==null)stopFountain();return -1;}
  const elapsed=Math.max(0,ms-started),name=['Ring','Pairs','Krown'][Math.floor(elapsed/4000)];
  if(stage.textContent!==name)stage.textContent=name;return elapsed;
 }
 const history=document.createElement('details');history.id='rewardHistory';const historyTitle=document.createElement('summary');historyTitle.textContent='My points over time';const historyNote=document.createElement('p');historyNote.textContent='Private, browser-local history · Pacific Time. Uses this device’s clock; these are not verified leaderboard scores.';const historyList=document.createElement('dl');const historyValues={};for(const[key,label]of [['hour','This hour'],['day','Today'],['month','This month'],['year','This year'],['all','All time']]){const term=document.createElement('dt'),value=document.createElement('dd');term.textContent=label;value.id='rewardHistory-'+key;historyValues[key]=value;historyList.append(term,value);}const historyLegacy=document.createElement('p');historyLegacy.id='rewardHistoryLegacy';const historyDate=document.createElement('p');historyDate.id='rewardHistoryDate';history.append(historyTitle,historyNote,historyDate,historyList,historyLegacy);dialog.append(history);
 function renderHistory(){
  if(!history.open||history.hidden)return;
  const h=model.history(),paint=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
  for(const [key,value] of Object.entries(historyValues))paint(value,h.totals[key]+' points');
  paint(historyDate,'Current hour: '+h.period.hour+' · periods restart at the hour, midnight, month and year boundaries.');
  paint(historyLegacy,h.legacy+' legacy points with no recorded date. Included in All time, excluded from dated periods.'+(h.future?' '+h.future+' points have future device timestamps and are excluded from dated periods until that time.':'')+(h.saved?' Included when you export a progress backup.':' Storage is unavailable; this history lasts for this visit only.'));
 }
 history.ontoggle=()=>{if(dialog.open)renderHistory();};
 const nextButton=document.createElement('button');nextButton.id='nextReward';nextButton.textContent='Find my next reward';const nextHint=document.createElement('p');nextHint.id='nextRewardHint';nextButton.setAttribute('aria-describedby','nextRewardHint');dialog.append(nextButton,nextHint);nextButton.onclick=()=>{const choice=model.nextReward(snapshot);if(!choice)return;pause();if(choice.kind==='progress'){const points=choice.id==='library'?[{x:30,z:40,name:'Library of Alexandria reading desk'}]:choice.id==='builders'?[{x:-26,z:30,name:'Making of Krownlandia exhibit'}]:[{id:'tree',x:35,z:121,name:'Great Elder Tree'},{id:'craft',x:46,z:119,name:'Eldergrove woodcraft shelter'},{id:'herbs',x:26.5,z:122.8,name:'Eldergrove herb garden'}].filter(p=>!model.state().done.includes('eldergrove-stop-'+p.id));const point=points[0];if(point)target={x:point.x,z:point.z,name:point.name};}else guideTo(choice.id);dialog.close();};
 function part(g,m,x,y,z,parent){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 const gold=new T.MeshStandardMaterial({color:'#e6c36d',metalness:.7,roughness:.3}),navy=new T.MeshStandardMaterial({color:'#123c59'}),screen=new T.MeshStandardMaterial({color:'#75dce3',emissive:'#3ca3b5',emissiveIntensity:.4});
 const cafeBody=new T.MeshStandardMaterial({color:'#211b23',roughness:.6}),cafeTrim=new T.MeshStandardMaterial({color:'#b89259',metalness:.65,roughness:.35}),cafeScreen=new T.MeshStandardMaterial({color:'#ffd3e4',emissive:'#ed80b1',emissiveIntensity:.18,roughness:.4});
 // Standard kiosks share four immutable frame shapes; local 40 m cells keep
 // instance culling spatially bounded rather than grouping the entire park.
 const frame=[
  ['base',new T.CylinderGeometry(.65,.75,.15,20),gold,cafeTrim,.12],
  ['stem',new T.CylinderGeometry(.24,.36,1.3,12),navy,cafeBody,.78],
  ['case',new T.BoxGeometry(.95,.68,.2),gold,cafeTrim,1.54],
  ['screen',new T.BoxGeometry(.78,.5,.23),screen,cafeScreen,1.54]
 ];
 const normalSign=new T.PlaneGeometry(3.4,.7),coffeeSign=new T.PlaneGeometry(1.35,.38);
 const cells=new Map();
 for(const s of STATIONS){const g=new T.Group();g.name='Rewards kiosk · '+s.id;g.position.set(s.x,0,s.z);scene.add(g);const cafe=s.id==='cafe';
   if(cafe)for(const [,geometry,,material,y] of frame)part(geometry,material,0,y,0,g);
   else{const cell=Math.floor((s.x+20)/40)+','+Math.floor((s.z+20)/40);if(!cells.has(cell))cells.set(cell,[]);cells.get(cell).push(s);}
   const c=document.createElement('canvas');c.width=768;c.height=160;const x=c.getContext('2d');x.fillStyle=s.id==='cafe'?'#211b23':'#123c59';x.fillRect(0,0,768,160);x.textAlign='center';x.fillStyle=s.id==='cafe'?'#ffb7d8':'#f9db87';x.font='bold 34px sans-serif';x.fillText('REWARDS STATION',384,60);x.fillStyle='#fff';x.font='30px sans-serif';x.fillText(s.name,384,115);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const board=part(cafe?coffeeSign:normalSign,new T.MeshStandardMaterial({map:tex,side:T.DoubleSide}),0,s.id==='cafe'?2.14:2.35,0,g);board.name='Rewards sign · '+s.id;colliders.push({x:s.x,z:s.z,r:.65});}
 const kioskFrames=new T.Group();kioskFrames.name='Rewards kiosk frames';scene.add(kioskFrames);
 const transform=new T.Matrix4();
 for(const [cell,stations] of cells){
  for(const [name,geometry,material,,y] of frame){
   const mesh=new T.InstancedMesh(geometry,material,stations.length);
   mesh.name='Rewards frame '+cell+' '+name;mesh.castShadow=mesh.receiveShadow=true;
   stations.forEach((s,i)=>mesh.setMatrixAt(i,transform.makeTranslation(s.x,y,s.z)));
   mesh.computeBoundingBox();mesh.computeBoundingSphere();kioskFrames.add(mesh);
  }
 }
 function appendMealGuide(meal,body){
  const go=document.createElement('button');go.id='roastedMealGuide';const carried=meal.status==='carried';go.textContent=carried?'Find the container return':'Find my bowl at Roasted';go.onclick=()=>{target=carried?roastedReturnPoint():{x:0,z:-88,name:'Roasted food counter'};dialog.close();};body.append(go);
 }
 function render(){
  score.hidden=current!=='fountain'||near!=='fountain';
  if(score.hidden){score.open=false;stopFountain();}
  else play.hidden=stillWater();
  history.hidden=!!current;renderHistory();
  searchControls.hidden=!!current;const st=model.state();renderSignature=JSON.stringify([st,current,near]);button.textContent='Rewards · '+st.points+' pts';$('#rewardSummary').textContent=st.points+' points · '+st.visits+' / '+STATIONS.length+' stations visited';
  const suggestion=model.nextReward(snapshot);nextButton.hidden=nextHint.hidden=!!current&&!STATIONS.some(s=>s.id===current);nextButton.disabled=!suggestion;nextButton.textContent=suggestion?(suggestion.kind==='progress'?'Continue my discovery':'Find my next reward'):'All station rewards collected';nextHint.textContent=suggestion?suggestion.name+' · '+(suggestion.kind==='task'?'Earned task reward ready: +'+suggestion.points+' points':suggestion.kind==='pin'?'Your coffee-shop pin is ready':suggestion.kind==='progress'?'Continue exploring · '+suggestion.progress+' / '+suggestion.total+' steps completed'+(suggestion.progress===suggestion.total?' · collect your keepsake to finish':''):suggestion.kind==='arrival'?'New check-in: +'+suggestion.points+' points':'Next activity: '+suggestion.task):'Every station arrival and task reward is collected. Keep exploring your favorite places.';
  $('#rewardStorage').textContent=st.saved?'Saved in this browser. Prototype points have no cash value; rewards are claimable once.':'Browser storage is unavailable. Points last for this visit only.';
  const body=$('#rewardBody');body.replaceChildren();
  if(st.meal&&current!=='roasted-menu'&&current!=='roasted-return'){const bag=document.createElement('p');bag.textContent='Roasted: '+st.meal.name+(st.meal.status==='carried'?' · in your takeaway bag':' · waiting at the counter');body.append(bag);appendMealGuide(st.meal,body);}
  if(current==='roasted-menu'){
   $('#rewardTitle').textContent='Roasted · vegetables to go';
   const intro=document.createElement('p');intro.textContent='Choose a complimentary virtual bowl of roasted vegetables, grains, and legumes. Served in a reusable stainless-steel bowl with a fitted lid. Bring it to the return point for washing and reuse.';body.append(intro);
   for(const [name,ingredients]of roastedMenu()){
    const choose=document.createElement('button');choose.className='roasted-choice';choose.textContent=name+' · '+ingredients;choose.disabled=!atRoastedCounter()||!!st.meal;choose.onclick=()=>{if(!model.orderRoasted(name,atRoastedCounter()))return;$('#rewardMessage').textContent=name+' is ready on the counter. Pick it up to take it with you, then return the container when finished.';render();};body.append(choose);
   }
   if(st.meal){const mealInfo=document.createElement('p');mealInfo.textContent=st.meal.name+(st.meal.status==='ready'?' · ready for pickup':' · in your takeaway bag');body.append(mealInfo);appendMealGuide(st.meal,body);if(st.meal.status==='ready'){const pickup=document.createElement('button');pickup.textContent='Pick up my bowl';pickup.disabled=!atRoastedCounter();pickup.onclick=()=>{if(model.pickupRoasted(atRoastedCounter())){$('#rewardMessage').textContent='Your bowl is in your takeaway bag. Return the container beside the entrance when finished.';render();}};body.append(pickup);}const see=document.createElement('button');see.textContent=st.meal.status==='ready'?'See my bowl on the counter':'Continue exploring';see.onclick=()=>dialog.close();body.append(see);}
   const back=document.createElement('button');back.textContent='Back to the restaurant';back.onclick=()=>dialog.close();body.append(back);return;
  }
  if(current==='roasted-return'){
   $('#rewardTitle').textContent='Return your reusable bowl';const info=document.createElement('p');info.textContent='Returned bowls go into the wash-and-reuse cycle. Return your container here when you have finished your meal.';body.append(info);
   const returned=st.done.includes('roasted-return');const giveBack=document.createElement('button');giveBack.textContent=st.meal?.status==='carried'?'Return this bowl':st.meal?.status==='ready'?'Pick up your bowl at the counter first':returned?'Container-return task complete':'Choose a bowl at the counter first';giveBack.disabled=!atRoastedReturn()||st.meal?.status!=='carried';giveBack.onclick=()=>{if(!model.returnRoasted(atRoastedReturn()))return;$('#rewardMessage').textContent='Thank you for returning your bowl. Claim any available task points at the Roasted rewards station.';render();};body.append(giveBack);
   if(returned){const status=model.status('roasted');if(!status.claimed){const go=document.createElement('button');go.id='roastedReturnRewardGuide';go.textContent='Find my '+STATIONS.find(s=>s.id==='roasted').task.points+'-point reward';go.onclick=()=>{guideTo('roasted');dialog.close();};body.append(go);}else{const complete=document.createElement('p');complete.textContent='Your Roasted task reward has already been collected. Thank you for reusing your bowl.';body.append(complete);}}return;
  }
  if(current==='coffee'){
   $('#rewardTitle').textContent="Welcome to Lisa's Coffee Shop";
   const intro=document.createElement('p');intro.textContent='Choose a complimentary virtual drink. This is a park activity—no purchase or payment.';body.append(intro);
   for(const [name,description] of [['The Pink Latte','A rosy signature latte with a cloud of foam.'],['Espresso','A small cup with a bold personality.'],['Cappuccino','Coffee, steamed milk, and a soft foam cap.'],['Garden Tea','A gentle herbal pause in your park adventure.']]){
    const order=document.createElement('button');order.className='coffee-choice';order.textContent=name+' · '+description;order.disabled=!atCounter();order.onclick=()=>{if(!atCounter())return;drink={name,serial:++drinkSerial};model.mark('coffee-order');$('#rewardMessage').textContent='Your '+name+' is ready! '+(model.state().pins.includes('lisas-coffee')?'Enjoy another moment at Lisa’s.':'Stop at the rewards station outside to collect Lisa’s Coffee Shop pin #003.');render();};body.append(order);
   }
   if(drink){const see=document.createElement('button');see.textContent='See my drink on the counter';see.onclick=()=>dialog.close();body.append(see);}
   const next=document.createElement('button');next.textContent='Guide me to the coffee-shop rewards station';next.onclick=()=>{guideTo('cafe');dialog.close();};body.append(next);return;
  }
  if(current==='collection'){
   $('#rewardTitle').textContent='Your pin collection';
   const journeyOwned=st.pins.includes('great-journey'),journeyReady=st.done.includes('great-journey');
   const pins=[{name:"Founder's Krown",number:'001',symbol:'♛',owned:!!snapshot.collected,description:'A first discovery in the Discovery Garden.',hint:'Talk to Pip, then find the Krown beside the eastern pond.',station:'discovery'},
    {name:'The Great Journey',number:'002',symbol:'✦',owned:journeyOwned,description:'Six small actions. One brighter world.',hint:journeyReady?'Your pin is ready. Claim the completion reward at the ride’s station.':'Complete all six ride stops, return to the entrance, and claim the completion reward.',station:'journey'},
    {name:"Lisa's Coffee Shop",number:'003',symbol:'☕',owned:st.pins.includes('lisas-coffee'),description:'A little pink-and-black coffee-shop memory.',hint:st.done.includes('coffee-order')?'Your pin is ready at the coffee-shop rewards station.':'Choose a virtual drink at the counter inside Lisa’s, then claim your pin outside.',station:'cafe'},
    {name:'Safari Explorer',number:'004',symbol:'◉',owned:st.pins.includes('safari-explorer'),description:'Six habitats explored on the Krownlandia Safari.',hint:st.done.includes('safari-complete')?'Claim your completion reward at the safari entrance to collect this pin.':'Visit all six safari habitats and return to the entrance, then claim the completion reward.',station:'safari'}];
   for(const pin of pins){const card=document.createElement('article');card.className='pin-card'+(pin.owned?' owned':'');const icon=document.createElement('span');icon.className='pin-symbol';icon.textContent=pin.symbol;icon.setAttribute('aria-hidden','true');const title=document.createElement('h3');title.textContent='#'+pin.number+' · '+pin.name;const status=document.createElement('strong');status.textContent=pin.owned?'Collected':((pin.station==='journey'&&journeyReady)||(pin.station==='cafe'&&st.done.includes('coffee-order'))||(pin.station==='safari'&&st.done.includes('safari-complete')))?'Ready to claim':'Not yet collected';const description=document.createElement('p');description.textContent=pin.owned?pin.description:pin.hint;card.append(icon,title,status,description);
    if(!pin.owned){const go=document.createElement('button');go.textContent='Guide me to '+(pin.station==='journey'?'the ride station':pin.station==='cafe'?"Lisa’s Coffee Shop":pin.station==='safari'?'the safari entrance':'Discovery Garden');go.onclick=()=>{guideTo(pin.station);dialog.close();};card.append(go);}body.append(card);}
   const back=document.createElement('button');back.textContent='Back to rewards';back.onclick=()=>{current=null;render();};body.append(back);return;
  }
  if(current){const s=STATIONS.find(s=>s.id===current),status=model.status(s.id);$('#rewardTitle').textContent=s.name;
   const intro=document.createElement('p');intro.textContent='Stop here to check in and claim completed tasks.';body.append(intro);
   const check=document.createElement('button');check.textContent=status.arrived?'Arrival collected':'Check in · +'+s.arrival+' points';check.disabled=status.arrived||near!==s.id;check.onclick=()=>award('arrival');body.append(check);
   const task=document.createElement('p');task.textContent=s.task.label;body.append(task);
   const taskButton=document.createElement('button');taskButton.textContent=status.claimed?'Task reward collected':status.ready?'Claim task · +'+s.task.points+' points':'Task pending · '+s.task.points+' points';taskButton.disabled=status.claimed||!status.ready||near!==s.id;taskButton.onclick=()=>award('task');body.append(taskButton);
   const housingVillage={meadow:'meadow',harbor:'harbor',woodland:'woodland','eldergrove-homes':'eldergrove','riverbend-homes':'riverbend'}[s.id];
   if(housingVillage&&!status.ready&&!status.claimed){const home=getHomes().filter(h=>h.village===housingVillage).sort((a,b)=>Math.hypot(a.door.x-(snapshot.x??s.x),a.door.z-(snapshot.z??s.z))-Math.hypot(b.door.x-(snapshot.x??s.x),b.door.z-(snapshot.z??s.z)))[0];if(home){const hint=document.createElement('p');hint.textContent='Follow directions to a home, then walk through its open doorway to complete the visit. Choosing a home base is optional.';const go=document.createElement('button');go.id='villageHomeGuide';go.textContent='Visit '+home.name;go.onclick=()=>{target={...home.door,name:home.name};dialog.close();};body.append(hint,go);}}
   if(s.id==='gate'||s.id==='palace'){
    const gateway=['arrival','gate','gardens','shop','cafe','fountain','discovery','palace'];const candidates=s.id==='gate'?STATIONS:STATIONS.filter(station=>gateway.includes(station.id));const goal=s.id==='gate'?3:8;const remaining=candidates.filter(station=>!model.status(station.id).arrived);const count=Math.min(goal,candidates.length-remaining.length);
    const progress=document.createElement('p');progress.id='checkInProgress';progress.textContent=count+' of '+goal+' required check-ins completed';body.append(progress);
    if(count<goal&&!status.claimed){if(s.id==='palace'){const missing=document.createElement('p');missing.id='missingGatewayStations';missing.textContent='Still to visit: '+remaining.map(station=>station.name).join(' · ');body.append(missing);}const next=[...remaining].sort((a,b)=>Math.hypot(a.x-(snapshot.x??0),a.z-(snapshot.z??30))-Math.hypot(b.x-(snapshot.x??0),b.z-(snapshot.z??30)))[0];if(next){const go=document.createElement('button');go.id='nextCheckInGuide';go.textContent='Walk to '+next.name;go.onclick=()=>{guideTo(next.id);dialog.close();};body.append(go);}}
   }
   const firstTask={arrival:{x:4,z:12,name:'Krown Gate rewards',label:'Find the Krown Gate station',hint:'At the gate station, choose Check in, then return here for your Arrival Plaza task reward.'},gardens:{x:-7,z:-9,name:'Pip, Keeper of the Gardens',label:'Find Pip',hint:'Approach Pip and choose Talk to Pip. Then return to this station for your task reward.'},discovery:{x:17,z:-46,name:"Founder's Krown discovery spot",label:'Help me find the Krown',hint:'Near the Krown, choose Collect Krown. Then return to this station for your task reward.'}}[s.id];
   if(firstTask&&!status.ready&&!status.claimed){const hint=document.createElement('p');hint.textContent=firstTask.hint;const go=document.createElement('button');go.id='firstTaskGuide-'+s.id;go.textContent=firstTask.label;go.onclick=()=>{target={x:firstTask.x,z:firstTask.z,name:firstTask.name};dialog.close();};body.append(hint,go);}
   if(s.id==='fountain'&&!status.ready&&!status.claimed){const hint=document.createElement('p');hint.textContent='Choose Night view at the top of the screen, close this panel, and spend a moment beside this station. Reopen Rewards to claim your task points.';body.append(hint);}
   if(s.id==='popcorn'){const info=document.createElement('p');info.id='popcornRewardHint';info.textContent=status.claimed?'Your popcorn task reward is collected. You can still enjoy another virtual serving.':status.ready?'Your popcorn pickup is complete. Claim your 15-point task reward at this station.':'At the stand, choose Get complimentary popcorn to prepare a serving, then choose Pick up your popcorn. Return here to claim your task reward.';const go=document.createElement('button');go.id='popcornCounterGuide';go.textContent='Find the popcorn stand';go.onclick=()=>{target={x:34,z:-56.3,name:'Circus popcorn stand'};dialog.close();};body.append(info,go);}
   if(s.id==='roasted'){for(const [label,point]of [['Guide me to the food counter',{x:0,z:-88,name:'Roasted food counter'}],['Guide me to the container return',roastedReturnPoint()]]){const go=document.createElement('button');go.textContent=label;go.onclick=()=>{target=point;dialog.close();};body.append(go);}}
   if(s.id==='school'){const go=document.createElement('button');go.id='schoolClassroomGuide';go.textContent='Guide me to the lantern classroom';go.onclick=()=>{target={x:-57,z:137.5,name:'Magic School lantern-pattern classroom'};dialog.close();};body.append(go);}
   if(s.id==='bridge'){const go=document.createElement('button');go.id='bridgeStoryGuide';go.textContent='Guide me to the bridge story';go.onclick=()=>{target={x:-57,z:168,name:'Krown Bridge story and west-bank lookout'};dialog.close();};body.append(go);}
   if(s.id==='riverbend'){const go=document.createElement('button');go.id='riverbendGuide';go.textContent='Guide me to the riverside display';go.onclick=()=>{target={x:-41,z:133.5,name:'Riverbend riverside discovery display'};dialog.close();};body.append(go);}
   if(s.id==='generalstore'){const go=document.createElement('button');go.id='generalStoreGuide';go.textContent='Guide me to the browsing counter';go.onclick=()=>{target={x:38,z:-16.8,name:'General Store browsing counter'};dialog.close();};body.append(go);}
   if(s.id==='clubhouse'){const go=document.createElement('button');go.id='clubhouseBoardGuide';go.textContent='Guide me to the Place Managers board';go.onclick=()=>{target={x:-30,z:147,name:'Krownlandia Clubhouse Place Managers board'};dialog.close();};body.append(go);}
   if(s.id==='produce'){const go=document.createElement('button');go.id='produceBoardGuide';go.textContent='Guide me to the watering bench';go.onclick=()=>{target={x:-37,z:53,name:'Community Produce Garden watering bench'};dialog.close();};body.append(go);}
   if(s.id==='eldergrove'){const places=[{id:'tree',x:35,z:121,name:'Great Elder Tree'},{id:'craft',x:46,z:119,name:'Eldergrove woodcraft shelter'},{id:'herbs',x:26.5,z:122.8,name:'Eldergrove herb garden'}];const remaining=st.done.includes('eldergrove-trail')?[]:places.filter(p=>!st.done.includes('eldergrove-stop-'+p.id));const progress=document.createElement('p');progress.id='forestRewardProgress';progress.textContent=(3-remaining.length)+' of 3 forest discoveries recorded'+(remaining.length?' · Still to discover: '+remaining.map(p=>p.name).join(' · '):'');body.append(progress);const point=remaining[0]||places[0];const go=document.createElement('button');go.id='eldergroveTreeGuide';go.textContent=remaining.length?'Find '+point.name:'Visit the Great Elder Tree';go.onclick=()=>{target={x:point.x,z:point.z,name:point.name};dialog.close();};body.append(go);}
   if(s.id==='library'){const remaining=st.done.includes('library-read')?[]:[0,1,2].filter(i=>!st.done.includes('library-page-'+i));const progress=document.createElement('p');progress.id='libraryRewardProgress';progress.textContent=(3-remaining.length)+' of 3 readings explored'+(remaining.length?' · Readings still to explore: '+remaining.map(i=>i+1).join(', '):st.done.includes('library-read')?' · Alexandria Bookmark collected':' · Return to the reading desk to collect your Alexandria Bookmark');body.append(progress);const go=document.createElement('button');go.id='libraryDeskGuide';go.textContent='Guide me to the reading desk';go.onclick=()=>{target={x:30,z:40,name:'Library of Alexandria reading desk'};dialog.close();};body.append(go);}
   if(s.id==='builders'){const remaining=st.done.includes('builders-story')?[]:[0,1,2].filter(i=>!st.done.includes('builders-page-'+i));const progress=document.createElement('p');progress.id='buildersRewardProgress';progress.textContent=(3-remaining.length)+' of 3 history chapters explored'+(remaining.length?' · Chapters still to explore: '+remaining.map(i=>i+1).join(', '):st.done.includes('builders-story')?' · Builder’s Krown collected':' · Return to the exhibit to collect your Builder’s Krown');const go=document.createElement('button');go.id='buildersExhibitGuide';go.textContent='Visit the history exhibit';go.onclick=()=>{target={x:-26,z:30,name:'Making of Krownlandia exhibit'};dialog.close();};body.append(progress,go);}
   if(s.id==='square'){const go=document.createElement('button');go.id='squareBoardGuide';go.textContent='Guide me to the community board';go.onclick=()=>{target={x:8,z:47,name:'Town Square community board'};dialog.close();};body.append(go);}
   if(s.id==='office'){const go=document.createElement('button');go.id='officeBoardGuide';go.textContent='Guide me to the project board';go.onclick=()=>{target={x:14.7,z:-13.7,name:'Community Office Garden project board'};dialog.close();};body.append(go);}
   const activity={journey:{x:-30,z:-34,name:'The Great Journey boarding area',label:'Find the ride entrance',hint:'At the boarding area, choose Board The Great Journey to begin.'},safari:{x:47,z:-26,name:'Safari boarding area',label:'Find safari boarding',hint:'At the jeep, choose Board the safari to begin.'},circus:{x:39,z:-51,name:'Krown Circus entrance',label:'Find the circus entrance',hint:'Walk inside the tent, then choose Watch the circus show. You can also sit on an audience bench.'}}[s.id];
   if(activity){const hint=document.createElement('p');hint.textContent=activity.hint;const go=document.createElement('button');go.id='activityGuide-'+s.id;go.textContent=activity.label;go.onclick=()=>{target={x:activity.x,z:activity.z,name:activity.name};dialog.close();};body.append(hint,go);}
   if(s.id==='safari'){const info=document.createElement('p');info.textContent=status.claimed?'Safari Explorer pin #004 is in your collection.':'Complete the safari to claim 60 points and the Safari Explorer pin #004.';body.append(info);}
   if(s.id==='journey'){const pinInfo=document.createElement('p');pinInfo.textContent=status.claimed?'Great Journey pin #002 is in your collection.':'Completion reward includes 75 points and the Great Journey pin #002.';body.append(pinInfo);}
   if(s.id==='cafe'){
    const intro=document.createElement('p');intro.textContent='Choose a virtual drink at the counter inside, then return here for your coffee-shop pin.';body.append(intro);
    const pin=document.createElement('button'),owned=st.pins.includes('lisas-coffee');pin.textContent=owned?'Coffee-shop pin collected':st.done.includes('coffee-order')?'Claim coffee-shop pin #003':'Pin #003 · visit the coffee counter';pin.disabled=owned||!st.done.includes('coffee-order')||near!=='cafe';pin.onclick=()=>{const added=model.claimCoffeePin(near);$('#rewardMessage').textContent=added?"Lisa's Coffee Shop pin #003 added to your collection.":'This pin is not available here yet.';render();};body.append(pin);
    const counter=document.createElement('button');counter.textContent='Guide me to the counter';counter.onclick=()=>{target={x:24,z:-18,name:"Lisa's coffee counter"};dialog.close();};body.append(counter);
   }
   if(s.id==='shop'){const collection=document.createElement('button');collection.textContent='View my pin collection';collection.onclick=()=>{if(near!=='shop')return;model.mark('collection');current='collection';$('#rewardMessage').textContent='Collection viewed. Return to Krown & Co. rewards to claim your task points.';render();};body.append(collection);}
   const back=document.createElement('button');back.textContent='All stations';back.onclick=()=>{current=null;render();};body.append(back);
  }else{
   $('#rewardTitle').textContent='Your park passport';
   const ready=STATIONS.filter(s=>{const status=model.status(s.id);return status.ready&&!status.claimed;});
   const total=document.createElement('p');total.id='readyTaskSummary';total.textContent=ready.length?ready.length+' task rewards ready · '+ready.reduce((sum,s)=>sum+s.task.points,0)+' points to collect at their stations':'No task rewards waiting. Explore a station’s task to earn your next reward.';body.append(total);
   const paper=document.createElement('details');paper.id='passportPaperGuide';
   const paperTitle=document.createElement('summary');paperTitle.textContent='Plan or print a passport';
   const paperText=document.createElement('p');paperText.textContent='Review station tasks without 3D or changing your progress.';
   const paperLink=document.createElement('a');paperLink.id='passportPaperGuideLink';paperLink.href='/reports/reward-passport-guide.html';paperLink.target='_blank';paperLink.rel='noopener';paperLink.textContent='Open the printable reward guide (new tab)';
   paper.append(paperTitle,paperText,paperLink);body.append(paper);
   const filters=document.createElement('div');filters.className='passport-filters';filters.setAttribute('role','group');filters.setAttribute('aria-label','Filter reward stations');
   for(const [value,label] of [['all','All stations'],['ready','Ready tasks'],['unvisited','Not visited']]){const filter=document.createElement('button');filter.id='passportFilter-'+value;filter.textContent=label;filter.setAttribute('aria-pressed',String(passportFilter===value));filter.onclick=()=>{passportFilter=value;render();document.querySelector('#passportFilter-'+value)?.focus();};filters.append(filter);}body.append(filters);
   const terms=normalizeSearch(search.value).split(' ').filter(Boolean);const stations=STATIONS.filter(s=>terms.every(term=>normalizeSearch(s.name+' '+s.task.label+' '+s.id).includes(term))).filter(s=>{const status=model.status(s.id);return passportFilter==='ready'?status.ready&&!status.claimed:passportFilter==='unvisited'?!status.arrived:true;});
   searchCount.textContent=stations.length+' of '+STATIONS.length+' stations shown';$('#passportSearchClear').hidden=!search.value;
   if(!stations.length){const empty=document.createElement('p');empty.id='passportEmpty';empty.textContent=terms.length?'No matching stations in this filter. Clear the search or choose All stations.':passportFilter==='ready'?'No task rewards are ready yet. Choose All stations to find an activity.':'You have checked in at every station. Choose All stations to explore remaining tasks.';body.append(empty);}
   for(const s of stations){const row=document.createElement('div');row.className='reward-row';row.id='passportStation-'+s.id;const status=model.status(s.id),label=document.createElement('div');label.textContent=s.name+' · '+(status.arrived?'Visited':'Not visited');const sub=document.createElement('small');sub.textContent=status.claimed?'Task reward collected':status.ready?'Task ready to claim · +'+s.task.points+' points':s.task.label+' · +'+s.task.points+' points';label.append(sub);
    const actions=document.createElement('div');actions.className='passport-actions';const details=document.createElement('button');details.textContent='Task details';details.setAttribute('aria-label','Task details for '+s.name);details.onclick=()=>{current=s.id;render();};const go=document.createElement('button');go.textContent='Guide me';go.setAttribute('aria-label','Guide me to '+s.name+' rewards');go.onclick=()=>{guideTo(s.id);dialog.close();};actions.append(details,go);row.append(label,actions);body.append(row);}
  }
 }
 function award(type){const points=model.claim(current,type,near);$('#rewardMessage').textContent=points?'+'+points+' points added.'+(current==='journey'&&type==='task'?' Great Journey pin #002 added to your collection.':current==='safari'&&type==='task'?' Safari Explorer pin #004 added to your collection.':''):'This reward is already collected or not available here.';render();}
 function open(id=null){pause();current=id;if(!dialog.open)history.open=false;$('#rewardMessage').textContent='';render();if(!dialog.open)dialog.showModal();}
 function atCounter(){return Math.hypot((snapshot.x??0)-24,(snapshot.z??30)+18)<2.2;}
 function atRoastedCounter(){return Math.hypot(snapshot.x??99,(snapshot.z??0)+88)<2.2;}
 function atRoastedReturn(){return Math.hypot((snapshot.x??99)+7,(snapshot.z??0)+84.5)<2;}
 button.onclick=()=>open();$('#rewardClose').onclick=()=>dialog.close();
 function update(ms,state){snapshot=state;const dt=last===null?0:Math.min((ms-last)/1000,.1);last=ms;
  if(state.x!==stationX||state.z!==stationZ){
   stationX=state.x;stationZ=state.z;near=null;let distance=2.8;
   for(const s of STATIONS){const d=Math.hypot(stationX-s.x,stationZ-s.z);if(d<distance){near=s.id;distance=d;}}
  }
  if(state.metPip)model.mark('meet-pip');if(state.collected)model.mark('find-crown');if(state.journeyCompleted)model.mark('great-journey');if(state.safariCompleted)model.mark('safari-complete');if(state.visitedVillage)model.mark('visit-'+state.visitedVillage);if(state.popcornCollected)model.mark('popcorn-pickup');if(state.circusCompleted)model.mark('circus-complete');
  const pinText=pinLabels[(state.collected?1:0)+model.pinCount()];
  if(pinLabel.textContent!==pinText)pinLabel.textContent=pinText;
  if(state.playing&&!document.hidden){if(near==='cafe'){dwell+=dt;if(dwell>=15)model.mark('rest');}else dwell=0;if(near==='fountain'&&state.night)model.mark('night-water');}
  if(ms-renderAt>500){renderAt=ms;
   if(dialog.open){
    if(renderSignature!==JSON.stringify([model.state(),current,near]))render();
    else renderHistory();
   }
   const label='Rewards · '+model.points()+' pts';
   if(button.textContent!==label)button.textContent=label;
  }
 }
 render();
 function guideTo(id){const s=STATIONS.find(s=>s.id===id);if(s)target={x:s.x,z:s.z,name:s.name+' rewards'};}
 return {roastedReturnPoint,roastedMenu,hasTaskClaim:model.hasTaskClaim,update,open,guideTo,fountainTime,stopFountain,recordSafariSighting:id=>model.mark('safari-sighting-'+id),completeSchool:()=>model.mark('school-pattern'),completeBridge:()=>model.mark('bridge-board'),completeRiverbend:()=>model.mark('riverbend-board'),completeGeneralStore:()=>model.mark('generalstore-board'),completeClubhouse:()=>model.mark('clubhouse-board'),completeProduce:()=>model.mark('produce-water'),recordEldergrove:id=>model.recordEldergrove(id),recordLibraryPage:id=>{if([0,1,2].includes(id))model.mark('library-page-'+id);},completeLibrary:()=>model.mark('library-read'),completeSquareWelcome:()=>model.mark('square-welcome'),completeOfficeIdea:()=>model.mark('office-idea'),recordBuildersPage:id=>{if([0,1,2].includes(id))model.mark('builders-page-'+id);},completeBuilders:()=>model.mark('builders-story'),clearGuide:()=>{target=null;},guideToPoint:point=>{target={...point};},get roastedOrder(){return model.mealView},get drink(){return drink},get near(){return near},get isOpen(){return dialog.open},get target(){return target},state:model.state};
}
