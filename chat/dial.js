customElements.define('chat-dial', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: flex; position: relative; align-items: center; width: 40px; height: 100%; font-family: "Segoe UI", system-ui, sans-serif; }
        .rail {
          display: flex;
          flex-direction: column;
          width: 100%;
          max-height: 100%;
          cursor: pointer;
          outline: 0;
          touch-action: none;
          -webkit-tap-highlight-color: transparent;
        }
        /* Ticks sit 10px apart, and close up when a long chat would not fit. */
        .tick { display: flex; flex: 0 1 10px; align-items: center; min-height: 0; height: 10px; padding-left: 13px; }
        .tick::before {
          content: "";
          width: 6px;
          height: 2px;
          border-radius: 1px;
          background: #55585a;
          transition: width .22s cubic-bezier(.3,.85,.25,1), background-color .2s;
        }
        .tick.saved::before { background: #e0a84e; }
        .tick.current::before { width: 12px; background: #b9bcbe; }
        .tick.saved.current::before { background: #e0a84e; }
        .tick.near3::before { width: 10px; }
        .tick.near2::before { width: 14px; }
        .tick.near1::before { width: 20px; }
        .tick.near0::before { width: 26px; background: white; }
        .rail:focus-visible .near0 { background: #ffffff14; border-radius: 4px; }
        /* The padding reaches back to the rail, so the pointer can cross to the card. */
        .holder {
          position: absolute;
          left: 40px;
          top: 0;
          z-index: 10;
          width: min(330px, calc(100vw - 64px));
          padding-left: 8px;
          box-sizing: border-box;
          opacity: 0;
          visibility: hidden;
          translate: -6px 0;
          transition: opacity .16s, translate .22s, visibility 0s .22s, top .18s cubic-bezier(.3,.85,.25,1);
        }
        .holder.open { opacity: 1; visibility: visible; translate: 0; transition: opacity .16s, translate .22s, top .18s cubic-bezier(.3,.85,.25,1); }
        .card {
          position: relative;
          padding: 10px 8px 12px;
          border: 1px solid #ffffff0f;
          border-radius: 14px;
          background: #2c2d2f;
          box-shadow: 0 8px 24px #0006;
          color: #a2a4a6;
          font-size: 13.5px;
          line-height: 21px;
        }
        button { padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
        button:focus-visible { outline: 2px solid #999; outline-offset: 1px; }
        .jump { display: block; width: 100%; border-radius: 8px; text-align: left; }
        .title { display: block; margin-right: 30px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: white; font-weight: 600; }
        .text { display: -webkit-box; overflow: hidden; margin-top: 6px; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
        .save { position: absolute; top: 6px; right: 6px; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 8px; }
        .save:hover { background: #ffffff14; }
        .save svg { fill: transparent; stroke: currentColor; stroke-width: 1.6; stroke-linejoin: round; transition: fill .2s, stroke .2s; }
        .save[aria-pressed=true] svg { fill: #e0a84e; stroke: #e0a84e; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) *, :host(:not([motion="full"])) .tick::before { transition: none !important; }
        }
      </style>
      <div class="rail" tabindex="0" role="slider" aria-orientation="vertical" aria-valuemin="1"
        aria-label="Jump to message. Up and down to choose, Enter to jump, B to bookmark."></div>
      <div class="holder">
        <div class="card">
          <button class="jump" type="button"><span class="title"></span><span class="text"></span></button>
          <button class="save" type="button" aria-label="Bookmark" aria-pressed="false">
            <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true">
              <path d="M2 14V3.5A1.500 1.500 0 0 1 3.500 2h7A1.500 1.500 0 0 1 12 3.5V14l-5-3Z"/>
            </svg>
          </button>
        </div>
      </div>`;
    const rail = root.querySelector('.rail');
    const holder = root.querySelector('.holder');
    const title = root.querySelector('.title');
    const text = root.querySelector('.text');
    const save = root.querySelector('.save');
    let items = [], ticks = [], at = -1, current = -1, timer;

    const emit = (name, index, scrubbing = false) => this.dispatchEvent(new CustomEvent(name, {
      bubbles: true, detail: {index, item: items[index], saved: Boolean(items[index].saved), scrubbing}
    }));
    // Stretch the ticks around one position and show its card beside it.
    const show = index => {
      clearTimeout(timer);
      if (!items.length) return;
      at = Math.max(0, Math.min(items.length - 1, index));
      if (at < 0) return;
      ticks.forEach((tick, i) => {
        const distance = Math.abs(i - at);
        for (let step = 0; step < 4; step++) tick.classList.toggle('near' + step, distance === step);
      });
      title.textContent = items[at].title;
      text.textContent = items[at].text;
      save.setAttribute('aria-pressed', String(Boolean(items[at].saved)));
      rail.setAttribute('aria-valuenow', at + 1);
      rail.setAttribute('aria-valuetext', items[at].title);
      holder.classList.add('open');
      // Line the card up with the tick, without letting it leave the dial.
      const box = this.getBoundingClientRect();
      const tick = ticks[at].getBoundingClientRect();
      const top = tick.top - box.top - 51;
      holder.style.top = Math.max(0, Math.min(box.height - holder.offsetHeight, top)) + 'px';
    };
    const hide = () => {
      clearTimeout(timer);
      at = -1;
      ticks.forEach(tick => tick.classList.remove('near0', 'near1', 'near2', 'near3'));
      holder.classList.remove('open');
    };
    // A short wait lets the pointer travel from the rail to the card.
    const later = () => {
      clearTimeout(timer);
      // Keyboard users keep the card; a mouse click that left focus behind does not.
      timer = setTimeout(() => { if (!root.querySelector(':focus-visible')) hide(); }, 220);
    };
    const under = event => {
      const box = rail.getBoundingClientRect();
      return Math.floor((event.clientY - box.top) / box.height * items.length);
    };
    const jump = (index, scrubbing) => { this.current = index; emit('jump', index, scrubbing); };
    const bookmark = index => {
      items[index].saved = !items[index].saved;
      ticks[index].classList.toggle('saved', items[index].saved);
      if (at === index) save.setAttribute('aria-pressed', String(items[index].saved));
      emit('bookmark', index);
    };

    let dragging = false;
    // While the button is held, the chat follows the pointer from tick to tick.
    const scrub = event => {
      const before = at;
      show(under(event));
      if (at >= 0 && at !== before) jump(at, true);
    };
    const release = () => {
      if (!dragging) return;
      dragging = false;
      if (!rail.matches(':hover')) later();
    };
    rail.onpointermove = event => {
      // The button was let go somewhere that never told the page.
      if (dragging && !(event.buttons & 1)) release();
      if (dragging) scrub(event);
      else show(under(event));
    };
    rail.onpointerdown = event => {
      if (event.button !== 0) return;
      event.preventDefault();
      rail.focus({preventScroll: true, focusVisible: false});
      rail.setPointerCapture(event.pointerId);
      dragging = true;
      show(under(event));
      if (at >= 0) jump(at);
    };
    rail.onpointerup = rail.onlostpointercapture = release;
    // A drag that wanders sideways off the rail keeps going.
    rail.onpointerleave = () => { if (!dragging) later(); };
    holder.onpointerenter = () => clearTimeout(timer);
    holder.onpointerleave = later;
    rail.onfocus = () => { if (rail.matches(':focus-visible')) show(current < 0 ? 0 : current); };
    root.addEventListener('focusout', event => { if (!root.contains(event.relatedTarget)) hide(); });
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape') return hide();
      if (event.target !== rail || !items.length) return;
      const from = at >= 0 ? at : Math.max(0, current);
      const next = {ArrowUp: from - 1, ArrowDown: from + 1, Home: 0, End: items.length - 1}[event.key];
      if (next !== undefined) show(next);
      else if (event.key === 'Enter') jump(from);
      else if (event.key.toLowerCase() === 'b' && !event.ctrlKey && !event.metaKey) { show(from); bookmark(from); }
      else return;
      event.preventDefault();
    });
    root.querySelector('.jump').onclick = () => { if (at >= 0) jump(at); };
    save.onclick = () => { if (at >= 0) bookmark(at); };

    // Each item is {title, text, saved}, one for every exchange in the chat.
    Object.defineProperty(this, 'items', {
      get: () => items,
      set: value => {
        hide();
        items = value.map(item => ({...item}));
        current = -1;
        ticks = items.map(item => {
          const tick = document.createElement('span');
          tick.className = item.saved ? 'tick saved' : 'tick';
          return tick;
        });
        rail.replaceChildren(...ticks);
        rail.setAttribute('aria-valuemax', items.length);
      }
    });
    Object.defineProperty(this, 'current', {
      get: () => current,
      set: index => {
        ticks[current]?.classList.remove('current');
        current = index;
        ticks[current]?.classList.add('current');
      }
    });
  }
});
