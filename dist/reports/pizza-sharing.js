export function installPizzaPuzzle(panel){
 const buttons=[...panel.querySelectorAll('[data-slice]')];
 const status=panel.querySelector('#pizzaStatus'),check=panel.querySelector('#pizzaCheck'),reset=panel.querySelector('#pizzaReset');
 const keep=panel.querySelector('#pizzaKeep'),kept=panel.querySelector('#pizzaKept');
 const chosen=new Set(), mushroom=new Set([1,3,6,8]);
 let baseline=null,checked=false;
 function describe(note=''){
  keep.setAttribute('aria-disabled',String(!checked));
  const slices=[...chosen].sort((a,b)=>a-b),mushrooms=slices.filter(n=>mushroom.has(n)).length;
  status.textContent='First plate: '+(slices.length?'slices '+slices.join(', ')+' · '+mushrooms+' mushroom, '+(slices.length-mushrooms)+' pepper.':'no slices.')+(note?' '+note:'');
 }
 for(const button of buttons)button.onclick=()=>{
  if(!panel.open)return;
  const n=Number(button.dataset.slice);
  if(chosen.has(n))chosen.delete(n);else if(chosen.size<4)chosen.add(n);else{describe('Remove a slice before choosing another.');return;}
  checked=false;
  button.setAttribute('aria-pressed',String(chosen.has(n)));describe();
 };
 check.onclick=()=>{
  if(!panel.open)return;
  if(chosen.size!==4){describe('Choose four slices.');return;}
  if([...chosen].filter(n=>mushroom.has(n)).length!==2){describe('Choose two of each topping.');return;}
  if([1,2,3,4].some(n=>chosen.has(n)===chosen.has(n+4))){describe('Put one slice from each opposite pair on this plate.');return;}
  checked=true;
  const moved=baseline?[...chosen].filter(n=>!baseline.includes(n)).length:0;
  const comparison=baseline?(moved===0?' This matches your kept split.':
   moved===4?' This swaps the two plates of your kept split.':` Compared with your kept split, ${moved} slices moved onto the first plate.`):'';
  describe('Both plates work: four slices, two of each topping, and every opposite pair split.'+comparison);
 };
 keep.onclick=()=>{
  if(!panel.open||!checked)return;
  baseline=[...chosen].sort((a,b)=>a-b);
  kept.textContent='Kept first plate: slices '+baseline.join(', ')+'.';
  kept.hidden=false;
  describe('Split kept. Revise the first plate, then check again to compare.');
 };
 reset.onclick=()=>{
  if(!panel.open)return;
  chosen.clear();baseline=null;checked=false;kept.hidden=true;kept.textContent='';buttons.forEach(button=>button.setAttribute('aria-pressed','false'));describe();buttons[0].focus();
 };
 describe();panel.hidden=false;
}
const panel=typeof document==='undefined'?null:document.querySelector('#pizzaPuzzle');
if(panel)installPizzaPuzzle(panel);
