const scenes={
 sand:{
  observation:'Three small marks repeat beside the water and stop at the wet sand.',
  ideas:['A make-believe reed skipper hopped along the bank.','A loose twig skipped across the sand.'],
  clues:['More of the repeating marks farther up the bank.','A loose twig with a shape that matches the marks.']
 },
 leaves:{
  observation:'Five leaves form a rough ring on a bench, all pointing inward.',
  ideas:['An imaginary leaf tailor laid out a pattern.','Someone arranged the leaves while resting.'],
  clues:['Another ring with the same number and direction of leaves.','Leaves arranged in a different pattern at a nearby seat.']
 }
};
const byId=id=>document.getElementById(id);
const panel=byId('fieldNotebook'),scene=byId('fieldScene'),idea=byId('fieldIdea'),clue=byId('fieldClue'),observation=byId('fieldObservation'),note=byId('fieldNote');
function fill(select,choices){
 select.replaceChildren(...['Choose one',...choices].map((text,index)=>{
  const option=document.createElement('option');option.textContent=text;option.value=index?String(index-1):'';return option;
 }));
 select.value='';
}
function update(){
 const current=scenes[scene.value];
 observation.textContent=current.observation;
 fill(idea,current.ideas);fill(clue,current.clues);
 note.textContent='';
}
function reset(){scene.value='sand';update();}
scene.addEventListener('change',update);
for(const select of [idea,clue])select.addEventListener('change',()=>{note.textContent='';});
byId('fieldBuild').addEventListener('click',()=>{
 if(!panel.open)return;
 const current=scenes[scene.value],possible=current.ideas[idea.value],next=current.clues[clue.value];
 note.textContent=possible&&next
  ?'I noticed: '+current.observation+' It might be: '+possible+' I’d look for: '+next+' Could that clue fit the other explanation too?'
  :'Choose a possible explanation and a next clue first.';
});
byId('fieldClear').addEventListener('click',()=>{if(panel.open){reset();scene.focus();}});
panel.addEventListener('toggle',()=>{if(!panel.open)reset();});
reset();
panel.hidden=false;
