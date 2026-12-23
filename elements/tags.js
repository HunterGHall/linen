customElements.define('tag-input', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: block; width: 360px; max-width: 100%; }
        .box {
          display: flex;
          flex-wrap: wrap;
          align-content: flex-start;
          gap: 6px;
          box-sizing: border-box;
          min-height: 48px;
          padding: 6px;
          overflow: hidden;
          border-radius: 24px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          font: 500 14px/20px "Segoe UI", system-ui, sans-serif;
          cursor: text;
        }
        .box:has(input:focus-visible) { outline: 2px solid #555; outline-offset: 3px; }
        .tag {
          display: flex;
          align-items: center;
          gap: 4px;
          box-sizing: border-box;
          max-width: 100%;
          height: 36px;
          padding: 0 6px 0 14px;
          overflow: hidden;
          border-radius: 18px;
          background: white;
          color: #161616;
          white-space: nowrap;
        }
        .text { overflow: hidden; text-overflow: ellipsis; }
        button {
          display: grid;
          place-items: center;
          flex: none;
          width: 24px;
          height: 24px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: none;
          color: #666;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: background-color .2s, color .2s;
        }
        @media (hover: hover) { button:hover { background: #e8e8e8; color: #161616; } }
        button:focus-visible { outline: 2px solid #555; outline-offset: -2px; }
        input {
          flex: 1 1 48px;
          width: 48px;
          min-width: 0;
          height: 36px;
          padding: 0 8px;
          border: 0;
          outline: 0;
          background: none;
          color: white;
          font: inherit;
        }
        input::placeholder { color: #888; }
        .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      </style>
      <div class="box">
        <input type="text" aria-label="Add a tag" placeholder="Add a tag" enterkeyhint="done" autocomplete="off">
      </div>
      <span class="status" role="status"></span>`;
    const box = root.querySelector('.box');
    const input = root.querySelector('input');
    const status = root.querySelector('.status');
    const ease = 'cubic-bezier(.25,.8,.25,1)';
    const time = ms => this.getAttribute('motion') !== 'full' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms;
    const chips = () => [...box.querySelectorAll('.tag:not(.leaving)')];
    const values = () => chips().map(chip => chip.dataset.value);
    const announce = text => {
      status.textContent = text;
      input.placeholder = chips().length ? '' : 'Add a tag';
      this.dispatchEvent(new CustomEvent('change', {bubbles: true, detail: {tags: values()}}));
    };
    // Ease the box to its new height when a row of tags appears or goes.
    const settle = change => {
      const before = box.offsetHeight;
      change();
      const after = box.offsetHeight;
      if (before !== after) box.animate(
        [{height: before + 'px'}, {height: after + 'px'}],
        {duration: time(260), easing: ease}
      );
    };

    const remove = async chip => {
      if (chip.classList.contains('leaving')) return;
      chip.classList.add('leaving');
      chip.inert = true;
      announce(chip.dataset.value + ' removed');
      // The negative margin takes the 6px gap with it, so neighbors slide in without a jump.
      await chip.animate([
        {width: chip.offsetWidth + 'px', opacity: 1},
        {width: '0px', paddingLeft: '0px', paddingRight: '0px', marginRight: '-6px', opacity: 0}
      ], {duration: time(240), easing: ease, fill: 'forwards'}).finished;
      settle(() => chip.remove());
    };

    const add = raw => {
      const value = raw.trim().replace(/\s+/g, ' ');
      if (!value) return;
      const existing = chips().find(chip => chip.dataset.value.toLowerCase() === value.toLowerCase());
      if (existing) {
        // Point at the tag that is already there instead of adding it twice.
        existing.animate(
          [{background: 'white'}, {background: '#888'}, {background: 'white'}],
          {duration: time(500)}
        );
        status.textContent = value + ' is already added';
        return;
      }
      const chip = document.createElement('span');
      chip.className = 'tag';
      chip.dataset.value = value;
      chip.innerHTML = `
        <span class="text"></span>
        <button type="button">
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </button>`;
      chip.querySelector('.text').textContent = value;
      const button = chip.querySelector('button');
      button.setAttribute('aria-label', 'Remove ' + value);
      button.onclick = () => { input.focus(); remove(chip); };
      settle(() => box.insertBefore(chip, input));
      chip.animate(
        [{opacity: 0, transform: 'scale(.7)', filter: 'blur(4px)'}, {opacity: 1, transform: 'none', filter: 'none'}],
        {duration: time(260), easing: ease}
      );
      announce(value + ' added');
    };

    // Everything before a comma or line break becomes a tag; the rest stays in the field.
    const split = text => {
      const parts = text.split(/[,\n\t]/);
      input.value = parts.pop().trimStart();
      parts.forEach(add);
    };
    // The field takes little room while empty and asks for more as text is typed.
    const fit = () => {
      input.style.flexBasis = input.value ? 'min(100%, ' + (input.value.length + 3) + 'ch)' : '';
    };
    input.oninput = () => {
      if (input.value.includes(',')) split(input.value);
      fit();
    };
    input.onpaste = event => {
      const text = event.clipboardData.getData('text');
      if (!/[,\n\t]/.test(text)) return;
      event.preventDefault();
      const head = input.value.slice(0, input.selectionStart);
      const tail = input.value.slice(input.selectionEnd);
      split(head + text + tail + ',');
      fit();
    };
    input.onkeydown = event => {
      if (event.isComposing) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        add(input.value);
        input.value = '';
        fit();
      } else if (event.key === 'Backspace' && !input.value && !event.repeat) {
        const last = chips().pop();
        if (last) remove(last);
      }
    };
    box.onpointerdown = event => {
      if (event.target !== box) return;
      event.preventDefault();
      input.focus();
    };

    Object.defineProperty(this, 'value', {get: values});
    (this.getAttribute('tags') || '').split(',').forEach(add);
  }
});
