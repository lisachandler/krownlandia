import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync('dist/reports/reading-shelf.html','utf8');
const nodes=new Map();
const mock=(name='')=>({
 name,hidden:false,handlers:{},textContent:'',value:'',
 addEventListener(type,fn){this.handlers[type]=fn;},
 fire(type,event={}){this.handlers[type](event);},
 focus(){document.activeElement=this;},
});
for(const id of ['shelfSearch','shelfQuery','shelfClear','shelfSearchStatus']){
 assert(page.includes('id="'+id+'"'));nodes.set(id,mock(id));
}
const groups=Array.from(page.matchAll(/<section aria-labelledby="([^"]+)"><h2 id="\1">[^<]+<\/h2>\s*<ul>([\s\S]*?)<\/ul>/g),([,id,body])=>{
 const list=Array.from(body.matchAll(/<li(?: data-idea="([^"]+)")?><a href="([^"]+)">([^<]+)<\/a>([^<]+)<\/li>/g),([,idea,file,title,description])=>({
  ...mock(title),dataset:{idea},textContent:title+description,querySelector:()=>nodeByFile.get(file),
 }));
 const section={...mock(id),querySelectorAll:()=>list};
 nodes.set(id,{parentElement:section});
 return {...mock(id),hash:'#'+id,parentElement:mock(),section,list};
});
const nodeByFile=new Map(Array.from(page.matchAll(/<li(?: data-idea="[^"]+")?><a href="([^"#]+\.html)">([^<]+)<\/a>/g),([,file,title])=>[file,mock(title)]));
globalThis.document={getElementById:id=>nodes.get(id),querySelectorAll:()=>groups,activeElement:null};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('Shelf must not touch visitor storage');}});
globalThis.fetch=()=>{throw Error('Shelf must not send queries');};
const [search,query,clear,status]=[...nodes.values()];
search.hidden=true;search.open=false;
await import('../dist/reports/reading-shelf.js');
const rows=groups.flatMap(x=>x.list);
const visible=()=>rows.filter(x=>!x.hidden).map(x=>x.name);
assert.equal(visible().length,43);assert(!search.hidden&&!search.open);assert.equal(status.textContent,'');
search.open=true;search.fire('toggle');
function type(value,opts={}){query.value=value;query.focus();query.fire('input',opts);}
type('MÉADOW weaving');
assert.deepEqual(visible(),['Village Craft Guide'],'Meadowbrook weaving is listed in the craft guide');
type('MÉADOW market');
assert.deepEqual(visible(),['Village Craft Guide']);
assert.equal(status.textContent,'1 match.');
assert.equal(document.activeElement,query);
let prevented=false;
query.fire('keydown',{key:'Enter',preventDefault(){prevented=true;}});
assert(prevented);assert.equal(document.activeElement,nodeByFile.get('village-craft-guide.html'));
type('socc',{isComposing:true});
assert.deepEqual(visible(),['Village Craft Guide']);
query.fire('compositionend');
assert.deepEqual(visible(),['Passing Lanes']);
type('still-water reflection');assert.deepEqual(visible(),['Three ways to notice water']);
type('evening firefly');assert.deepEqual(visible(),['Evening Lights Walk']);
type('history garden origins');assert.deepEqual(visible(),['Making of Krownlandia']);
type('architects parade');assert.deepEqual(visible(),['Architects Day: Design a welcome']);
type('baseball');assert.deepEqual(visible(),['Choose the throw']);
for(const [query,matches] of [
 ['Concert Hall',['Rhythm Sampler']],
 ['museum new clue',['Labels for an imaginary house museum']],
 ['BASEBALL stadium',['Choose the throw']],
 ['Loreto’s Pizzeria',['Share a pizza']],
 ['rays bikes',['Pick a bike route']],
 ['krown moon tower',['Three views of an imagined Moon Tower']],
 ['mystical creatures',['Make-believe field notes']],
 ['nature reserve cryptids',['Plan a quiet reserve visit']],
 ['Krownlandia Book Store',['A bench for the story']],
 ['Green World Park',['Plan a green corner']],
 ['bench access check',['Plan a green corner']],
 ['Magical Gardens',['Gallery Sampler','Evening Lights Walk']],
 ['Statistics Research Center',['Compare two wait times']],
 ['Mary’s Ice Cream Shop',['Make two ice cream flights']],
 ['Poll Voting',['A choice for the square']],
 ['Sketchpad',['Arts Sampler']],
 ['Lisas Sticker Shop',['Make a sticker strip']],
]){
 type(query);assert.deepEqual(visible(),matches,query);
}
type('Concert Hall concert tickets');assert.deepEqual(visible(),[]);
type('eldergrove timber');assert.deepEqual(visible(),['Eldergrove Discovery Walk']);
clear.fire('click');assert.equal(query.value,'');assert.equal(status.textContent,'');assert.equal(visible().length,43);
type('imaginary');
assert(visible().length>1);assert.equal(status.textContent,visible().length+' matches.');
type('unmatched');
assert.equal(visible().length,0);assert(groups.every(g=>g.parentElement.hidden&&g.section.hidden));assert.match(status.textContent,/No matches/);
search.open=false;search.fire('toggle');
assert.equal(visible().length,43);assert(groups.every(g=>!g.parentElement.hidden&&!g.section.hidden));assert.equal(query.value,'');
assert.match(page,/@media print\{[^}]+\}main>section\[hidden\]\{display:block\}main>section li\[hidden\]\{display:list-item\}/);
console.log('PASS: optional shelf filter keeps reading order and no-script content; partial/multiple terms, status, composition, focus, clearing and closing work without storage or network.');
