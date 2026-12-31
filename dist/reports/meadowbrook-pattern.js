// Prototype color rule for the Village Craft Guide's market-to-loom exercise.
export function marketLoomRows(baskets) {
  if (baskets.length !== 3) return [];
  const colors = baskets.map(basket => {
    if (basket === 'Apples') return 'rose';
    if (basket === 'Carrots' || basket === 'Leafy greens') return 'gold';
    return null;
  });
  return colors.every(Boolean) ? [...colors, ...colors] : [];
}

export function compareMarketLoomRows(rows, baskets) {
  const expected = marketLoomRows(baskets);
  if (!expected.length) return 'Fill all three market baskets before checking the loom.';
  if (rows.length !== expected.length) return 'Fill all six loom rows before checking. '+rows.length+' of 6 are filled.';
  const different = rows.flatMap((color, i) => color === expected[i] ? [] : [i+1]);
  if (!different.length) return 'All six loom rows match the current basket pattern.';
  if (different.length === 6) return 'None of the six loom rows match the basket pattern.';
  return 'Rows to check again: '+different.join(', ')+'. The other rows match the basket pattern.';
}

// A fragment carries only the two prototype drafts, never saved progress or identity.
const produceCodes = {a:'Apples',c:'Carrots',g:'Leafy greens'};
const rowCodes = {r:'rose',g:'gold'};
const codeFor = (codes,value) => Object.keys(codes).find(key => codes[key] === value);
export function meadowDraftLink(target,baskets,rows) {
  const base = '/reports/village-craft-guide.html#' + (target === 'market' ? 'meadowbrook-market' : 'meadowbrook');
  const market = baskets.map(value => codeFor(produceCodes,value));
  const loom = rows.map(value => codeFor(rowCodes,value));
  if (market.length > 3 || loom.length > 6 || market.some(v=>!v) || loom.some(v=>!v)) return base;
  return market.length || loom.length ? base + '-draft-' + (market.join('') || 'empty') + '-' + (loom.join('') || 'empty') : base;
}
export function parseMeadowDraft(hash) {
  const found = /^#(meadowbrook(?:-market)?)-draft-(empty|[acg]{1,3})-(empty|[rg]{1,6})$/.exec(hash ?? '');
  if (!found || found[0] !== hash || (found[2] === 'empty' && found[3] === 'empty')) return null;
  return {
    target:found[1] === 'meadowbrook-market' ? 'market' : 'loom',
    baskets:found[2] === 'empty' ? [] : [...found[2]].map(c=>produceCodes[c]),
    rows:found[3] === 'empty' ? [] : [...found[3]].map(c=>rowCodes[c])
  };
}
