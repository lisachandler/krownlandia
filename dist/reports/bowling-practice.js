const rack = document.querySelector('#practice-rack');
if (rack) {
  const aim = rack.querySelector('#practice-aim');
  const roll = rack.querySelector('#practice-roll');
  const reset = rack.querySelector('#practice-reset');
  const status = rack.querySelector('#practice-status');
  // Read the same pin groups used by the paper puzzles.
  const groups = new Map([...document.querySelectorAll('#aim-groups tr')].map(row =>
    [row.cells[0].textContent, row.cells[1].textContent.split(', ').map(Number)]));
  let standing, rolls;
  function label(message) {
    status.textContent = `${message}Rolls: ${rolls} of 2. Standing pins: ${[...standing].join(', ')}.`;
  }
  function freshRack() {
    standing = new Set(Array.from({ length: 10 }, (_, i) => i + 1));
    rolls = 0;
    aim.value = 'Center';
    aim.disabled = roll.disabled = false;
    label('');
  }
  roll.addEventListener('click', () => {
    if (!rack.open || rolls >= 2 || !groups.has(aim.value)) return;
    const hit = groups.get(aim.value).filter(pin => standing.delete(pin));
    rolls++;
    label(hit.length ? `Knocked down ${hit.join(', ')}. ` : 'No more pins fell. ');
    if (rolls === 2) {
      aim.disabled = roll.disabled = true;
      reset.focus();
    }
  });
  reset.addEventListener('click', () => {
    if (!rack.open) return;
    freshRack();
    aim.focus();
  });
  freshRack();
  rack.hidden = false;
}
