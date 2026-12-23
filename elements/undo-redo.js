const tiles = [...document.querySelectorAll('.tiles i')];
const demo = document.querySelector('.history');
const output = document.querySelector('output');
const undo = document.querySelector('#undo');
const redo = document.querySelector('#redo');
const add = document.querySelector('#add');
const remove = document.querySelector('#remove');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const arrowLength = Math.ceil(document.querySelector('#arrow').getTotalLength());
let history = [2];
let cursor = 0;

function render() {
  const count = history[cursor];
  tiles.forEach((tile, index) => tile.classList.toggle('filled', index < count));
  output.value = count + ' of ' + tiles.length + ' tiles';
  undo.setAttribute('aria-disabled', cursor === 0);
  redo.setAttribute('aria-disabled', cursor === history.length - 1);
  add.setAttribute('aria-disabled', count === tiles.length);
  remove.setAttribute('aria-disabled', count === 0);
}

function edit(change) {
  const count = history[cursor] + change;
  if (count < 0 || count > tiles.length) return;
  history.splice(cursor + 1, history.length, count);
  cursor++;
  render();
}

function step(direction, button) {
  const destination = cursor + direction;
  if (destination < 0 || destination >= history.length) return;
  cursor = destination;
  render();
  const icon = button.querySelector('svg');
  icon.getAnimations({subtree: true}).forEach(animation => animation.cancel());
  if (reducedMotion.matches && demo.dataset.motion !== 'full') return;
  const trace = icon.querySelector('.trace');
  const duration = 550;
  icon.animate([
    {transform: 'none'},
    {transform: 'translateX(' + direction * 3 + 'px) rotate(' + direction * 20 + 'deg) scale(.86)', offset: .24},
    {transform: 'rotate(' + direction * -5 + 'deg) scale(1.08)', offset: .73},
    {transform: 'none'}
  ], {duration, easing: 'ease-out'});
  icon.firstElementChild.animate([
    {opacity: .2}, {opacity: .2, offset: .67}, {opacity: 1}
  ], {duration});
  trace.animate([
    {opacity: 1, strokeDasharray: String(arrowLength), strokeDashoffset: arrowLength},
    {opacity: 1, strokeDasharray: String(arrowLength), strokeDashoffset: 0, offset: .8},
    {opacity: 0, strokeDasharray: String(arrowLength), strokeDashoffset: 0}
  ], {duration, easing: 'ease-out'});
}

add.onclick = () => edit(1);
remove.onclick = () => edit(-1);
undo.onclick = () => step(-1, undo);
redo.onclick = () => step(1, redo);
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.altKey || !(event.ctrlKey || event.metaKey)) return;
  if (event.target.closest('input, textarea, [contenteditable]')) return;
  const key = event.key.toLowerCase();
  if (key === 'z' && !event.shiftKey) {
    event.preventDefault();
    step(-1, undo);
  } else if (key === 'z' || (key === 'y' && event.ctrlKey)) {
    event.preventDefault();
    step(1, redo);
  }
});
render();
