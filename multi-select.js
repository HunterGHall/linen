const multi = document.querySelector('.multi');
const toggle = multi.querySelector('.toggle');
const tags = multi.querySelector('.tags');
const topics = multi.querySelector('#topics');
const choices = [...topics.querySelectorAll('input')];

function expand(open) {
  topics.inert = !open;
  toggle.setAttribute('aria-expanded', String(open));
}

for (const choice of choices) {
  choice.parentElement.insertAdjacentHTML('beforeend',
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path pathLength="1" d="m4 10 4 4 8-8"/></svg>');
  const tag = document.createElement('button');
  tag.setAttribute('aria-label', 'Remove ' + choice.value);
  tag.textContent = choice.value;
  tag.insertAdjacentHTML('beforeend',
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m6 6 8 8M14 6l-8 8"/></svg>');
  function sync() {
    if (choice.checked) tags.append(tag);
    else tag.remove();
  }
  tag.onclick = event => {
    event.stopPropagation();
    const next = tag.nextElementSibling || tag.previousElementSibling || toggle;
    choice.click();
    next.focus({preventScroll: true});
  };
  choice.onchange = sync;
  sync();
}

multi.querySelector('.field').onclick = () => {
  expand(topics.inert);
  toggle.focus({preventScroll: true});
};
multi.onkeydown = event => {
  if (event.key === 'Escape') {
    expand(false);
    toggle.focus();
  }
  if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  expand(true);
  const i = choices.indexOf(event.target);
  const next = event.key === 'ArrowDown' ? (i + 1) % choices.length : i <= 0 ? choices.length - 1 : i - 1;
  choices[next].focus();
};
function closeOutside(event) {
  if (!multi.contains(event.target)) expand(false);
}
document.addEventListener('pointerdown', closeOutside);
document.addEventListener('focusin', closeOutside);
