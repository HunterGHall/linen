const range = document.querySelector('.range');
const rail = range.querySelector('.rail');
const track = rail.querySelector('.track');
const [low, high] = rail.querySelectorAll('input');
const [left, right] = range.querySelectorAll('span');
let drag;

function render() {
  low.max = high.value;
  high.min = low.value;
  left.textContent = low.value;
  right.textContent = high.value;
  range.style.setProperty('--low', low.value + '%');
  range.style.setProperty('--high', high.value + '%');
}
range.addEventListener('input', render);
render();

function update(event) {
  if (drag?.id !== event.pointerId) return;
  const position = (event.clientX - drag.box.left) * 100 / drag.box.width;
  // When the thumbs overlap, the first movement chooses which end to move.
  if (!drag.input) {
    const movement = position - drag.start;
    if (Math.abs(movement) < .5) return;
    drag.input = movement < 0 ? low : high;
  }
  const input = drag.input;
  if (!input.classList.contains('active')) {
    input.focus({preventScroll: true});
    input.classList.add('active');
  }
  const before = input.value;
  input.value = Math.round(position - drag.offset);
  if (input.value !== before) input.dispatchEvent(new Event('input', {bubbles: true}));
}

rail.onpointerdown = event => {
  if (drag || event.button !== 0 || !event.isPrimary) return;
  const box = track.getBoundingClientRect();
  const start = (event.clientX - box.left) * 100 / box.width;
  const a = low.valueAsNumber, b = high.valueAsNumber;
  const nearest = start < (a + b) / 2 ? low : high;
  const gap = start - nearest.valueAsNumber;
  const onThumb = Math.abs(gap) * box.width / 100 <= 9;
  drag = {
    id: event.pointerId, box, start,
    input: a === b && onThumb ? null : nearest,
    offset: onThumb ? gap : 0,
    original: [a, b]
  };
  rail.setPointerCapture(event.pointerId);
  range.classList.add('dragging');
  update(event);
};
rail.onpointermove = update;
rail.onpointerup = event => {
  update(event);
  finish(event);
};
function finish(event) {
  if (drag?.id !== event.pointerId) return;
  const {input, original} = drag;
  drag = null;
  range.classList.remove('dragging');
  if (!input) return;
  input.classList.remove('active');
  if (input.valueAsNumber !== original[input === low ? 0 : 1]) {
    input.dispatchEvent(new Event('change', {bubbles: true}));
  }
}
rail.onpointercancel = rail.onlostpointercapture = finish;
