customElements.define('count-timer', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    const digit = '<span class="digit"><span>0</span></span>';
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        .pill {
          position: relative;
          display: flex;
          align-items: center;
          gap: 16px;
          height: 76px;
          padding: 0 10px;
          overflow: hidden;
          border-radius: 38px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          transition: background-color .4s;
        }
        button {
          display: grid;
          place-items: center;
          flex: none;
          width: 56px;
          height: 56px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: #fff1;
          color: white;
          cursor: pointer;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          transition: background-color .2s, transform .18s, opacity .25s;
        }
        @media (hover: hover) { button:hover:not(:disabled) { background: #fff2; } }
        button:active:not(:disabled) { transform: scale(.93); }
        button:focus-visible { outline: 2px solid #999; outline-offset: 2px; }
        button:disabled { opacity: .35; cursor: default; }
        .toggle path {
          fill: currentColor;
          stroke: currentColor;
          stroke-width: 3;
          stroke-linejoin: round;
          transition: d .34s cubic-bezier(.35,0,.18,1);
        }
        .running .left { d: path("M7 5 L11 5 L11 27 L7 27 Z"); }
        .running .right { d: path("M21 5 L25 5 L25 27 L21 27 Z"); }
        .reset svg { fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
        .time {
          display: flex;
          justify-content: center;
          min-width: 108px;
          font: 500 34px/44px "Segoe UI", system-ui, sans-serif;
          font-variant-numeric: tabular-nums;
        }
        .digit { position: relative; display: block; width: .6em; height: 44px; overflow: hidden; text-align: center; }
        .digit span { position: absolute; inset: 0; }
        .colon { width: .32em; text-align: center; }
        .progress {
          position: absolute;
          left: 0;
          bottom: 0;
          width: 100%;
          height: 3px;
          background: white;
          opacity: .5;
          transform-origin: left;
        }
        .done { background: #1f7a4a; }
        .done .time { animation: breathe 1.2s ease-in-out 3; }
        @keyframes breathe { 50% { opacity: .45; } }
        .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; animation: none !important; }
        }
      </style>
      <div class="pill">
        <button class="toggle" type="button">
          <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true">
            <path class="left" d="M8 4 L18 10 L18 22 L8 28 Z"/>
            <path class="right" d="M18 10 L28 16 L28 16 L18 22 Z"/>
          </svg>
        </button>
        <span class="time" role="timer">${digit}${digit}<span class="colon">:</span>${digit}${digit}</span>
        <button class="reset" type="button" aria-label="Reset">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 9a8 8 0 1 1-1 4M5 4v5h5"/>
          </svg>
        </button>
        <span class="progress"></span>
      </div>
      <span class="status" role="status"></span>`;
    const pill = root.querySelector('.pill');
    const toggle = root.querySelector('.toggle');
    const reset = root.querySelector('.reset');
    const clock = root.querySelector('.time');
    const digits = [...root.querySelectorAll('.digit')];
    const progress = root.querySelector('.progress');
    const status = root.querySelector('.status');
    const time = ms => this.getAttribute('motion') !== 'full' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms;
    // Length in seconds, from 1 second to 99:59.
    const total = Math.min(5999, Math.max(1, Math.round(Number(this.getAttribute('seconds')) || 60)));
    let left = total * 1000, end = 0, frame = 0, ticker = 0;

    // Roll one digit: counting down it arrives from above, on reset from below.
    const roll = (slot, value, direction) => {
      const old = slot.lastElementChild;
      if (old.textContent === value) return;
      slot.replaceChildren(old);
      const next = document.createElement('span');
      next.textContent = value;
      slot.append(next);
      const options = {duration: time(320), easing: 'cubic-bezier(.3,.8,.25,1)', fill: 'forwards'};
      next.animate([{transform: 'translateY(' + -100 * direction + '%)'}, {transform: 'none'}], options);
      old.animate([{transform: 'none'}, {transform: 'translateY(' + 100 * direction + '%)'}], options)
        .finished.then(() => old.remove());
    };
    const render = (direction = 1) => {
      const seconds = Math.ceil(left / 1000);
      const text = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join('');
      digits.forEach((slot, i) => roll(slot, text[i], direction));
      clock.setAttribute('aria-label', Math.floor(seconds / 60) + ' minutes ' + seconds % 60 + ' seconds');
    };
    const paint = () => { progress.style.transform = 'scaleX(' + left / (total * 1000) + ')'; };
    const emit = name => this.dispatchEvent(new CustomEvent(name, {bubbles: true}));
    const halt = () => {
      cancelAnimationFrame(frame);
      clearInterval(ticker);
      end = 0;
      toggle.classList.remove('running');
      toggle.setAttribute('aria-label', 'Start');
    };
    // The interval keeps time in a background tab, where animation frames stop.
    const tick = () => {
      left = Math.max(0, end - performance.now());
      render();
      if (left) return;
      halt();
      paint();
      pill.classList.add('done');
      toggle.disabled = true;
      // Keep keyboard focus on a usable control.
      if (root.activeElement === toggle || !root.activeElement && document.activeElement === this) reset.focus();
      status.textContent = 'Time is up';
      emit('complete');
    };
    const draw = () => {
      left = Math.max(0, end - performance.now());
      paint();
      frame = requestAnimationFrame(draw);
    };
    this.start = () => {
      if (end || !left) return;
      end = performance.now() + left;
      reset.disabled = false;
      toggle.classList.add('running');
      toggle.setAttribute('aria-label', 'Pause');
      status.textContent = 'Timer started';
      ticker = setInterval(tick, 100);
      draw();
      emit('start');
    };
    this.pause = () => {
      if (!end) return;
      tick();
      if (!end) return;
      halt();
      paint();
      status.textContent = 'Timer paused';
      emit('pause');
    };
    this.reset = () => {
      halt();
      left = total * 1000;
      // Move focus before the reset button disables itself.
      toggle.disabled = false;
      if (root.activeElement === reset) toggle.focus();
      reset.disabled = true;
      pill.classList.remove('done');
      render(-1);
      paint();
      status.textContent = 'Timer reset';
      emit('reset');
    };
    toggle.onclick = () => (end ? this.pause() : this.start());
    reset.onclick = () => this.reset();
    this.stop = halt;
    toggle.setAttribute('aria-label', 'Start');
    reset.disabled = true;
    render();
    paint();
  }
  disconnectedCallback() { this.stop(); }
});
