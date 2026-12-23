customElements.define('color-picker', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    const colors = [
      ['Red', '#e5484d'], ['Orange', '#f76b15'], ['Yellow', '#ffc53d'], ['Green', '#30a46c'],
      ['Teal', '#12a594'], ['Blue', '#3b82f6'], ['Violet', '#8e4ec6'], ['White', '#fafafa']
    ];
    // A 200px disc, 40px swatches and a 6px margin put the swatch centers 74px out.
    const swatches = colors.map(([name, hex], i) => `
      <button class="swatch" type="button" aria-label="${name}" data-value="${hex}"
        style="--color:${hex};--angle:${i * 45}deg;--delay:${i * 28}ms"></button>`).join('');
    root.innerHTML = `
      <style>
        :host { display: inline-block; position: relative; width: 60px; height: 60px; }
        :host([open]) { z-index: 10; }
        .disc {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          transition: inset .38s cubic-bezier(.65,0,.25,1), box-shadow .38s;
        }
        :host([open]) .disc { inset: -70px; box-shadow: inset 0 1px 0 #333, 0 14px 32px #0003; }
        button {
          position: absolute;
          padding: 0;
          border: 0;
          border-radius: 50%;
          cursor: pointer;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
        }
        button:focus-visible { outline: 2px solid #999; outline-offset: 2px; }
        .current {
          top: 6px;
          left: 6px;
          width: 48px;
          height: 48px;
          transition: background-color .3s, transform .18s;
        }
        .current:active { transform: scale(.92); }
        .swatch {
          top: 10px;
          left: 10px;
          width: 40px;
          height: 40px;
          background: var(--color);
          opacity: 0;
          visibility: hidden;
          transform: rotate(calc(var(--angle) - 70deg)) translateY(0) scale(.4);
          transition: opacity .16s, transform .3s cubic-bezier(.5,0,.3,1), visibility 0s .3s;
        }
        :host([open]) .swatch {
          opacity: 1;
          visibility: visible;
          transform: rotate(var(--angle)) translateY(-74px) scale(1);
          transition: opacity .2s var(--delay), transform .42s cubic-bezier(.2,.8,.2,1) var(--delay), visibility 0s;
        }
        /* The chosen swatch wears a ring, drawn inside its own circle. */
        .swatch::after {
          content: "";
          position: absolute;
          inset: 4px;
          border: 3px solid #161616;
          border-radius: 50%;
          opacity: 0;
          transform: scale(1.2);
          transition: opacity .2s, transform .2s;
        }
        .swatch[aria-pressed=true]::after { opacity: 1; transform: none; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) *, :host(:not([motion="full"])) .swatch::after { transition: none !important; }
        }
      </style>
      <div class="disc"></div>
      ${swatches}
      <button class="current" type="button" aria-expanded="false"></button>`;
    const current = root.querySelector('.current');
    const buttons = [...root.querySelectorAll('.swatch')];
    let chosen = 0;
    const select = index => {
      chosen = index;
      const [name, hex] = colors[index];
      current.style.backgroundColor = hex;
      current.setAttribute('aria-label', 'Color: ' + name);
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    };
    const outside = event => { if (!event.composedPath().includes(this)) set(false); };
    const set = open => {
      const hadFocus = root.activeElement !== null;
      this.toggleAttribute('open', open);
      current.setAttribute('aria-expanded', String(open));
      document[open ? 'addEventListener' : 'removeEventListener']('pointerdown', outside);
      // A swatch that is about to hide must hand its focus back.
      if (!open && hadFocus) current.focus({preventScroll: true});
    };
    current.onclick = () => set(!this.hasAttribute('open'));
    buttons.forEach((button, i) => {
      button.onclick = () => {
        const changed = i !== chosen;
        select(i);
        set(false);
        if (changed) this.dispatchEvent(new CustomEvent('change', {
          bubbles: true, detail: {name: colors[i][0], value: colors[i][1]}
        }));
      };
    });
    root.addEventListener('keydown', event => {
      if (!this.hasAttribute('open')) return;
      if (event.key === 'Escape') return set(false);
      const step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[event.key];
      if (!step) return;
      event.preventDefault();
      const from = buttons.indexOf(root.activeElement);
      const to = from < 0 ? chosen : (from + step + buttons.length) % buttons.length;
      buttons[to].focus({preventScroll: true});
    });
    this.close = () => set(false);
    Object.defineProperty(this, 'value', {
      get: () => colors[chosen][1],
      set: value => {
        const index = colors.findIndex(([, hex]) => hex === String(value).toLowerCase());
        if (index >= 0) select(index);
      }
    });
    select(5);
    this.value = this.getAttribute('value');
  }
  disconnectedCallback() { this.close(); }
});
