customElements.define('fullscreen-button', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    // Each corner has an "out" shape for entering and an "in" shape for leaving.
    const corners = [
      ['tl', 'M4 9 L4 4 L9 4', 'M4 9 L9 9 L9 4', -1, -1],
      ['tr', 'M15 4 L20 4 L20 9', 'M15 4 L15 9 L20 9', 1, -1],
      ['br', 'M20 15 L20 20 L15 20', 'M20 15 L15 15 L15 20', 1, 1],
      ['bl', 'M9 20 L4 20 L4 15', 'M9 20 L9 15 L4 15', -1, 1]
    ];
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        button {
          display: grid;
          place-items: center;
          width: 56px;
          height: 56px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: #161616;
          color: white;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          cursor: pointer;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          transition: background-color .2s, transform .18s;
        }
        button:active { transform: scale(.93); }
        button:focus-visible { outline: 2px solid #999; outline-offset: 3px; }
        button:disabled { opacity: .4; cursor: default; }
        svg { overflow: visible; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        path { transition: d .34s cubic-bezier(.35,0,.18,1), transform .3s cubic-bezier(.2,.8,.2,1); }
        ${corners.map(([name, out, inward, x, y]) => `
          .${name} { d: path("${out}"); }
          [aria-pressed=true] .${name} { d: path("${inward}"); }
          button:enabled:hover .${name}, button:focus-visible .${name} { transform: translate(${x * 1.5}px, ${y * 1.5}px); }
          button:enabled[aria-pressed=true]:hover .${name}, [aria-pressed=true]:focus-visible .${name} { transform: translate(${x * -1.5}px, ${y * -1.5}px); }
        `).join('')}
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <button type="button" aria-label="Enter full screen" aria-pressed="false">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          ${corners.map(([name, out]) => `<path class="${name}" d="${out}"/>`).join('')}
        </svg>
      </button>`;
    const button = this.button = root.querySelector('button');
    // The "target" attribute picks what fills the screen; the whole page otherwise.
    const target = () => {
      const selector = this.getAttribute('target');
      return (selector && this.getRootNode().querySelector(selector)) || document.documentElement;
    };
    const active = () => document.fullscreenElement === target();
    this.sync = () => {
      const on = active();
      button.setAttribute('aria-pressed', String(on));
      button.setAttribute('aria-label', on ? 'Exit full screen' : 'Enter full screen');
    };
    button.onclick = async () => {
      try {
        if (active()) await document.exitFullscreen();
        else await target().requestFullscreen();
      } catch (error) {
        // Browsers can refuse, for example inside a frame without permission.
        this.dispatchEvent(new CustomEvent('error', {detail: {message: error.message}}));
      }
    };
    button.disabled = !document.fullscreenEnabled;
  }
  // Escape and other controls can leave full screen, so follow the browser's state.
  connectedCallback() {
    document.addEventListener('fullscreenchange', this.sync);
    this.sync();
  }
  disconnectedCallback() { document.removeEventListener('fullscreenchange', this.sync); }
});
