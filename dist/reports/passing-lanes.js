// The printed table supplies the destinations and player names.
const byId=id=>document.getElementById('passing'+id);
const pitch=new Map(Array.from(byId('Pitch').rows,row=>[row.dataset.player,{
 name:row.cells[0].textContent, to:row.dataset.to.split(' ').filter(Boolean),
}]));
const challenges=Array.from(byId('Challenges').children);
const scenario=byId('Scenario'), panel=byId('Interactive'), status=byId('Status');
const goal=byId('Goal'), shoot=byId('Shoot'), undo=byId('Undo'), reset=byId('Reset');
const passes=[byId('First'),byId('Second')];
const route=['keeper'];
let scored=false;
const current=()=>route.at(-1);
const active=()=>panel.open&&!panel.hidden;
const challenge=()=>challenges[Number(scenario.value)]??challenges[0];
const options=()=>pitch.get(current()).to.filter(player=>player!==challenge().dataset.marked);
function draw(prefix=''){
 const previous=document.activeElement;
 const next=options();
 for(const [i,b] of passes.entries()){
  b.hidden=!next[i];
  b.textContent=next[i]?'Pass to '+pitch.get(next[i]).name:'';
 }
 shoot.hidden=scored||current()!=='striker';
 undo.textContent=scored?'Undo shot':'Undo last pass';
 undo.setAttribute('aria-disabled',String(route.length===1));
 reset.setAttribute('aria-disabled',String(route.length===1));
 const count=route.length-1;
 const path=route.map(player=>pitch.get(player).name).join(', ');
 const matches=count===3&&(!challenge().dataset.first||route[1]===challenge().dataset.first);
 const success=challenge().dataset.first?'Challenge met.':'Three-pass route found. Start again to try the other side.';
 const result=scored?'The striker scores. '+(matches?success:'The goal counts in practice, but this route misses the challenge.'):pitch.get(current()).name+' has the ball.';
 status.textContent=(prefix?prefix+' ':'')+result+(count?' '+count+(count===1?' pass. ':' passes. ')+'Route: '+path+'.':'');
 if(active()&&previous?.hidden&&(passes.includes(previous)||previous===shoot)){
  (passes.find(b=>!b.hidden)??(!shoot.hidden?shoot:reset)).focus();
 }
}
function start(prefix){
 route.length=1;scored=false;
 goal.textContent=challenge().textContent.trim();
 draw(prefix);
}
passes.forEach((button,i)=>button.onclick=()=>{
 if(!active()||scored)return;
 const next=options()[i];
 if(!next)return;
 route.push(next);draw();
});
shoot.onclick=()=>{if(active()&&current()==='striker'&&!scored){scored=true;draw();}};
undo.onclick=()=>{
 if(!active()||route.length===1)return;
 if(scored){scored=false;draw('Shot undone.');}
 else{route.pop();draw('Pass undone.');}
};
reset.onclick=()=>{if(active()&&route.length>1)start('Back with the keeper.');};
scenario.onchange=()=>{if(active())start('New route.');};
start();panel.hidden=false;
