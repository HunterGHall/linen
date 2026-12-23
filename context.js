const note = document.querySelector('.note');
const title = document.querySelector('#name');
const editor = note.querySelector('input');
const more = document.querySelector('#more');
const menu = document.querySelector('#actions');
const items = [...menu.children];
let hold;

function closeMenu(restore = false) {
  menu.inert = true;
  more.setAttribute('aria-expanded', 'false');
  if (restore) more.focus({preventScroll: true});
}

function openMenu(x, y, keyboard = false) {
  clearTimeout(hold);
  const w = menu.offsetWidth, h = menu.offsetHeight;
  const left = Math.max(10, Math.min(x, innerWidth - w - 10));
  const top = Math.max(10, y + h + 10 > innerHeight ? y - h : y);
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
  menu.style.transformOrigin = (x - left) + 'px ' + (y - top) + 'px';
  menu.inert = false;
  more.setAttribute('aria-expanded', 'true');
  if (keyboard) items[0].focus({preventScroll: true});
}

function openAtButton(keyboard) {
  const box = more.getBoundingClientRect();
  openMenu(box.right - menu.offsetWidth, box.bottom + 6, keyboard);
}

more.onclick = event => {
  if (menu.inert) openAtButton(event.detail === 0);
  else closeMenu();
};
note.oncontextmenu = event => {
  if (event.target === editor) return;
  event.preventDefault();
  openMenu(event.clientX, event.clientY);
};
note.onpointerdown = event => {
  if (event.pointerType !== 'touch' || event.target.closest('button,input')) return;
  hold = setTimeout(() => openMenu(event.clientX, event.clientY), 480);
};
note.onpointerup = note.onpointercancel = note.onpointerleave = () => clearTimeout(hold);
document.addEventListener('pointerdown', event => {
  if (!menu.contains(event.target) && !more.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.target === editor) return;
  if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
    event.preventDefault();
    openAtButton(true);
    return;
  }
  if (menu.inert) return;
  if (event.key === 'Escape') return closeMenu(true);
  if (event.key === 'Tab') return closeMenu();
  const i = items.indexOf(document.activeElement);
  const keys = {ArrowDown: (i + 1) % items.length, ArrowUp: i <= 0 ? items.length - 1 : i - 1,
    Home: 0, End: items.length - 1};
  if (!Object.hasOwn(keys, event.key)) return;
  event.preventDefault();
  items[keys[event.key]].focus();
});
window.addEventListener('resize', () => closeMenu());

items[0].onclick = () => {
  closeMenu();
  editor.value = title.textContent;
  title.hidden = true;
  editor.hidden = false;
  editor.select();
};
editor.onkeydown = event => {
  if (event.key === 'Escape') editor.value = title.textContent;
  if (event.key === 'Escape' || event.key === 'Enter') more.focus();
};
editor.onblur = () => {
  title.textContent = editor.value.trim() || title.textContent;
  editor.hidden = true;
  title.hidden = false;
};
items[1].onclick = () => {
  const star = note.querySelector('.star');
  const hidden = star.toggleAttribute('hidden');
  items[1].setAttribute('aria-checked', String(!hidden));
  closeMenu(true);
};
items[2].onclick = () => {
  const archived = note.classList.toggle('archived');
  items[2].setAttribute('aria-checked', String(archived));
  items[2].querySelector('span').textContent = archived ? 'Restore' : 'Archive';
  closeMenu(true);
};
