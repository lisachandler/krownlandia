const byId=id=>document.getElementById(id);
const search=byId('shelfSearch'),query=byId('shelfQuery'),clear=byId('shelfClear'),status=byId('shelfSearchStatus');
const words=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/['’]/g,'').match(/[\p{L}\p{N}]+/gu)??[];
const groups=Array.from(document.querySelectorAll('nav a[href^="#"]'),link=>{
 const section=byId(link.hash.slice(1)).parentElement;
 const rows=Array.from(section.querySelectorAll('li'),item=>({item,link:item.querySelector('a'),words:words(item.textContent+' '+(item.dataset.idea??''))}));
 return {link,section,rows};
});
let first=null;
function filter(){
 const terms=search.open?words(query.value):[];
 let count=0;first=null;
 for(const {link,section,rows} of groups){
  let visible=false;
  for(const row of rows){
   const match=terms.every(term=>row.words.some(word=>word.startsWith(term)));
   row.item.hidden=!match;
   if(match){visible=true;count++;first??=row.link;}
  }
  section.hidden=link.parentElement.hidden=!visible;
 }
 const message=terms.length?(count?count+' '+(count===1?'match':'matches')+'.':'No matches. Try a different search or clear it to see the whole shelf.'):'';
 if(status.textContent!==message)status.textContent=message;
}
query.addEventListener('input',event=>{if(!event.isComposing)filter();});
query.addEventListener('compositionend',filter);
query.addEventListener('keydown',event=>{
 if(event.key!=='Enter'||event.isComposing||!search.open||!words(query.value).length)return;
 event.preventDefault();
 filter();first?.focus();
});
clear.addEventListener('click',()=>{query.value='';filter();query.focus();});
search.addEventListener('toggle',()=>{if(!search.open)query.value='';filter();});
search.hidden=false;
filter();
