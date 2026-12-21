const get = key => document.getElementById('moon-' + key);
const panel = get('practice'), scene = get('scene'), view = get('view');
const check = get('check'), feedback = get('feedback');
const observations = {
  steps: 'From the steps, the moon is left of the roof and the lamp is outside the frame.',
  garden: 'From the garden, you can see the lamp, but the roof hides the moon.',
  river: 'From the river path, you can see the lamp to the left of the tower and the moon to the right of the roof.',
};
const matches = {both:'river', blocked:'garden', left:'steps'};

function resetFeedback() {
  check.disabled = !view.value;
  feedback.textContent = '';
}
scene.addEventListener('change', resetFeedback);
view.addEventListener('change', resetFeedback);
check.addEventListener('click', () => {
  if (!panel.open || check.disabled) return;
  feedback.textContent = observations[view.value] + (matches[scene.value] === view.value
    ? ' This view fits the scene.'
    : ' This view leaves out or changes a detail your scene needs. Try another.');
});
panel.addEventListener('toggle', () => {
  if (!panel.open) {
    scene.value = 'both';
    view.value = '';
    resetFeedback();
  }
});
resetFeedback();
panel.hidden = false;

const pair = get('pair'), pairResult = get('pair-result');
const changes = {
  'steps-garden': 'The roof blocks the moon, and the garden lamp comes into view.',
  'garden-river': 'The lamp stays visible to the left of the tower. The moon comes into view to the right of the roof.',
  'river-steps': 'The lamp leaves the frame, and the moon appears on the other side of the roof.',
};
for (const button of pair.querySelectorAll('[data-moon-move]')) {
  button.addEventListener('click', () => {
    if (pair.open) pairResult.textContent = button.textContent.trim() + ': ' + changes[button.dataset.moonMove];
  });
}
pair.addEventListener('toggle', () => {
  if (!pair.open) pairResult.textContent = '';
});
pair.hidden = false;
