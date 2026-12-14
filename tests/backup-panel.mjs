import assert from 'node:assert/strict';
import {installBackup} from '../dist/backup.js';
import {exportBackup} from '../dist/backup-core.js';
const nodes=new Map();
function el(){return {children:[],events:{},open:false,set id(v){nodes.set('#'+v,this)},append(...v){this.children.push(...v)},replaceChildren(...v){this.children=v},setAttribute(){},addEventListener(n,f){this.events[n]=f},showModal(){this.open=true},close(){this.open=false;this.events.close?.()}};}
globalThis.document={head:el(),body:el(),createElement:el,querySelector(s){if(!nodes.has(s))nodes.set(s,el());return nodes.get(s)}};
const values=new Map([['krownPin','1'],['krownlandia-home-v1','meadow-1'],['krownlandia-rewards-v1',JSON.stringify({claims:['gate:arrival'],done:[]})]]);
globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
let reloads=0;installBackup({pause(){},beforeExport(){},reload:()=>reloads++});
const $=s=>document.querySelector(s),open=()=>$('#backupButton').onclick(),pick=async text=>{$('#backupFile').files=[{size:text.length,text:async()=>text}];await $('#backupFile').onchange();};
const current=exportBackup(localStorage),empty=exportBackup({getItem:()=>null});open();assert($('#backupCurrent').textContent.includes('10 points · 1 keepsakes · Home: meadow-1'));const prior=JSON.stringify([...values]);await pick(empty);assert($('#backupStatus').textContent.includes('fewer points or keepsakes'));assert(!$('#backupRestore').hidden);assert.equal(JSON.stringify([...values]),prior);$('#backupClose').onclick();$('#backupRestore').onclick();assert.equal(reloads,0);assert.equal(JSON.stringify([...values]),prior);
open();let rejectOld;$('#backupFile').files=[{size:10,text:()=>new Promise((resolve,reject)=>rejectOld=reject)}];const slow=$('#backupFile').onchange();assert($('#backupStatus').textContent.includes('Reading'));await pick(current);const message=$('#backupStatus').textContent;rejectOld(Error('late failure'));await slow;assert.equal($('#backupStatus').textContent,message);assert(!$('#backupRestore').hidden);
let resolveOld;$('#backupFile').files=[{size:10,text:()=>new Promise(resolve=>resolveOld=resolve)}];const late=$('#backupFile').onchange();await pick('{bad');resolveOld(empty);await late;assert($('#backupRestore').hidden);assert($('#backupStatus').textContent.includes('not changed'));assert.equal(JSON.stringify([...values]),prior);
await pick(empty);$('#backupMenu').close();$('#backupRestore').onclick();assert.equal(reloads,0);open();await pick(empty);$('#backupRestore').onclick();assert.equal(reloads,1);assert.equal(values.size,0);assert($('#backupRestore').hidden);
open();const dated={...JSON.parse(current),createdAt:'2026-10-22T19:00:00.000Z'};await pick(JSON.stringify(dated));assert($('#backupStatus').textContent.includes(new Date(dated.createdAt).toLocaleString()));assert($('#backupStatus').textContent.includes('your local time'));
for(const createdAt of [undefined,null,'invalid',42]){await pick(JSON.stringify({...dated,createdAt}));assert($('#backupStatus').textContent.includes('creation time is unavailable'));assert(!$('#backupRestore').hidden);}
assert.equal(values.size,0,'date previews do not restore progress');
let downloaded=null,blob=null;const createElement=document.createElement;
document.createElement=tag=>{const node=createElement(tag);node.click=()=>{downloaded=node.download;};node.remove=()=>{};return node;};
URL.createObjectURL=value=>{blob=value;return 'blob:backup';};URL.revokeObjectURL=()=>{};globalThis.setTimeout=()=>0;
// Downloading a safety copy must leave the selected file and warning in view.
values.set('krownPin','1');await pick(empty);
const restoreWarning=$('#backupStatus').textContent, original=JSON.stringify([...values]);
assert.match(restoreWarning,/fewer points or keepsakes/);
$('#backupDownload').onclick();const exported=JSON.parse(await blob.text());
assert.equal(downloaded,'krownlandia-progress-'+exported.createdAt.replace(/[:.]/g,'-')+'.json');
assert.match($('#backupDownloadStatus').textContent,/download started/);
assert.equal($('#backupStatus').textContent,restoreWarning);
assert(!$('#backupRestore').hidden);
const makeUrl=URL.createObjectURL;
URL.createObjectURL=()=>{throw Error('Download unavailable');};
$('#backupDownload').onclick();URL.createObjectURL=makeUrl;
assert.match($('#backupDownloadStatus').textContent,/Could not create a backup/);
assert.equal($('#backupStatus').textContent,restoreWarning);
assert(!$('#backupRestore').hidden);
assert.equal(JSON.stringify([...values]),original);
$('#backupClose').onclick();open();assert.equal($('#backupDownloadStatus').textContent,'');
values.delete('krownPin');
console.log('PASS: backup comparison, date previews and legacy dates, read-only preview, stale read isolation and explicit restore.');
// A repeated open request must preserve a selected file and an active read.
open();await pick(current);const selectedMessage=$('#backupStatus').textContent;open();assert.equal($('#backupStatus').textContent,selectedMessage);assert(!$('#backupRestore').hidden);
let resolveReading;$('#backupFile').files=[{size:10,text:()=>new Promise(resolve=>resolveReading=resolve)}];const reading=$('#backupFile').onchange();open();assert($('#backupStatus').textContent.includes('Reading'));resolveReading(current);await reading;assert(!$('#backupRestore').hidden);
const beforeGuard=JSON.stringify([...values]),beforeReloads=reloads;
$('#backupRestore').disabled=true;$('#backupRestore').onclick();assert.equal(reloads,beforeReloads);assert.equal(JSON.stringify([...values]),beforeGuard);$('#backupRestore').disabled=false;
$('#backupClose').disabled=true;$('#backupClose').onclick();assert($('#backupMenu').open);$('#backupClose').disabled=false;
blob=null;$('#backupDownload').disabled=true;$('#backupDownload').onclick();assert.equal(blob,null);$('#backupDownload').disabled=false;
let reads=0;$('#backupFile').disabled=true;$('#backupFile').files=[{size:1,text:async()=>{reads++;return empty;}}];await $('#backupFile').onchange();assert.equal(reads,0);assert(!$('#backupRestore').hidden);$('#backupFile').disabled=false;
$('#backupClose').onclick();const closedMessage=$('#backupStatus').textContent;$('#backupDownload').onclick();await $('#backupFile').onchange();$('#backupRestore').onclick();$('#backupClose').onclick();assert.equal(reads,0);assert.equal(blob,null);assert.equal(reloads,beforeReloads);assert.equal(JSON.stringify([...values]),beforeGuard);assert.equal($('#backupStatus').textContent,closedMessage);
$('#backupButton').disabled=true;open();assert(!$('#backupMenu').open);$('#backupButton').disabled=false;open();assert($('#backupMenu').open);assert($('#backupRestore').hidden);assert.equal($('#backupStatus').textContent,'');await pick(current);$('#backupRestore').onclick();assert.equal(reloads,beforeReloads+1);
console.log('PASS: repeated opening preserves file preview and pending read; disabled/closed actions are inert; fresh opening resets review and explicit restore still works.');

