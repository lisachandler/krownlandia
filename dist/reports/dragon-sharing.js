const byId = id => document.getElementById('dragon-' + id);
const [panel, round, give, undo, status] = ['practice', 'round', 'give', 'undo', 'share-status'].map(byId);
const rounds = [[12, 3], [15, 5], [18, 3], [14, 4]];
let each = 0;
const stoneCount = count => count + (count === 1 ? ' stone' : ' stones');

function render() {
  const [stones, dragons] = rounds[Number(round.value)];
  const left = stones - dragons * each;
  give.setAttribute('aria-disabled', String(left < dragons));
  undo.setAttribute('aria-disabled', String(each === 0));
  status.textContent = stoneCount(each) + ' per dragon. ' + stoneCount(left) + ' left in the pile. ' +
    (left === 0 ? 'All the stones were shared equally.'
      : left < dragons ? 'Another round needs ' + stoneCount(dragons) + '. Leave the rest in the pile.' : 'You can give one more to each dragon.');
}

give.addEventListener('click', () => {
  const [stones, dragons] = rounds[Number(round.value)];
  if (panel.open && stones - each * dragons >= dragons) { each++; render(); }
});
undo.addEventListener('click', () => {
  if (panel.open && each) { each--; render(); }
});
round.addEventListener('change', () => { each = 0; render(); });
panel.addEventListener('toggle', () => {
  if (!panel.open) { round.value = '0'; each = 0; render(); }
});
render();
panel.hidden = false;
