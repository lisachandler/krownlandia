const panel = document.getElementById('story-order');
const buttons = [...panel.querySelectorAll('[data-story-moment]')];
const undo = document.getElementById('story-undo');
const status = document.getElementById('story-order-status');
const sequence = [];
const answer = ['start', 'middle', 'end'];

function render() {
  for (const button of buttons) button.setAttribute('aria-disabled', String(sequence.includes(button)));
  undo.setAttribute('aria-disabled', String(!sequence.length));
  const moments = sequence.map((button, i) => (i + 1) + '. ' + button.textContent.trim());
  if (sequence.length === answer.length) {
    moments.push(sequence.every((button, i) => button.dataset.storyMoment === answer[i])
      ? 'This matches the story. What could happen next?'
      : 'This order differs from the story. Use Undo last moment to revise it.');
  }
  status.textContent = moments.join(' ');
}

for (const button of buttons) button.addEventListener('click', () => {
  if (!panel.open || sequence.includes(button)) return;
  sequence.push(button);
  render();
});
undo.addEventListener('click', () => {
  if (!panel.open || !sequence.length) return;
  sequence.pop();
  render();
});
panel.addEventListener('toggle', () => {
  if (panel.open) return;
  sequence.length = 0;
  render();
});
panel.hidden = false;
