customElements.define('number-stepper', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        .panel {
          display: flex;
          align-items: center;
          padding: 8px;
          border-radius: 32px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        button {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: #ffffff0f;
          color: inherit;
          cursor: pointer;
          touch-action: manipulation;
          transition: background .18s, transform .16s, opacity .18s;
        }
        button:disabled { opacity: .32; cursor: default; }
        @media (hover:hover) { button:enabled:hover { background: #ffffff22; } }
        button:enabled:active { transform: scale(.9); }
        :focus-visible { outline: 2px solid #aaa; outline-offset: 2px; }
        svg { stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
        .window {
          width: 76px;
          height: 40px;
          overflow: clip;
          font: 500 24px/40px "Segoe UI", system-ui, sans-serif;
          font-variant-numeric: tabular-nums;
          text-align: center;
          border-radius: 8px;
        }
        .strip {
          white-space: pre;
          transition: transform .32s cubic-bezier(.22,.78,.24,1);
        }
        .fade { mask-image: linear-gradient(transparent, black 22%, black 78%, transparent); }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none; }
        }
      </style>
      <div class="panel">
        <button type="button" aria-label="Decrease">
          <svg width="22" height="22" aria-hidden="true"><path d="M4 11h14"/></svg>
        </button>
        <div class="window" tabindex="0" role="spinbutton" aria-label="Quantity" aria-valuemin="0" aria-valuemax="99">
          <div class="fade" aria-hidden="true" style="height:100%"><div class="strip"></div></div>
        </div>
        <button type="button" aria-label="Increase">
          <svg width="22" height="22" aria-hidden="true"><path d="M4 11h14M11 4v14"/></svg>
        </button>
      </div>`;
    const [minus, plus] = root.querySelectorAll('button');
    const display = root.querySelector('.window');
    const strip = root.querySelector('.strip');
    strip.textContent = Array.from({length: 100}, (_, i) => i).join('\n');
    let value;
    const set = (next, notify = true) => {
      const n = Math.max(0, Math.min(99, Math.round(next)));
      if (n === value || !Number.isFinite(n)) return;
      value = n;
      strip.style.transform = 'translateY(' + (-40 * n) + 'px)';
      display.setAttribute('aria-valuenow', n);
      minus.disabled = n === 0;
      plus.disabled = n === 99;
      if (notify) this.dispatchEvent(new Event('input', {bubbles: true}));
    };
    Object.defineProperty(this, 'value', {get: () => value, set: n => set(n, false)});
    set(Number(this.getAttribute('value')) || 0, false);
    minus.onclick = () => set(value - 1);
    plus.onclick = () => set(value + 1);
    root.addEventListener('keydown', e => {
      const keys = {ArrowUp: value+1, ArrowRight: value+1, ArrowDown: value-1,
                    ArrowLeft: value-1, Home: 0, End: 99};
      if (!Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      set(keys[e.key]);
    });
  }
});
