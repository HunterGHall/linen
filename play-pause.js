customElements.define('play-pause', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        button {
          display: grid;
          place-items: center;
          width: 72px;
          height: 72px;
          padding: 0;
          border: none;
          border-radius: 50%;
          background: #161616;
          color: white;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          cursor: pointer;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          transition: background-color .2s, transform .2s ease;
        }
        @media (hover: hover) {
          button:hover { background: #282828; }
        }
        button:active { transform: scale(.93); }
        button:focus-visible { outline: 2px solid #555; outline-offset: 4px; }
        path {
          fill: currentColor;
          stroke: currentColor;
          stroke-width: 3;
          stroke-linejoin: round;
          transition: d .34s cubic-bezier(.35, 0, .18, 1);
        }
        .playing .left { d: path("M7 5 L11 5 L11 27 L7 27 Z"); }
        .playing .right { d: path("M21 5 L25 5 L25 27 L21 27 Z"); }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none; }
        }
      </style>
      <button type="button" aria-label="Play">
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <path class="left" d="M8 4 L18 10 L18 22 L8 28 Z"/>
          <path class="right" d="M18 10 L28 16 L28 16 L18 22 Z"/>
        </svg>
      </button>`;
    const button = root.querySelector('button');
    button.onclick = () => {
      const playing = button.classList.toggle('playing');
      button.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      this.dispatchEvent(new CustomEvent(playing ? 'play' : 'pause', {bubbles: true}));
    };
  }
});
