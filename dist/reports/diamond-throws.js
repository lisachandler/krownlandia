const panel = document.getElementById('throw-practice');
if (panel) {
  const plays = new Map();
  for (const row of document.querySelectorAll('#throws tbody tr')) {
    const [play, base, ball, runner] = Array.from(row.cells, cell => cell.textContent.trim());
    plays.set(play + ':' + base, [Number(ball), Number(runner)]);
  }
  const get = name => document.getElementById('throw-' + name);
  const play = get('play'), delay = get('delay'), result = get('result');
  const beats = n => n + (n === 1 ? ' beat' : ' beats');
  for (const base of ['First', 'Second']) {
    get(base.toLowerCase()).addEventListener('click', () => {
      if (!panel.open) return;
      const timing = plays.get(play.value + ':' + base);
      if (!timing) return;
      const [ballTime, runner] = timing;
      const ball = ballTime + Number(delay.checked);
      const gap = runner - ball;
      const call = gap === 0 ? 'Tie: safe.' : gap > 0 ? 'Out. The ball is ' + beats(gap) + ' early.' : 'Safe. The ball is ' + beats(-gap) + ' late.';
      result.textContent = 'Play ' + play.value + ', ' + base.toLowerCase() + ' base. Ball: ' + beats(ball) +
        '. Runner: ' + beats(runner) + '. ' + call;
    });
  }
  function clearResult() { result.textContent = ''; }
  play.addEventListener('change', clearResult);
  delay.addEventListener('change', clearResult);
  panel.addEventListener('toggle', () => {
    if (!panel.open) { play.value = 'A'; delay.checked = false; clearResult(); }
  });
  panel.hidden = false;
}
