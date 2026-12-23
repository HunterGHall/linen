const gear = document.querySelector('.open');
const dark = document.querySelector('#dark');
const motion = document.querySelector('#motion');
const key = 'linen.settingsPage';
let prefs = {dark: false, motion: true};

function applyPreferences() {
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) prefs = JSON.parse(saved);
  } catch { /* Some browsers disable storage on local pages. */ }
  document.body.classList.toggle('dark', prefs.dark);
  document.body.classList.toggle('still', !prefs.motion);
  if (dark) {
    dark.checked = prefs.dark;
    motion.checked = prefs.motion;
  }
}
applyPreferences();
window.addEventListener('pageshow', applyPreferences);

if (gear) {
  gear.onclick = async event => {
    if (!prefs.motion || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (gear.hasAttribute('aria-busy')) return;
    gear.setAttribute('aria-busy', 'true');
    const icon = gear.querySelector('svg');
    icon.animate([{transform: getComputedStyle(icon).transform}, {transform: 'rotate(135deg)'}],
      {duration: 320, easing: 'ease-in-out'});
    await gear.animate([
      {transform: 'scale(1)'}, {transform: 'scale(.9)', offset: .28},
      {transform: 'scale(1.28)', opacity: 0}
    ], {duration: 320, easing: 'ease-in', fill: 'forwards'}).finished;
    location.assign(gear.href);
  };
  window.addEventListener('pageshow', () => {
    gear.removeAttribute('aria-busy');
    gear.getAnimations().forEach(animation => animation.cancel());
  });
} else {
  if (prefs.motion) document.body.classList.add('enter');
  dark.onchange = motion.onchange = () => {
    prefs = {dark: dark.checked, motion: motion.checked};
    try { sessionStorage.setItem(key, JSON.stringify(prefs)); } catch {}
    applyPreferences();
  };
}
