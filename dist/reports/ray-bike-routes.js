const get = id => document.getElementById(id);
const panel = get('bike-planner'), smooth = get('bike-smooth'), bridge = get('bike-bridge');
const hill = get('bike-hill'), result = get('bike-result');
const inputs = [smooth, bridge, hill];
const routes = [...document.querySelectorAll('[data-bike-route]')].map(({dataset}) => ({
  name: dataset.bikeRoute, units: Number(dataset.units),
  bridge: 'bridge' in dataset, bumpy: 'bumpy' in dataset,
})).sort((a,b) => a.units - b.units);

function clearResult() { result.textContent = ''; }
for (const input of inputs) input.addEventListener('change', clearResult);
get('bike-compare').addEventListener('click', () => {
  if (!panel.open) return;
  const matches = routes.filter(route => !(bridge.checked && route.bridge) &&
    !(smooth.checked && route.bumpy && !hill.checked));
  const describe = route => route.name + ' route (' + route.units + ' units)';
  const [first, ...rest] = matches;
  result.textContent = 'Shortest: ' + describe(first) + '.' +
    (rest.length ? ' Also fits: ' + rest.map(describe).join(', ') + '.' : ' This is the only route that fits.');
});
panel.addEventListener('toggle', () => {
  if (panel.open) return;
  for (const input of inputs) input.checked = input.defaultChecked;
  clearResult();
});
panel.hidden = false;
