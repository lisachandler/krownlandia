const byId = id => document.getElementById(id);
const panel = byId('crossing-play');
const cells = Array.from({length:5}, (_,i) => byId('crossing-space-'+(i+1)));
const hint = byId('crossing-hint');
const undo = byId('crossing-undo'), reset = byId('crossing-reset'), status = byId('crossing-progress');
const start = 'SS.MM', goal = 'MM.SS', names = {S:'Sun', M:'Moon', '.':'Gap'};
let board = start;
const history = [];

function target(from, layout = board) {
  const gap = layout.indexOf('.');
  const distance = (gap-from) * (layout[from] === 'S' ? 1 : -1);
  return layout[from] !== '.' && (distance === 1 || distance === 2) ? gap : -1;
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


function moved(layout, from, gap) {
  const next = [...layout];
  [next[from], next[gap]] = [next[gap], next[from]];
  return next.join('');
}

// Each move advances a piece in its direction, so this search cannot cycle.
const waysForward = new Map([[goal, null]]);
function winningMove(layout) {
  if (waysForward.has(layout)) return waysForward.get(layout);
  for (let from = 0; from < layout.length; from++) {
    const gap = target(from, layout);
    if (gap >= 0 && winningMove(moved(layout, from, gap)) !== -1) {
      waysForward.set(layout, from);
      return from;
    }
  }
  waysForward.set(layout, -1);
  return -1;
}
hint.addEventListener('click', () => {
  if (!panel.open) return;
  const from = winningMove(board);
  if (from === null) return render('Both pairs already traded ends.');
  if (from >= 0) return render('Try moving the '+names[board[from]].toLowerCase()+' from space '+(from+1)+' to space '+(board.indexOf('.')+1)+'.');
  const recover = history.findLastIndex(layout => winningMove(layout) !== -1);
  const steps = history.length-recover;
  render('This layout cannot be finished. Undo '+steps+' '+(steps === 1 ? 'move' : 'moves')+' to return to a layout you can finish.');
});

cells.forEach((cell,i) => cell.addEventListener('click', () => {
  if (!panel.open) return;
  const gap = target(i);
  if (gap < 0) return;
  const name = names[board[i]];
  history.push(board);
  board = moved(board,i,gap);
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
