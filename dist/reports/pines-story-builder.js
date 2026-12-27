const get = id => document.getElementById(id);
const panel = get('story-builder');
const parts = ['beginning', 'discovery', 'ending'];
const choices = parts.map(part => get('story-'+part));
const result = get('story-result');
const download = get('story-download');
const downloadStatus = get('story-download-status');
let draft = '';

function invalidateDraft() {
  draft = '';
  download.disabled = true;
  downloadStatus.textContent = '';
  show('');
}

function show(message) {
  if (result.textContent !== message) result.textContent = message;
}

for (const choice of choices) choice.addEventListener('change', invalidateDraft);
get('story-read').addEventListener('click', () => {
  if (!panel.open) return;
  const missing = choices.findIndex(choice => !choice.value);
  if (missing !== -1) {
    invalidateDraft();
    show('Choose '+(missing === 2 ? 'an ' : 'a ')+parts[missing]+' first.');
    return;
  }
  const lines = choices.map(choice => get('line-'+choice.value)?.textContent);
  if (!lines.every(Boolean)) {
    invalidateDraft();
    return;
  }
  draft = lines.join(' ');
  download.disabled = false;
  downloadStatus.textContent = '';
  show(draft);
});

download.addEventListener('click', () => {
  if (!panel.open || download.disabled || !draft) return;
  let url, link;
  try {
    url = URL.createObjectURL(new Blob([draft+'\n'], {type:'text/plain;charset=utf-8'}));
    link = document.createElement('a');
    link.href = url;
    link.download = 'whispering-pines-story.txt';
    document.body.append(link);
    link.click();
    downloadStatus.textContent = 'Story download requested.';
  } catch {
    downloadStatus.textContent = 'The download could not start. You can still read or copy the story.';
  } finally {
    link?.remove();
    if (url) setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
});

panel.addEventListener('toggle', () => {
  if (panel.open) return;
  for (const choice of choices) choice.value = '';
  invalidateDraft();
});
panel.hidden = false;
