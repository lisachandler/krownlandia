const basket = document.querySelector('#basket-practice');
if (basket) {
  const bands = [...basket.querySelectorAll('[data-band]')];
  const handle = basket.querySelector('#basket-handle');
  const result = basket.querySelector('#basket-description');
  const reset = basket.querySelector('#basket-clear');
  const marks = [...basket.querySelectorAll('[data-basket-mark]')];
  const grip = basket.querySelector('#basket-sketch-handle');
  const fills = {light:'#d8b77a', dark:'#805032'};
  const grips = {arched:'M 12 59 C 12 4 108 4 108 59',low:'M 12 59 C 12 30 108 30 108 59'};
  const render = () => {
    marks.forEach((mark,i)=>{
      const color=bands[i].value;
      mark.setAttribute('fill',fills[color] || 'none');
      mark.setAttribute('stroke-dasharray',color ? 'none' : '3 2');
    });
    grip.setAttribute('d',grips[handle.value] || '');
    const chosen = bands.filter(band => band.value).length;
    const pattern = bands.map(band => band.value || 'empty').join(', ');
    result.textContent = chosen === 4 && handle.value
      ? `Basket preview: ${pattern}, bottom to top, with a ${handle.value} handle.`
      : `${chosen} of 4 bands chosen. Bottom to top: ${pattern}. Handle: ${handle.value || 'none'}.`;
  };
  bands.forEach(band => band.addEventListener('change', render));
  handle.addEventListener('change', render);
  reset.addEventListener('click', () => {
    [...bands, handle].forEach(choice => { choice.value = ''; });
    render();
    bands[0].focus();
  });
  // Legacy complete-design fragments stay valid. Partial in-park bands are a prefix.
  const match = /^#riverbend-baskets-([ldn]{4})-(arched|low|none)$/.exec(location.hash);
  const linked = match && /^[ld]+n*$/.test(match[1]) && (!match[1].includes('n') || match[2]==='none') ? match : null;
  if (linked) {
    bands.forEach((band, i) => { band.value = linked[1][i] === 'l' ? 'light' : linked[1][i] === 'd' ? 'dark' : ''; });
    handle.value = linked[2] === 'none' ? '' : linked[2];
    basket.open = true;
  }
  render();
  basket.hidden = false;
  if (linked) {
    basket.scrollIntoView();
    basket.querySelector('summary')?.focus({preventScroll:true});
  }
}
