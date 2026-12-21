const get = id => document.getElementById('label-' + id);
const panel = get('practice'), object = get('object'), lines = get('lines'), result = get('result');
const roles = [
  ['', 'Choose what this line does'],
  ['observe', 'Describes what you can observe'],
  ['guess', 'Suggests what might explain it'],
  ['check', 'Names a clue that could help you check'],
];
const examples = {
  key: [
    ['guess', 'Someone might have planned to write which lock it opens.'],
    ['check', 'A dated list with drawings of the keys could help check that.'],
    ['observe', 'A blank label is tied to the key.'],
  ],
  stool: [
    ['observe', 'One edge of the stool is smoother than the other.'],
    ['check', 'A repair note might tell us whether the edge was sanded.'],
    ['guess', 'The edge might have worn down where people often held it.'],
  ],
  cup: [
    ['check', 'A sewing box with matching threads would be another clue.'],
    ['observe', 'The cup holds short pieces of red and white thread.'],
    ['guess', 'It could have held scraps from mending.'],
  ],
};
let choices = [];
function showObject() {
  lines.replaceChildren();
  result.textContent = '';
  choices = examples[object.value].map(([, text], i) => {
    const row = document.createElement('p');
    const label = document.createElement('label'), select = document.createElement('select');
    select.id = 'label-line-' + i;
    label.htmlFor = select.id;
    label.textContent = (i + 1) + '. ' + text + ' ';
    for (const [value, description] of roles) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = description;
      select.append(option);
    }
    select.addEventListener('change', () => { result.textContent = ''; });
    row.append(label, select);
    lines.append(row);
    return select;
  });
}
object.addEventListener('change', showObject);
get('check').addEventListener('click', () => {
  if (!panel.open) return;
  const revisit = choices.flatMap((choice, i) => choice.value === examples[object.value][i][0] ? [] : [i + 1]);
  result.textContent = revisit.length ? 'Take another look at ' +
    (revisit.length === 1 ? 'line ' : 'lines ') + revisit.join(', ') +
    '. Look for what is visible, what might explain it, or what evidence could help.'
    : 'All three parts match. Try writing another explanation while keeping the observation the same.';
});
panel.addEventListener('toggle', () => {
  if (panel.open) return;
  object.value = 'key';
  showObject();
});
showObject();
panel.hidden = false;
