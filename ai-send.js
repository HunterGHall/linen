const send = document.querySelector('.ai-send');
let timer;

function state(name, label, locked = false) {
  send.dataset.state = name;
  send.setAttribute('aria-label', label);
  send.setAttribute('aria-disabled', String(locked));
}

function reset() {
  clearTimeout(timer);
  const completed = send.dataset.state === 'done';
  state(completed ? 'reset' : 'cancel', 'Returning to send', true);
  timer = setTimeout(() => state('idle', 'Send message'), 165);
}

send.onclick = () => {
  if (send.dataset.state === 'running') return reset();
  if (send.dataset.state !== 'idle') return;
  state('running', 'Stop response');
  // Demo only. No prompt or network request is sent.
  timer = setTimeout(() => {
    state('done', 'Response complete', true);
    timer = setTimeout(reset, 1150);
  }, 3200);
};
