customElements.define('code-input', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    const length = Number(this.getAttribute('length')) || 6;
    const boxes = Array.from({length}, () => '<span class="box"><span></span></span>').join('');
    root.innerHTML = `
      <style>
        :host { display: inline-block; max-width: 100%; }
        label { position: relative; display: flex; gap: 8px; cursor: text; -webkit-tap-highlight-color: transparent; }
        input {
          position: absolute;
          inset: 0;
          width: 100%;
          margin: 0;
          padding: 0;
          border: 0;
          opacity: 0;
          font-size: 16px;
          cursor: text;
        }
        .box {
          position: relative;
          display: grid;
          place-items: center;
          width: 48px;
          min-width: 0;
          height: 60px;
          overflow: hidden;
          border-radius: 14px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          font: 500 24px/1 "Segoe UI", system-ui, sans-serif;
          font-variant-numeric: tabular-nums;
          transition: transform .42s cubic-bezier(.65,0,.25,1), border-radius .42s, background-color .3s, box-shadow .3s;
        }
        .box > span { transition: opacity .18s, transform .3s, filter .18s; }
        .box.filled > span { animation: arrive .3s cubic-bezier(.2,.8,.2,1); }
        .ring {
          position: absolute;
          top: -4px;
          left: -4px;
          display: grid;
          place-items: center;
          box-sizing: border-box;
          height: 68px;
          border: 2px solid #555;
          border-radius: 18px;
          opacity: 0;
          pointer-events: none;
          transition: transform .32s cubic-bezier(.3,.85,.25,1), opacity .2s;
        }
        input:focus-visible ~ .ring { opacity: 1; }
        .ring.empty::after {
          content: "";
          width: 2px;
          height: 24px;
          border-radius: 1px;
          background: white;
          animation: blink 1.1s ease-in-out infinite;
        }
        .check {
          position: absolute;
          top: 50%;
          left: 50%;
          margin: -16px;
          fill: none;
          stroke: white;
          stroke-width: 3;
          stroke-linecap: round;
          stroke-linejoin: round;
          stroke-dasharray: 1;
          stroke-dashoffset: 1;
          opacity: 0;
          pointer-events: none;
          transition: stroke-dashoffset .2s, opacity .15s;
        }
        :host([state=error]) .box { background: #a12d2d; }
        :host([state=error]) label { animation: shake .4s ease-in-out; }
        :host([state=success]) .box {
          transform: translateX(var(--shift));
          border-radius: 0;
          background: #1f7a4a;
          box-shadow: none;
          transition-delay: .12s;
        }
        :host([state=success]) .box.first { border-radius: 14px 0 0 14px; }
        :host([state=success]) .box.last { border-radius: 0 14px 14px 0; }
        :host([state=success]) .box.first.last { border-radius: 14px; }
        :host([state=success]) .box > span { opacity: 0; transform: scale(.6); filter: blur(4px); transition-delay: .1s; }
        :host([state=success]) .ring { opacity: 0; }
        :host([state=success]) .check { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset .4s .46s ease-out, opacity 0s .46s; }
        @keyframes arrive { from { opacity: 0; transform: scale(.6); filter: blur(5px); } }
        @keyframes blink { 50% { opacity: 0; } }
        @keyframes shake {
          20% { transform: translateX(-8px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(2px); }
        }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { animation: none !important; transition: none !important; }
        }
      </style>
      <label>
        <input type="text" inputmode="numeric" autocomplete="one-time-code" aria-label="${length}-digit code">
        ${boxes}
        <span class="ring" aria-hidden="true"></span>
        <svg class="check" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <path pathLength="1" d="M7 16.5L13.5 23L25.5 10"/>
        </svg>
      </label>`;
    const input = this.input = root.querySelector('input');
    const cells = [...root.querySelectorAll('.box')];
    cells[0].classList.add('first');
    cells[length - 1].classList.add('last');
    const ring = root.querySelector('.ring');
    cells.forEach((cell, i) => {
      // How far each box slides to close the 8px gaps, with 1px overlap to hide seams.
      cell.style.setProperty('--shift', ((length - 1) / 2 - i) * 9 + 'px');
    });
    const place = () => {
      const cell = cells[Math.min(input.value.length, length - 1)];
      ring.style.width = cell.offsetWidth + 8 + 'px';
      ring.style.transform = 'translateX(' + cell.offsetLeft + 'px)';
      ring.classList.toggle('empty', input.value.length < length);
    };
    new ResizeObserver(place).observe(root.querySelector('label'));
    // The caret always sits at the end, so the highlighted box is where the next digit lands.
    const toEnd = () => input.setSelectionRange(input.value.length, input.value.length);
    const render = () => {
      cells.forEach((cell, i) => {
        const digit = input.value[i] || '';
        if (cell.textContent !== digit) cell.firstChild.textContent = digit;
        cell.classList.toggle('filled', digit !== '');
      });
      place();
    };
    let previous = '';
    input.oninput = () => {
      // Strip separators before trimming, so a pasted "123 456" or "123-456" fits.
      input.value = input.value.replace(/\D/g, '').slice(0, length);
      toEnd();
      if (input.value === previous) return;
      previous = input.value;
      this.removeAttribute('state');
      render();
      if (input.value.length === length) {
        this.dispatchEvent(new CustomEvent('complete', {bubbles: true, detail: {code: input.value}}));
      }
    };
    input.onfocus = input.onclick = input.onkeyup = toEnd;
    this.clear = () => {
      input.value = previous = '';
      this.removeAttribute('state');
      render();
    };
    render();
  }
  get value() { return this.input.value; }
});
