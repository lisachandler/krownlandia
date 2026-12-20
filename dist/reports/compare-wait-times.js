const get = id => document.getElementById(id);
const observation = get('wait-observation');
const panel = get('wait-model'), input = get('wait-replacement'), output = get('wait-result');
const rows = [...get('wait-observations').tBodies[0].rows];
const waits = col => rows.map(row => Number(row.cells[col].textContent));
const alder = waits(1), willow = waits(2);
const source = [alder, willow];
const choices = new Set([...input.options].map(option => option.value));

function summarize(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  return {average: sorted.reduce((sum, value) => sum + value, 0) / sorted.length,
    middle: sorted[Math.floor(sorted.length / 2)], longest: sorted.at(-1)};
}
const describe = ({average, middle, longest}) =>
  `average ${average}, middle ${middle}, longest ${longest} minutes`;
const recommend = (name, a, b, criterion) => a === b
  ? `${name} has no preference: the ${criterion} waits tie.`
  : `${name} would choose ${a < b ? 'Alder' : 'Willow'} Gate.`;

for (const select of [observation, input]) select.addEventListener('change', () => { output.textContent = ''; });
get('wait-check').addEventListener('click', () => {
  const match = /^([01])-([0-4])$/.exec(observation.value);
  if (!panel.open || !match || !choices.has(input.value)) return;
  const [, gate, index] = match.map(Number);
  const changed = source[gate].slice();
  const original = changed[index];
  changed[index] = Number(input.value);
  const [a,b] = source.map((values,i) => summarize(i === gate ? changed : values));
  output.textContent = `${gate === 0 ? 'Alder' : 'Willow'} wait ${index+1}: ${original} → ${input.value} minutes. Alder Gate: ${describe(a)}. Willow Gate: ${describe(b)}. ` +
    recommend('Finley', a.middle, b.middle, 'middle') + ' ' + recommend('Robin', a.longest, b.longest, 'longest');
});
panel.addEventListener('toggle', () => {
  if (panel.open) return;
  observation.value = '0-4';
  input.selectedIndex = 0;
  output.textContent = '';
});
panel.hidden = false;
