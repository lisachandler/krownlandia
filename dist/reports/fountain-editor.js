const get=id=>document.getElementById(id);
const editor=get('fountain-editor'), opening=get('fountain-opening'), preview=get('fountain-preview');
const status=get('fountain-order'), swap=get('fountain-swap');
const patterns=Array.from(get('fountain-patterns').children,item=>({
  name:item.querySelector('b').textContent.replace(/:$/,''),
  line:item.textContent
}));
let reversed=false;
function render(){
  const first=Number(opening.value);
  const ending=patterns.filter((_,index)=>index!==first);
  if(reversed)ending.reverse();
  const order=[patterns[first],...ending];
  status.textContent='Score: '+order.map(p=>p.name).join(', ')+'. Ends with '+order.at(-1).name+'.';
  preview.replaceChildren(...order.map(pattern=>{
    const row=document.createElement('li');row.textContent=pattern.line;return row;
  }));
}
opening.addEventListener('change',()=>{if(editor.open){reversed=false;render();}});
swap.addEventListener('click',()=>{if(editor.open){reversed=!reversed;render();}});
editor.addEventListener('toggle',()=>{if(!editor.open){opening.value='0';reversed=false;}render();});
render();
editor.hidden=false;
