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
