const get = id => document.getElementById(id);
const panel = get('wait-model'), input = get('wait-replacement'), output = get('wait-result');
const rows = [...get('wait-observations').tBodies[0].rows];
const waits = col => rows.map(row => Number(row.cells[col].textContent));
const alder = waits(1), willow = waits(2);
const choices = new Set([...input.options].map(option => option.value));

function summarize(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  return {average: sorted.reduce((sum, value) => sum + value, 0) / sorted.length,
    middle: sorted[Math.floor(sorted.length / 2)], longest: sorted.at(-1)};
}
const baseline = summarize(willow);
const describe = ({average, middle, longest}) =>
  `average ${average}, middle ${middle}, longest ${longest} minutes`;

input.addEventListener('change', () => { output.textContent = ''; });
get('wait-check').addEventListener('click', () => {
  if (!panel.open || !choices.has(input.value)) return;
  const trial = summarize([...alder.slice(0, -1), Number(input.value)]);
  const robin = trial.longest === baseline.longest ? 'Robin has no preference: the longest waits tie.'
    : `Robin would choose ${trial.longest < baseline.longest ? 'Alder' : 'Willow'} Gate.`;
  output.textContent = `Alder Gate: ${describe(trial)}. Willow Gate: ${describe(baseline)}. ${robin}`;
});
panel.addEventListener('toggle', () => {
  if (panel.open) return;
  input.selectedIndex = 0;
  output.textContent = '';
});
panel.hidden = false;
