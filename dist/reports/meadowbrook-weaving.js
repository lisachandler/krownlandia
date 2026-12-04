const panel = document.querySelector('#weave-practice');
if (panel) {
  const get = name => panel.querySelector('#weave-' + name);
  const [rose, gold, repeat, undo, clear, status] = ['rose','gold','repeat','undo','clear','status'].map(get);
  const rows = [];
  let seedLength = 0;
  function render() {
    const full = rows.length === 6;
    rose.disabled = gold.disabled = full;
    repeat.disabled = full || rows.length === 0;
    undo.disabled = clear.disabled = rows.length === 0;
    undo.textContent = seedLength ? 'Undo repeated rows' : 'Undo last row';
    status.textContent = rows.length
      ? `${rows.length} of 6 rows: ${rows.join(', ')}.${seedLength ? ` Repeated from the first ${seedLength}.` : ''}`
      : 'No rows yet. Choose rose or gold for row 1.';
  }
  function action(button, fn) {
    button.addEventListener('click', () => {
      if (panel.open && !button.disabled) fn();
    });
  }
  for (const [button, color] of [[rose,'rose'],[gold,'gold']]) {
    action(button, () => { rows.push(color); render(); if (rows.length === 6) undo.focus(); });
  }
  action(repeat, () => {
    seedLength = rows.length;
    while (rows.length < 6) rows.push(rows[rows.length % seedLength]);
    render(); undo.focus();
  });
  action(undo, () => {
    if (seedLength) {
      rows.length = seedLength; seedLength = 0;
      render(); repeat.focus();
    } else {
      rows.pop(); render();
      if (!rows.length) rose.focus();
    }
  });
  action(clear, () => { rows.length = seedLength = 0; render(); rose.focus(); });
  render();
  panel.hidden = false;
}
