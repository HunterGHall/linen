customElements.define('image-compare', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: block; width: 480px; max-width: 100%; }
        .frame {
          position: relative;
          aspect-ratio: var(--ratio, 32 / 21);
          overflow: hidden;
          border-radius: 24px;
          background: #161616;
          box-shadow: 0 4px 8px #0001;
          cursor: ew-resize;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
          touch-action: pan-y;
        }
        .frame:focus-visible { outline: 2px solid #555; outline-offset: 4px; }
        img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
        .before { clip-path: inset(0 calc(100% - var(--x)) 0 0); }
        .line {
          position: absolute;
          top: 0;
          bottom: 0;
          left: var(--x);
          width: 2px;
          margin-left: -1px;
          background: white;
          box-shadow: 0 0 6px #0005;
        }
        /* The knob stops 6px short of each edge, so it is never cut off. */
        .knob {
          position: absolute;
          top: 50%;
          left: clamp(26px, var(--x), calc(100% - 26px));
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          margin: -20px;
          border-radius: 50%;
          background: #161616;
          color: white;
          box-shadow: inset 0 1px 0 #333, 0 4px 10px #0005;
          transition: transform .18s;
        }
        .dragging .knob { transform: scale(1.1); }
        .gliding .before { transition: clip-path .34s cubic-bezier(.25,.8,.25,1); }
        .gliding .line, .gliding .knob { transition: left .34s cubic-bezier(.25,.8,.25,1), transform .18s; }
        .tag {
          position: absolute;
          top: 12px;
          padding: 0 12px;
          border-radius: 14px;
          background: #161616cc;
          color: white;
          font: 600 12px/28px "Segoe UI", system-ui, sans-serif;
          transition: opacity .2s;
        }
        .left { left: 12px; }
        .right { right: 12px; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <div class="frame" tabindex="0" role="slider" aria-label="Compare before and after" aria-valuemin="0" aria-valuemax="100">
        <img class="after" alt="">
        <img class="before" alt="">
        <span class="tag left">Before</span>
        <span class="tag right">After</span>
        <span class="line"></span>
        <span class="knob" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 20 20">
            <path d="M7 5l-5 5 5 5M13 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
      </div>`;
    const frame = root.querySelector('.frame');
    const left = root.querySelector('.left'), right = root.querySelector('.right');
    for (const name of ['before', 'after']) {
      const image = root.querySelector('.' + name);
      image.src = this.getAttribute(name) || '';
      image.alt = this.getAttribute(name + '-alt') || '';
    }
    let position = 50, dragging = false, startX = 0;

    // A label fades once the divider is about to run into it.
    const labels = () => {
      const width = frame.clientWidth, x = position / 100 * width;
      left.style.opacity = x < left.offsetWidth + 24 ? 0 : 1;
      right.style.opacity = x > width - right.offsetWidth - 24 ? 0 : 1;
    };
    const set = value => {
      position = Math.min(100, Math.max(0, value));
      frame.style.setProperty('--x', position + '%');
      frame.setAttribute('aria-valuenow', Math.round(position));
      frame.setAttribute('aria-valuetext', Math.round(position) + '% before');
      labels();
    };
    const move = value => {
      set(value);
      this.dispatchEvent(new CustomEvent('change', {bubbles: true, detail: {value: position}}));
    };
    const at = event => {
      const box = frame.getBoundingClientRect();
      return (event.clientX - box.left) / box.width * 100;
    };
    frame.onpointerdown = event => {
      if (event.button !== 0) return;
      dragging = true;
      startX = event.clientX;
      frame.setPointerCapture(event.pointerId);
      // A click glides to the point; dragging then follows the pointer exactly.
      frame.classList.add('gliding', 'dragging');
      move(at(event));
    };
    frame.onpointermove = event => {
      if (!dragging) return;
      if (Math.abs(event.clientX - startX) > 3) frame.classList.remove('gliding');
      if (!frame.classList.contains('gliding')) move(at(event));
    };
    frame.onpointerup = frame.onpointercancel = frame.onlostpointercapture = () => {
      dragging = false;
      frame.classList.remove('dragging');
    };
    frame.onkeydown = event => {
      const step = event.shiftKey ? 10 : 2;
      const next = {
        ArrowLeft: position - step, ArrowDown: position - step,
        ArrowRight: position + step, ArrowUp: position + step,
        Home: 0, End: 100
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      frame.classList.add('gliding');
      move(next);
    };
    Object.defineProperty(this, 'value', {get: () => position, set: value => set(Number(value) || 0)});
    set(Number(this.getAttribute('value') ?? 50));
    new ResizeObserver(labels).observe(frame);
  }
});
