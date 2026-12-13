const get = id => document.getElementById(id);
const panel = get('story-builder');
const parts = ['beginning', 'discovery', 'ending'];
const choices = parts.map(part => get('story-'+part));
const result = get('story-result');

function show(message) {
  if (result.textContent !== message) result.textContent = message;
}

for (const choice of choices) choice.addEventListener('change', () => show(''));
get('story-read').addEventListener('click', () => {
  if (!panel.open) return;
  const missing = choices.findIndex(choice => !choice.value);
  if (missing !== -1) {
    show('Choose '+(missing === 2 ? 'an ' : 'a ')+parts[missing]+' first.');
    return;
  }
  const lines = choices.map(choice => get('line-'+choice.value)?.textContent);
  if (lines.every(Boolean)) show(lines.join(' '));
});

panel.addEventListener('toggle', () => {
  if (panel.open) return;
  for (const choice of choices) choice.value = '';
  show('');
});
panel.hidden = false;
