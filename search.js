customElements.define('element-search', class extends HTMLElement {
  constructor() {
    super();
    const items = [
      ['Slide to Confirm', 'index'],
      ['Download', 'download'],
      ['Temperature Dial', 'temperature'],
      ['Volume Slider', 'volume'],
      ['Send Buttons', 'send'],
      ['Toggle Switch', 'toggle'],
      ['Play / Pause', 'play-pause'],
      ['Copy Button', 'copy'],
      ['Hold to Delete', 'hold-delete'],
      ['Search Bar', 'search'],
      ['Bookmark', 'bookmark'],
      ['Loading Spinner', 'spinner'],
      ['Brightness Slider', 'brightness'],
      ['Checkbox', 'checkbox'],
      ['Hamburger Menu', 'menu'],
      ['Like Button', 'like'],
      ['Dropdown', 'dropdown'],
      ['Number Stepper', 'stepper'],
      ['Password Visibility', 'password'],
      ['Refresh Button', 'refresh']
    ];
    const root = this.attachShadow({mode:'open'});
    root.innerHTML = `
      <style>
        :host {
          display: block;
          position: relative;
          width: min(360px, 92vw);
          font: 500 16px/1.4 "Segoe UI", system-ui, sans-serif;
          -webkit-tap-highlight-color: transparent;
        }
        form {
          display: flex;
          align-items: center;
          margin: auto;
          width: 60px;
          overflow: hidden;
          border-radius: 30px;
          background: #161616;
          color: white;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          transition: width .46s cubic-bezier(.22,.82,.24,1);
        }
        form.open { width: 100%; }
        button, input {
          background: transparent;
          color: inherit;
          border: 0;
          padding: 0;
          font: inherit;
        }
        button {
          flex: 0 0 60px;
          height: 60px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          cursor: pointer;
        }
        button:focus-visible { outline: 2px solid #aaa; outline-offset: -5px; }
        svg {
          stroke: currentColor;
          stroke-width: 2;
          fill: none;
          stroke-linecap: round;
          transition: transform .24s ease;
        }
        button:hover svg { transform: scale(1.1); }
        button:active svg { transform: scale(.9); }
        input {
          flex: 1;
          min-width: 0;
          outline: none;
          height: 48px;
          caret-color: white;
        }
        input::placeholder { color: #aaa; font-weight: 400; }
        input::-webkit-search-cancel-button { display: none; }
        input, .clear { opacity: 0; transition: opacity .12s; }
        .open input, .open .clear { opacity: 1; transition: opacity .22s .12s; }
        .clear { color: #bbb; }
        .clear:hover { color: white; }
        .clear svg { transform: rotate(-90deg); transition-duration: .36s; }
        .open .clear svg { transform: rotate(0); }
        .results {
          position: absolute;
          top: calc(100% + 10px);
          width: 100%;
          overflow: auto;
          max-height: min(300px, 50dvh - 52px);
          box-sizing: border-box;
          background: white;
          color: #161616;
          box-shadow: 0 6px 22px #0001, 0 0 0 1px #0001;
          border-radius: 20px;
          font-size: 15px;
          padding: 6px;
          animation: enter .2s ease-out;
        }
        .results:empty { display: none; }
        @keyframes enter { from { opacity: 0; transform: translateY(-5px); } }
        a, p { display: flex; justify-content: space-between; padding: 12px 16px; margin: 0; }
        a { text-decoration: none; color: inherit; border-radius: 14px; }
        a::after { content: '↗'; color: #777; }
        a:hover, a:focus-visible { background: #eee; outline: none; }
        p { color: #666; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; animation: none; }
        }
      </style>
      <form role="search" autocomplete="off">
        <button type="submit" aria-label="Open search" aria-expanded="false">
          <svg width="24" height="24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>
          </svg>
        </button>
        <input type="search" aria-label="Search elements" placeholder="Search elements…" disabled>
        <button class="clear" type="button" aria-label="Close search" disabled>
          <svg width="20" height="20" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16"/></svg>
        </button>
      </form>
      <div class="results" aria-live="polite"></div>`;
    const form = root.querySelector('form');
    const input = root.querySelector('input');
    const [search, clear] = root.querySelectorAll('button');
    const results = root.querySelector('.results');
    const update = () => {
      const query = input.value.trim().toLowerCase();
      clear.setAttribute('aria-label', input.value ? 'Clear search' : 'Close search');
      results.replaceChildren();
      if (!query) return;
      for (const [name, file] of items) {
        if (!name.toLowerCase().includes(query)) continue;
        const link = document.createElement('a');
        link.href = file + '.html';
        link.textContent = name;
        results.append(link);
      }
      if (!results.childElementCount) {
        const empty = document.createElement('p');
        empty.textContent = 'No matching elements';
        results.append(empty);
      }
    };
    const expand = open => {
      form.classList.toggle('open', open);
      input.disabled = clear.disabled = !open;
      search.setAttribute('aria-expanded', String(open));
      search.setAttribute('aria-label', open ? 'Search' : 'Open search');
      input.value = '';
      update();
      if (open) input.focus();
    };
    form.onsubmit = event => {
      event.preventDefault();
      if (input.disabled) expand(true);
      else if (results.querySelector('a')) results.querySelector('a').click();
      else input.focus();
    };
    input.oninput = update;
    clear.onclick = () => {
      if (input.value) expand(true);
      else { expand(false); search.focus(); }
    };
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        expand(false);
        search.focus();
      } else if (['ArrowDown', 'ArrowUp'].includes(event.key) && results.querySelector('a')) {
        event.preventDefault();
        const links = [input, ...results.querySelectorAll('a')];
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        links[(links.indexOf(root.activeElement) + direction + links.length) % links.length].focus();
      }
    });
    this.outside = event => {
      if (!input.disabled && !event.composedPath().includes(this)) expand(false);
    };
  }
  connectedCallback() {
    document.addEventListener('pointerdown', this.outside);
    document.addEventListener('focusin', this.outside);
  }
  disconnectedCallback() {
    document.removeEventListener('pointerdown', this.outside);
    document.removeEventListener('focusin', this.outside);
  }
});
