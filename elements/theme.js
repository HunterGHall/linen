customElements.define('theme-toggle', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    const rays = Array.from({length: 8}, (_, i) =>
      '<path transform="rotate(' + i * 45 + ')" d="M0 -10.5v-2.5"/>'
    ).join('');
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        button {
          display: grid;
          place-items: center;
          width: 64px;
          height: 64px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          color: white;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          cursor: pointer;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          transition: background-color .4s, color .4s, box-shadow .4s, transform .18s;
        }
        button:focus-visible { outline: 2px solid #777; outline-offset: 4px; }
        button:active { transform: scale(.93); }
        [aria-pressed=true] {
          color: #161616;
          background: #fafafa;
          box-shadow: inset 0 -1px 0 #ccc, 0 4px 8px #0006;
        }
        @media (hover: hover) {
          button:hover { background: #282828; }
          [aria-pressed=true]:hover { background: #e8e8e8; }
        }
        svg { overflow: visible; }
        .body, .rays, .bite, .sky { transition: transform .5s cubic-bezier(.35,0,.2,1), opacity .25s; }
        .body { transform: scale(.55); }
        .bite { transform: translate(12px, -12px); }
        .rays { fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; transition-delay: .12s; }
        [aria-pressed=true] .body { transform: none; transition-delay: .08s; }
        [aria-pressed=true] .bite { transform: none; transition-delay: .14s; }
        [aria-pressed=true] .rays { transform: rotate(90deg) scale(.4); opacity: 0; transition-delay: 0s; }
        [aria-pressed=true] .sky { transform: rotate(-12deg); }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <button type="button" aria-label="Dark mode" aria-pressed="false">
        <svg width="30" height="30" viewBox="-14 -14 28 28" aria-hidden="true">
          <mask id="crescent" maskUnits="userSpaceOnUse" x="-14" y="-14" width="28" height="28">
            <rect x="-14" y="-14" width="28" height="28" fill="white"/>
            <circle class="bite" cx="5" cy="-5" r="8" fill="black"/>
          </mask>
          <g class="sky">
            <g mask="url(#crescent)"><circle class="body" r="10" fill="currentColor"/></g>
          </g>
          <g class="rays">${rays}</g>
        </svg>
      </button>`;
    this.button = root.querySelector('button');
    this.button.onclick = () => {
      this.dark = !this.dark;
      this.dispatchEvent(new CustomEvent('change', {bubbles: true, detail: {dark: this.dark}}));
    };
    this.dark = this.hasAttribute('dark');
  }
  get dark() { return this.button.getAttribute('aria-pressed') === 'true'; }
  set dark(value) { this.button.setAttribute('aria-pressed', String(Boolean(value))); }
});
