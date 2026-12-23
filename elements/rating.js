customElements.define('star-rating', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    const star = 'M14 3L17.2 10L24.9 10.9L19.2 16.1L20.7 23.7L14 19.9L7.3 23.7L8.8 16.1L3.1 10.9L10.8 10Z';
    const stars = [1, 2, 3, 4, 5].map(n => `
      <label>
        <input type="radio" name="rating" value="${n}" aria-label="${n} ${n === 1 ? 'star' : 'stars'}">
        <svg width="34" height="34" viewBox="0 0 28 28" aria-hidden="true">
          <path class="outline" d="${star}"/>
          <path class="fill" d="${star}"/>
        </svg>
      </label>`).join('');
    root.innerHTML = `
      <style>
        :host { display: inline-block; max-width: 100%; }
        fieldset {
          display: flex;
          min-width: 0;
          margin: 0;
          padding: 8px 14px;
          border: 0;
          border-radius: 36px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
        }
        label {
          position: relative;
          display: grid;
          place-items: center;
          width: 48px;
          min-width: 0;
          height: 52px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
        svg { max-width: 100%; color: white; pointer-events: none; }
        path { stroke-width: 2; stroke-linejoin: round; }
        .outline { fill: none; stroke: #666; transition: stroke .25s; transition-delay: var(--delay); }
        .fill {
          fill: currentColor;
          stroke: currentColor;
          clip-path: inset(0 100% 0 0);
          transition: clip-path .22s ease-out;
          transition-delay: var(--delay);
        }
        .on .outline { stroke: white; }
        .on .fill { clip-path: inset(0 0 0 0); }
        input:focus-visible + svg { outline: 2px solid #999; outline-offset: 2px; border-radius: 8px; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <fieldset aria-label="Rating">${stars}</fieldset>`;
    const labels = [...root.querySelectorAll('label')];
    const inputs = [...root.querySelectorAll('input')];
    let chosen = 0, shown = 0;
    const show = count => {
      labels.forEach((label, i) => {
        // Stars change one after another, outward from where the fill currently ends.
        const steps = count > shown ? i - shown : shown - 1 - i;
        label.style.setProperty('--delay', Math.max(0, steps) * 55 + 'ms');
        label.classList.toggle('on', i < count);
      });
      shown = count;
    };
    const set = value => {
      chosen = value;
      inputs.forEach(input => { input.checked = Number(input.value) === value; });
      show(value);
    };
    const choose = value => {
      set(value);
      this.dispatchEvent(new CustomEvent('change', {bubbles: true, detail: {value}}));
    };
    inputs.forEach((input, i) => {
      // Choosing the current rating again clears it. Arrow keys also arrive here as clicks.
      input.onclick = () => choose(chosen === i + 1 ? 0 : i + 1);
      input.onkeydown = event => {
        if (event.key !== 'Delete' && event.key !== 'Backspace') return;
        event.preventDefault();
        choose(0);
      };
      labels[i].onpointerenter = event => { if (event.pointerType !== 'touch') show(i + 1); };
    });
    root.querySelector('fieldset').onpointerleave = () => show(chosen);
    Object.defineProperty(this, 'value', {get: () => chosen, set});
    set(Math.min(5, Math.max(0, Math.round(Number(this.getAttribute('value')) || 0))));
  }
});
