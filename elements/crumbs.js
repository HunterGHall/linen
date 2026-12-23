customElements.define('bread-crumbs', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: inline-block; max-width: 100%; }
        ol {
          display: flex;
          align-items: center;
          margin: 0;
          padding: 6px;
          overflow-x: auto;
          border-radius: 24px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          list-style: none;
          scrollbar-width: none;
          font: 500 14px/20px "Segoe UI", system-ui, sans-serif;
        }
        /* A column that shrinks from 1fr to 0fr folds a crumb without measuring it. */
        li {
          display: grid;
          flex: none;
          grid-template-columns: 1fr;
          transition: grid-template-columns .4s cubic-bezier(.5,0,.2,1), opacity .24s .1s;
        }
        li.folded { grid-template-columns: 0fr; opacity: 0; transition-delay: 0s; }
        li > div { display: flex; align-items: center; min-width: 0; overflow: hidden; }
        svg { flex: none; margin: 0 8px; fill: none; stroke: #666; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        button {
          flex: none;
          height: 36px;
          padding: 0 12px;
          border: 0;
          border-radius: 18px;
          background: none;
          color: #aaa;
          font: inherit;
          white-space: nowrap;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color .25s, color .25s;
        }
        @media (hover: hover) { button:hover { background: #fff2; color: white; } }
        button:focus-visible { outline: 2px solid #999; outline-offset: -2px; }
        button[aria-current] { background: white; color: #161616; cursor: default; }
        .dots button { min-width: 40px; letter-spacing: 2px; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <nav aria-label="Breadcrumb"><ol></ol></nav>`;
    const list = root.querySelector('ol');
    const chevron = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M4.500 2.5L8 6l-3.500 3.5"/></svg>';
    let path = [], open = false, dots;

    const item = (label, separated) => {
      const li = document.createElement('li');
      li.innerHTML = '<div>' + (separated ? chevron : '') + '<button type="button"></button></div>';
      li.querySelector('button').textContent = label;
      return li;
    };
    const fold = (li, folded) => {
      li.classList.toggle('folded', folded);
      li.inert = folded;
    };
    // Longer than three, the middle folds into dots: first, dots, then the last two.
    const layout = () => {
      const crumbs = [...list.querySelectorAll('li.crumb:not(.leaving)')];
      const long = crumbs.length > 3;
      crumbs.forEach((li, i) => {
        fold(li, long && !open && i > 0 && i < crumbs.length - 2);
        const button = li.querySelector('button');
        if (i === crumbs.length - 1) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
      });
      fold(dots, !long || open);
      dots.querySelector('button').setAttribute('aria-expanded', String(open));
    };
    const go = index => {
      if (index >= path.length - 1) return;
      path = path.slice(0, index + 1);
      open = false;
      [...list.querySelectorAll('li.crumb:not(.leaving)')].slice(index + 1).forEach(li => {
        li.classList.add('leaving');
        fold(li, true);
        // Removed once it has finished folding away.
        Promise.all(li.getAnimations().map(animation => animation.finished))
          .then(() => li.remove(), () => li.remove());
      });
      layout();
      this.dispatchEvent(new CustomEvent('navigate', {bubbles: true, detail: {path: [...path], index}}));
    };
    const build = () => {
      open = false;
      dots = item('•••', true);
      dots.className = 'dots';
      dots.querySelector('button').setAttribute('aria-label', 'Show hidden pages');
      const crumbs = path.map((label, i) => {
        const li = item(label, i > 0);
        li.className = 'crumb';
        li.querySelector('button').onclick = () => go(i);
        return li;
      });
      list.replaceChildren(...crumbs);
      list.insertBefore(dots, crumbs[1] || null);
      dots.querySelector('button').onclick = () => {
        open = true;
        layout();
        // The dots have gone, so focus moves to the first page they revealed.
        crumbs[1].querySelector('button').focus({preventScroll: true});
      };
      layout();
    };
    const close = () => { if (open) { open = false; layout(); } };
    this.outside = event => { if (!event.composedPath().includes(this)) close(); };
    list.onkeydown = event => {
      if (event.key !== 'Escape' || !open) return;
      close();
      dots.querySelector('button').focus({preventScroll: true});
    };
    Object.defineProperty(this, 'path', {
      get: () => [...path],
      set: value => { path = [...value].map(String).filter(Boolean); build(); }
    });
    this.path = (this.getAttribute('path') || '').split('/');
  }
  connectedCallback() { document.addEventListener('pointerdown', this.outside); }
  disconnectedCallback() { document.removeEventListener('pointerdown', this.outside); }
});
