const board = document.getElementById('crop-board');
const start = Array.from(document.querySelectorAll('[data-start-crop]'), item => item.textContent.trim());
if (board && start.length === 3) {
  const get = id => document.getElementById('crop-' + id);
  let order = [...start];
  function show() {
    const matched = order[0] === start[1] && order[1] === start[0] && order[2] === start[2];
    get('layout').textContent = order.map((crop, i) => 'Bed ' + (i + 1) + ': ' + crop + '.').join(' ') +
      (matched ? ' This matches the target layout.' : '');
  }
  function reset() { order = [...start]; show(); }
  function swap(i) { [order[i], order[i + 1]] = [order[i + 1], order[i]]; }
  for (const [id, action] of [
    ['left', () => swap(0)], ['right', () => swap(1)], ['rotate', () => order.unshift(order.pop())],
    ['reset', () => { order = [...start]; get('left').focus(); }]
  ]) {
    get(id).addEventListener('click', () => {
      if (!board.open) return;
      action();
      show();
    });
  }
  board.addEventListener('toggle', () => { if (!board.open) reset(); });
  show();
  board.hidden = false;
}
