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
