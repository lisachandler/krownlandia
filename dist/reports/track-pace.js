// Use the same course for the text, print and optional button versions.
const byId=id=>document.getElementById(id);
const panel=byId('paceInteractive'),status=byId('paceStatus');
const course=Array.from(byId('paceCourse').rows, row=>({
 name:row.cells[0].textContent, limit:Number(row.cells[1].textContent),
}));
const actions=[['paceEase',-1],['paceHold',0],['paceUp',1]];
const undo=byId('paceUndo'),reset=byId('paceReset');
const route=[];
const available=()=>panel.open&&!panel.hidden;
function draw(note=''){
 const next=course[route.length],pace=route.at(-1)??1;
 for(const [id] of actions)byId(id).setAttribute('aria-disabled',String(!next));
 for(const button of [undo,reset])button.setAttribute('aria-disabled',String(!route.length));
 const routeText=route.length?' Chosen paces: '+route.join(', ')+'.':'';
 const position=next?'Current pace: '+pace+'. Next: '+next.name+' (limit '+next.limit+').':'Lap complete at pace '+pace+'.';
 status.textContent=(note?note+' ':'')+position+routeText;
}
for(const [id,change] of actions)byId(id).onclick=()=>{
 const next=course[route.length];if(!available()||!next)return;
 const pace=(route.at(-1)??1)+change;
 if(pace<1)return draw('Pace cannot go below 1.');
 if(pace>next.limit)return draw('Pace '+pace+' is above the next section’s limit.');
 route.push(pace);draw();
};
undo.onclick=()=>{if(available()&&route.length){route.pop();draw('Last section undone.');}};
reset.onclick=()=>{if(available()&&route.length){route.length=0;draw('Back at the start.');}};
draw();panel.hidden=false;
