const get = id => document.getElementById(id);
const panel = get('field-compare'), first = get('field-first'), second = get('field-second');
const results = get('field-results'), status = get('field-status');
const create = (tag, text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};
const notes = new Map([...document.querySelectorAll('section[id] .field-fact')].map(fact => {
  const section = fact.parentElement;
  return [section.id, {
    name: section.querySelector('h2').textContent,
    fact: fact.textContent,
    scene: section.querySelector('.field-look').textContent,
  }];
}));
for (const select of [first,second]) {
  for (const [id, {name}] of notes) {
    const option = create('option', name);
    option.value = id;
    select.append(option);
  }
  select.addEventListener('change', clear);
}
function clear() {
  results.hidden = true;
  results.replaceChildren();
  status.textContent = '';
}
function card(id) {
  const {name,fact,scene} = notes.get(id), article = document.createElement('article');
  const source = create('a', 'Read the full '+name.toLowerCase()+' note and source');
  source.href = '#'+id;
  article.append(create('h3',name), create('p','Wildlife note: '+fact), create('p',scene), source);
  return article;
}
get('field-show').addEventListener('click', () => {
  if (!panel.open) return;
  clear();
  const a = first.value, b = second.value;
  if (!notes.has(a) || !notes.has(b)) { status.textContent = 'Choose two animals first.'; return; }
  if (a === b) { status.textContent = 'Choose two different animals.'; return; }
  results.append(card(a),card(b));
  results.hidden = false;
  status.textContent = 'Showing '+notes.get(a).name+' and '+notes.get(b).name+'.';
});
panel.addEventListener('toggle', () => {
  if (panel.open) return;
  first.value = second.value = '';
  clear();
});
panel.hidden = false;
