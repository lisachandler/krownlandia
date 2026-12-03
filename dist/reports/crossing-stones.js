const byId = id => document.getElementById(id);
const panel = byId('crossing-play');
const cells = Array.from({length:5}, (_,i) => byId('crossing-space-'+(i+1)));
const undo = byId('crossing-undo'), reset = byId('crossing-reset'), status = byId('crossing-progress');
const start = 'SS.MM', goal = 'MM.SS', names = {S:'Sun', M:'Moon', '.':'Gap'};
let board = start;
const history = [];

function target(from) {
  const gap = board.indexOf('.');
  const distance = (gap-from) * (board[from] === 'S' ? 1 : -1);
  return board[from] !== '.' && (distance === 1 || distance === 2) ? gap : -1;
}

function render(note = '') {
  const legal = [];
  cells.forEach((cell,i) => {
    const name = names[board[i]], allowed = target(i) !== -1;
    cell.textContent = (i+1) + ': ' + name;
    cell.setAttribute('aria-disabled', String(!allowed));
    if (allowed) legal.push(i+1);
  });
  undo.disabled = reset.disabled = history.length === 0;
  const prompt = board === goal ? 'Both pairs traded ends in '+history.length+' moves.'
    : legal.length ? 'You can move from '+(legal.length === 1 ? 'space ' : 'spaces ')+legal.join(', ')+'.'
    : 'No moves left. Undo a move or start over.';
  status.textContent = note ? note+' '+prompt : prompt;
}

cells.forEach((cell,i) => cell.addEventListener('click', () => {
  if (!panel.open) return;
  const gap = target(i);
  if (gap < 0) return;
  const next = [...board], name = names[board[i]];
  [next[i], next[gap]] = [next[gap], next[i]];
  history.push(board);
  board = next.join('');
  render(name+' moved from '+(i+1)+' to '+(gap+1)+'.');
}));

undo.addEventListener('click', () => {
  if (!panel.open || !history.length) return;
  const last = history.pop(), from = board.indexOf('.');
  board = last;
  render('Move undone.');
  cells[from].focus();
});

reset.addEventListener('click', () => {
  if (!panel.open || !history.length) return;
  board = start;
  history.length = 0;
  render('Starting layout restored.');
  cells[1].focus();
});

render();
panel.hidden = false;
