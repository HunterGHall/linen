const calendar = document.querySelector('.calendar');
const days = calendar.querySelector('.days');
const heading = calendar.querySelector('h1');
const output = calendar.querySelector('output');
const [previous, next] = calendar.querySelectorAll('header button');
const format = options => new Intl.DateTimeFormat('en-US', options);
const monthName = format({month: 'long', year: 'numeric'});
const fullDate = format({dateStyle: 'full'});
const shortDate = format({dateStyle: 'medium'});
const date = (year, month, day) => new Date(year, month, day, 12);
function today() {
  const now = new Date();
  return date(now.getFullYear(), now.getMonth(), now.getDate());
}
let selected = today();
let cursor = selected;
let visibleMonth;
function animate(element, frames, duration) {
  if (calendar.dataset.motion !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  element.getAnimations().forEach(animation => animation.cancel());
  element.animate(frames, {duration, easing: 'cubic-bezier(.22,.75,.24,1)'});
}
function render(focus = false) {
  const y = cursor.getFullYear(), m = cursor.getMonth();
  const first = date(y, m, 1);
  const direction = visibleMonth ? Math.sign(first - visibleMonth) : 0;
  visibleMonth = first;
  heading.textContent = monthName.format(first);
  const current = today();
  const buttons = Array.from({length: 42}, (_, i) => {
    const day = date(y, m, i + 1 - first.getDay());
    const button = document.createElement('button');
    button.textContent = day.getDate();
    button.classList.toggle('outside', day.getMonth() !== m);
    button.tabIndex = +day === +cursor ? 0 : -1;
    button.setAttribute('aria-label', fullDate.format(day));
    button.setAttribute('aria-pressed', +day === +selected);
    if (+day === +current) button.setAttribute('aria-current', 'date');
    button.onclick = () => choose(day);
    return button;
  });
  days.replaceChildren(...buttons);
  if (direction) {
    animate(days, [{opacity: .2, transform: 'translateX(' + direction * 12 + 'px)'}, {opacity: 1, transform: 'none'}], 310);
  }
  if (focus) days.querySelector('[tabindex="0"]').focus({preventScroll: true});
}
function choose(day) {
  cursor = selected = day;
  output.value = shortDate.format(day);
  render(true);
  animate(days.querySelector('[aria-pressed=true]'), [{transform: 'scale(.8)'}, {transform: 'scale(1)'}], 240);
}
function changeMonth(step, focus = false) {
  const y = cursor.getFullYear(), m = cursor.getMonth() + step;
  const last = date(y, m + 1, 0).getDate();
  cursor = date(y, m, Math.min(last, cursor.getDate()));
  render(focus);
}
previous.onclick = () => changeMonth(-1);
next.onclick = () => changeMonth(1);
calendar.querySelector('footer button').onclick = () => choose(today());
days.onkeydown = event => {
  const offsets = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7,
    Home: -cursor.getDay(), End: 6 - cursor.getDay()};
  if (event.key === 'PageUp' || event.key === 'PageDown') {
    event.preventDefault();
    changeMonth(event.key === 'PageUp' ? -1 : 1, true);
  } else if (Object.hasOwn(offsets, event.key)) {
    event.preventDefault();
    cursor = date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + offsets[event.key]);
    render(true);
  }
};
output.value = shortDate.format(selected);
render();
