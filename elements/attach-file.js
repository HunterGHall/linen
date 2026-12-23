const attachment = document.querySelector('.attachment');
const picker = attachment.querySelector('input');
const pick = attachment.querySelector('.pick');
const remove = attachment.querySelector('.remove');
const filename = attachment.querySelector('.filename');
const reveal = attachment.querySelector('.reveal');
const status = document.querySelector('.status');

pick.onclick = () => picker.click();
picker.onchange = () => {
  const file = picker.files[0];
  if (!file) return;
  filename.textContent = filename.title = file.name;
  reveal.inert = false;
  attachment.classList.add('attached');
  pick.setAttribute('aria-label', 'Replace attachment');
  remove.setAttribute('aria-label', 'Remove ' + file.name);
  status.textContent = 'Attached ' + file.name;
};
remove.onclick = () => {
  picker.value = '';
  pick.setAttribute('aria-label', 'Attach file');
  pick.focus();
  reveal.inert = true;
  attachment.classList.remove('attached');
  status.textContent = 'Attachment removed';
};
