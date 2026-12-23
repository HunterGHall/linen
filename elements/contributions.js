const activity = document.querySelector('.activity');
const picker = activity.querySelector('[type=color]');
const hex = activity.querySelector('[type=text]');
const grid = activity.querySelector('.squares');
const months = activity.querySelector('.months');
const viewport = activity.querySelector('.viewport');
const tip = activity.querySelector('.tip');

function recolor(color) {
  activity.style.setProperty('--accent', color);
  const [r, g, b] = color.slice(1).match(/../g).map(pair => parseInt(pair, 16));
  activity.classList.toggle('dark-accent', .213*r + .715*g + .072*b < 70);
}
picker.oninput = () => {
  hex.value = picker.value.toUpperCase();
  recolor(picker.value);
};
hex.onfocus = () => hex.select();
hex.oninput = () => {
  let digits = hex.value.trim().replace(/^#/, '');
  if (/^[a-f\d]{3}$/i.test(digits)) digits = digits.replace(/./g, '$&$&');
  if (!/^[a-f\d]{6}$/i.test(digits)) return;
  picker.value = '#' + digits;
  recolor(picker.value);
};
hex.onblur = () => { hex.value = picker.value.toUpperCase(); };
hex.onkeydown = event => { if (event.key === 'Enter') hex.blur(); };

const today = new Date();
const first = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay() - 364, 12);
const dayFormat = new Intl.DateTimeFormat('en-US', {dateStyle: 'medium'});
const monthFormat = new Intl.DateTimeFormat('en-US', {month: 'short'});
const days = [];
// Reproducible sample activity, with busier and quieter stretches.
let seed = 43;
function random() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
}
function setLevel(day, level) {
  day.dataset.level = level;
  day.setAttribute('aria-label', day.dataset.date + ' · Level ' + level + ' of 4');
}
for (let week = 0; week < 53; week++) {
  const label = document.createElement('span');
  const density = .48 + .21 * Math.sin(week * .46) + .22 * random();
  for (let weekday = 0; weekday < 7; weekday++) {
    if (week === 52 && weekday > today.getDay()) break;
    const date = new Date(first);
    date.setDate(first.getDate() + week * 7 + weekday);
    if (date.getDate() === 1 && week < 51) label.textContent = monthFormat.format(date);
    const day = document.createElement('button');
    day.type = 'button';
    day.tabIndex = -1;
    day.dataset.date = dayFormat.format(date);
    const chance = density * (weekday === 0 || weekday === 6 ? .55 : 1);
    setLevel(day, random() < chance ? 1 + Math.floor(4 * random() ** 1.65) : 0);
    grid.append(day);
    days.push(day);
  }
  months.append(label);
}
days.at(-1).tabIndex = 0;
viewport.scrollLeft = viewport.scrollWidth;

function showTip(day) {
  const box = day.getBoundingClientRect();
  tip.textContent = day.getAttribute('aria-label');
  tip.hidden = false;
  const x = box.left + (box.width - tip.offsetWidth) / 2;
  tip.style.left = Math.max(6, Math.min(innerWidth - tip.offsetWidth - 6, x)) + 'px';
  tip.style.top = (box.top > 42 ? box.top - tip.offsetHeight - 7 : box.bottom + 7) + 'px';
}
function hideTip() { tip.hidden = true; }
grid.onpointerover = event => {
  if (event.target.matches('button')) showTip(event.target);
};
grid.onpointerleave = hideTip;
grid.onfocusin = event => {
  grid.querySelector('[tabindex="0"]').tabIndex = -1;
  event.target.tabIndex = 0;
  showTip(event.target);
};
grid.onfocusout = hideTip;
viewport.onscroll = hideTip;
window.addEventListener('resize', hideTip);
grid.onclick = event => {
  const day = event.target;
  if (!day.matches('button')) return;
  setLevel(day, (Number(day.dataset.level) + 1) % 5);
  showTip(day);
};
grid.onkeydown = event => {
  if (event.key === 'Escape') return hideTip();
  const index = days.indexOf(event.target);
  const keys = {ArrowLeft: index - 7, ArrowRight: index + 7, ArrowUp: index - 1,
    ArrowDown: index + 1, Home: 0, End: days.length - 1};
  if (!Object.hasOwn(keys, event.key)) return;
  event.preventDefault();
  days[keys[event.key]]?.focus();
};
