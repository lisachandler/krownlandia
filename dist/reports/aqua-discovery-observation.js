const cards=[
 {id:'a',outline:'round',surface:'plain'},
 {id:'b',outline:'round',surface:'striped'},
 {id:'c',outline:'long',surface:'plain'},
 {id:'d',outline:'long',surface:'striped'}
];
const cases=new Map([
 ['outline',{outline:'round',clue:'Round outline. Surface markings are hidden.',why:'A and B are both round; the surface is unknown.'}],
 ['markings',{surface:'striped',clue:'Striped surface. Outline is hidden.',why:'B and D both have stripes; the outline is unknown.'}],
 ['both',{outline:'long',surface:'plain',clue:'Long outline and plain surface.',why:'C is the only long, plain card.'}],
 ['outside',{outline:'triangular',clue:'Triangular outline. Surface markings are hidden.',why:'No card in this set is triangular. This tells us nothing about objects outside the set.'}]
]);
export function checkObservation(key,choices){
 const item=cases.get(key),allowed=['a','b','c','d','none'];
 if(!item||!Array.isArray(choices)||choices.some(c=>!allowed.includes(c))||new Set(choices).size!==choices.length)return null;
 const matches=cards.filter(c=>(!item.outline||c.outline===item.outline)&&(!item.surface||c.surface===item.surface)).map(c=>c.id);
 const expected=matches.length?matches:['none'];
 const complete=choices.length===expected.length&&choices.every(c=>expected.includes(c));
 return {complete,expected,why:item.why};
}
const get=id=>document.getElementById(id);
const panel=get('aqua-practice'),select=get('aqua-case'),clue=get('aqua-clue'),result=get('aqua-result');
const ids=['a','b','c','d','none'],inputs=ids.map(id=>get('aqua-'+id));
function clearChoices(){inputs.forEach(n=>n.checked=false);result.textContent='';}
function showCase(){clue.textContent=cases.get(select.value)?.clue??'Choose an observation.';clearChoices();}
select.addEventListener('change',()=>{if(panel.open)showCase();});
inputs.forEach(n=>n.addEventListener('change',()=>{if(panel.open)result.textContent='';}));
get('aqua-check').addEventListener('click',()=>{
 if(!panel.open)return;
 const choices=ids.filter((_,i)=>inputs[i].checked);
 if(!choices.length){result.textContent='Choose at least one card or None of these cards.';return;}
 if(choices.includes('none')&&choices.length>1){result.textContent='Choose cards or None of these cards, not both.';return;}
 const check=checkObservation(select.value,choices);
 if(!check){result.textContent='Choose an observation.';return;}
 if(check.complete){result.textContent='That matches the evidence. '+check.why;return;}
 const wrong=choices.filter(c=>!check.expected.includes(c)),missing=check.expected.filter(c=>!choices.includes(c));
 result.textContent='Try again. '+(wrong.length?'At least one choice does not fit. ':'')+(missing.length?'Consider whether another possibility fits.':'');
});
function reset(){select.value='outline';showCase();}
get('aqua-reset').addEventListener('click',()=>{if(panel.open){reset();select.focus();}});
panel.addEventListener('toggle',()=>{if(!panel.open)reset();});
reset();panel.hidden=false;