// Another tab can change meaningful saved values while this dialog is open.
open();await pick(empty);
const managedRewards='krownlandia-rewards-v1',managedHome='krownlandia-home-v1',visit='krownlandia-visit-v1';
values.set(managedRewards,JSON.stringify({claims:['gate:arrival','gate:task'],done:[]}));
values.set(managedHome,'meadow-2');
const different=JSON.stringify([...values]),reviewCount=reloads;
$('#backupRestore').onclick();
assert.equal(reloads,reviewCount);
assert.equal(JSON.stringify([...values]),different,'first confirmation never writes over a stale preview');
assert.match($('#backupStatus').textContent,/changed since this preview/);
assert.match($('#backupCurrent').textContent,/Home: meadow-2/);
assert(!$('#backupRestore').hidden);
values.set(managedHome,'meadow-3');
$('#backupRestore').onclick();assert.equal(reloads,reviewCount);assert.match($('#backupCurrent').textContent,/Home: meadow-3/);
values.set(visit,'{"x":0,"z":30}'); // regular position saves do not invalidate the refreshed review
$('#backupRestore').onclick();assert.equal(reloads,reviewCount+1);assert.equal(values.size,0);
console.log('PASS: changed saved progress updates the comparison without writing; repeated changes require review, and automatic visit saves do not block confirmation.');

// Equal counts can hide changes to settings, decor, and partially completed practice.
const graphics='krownlandia-graphics-v1',decor='krownlandia-home-decor-v1',pattern='krownlandia-school-pattern-v1';
values.set(graphics,'balanced');values.set(pattern,'[1,2,3]');
const older=JSON.parse(exportBackup(localStorage));
older.data[graphics]='lightweight';
older.data[decor]='{"meadow-1":{"palette":"ocean","souvenir":null}}';
delete older.data[pattern];
open();await pick(JSON.stringify(older));
const details=$('#backupChanges'),displayed=()=>$('#backupChangesList').children.map(n=>n.textContent);
assert(!details.hidden&&!details.open);
assert.deepEqual(displayed(),['Home decor: added.','Graphics setting: replaced.','Magic School practice pattern: cleared.']);
assert.equal(values.get(graphics),'balanced');assert.equal(values.get(pattern),'[1,2,3]');
details.open=true;values.set(graphics,'lightweight');
const rereviewReloads=reloads;
$('#backupRestore').onclick();
assert.equal(reloads,rereviewReloads);
assert(details.open);assert.deepEqual(displayed(),['Home decor: added.','Magic School practice pattern: cleared.']);
assert.equal(values.get(decor),undefined,'refreshing the review does not restore');
await pick('{bad');assert(details.hidden&&!details.open);assert.deepEqual(displayed(),[]);
await pick(exportBackup(localStorage));assert.deepEqual(displayed(),['The other backed-up categories are unchanged.']);
$('#backupClose').onclick();assert(details.hidden);
console.log('PASS: optional backup change list distinguishes added, replaced and cleared records, handles legacy files, refreshes before writes, and resets on invalid input and close.');
