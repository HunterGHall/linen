const list = document.querySelector('.tabs [role=tablist]');
const tabs = [...list.querySelectorAll('[role=tab]')];

function selectTab(index) {
  list.style.setProperty('--offset', index * 100 + '%');
  tabs.forEach((tab, i) => {
    const selected = i === index;
    tab.tabIndex = selected ? 0 : -1;
    tab.setAttribute('aria-selected', String(selected));
    document.getElementById(tab.getAttribute('aria-controls')).inert = !selected;
  });
}

tabs.forEach((tab, i) => {
  tab.onclick = () => selectTab(i);
  tab.onkeydown = event => {
    const targets = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    const next = targets[event.key];
    selectTab(next);
    tabs[next].focus();
  };
});
