customElements.define('hold-delete', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    const duration = 1500;
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        button {
          display: flex;
          align-items: center;
          width: max-content;
          height: 64px;
          padding: 0 23px 0 10px;
          white-space: nowrap;
          border: none;
          border-radius: 32px;
          background: #161616;
          color: white;
          font: 500 16px/1 "Segoe UI", system-ui, sans-serif;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          cursor: pointer;
          touch-action: none;
          user-select: none;
          -webkit-user-select: none;
          -webkit-touch-callout: none;
          -webkit-tap-highlight-color: transparent;
          transition: transform .2s, background .2s;
        }
        button:focus-visible { outline: 2px solid #555; outline-offset: 4px; }
        .holding { transform: scale(.97); background: #242424; }
        .done { cursor: default; }
        .content { display: flex; align-items: center; gap: 11px; margin: auto; transition: transform .3s ease; }
        .content span { display: grid; text-align: left; }
        .content span::before { content: "Hold to delete"; visibility: hidden; grid-area: 1/1; }
        .content strong { grid-area: 1/1; font-weight: inherit; }
        .done .content { transform: translateX(29px); }
        :host([circle]) button { width: 64px; padding: 0; }
        :host([circle]) .content { transform: none; }
        :host([circle]) svg { width: 52px; height: 52px; }
        :host([circle]) .content span {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
        }
        svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        .ring { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset .22s ease-out; }
        .holding .ring { stroke-dashoffset: 0; transition: stroke-dashoffset ${duration}ms linear; }
        .done .ring { stroke-dashoffset: 0; transition: none; }
        .bin { transform-origin: center; transition: opacity .18s, transform .25s; }
        .done .bin { opacity: 0; transform: scale(.55); }
        .tick { stroke-dasharray: 1 2; stroke-dashoffset: 1.06; }
        .done .tick {
          stroke-dashoffset: 0;
          transition: stroke-dashoffset .38s .14s cubic-bezier(.4,0,.2,1);
        }
        .done strong { animation: reveal .26s ease-out; }
        @keyframes reveal { from { opacity: 0; transform: translateY(4px); } }
        /* The small version is a row for menus; the hold and its ring are unchanged. */
        :host([small]) { display: block; }
        :host([small]) button { width: 100%; height: 34px; padding: 0 8px; border-radius: 10px; background: transparent; box-shadow: none; color: #ff7b80; font: 14px/20px "Segoe UI", system-ui, sans-serif; }
        :host([small]) button:hover, :host([small]) button.holding { background: #e5484d26; }
        :host([small]) button:focus-visible { outline: 2px solid #999; outline-offset: -2px; }
        :host([small]) .content { gap: 8px; margin: 0; transform: none; }
        :host([small]) svg { flex: none; width: 20px; height: 20px; }
        :host([small]) circle { stroke-width: 3; }
        :host([small]) :is(.bin, .tick) { stroke-width: 2.6; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) :is(button, .bin, .tick, strong, .content) { animation: none; transition: none; }
        }
      </style>
      <button type="button">
        <div class="content">
        <svg width="44" height="44" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="18.5" stroke="#484848"/>
          <circle class="ring" cx="20" cy="20" r="18.5" pathLength="1" transform="rotate(-90 20 20)"/>
          <g class="bin" stroke-width="1.7">
            <path d="M11 14h18m-12 0v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            <path d="m13.5 14 1 13q0 2 2 2h7q2 0 2-2l1-13M18 18v7m4-7v7"/>
          </g>
          <path class="tick" pathLength="1" d="m12 20 5.5 5.5L28 15"/>
        </svg>
        <span aria-live="polite"><strong>Hold to delete</strong></span>
        </div>
      </button>`;
    const button = root.querySelector('button');
    const label = root.querySelector('strong');
    let active = null;
    let timer;
    const reset = () => {
      clearTimeout(timer);
      active = null;
      button.className = '';
      label.textContent = 'Hold to delete';
    };
    const cancel = () => {
      if (active !== null) reset();
    };
    const start = source => {
      active = source;
      button.className = 'holding';
      timer = setTimeout(() => {
        active = null;
        button.className = 'done';
        label.textContent = 'Deleted';
        timer = setTimeout(reset, 1700);
        this.dispatchEvent(new CustomEvent('confirm', {bubbles: true}));
      }, duration);
    };
    button.onpointerdown = e => {
      if (button.className || e.button !== 0 || !e.isPrimary) return;
      button.setPointerCapture(e.pointerId);
      start(e.pointerId);
    };
    button.onpointermove = e => {
      if (active !== e.pointerId) return;
      const box = button.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right ||
          e.clientY < box.top || e.clientY > box.bottom) cancel();
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = e => {
      if (active === e.pointerId) cancel();
    };
    button.onkeydown = e => {
      if (e.key === 'Escape') cancel();
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (!e.repeat && !button.className) start(e.key);
    };
    button.onkeyup = e => { if (active === e.key) cancel(); };
    button.oncontextmenu = e => e.preventDefault();
    button.onblur = cancel;
    this.cancel = cancel;
    this.reset = reset;
  }

  connectedCallback() {
    window.addEventListener('blur', this.cancel);
    document.addEventListener('visibilitychange', this.cancel);
  }

  disconnectedCallback() {
    window.removeEventListener('blur', this.cancel);
    document.removeEventListener('visibilitychange', this.cancel);
    this.reset();
  }
});
