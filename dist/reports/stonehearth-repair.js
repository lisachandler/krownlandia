const byId = id => document.getElementById(id);
const panel = byId('stone-repair-controls');
const form = byId('stone-repair-form');
const result = byId('stone-repair-result');
const middle = byId('repair-middle');
const bottom = ['left', 'center', 'right'].map(side => byId('repair-bottom-' + side));

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!panel.open || !middle.value) return;
  const tiles = bottom.map(tile => tile.value);
  const matchingEnds = tiles[0] === tiles[2];
  const stripes = tiles.filter(tile => tile === 'striped').length;
  const middleText = middle.value === 'striped'
    ? 'Middle row: both rules pass.'
    : 'Middle row: the ends match, but there are no striped tiles.';
  const bottomText = matchingEnds && stripes === 1
    ? 'Bottom row: both rules pass.'
    : 'Bottom row: the ends ' + (matchingEnds ? 'match' : 'differ') + '; ' +
      (stripes === 1 ? 'there is 1 striped tile.' : 'there are ' + stripes + ' striped tiles.');
  result.textContent = middleText + ' ' + bottomText;
});
const clear = () => { result.textContent = ''; };
form.addEventListener('change', clear);
form.addEventListener('reset', clear);
panel.hidden = false;
