customElements.define('reaction-bar', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    const thumb = 'M5 7v8H3.5A1.5 1.5 0 0 1 2 13.5v-5A1.5 1.5 0 0 1 3.5 7H5l3-5.2c1.2-.4 2.3.6 2 1.9L9.4 6.500h3.3c1 0 1.7.9 1.5 1.900l-1.1 5.3c-.2.8-.8 1.3-1.6 1.3H5';
    const button = (value, label) => `
      <button class="${value}" type="button" data-value="${value}" aria-label="${label}" aria-pressed="false">
        <svg width="16" height="16" viewBox="0 0 16 17" aria-hidden="true">
          <path class="fill" d="${thumb}Z"/><path d="${thumb}"/>
        </svg>
      </button>`;
    root.innerHTML = `
      <style>
        :host { display: inline-flex; gap: 2px; }
        button {
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          padding: 0;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: #8a8d90;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color .2s, color .2s, transform .18s;
        }
        button:hover { background: #2c2d2f; color: white; }
        button:active { transform: scale(.9); }
        button:focus-visible { outline: 2px solid #999; outline-offset: 1px; }
        button[aria-pressed=true] { color: white; }
        svg { fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; transition: rotate .34s cubic-bezier(.3,.85,.25,1); }
        .down svg { scale: 1 -1; }
        /* Colour rises through the thumb from the cuff upwards. */
        .fill { fill: currentColor; stroke: none; clip-path: inset(100% 0 0 0); transition: clip-path .34s cubic-bezier(.3,.85,.25,1); }
        [aria-pressed=true] .fill { clip-path: inset(0); }
        .up[aria-pressed=true] svg { rotate: -10deg; }
        .down[aria-pressed=true] svg { rotate: 10deg; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      ${button('up', 'Good response')}${button('down', 'Bad response')}`;
    const buttons = [...root.querySelectorAll('button')];
    let value = null;
    const paint = () => buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.value === value)));
    // Pressing the chosen thumb again takes the reaction back.
    buttons.forEach(b => b.onclick = () => {
      value = value === b.dataset.value ? null : b.dataset.value;
      paint();
      this.dispatchEvent(new CustomEvent('react', {bubbles: true, detail: {value}}));
    });
    Object.defineProperty(this, 'value', {
      get: () => value,
      set: next => { value = next === 'up' || next === 'down' ? next : null; paint(); }
    });
  }
});
