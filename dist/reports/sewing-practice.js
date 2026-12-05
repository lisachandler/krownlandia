const panel = document.querySelector('#stitch-practice');
const pattern = document.querySelector('#sewing-paper-pattern')?.textContent.match(/\b(?:Short|Long)\b/g);
if (panel && pattern?.length === 6) {
  const get = key => panel.querySelector('#guide-stitch-' + key);
  const [short, long, undo, reset, status] = ['short', 'long', 'undo', 'reset', 'status'].map(get);
  let count = 0;
  function show(message = '') {
    const done = count === pattern.length;
    short.setAttribute('aria-disabled', String(done));
    long.setAttribute('aria-disabled', String(done));
    undo.setAttribute('aria-disabled', String(!count));
    reset.setAttribute('aria-disabled', String(!count));
    const next = done ? 'Sampler complete.' : 'Stitch ' + (count + 1) + ' of ' + pattern.length + ': ' + pattern[count].toLowerCase() + '.';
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
  panel.addEventListener('toggle', () => {
    if (!panel.open) {
      count = 0;
      show();
    }
  });
  show();
  panel.hidden = false;
}
