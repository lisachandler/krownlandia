const get = id => document.getElementById(id);
const panel = get('guide-arch');
const controls = get('guide-arch-controls');
const status = get('guide-arch-status');
const reset = get('guide-arch-reset');
const undo = get('guide-arch-undo');
const labels = Array.from(get('stonehearthArchSequence').children, item => item.textContent);
const needs = [[], [0], [0], [1, 2], [3]];
const hints = ['', 'Set the model stand first.', 'Set the model stand first.',
  'Place both sides before adding the keystone.', 'Add the keystone before removing the stand.'];
const placed = new Set();

function render(note = '') {
  for (const [i, button] of buttons.entries()) button.setAttribute('aria-disabled', String(placed.has(i)));
  for (const control of [undo, reset]) control.setAttribute('aria-disabled', String(!placed.size));
  const next = labels.filter((_, i) => !placed.has(i) && needs[i].every(n => placed.has(n)));
  const done = Array.from(placed, i => labels[i]);
  const message = (note ? note+' ' : '')+(placed.has(4) ? 'Model arch complete.' : 'Next: '+next.join(' or ')+'.')
    +(done.length ? ' Steps done: '+done.join('; ')+'.' : '');
  if (status.textContent !== message) status.textContent = message;
}

const buttons = labels.map((label, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', () => {
    if (!panel.open || placed.has(i)) return;
    if (!needs[i].every(n => placed.has(n))) { render(hints[i]); return; }
    placed.add(i);
    render();
  });
  return button;
});
controls.append(...buttons);

undo.addEventListener('click', () => {
  if (!panel.open || !placed.size) return;
  const last = [...placed].at(-1);
  placed.delete(last);
  render('Last step undone: '+labels[last]+'.');
  if (!placed.size) buttons[0].focus();
});

reset.addEventListener('click', () => {
  if (!panel.open || !placed.size) return;
  placed.clear();
  render();
  buttons[0].focus();
});
panel.addEventListener('toggle', () => {
  if (panel.open) return;
  placed.clear();
  render();
});
// Restore only complete, ordered prefixes of the five model moves. No saved data.
const ids = ['stand', 'left', 'right', 'key', 'lift'];
const linked = /^#stonehearth-arch-([a-z-]{1,25})$/.exec(window.location.hash);
const prefix = new Set();
let valid = Boolean(linked);
if (linked) for (const id of linked[1].split('-')) {
  const i = ids.indexOf(id);
  if (i < 0 || prefix.has(i) || !needs[i].every(n => prefix.has(n))) { valid = false; break; }
  prefix.add(i);
}
if (valid) {
  for (const i of prefix) placed.add(i);
  panel.open = true;
}
render(valid ? 'Continued from your workbench model.' : '');
panel.hidden = false;
if (valid) {
  panel.scrollIntoView();
  panel.querySelector('summary')?.focus({preventScroll:true});
}
