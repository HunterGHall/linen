customElements.define('volume-slider', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: block; width: 360px; max-width: 100%; }
        .panel {
          display: grid;
          grid-template-columns: 48px minmax(0,1fr) 48px;
          align-items: center;
          gap: 14px;
          padding: 0 20px 0 8px;
          height: 64px;
          background: #161616;
          color: white;
          border-radius: 50px;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        button {
          display: grid;
          place-items: center;
          border: none;
          border-radius: 50%;
          color: inherit;
          background: transparent;
          padding: 0;
          height: 48px;
          cursor: pointer;
          transition: background .2s, transform .2s;
        }
        button:hover { background: #ffffff12; }
        button:active { transform: scale(.9); }
        svg { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; }
        button path { transition: opacity .18s; }
        .mute, .quiet .outer, .silent .sound { opacity: 0; }
        .silent .mute { opacity: 1; }
        .number {
          font: 500 15px/1 "Segoe UI", system-ui, sans-serif;
          font-variant-numeric: tabular-nums;
          text-align: right;
        }
        .track { position: relative; height: 48px; }
        .track::before, .level {
          content: "";
          position: absolute;
          inset: 22px 0;
          border-radius: 2px;
          background: #555;
        }
        .level {
          width: var(--level);
          background: white;
          transition: width .3s ease;
        }
        .handle {
          position: absolute;
          top: 16px;
          left: var(--level);
          margin-left: -8px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: white;
          transition: left .3s ease, transform .16s;
        }
        .track:has(input:active) .handle { transform: scale(1.15); }
        .direct .handle { transition-property: transform; }
        .direct .level { transition: none; }
        input {
          position: absolute;
          inset: 0 -12px;
          width: calc(100% + 24px);
          height: 100%;
          margin: 0;
          opacity: 0;
          appearance: none;
          cursor: ew-resize;
          touch-action: pan-y;
        }
        input::-webkit-slider-thumb { appearance: none; width: 24px; height: 48px; }
        input::-moz-range-thumb { width: 24px; height: 48px; border: 0; }
        button:focus-visible, .track:has(:focus-visible) { outline: 2px solid #aaa; outline-offset: 4px; border-radius: 8px; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <div class="panel">
        <button type="button" aria-label="Mute">
          <svg width="24" height="24" viewBox="0 0 28 28" stroke-width="2" aria-hidden="true">
            <path fill="currentColor" d="M3 10h4l6-5v18l-6-5H3z"/>
            <path class="sound" d="M17 10q4 4 0 8"/>
            <path class="sound outer" d="M21 6q8 8 0 16"/>
            <path class="mute" d="m18 11 6 6m0-6-6 6"/>
          </svg>
        </button>
        <div class="track">
          <div class="level"></div>
          <div class="handle"></div>
          <input type="range" min="0" max="100" value="65" aria-label="Volume">
        </div>
        <span class="number" aria-hidden="true"></span>
      </div>`;
    const input = root.querySelector('input');
    const button = root.querySelector('button');
    const track = root.querySelector('.track');
    const number = root.querySelector('.number');
    let previous = input.valueAsNumber;
    const render = () => {
      const n = input.valueAsNumber;
      if (n > 0) previous = n;
      number.textContent = n + '%';
      input.setAttribute('aria-valuetext', n + '%');
      track.style.setProperty('--level', n + '%');
      button.classList.toggle('quiet', n <= 40);
      button.classList.toggle('silent', !n);
      button.setAttribute('aria-label', n ? 'Mute' : 'Unmute');
    };
    input.oninput = () => {
      track.classList.add('direct');
      render();
    };
    button.onclick = () => {
      track.classList.remove('direct');
      input.value = input.valueAsNumber ? 0 : previous;
      render();
      this.dispatchEvent(new Event('input', {bubbles: true}));
    };
    Object.defineProperty(this, 'value', {get: () => input.valueAsNumber});
    render();
  }
});
