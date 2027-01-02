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
const nodeByFile=new Map(Array.from(page.matchAll(/<li(?: data-idea="[^"]+")?><a href="([^"#]+\.html(?:#[^"]+)?)">([^<]+)<\/a>/g),([,file,title])=>[file,mock(title)]));
globalThis.document={getElementById:id=>nodes.get(id),querySelectorAll:()=>groups,activeElement:null};
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('Shelf must not touch visitor storage');}});
globalThis.fetch=()=>{throw Error('Shelf must not send queries');};
const [search,query,clear,status]=[...nodes.values()];
search.hidden=true;search.open=false;
await import('../dist/reports/reading-shelf.js');
const rows=groups.flatMap(x=>x.list);
const visible=()=>rows.filter(x=>!x.hidden).map(x=>x.name);
assert.equal(visible().length,69);assert(!search.hidden&&!search.open);assert.equal(status.textContent,'');
search.open=true;search.fire('toggle');
function type(value,opts={}){query.value=value;query.focus();query.fire('input',opts);}
type('transformer cart');assert.deepEqual(visible(),['Build a model delivery cart']);
type('MÉADOW weaving');
assert.deepEqual(visible(),['Meadowbrook weaving'],'Meadowbrook weaving opens its own section');
type('MÉADOW market');
assert.deepEqual(visible(),['Meadowbrook market table']);
assert.equal(status.textContent,'1 match.');
assert.equal(document.activeElement,query);
let prevented=false;
query.fire('keydown',{key:'Enter',preventDefault(){prevented=true;}});
assert(prevented);assert.equal(document.activeElement,nodeByFile.get('village-craft-guide.html#meadowbrook-market'));
type('socc',{isComposing:true});
assert.deepEqual(visible(),['Meadowbrook market table']);
query.fire('compositionend');
assert.deepEqual(visible(),['Passing Lanes']);
type('still-water reflection');assert.deepEqual(visible(),['Three ways to notice water']);
type('evening firefly');assert.deepEqual(visible(),['Evening Lights Walk']);
type('history garden origins');assert.deepEqual(visible(),['Making of Krownlandia']);
type('architects parade');assert.deepEqual(visible(),['Architects Day: Design a welcome']);
type('baseball');assert.deepEqual(visible(),['Choose the throw']);
for(const [query,matches] of [
 ['Dog Park',['Design a dog park walk']],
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
 ['Pet Emporium',['Plan a Pet Emporium display']],
 ['Aqua Discovery',['Look closer at the water']],
 ['Magical Gardens',['Gallery Sampler','Evening Lights Walk']],
 ['Statistics Research Center',['Compare two wait times']],
 ['Mary’s Ice Cream Shop',['Make two ice cream flights']],
 ['Poll Voting',['A choice for the square']],
 ['Sketchpad',['Make a miniature sketch']],
 ['Lisas Sticker Shop',['Make a sticker strip']],
]){
 type(query);assert.deepEqual(visible(),matches,query);
}
type('Concert Hall concert tickets');assert.deepEqual(visible(),[]);
for(const [query,title,path] of [
 ['riverbend pottery','Riverbend pottery','village-craft-guide.html#riverbend-pottery'],
 ['stonehearth arch','Stonehearth model arch','village-craft-guide.html#stonehearth-arch'],
 ['eldergrove plaque','Eldergrove wooden plaques','village-craft-guide.html#eldergrove'],
 ['whispering pines inlay','Whispering Pines pinewood inlay','village-craft-guide.html#whispering-pines'],
 ['dancing fountain','Rearrange a fountain score','arts-sampler.html#fountain-score'],
 ['light across riverbend','A Light Across Riverbend','arts-sampler.html#light-across-riverbend'],
]){
 type(query);assert.deepEqual(visible(),[title]);queryNodeEnter();assert.equal(document.activeElement,nodeByFile.get(path));
}
function queryNodeEnter(){query.fire('keydown',{key:'Enter',preventDefault(){}});}
const deepLinks=[...nodeByFile.keys()].filter(path=>path.includes('#'));
assert.equal(deepLinks.length,22);
for(const link of deepLinks){const [file,anchor]=link.split('#');assert(readFileSync('dist/reports/'+file,'utf8').includes('id="'+anchor+'"'),link);}
type('eldergrove timber');assert.deepEqual(visible(),['Eldergrove Discovery Walk']);
clear.fire('click');assert.equal(query.value,'');assert.equal(status.textContent,'');assert.equal(visible().length,69);
type('imaginary');
assert(visible().length>1);assert.equal(status.textContent,visible().length+' matches.');
type('unmatched');
assert.equal(visible().length,0);assert(groups.every(g=>g.parentElement.hidden&&g.section.hidden));assert.match(status.textContent,/No matches/);
search.open=false;search.fire('toggle');
assert.equal(visible().length,69);assert(groups.every(g=>!g.parentElement.hidden&&!g.section.hidden));assert.equal(query.value,'');
assert.match(page,/@media print\{[^}]+\}main>section\[hidden\]\{display:block\}main>section li\[hidden\]\{display:list-item\}/);
console.log('PASS: optional shelf filter keeps reading order and no-script content; partial/multiple terms, status, composition, focus, clearing and closing work without storage or network.');
