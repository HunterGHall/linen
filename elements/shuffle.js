const shuffle = document.querySelector('.shuffle');
const [back, front] = shuffle.querySelectorAll('.line');
const [backHead, frontHead] = shuffle.querySelectorAll('.head');
const gap = shuffle.querySelector('.gap');
let progress = 0;
let frame;

function draw(t) {
  // Retract the rear arrow as the front one sweeps past it.
  const crossing = Math.sin(Math.PI * t) ** 2;
  const rearX = 33 - 9 * crossing;
  const frontX = 33 + 4 * crossing;
  const rearY = 12 + 16 * t;
  const frontY = 28 - 16 * t;
  const rearPath = `M6 12C18 12 ${rearX - 10} ${rearY} ${rearX} ${rearY}`;
  const frontPath = `M6 28C19 28 ${frontX - 12} ${frontY} ${frontX} ${frontY}`;
  back.setAttribute('d', rearPath);
  front.setAttribute('d', frontPath);
  gap.setAttribute('d', frontPath);
  backHead.setAttribute('transform', `translate(${rearX} ${rearY}) scale(${1 - .65 * crossing})`);
  frontHead.setAttribute('transform', `translate(${frontX} ${frontY})`);
}

shuffle.onclick = () => {
  const enabled = shuffle.getAttribute('aria-pressed') !== 'true';
  shuffle.setAttribute('aria-pressed', String(enabled));
  shuffle.dispatchEvent(new CustomEvent('shufflechange', {detail: {enabled}, bubbles: true}));
  cancelAnimationFrame(frame);
  const target = enabled ? 1 : 0;
  const start = performance.now();
  const from = progress;
  const duration = 540 * Math.sqrt(Math.abs(target - from));
  if (!duration || (shuffle.dataset.motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    progress = target;
    draw(progress);
    return;
  }
  function animate(now) {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    progress = from + (target - from) * t * t * (3 - 2 * t);
    draw(progress);
    if (t < 1) frame = requestAnimationFrame(animate);
  }
  frame = requestAnimationFrame(animate);
};
