const groups=new Map([['food',{name:'Food',width:3}],['toys',{name:'Toys',width:4}],['supplies',{name:'Supplies',width:5}]]);
const plans=new Map([['A',[3,4,5]],['B',[5,4,4]]]);
const names=['Top','Middle','Bottom'];
export function checkDisplay(plan,choices){
 const capacity=plans.get(plan);
 if(!capacity||!Array.isArray(choices)||choices.length!==3||choices.some(c=>c!==''&&!groups.has(c)))return null;
 const shelves=choices.map((choice,i)=>{
  const group=groups.get(choice);
  return {name:names[i],group:group?.name??'Empty',width:group?.width??0,capacity:capacity[i],fits:!!group&&group.width<=capacity[i]};
 });
 const filled=choices.every(Boolean),unique=new Set(choices.filter(Boolean)).size===3;
 return {shelves,filled,unique,complete:filled&&unique&&shelves.every(s=>s.fits)};
}
const get=id=>document.getElementById(id),panel=get('emporium-practice'),plan=get('emporium-plan');
const inputs=names.map(n=>get('emporium-'+n.toLowerCase())),reads=names.map(n=>get('emporium-'+n.toLowerCase()+'-read')),status=get('shelf-result');
function readShelf(s){return s.group==='Empty'?'Empty · capacity '+s.capacity+' units':s.group+' · '+s.width+' of '+s.capacity+' units · '+(s.fits?'fits':'too wide');}
function render(){
 const result=checkDisplay(plan.value,inputs.map(n=>n.value));
 reads.forEach((n,i)=>{n.textContent=result?readShelf(result.shelves[i]):'Choose a valid shelf plan.';});
 status.textContent='';
 return result;
}
function reset(){plan.value='A';inputs.forEach(n=>n.value='');render();}
for(const n of [plan,...inputs])n.addEventListener('change',()=>{if(panel.open)render();});
get('emporium-check').addEventListener('click',()=>{
 if(!panel.open)return;
 const result=render();if(!result){status.textContent='Choose a valid shelf plan.';return;}
 status.textContent=(result.complete?'Display fits!':'Try another arrangement.')+
  ' '+result.shelves.map(s=>s.name+': '+readShelf(s)).join('. ')+'. '+
  (!result.filled?'Fill all three shelves.':!result.unique?'Use each group exactly once.':result.complete?'All three groups are used once.':'Move any group that is too wide.');
});
get('emporium-reset').addEventListener('click',()=>{if(panel.open){reset();plan.focus();}});
panel.addEventListener('toggle',()=>{if(!panel.open)reset();});
reset();panel.hidden=false;
