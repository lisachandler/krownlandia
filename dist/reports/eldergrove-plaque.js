const byId = id => document.getElementById('plaque-' + id);
const panel = byId('practice'), shape = byId('shape'), motif = byId('motif');
const outline = byId('outline'), mark = byId('mark'), description = byId('description');

function update() {
  const square = shape.value === 'square', branch = motif.value === 'branches';
  outline.setAttribute('d', square
    ? 'M 16 6 H 104 V 94 H 16 Z'
    : 'M 8 50 A 52 37 0 1 0 112 50 A 52 37 0 1 0 8 50 Z');
  mark.setAttribute('d', branch
    ? 'M 49 72 Q 62 54 69 30 M 57 59 L 46 45 M 62 50 L 76 45 M 65 42 L 57 33'
    : 'M 48 67 Q 42 48 73 33 Q 77 61 48 67 Z M 46 72 Q 55 57 65 44');
  const text = (square ? 'Square' : 'Oval') + ' wooden plaque with a ' +
    (branch ? 'forked branch' : 'single leaf') + ' in the center.';
  if (description.textContent !== text) description.textContent = text;
}

shape.addEventListener('change', update);
motif.addEventListener('change', update);
panel.addEventListener('toggle', () => { if (panel.open) update(); });
const incoming = /^#eldergrove-plaque-(oval|square)-(leaf|branches)$/.exec(location.hash);
if (incoming) {
  shape.value = incoming[1];
  motif.value = incoming[2];
  panel.open = true;
}
update();
panel.hidden = false;
if (incoming) panel.scrollIntoView();
