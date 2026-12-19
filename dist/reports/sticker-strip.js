const byId = key => document.getElementById('sticker-' + key);
const panel = byId('practice'), status = byId('readback'), clear = byId('clear');
const positions = ['Left', 'Middle', 'Right'];
const slots = positions.map(place => byId(place.toLowerCase()));

function show() {
  const summary = slots.map((slot, i) => positions[i] + ': ' + slot.value).join(' · ') + '.';
  if (status.textContent !== summary) status.textContent = summary;
  clear.disabled = slots.every(slot => slot.value === 'Empty');
}
function reset() {
  slots.forEach(slot => { slot.value = 'Empty'; });
  show();
}
slots.forEach(slot => slot.addEventListener('change', show));
clear.addEventListener('click', () => {
  if (!panel.open || clear.disabled) return;
  reset();
  slots[0].focus();
});
panel.addEventListener('toggle', () => { if (!panel.open) reset(); });
reset();
panel.hidden = false;
