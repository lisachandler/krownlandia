const panel = document.querySelector('#cast-practice');
if (panel) {
  const get = key => panel.querySelector('#guide-cast-' + key);
  const [bank, current, reel, status] = ['bank', 'current', 'reel', 'status'].map(get);
  let cast = null;
  function show(message) {
    status.textContent = message;
    bank.disabled = current.disabled = cast !== null;
    reel.disabled = cast === null;
  }
  const choices = new Map([
    [bank, ['The float rests beside the bank.', 'The float lifts out, leaving a ring by the bank.']],
    [current, ['The float drifts along the current.', 'The float trails a curved wake back to shore.']]
  ]);
  for (const [button, [out]] of choices) {
    button.addEventListener('click', () => {
      if (!panel.open || cast) return;
      cast = button;
      show(out + ' Reel in when ready.');
      reel.focus();
    });
  }
  reel.addEventListener('click', () => {
    if (!panel.open || !cast) return;
    const previous = cast;
    cast = null;
    show(choices.get(previous)[1] + ' Your line is ready again.');
    previous.focus();
  });
  panel.addEventListener('toggle', () => {
    if (!panel.open && cast) {
      cast = null;
      show('Line ready. Choose where to cast.');
    }
  });
  show('Line ready. Choose where to cast.');
  panel.hidden = false;
}
