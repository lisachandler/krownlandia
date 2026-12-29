const byId = id => document.getElementById(id);
const panel = byId('pottery-practice');
const shape = byId('pottery-shape'), pattern = byId('pottery-pattern');
const profile = byId('pottery-profile'), band = byId('pottery-band'), description = byId('pottery-description');

const profiles = {
  bowl: 'M 13 47 Q 60 38 107 47 Q 102 87 80 93 H 40 Q 18 87 13 47 Z',
  vase: 'M 43 12 Q 60 7 77 12 C 72 33 73 38 83 48 C 106 68 93 93 77 96 H 43 C 27 93 14 68 37 48 C 47 38 48 33 43 12 Z',
};
const bands = {
  waves: 'M 29 66 q 5 -5 10 0 t 10 0 10 0 10 0 10 0 10 0',
  dots: 'M 33 66 h 0.2 M 44 66 h 0.2 M 55 66 h 0.2 M 66 66 h 0.2 M 77 66 h 0.2 M 88 66 h 0.2',
};
function update() {
  const isVase = shape.value === 'vase', dots = pattern.value === 'dots';
  profile.setAttribute('d', profiles[isVase ? 'vase' : 'bowl']);
  band.setAttribute('d', bands[dots ? 'dots' : 'waves']);
  const text = (isVase ? 'Tall, narrow-necked vase' : 'Wide, shallow bowl') +
    ' with a band of ' + (dots ? 'pebble dots.' : 'river waves.');
  if (description.textContent !== text) description.textContent = text;
}
shape.addEventListener('change', update);
pattern.addEventListener('change', update);
panel.addEventListener('toggle', () => { if (panel.open) update(); });
const linkedDesign = /^#riverbend-pottery-(bowl|vase)-(waves|dots)$/.exec(location.hash);
if (linkedDesign) {
  shape.value = linkedDesign[1];
  pattern.value = linkedDesign[2];
  panel.open = true;
}
update();
panel.hidden = false;
if (linkedDesign) {
  // The static fragment still points to the paper exercise without JavaScript.
  panel.scrollIntoView();
  panel.querySelector('summary')?.focus({preventScroll:true});
}
