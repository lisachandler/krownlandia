const basket = document.querySelector('#basket-practice');
if (basket) {
  const bands = [...basket.querySelectorAll('[data-band]')];
  const handle = basket.querySelector('#basket-handle');
  const result = basket.querySelector('#basket-description');
  const reset = basket.querySelector('#basket-clear');
  const render = () => {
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
  const linked = /^#riverbend-baskets-([ld]{4})-(arched|low)$/.exec(location.hash);
  if (linked) {
    bands.forEach((band, i) => { band.value = linked[1][i] === 'l' ? 'light' : 'dark'; });
    handle.value = linked[2];
    basket.open = true;
  }
  render();
  basket.hidden = false;
  if (linked) basket.scrollIntoView();
}
