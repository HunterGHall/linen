customElements.define('pull-refresh', class extends HTMLElement {
  disconnectedCallback() { removeEventListener('blur', this.cancel); }
  connectedCallback() { addEventListener('blur', this.cancel); }
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: block; width: 340px; max-width: 100%; height: 400px; }
        .frame {
          position: relative;
          box-sizing: border-box;
          height: 100%;
          padding: 8px;
          border-radius: 28px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
        }
        .port { position: relative; height: 100%; overflow: hidden; border-radius: 20px; }
        .indicator {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          display: grid;
          place-items: center;
          height: 56px;
          opacity: 0;
        }
        .indicator svg { grid-area: 1 / 1; fill: none; stroke: #888; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; transition: stroke .2s, opacity .2s; }
        .ring circle { stroke-dasharray: 1; stroke-dashoffset: 1; }
        .armed .ring, .busy .ring { stroke: white; }
        .busy .ring { animation: spin .8s linear infinite; }
        .check { opacity: 0; }
        .done .ring { opacity: 0; }
        .done .check { opacity: 1; stroke: #4cc38a; }
        @keyframes spin { to { rotate: 360deg; } }
        .scroller {
          position: relative;
          height: 100%;
          overflow-y: auto;
          overscroll-behavior: contain;
          border-radius: 20px;
          background: #161616;
          scrollbar-width: none;
          user-select: none;
          -webkit-user-select: none;
          touch-action: pan-y;
          cursor: grab;
        }
        .scroller:focus-visible { outline: 2px solid #999; outline-offset: -2px; }
        .dragging .scroller { cursor: grabbing; }
        .gliding .scroller, .gliding .indicator { transition: transform .34s cubic-bezier(.25,.8,.25,1), opacity .34s; }
        .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { animation: none !important; transition: none !important; }
        }
      </style>
      <div class="frame">
        <div class="port">
          <div class="indicator" aria-hidden="true">
            <svg class="ring" width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="10" pathLength="1" transform="rotate(-90 13 13)"/></svg>
            <svg class="check" width="26" height="26" viewBox="0 0 26 26"><path d="M6 13.5l5 5L20 8"/></svg>
          </div>
          <div class="scroller" tabindex="0" role="region" aria-label="Messages. Press R to refresh."><slot></slot></div>
        </div>
      </div>
      <span class="status" role="status"></span>`;
    const frame = root.querySelector('.frame');
    const scroller = root.querySelector('.scroller');
    const indicator = root.querySelector('.indicator');
    const circle = root.querySelector('circle');
    const status = root.querySelector('.status');
    const catchAt = 64, rest = 56;
    let start = null, pulled = 0, busy = false;

    const place = (distance, fill = Math.min(1, distance / catchAt)) => {
      pulled = distance;
      scroller.style.transform = distance ? 'translateY(' + distance + 'px)' : '';
      indicator.style.opacity = Math.min(1, distance / 32);
      indicator.style.transform = 'translateY(' + Math.min(0, (distance - rest) / 2) + 'px)';
      circle.style.strokeDashoffset = 1 - fill;
    };
    // The further the pull, the harder it gets.
    const drag = dy => {
      place(dy <= 0 ? 0 : 120 * (1 - Math.exp(-dy / 140)));
      frame.classList.toggle('armed', pulled >= catchAt);
    };
    const glide = distance => {
      frame.classList.add('gliding');
      place(distance, distance ? .72 : 0);
    };
    const reset = () => {
      busy = false;
      frame.classList.remove('busy', 'done', 'armed');
      glide(0);
    };
    this.refresh = () => {
      if (busy) return;
      busy = true;
      frame.classList.remove('armed');
      frame.classList.add('busy');
      glide(rest);
      status.textContent = 'Refreshing';
      let settled = false;
      // The page calls complete() when its data has arrived.
      const complete = () => {
        if (settled) return;
        settled = true;
        frame.classList.remove('busy');
        frame.classList.add('done');
        circle.style.strokeDashoffset = 0;
        status.textContent = 'Updated';
        setTimeout(reset, 600);
      };
      this.dispatchEvent(new CustomEvent('refresh', {bubbles: true, detail: {complete}}));
    };
    const begin = y => {
      if (busy || scroller.scrollTop > 0) return;
      start = y;
      frame.classList.remove('gliding');
    };
    const end = cancelled => {
      if (start === null) return;
      start = null;
      frame.classList.remove('dragging');
      if (!cancelled && pulled >= catchAt) this.refresh();
      else reset();
    };

    // A finger uses touch events, so ordinary scrolling keeps working.
    scroller.addEventListener('touchstart', event => begin(event.touches[0].clientY), {passive: true});
    scroller.addEventListener('touchmove', event => {
      if (start === null) return;
      const dy = event.touches[0].clientY - start;
      // Scrolling upward belongs to the list, not the pull.
      if (dy <= 0 || scroller.scrollTop > 0) return drag(0);
      event.preventDefault();
      drag(dy);
    }, {passive: false});
    scroller.addEventListener('touchend', () => end(false));
    scroller.addEventListener('touchcancel', () => end(true));
    scroller.onpointerdown = event => {
      if (event.pointerType === 'touch' || event.button !== 0) return;
      begin(event.clientY);
      if (start === null) return;
      // Stops the browser starting a text or file drag, which would cancel this one.
      event.preventDefault();
      scroller.focus({preventScroll: true, focusVisible: false});
      scroller.setPointerCapture(event.pointerId);
      frame.classList.add('dragging');
    };
    scroller.onpointermove = event => {
      if (event.pointerType === 'touch' || start === null) return;
      // The button was let go somewhere that never told the page, so finish now.
      if (!(event.buttons & 1)) return end(false);
      drag(event.clientY - start);
    };
    scroller.ondragstart = event => event.preventDefault();
    // Switching to another window mid-drag also ends it.
    this.cancel = () => end(true);
    scroller.onpointerup = event => { if (event.pointerType !== 'touch') end(false); };
    scroller.onlostpointercapture = event => { if (event.pointerType !== 'touch') end(true); };
    scroller.onkeydown = event => {
      if (event.key.toLowerCase() !== 'r' || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      this.refresh();
    };
  }
});
