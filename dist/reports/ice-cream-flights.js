const scoop = new Map([
  ['Lemon', {bright:true, smooth:true}],
  ['Berry', {bright:true, smooth:false}],
  ['Cocoa', {bright:false, smooth:true}],
  ['Oat', {bright:false, smooth:false}],
]);

function feedback(choices) {
  if (!choices.every(name => scoop.has(name))) return 'Choose a scoop in every slot.';
  if (new Set(choices).size !== choices.length) return 'Use each scoop no more than once.';
  const [a,b,c,d] = choices.map(name => scoop.get(name));
  if (choices.length === 2) {
    if (!a.bright || !a.smooth) return 'Check Rowan’s clue: bright and smooth.';
    if (b.smooth || b.bright === a.bright) return 'Check Ellis’s clue: crunchy, with a different flavor category.';
    return 'Both choices fit the clues.';
  }
  if (!choices.slice(2).includes('Berry')) return 'Check Ellis’s request for Berry.';
  const balanced = (x,y) => x.bright !== y.bright && x.smooth !== y.smooth;
  if (!balanced(a,b)) return 'Check Rowan’s flight: one bright, one mellow, one smooth, and one crunchy.';
  if (!balanced(c,d)) return 'Check Ellis’s flight: one bright, one mellow, one smooth, and one crunchy.';
  return 'Both flights fit the clues.';
}

for (const panel of document.querySelectorAll('.flight-practice')) {
  const slots = [...panel.querySelectorAll('select')];
  const status = panel.querySelector('[role="status"]');
  const clear = () => { status.textContent = ''; };
  for (const slot of slots) slot.addEventListener('change', clear);
  panel.querySelector('button').addEventListener('click', () => {
    if (panel.open) status.textContent = feedback(slots.map(slot => slot.value));
  });
  panel.addEventListener('toggle', () => {
    if (panel.open) return;
    for (const slot of slots) slot.value = '';
    clear();
  });
  panel.hidden = false;
}
