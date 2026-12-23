const gear = document.querySelector('.gear');
const preferences = document.querySelector('#preferences');
const rim = gear.querySelector('.rim');

// Eight evenly spaced teeth, with rounded corners supplied by the stroke.
const points = [];
for (let i = 0; i < 8; i++) {
  for (const [offset, radius] of [[-14, 12], [-9, 16], [9, 16], [14, 12]]) {
    const angle = (i * 45 + offset) * Math.PI / 180;
    points.push([radius * Math.cos(angle), radius * Math.sin(angle)].join(' '));
  }
}
rim.setAttribute('d', 'M' + points.join('L') + 'Z');

function expand(open) {
  preferences.inert = !open;
  gear.setAttribute('aria-expanded', String(open));
  gear.setAttribute('aria-label', open ? 'Close settings' : 'Settings');
}

gear.onclick = () => expand(preferences.inert);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !preferences.inert) {
    expand(false);
    gear.focus();
  }
});
function closeOutside(event) {
  if (!gear.contains(event.target) && !preferences.contains(event.target)) expand(false);
}
document.addEventListener('pointerdown', closeOutside);
document.addEventListener('focusin', closeOutside);
