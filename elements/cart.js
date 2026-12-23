customElements.define('cart-button', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: inline-block; }
        button {
          position: relative;
          display: flex;
          align-items: center;
          gap: 16px;
          width: 208px;
          height: 60px;
          padding: 0 0 0 24px;
          border: 0;
          border-radius: 30px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          font: 600 15px/20px "Segoe UI", system-ui, sans-serif;
          font-variant-numeric: tabular-nums;
          text-align: left;
          cursor: pointer;
          user-select: none;
          -webkit-user-select: none;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          transition: background-color .2s, transform .18s;
        }
        button:focus-visible { outline: 2px solid #555; outline-offset: 4px; }
        button:active { transform: scale(.97); }
        @media (hover: hover) { button:hover { background: #252525; } }
        .bag { position: relative; width: 30px; height: 32px; flex: none; }
        .bag svg { display: block; overflow: visible; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        /* The window ends at the rim of the bag, so the item disappears as it goes in. */
        .chute { position: absolute; left: 0; bottom: 21px; width: 30px; height: 64px; overflow: hidden; pointer-events: none; }
        .item { position: absolute; left: 10px; bottom: 0; width: 10px; height: 10px; border-radius: 3px; background: #999; opacity: 0; }
        .badge {
          position: absolute;
          top: -5px;
          right: -10px;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          box-sizing: border-box;
          overflow: hidden;
          border-radius: 9px;
          background: white;
          color: #161616;
          font-size: 11px;
          line-height: 18px;
          text-align: center;
          transform: scale(0);
          transition: transform .24s cubic-bezier(.2,.8,.2,1);
        }
        .filled .badge { transform: none; }
        .count, .label span { display: block; }
        .label { height: 20px; overflow: hidden; white-space: nowrap; }
        .label div { transition: transform .32s cubic-bezier(.65,0,.25,1); }
        .added .label div { transform: translateY(-20px); }
        /* variant="inside": the item arcs across the pill, and nothing leaves it. */
        :host([variant=inside]) button { overflow: hidden; }
        :host([variant=inside]) .chute { width: 170px; }
        :host([variant=inside]) .label { transition: opacity .16s; }
        :host([variant=inside]) .flying .label { opacity: 0; }
        .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <button type="button">
        <span class="bag" aria-hidden="true">
          <svg width="30" height="32" viewBox="0 0 30 32">
            <path d="M10 14V8a5 5 0 0 1 10 0v6"/>
            <path d="M5 11h20l1.6 16.2a2.5 2.5 0 0 1-2.5 2.8H5.9a2.5 2.5 0 0 1-2.5-2.8Z"/>
          </svg>
          <span class="chute"><span class="item"></span></span>
          <span class="badge"><span class="count"></span></span>
        </span>
        <span class="label" aria-hidden="true"><div><span>Add to cart</span><span>Added</span></div></span>
      </button>
      <span class="status" role="status"></span>`;
    const button = root.querySelector('button');
    const item = root.querySelector('.item');
    const count = root.querySelector('.count');
    const status = root.querySelector('.status');
    const time = ms => this.getAttribute('motion') !== 'full' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms;
    let total = 0, shown = 0, label;

    const render = () => {
      count.textContent = total > 99 ? '99+' : total || '';
      shown = total;
      button.classList.toggle('filled', total > 0);
      button.setAttribute('aria-label', 'Add to cart, ' + total + ' in cart');
    };
    // The number on the badge changes when the item lands, not when the button is pressed.
    const land = () => {
      if (shown === total) return;
      render();
      count.animate(
        [{transform: 'translateY(100%)'}, {transform: 'none'}],
        {duration: time(260), easing: 'cubic-bezier(.2,.8,.2,1)'}
      );
    };
    button.onclick = () => {
      total++;
      button.setAttribute('aria-label', 'Add to cart, ' + total + ' in cart');
      status.textContent = 'Added to cart. ' + total + ' in cart.';
      // A quick second press restarts the drop, and the badge then shows the full total.
      item.getAnimations().forEach(animation => animation.cancel());
      const inside = this.getAttribute('variant') === 'inside';
      if (inside) {
        // Clear the label out of the flight path.
        clearTimeout(label);
        button.classList.remove('added');
        button.classList.add('flying');
      }
      const drop = item.animate(inside ? [
        {transform: 'translate(140px, 1px) rotate(180deg) scale(.4)', opacity: 0},
        {transform: 'translate(112px, -6px) rotate(130deg) scale(1)', opacity: 1, offset: .2},
        {transform: 'translate(68px, -10px) rotate(80deg)', opacity: 1, offset: .45},
        {transform: 'translate(26px, -9px) rotate(30deg)', opacity: 1, offset: .68},
        {transform: 'translate(4px, -4px) rotate(5deg)', opacity: 1, offset: .83},
        {transform: 'translate(0, 12px) rotate(0deg)', opacity: 1}
      ] : [
        {transform: 'translateY(-26px) rotate(-12deg)', opacity: 0},
        {opacity: 1, offset: .3},
        {transform: 'translateY(12px) rotate(0deg)', opacity: 1}
      ], inside
        ? {duration: time(600), easing: 'cubic-bezier(.4,.1,.6,.9)'}
        : {duration: time(360), easing: 'cubic-bezier(.45,0,.85,.6)'});
      drop.onfinish = () => {
        land();
        button.classList.remove('flying');
        button.classList.add('added');
        clearTimeout(label);
        label = setTimeout(() => button.classList.remove('added'), 1100);
      };
      this.dispatchEvent(new CustomEvent('add', {bubbles: true, detail: {count: total}}));
    };
    Object.defineProperty(this, 'count', {
      get: () => total,
      set: value => { total = Math.max(0, Math.floor(Number(value)) || 0); render(); }
    });
    this.count = this.getAttribute('count');
  }
});
