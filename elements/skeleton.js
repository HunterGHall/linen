customElements.define('skeleton-card', class extends HTMLElement {
  static observedAttributes = ['loaded'];
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: block; width: 340px; max-width: 100%; }
        .card {
          box-sizing: border-box;
          padding: 16px;
          border-radius: 28px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          font: 400 14px/20px "Segoe UI", system-ui, sans-serif;
        }
        .head { display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: 0 12px; align-items: center; }
        .avatar { grid-row: span 2; width: 44px; height: 44px; border-radius: 50%; }
        .media { height: 160px; margin-top: 14px; border-radius: 14px; }
        .body { height: 60px; margin-top: 12px; }
        /* The placeholder and the real content share one cell each, so nothing moves on load. */
        .cell { display: grid; min-width: 0; }
        .cell > * { grid-area: 1 / 1; min-width: 0; }
        .avatar.cell, .media.cell { overflow: hidden; }
        ::slotted(*) { display: block; margin: 0; }
        ::slotted([slot=avatar]), ::slotted([slot=media]) { width: 100%; height: 100%; object-fit: cover; }
        ::slotted([slot=title]) { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 600; font-size: 15px; }
        ::slotted([slot=meta]) { color: #999; font-size: 13px; }
        ::slotted([slot=body]) { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
        .real { opacity: 0; filter: blur(8px); transform: scale(.98); }
        .bone, .lines i {
          position: relative;
          overflow: hidden;
          background: #2a2a2a;
        }
        .bone::after, .lines i::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, transparent 20%, #ffffff1f 50%, transparent 80%);
          transform: translateX(-100%);
          animation: shimmer 1.5s ease-in-out infinite;
        }
        .bone { border-radius: inherit; }
        .bone.line { height: 10px; align-self: center; border-radius: 5px; }
        .lines { display: grid; align-content: start; }
        .lines i { height: 10px; margin: 5px 0; border-radius: 5px; }
        .lines i:nth-child(2) { width: 92%; }
        .lines i:nth-child(3) { width: 64%; }
        @keyframes shimmer { 60%, 100% { transform: translateX(100%); } }
        :host([loaded]) .real {
          opacity: 1;
          filter: none;
          transform: none;
          transition: opacity .45s var(--delay), filter .45s var(--delay), transform .45s var(--delay);
        }
        :host([loaded]) .ghost {
          opacity: 0;
          filter: blur(6px);
          visibility: hidden;
          transition: opacity .35s var(--delay), filter .35s var(--delay), visibility 0s calc(var(--delay) + .35s);
        }
        :host([loaded]) .ghost::after, :host([loaded]) .ghost i::after { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) .real, :host(:not([motion="full"])) .ghost { transition: none !important; }
          :host(:not([motion="full"])) .ghost::after, :host(:not([motion="full"])) i::after { animation: none !important; }
        }
      </style>
      <div class="card">
        <div class="head">
          <span class="avatar cell" style="--delay:0s">
            <span class="ghost bone" aria-hidden="true"></span><span class="real"><slot name="avatar"></slot></span>
          </span>
          <span class="cell" style="--delay:.06s">
            <span class="ghost bone line" aria-hidden="true" style="width:56%"></span><span class="real"><slot name="title"></slot></span>
          </span>
          <span class="cell" style="--delay:.1s">
            <span class="ghost bone line" aria-hidden="true" style="width:34%"></span><span class="real"><slot name="meta"></slot></span>
          </span>
        </div>
        <div class="media cell" style="--delay:.16s">
          <span class="ghost bone" aria-hidden="true"></span><span class="real"><slot name="media"></slot></span>
        </div>
        <div class="body cell" style="--delay:.24s">
          <span class="ghost lines" aria-hidden="true"><i></i><i></i><i></i></span><span class="real"><slot name="body"></slot></span>
        </div>
      </div>`;
    this.sync();
  }
  attributeChangedCallback() { this.sync(); }
  // Set the "loaded" attribute once the content is ready.
  sync() {
    const loaded = this.hasAttribute('loaded');
    this.setAttribute('aria-busy', String(!loaded));
    this.shadowRoot.querySelectorAll('.real').forEach(part => { part.inert = !loaded; });
  }
});
