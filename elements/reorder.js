customElements.define('reorder-list', class extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const items = [...this.querySelectorAll('[data-title]')].map(item => item.dataset.title);
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: block; width: 360px; max-width: 100%; }
        ol { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
        li { position: relative; }
        .moving li { transition: transform .26s cubic-bezier(.25,.8,.25,1); }
        .moving li.held { z-index: 1; transition: none; }
        button {
          display: grid;
          grid-template-columns: 20px minmax(0, 1fr) 20px;
          align-items: center;
          gap: 14px;
          width: 100%;
          height: 60px;
          padding: 0 18px;
          border: 0;
          border-radius: 18px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          font: 600 15px/1.35 "Segoe UI", system-ui, sans-serif;
          font-variant-numeric: tabular-nums;
          text-align: left;
          cursor: grab;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
          transition: background-color .2s, box-shadow .2s, transform .2s;
        }
        button:focus-visible { outline: 2px solid #999; outline-offset: -5px; }
        /* A mouse drag keeps focus for Escape and the arrows, without drawing the ring. */
        button.pointer:focus-visible { outline: none; }
        .held button {
          background: #2b2b2b;
          box-shadow: inset 0 1px 0 #444, 0 12px 28px #0004;
          transform: scale(1.02);
          cursor: grabbing;
        }
        .rank { color: #888; font-weight: 500; }
        .title { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
        /* Only the grip blocks touch scrolling, so the page can still be swiped over a row. */
        .grip { display: grid; place-items: center; align-self: stretch; color: #777; touch-action: none; }
        .grip svg { fill: currentColor; }
        .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <ol></ol>
      <span class="status" role="status"></span>`;
    const list = root.querySelector('ol');
    const status = root.querySelector('.status');
    const time = ms => this.getAttribute('motion') !== 'full' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms;
    const ease = 'cubic-bezier(.25,.8,.25,1)';
    let drag = null, settling = false;

    const number = () => [...list.children].forEach((li, i) => {
      li.querySelector('.rank').textContent = i + 1;
    });
    const announce = li => {
      const rows = [...list.children];
      status.textContent = li.dataset.title + ' moved to position ' + (rows.indexOf(li) + 1) + ' of ' + rows.length;
      number();
      this.dispatchEvent(new CustomEvent('reorder', {
        bubbles: true, detail: {order: rows.map(row => row.dataset.title)}
      }));
    };
    const insert = (li, index) => {
      li.remove();
      list.insertBefore(li, list.children[index] || null);
    };

    // Slide the neighbors out of the way of the slot under the held row.
    const track = dy => {
      const {rows, from, step, li} = drag;
      const min = -from * step, max = (rows.length - 1 - from) * step;
      drag.dy = Math.max(min - 12, Math.min(max + 12, dy));
      drag.to = Math.max(0, Math.min(rows.length - 1, Math.round(from + drag.dy / step)));
      li.style.transform = 'translateY(' + drag.dy + 'px)';
      rows.forEach((row, i) => {
        if (row === li) return;
        const shift = i > from && i <= drag.to ? -step : i < from && i >= drag.to ? step : 0;
        row.style.transform = shift ? 'translateY(' + shift + 'px)' : '';
      });
      // Renumber live, to match the order a release would give.
      const preview = rows.filter(row => row !== li);
      preview.splice(drag.to, 0, li);
      preview.forEach((row, i) => { row.querySelector('.rank').textContent = i + 1; });
    };
    const drop = async cancelled => {
      if (!drag) return;
      const {li, rows, from, step, dy} = drag;
      const to = cancelled ? from : drag.to;
      if (cancelled) { drag.to = from; track(0); }
      drag = null;
      settling = true;
      const end = 'translateY(' + (to - from) * step + 'px)';
      li.style.transform = end;
      await li.animate(
        [{transform: 'translateY(' + dy + 'px)'}, {transform: end}],
        {duration: time(240), easing: ease}
      ).finished;
      // Commit the new order with transitions off, so nothing visibly moves.
      list.classList.remove('moving');
      li.classList.remove('held');
      rows.forEach(row => { row.style.transform = ''; });
      const focused = root.activeElement === li.firstElementChild;
      if (to !== from) {
        insert(li, to);
        if (focused) li.firstElementChild.focus();
        announce(li);
      }
      settling = false;
    };

    list.append(...items.map(title => {
      const li = document.createElement('li');
      li.dataset.title = title;
      li.innerHTML = `
        <button type="button" aria-keyshortcuts="ArrowUp ArrowDown">
          <span class="rank"></span>
          <span class="title"></span>
          <span class="grip" aria-hidden="true">
            <svg width="12" height="18" viewBox="0 0 12 18">
              <path d="M1 2h3v3H1zM8 2h3v3H8zM1 7.5h3v3H1zM8 7.5h3v3H8zM1 13h3v3H1zM8 13h3v3H8z"/>
            </svg>
          </span>
        </button>`;
      li.querySelector('.title').textContent = title;
      const button = li.firstElementChild;
      button.onpointerdown = event => {
        if (drag || settling || event.button !== 0) return;
        // A finger drags only by the grip; a mouse or pen can drag anywhere on the row.
        if (event.pointerType === 'touch' && !event.target.closest('.grip')) return;
        const rows = [...list.children];
        const from = rows.indexOf(li);
        const step = li.offsetHeight + 8;
        drag = {li, rows, from, to: from, step, dy: 0, y: event.clientY, id: event.pointerId};
        button.setPointerCapture(event.pointerId);
        button.classList.add('pointer');
        button.focus({preventScroll: true});
        list.classList.add('moving');
        li.classList.add('held');
      };
      button.onpointermove = event => {
        if (drag && drag.li === li && event.pointerId === drag.id) track(event.clientY - drag.y);
      };
      button.onpointerup = () => { if (drag && drag.li === li) drop(false); };
      button.onpointercancel = button.onlostpointercapture = () => { if (drag && drag.li === li) drop(true); };
      button.onkeydown = event => {
        if (event.key !== 'Escape') button.classList.remove('pointer');
        if (event.key === 'Escape') return void drop(true);
        const move = {ArrowUp: -1, ArrowDown: 1}[event.key];
        if (!move) return;
        event.preventDefault();
        const rows = [...list.children];
        const from = rows.indexOf(li);
        const to = from + move;
        if (drag || settling || to < 0 || to >= rows.length) return;
        const before = rows.map(row => row.getBoundingClientRect().top);
        insert(li, to);
        button.focus();
        // Animate each displaced row from where it was to where it is now.
        rows.forEach((row, i) => {
          const delta = before[i] - row.getBoundingClientRect().top;
          if (delta) row.animate(
            [{transform: 'translateY(' + delta + 'px)'}, {transform: 'none'}],
            {duration: time(260), easing: ease}
          );
        });
        announce(li);
      };
      return li;
    }));
    number();
  }
});
