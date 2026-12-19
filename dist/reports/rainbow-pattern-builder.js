const get = id => document.getElementById('rainbow-' + id);
const panel = get('builder'), clue = get('clue'), reveal = get('reveal'), answer = get('answer');
const picks = ['first', 'second', 'third'].map(get);

function render() {
  const group = picks.map(input => input.value.toLowerCase()).filter(Boolean);
  const shown = [...group, ...group, ...group.slice(0, -1)];
  clue.textContent = 'Clue: ' + shown.join(', ') + '. What comes next?';
  answer.textContent = 'Next: ' + group.at(-1) + '. The chosen group is ' + group.join(', ') + '.';
}

picks.forEach(input => input.addEventListener('change', () => {
  if (!panel.open) return;
  reveal.open = false;
  render();
}));
panel.addEventListener('toggle', () => {
  if (!panel.open) {
    picks[0].value = 'Circle';
    picks[1].value = 'Square';
    picks[2].value = '';
    reveal.open = false;
    render();
  }
});
render();
panel.hidden = false;
