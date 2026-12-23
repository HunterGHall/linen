const dropdown = document.querySelector('.dropdown');
const trigger = dropdown.querySelector('button');
const list = dropdown.querySelector('[role=listbox]');
const options = [...list.children];
let selected = options.findIndex(item => item.getAttribute('aria-selected') === 'true');
let active = selected;

function highlight(index) {
  active = (index + options.length) % options.length;
  options.forEach((item, i) => item.classList.toggle('active', i === active));
  trigger.setAttribute('aria-activedescendant', options[active].id);
}

function expand(open) {
  list.inert = !open;
  trigger.setAttribute('aria-expanded', String(open));
  if (open) highlight(selected);
  else trigger.removeAttribute('aria-activedescendant');
}

function choose(index) {
  options[selected].setAttribute('aria-selected', 'false');
  selected = index;
  options[selected].setAttribute('aria-selected', 'true');
  trigger.querySelector('span').textContent = options[selected].textContent;
  trigger.value = options[selected].id;
  expand(false);
  trigger.focus({preventScroll: true});
  trigger.dispatchEvent(new Event('change', {bubbles: true}));
}

trigger.value = options[selected].id;
trigger.onclick = () => expand(list.inert);
options.forEach((item, i) => {
  item.onpointerenter = () => { if (!list.inert) highlight(i); };
  item.onclick = () => choose(i);
});
trigger.onkeydown = event => {
  const key = event.key;
  if (key === 'Tab' || key === 'Escape') return expand(false);
  if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    if (!event.repeat) list.inert ? expand(true) : choose(active);
    return;
  }
  const index = options.findIndex(item => item.textContent.toLowerCase().startsWith(key.toLowerCase()));
  if (index < 0 && !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  if (list.inert) expand(true);
  if (index >= 0) highlight(index);
  else if (key === 'Home') highlight(0);
  else if (key === 'End') highlight(options.length - 1);
  else highlight(active + (key === 'ArrowDown' ? 1 : -1));
};
document.addEventListener('pointerdown', event => {
  if (!dropdown.contains(event.target)) expand(false);
});
