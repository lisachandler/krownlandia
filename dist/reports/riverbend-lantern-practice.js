const get = id => document.getElementById(id);
const panel = get('lantern-practice'), result = get('lantern-result');
const slots = [1,2,3].map(i => get('lantern-'+i));
const pattern = ['Gold','Teal','Rose'];
const clear = () => { result.textContent = ''; };
for (const slot of slots) slot.addEventListener('change',clear);
get('lantern-check').addEventListener('click', () => {
  if (!panel.open) return;
  const values = slots.map(slot => slot.value);
  if (values.includes('Unlit')) { result.textContent = 'Choose a color for each lantern first.'; return; }
  const matches = values.filter((value,i) => value===pattern[i]).length;
  result.textContent = matches===3 ? 'All three lanterns match.' : matches+' of 3 lanterns match in the right position.';
});
panel.addEventListener('toggle', () => {
  if (panel.open) return;
  for (const slot of slots) slot.value = 'Unlit';
  clear();
});
panel.hidden = false;
