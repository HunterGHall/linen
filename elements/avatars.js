customElements.define('avatar-stack', class extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return void document.addEventListener('pointerdown', this.outside);
    const people = [...this.querySelectorAll('[data-name]')].map(item => ({...item.dataset}));
    const max = Math.max(1, Number(this.getAttribute('max')) || 5);
    const shown = people.slice(0, max), rest = people.slice(max);
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        /* The host keeps the closed height, so the pill can grow downward without shifting. */
        :host { display: flex; justify-content: center; align-items: flex-start; height: 52px; }
        .pill {
          position: relative;
          box-sizing: border-box;
          flex: none;
          padding: 6px;
          border-radius: 26px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          font: 500 13px/24px "Segoe UI", system-ui, sans-serif;
        }
        ul { display: flex; margin: 0; padding: 0; list-style: none; }
        li + li { margin-left: -8px; transition: margin .36s cubic-bezier(.3,.85,.25,1); }
        .open li + li { margin-left: 4px; }
        button {
          position: relative;
          display: grid;
          place-items: center;
          box-sizing: border-box;
          width: 40px;
          height: 40px;
          padding: 0;
          overflow: hidden;
          border: 2px solid #161616;
          border-radius: 50%;
          color: white;
          font: 600 13px/1 "Segoe UI", system-ui, sans-serif;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: border-color .2s, filter .2s;
        }
        button:focus-visible { outline: 2px solid #999; outline-offset: 1px; }
        img { width: 100%; height: 100%; object-fit: cover; }
        .picking button { filter: brightness(.55); }
        .picking button.active { filter: none; border-color: white; }
        /* The name takes no width of its own, so it never widens the pill. */
        .names {
          display: grid;
          grid-template-rows: 0fr;
          width: 0;
          min-width: 100%;
          transition: grid-template-rows .3s cubic-bezier(.3,.85,.25,1);
        }
        .picking + .names { grid-template-rows: 1fr; }
        .names div { min-height: 0; overflow: hidden; }
        .name { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-align: center; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <div class="pill">
        <ul></ul>
        <div class="names" aria-hidden="true"><div><span class="name"></span></div></div>
      </div>`;
    const list = root.querySelector('ul');
    const caption = root.querySelector('.name');
    const buttons = [];
    const pick = button => {
      list.classList.toggle('picking', Boolean(button));
      buttons.forEach(other => other.classList.toggle('active', other === button));
      // The old name stays while the row closes.
      if (button) caption.textContent = button.dataset.label;
    };
    const open = state => {
      list.classList.toggle('open', state);
      if (!state) pick(null);
    };
    const add = (label, content, color, person) => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.label = label;
      button.setAttribute('aria-label', label);
      button.style.background = color;
      button.append(content);
      button.onpointerenter = event => { if (event.pointerType !== 'touch') pick(button); };
      button.onfocus = () => { open(true); pick(button); };
      button.onclick = () => {
        open(true);
        pick(button);
        if (person) this.dispatchEvent(new CustomEvent('select', {bubbles: true, detail: {name: person.name}}));
      };
      buttons.push(button);
      li.append(button);
      list.append(li);
    };
    const colors = ['#8a6aa8', '#356fae', '#2f6b5a', '#a8602f', '#a12d5c'];
    shown.forEach((person, i) => {
      let content = person.name.split(/\s+/).map(word => word[0]).slice(0, 2).join('').toUpperCase();
      if (person.src) {
        content = document.createElement('img');
        content.src = person.src;
        content.alt = '';
      }
      add(person.name, content, colors[i % colors.length], person);
    });
    if (rest.length) add(rest.map(person => person.name).join(', '), '+' + rest.length, '#444');

    const pill = root.querySelector('.pill');
    pill.onpointerenter = event => { if (event.pointerType !== 'touch') open(true); };
    pill.onpointerleave = event => {
      if (event.pointerType !== 'touch' && !root.activeElement?.matches(':focus-visible')) open(false);
    };
    root.addEventListener('focusout', event => { if (!pill.contains(event.relatedTarget)) open(false); });
    pill.onkeydown = event => { if (event.key === 'Escape') open(false); };
    this.outside = event => { if (!event.composedPath().includes(this)) open(false); };
    document.addEventListener('pointerdown', this.outside);
  }
  disconnectedCallback() { document.removeEventListener('pointerdown', this.outside); }
});
