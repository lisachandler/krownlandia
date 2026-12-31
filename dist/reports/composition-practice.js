// An independent, session-only copy of the studio's three named positions.
const positions=['Left','Center','Right'],shapes=['Circle','Triangle','Square'],colors=['Rose','Gold','Teal'];
export function decodeComposition(hash){
 const match=/^#composition-draft-([n012]{6})$/.exec(hash);
 return match?positions.map((_,i)=>[match[1][i*2],match[1][i*2+1]]):null;
}
export function installCompositionPractice(panel,hash=''){
 const shapeInputs=[...panel.querySelectorAll('[data-shape]')],colorInputs=[...panel.querySelectorAll('[data-color]')];
 const marks=[...panel.querySelectorAll('#composition-preview i')];
 const status=panel.querySelector('#composition-description'),reset=panel.querySelector('#composition-reset');
 const draft=decodeComposition(hash);
 positions.forEach((_,i)=>{shapeInputs[i].value=draft?.[i][0]??'n';colorInputs[i].value=draft?.[i][1]??'n';});
 function render(){
  const values=positions.map((pos,i)=>{
   const shape=shapes[shapeInputs[i].value],color=colors[colorInputs[i].value];
   marks[i].className=(shape||'Blank').toLowerCase()+' '+(color||'Neutral').toLowerCase();
   return pos+': '+(color||'no color')+', '+(shape||'no shape');
  });
  status.textContent=values.join('; ')+'.';
  reset.disabled=[...shapeInputs,...colorInputs].every(input=>input.value==='n');
 }
 for(const input of [...shapeInputs,...colorInputs])input.addEventListener('change',render);
 reset.onclick=()=>{if(!panel.open)return;for(const input of [...shapeInputs,...colorInputs])input.value='n';render();shapeInputs[0].focus();};
 render();panel.hidden=false;
 if(draft){panel.open=true;panel.querySelector('summary').focus();}
}
const panel=typeof document==='undefined'?null:document.querySelector('#composition-practice');
if(panel)installCompositionPractice(panel,location.hash);
