const get = id => document.getElementById(id);
const panel = get('shot-order');
const picker = get('shot-program');
const orderStatus = get('shot-order-status');
const captions = get('shot-order-captions');
const reset = get('shot-reset');
const programs = Array.from(document.querySelectorAll('section[aria-labelledby="storyboard"] .storyboardFrames'), frames =>
  Array.from(frames.querySelectorAll('figcaption'), item => ({
    scale: item.querySelector('b').textContent.split(' · ').at(-1),
    lines: Array.from(item.querySelectorAll('span'), line => line.textContent)
  }))
);
const original = [0, 1, 2];
let order = [...original];

function render() {
  const shots = programs[Number(picker.value)];
  captions.replaceChildren(...order.map(index => {
    const shot = shots[index], item = document.createElement('li');
    item.textContent = shot.scale+': '+shot.lines.join(' ');
    return item;
  }));
  orderStatus.textContent = 'Shot order: '+order.map(index => shots[index].scale).join(', ')+'.';
  reset.setAttribute('aria-disabled', String(order.every((index, i) => index === original[i])));
}
function restore() { order = [...original]; render(); }
picker.addEventListener('change', () => { if (panel.open) restore(); });
get('shot-swap').addEventListener('click', () => {
  if (!panel.open) return;
  [order[0], order[1]] = [order[1], order[0]]; render();
});
get('shot-rotate').addEventListener('click', () => {
  if (!panel.open) return;
  order.push(order.shift()); render();
});
reset.addEventListener('click', () => {
  if (panel.open && !order.every((index, i) => index === original[i])) restore();
});
panel.addEventListener('toggle', () => {
  if (panel.open) return;
  picker.value = '0'; restore();
});
render();
panel.hidden = false;
