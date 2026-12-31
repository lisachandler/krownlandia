const ring = ['s','sw','w','nw','n','ne','e','se'];
const labels = {s:'Gate',sw:'Southwest path',w:'West path',nw:'Northwest rest',n:'North path',ne:'Northeast rest',e:'East path',se:'Southeast path'};
const closures = {open:[],west:['w'],east:['e'],both:['w','e']};

export function planWalk(rest, availability) {
  if (!['nw','ne'].includes(rest) || !Object.hasOwn(closures, availability)) return null;
  const closed = closures[availability];
  const routes = [1,-1].map(direction => {
    const route = ['s'];
    for (let step = 1; step < ring.length; step++) {
      const next = ring[(step * direction + ring.length) % ring.length];
      if (closed.includes(next)) return null;
      route.push(next);
      if (next === rest) return route;
    }
    return null;
  }).filter(Boolean).sort((a,b) => a.length-b.length);
  return {route:routes[0] || null,closed:[...closed]};
}

const practice = document.getElementById('route-practice');
const rest = document.getElementById('rest-choice');
const availability = document.getElementById('path-choice');
const status = document.getElementById('route-status');
const reset = document.getElementById('route-reset');
function update() {
  const result = planWalk(rest.value, availability.value);
  if (!result) return;
  const {route,closed} = result;
  for (const id of ring) {
    const cell = document.getElementById(id);
    const onRoute = Boolean(route?.includes(id));
    cell.toggleAttribute('data-route',onRoute);
    cell.toggleAttribute('data-closed',closed.includes(id));
    cell.querySelector('small').textContent = closed.includes(id) ? 'Closed' : onRoute ? 'On route' : '';
  }
  status.textContent = route
    ? route.map(id => labels[id]).join(' → ') + '. ' + (route.length-1) + ' moves there; ' + (route.length-1)*2 + ' for the return trip by the same path.'
    : labels[rest.value] + ' is unreachable. Both side paths are closed; the yard stays separate.';
}
rest.addEventListener('change',update);
availability.addEventListener('change',update);
reset.addEventListener('click',()=>{rest.value='nw';availability.value='open';update();rest.focus();});
update();
practice.hidden=false;
