customElements.define('download-animation', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: grid; place-items: center; }
        button {
          --ease: cubic-bezier(.22,.8,.2,1);
          position: relative;
          width: 204px;
          height: 68px;
          padding: 0;
          border: 0;
          border-radius: 50px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          font: 500 17px/1 "Segoe UI", system-ui, sans-serif;
          letter-spacing: -.02em;
          cursor: pointer;
          transition: width .55s var(--ease), transform .2s, background .2s;
          -webkit-tap-highlight-color: transparent;
        }
        button:focus-visible { outline: 2px solid #555; outline-offset: 5px; }
        button.idle:hover { background: #242424; }
        button.idle:active { transform: scale(.96); }
        button[aria-disabled=true] { cursor: default; }
        span, .ring {
          position: absolute;
          inset: 0;
          margin: auto;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 11px;
          pointer-events: none;
          opacity: 0;
          transform: scale(.85);
          transition: opacity .16s, transform .24s var(--ease);
        }
        svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; flex: none; }
        .idle .start, .complete .result, .loading .ring, .loading .number {
          opacity: 1;
          transform: scale(1);
          transition-duration: .28s, .42s;
          transition-delay: .22s;
        }
        .idle:hover .arrow { animation: dip 1.45s ease-in-out infinite; }
        @keyframes dip { 0%, 65%, 100% { transform: translateY(0); } 32% { transform: translateY(3px); } }
        .loading { width: 68px; }
        .number { font-size: 14px; font-variant-numeric: tabular-nums; }
        .ring { rotate: -90deg; stroke-width: 3; }
        .progress { stroke-dasharray: 100; stroke-dashoffset: 100; }
        .complete path {
          stroke-dasharray: 30;
          animation: tick .38s .25s var(--ease) both;
        }
        @keyframes tick { from { stroke-dashoffset: 30; } to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; animation: none !important; }
        }
      </style>
      <button class="idle" type="button" aria-label="Download" aria-live="polite">
        <span class="start" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24">
            <path class="arrow" d="M12 2v13m-5-5 5 5 5-5"/>
            <path d="M3 16v3q0 2 2 2h14q2 0 2-2v-3"/>
          </svg>Download
        </span>
        <svg class="ring" width="60" height="60" aria-hidden="true">
          <circle cx="30" cy="30" r="27" stroke="#414141"/>
          <circle class="progress" cx="30" cy="30" r="27" pathLength="100"/>
        </svg>
        <span class="number" aria-hidden="true"></span>
        <span class="result" aria-hidden="true">
          <svg width="24" height="24"><path d="m3 12 6 6L21 6"/></svg>Downloaded
        </span>
      </button>`;

    const button = root.querySelector('button');
    const ring = root.querySelector('.progress');
    const number = root.querySelector('.number');
    const state = (name, label) => {
      button.className = name;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-disabled', String(name !== 'idle'));
    };
    const draw = progress => {
      ring.style.strokeDashoffset = 100 - progress;
      number.textContent = Math.floor(progress) + '%';
    };
    button.onclick = () => {
      if (button.className !== 'idle') return;
      state('loading', 'Downloading');
      draw(0);
      const start = performance.now() + 350;
      const update = now => {
        const t = Math.max(0, Math.min(1, (now - start) / 3400));
        draw(100 * t * (2 - t));
        if (t < 1) this.frame = requestAnimationFrame(update);
        else this.timer = setTimeout(() => {
          state('complete', 'Downloaded');
          this.timer = setTimeout(this.reset, 1900);
        }, 320);
      };
      this.frame = requestAnimationFrame(update);
    };
    this.reset = () => {
      cancelAnimationFrame(this.frame);
      clearTimeout(this.timer);
      state('idle', 'Download');
    };
  }

  disconnectedCallback() { this.reset(); }
});
