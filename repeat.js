const repeat = document.querySelector('.repeat');
const trail = repeat.querySelector('.trail');
const head = repeat.querySelector('.head');
const length = trail.getTotalLength();
const modes = ['off', 'all', 'one'];
let phase = 0;
let stretch = 0;
let frame;

// One SVG stroke travels along the loop. Its mirrored copy follows half a lap behind.
function draw() {
  const distance = phase * length / 2;
  const point = offset => trail.getPointAtLength((distance + offset + length) % length);
  const tip = point(0);
  const before = point(-.45);
  const after = point(.45);
  const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
  const size = 1 - stretch * .23;
  const tail = 32 - stretch * 12;
  trail.setAttribute('stroke-dasharray', tail + ' ' + (length - tail));
  trail.setAttribute('stroke-dashoffset', tail - distance);
  head.setAttribute('transform', `translate(${tip.x} ${tip.y}) rotate(${angle}) scale(${size})`);
}
draw();

repeat.onclick = () => {
  const index = (modes.indexOf(repeat.dataset.mode) + 1) % modes.length;
  const mode = modes[index];
  repeat.dataset.mode = mode;
  repeat.setAttribute('aria-label', [
    'Repeat off. Enable repeat all',
    'Repeat all. Enable repeat one',
    'Repeat one. Turn repeat off'
  ][index]);
  repeat.dispatchEvent(new CustomEvent('repeatchange', {detail: {mode}, bubbles: true}));

  cancelAnimationFrame(frame);
  if (repeat.dataset.motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    phase = stretch = 0;
    draw();
    return;
  }
  const from = phase;
  const initialStretch = stretch;
  const to = Math.ceil(from + .35);
  const start = performance.now();
  function turn(now) {
    const t = Math.max(0, Math.min(1, (now - start) / 640));
    const ease = 1 - (1 - t) ** 3 * (1 + 3 * t);
    phase = from + (to - from) * ease;
    // Shorten the tails at speed, then let them catch up as the tips settle.
    stretch = initialStretch * (1 - ease) + (1 - initialStretch) * Math.sin(Math.PI * ease);
    if (t === 1) phase = stretch = 0;
    draw();
    if (t < 1) frame = requestAnimationFrame(turn);
  }
  frame = requestAnimationFrame(turn);
};
