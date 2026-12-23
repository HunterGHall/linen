const sheet = document.querySelector('.sheet');
const header = sheet.querySelector('header');
let drag = null;

document.querySelector('.trigger').onclick = () => sheet.showModal();
sheet.querySelector('button').onclick = () => sheet.close();

function outside(event) {
  const box = sheet.getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top;
}

let backdrop = false;
sheet.onpointerdown = event => { backdrop = outside(event); };
sheet.onclick = event => {
  if (backdrop && event.target === sheet && outside(event)) sheet.close();
  backdrop = false;
};

header.onpointerdown = event => {
  if (event.button !== 0 || drag || event.target.closest('button')) return;
  const box = sheet.getBoundingClientRect();
  drag = {id: event.pointerId, start: event.clientY - (box.bottom - innerHeight), height: box.height};
  header.setPointerCapture(event.pointerId);
  move(event);
};

function move(event) {
  if (event.pointerId !== drag?.id) return;
  const distance = Math.max(0, event.clientY - drag.start);
  sheet.style.setProperty('--drag', distance + 'px');
  sheet.classList.add('dragging');
}
header.onpointermove = move;

function release() {
  drag = null;
  sheet.classList.remove('dragging');
  sheet.style.removeProperty('--drag');
}
header.onpointerup = event => {
  if (event.pointerId !== drag?.id) return;
  const dismiss = event.clientY - drag.start > drag.height * .3;
  release();
  if (dismiss) sheet.close();
};
header.onlostpointercapture = header.onpointercancel = event => {
  if (event.pointerId === drag?.id) release();
};
sheet.onclose = release;
