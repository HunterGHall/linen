customElements.define('swipe-list', class extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    // Read the light DOM after parsing has finished.
    const items = [...this.querySelectorAll('[data-title]')].map(item => ({...item.dataset}));
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: block; width: 360px; max-width: 100%; font-family: "Segoe UI", system-ui, sans-serif; }
        ul { margin: 0; padding: 0; list-style: none; }
        li { overflow: hidden; padding-bottom: 8px; }
        .lane { position: relative; overflow: hidden; border-radius: 18px; }
        .action {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding-right: 24px;
          background: #999;
          color: white;
          transition: background-color .2s;
        }
        .action svg {
          fill: none;
          stroke: currentColor;
          stroke-width: 2;
          stroke-linecap: round;
          stroke-linejoin: round;
          transform: scale(.8);
          transition: transform .24s cubic-bezier(.2,.8,.2,1);
        }
        .armed .action { background: #1f7a4a; }
        .armed .action svg { transform: scale(1.15); }
        button {
          position: relative;
          display: block;
          width: 100%;
          padding: 15px 20px;
          border: 0;
          border-radius: 18px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333;
          color: white;
          font: 600 15px/1.35 "Segoe UI", system-ui, sans-serif;
          text-align: left;
          cursor: grab;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
          touch-action: pan-y;
        }
        button:active { cursor: grabbing; }
        button:focus-visible { outline: 2px solid #999; outline-offset: -5px; }
        span { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
        .detail { color: #aaa; font-weight: 400; font-size: 13px; }
      </style>
      <ul></ul>`;
    const list = root.querySelector('ul');
    // Motion is skipped only when reduced motion is requested without motion="full".
    const time = ms => this.getAttribute('motion') !== 'full' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms;
    const ease = 'cubic-bezier(.25,.8,.25,1)';

    const build = item => {
      const li = document.createElement('li');
      li.innerHTML = `
        <div class="lane">
          <div class="action" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24">
              <path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4"/>
            </svg>
          </div>
          <button type="button" aria-keyshortcuts="Delete">
            <span></span><span class="detail"></span>
          </button>
        </div>`;
      const lane = li.querySelector('.lane');
      const row = li.querySelector('button');
      row.children[0].textContent = item.title;
      row.children[1].textContent = item.detail || '';
      let start = null, offset = 0, gone = false;

      const move = x => {
        offset = x;
        row.style.transform = x ? 'translateX(' + x + 'px)' : '';
        lane.classList.toggle('armed', -x > row.offsetWidth * .4);
      };
      const glide = async (to, ms) => {
        const from = offset;
        move(to);
        await row.animate(
          [{transform: 'translateX(' + from + 'px)'}, {transform: 'translateX(' + to + 'px)'}],
          {duration: time(ms), easing: ease}
        ).finished;
      };
      const archive = async () => {
        if (gone) return;
        gone = true;
        const next = li.nextElementSibling || li.previousElementSibling;
        const focused = root.activeElement === row;
        await glide(-row.offsetWidth, 240);
        lane.classList.add('armed');
        await li.animate(
          [{height: li.offsetHeight + 'px', paddingBottom: '8px', opacity: 1},
           {height: '0px', paddingBottom: '0px', opacity: 0}],
          {duration: time(280), easing: ease, fill: 'forwards'}
        ).finished;
        li.remove();
        if (focused && next) next.querySelector('button').focus();
        this.dispatchEvent(new CustomEvent('archive', {
          bubbles: true, detail: {title: item.title, remaining: list.children.length}
        }));
      };

      row.onpointerdown = event => {
        if (gone || event.button !== 0) return;
        row.getAnimations().forEach(animation => animation.cancel());
        start = {x: event.clientX - offset, lastX: event.clientX, time: event.timeStamp, speed: 0};
        row.setPointerCapture(event.pointerId);
      };
      row.onpointermove = event => {
        if (!start) return;
        const elapsed = event.timeStamp - start.time;
        if (elapsed > 0) start.speed = (event.clientX - start.lastX) / elapsed;
        start.lastX = event.clientX;
        start.time = event.timeStamp;
        // Swiping right has nothing to reveal, so the row stays put.
        move(Math.min(0, event.clientX - start.x));
      };
      row.onpointerup = event => {
        if (!start) return;
        // A quick leftward flick counts, unless the pointer paused before lifting.
        const flicked = start.speed < -.6 && event.timeStamp - start.time < 80 && offset < -40;
        start = null;
        if (flicked || -offset > row.offsetWidth * .4) archive();
        else if (offset) glide(0, 320);
      };
      row.onpointercancel = row.onlostpointercapture = () => {
        if (!start) return;
        start = null;
        glide(0, 320);
      };
      row.onkeydown = event => {
        if (event.key !== 'Delete' && event.key !== 'Backspace') return;
        event.preventDefault();
        archive();
      };
      return li;
    };

    this.restore = () => list.replaceChildren(...items.map(build));
    this.restore();
  }
});
