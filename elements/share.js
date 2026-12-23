customElements.define('share-button', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    const icon = paths => `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        .pill {
          position: relative;
          width: 136px;
          height: 60px;
          overflow: hidden;
          border-radius: 30px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          transition: width .42s cubic-bezier(.65,0,.25,1);
        }
        .open { width: 216px; }
        button, a {
          display: grid;
          place-items: center;
          box-sizing: border-box;
          padding: 0;
          border: 0;
          background: none;
          color: inherit;
          cursor: pointer;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
        }
        button:focus-visible, a:focus-visible { outline: 2px solid #999; outline-offset: -4px; }
        svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        .trigger {
          position: absolute;
          inset: 0;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          border-radius: 30px;
          font: 600 15px/1 "Segoe UI", system-ui, sans-serif;
          transition: opacity .2s .16s, transform .3s .12s;
        }
        .open .trigger { opacity: 0; transform: scale(.85); pointer-events: none; transition-delay: 0s; }
        .row { position: absolute; top: 6px; left: 50%; display: flex; gap: 4px; transform: translateX(-50%); }
        .row > * {
          position: relative;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          opacity: 0;
          transform: translateY(12px) scale(.7);
          pointer-events: none;
          transition: opacity .14s, transform .2s, background-color .2s;
        }
        .open .row > * {
          opacity: 1;
          transform: none;
          pointer-events: auto;
          transition: opacity .24s var(--delay), transform .34s cubic-bezier(.2,.8,.2,1) var(--delay), background-color .2s;
        }
        @media (hover: hover) { .row > *:hover { background: #fff2; } }
        .copy svg { grid-area: 1 / 1; transition: opacity .2s, transform .3s; }
        .copy .check { opacity: 0; transform: scale(.6); }
        .check path { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset .1s; }
        .copied .link { opacity: 0; transform: scale(.6) rotate(-45deg); }
        .copied .check { opacity: 1; transform: none; }
        .copied .check path { stroke-dashoffset: 0; transition: stroke-dashoffset .34s .14s ease-out; }
        .row .copied { background: #1f7a4a; }
        .row .failed { background: #a12d2d; }
        .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <div class="pill">
        <button class="trigger" type="button" aria-expanded="false">
          ${icon('<path d="M12 15V4M8 7.5L12 3.5l4 4M7 11H5v9h14v-9h-2"/>')}Share
        </button>
        <div class="row" role="group" aria-label="Share to">
          <button class="copy" type="button" aria-label="Copy link" style="--delay:.14s">
            ${icon('<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7L12 7M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7L12 17"/>').replace('<svg', '<svg class="link"')}
            ${icon('<path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/>').replace('<svg', '<svg class="check"')}
          </button>
          <a class="email" aria-label="Email" style="--delay:.18s">${icon('<path d="M3 6h18v12H3zM3.5 6.5L12 13l8.5-6.5"/>')}</a>
          <a class="message" aria-label="Message" style="--delay:.22s">${icon('<path d="M4 5h16v11H11l-5 4v-4H4z"/>')}</a>
          <button class="close" type="button" aria-label="Close" style="--delay:.26s">${icon('<path d="M7 7l10 10M17 7L7 17"/>')}</button>
        </div>
      </div>
      <span class="status" role="status"></span>`;
    const pill = root.querySelector('.pill');
    const trigger = root.querySelector('.trigger');
    const row = root.querySelector('.row');
    const copy = root.querySelector('.copy');
    const status = root.querySelector('.status');
    let revert;
    const url = () => this.getAttribute('url') || location.href;
    const title = () => this.getAttribute('share-title') || document.title;
    const emit = via => this.dispatchEvent(new CustomEvent('share', {bubbles: true, detail: {via, url: url()}}));
    const outside = event => { if (!event.composedPath().includes(this)) set(false); };
    const set = open => {
      // Move focus only if it was already inside, so a click elsewhere keeps it.
      const hadFocus = root.activeElement !== null;
      pill.classList.toggle('open', open);
      trigger.setAttribute('aria-expanded', String(open));
      trigger.inert = open;
      row.inert = !open;
      clearTimeout(revert);
      copy.classList.remove('copied', 'failed');
      status.textContent = '';
      document[open ? 'addEventListener' : 'removeEventListener']('pointerdown', outside);
      if (hadFocus) (open ? copy : trigger).focus({preventScroll: true});
    };
    trigger.onclick = () => {
      // Read the attributes on opening, so a page can change them at any time.
      root.querySelector('.email').href = 'mailto:?subject=' + encodeURIComponent(title()) + '&body=' + encodeURIComponent(url());
      root.querySelector('.message').href = 'sms:?&body=' + encodeURIComponent(title() + ' ' + url());
      set(true);
    };
    root.querySelector('.close').onclick = () => set(false);
    root.querySelector('.email').onclick = () => emit('email');
    root.querySelector('.message').onclick = () => emit('message');
    copy.onclick = async () => {
      let copied = true;
      try { await navigator.clipboard.writeText(url()); }
      catch { copied = false; }
      if (!pill.classList.contains('open')) return;
      clearTimeout(revert);
      copy.classList.toggle('copied', copied);
      copy.classList.toggle('failed', !copied);
      status.textContent = copied ? 'Link copied' : 'Could not copy the link';
      if (copied) emit('copy');
      revert = setTimeout(() => copy.classList.remove('copied', 'failed'), 1600);
    };
    pill.onkeydown = event => {
      if (event.key === 'Escape' && pill.classList.contains('open')) set(false);
    };
    this.close = () => set(false);
    set(false);
  }
  disconnectedCallback() { this.close(); }
});
