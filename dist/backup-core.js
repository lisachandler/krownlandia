import {STATIONS,createRewards,validClaimTime} from './rewards-core.js';
export const BACKUP_KEYS=['krownPin','krownlandia-rewards-v1','krownlandia-lounge-souvenirs-v1','krownlandia-neighbors-v1','krownlandia-home-v1','krownlandia-home-decor-v1','krownlandia-graphics-v1','krownlandia-visit-v1','krownlandia-school-pattern-v1'];
const homes=['meadow','harbor','woodland','eldergrove','riverbend'].flatMap(v=>[1,2,3].map(n=>v+'-'+n));
const lounges=STATIONS.map(s=>s.id).filter(id=>!['meadow','harbor','woodland','builders','eldergrove-homes','riverbend-homes'].includes(id));
export function parseBackup(text){
 if(typeof text!=='string'||text.length>100000)throw Error('Backup is too large.');
 const b=JSON.parse(text);if(b?.format!=='krownlandia-progress'||b.version!==1||!b.data||typeof b.data!=='object'||Array.isArray(b.data))throw Error('Choose a Krownlandia progress backup.');
 const data={};const check=(ok)=>{if(!ok)throw Error('This backup contains invalid park progress.');};
 for(const k of BACKUP_KEYS){if(k==='krownlandia-school-pattern-v1'&&!Object.hasOwn(b.data,k)){data[k]=null;continue;}check(Object.hasOwn(b.data,k));const raw=b.data[k];check(raw===null||typeof raw==='string');data[k]=raw;if(raw===null)continue;
  if(k==='krownPin'){check(['0','1'].includes(raw));continue;}
  if(k==='krownlandia-home-v1'){check(homes.includes(raw));continue;}
  if(k==='krownlandia-graphics-v1'){check(['detailed','balanced','lightweight'].includes(raw));continue;}
  const v=JSON.parse(raw);
  if(k==='krownlandia-school-pattern-v1'){check(Array.isArray(v)&&v.length===3&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=3));}
  else if(k==='krownlandia-lounge-souvenirs-v1'||k==='krownlandia-neighbors-v1'){const valid=k.includes('neighbors')?['meadow','harbor','woodland']:lounges;check(Array.isArray(v)&&v.every(id=>valid.includes(id))&&new Set(v).size===v.length);}
  else if(k==='krownlandia-home-decor-v1'){check(v&&typeof v==='object'&&!Array.isArray(v));for(const[id,d]of Object.entries(v)){check(homes.includes(id)&&d&&(d.porchLight===undefined||typeof d.porchLight==='boolean')&&['original','rose','ocean','forest','sunshine'].includes(d.palette)&&(d.souvenir===null||[...lounges,'village-welcome','builders-crown','alexandria-bookmark','eldergrove-leaf','safari-notebook','school-first-star'].includes(d.souvenir)));}}
  else if(k==='krownlandia-visit-v1'){check(v&&[v.x,v.z,v.yaw,v.pitch].every(Number.isFinite)&&v.x>=-61&&v.x<=53&&(v.x>=-53||v.z>=128)&&v.z>=-92&&v.z<=178&&Math.abs(v.yaw)<=Math.PI&&Math.abs(v.pitch)<=1.1&&typeof v.night==='boolean');check(v.directionsStopped===undefined||typeof v.directionsStopped==='boolean');const t=v.destination;check(t===undefined||t===null||(Number.isFinite(t.x)&&Number.isFinite(t.z)&&t.x>=-61&&t.x<=53&&(t.x>=-53||t.z>=128)&&t.z>=-92&&t.z<=178&&typeof t.name==='string'&&t.name.trim().length>0&&t.name.length<=160));}
  else if(k==='krownlandia-rewards-v1'){const claims=new Set([...STATIONS.flatMap(s=>[s.id+':arrival',s.id+':task']),'cafe:pin']),done=new Set([...STATIONS.map(s=>s.task.id),'coffee-order','roasted-order',...['giraffe','elephant','zebra','lion','hippo','flamingo'].map(id=>'safari-sighting-'+id),'library-page-0','library-page-1','library-page-2','builders-page-0','builders-page-1','builders-page-2','eldergrove-stop-tree','eldergrove-stop-craft','eldergrove-stop-herbs']);check(v&&Array.isArray(v.claims)&&v.claims.every(id=>claims.has(id))&&Array.isArray(v.done)&&v.done.every(id=>done.has(id)));if(v.claimTimes!==undefined){check(v.claimTimes&&typeof v.claimTimes==='object'&&!Array.isArray(v.claimTimes));for(const[id,time]of Object.entries(v.claimTimes))check(id!=='cafe:pin'&&claims.has(id)&&v.claims.includes(id)&&validClaimTime(time));}check(v.meal==null||(['Rainbow Roast','Mediterranean Roast','Harvest Roast'].includes(v.meal.name)&&['ready','carried'].includes(v.meal.status)));}
 }
 const st=createRewards({getItem:()=>data['krownlandia-rewards-v1'],setItem(){}}).state(),keepsakes=(['giraffe','elephant','zebra','lion','hippo','flamingo'].every(id=>st.done.includes('safari-sighting-'+id))?1:0)+(st.done.includes('school-pattern')?1:0)+(st.done.includes('eldergrove-trail')?1:0)+(st.done.includes('library-read')?1:0)+(st.done.includes('builders-story')?1:0)+(data.krownPin==='1'?1:0)+st.pins.length+JSON.parse(data['krownlandia-lounge-souvenirs-v1']||'[]').length+(JSON.parse(data['krownlandia-neighbors-v1']||'[]').length===3?1:0);
 const createdAt=typeof b.createdAt==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(b.createdAt)&&Number.isFinite(Date.parse(b.createdAt))?new Date(b.createdAt).toISOString():null;
 return {format:b.format,version:1,createdAt,data,summary:{points:st.points,keepsakes,home:data['krownlandia-home-v1']||'Not selected'}};
}
export function exportBackup(storage){return JSON.stringify({format:'krownlandia-progress',version:1,createdAt:new Date().toISOString(),data:Object.fromEntries(BACKUP_KEYS.map(k=>[k,storage.getItem(k)??null]))},null,2);}
export function restoreBackup(storage,backup){
 const checked=parseBackup(JSON.stringify(backup));
 const changes=BACKUP_KEYS.map(key=>({key,old:storage.getItem(key)??null,next:checked.data[key]})).filter(c=>c.old!==c.next);
 // Free space before growing other records, so the intermediate state need not exceed the final size.
 const delta=c=>(c.next===null?0:c.key.length+c.next.length)-(c.old===null?0:c.key.length+c.old.length);
 changes.sort((a,b)=>delta(a)-delta(b));
 const written=[],write=(k,v)=>v===null?storage.removeItem(k):storage.setItem(k,v);
 try{for(const c of changes){write(c.key,c.next);written.push(c);}}
 catch{let rollbackOK=true;for(const c of written.reverse())try{write(c.key,c.old);}catch{rollbackOK=false;}
  throw Error(rollbackOK?'Restore failed. Your previous progress was kept.':'Restore was interrupted and could not be fully undone. Keep your backup and retry when browser storage is available.');}
 return checked.summary;
}

const previewCategories=[
  ['krownPin','Founder’s Krown'],
  ['krownlandia-rewards-v1','Rewards, claims and activities'],
  ['krownlandia-lounge-souvenirs-v1','Lounge keepsakes'],
  ['krownlandia-neighbors-v1','Neighbor introductions'],
  ['krownlandia-home-v1','Home choice'],
  ['krownlandia-home-decor-v1','Home decor'],
  ['krownlandia-graphics-v1','Graphics setting'],
  ['krownlandia-school-pattern-v1','Magic School practice pattern']
 ];
export function describeBackupChanges(before,after){
 if(!before)return ['The current saved categories could not be compared.'];
 const rows=[];
 for(const [key,label] of previewCategories){
  if(before[key]!==after[key])rows.push(label+': '+(after[key]===null?'cleared':before[key]===null?'added':'replaced')+'.');
 }
 return rows.length?rows:['The other backed-up categories are unchanged.'];
}
