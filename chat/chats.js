customElements.define('chat-list', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: block; position: relative; width: 56px; height: 100%; font: 14px/20px "Segoe UI", system-ui, sans-serif; }
        nav {
          position: absolute;
          inset: 0 auto 0 0;
          z-index: 20;
          display: flex;
          flex-direction: column;
          width: 56px;
          overflow: hidden;
          border-right: 1px solid #ffffff0f;
          background: #131414;
          color: #b9bcbe;
          transition: width .34s cubic-bezier(.3,.85,.25,1);
        }
        :host([open]) { width: 248px; }
        :host([open]) nav { width: 248px; }
        :host { transition: width .34s cubic-bezier(.3,.85,.25,1); }
        button {
          display: flex;
          align-items: center;
          flex: none;
          box-sizing: border-box;
          height: 36px;
          padding: 0;
          border: 0;
          border-radius: 11px;
          background: none;
          color: inherit;
          font: inherit;
          text-align: left;
          cursor: pointer;
          transition: background-color .18s, color .18s;
        }
        button:hover { background: #ffffff0d; color: white; }
        button:focus-visible { outline: 2px solid #999; outline-offset: -2px; }
        .burger, .new { margin: 0 10px; }
        .burger { width: 36px; justify-content: center; margin-top: 12px; }
        .new { gap: 8px; width: 36px; margin-top: 6px; padding-left: 9px; overflow: hidden; white-space: nowrap; transition: width .34s cubic-bezier(.3,.85,.25,1), background-color .18s; }
        :host([open]) .new { width: 228px; }
        .new svg { flex: none; }
        .new span, .list { opacity: 0; transition: opacity .16s; }
        :host([open]) .new span, :host([open]) .list { opacity: 1; transition: opacity .22s .12s; }
        svg { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        /* The three lines fold into a cross, as in Linen's hamburger menu. */
        .burger path { transform-box: fill-box; transform-origin: center; transition: rotate .29s, translate .29s .09s, scale .22s .12s; }
        :host([open]) .burger path:first-child { translate: 0 5px; rotate: 45deg; }
        :host([open]) .burger path:nth-child(2) { scale: 0 1; }
        :host([open]) .burger path:last-child { translate: 0 -5px; rotate: -45deg; }
        .list { flex: 1; width: 248px; box-sizing: border-box; margin-top: 8px; padding: 0 10px 12px; overflow-y: auto; scrollbar-width: thin; visibility: hidden; }
        :host([open]) .list { visibility: visible; }
        h3 { margin: 14px 10px 4px; color: #75787b; font-size: 12px; font-weight: 600; }
        .chat { width: 100%; padding: 0 10px; }
        .chat span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
        .chat[aria-current=true] { background: #2c2d2f; color: white; }
        /* Three dots appear on the row under the pointer or with keyboard focus. */
        .row { position: relative; }
        .dots { position: absolute; top: 4px; right: 4px; justify-content: center; width: 28px; height: 28px; border-radius: 8px; opacity: 0; }
        .dots svg { fill: currentColor; stroke: none; }
        .row:hover .chat { background: #ffffff0d; color: white; }
        .row:hover .chat[aria-current=true] { background: #2c2d2f; }
        .row:is(:hover, :focus-within, .menu-open) .chat { padding-right: 36px; }
        .row:is(:hover, :focus-within, .menu-open) .dots { opacity: 1; }
        .dots:hover { background: #ffffff1a; }
        @media (hover: none) {
          .row .chat { padding-right: 36px; }
          .row .dots { opacity: 1; }
        }
        .row input { position: absolute; inset: 0; box-sizing: border-box; width: 100%; padding: 0 9px; border: 1px solid #ffffff40; border-radius: 11px; outline: 0; background: #2c2d2f; color: white; font: inherit; }
        .menu {
          position: fixed;
          inset: auto;
          width: 164px;
          margin: 0;
          padding: 5px;
          border: 1px solid #ffffff14;
          border-radius: 14px;
          background: #2c2d2f;
          box-shadow: 0 8px 24px #0008;
          color: #e4e5e6;
        }
        .menu:popover-open { animation: pop .16s cubic-bezier(.3,.85,.25,1); }
        @keyframes pop { from { opacity: 0; translate: 0 -4px; } }
        .menu .rename { gap: 10px; width: 100%; height: 34px; padding: 0 10px; border-radius: 10px; }
        /* Settings sits under the list; its gear turns as it opens the page. */
        .gear { gap: 8px; flex: none; width: 36px; margin: 6px 10px 12px; padding-left: 8px; overflow: hidden; white-space: nowrap; transition: width .34s cubic-bezier(.3,.85,.25,1), background-color .18s; }
        :host([open]) .gear { width: 228px; }
        .gear span { opacity: 0; transition: opacity .16s; }
        :host([open]) .gear span { opacity: 1; transition: opacity .22s .12s; }
        .gear svg { flex: none; stroke-width: 3; transition: rotate .42s cubic-bezier(.22,.8,.24,1); }
        .gear:hover svg { rotate: 22.5deg; }
        .gear:active svg { rotate: 90deg; }
        @media (max-width: 700px) {
          :host([open]) { width: 56px; }
          :host([open]) nav { box-shadow: 8px 0 24px #0008; }
        }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])), :host(:not([motion="full"])) * { transition: none !important; animation: none !important; }
        }
      </style>
      <nav aria-label="Chats">
        <button class="burger" type="button" aria-label="Chat list" aria-expanded="false">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 5h14"/><path d="M3 10h14"/><path d="M3 15h14"/>
          </svg>
        </button>
        <button class="new" type="button" aria-label="New chat">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3v12M3 9h12"/></svg>
          <span>New chat</span>
        </button>
        <div class="list"></div>
        <button class="gear" type="button" aria-label="Settings">
          <svg width="20" height="20" viewBox="-20 -20 40 40" aria-hidden="true">
            <path class="rim"/><circle r="5"/>
          </svg>
          <span>Settings</span>
        </button>
        <div class="menu options" popover>
          <button class="rename" type="button">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 13 .8-3L11 2.8l2.2 2.2L6 12.200Z"/></svg>
            Rename
          </button>
          <hold-delete small motion="full"></hold-delete>
        </div>
      </nav>`;
    const toggle = root.querySelector('.burger');
    const list = root.querySelector('.list');
    const menu = root.querySelector('.options');
    const gear = root.querySelector('.gear');
    const remove = menu.querySelector('hold-delete');

    // Eight evenly spaced teeth, as on Linen's settings button.
    const points = [];
    for (let i = 0; i < 8; i++) {
      for (const [offset, radius] of [[-14, 12], [-9, 16], [9, 16], [14, 12]]) {
        const angle = (i * 45 + offset) * Math.PI / 180;
        points.push([radius * Math.cos(angle), radius * Math.sin(angle)].join(' '));
      }
    }
    gear.querySelector('.rim').setAttribute('d', 'M' + points.join('L') + 'Z');
    gear.onclick = () => this.dispatchEvent(new CustomEvent('settings', {bubbles: true}));
    let chats = [], active, chosen;

    const emit = (name, detail) => this.dispatchEvent(new CustomEvent(name, {bubbles: true, detail}));
    const openMenu = (chat, row, dots) => {
      chosen = {chat, row};
      menu.showPopover();
      const box = dots.getBoundingClientRect();
      const below = box.bottom + 4;
      menu.style.left = box.left + 'px';
      menu.style.top = (below + menu.offsetHeight > innerHeight ? box.top - menu.offsetHeight - 4 : below) + 'px';
      row.classList.add('menu-open');
      menu.querySelector('.rename').focus({focusVisible: false});
    };
    menu.addEventListener('toggle', event => {
      if (event.newState !== 'closed') return;
      remove.reset?.();
      list.querySelectorAll('.menu-open').forEach(row => row.classList.remove('menu-open'));
    });
    list.onscroll = () => menu.hidePopover();
    // Type over the title; Enter or clicking away keeps it, Escape does not.
    menu.querySelector('.rename').onclick = () => {
      const {chat, row} = chosen;
      menu.hidePopover();
      const field = document.createElement('input');
      field.value = chat.title;
      field.setAttribute('aria-label', 'Chat name');
      let finished = false;
      const finish = keep => {
        if (finished) return;
        finished = true;
        const title = field.value.trim();
        field.remove();
        if (keep && title && title !== chat.title) emit('rename', {id: chat.id, title});
      };
      field.onkeydown = event => {
        if (event.key !== 'Enter' && event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        finish(event.key === 'Enter');
      };
      field.onblur = () => finish(true);
      row.append(field);
      field.focus();
      field.select();
    };
    // Linen's Hold to Delete: a short pause shows its checkmark before the row goes.
    remove.addEventListener('confirm', () => {
      const id = chosen.chat.id;
      setTimeout(() => {
        menu.hidePopover();
        emit('delete', {id});
      }, 650);
    });
    const expand = open => {
      this.toggleAttribute('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    const mark = () => list.querySelectorAll('.chat').forEach(row =>
      row.setAttribute('aria-current', String(row.dataset.id === String(active))));
    // On a narrow screen the list covers the chat, so picking something closes it.
    const tuck = () => { if (matchMedia('(max-width: 700px)').matches) expand(false); };

    toggle.onclick = () => expand(!this.hasAttribute('open'));
    root.querySelector('.new').onclick = () => {
      tuck();
      this.dispatchEvent(new CustomEvent('new', {bubbles: true}));
    };
    root.querySelector('nav').onkeydown = event => {
      // With the menu open, Escape belongs to the menu.
      if (event.key === 'Escape' && !menu.matches(':popover-open') && this.hasAttribute('open')) { expand(false); toggle.focus(); }
    };
    // Each chat is {id, title, group}; neighbours with the same group share a heading.
    Object.defineProperty(this, 'chats', {
      get: () => chats,
      set: value => {
        chats = value;
        let group;
        list.replaceChildren(...chats.flatMap(chat => {
          const row = document.createElement('button');
          row.type = 'button';
          row.className = 'chat';
          row.dataset.id = chat.id;
          row.title = chat.title;
          row.append(document.createElement('span'));
          row.firstChild.textContent = chat.title;
          row.onclick = () => {
            this.active = chat.id;
            tuck();
            this.dispatchEvent(new CustomEvent('select', {bubbles: true, detail: {id: chat.id}}));
          };
          const wrap = document.createElement('div');
          wrap.className = 'row';
          const dots = document.createElement('button');
          dots.type = 'button';
          dots.className = 'dots';
          dots.setAttribute('aria-label', 'Options for ' + chat.title);
          dots.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="3" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="13" cy="8" r="1.4"/></svg>';
          dots.onclick = () => openMenu(chat, wrap, dots);
          wrap.append(row, dots);
          if (chat.group === group) return [wrap];
          group = chat.group;
          const heading = document.createElement('h3');
          heading.textContent = group;
          return [heading, wrap];
        }));
        mark();
      }
    });
    Object.defineProperty(this, 'active', {
      get: () => active,
      set: id => { active = id; mark(); }
    });
  }
  connectedCallback() {
    if (!matchMedia('(max-width: 700px)').matches) {
      this.setAttribute('open', '');
      this.shadowRoot.querySelector('.burger').setAttribute('aria-expanded', 'true');
    }
  }
});
