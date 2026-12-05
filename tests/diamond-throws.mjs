import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync('dist/reports/diamond-throws.html','utf8');
const rows=[...page.matchAll(/<tr><th scope="row">([ABC])<\/th><td>(First|Second)<\/td><td>(\d+)<\/td><td>(\d+)<\/td><\/tr>/g)].map(m=>({cells:m.slice(1).map(textContent=>({textContent}))}));
assert.equal(rows.length,6);
const nodes=new Map();
globalThis.document={
  querySelectorAll:()=>rows,
  getElementById(id){assert(page.includes('id="'+id+'"'));if(!nodes.has(id))nodes.set(id,{open:false,hidden:true,value:'A',checked:false,textContent:'',addEventListener(name,fn){this[name]=fn;}});return nodes.get(id);}
};
Object.defineProperty(globalThis,'localStorage',{get(){assert.fail('practice does not use storage');}});
await import('../dist/reports/diamond-throws.js');
const get=id=>nodes.get('throw-'+id),panel=get('practice'),result=get('result'),play=get('play'),delay=get('delay');
get('first').click();assert.equal(result.textContent,'');assert(!panel.hidden&&!panel.open);
panel.open=true;
for(const [key,expected] of [['A',[/1 beat late/,/1 beat early/,/2 beats late/,/Tie: safe/]],['B',[/1 beat early/,/Tie: safe/,/Tie: safe/,/1 beat late/]],['C',[/1 beat early/,/2 beats early/,/Tie: safe/,/1 beat early/]]]){
 play.value=key;play.change();assert.equal(result.textContent,'');
 let index=0;
 for(const slow of [false,true]){
  delay.checked=slow;delay.change();assert.equal(result.textContent,'');
  for(const base of ['first','second']){
   get(base).click();
   assert(result.textContent.startsWith('Play '+key+', '+base+' base.'));
   assert.match(result.textContent,expected[index++]);
  }
 }
}
panel.open=false;panel.toggle();assert.equal(play.value,'A');assert(!delay.checked);assert.equal(result.textContent,'');
console.log('PASS: all 12 throw outcomes, tie-is-safe rule, and optional no-storage practice.');
