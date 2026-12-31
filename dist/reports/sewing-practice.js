const panel = document.querySelector('#stitch-practice');
const paper = document.querySelector('#sewing-paper-pattern');
const pattern = paper?.textContent.match(/\b(?:Short|Long)\b/g);
if (panel && pattern?.length === 6) {
  const get = key => panel.querySelector('#guide-stitch-' + key);
  const [short, long, undo, reset, status, memory] = ['short', 'long', 'undo', 'reset', 'status', 'memory'].map(get);
  const cells = Array.from(get('preview').children);
  let count = 0;
  function show(message = '') {
    const done = count === pattern.length;
    cells.forEach((cell, i) => { cell.dataset.length = i < count ? pattern[i] : ''; });
    short.setAttribute('aria-disabled', String(done));
    long.setAttribute('aria-disabled', String(done));
    undo.setAttribute('aria-disabled', String(!count));
    reset.setAttribute('aria-disabled', String(!count));
    paper.hidden = memory.checked;
    const next = done ? 'Sampler complete.' : 'Stitch ' + (count + 1) + ' of ' + pattern.length + (memory.checked ? '.' : ': ' + pattern[count].toLowerCase() + '.');
    status.textContent = [message, next, count ? 'Your stitches: ' + pattern.slice(0, count).join(', ') + '.' : ''].filter(Boolean).join(' ');
  }
  for (const [button, length] of [[short, 'Short'], [long, 'Long']]) {
    button.addEventListener('click', () => {
      if (!panel.open || count === pattern.length) return;
      if (length !== pattern[count]) return show('That stitch does not match.');
      count++;
      show();
    });
  }
  undo.addEventListener('click', () => {
    if (!panel.open || !count) return;
    count--;
    show('Last stitch removed.');
  });
  reset.addEventListener('click', () => {
    if (!panel.open || !count) return;
    count = 0;
    show();
    short.focus();
  });
  memory.checked = false;
  memory.addEventListener('change', () => { if (panel.open) show(); });
  panel.addEventListener('toggle', () => {
    if (!panel.open) {
      count = 0;
      memory.checked = false;
      show();
    }
  });
  show();
  panel.hidden = false;
}
