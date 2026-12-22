const pages = document.querySelector('.pages');
const nav = document.querySelector('.pagination nav');
const numbers = nav.querySelector('.numbers');
const [previous, next] = nav.querySelectorAll('button');
const pageSize = Math.ceil(linenElements.length / 5);
const count = Math.ceil(linenElements.length / pageSize);
pages.style.setProperty('--rows', pageSize);
numbers.style.setProperty('--count', count);
let current = -1;

function showPage(index) {
  if (index === current || index < 0 || index >= count) return;
  pages.style.setProperty('--from', current < 0 ? '0px' : index > current ? '9px' : '-9px');
  current = index;
  previous.disabled = index === 0;
  next.disabled = index === count - 1;
  numbers.style.setProperty('--position', index * 100 + '%');
  [...numbers.children].forEach((button, i) => {
    if (i === index) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  const start = index * pageSize;
  pages.replaceChildren(...linenElements.slice(start, start + pageSize).map(([name, file], i) => {
    const link = document.createElement('a');
    link.href = file + '.html';
    link.textContent = name;
    link.dataset.index = String(start + i + 1).padStart(2, '0');
    return link;
  }));
}

for (let i = 0; i < count; i++) {
  const button = document.createElement('button');
  button.textContent = i + 1;
  button.setAttribute('aria-label', 'Page ' + (i + 1));
  button.onclick = () => showPage(i);
  numbers.append(button);
}
previous.onclick = () => showPage(current - 1);
next.onclick = () => showPage(current + 1);
nav.onkeydown = event => {
  const keys = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: count - 1};
  if (!Object.hasOwn(keys, event.key)) return;
  event.preventDefault();
  showPage(keys[event.key]);
  numbers.children[current].focus();
};
showPage(0);
