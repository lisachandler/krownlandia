import {compareMarketLoomRows,parseMeadowDraft} from './meadowbrook-pattern.js';

const panel = document.querySelector('#weave-practice');
if (panel) {
  const get = name => panel.querySelector('#weave-' + name);
  const [rose, gold, repeat, undo, clear, status, check, comparison] = ['rose','gold','repeat','undo','clear','status','check','comparison'].map(get);
  const baskets = ['first','second','third'].map(name => document.getElementById('market-'+name));
  const clearComparison = () => { if (comparison.textContent) comparison.textContent = ''; };
  for (const basket of baskets) basket.addEventListener('change', clearComparison);
  document.getElementById('market-clear').addEventListener('click', clearComparison);
  const linked = parseMeadowDraft(globalThis.location?.hash);
  const rows = linked?.rows.slice() || [];
  let seedLength = 0;
  function render() {
    clearComparison();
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
  action(check, () => { comparison.textContent = compareMarketLoomRows(rows, baskets.map(basket => basket.value)); });
  render();
  panel.hidden = false;
  if (linked) panel.open = linked.target === 'loom' || linked.rows.length > 0;
  if (linked?.target === 'loom') {panel.scrollIntoView();(rows.length === 6 ? undo : rose).focus();}
}
