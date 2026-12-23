customElements.define('temperature-dial', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    const ticks = Array.from({length: 81}, (_, i) =>
      '<path transform="rotate(' + (i * 3.375 - 135) + ')" d="M0 -126v' +
      (i % 5 ? 6 : 13) + '"/>').join('');
    root.innerHTML = `
      <style>
        :host { display: block; width: 340px; max-width: 100%; container-type: inline-size; }
        .face {
          position: relative;
          aspect-ratio: 1;
          border-radius: 50%;
          color: white;
          background: linear-gradient(145deg, #242424, #101010 82%);
          box-shadow: inset 0 2px 2px #ffffff24, inset 0 -3px 4px #0006,
                      0 14px 28px -10px #0004, 0 3px 5px #0001;
          font: 500 16px "Segoe UI", system-ui, sans-serif;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .dial { position: absolute; inset: 0; border-radius: 50%; touch-action: none; cursor: grab; }
        .dial:active { cursor: grabbing; }
        :focus-visible { outline: 2px solid #888; outline-offset: 4px; }
        svg { display: block; width: 100%; fill: none; stroke-linecap: round; }
        .fill, .hand { transition: all .34s cubic-bezier(.2,.7,.2,1); }
        .drag .fill, .drag .hand { transition: none; }
        .hand { transform-origin: 0 0; }
        .knob { transition: r .2s ease; }
        .dial:hover .knob, .drag .knob { r: 11px; }
        .caption, .value { position: absolute; width: 100%; text-align: center; }
        .caption { top: 31%; color: #aaa; font-size: 3.2cqw; letter-spacing: .2em; font-weight: 600; }
        .value {
          top: 50%;
          left: 49.4%;
          width: max-content;
          transform: translate(-50%, -50%);
          font-size: 27cqw;
          font-weight: 400;
          line-height: 1;
          font-variant-numeric: tabular-nums;
          text-box: trim-both cap alphabetic;
        }
        .value::after {
          content: '';
          position: absolute;
          left: calc(100% + .025em);
          top: 0;
          width: .09em;
          height: .09em;
          border: .03em solid currentColor;
          border-radius: 50%;
        }
        .controls { position: absolute; top: 73%; left: 50%; transform: translateX(-50%); display: flex; gap: 3cqw; }
        button {
          width: 13.5cqw; height: 13.5cqw; border-radius: 50%; border: 1px solid #ffffff20;
          background: #ffffff09; color: inherit; padding: 0; cursor: pointer;
          display: grid; place-items: center; transition: background .2s, transform .2s;
          touch-action: manipulation;
        }
        button svg { width: 45%; stroke: currentColor; stroke-width: 2; }
        .unit { border: none; background: none; font: 500 5cqw "Segoe UI", sans-serif; color: #ccc; }
        button:hover { background: #ffffff1c; }
        button:active { transform: scale(.92); }
        button:disabled { opacity: .32; cursor: default; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <div class="face">
        <div class="dial" role="slider" tabindex="0" aria-label="Set temperature">
          <svg viewBox="-170 -170 340 340" aria-hidden="true">
            <g stroke="#777" stroke-width="1.5">${ticks}</g>
            <g transform="rotate(135)" stroke-width="4">
              <circle r="143" stroke="#444" pathLength="360" stroke-dasharray="270 360"/>
              <circle class="fill" r="143" stroke="white" pathLength="360" stroke-dasharray="270 360"/>
            </g>
            <g class="hand"><circle class="knob" cy="-143" r="9" fill="white" stroke="#191919" stroke-width="3"/></g>
          </svg>
          <div class="caption">SET TO</div>
          <div class="value"></div>
        </div>
        <div class="controls">
          <button type="button" aria-label="Decrease temperature"><svg viewBox="0 0 24 24"><path d="M4 12h16"/></svg></button>
          <button type="button" class="unit"></button>
          <button type="button" aria-label="Increase temperature"><svg viewBox="0 0 24 24"><path d="M4 12h16M12 4v16"/></svg></button>
        </div>
      </div>`;
    const dial = root.querySelector('.dial');
    const fill = root.querySelector('.fill');
    const hand = root.querySelector('.hand');
    const value = root.querySelector('.value');
    const [minus, unit, plus] = root.querySelectorAll('button');
    let fahrenheit = true;
    let degrees = 72;
    let pointer = null, centerX, centerY, radius, lastAngle;
    const min = () => fahrenheit ? 50 : 10;
    const max = () => fahrenheit ? 86 : 30;
    const read = () => fahrenheit ? Math.round(degrees) : Math.round((degrees - 32) / 1.8);
    const render = (fraction = (read() - min()) / (max() - min())) => {
      const n = read();
      fill.style.strokeDashoffset = 270 * (1 - fraction);
      hand.style.transform = 'rotate(' + (fraction * 270 - 135) + 'deg)';
      value.textContent = n;
      unit.textContent = fahrenheit ? '°F' : '°C';
      unit.setAttribute('aria-label', fahrenheit ? 'Switch to Celsius' : 'Switch to Fahrenheit');
      minus.disabled = n === min();
      plus.disabled = n === max();
      dial.setAttribute('aria-valuemin', min());
      dial.setAttribute('aria-valuemax', max());
      dial.setAttribute('aria-valuenow', n);
      dial.setAttribute('aria-valuetext', n + unit.textContent);
    };
    const set = (n, fraction) => {
      const next = Math.min(max(), Math.max(min(), Math.round(n)));
      const changed = next !== read();
      if (changed) degrees = fahrenheit ? next : next * 1.8 + 32;
      render(fraction);
      if (changed) this.dispatchEvent(new Event('input', {bubbles: true}));
    };
    Object.defineProperty(this, 'value', {get: read});
    Object.defineProperty(this, 'unit', {get: () => fahrenheit ? 'F' : 'C'});
    minus.onclick = () => set(read() - 1);
    plus.onclick = () => set(read() + 1);
    unit.onclick = () => { fahrenheit = !fahrenheit; render(); };
    dial.onkeydown = e => {
      const n = read();
      const keys = {ArrowUp:n+1, ArrowRight:n+1, ArrowDown:n-1, ArrowLeft:n-1, Home:min(), End:max()};
      if (!Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      set(keys[e.key]);
    };
    function drag(e) {
      const x = e.clientX - centerX, y = e.clientY - centerY;
      if (Math.hypot(x, y) < radius * .3) return;
      let angle = Math.atan2(x, -y) * 180 / Math.PI;
      if (Math.abs(angle) > 135) {
        if (lastAngle == null) return;
        angle = Math.sign(lastAngle) * 135;
      }
      lastAngle = angle;
      const fraction = (angle + 135) / 270;
      set(min() + fraction * (max() - min()), fraction);
    }
    dial.onpointerdown = e => {
      if (pointer !== null || e.button !== 0) return;
      const box = dial.getBoundingClientRect();
      radius = box.width / 2;
      centerX = box.left + radius;
      centerY = box.top + radius;
      pointer = e.pointerId;
      lastAngle = null;
      dial.setPointerCapture(pointer);
      dial.classList.add('drag');
      drag(e);
    };
    dial.onpointermove = e => { if (e.pointerId === pointer) drag(e); };
    dial.onlostpointercapture = e => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      dial.classList.remove('drag');
      render();
    };
    render();
  }
});
