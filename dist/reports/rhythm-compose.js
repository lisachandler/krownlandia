const panel = document.getElementById('rhythm-compose');
if (panel) {
  const beats = [1, 2, 3, 4].map(n => document.getElementById('rhythm-beat-' + n));
  const result = document.getElementById('rhythm-result');
  function reset() {
    for (const beat of beats) beat.value = '';
    result.textContent = '';
  }
  for (const beat of beats) beat.addEventListener('change', () => { result.textContent = ''; });
  document.getElementById('rhythm-read').addEventListener('click', () => {
    if (!panel.open) return;
    const pattern = beats.map(beat => beat.value);
    const missing = pattern.indexOf('');
    if (missing !== -1) {
      result.textContent = 'Choose a note or a rest for beat ' + (missing + 1) + '.';
      return;
    }
    if (pattern.filter(value => value === 'Rest').length !== 1) {
      result.textContent = 'Use exactly one rest. A rest lasts one silent beat.';
      return;
    }
    result.textContent = pattern.map((value, i) => 'Beat ' + (i + 1) + ': ' + value + '.').join(' ');
  });
  document.getElementById('rhythm-reset').addEventListener('click', () => {
    if (panel.open) { reset(); beats[0].focus(); }
  });
  panel.addEventListener('toggle', () => { if (!panel.open) reset(); });
  reset();
  panel.hidden = false;
}
