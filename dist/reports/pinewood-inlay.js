const byId = id => document.getElementById(id);
const practice = byId('inlay-practice');
const slots = ['left', 'center', 'right'].map(name => byId('inlay-' + name));
const status = byId('inlay-status');
const clear = byId('inlay-clear');

function update() {
  const [left, center, right] = slots.map(slot => slot.value);
  const count = [left, center, right].filter(Boolean).length;
  const message = count < 3 ? count + ' of 3 slots filled.'
    : left !== right ? 'The ends differ.'
    : left === center ? 'The ends match; try a different center for contrast.'
    : 'The ends match and the center contrasts.';
  if (status.textContent !== message) status.textContent = message;
}

for (const slot of slots) slot.addEventListener('change', update);
clear.addEventListener('click', () => {
  for (const slot of slots) slot.value = '';
  update();
  slots[0].focus();
});
practice.addEventListener('toggle', () => {
  if (practice.open) update();
});
update();
practice.hidden = false;
