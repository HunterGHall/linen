const controls = document.querySelector('.tracks');
const [previous, next] = controls.querySelectorAll('button');
const output = controls.querySelector('output');
const trackCount = 12;
let index = 0;

function skip(direction) {
  index = (index + direction + trackCount) % trackCount;
  output.textContent = 'Track ' + String(index + 1).padStart(2, '0');
  if (controls.dataset.motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const icon = (direction === 1 ? next : previous).querySelector('svg');
  for (const element of [icon, output]) {
    element.getAnimations().forEach(animation => animation.cancel());
  }
  icon.animate([
    {transform: 'translateX(0)'},
    {transform: 'translateX(' + direction * 4 + 'px)', offset: .35},
    {transform: 'translateX(0)'}
  ], {duration: 320, easing: 'ease-in-out'});
  output.animate([
    {transform: 'translateX(' + direction * 10 + 'px)', opacity: .15},
    {transform: 'translateX(0)', opacity: 1}
  ], {duration: 280, easing: 'cubic-bezier(.22,.8,.24,1)'});
}

previous.onclick = () => skip(-1);
next.onclick = () => skip(1);
controls.onkeydown = event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  skip(event.key === 'ArrowRight' ? 1 : -1);
};
