customElements.define('slide-confirm', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>
        :host { display: block; width: 340px; max-width: 100%; }
        .track {
          container-type: inline-size;
          position: relative;
          height: 68px;
          background: #161616;
          color: white;
          border-radius: 99px;
          font: 500 16px/1 "Segoe UI", system-ui, sans-serif;
          letter-spacing: -.02em;
          user-select: none;
          -webkit-user-select: none;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
        }
        span, .hints {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          transition: opacity .24s ease;
        }
        .hints { inset: 0 22px 0 auto; margin: auto; }
        .track:not(.dragging):not(.done) .hints path {
          animation: pulse 2.8s ease-in-out infinite;
        }
        .hints path:nth-child(2) { animation-delay: .16s !important; }
        .hints path:nth-child(3) { animation-delay: .32s !important; }
        @keyframes pulse {
          0%, 50%, 100% { opacity: .3; }
          25% { opacity: 1; }
        }
        button {
          position: absolute;
          left: 6px;
          top: 6px;
          width: 56px;
          height: 56px;
          display: grid;
          place-items: center;
          border: none;
          padding: 0;
          background: white;
          color: #111;
          border-radius: 50%;
          touch-action: none;
          cursor: grab;
          will-change: transform;
          transition: transform .48s cubic-bezier(.25,.85,.25,1);
          -webkit-tap-highlight-color: transparent;
        }
        button:focus-visible { outline: 2px solid white; outline-offset: 2px; }
        svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        button svg { grid-area: 1/1; transition: opacity .18s, transform .25s; }
        .dragging button { cursor: grabbing; transition: none; }
        .dragging .hints, .dragging .label { transition: none; }
        .check, .status, .done .arrow { opacity: 0; }
        .check { transform: scale(.6); }
        .done .check, .done .status { opacity: 1; transform: scale(1); transition-delay: .12s; }
        .done button { cursor: default; transition-duration: .32s; }
        @container (width < 275px) {
          .hints { display: none; }
          span { left: 48px; font-size: 14px; }
          .status { left: 0; right: 48px; }
        }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) .track * { transition: none !important; animation: none !important; }
        }
      </style>
      <div class="track">
        <span class="label" aria-hidden="true">Slide to confirm</span>
        <svg class="hints" width="32" height="18" aria-hidden="true">
          <path opacity=".3" d="m3 4 5 5-5 5"/>
          <path opacity=".3" d="m13 4 5 5-5 5"/>
          <path opacity=".3" d="m23 4 5 5-5 5"/>
        </svg>
        <span class="status" role="status"></span>
        <button type="button" aria-label="Slide to confirm">
          <svg class="arrow" width="26" height="26" aria-hidden="true">
            <path d="M4 13h18m-8-8 8 8-8 8"/>
          </svg>
          <svg class="check" width="26" height="26" aria-hidden="true">
            <path d="m4 13 6 6L22 7"/>
          </svg>
        </button>
      </div>`;

    const track = root.querySelector('.track');
    const button = root.querySelector('button');
    const status = root.querySelector('.status');
    let pointer = null;
    let start;
    const label = root.querySelector('.label');
    const hints = root.querySelector('.hints');
    let distance, position, target, previous, frame, smooth;

    const paint = progress => {
      button.style.transform = 'translate3d(calc(' + progress + ' * (100cqw - 68px)),0,0)';
      label.style.opacity = Math.max(0, 1 - progress * 4);
      hints.style.opacity = Math.max(0, 1 - progress * 1.5);
    };
    // Follow the pointer with the same response time at any refresh rate.
    const follow = now => {
      const dt = Math.max(0, now - previous);
      previous = now;
      position += (target - position) * (1 - Math.exp(-dt / 17));
      if (Math.abs(target - position) < .1) position = target;
      paint(position / distance);
      frame = position === target ? null : requestAnimationFrame(follow);
    };
    const finish = confirmed => {
      cancelAnimationFrame(frame);
      frame = null;
      pointer = null;
      track.classList.remove('dragging');
      track.classList.toggle('done', confirmed);
      paint(confirmed ? 1 : 0);
      status.textContent = confirmed ? 'Confirmed' : '';
      button.setAttribute('aria-disabled', String(confirmed));
      if (confirmed) this.dispatchEvent(new CustomEvent('confirm', { bubbles: true }));
    };
    this.reset = () => finish(false);
    button.onpointerdown = event => {
      if (event.button !== 0 || pointer !== null || track.classList.contains('done')) return;
      const offset = button.getBoundingClientRect().left - track.getBoundingClientRect().left - 6;
      if (offset > 1) return;
      pointer = event.pointerId;
      start = event.clientX;
      distance = Math.max(1, track.getBoundingClientRect().width - 68);
      position = target = 0;
      smooth = this.getAttribute('motion') === 'full' || !matchMedia('(prefers-reduced-motion: reduce)').matches;
      button.setPointerCapture(pointer);
      track.classList.add('dragging');
    };
    button.onpointermove = event => {
      if (event.pointerId !== pointer) return;
      target = Math.min(distance, Math.max(0, event.clientX - start));
      if (!smooth) return paint(target / distance);
      if (frame == null) {
        previous = performance.now() - 8;
        frame = requestAnimationFrame(follow);
      }
    };
    button.onpointerup = event => {
      if (event.pointerId !== pointer) return;
      finish(event.clientX - start >= distance * .92);
    };
    button.onpointercancel = button.onlostpointercapture = event => {
      if (event.pointerId === pointer) this.reset();
    };
    button.onkeydown = event => {
      if (event.key === 'Escape' && pointer !== null) this.reset();
      if (event.repeat) event.preventDefault();
    };
    // Native keyboard and assistive technology activations have zero click count.
    button.onclick = event => {
      if (event.detail === 0 && pointer === null && !track.classList.contains('done')) finish(true);
    };
  }
});
