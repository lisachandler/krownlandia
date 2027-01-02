import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root=new URL('../dist/reports/',import.meta.url);
const villages=[['riverbend','Riverbend'],['whispering-pines','Whispering Pines'],['eldergrove','Eldergrove'],['stonehearth','Stonehearth']];
const categories={
 residential:['Residential','#ba8954',''],
 community:['Shared community place','#765b9d',''],
 'public-path':['Public walking route','#a66b00','2 1'],
 'protected-landscape':['Protected landscape','#357452',''],
 'community-shop':['Community or shop place','#765b9d',''],
 reserved:['Reserved / open space','#56777b',''],
};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pLink=p=>'<a href="'+p.village+'-land-plan.html#'+p.id+'">'+escape(p.label)+'</a>';
const load=v=>JSON.parse(readFileSync(new URL(v+'-parcels.json',root),'utf8'));
export function collect(catalogs){
 const ids=new Set(),parcels=[];
 for(const [village,name] of villages){
  const c=catalogs.find(c=>c.village===village);
  if(!c||c.schemaVersion!==1||c.status!=='planning-only'||!Array.isArray(c.parcels))throw Error('Invalid planning catalog: '+village);
  for(const p of c.parcels){
   if(!/^[a-z0-9-]+$/.test(p.id)||ids.has(p.id)||!Object.hasOwn(categories,p.category)||typeof p.label!=='string')throw Error('Invalid or duplicate planning record: '+p.id);
   if(p.bounds!==null&&(!Array.isArray(p.bounds)||p.bounds.length!==4||!p.bounds.every(Number.isFinite)||p.bounds[0]>=p.bounds[2]||p.bounds[1]>=p.bounds[3]))throw Error('Invalid bounds: '+p.id);
   if(p.bounds===null&&[p.approach,p.mapId,p.homeId].some(x=>x!==null))throw Error('Unlocated record contains assigned references: '+p.id);
   ids.add(p.id);
   // Deliberately consume only the public descriptive fields.
   parcels.push({village,name,id:p.id,label:p.label,category:p.category,bounds:p.bounds});
  }
 }
 return parcels;
}
export function overlaps(parcels){
 const located=parcels.filter(p=>p.bounds!==null),pairs=[];
 for(let i=0;i<located.length;i++)for(let j=i+1;j<located.length;j++){
  const a=located[i],b=located[j],[x,z,X,Z]=a.bounds,[u,t,U,T]=b.bounds;
  if(Math.min(X,U)>Math.max(x,u)&&Math.min(Z,T)>Math.max(z,t))pairs.push([a,b]);
 }
 return pairs;
}
export function render(parcels){
 const located=parcels.filter(p=>p.bounds!==null),unlocated=parcels.filter(p=>p.bounds===null),pairs=overlaps(parcels);
 const xs=located.flatMap(p=>[p.bounds[0],p.bounds[2]]),zs=located.flatMap(p=>[p.bounds[1],p.bounds[3]]);
 const x0=Math.floor(Math.min(...xs))-5,z0=Math.floor(Math.min(...zs))-5,x1=Math.ceil(Math.max(...xs))+5,z1=Math.ceil(Math.max(...zs))+5;
 const rect=p=>{const [x,z,X,Z]=p.bounds,[,color,dash]=categories[p.category];return '<rect x="'+x+'" y="'+z+'" width="'+(X-x)+'" height="'+(Z-z)+'" fill="'+color+'" fill-opacity=".32" stroke="'+color+'" stroke-width=".5"'+(dash?' stroke-dasharray="'+dash+'"':'')+'><title>'+escape(p.name+' · '+p.label)+'</title></rect>';};
 const legend=Object.entries(categories).filter(([k])=>located.some(p=>p.category===k)).map(([k,[name,color]])=>'<li><span class="swatch" style="background:'+color+'" aria-hidden="true"></span>'+name+'</li>').join('');
 const grouped=villages.map(([v,n])=>{const q=located.filter(p=>p.village===v);return '<section aria-labelledby="'+v+'"><h3 id="'+v+'">'+n+' · '+q.length+' located</h3><ul>'+q.map(p=>'<li>'+pLink(p)+' — '+categories[p.category][0]+'<br><code>'+p.id+'</code> · x '+p.bounds[0]+' to '+p.bounds[2]+', z '+p.bounds[1]+' to '+p.bounds[3]+'</li>').join('')+'</ul></section>';}).join('');
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Village land planning overview · Krownlandia</title>
<style>:root{color-scheme:light;background:#f5f0e4;color:#25362c;font:100%/1.6 system-ui,sans-serif}body{margin:0}main{max-width:54rem;margin:auto;padding:2rem 1.2rem 3rem}h1,h2,h3{line-height:1.2}a{color:#055576;text-underline-offset:.2em}a:focus-visible,summary:focus-visible{outline:3px solid #945312;outline-offset:3px}aside{border-left:4px solid #927343;padding:.5rem 1rem;background:#fff9ea}figure{margin:1.5rem 0}svg{width:100%;height:auto;display:block;background:#fffaf0;border:1px solid #b9ae98}figcaption{margin:.6rem 0}.legend{display:flex;flex-wrap:wrap;gap:.3rem 1rem;list-style:none;padding:0}.swatch{display:inline-block;width:.9em;height:.9em;margin-right:.4em;border:1px solid #25362c;vertical-align:baseline}li{margin:.5rem 0}code{overflow-wrap:anywhere}summary{cursor:pointer;font-weight:bold;padding:.5rem 0}@media print{:root{background:white}main{padding:0}}</style></head><body><main>
<h1>Village land planning overview</h1>
<p>Compare the four existing planning catalogs before sketching a new community place. The original village inventory and historical map provide inspiration; these rectangles come from the current prototype, not surveyed historical land boundaries.</p>
<aside><b>Planning only.</b> ${parcels.length} stable catalog records · ${located.length} existing envelopes · ${unlocated.length} unlocated ideas. No record assigns land, reserves a plot, establishes ownership or permits building. Existing routes, homes and protected landscapes take precedence. The diagram is not a walking map.</aside>
<p><a href="yet-to-build.html#community-land-participation">Community land roadmap</a> · <a href="creator-place-design.html#worksheet">Draft a potential place (worksheet)</a></p>
<figure><svg viewBox="${x0} ${z0} ${x1-x0} ${z1-z0}" role="img" aria-labelledby="map-title map-description"><title id="map-title">Located planning envelopes in shared prototype x/z coordinates</title><desc id="map-description">Rectangles for existing homes, shared places, public routes and protected landscape. The detailed text list below gives every location, category and coordinate. Increasing x is right and increasing z is down. No unlocated ideas are drawn.</desc>${located.map(rect).join('')}</svg><figcaption>Indicative envelopes in prototype x/z coordinates. Right increases x; down increases z. Overlaps are shown transparently, and uncovered space has not been surveyed or designated available.</figcaption><ul class="legend" aria-label="Map categories">${legend}</ul></figure>
<h2>Existing envelopes: detailed text alternative</h2>
<p>Open a named entry to read its existing approach and preservation notes in its own village catalog.</p>${grouped}
<h2>Unlocated planning ideas</h2>
<p>These are possible future categories only. They have no assigned coordinates, approach, owner or current route. A candidate needs a new site survey and review.</p><ul>${unlocated.map(p=>'<li>'+p.name+' · '+pLink(p)+' — '+categories[p.category][0]+'<br><code>'+p.id+'</code></li>').join('')}</ul>
<h2>Review intersecting planning envelopes</h2><p>${pairs.length} pairs have a positive-area rectangle intersection. This is a planning review aid, not a collision test, claim of conflict or survey of walkability. Public routes may overlap home approach envelopes and protected landscape may overlap shared places. Touching edges are not counted. Preserve current geometry and require a separate survey before changing anything.</p>
<details><summary>Read all ${pairs.length} envelope intersections</summary><ul>${pairs.map(([a,b])=>'<li>'+pLink(a)+' and '+pLink(b)+(a.village!==b.village?' · across village catalogs':'')+'</li>').join('')}</ul></details>
<p>Historical map credits and original descriptions remain in each village catalog. No raw source ownership records are included. <a href="yet-to-build.html#community-land-participation">Return to the community land roadmap</a>.</p>
</main></body></html>
`;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const output=render(collect(villages.map(([v])=>load(v))));
 const target=new URL('village-land-overview.html',root);
 if(process.argv.includes('--check')){
  if(readFileSync(target,'utf8')!==output)throw Error('Land overview is stale; regenerate before release');
  console.log('PASS: land overview matches all four current catalogs');
 }else writeFileSync(target,output);
}
