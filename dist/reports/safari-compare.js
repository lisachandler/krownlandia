const get = id => document.getElementById(id);
const panel = get('field-compare'), first = get('field-first'), second = get('field-second');
const results = get('field-results'), status = get('field-status');
const journal = get('field-journal');
const prompts = ['field-prompt-first', 'field-prompt-second'].map(get);
const fields = ['field-note-first', 'field-note-second', 'field-note-evidence'].map(get);
let draftPair = '';
function resetDraft() {
  journal.open = false;
  for (const field of fields) field.value = '';
  draftPair = '';
}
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
  journal.hidden = true;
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
  const pair = a + ' ' + b;
  if (pair !== draftPair) {
    resetDraft();
    draftPair = pair;
    [a,b].forEach((id,i) => {
      prompts[i].textContent = notes.get(id).name + ': What feature or behavior helps this animal in its habitat?';
    });
  }
  journal.hidden = false;
  status.textContent = 'Showing '+notes.get(a).name+' and '+notes.get(b).name+'.';
});
panel.addEventListener('toggle', () => {
  if (panel.open) return;
  first.value = second.value = '';
  resetDraft();
  clear();
});
panel.hidden = false;
