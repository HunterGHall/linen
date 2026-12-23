customElements.define('spectrum-picker', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: inline-block; position: relative; width: 60px; height: 60px; }
        :host([open]) { z-index: 10; }
        button { padding: 0; border: 0; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
        button:focus-visible, .wheel:focus-visible, .hex:focus-visible { outline: 2px solid #999; outline-offset: 2px; }
        .current {
          width: 60px;
          height: 60px;
          border: 6px solid #161616;
          border-radius: 50%;
          box-shadow: 0 4px 8px #0001;
          transition: transform .18s;
        }
        .current:active { transform: scale(.92); }
        /* The card is revealed by a circle that starts the size of the swatch. */
        .card {
          position: absolute;
          top: 50%;
          left: 50%;
          display: grid;
          grid-template-columns: 208px;
          gap: 12px;
          box-sizing: border-box;
          width: 232px;
          padding: 12px;
          border-radius: 32px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333;
          transform: translate(-50%, -50%);
          clip-path: circle(30px at 50% 50%);
          opacity: 0;
          visibility: hidden;
          transition: clip-path .4s cubic-bezier(.65,0,.25,1), opacity .12s .26s, visibility 0s .4s;
        }
        :host([open]) .card {
          clip-path: circle(75% at 50% 50%);
          opacity: 1;
          visibility: visible;
          transition: clip-path .48s cubic-bezier(.45,0,.2,1), opacity .1s, visibility 0s;
        }
        .wheel {
          position: relative;
          width: 208px;
          height: 208px;
          border-radius: 50%;
          cursor: crosshair;
          touch-action: none;
          background:
            radial-gradient(circle closest-side, white, #fff0),
            conic-gradient(red, yellow, lime, cyan, blue, magenta, red);
        }
        .shade { position: absolute; inset: 0; border-radius: 50%; background: black; pointer-events: none; }
        .thumb {
          position: absolute;
          width: 20px;
          height: 20px;
          margin: -10px;
          box-sizing: border-box;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 1px 4px #0008;
          pointer-events: none;
        }
        input[type=range] {
          width: 100%;
          height: 28px;
          margin: 0;
          border-radius: 14px;
          appearance: none;
          cursor: ew-resize;
        }
        input[type=range]::-webkit-slider-thumb {
          appearance: none;
          width: 28px;
          height: 28px;
          box-sizing: border-box;
          border: 4px solid white;
          border-radius: 50%;
          box-shadow: 0 1px 4px #0008;
        }
        input[type=range]::-moz-range-thumb { width: 20px; height: 20px; border: 4px solid white; border-radius: 50%; background: none; }
        input[type=range]:focus-visible { outline: 2px solid #999; outline-offset: 2px; }
        .row { display: flex; gap: 8px; }
        .hex {
          flex: 1;
          min-width: 0;
          height: 40px;
          border: 0;
          border-radius: 20px;
          background: #fff1;
          color: white;
          font: 500 15px/1 "Segoe UI", system-ui, sans-serif;
          font-variant-numeric: tabular-nums;
          text-align: center;
          text-transform: lowercase;
        }
        .done { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: white; color: #161616; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <button class="current" type="button" aria-expanded="false"></button>
      <div class="card" role="group" aria-label="Choose a color">
        <div class="wheel" tabindex="0" role="slider" aria-label="Hue and saturation. Left and right change hue, up and down change saturation.">
          <span class="shade"></span>
          <span class="thumb"></span>
        </div>
        <input class="light" type="range" min="0" max="100" aria-label="Brightness">
        <div class="row">
          <input class="hex" type="text" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Hex color">
          <button class="done" type="button" aria-label="Done">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>`;
    const $ = selector => root.querySelector(selector);
    const current = $('.current'), wheel = $('.wheel'), shade = $('.shade'), thumb = $('.thumb');
    const light = $('.light'), hex = $('.hex');
    // Hue, saturation and value are kept as the source of truth, so hue survives black and gray.
    let h = 0, s = 0, v = 1;

    const toHex = (hue, saturation, value) => '#' + [5, 3, 1].map(n => {
      const k = (n + hue / 60) % 6;
      const channel = value - value * saturation * Math.max(0, Math.min(k, 4 - k, 1));
      return Math.round(channel * 255).toString(16).padStart(2, '0');
    }).join('');
    const parse = text => {
      let digits = String(text).trim().replace(/^#/, '');
      if (/^[0-9a-f]{3}$/i.test(digits)) digits = digits.replace(/./g, '$&$&');
      if (!/^[0-9a-f]{6}$/i.test(digits)) return false;
      const [r, g, b] = [0, 2, 4].map(i => parseInt(digits.slice(i, i + 2), 16) / 255);
      const max = Math.max(r, g, b), range = max - Math.min(r, g, b);
      if (range) h = 60 * (max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4);
      s = max ? range / max : 0;
      v = max;
      return true;
    };
    const render = () => {
      const color = toHex(h, s, v);
      const angle = h * Math.PI / 180;
      thumb.style.left = 104 + Math.sin(angle) * s * 104 + 'px';
      thumb.style.top = 104 - Math.cos(angle) * s * 104 + 'px';
      thumb.style.background = color;
      shade.style.opacity = 1 - v;
      light.value = Math.round(v * 100);
      light.style.background = 'linear-gradient(to right, black, ' + toHex(h, s, 1) + ')';
      current.style.backgroundColor = color;
      current.setAttribute('aria-label', 'Color: ' + color);
      wheel.setAttribute('aria-valuetext', color);
      wheel.setAttribute('aria-valuenow', Math.round(h));
      hex.value = color;
    };
    const emit = name => this.dispatchEvent(new CustomEvent(name, {
      bubbles: true, detail: {value: toHex(h, s, v)}
    }));

    let dragging = false;
    const point = event => {
      const box = wheel.getBoundingClientRect();
      const x = event.clientX - box.left - box.width / 2;
      const y = event.clientY - box.top - box.height / 2;
      h = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
      s = Math.min(1, Math.hypot(x, y) / (box.width / 2));
      // Picking on a black wheel would show nothing, so bring the light back up.
      if (v < .05) v = 1;
      render();
      emit('input');
    };
    wheel.onpointerdown = event => {
      if (event.button !== 0) return;
      event.preventDefault();
      dragging = true;
      wheel.setPointerCapture(event.pointerId);
      wheel.focus({preventScroll: true, focusVisible: false});
      point(event);
    };
    wheel.onpointermove = event => { if (dragging) point(event); };
    wheel.onpointerup = wheel.onlostpointercapture = () => {
      if (!dragging) return;
      dragging = false;
      emit('change');
    };
    wheel.onkeydown = event => {
      const big = event.shiftKey ? 5 : 1;
      if (event.key === 'ArrowLeft') h = (h - 2 * big + 360) % 360;
      else if (event.key === 'ArrowRight') h = (h + 2 * big) % 360;
      else if (event.key === 'ArrowUp') s = Math.min(1, s + .02 * big);
      else if (event.key === 'ArrowDown') s = Math.max(0, s - .02 * big);
      else return;
      event.preventDefault();
      render();
      emit('input');
      emit('change');
    };
    // Native input events would leave the shadow root, so replace them with ours.
    light.oninput = event => {
      event.stopPropagation();
      v = light.value / 100;
      render();
      emit('input');
    };
    light.onchange = () => emit('change');
    hex.addEventListener('input', event => event.stopPropagation());
    hex.onchange = () => {
      const valid = parse(hex.value);
      render();
      if (valid) { emit('input'); emit('change'); }
    };

    const outside = event => { if (!event.composedPath().includes(this)) set(false); };
    const set = open => {
      const hadFocus = root.activeElement !== null;
      this.toggleAttribute('open', open);
      current.setAttribute('aria-expanded', String(open));
      current.inert = open;
      document[open ? 'addEventListener' : 'removeEventListener']('pointerdown', outside);
      if (open && hadFocus) requestAnimationFrame(() => wheel.focus({preventScroll: true}));
      else if (hadFocus) current.focus({preventScroll: true});
    };
    current.onclick = () => set(true);
    $('.done').onclick = () => set(false);
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && this.hasAttribute('open')) set(false);
      else if (event.key === 'Enter' && event.target === hex) { hex.onchange(); set(false); }
    });
    this.close = () => set(false);
    Object.defineProperty(this, 'value', {
      get: () => toHex(h, s, v),
      set: value => { if (parse(value)) render(); }
    });
    parse(this.getAttribute('value') || '#3b82f6');
    render();
  }
  disconnectedCallback() { this.close(); }
});
