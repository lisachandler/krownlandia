import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../dist/reports/arts-sampler.html',import.meta.url),'utf8');
const content=html.split('<ol id="fountain-patterns">')[1].split('</ol>')[0];
const patterns=[...content.matchAll(/<li><b>([^:]+):<\/b> ([^<]+)/g)].map(([,name,description])=>({name,description}));
function element(){
  const listeners={};
  return {children:[],addEventListener(type,action){listeners[type]=action;},
    fire(type){listeners[type]();},replaceChildren(...rows){this.children=rows;}};
}
const nodes=Object.fromEntries(['editor','opening','preview','order','swap','patterns'].map(s=>['fountain-'+s,element()]));
const n=name=>nodes['fountain-'+name];
n('editor').hidden=true;n('editor').open=false;n('opening').value='0';
n('patterns').children=patterns.map(({name,description})=>({textContent:name+': '+description,querySelector:()=>({textContent:name+':'})}));
globalThis.document={getElementById:id=>nodes[id],createElement:element};
await import('../dist/reports/fountain-editor.js');
assert.equal(n('editor').hidden,false);
const initial=n('order').textContent;n('swap').fire('click');assert.equal(n('order').textContent,initial);
const seen=new Set();
n('editor').open=true;
for(let i=0;i<3;i++){
 n('opening').value=String(i);n('opening').fire('change');
 for(let j=0;j<2;j++){
  const lines=n('preview').children.map(node=>node.textContent);
  assert.equal(lines[0],n('patterns').children[i].textContent);
  assert.deepEqual([...lines].sort(),n('patterns').children.map(node=>node.textContent).sort());
  assert(n('order').textContent.endsWith('Ends with '+lines[2].split(':')[0]+'.'));
  seen.add(lines.join('|'));n('swap').fire('click');
 }
}
assert.equal(seen.size,6);
n('editor').open=false;n('editor').fire('toggle');
assert.equal(n('order').textContent,initial);assert.equal(n('opening').value,'0');
console.log('PASS: six score orders use the published descriptions, announce the ending and reset on close.');
