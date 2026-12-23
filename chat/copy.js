customElements.define('copy-button', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: inline-block; position: relative; }
        button {
          display: grid;
          place-items: center;
          width: 60px;
          height: 60px;
          border: 0;
          border-radius: 17px;
          padding: 0;
          color: white;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          cursor: pointer;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          transition: background .2s, transform .18s;
        }
        button:focus-visible { outline: 2px solid #555; outline-offset: 4px; }
        button:active { transform: scale(.92); }
        svg { grid-area: 1/1; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        .pages, .front, .back { transition: transform .24s ease, opacity .18s; }
        @media (hover:hover) {
          button:hover { background: #282828; }
          button:hover .front { transform: translate(1px,1px); }
          button:hover .back { transform: translate(-1px,-1px); }
        }
        .copied .pages { transform: scale(.6); opacity: 0; }
        .tick { stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; transition: opacity .15s; }
        .copied .tick {
          opacity: 1;
          stroke-dashoffset: 0;
          transition: stroke-dashoffset .32s .14s ease-out, opacity .1s .14s;
        }
        [role=status] {
          position: absolute;
          top: calc(100% + 10px);
          left: 50%;
          transform: translateX(-50%);
          white-space: nowrap;
          font: 500 13px system-ui, sans-serif;
          color: #444;
          pointer-events: none;
        }
        /* The small version sits quietly under a message on a dark page. */
        :host([small]) button { width: 30px; height: 30px; border-radius: 9px; background: transparent; box-shadow: none; color: #8a8d90; }
        :host([small]) button:hover { background: #2c2d2f; color: white; }
        :host([small]) button:focus-visible { outline-color: #999; outline-offset: 1px; }
        :host([small]) svg { width: 16px; height: 16px; }
        :host([small]) [role=status] { top: 50%; left: calc(100% + 8px); transform: translateY(-50%); color: #8a8d90; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none; }
        }
      </style>
      <button type="button" aria-label="Copy to clipboard">
        <svg class="pages" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <path class="back" d="M6 17H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1"/>
          <rect class="front" x="9" y="9" width="14" height="14" rx="2.5"/>
        </svg>
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <path class="tick" pathLength="1" d="m4 13 6 6L22 7"/>
        </svg>
      </button>
      <span role="status"></span>`;
    const button = root.querySelector('button');
    const status = root.querySelector('[role=status]');
    let pending = false;
    button.onclick = async () => {
      const text = this.getAttribute('text');
      if (pending || !text) return;
      pending = true;
      clearTimeout(this.timer);
      try {
        await navigator.clipboard.writeText(text);
        button.classList.add('copied');
        status.textContent = 'Copied';
      } catch {
        button.classList.remove('copied');
        status.textContent = 'Couldn’t copy. Try again.';
      } finally {
        pending = false;
        this.timer = setTimeout(() => {
          button.classList.remove('copied');
          status.textContent = '';
        }, 1700);
      }
    };
  }
});
