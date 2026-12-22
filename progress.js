const panel = document.querySelector('.progress');
const track = panel.querySelector('.track');
const percent = panel.querySelector('span');
const duration = 6000;
let start = performance.now();

function tick(now) {
  const time = Math.min(duration, Math.max(0, now - start));
  const value = 100 * time / duration;
  track.style.setProperty('--level', value + '%');
  const whole = String(Math.floor(value));
  if (track.getAttribute('aria-valuenow') !== whole) {
    track.setAttribute('aria-valuenow', whole);
    percent.textContent = whole + '%';
  }
  if (time < duration) {
    requestAnimationFrame(tick);
    return;
  }
  panel.dataset.state = 'done';
  setTimeout(() => {
    panel.dataset.state = 'running';
    start = performance.now();
    tick(start);
  }, 1800);
}

tick(start);
