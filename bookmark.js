customElements.define('bookmark-button', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        button {
          display: grid;
          place-items: center;
          width: 60px;
          height: 60px;
          padding: 0;
          border: 0;
          border-radius: 17px;
          color: white;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          cursor: pointer;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          transition: background .2s, transform .18s;
        }
        button:focus-visible { outline: 2px solid #555; outline-offset: 4px; }
        @media (hover: hover) {
          button:hover { background: #282828; }
        }
        button:active { transform: scale(.93); }
        svg { overflow: visible; }
        .fill {
          fill: currentColor;
          clip-path: inset(100% 0 0);
          transition: clip-path .25s ease-in-out;
        }
        [aria-pressed=true] .fill {
          clip-path: inset(0 0 0);
          transition-duration: .32s;
        }
        [aria-pressed=true] svg { animation: bounce .5s ease-in-out; }
        @keyframes bounce {
          0%, 100% { transform: none; }
          20% { transform: translateY(2px) scale(.92); }
          53% { transform: translateY(-4px) scale(1.08); }
          78% { transform: translateY(1px) scale(.99); }
        }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { animation: none !important; transition: none !important; }
        }
      </style>
      <button type="button" aria-label="Bookmark" aria-pressed="false">
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <defs><path id="outline" d="M6 25V6Q6 3 9 3H19Q22 3 22 6V25L14 19.5Z"/></defs>
          <use href="#outline" class="fill"/>
          <use href="#outline" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        </svg>
      </button>`;
    const button = root.querySelector('button');
    button.onclick = () => {
      const saved = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(saved));
      this.dispatchEvent(new CustomEvent('change', {bubbles: true, detail: {saved}}));
    };
  }
});
