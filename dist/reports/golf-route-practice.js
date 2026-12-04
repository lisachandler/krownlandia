const panel = document.querySelector('#route-practice');
if (panel) {
  const rows = document.querySelectorAll('#route-table tr');
  const graph = new Map([...rows].map(({cells}) =>
    [cells[0].textContent, [cells[1].textContent, cells[2].textContent]]));
  const shots = [...panel.querySelectorAll('[data-shot]')];
  const reset = panel.querySelector('#route-reset');
  const status = panel.querySelector('#route-status');
  const history = panel.querySelector('#route-history');
  let place, count, farGreen;
  function describe() {
    const done = place === 'Cup';
    shots.forEach((button, i) => {
      const name = button.dataset.shot;
      button.disabled = done;
      button.textContent = done ? name : `${name} to ${graph.get(place)[i]}`;
    });
    status.textContent = `${done ? 'At the cup' : 'Current spot: ' + place}. ${count} ${count === 1 ? 'stroke' : 'strokes'}.${farGreen ? ' Far green visited.' : ''}`;
  }
  function start() {
    place = 'Tee'; count = 0; farGreen = false;
    history.replaceChildren();
    describe();
  }
  shots.forEach((button, i) => button.addEventListener('click', () => {
    if (!panel.open || place === 'Cup') return;
    place = graph.get(place)[i];
    count++;
    farGreen ||= place === 'Far green';
    const step = document.createElement('li');
    step.textContent = `${button.dataset.shot} to ${place}`;
    history.append(step);
    describe();
    if (place === 'Cup') reset.focus();
  }));
  reset.addEventListener('click', () => {
    if (!panel.open) return;
    start();
    shots[0].focus();
  });
  start();
  panel.hidden = false;
}
