const trigger = document.querySelector('.trigger');
const toast = document.querySelector('.toast');
const dismiss = toast.querySelector('button');
const message = toast.querySelector('[role=status]');
const timer = toast.querySelector('.timer');
let countdown;
let hovering = false;

function hideToast() {
  if (document.activeElement === dismiss) trigger.focus({preventScroll: true});
  toast.classList.remove('open');
  dismiss.disabled = true;
  countdown?.cancel();
  countdown = null;
  hovering = false;
}

function syncTimer() {
  if (!countdown) return;
  if (hovering || toast.contains(document.activeElement)) countdown.pause();
  else countdown.play();
}

trigger.onclick = () => {
  toast.classList.add('open');
  dismiss.disabled = false;
  message.textContent = 'Changes saved';
  countdown?.cancel();
  countdown = timer.animate([{transform: 'scaleX(1)'}, {transform: 'scaleX(0)'}],
    {duration: 4500, fill: 'forwards'});
  countdown.onfinish = hideToast;
  syncTimer();
};

toast.onpointerenter = event => {
  hovering = event.pointerType === 'mouse';
  syncTimer();
};
toast.onpointerleave = () => { hovering = false; syncTimer(); };
dismiss.onfocus = syncTimer;
dismiss.onblur = syncTimer;
dismiss.onclick = hideToast;
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && countdown) hideToast();
});
toast.ontransitionend = event => {
  if (event.target === toast && event.propertyName === 'opacity' && !countdown) {
    message.textContent = '';
  }
};
