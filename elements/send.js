customElements.define('send-button', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          width: 148px;
          height: 60px;
          padding: 0;
          border: 0;
          border-radius: 999px;
          overflow: hidden;
          color: white;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          font: 500 17px/1 "Segoe UI", system-ui, sans-serif;
          cursor: pointer;
          transition: transform .2s ease, background .2s ease;
          -webkit-tap-highlight-color: transparent;
        }
        :host([circle]) button { width: 60px; }
        :host([circle]) .label { display: none; }
        button:focus-visible { outline: 2px solid #555; outline-offset: 4px; }
        button[aria-disabled=true] { cursor: default; }
        .label, .icon { display: grid; place-items: center; }
        .label { overflow: hidden; line-height: 1.5; }
        .label span, svg { grid-area: 1/1; transition: transform .35s cubic-bezier(.22,.8,.25,1), opacity .24s; }
        svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
        .plane { transform: translate(-1px, 1px); transition-delay: 0s, .16s; }
        .check, .sent { opacity: 0; transform: translateY(100%); }
        .check { transform: scale(.65); }
        @media (hover: hover) {
          button:not(.sending):hover { background: #282828; }
          button:not(.sending):hover .plane { transform: translate(1px, -1px); }
        }
        button:not(.sending):active { transform: scale(.94); }
        .sending .plane { animation: fly .48s both; opacity: 0; transition-delay: 0s, .32s; }
        @keyframes fly {
          0% { transform: translate(0, 0); }
          35% { transform: translate(-4px, 4px); animation-timing-function: ease-in; }
          100% { transform: translate(54px, -54px); }
        }
        .sending .send { transform: translateY(-100%); opacity: 0; transition-delay: .26s; }
        .sending .sent, .sending .check { transform: none; opacity: 1; transition-delay: .37s; }
        .sending .check path { animation: draw .32s .44s ease-out both; }
        @keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; animation: none !important; }
          :host(:not([motion="full"])) .sending .plane { opacity: 0; }
        }
      </style>
      <button type="button" aria-label="Send">
        <span class="label" aria-hidden="true">
          <span class="send">Send</span><span class="sent">Sent</span>
        </span>
        <span class="icon" aria-hidden="true">
          <svg class="plane" width="24" height="24" viewBox="0 0 24 24">
            <path d="M22 2 15 22 11 13 2 9Z M11 13 22 2"/>
          </svg>
          <svg class="check" width="24" height="24" viewBox="0 0 24 24">
            <path pathLength="1" stroke-dasharray="1" d="m3 12 6 6L21 6"/>
          </svg>
        </span>
      </button>`;
    const button = root.querySelector('button');
    this.reset = () => {
      clearTimeout(this.timer);
      button.classList.remove('sending');
      button.removeAttribute('aria-disabled');
      button.setAttribute('aria-label', 'Send');
    };
    button.onclick = () => {
      if (button.classList.contains('sending')) return;
      button.classList.add('sending');
      button.setAttribute('aria-disabled', 'true');
      button.setAttribute('aria-label', 'Sent');
      this.timer = setTimeout(this.reset, 2000);
      this.dispatchEvent(new CustomEvent('send', {bubbles: true}));
    };
  }
  disconnectedCallback() { this.reset(); }
});
