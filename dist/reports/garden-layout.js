const board = document.getElementById('crop-board');
const start = Array.from(document.querySelectorAll('[data-start-crop]'), item => item.textContent.trim());
if (board && start.length === 3) {
  const get = id => document.getElementById('crop-' + id);
  let order = [...start], swaps = 0, rotations = 0;
  function show() {
    const matched = order[0] === start[1] && order[1] === start[0] && order[2] === start[2];
    const moves = swaps + rotations;
    const count = (value, singular, plural) => value + ' ' + (value === 1 ? singular : plural);
    get('layout').textContent = order.map((crop, i) => 'Bed ' + (i + 1) + ': ' + crop + '.').join(' ') +
      ' ' + count(moves, 'move', 'moves') + ': ' + count(swaps, 'swap', 'swaps') + ', ' +
      count(rotations, 'rotation', 'rotations') + '.' + (matched ? ' This matches the target layout.' : '');
  }
  function reset() { order = [...start]; swaps = rotations = 0; }
  function swap(i) { [order[i], order[i + 1]] = [order[i + 1], order[i]]; swaps++; }
  for (const [id, action] of [
    ['left', () => swap(0)], ['right', () => swap(1)], ['rotate', () => { order.unshift(order.pop()); rotations++; }],
    ['reset', () => { reset(); get('left').focus(); }]
  ]) {
    get(id).addEventListener('click', () => {
      if (!board.open) return;
      action();
      show();
    });
  }
  board.addEventListener('toggle', () => { if (!board.open) { reset(); show(); } });
  show();
  board.hidden = false;
}

const care = document.getElementById('care-board');
if (care) {
  const form = document.getElementById('care-choices');
  const result = document.getElementById('care-result');
  const beds = [
    ['carrot', 'Carrot', 'water'],
    ['tomato', 'Tomato', 'support'],
    ['leafy', 'Leafy', 'observe']
  ];
  const choices = [
    ['', 'Choose an action'],
    ['water', 'Water the practice bed'],
    ['support', 'Check the support'],
    ['observe', 'Look without changing the bed']
  ];
  for (const [key] of beds) {
    const select = form.elements.namedItem(key);
    for (const [value, label] of choices) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      select.append(option);
    }
  }
  form.addEventListener('change', () => { result.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!care.open) return;
    const retry = beds.filter(([key, , answer]) => form.elements.namedItem(key).value !== answer);
    result.textContent = retry.length
      ? 'Recheck the clue for: ' + retry.map(([, label]) => label.toLowerCase()).join(', ') + '.'
      : 'All three actions match their clues.';
  });
  care.addEventListener('toggle', () => {
    if (care.open) return;
    form.reset();
    result.textContent = '';
  });
  care.hidden = false;
}
