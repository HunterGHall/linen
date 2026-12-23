const phone = document.querySelector('.phone');
const labels = {
  idle: 'Connect to phone',
  connecting: 'Connecting to phone. Cancel',
  connected: 'Connected. Disconnect phone'
};
let timer;

function setState(state) {
  phone.dataset.state = state;
  phone.setAttribute('aria-label', labels[state]);
}

phone.onclick = () => {
  clearTimeout(timer);
  if (phone.dataset.state !== 'idle') {
    setState('idle');
    return;
  }
  setState('connecting');
  // Simulate pairing without requesting device access.
  timer = setTimeout(() => setState('connected'), 2180);
};
