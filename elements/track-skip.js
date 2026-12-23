const player = document.querySelector('.skip');
const [previous, next] = player.querySelectorAll('button');
const output = player.querySelector('output');
const steps = player.querySelector('.steps');
const dots = Array.from({length: 10}, () => steps.appendChild(document.createElement('i')));
let index = 0;
dots[0].className = 'current';

function skip(direction) {
  const oldText = output.textContent;
  dots[index].className = '';
  index = (index + direction + dots.length) % dots.length;
  dots[index].className = 'current';
  output.textContent = 'Track ' + String(index + 1).padStart(2, '0');
  if (player.dataset.motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // The previous button mirrors the entire SVG, including the moving paths.
  const icon = direction > 0 ? next : previous;
  const [incoming, outgoing, stop] = icon.querySelectorAll('path');
  const timing = {duration: 510, easing: 'cubic-bezier(.35,0,.18,1)'};
  for (const part of [incoming, outgoing, stop, output]) {
    part.getAnimations().forEach(animation => animation.cancel());
  }
  outgoing.animate([
    {transform: 'none', opacity: 1},
    {transform: 'translateX(6px) scale(.82)', opacity: 1, offset: .5},
    {transform: 'translateX(15px) scale(.12)', opacity: 0, offset: .8},
    {transform: 'translateX(15px) scale(0)', opacity: 0}
  ], timing);
  incoming.animate([
    {transform: 'translateX(-15px) scale(.15)', opacity: 0},
    {transform: 'translateX(-9px) scale(.82)', opacity: 1, offset: .5},
    {transform: 'translateX(1px) scale(1.05)', opacity: 1, offset: .86},
    {transform: 'none', opacity: 1}
  ], timing);
  stop.animate([
    {transform: 'none'},
    {transform: 'translateX(5px) scaleY(.8)', offset: .56},
    {transform: 'none'}
  ], timing);

  player.querySelector('.old')?.remove();
  const old = document.createElement('span');
  old.className = 'old';
  old.setAttribute('aria-hidden', 'true');
  old.textContent = oldText;
  output.after(old);
  const slide = {duration: 390, easing: 'cubic-bezier(.35,0,.2,1)'};
  old.animate([
    {transform: 'none', opacity: 1},
    {transform: 'translateX(' + (-direction * 85) + '%)', opacity: 0}
  ], {...slide, fill: 'forwards'}).onfinish = () => old.remove();
  output.animate([
    {transform: 'translateX(' + (direction * 85) + '%)', opacity: 0},
    {transform: 'none', opacity: 1}
  ], slide);
}
previous.onclick = () => skip(-1);
next.onclick = () => skip(1);
document.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  skip(event.key === 'ArrowRight' ? 1 : -1);
});
