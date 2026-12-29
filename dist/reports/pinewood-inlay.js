const byId = id => document.getElementById(id);
const practice = byId('inlay-practice');
const names = ['Left', 'Center', 'Right'];
const slots = names.map(name => byId('inlay-' + name.toLowerCase()));
const status = byId('inlay-status');
const clear = byId('inlay-clear');
const keep = byId('inlay-keep');
const comparison = byId('inlay-comparison');
let firstPattern;

function update() {
  const current = slots.map(slot => slot.value);
  const [left, center, right] = current;
  const count = current.filter(Boolean).length;
  const message = count < 3 ? count + ' of 3 slots filled.'
    : left !== right ? 'The ends differ.'
    : left === center ? 'The ends match; try a different center for contrast.'
    : 'The ends match and the center contrasts.';
  if (status.textContent !== message) status.textContent = message;
  keep.disabled = count !== slots.length;
  let result = keep.disabled ? 'Fill all three slots to keep your first pattern.' : 'Ready to keep your first pattern.';
  if (firstPattern) {
    const first = firstPattern.map((piece, idx) => names[idx] + ': ' + (piece === 'pine' ? 'pinewood' : 'amber inlay')).join('; ');
    const changed = names.filter((_, idx) => current[idx] !== firstPattern[idx]);
    const difference = keep.disabled ? 'Fill all three current slots to compare.'
      : changed.length ? 'Different slots: ' + changed.join(', ') + '.'
      : 'All three slots match.';
    result = 'First pattern — ' + first + '. ' + difference;
  }
  if (comparison.textContent !== result) comparison.textContent = result;
}

keep.addEventListener('click', () => {
  const current = slots.map(slot => slot.value);
  if (current.some(piece => !piece)) return;
  firstPattern = current;
  update();
});

for (const slot of slots) slot.addEventListener('change', update);
clear.addEventListener('click', () => {
  for (const slot of slots) slot.value = '';
  update();
  slots[0].focus();
});
practice.addEventListener('toggle', () => {
  if (practice.open) update();
});
const linked = /^#pines-inlay-([pa]{3})$/.exec(window.location.hash);
if (linked) {
  slots.forEach((slot, index) => { slot.value = linked[1][index] === 'p' ? 'pine' : 'amber'; });
  practice.open = true;
}
update();
practice.hidden = false;
if (linked) {
  practice.scrollIntoView();
  practice.querySelector('summary')?.focus({preventScroll:true});
}
