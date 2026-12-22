customElements.define('brightness-slider', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    const rays = Array.from({length: 8}, (_, i) =>
      '<path transform="rotate(' + i * 45 + ')" d="M0 -10v-4"/>'
    ).join('');
    root.innerHTML = `
      <style>
        :host { display: block; width: 360px; max-width: 100%; }
        label {
          display: grid;
          grid-template-columns: 36px minmax(0, 1fr) 48px;
          align-items: center;
          gap: 14px;
          height: 64px;
          padding: 0 20px 0 16px;
          border-radius: 32px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          font: 500 15px/1 "Segoe UI", system-ui, sans-serif;
          font-variant-numeric: tabular-nums;
          text-align: right;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        svg { justify-self: center; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
        .track { position: relative; height: 48px; }
        .track::before, .track::after {
          content: "";
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          border-radius: 10px;
        }
        .track::before {
          left: 0;
          width: 100%;
          height: 4px;
          background: linear-gradient(to right, white var(--level), #555 var(--level));
        }
        .track::after {
          left: var(--level);
          margin-left: -8px;
          width: 16px;
          height: 16px;
          background: white;
          pointer-events: none;
          transition: transform .16s;
        }
        .track:has(:active)::after { transform: translateY(-50%) scale(1.15); }
        .track:has(:focus-visible) { outline: 2px solid #aaa; outline-offset: 4px; border-radius: 8px; }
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
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) .track::after { transition: none; }
        }
      </style>
      <label>
        <svg width="28" height="28" viewBox="-16 -16 32 32" aria-hidden="true">
          <circle r="5.8"/>
          <g>${rays}</g>
        </svg>
        <span class="track">
          <input type="range" aria-label="Brightness" min="0" max="100" value="75">
        </span>
        <span class="number" aria-hidden="true"></span>
      </label>`;
    const input = root.querySelector('input');
    const track = root.querySelector('.track');
    const number = root.querySelector('.number');
    const beams = root.querySelector('g');
    const render = () => {
      const level = input.valueAsNumber / 100;
      const percent = input.value + '%';
      track.style.setProperty('--level', percent);
      number.textContent = percent;
      input.setAttribute('aria-valuetext', percent);
      beams.setAttribute('transform', 'rotate(' + 90 * level + ')');
      beams.setAttribute('stroke-dasharray', (2 + 2 * level) + ' 6');
      beams.setAttribute('opacity', .65 + .35 * level);
    };
    Object.defineProperty(this, 'value', {get: () => input.valueAsNumber});
    input.oninput = render;
    render();
  }
});
