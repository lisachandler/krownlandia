const get=id=>document.getElementById(id);
const panel=get('cart-builder'),delivery=get('cart-delivery'),base=get('cart-base'),wheels=get('cart-wheels'),result=get('cart-result');
const inputs=[delivery,base,wheels];
const bases=new Map([...document.querySelectorAll('[data-base]')].map(({dataset:d})=>[d.base,{width:Number(d.width),weight:Number(d.weight),limit:Number(d.limit)}]));
const wheelSets=new Map([...document.querySelectorAll('[data-wheel]')].map(({dataset:d})=>[d.wheel,{width:Number(d.width),limit:Number(d.limit)}]));
const deliveries={A:{cargo:3,width:4},B:{cargo:2,width:3}};
const clear=()=>{result.textContent='';};
function reset(){delivery.value='A';base.value='small';wheels.value='narrow';clear();}
for(const input of inputs)input.addEventListener('change',clear);
get('cart-check').addEventListener('click',()=>{
 if(!panel.open)return;
 const d=deliveries[delivery.value],b=bases.get(base.value),w=wheelSets.get(wheels.value);
 if(!d||!b||!w){clear();return;}
 const width=b.width+w.width,weight=b.weight+d.cargo;
 const cargoOK=d.cargo<=b.limit,widthOK=width<=d.width,weightOK=weight<=w.limit;
 result.textContent=(cargoOK&&widthOK&&weightOK?'All three rules pass.':'Try another combination.')+
  ' Cargo: '+d.cargo+' of '+b.limit+' blocks — '+(cargoOK?'fits.':'too many.')+
  ' Width: '+width+' of '+d.width+' units — '+(widthOK?'fits.':'too wide.')+
  ' Weight: '+weight+' of '+w.limit+' units — '+(weightOK?'supported.':'too heavy.');
});
get('cart-reset').addEventListener('click',()=>{if(panel.open){reset();delivery.focus();}});
panel.addEventListener('toggle',()=>{if(!panel.open)reset();});
panel.hidden=false;
