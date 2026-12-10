const byId = id => document.getElementById(id);
const panel = byId('market-practice');
const names = ['first','second','third'];
const slots = names.map(name => byId('market-' + name));
const keep = byId('market-keep'), clear = byId('market-clear');
const reference = byId('market-reference'), status = byId('market-comparison');
let first = null;

const values = () => slots.map(slot => slot.value);
function weavingRows(baskets) {
  const colors = baskets.map(basket => {
    if (basket === 'Apples') return 'rose';
    if (basket === 'Carrots' || basket === 'Leafy greens') return 'gold';
    return null;
  });
  return colors.every(Boolean) ? ' Loom rows 1–6, in order: ' + [...colors, ...colors].join(', ') + '.' : '';
}
function announcement(message) {
  message += weavingRows(values());
  if (status.textContent !== message) status.textContent = message;
}
function update() {
  const next = values(), filled = next.filter(Boolean).length;
  keep.disabled = filled !== 3 || first !== null;
  if (filled !== 3) {
    announcement(filled + ' of 3 baskets filled.' + (first ? ' Fill all baskets to compare.' : ''));
    return;
  }
  if (!first) {
    announcement('All three baskets are filled. Keep this as your first arrangement to compare it with another.');
    return;
  }
  const same = [], changed = [];
  for (const [i,name] of names.entries()) {
    if (first[i] === next[i]) same.push(name);
    else changed.push(name + ' (from ' + first[i] + ' to ' + next[i] + ')');
  }
  announcement(changed.length ? 'Changed: ' + changed.join('; ') + '. ' + (same.length ? 'Unchanged: ' + same.join(', ') + '.' : 'No baskets stayed the same.') : 'All three baskets match the first arrangement.');
}
for (const select of slots) select.addEventListener('change', update);
keep.addEventListener('click', () => {
  if (!panel.open || keep.disabled) return;
  first = values();
  reference.textContent = 'First arrangement: ' + first.join(', ') + ' (in basket order).';
  reference.hidden = false;
  update();
  slots[0].focus();
  announcement('First arrangement kept. Change one or more baskets to compare.');
});
clear.addEventListener('click', () => {
  if (!panel.open) return;
  first = null;
  reference.hidden = true;
  reference.textContent = '';
  for (const select of slots) select.value = '';
  update();
  slots[0].focus();
});
panel.addEventListener('toggle', () => { if (panel.open) update(); });
update();
panel.hidden = false;
