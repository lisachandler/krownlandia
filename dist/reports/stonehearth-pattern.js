const byId = id => document.getElementById('stone-' + id);
const panel = byId('pattern'), check = byId('check'), clear = byId('clear'), result = byId('result');
const tiles = Array.from({length:4}, (_, i) => byId('tile-' + i));

function changed() {
  const filled = tiles.filter(tile => tile.value).length;
  check.disabled = filled < tiles.length;
  clear.disabled = filled === 0;
  result.textContent = filled + ' of 4 tiles chosen.';
}
function reset() {
  tiles.forEach(tile => { tile.value = ''; });
  changed();
}
tiles.forEach(tile => tile.addEventListener('change', changed));
check.addEventListener('click', () => {
  if (!panel.open || check.disabled) return;
  const [a,b,c,d] = tiles.map(tile => tile.value);
  const top = a === b, bottom = c === d;
  result.textContent = top && bottom ? 'Both rows match left to right. Your pattern mirrors across the middle.'
    : top ? 'The top row matches left to right; the bottom row differs.'
    : bottom ? 'The bottom row matches left to right; the top row differs.' : 'Both rows differ left to right.';
});
clear.addEventListener('click', () => {
  if (!panel.open || clear.disabled) return;
  reset();
  tiles[0].focus();
});
panel.addEventListener('toggle', () => { if (!panel.open) reset(); });
reset();
panel.hidden = false;
