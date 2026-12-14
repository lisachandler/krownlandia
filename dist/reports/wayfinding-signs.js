const panel = document.getElementById('fork-practice');
const limit = document.getElementById('fork-limit');
const bench = document.getElementById('fork-bench');
const result = document.getElementById('fork-result');

function compare() {
  const maximum = Number(limit.value);
  const open = bench.value === 'open';
  const directFits = maximum >= 65;
  const gardenFits = maximum >= (open ? 60 : 100);
  const gardenLegs = open ? '40 steps, then 60 steps' : '100 steps without a rest';
  const suggestion = directFits
    ? gardenFits ? 'Both routes fit. The direct path is shorter.' : 'Only the direct path fits.'
    : gardenFits ? 'Only the garden path fits.' : 'Neither route fits this limit.';
  const next = `${suggestion} Direct path: 65 steps without a rest. Garden path: ${gardenLegs}.`;
  if (result.textContent !== next) result.textContent = next;
}

limit.addEventListener('change', compare);
bench.addEventListener('change', compare);
compare();
panel.hidden = false;
