customElements.define('typing-bubble', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: flex; max-width: 280px; }
        .bubble {
          position: relative;
          box-sizing: border-box;
          width: 68px;
          height: 40px;
          overflow: hidden;
          border-radius: 20px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          font: 500 15px/20px "Segoe UI", system-ui, sans-serif;
          transform-origin: left bottom;
        }
        .dots {
          position: absolute;
          top: 16px;
          left: 18px;
          display: flex;
          gap: 4px;
          transition: opacity .16s, transform .24s;
        }
        .dots i {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: white;
          animation: wave 1.2s ease-in-out infinite;
        }
        .dots i:nth-child(2) { animation-delay: .16s; }
        .dots i:nth-child(3) { animation-delay: .32s; }
        /* The dots swell and brighten in turn, without leaving their line. */
        @keyframes wave {
          0%, 60%, 100% { opacity: .3; transform: scale(.8); }
          30% { opacity: 1; transform: scale(1.1); }
        }
        .text {
          display: block;
          box-sizing: border-box;
          width: max-content;
          max-width: 280px;
          padding: 10px 16px;
          overflow-wrap: anywhere;
          opacity: 0;
          transform: translateY(6px);
          filter: blur(4px);
        }
        .sent { width: auto; height: auto; }
        .sent .dots { opacity: 0; transform: scale(.4); }
        .sent .dots i { animation: none; }
        .sent .text { opacity: 1; transform: none; filter: none; transition: opacity .28s .14s, transform .34s .14s, filter .28s .14s; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { animation: none !important; transition: none !important; }
        }
      </style>
      <div class="bubble">
        <span class="dots" role="img" aria-label="Typing"><i></i><i></i><i></i></span>
        <span class="text" role="status"></span>
      </div>`;
    const bubble = root.querySelector('.bubble');
    const dots = root.querySelector('.dots');
    const text = root.querySelector('.text');
    const time = ms => this.getAttribute('motion') !== 'full' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms;

    // Grow the typing bubble into the finished message.
    this.send = message => {
      if (bubble.classList.contains('sent')) return;
      const width = bubble.offsetWidth, height = bubble.offsetHeight;
      text.textContent = message;
      bubble.classList.add('sent');
      dots.setAttribute('aria-hidden', 'true');
      // Fix the text at its final width so lines do not rewrap while the bubble grows.
      text.style.width = getComputedStyle(text).width;
      bubble.animate(
        [{width: width + 'px', height: height + 'px'},
         {width: bubble.offsetWidth + 'px', height: bubble.offsetHeight + 'px'}],
        {duration: time(420), easing: 'cubic-bezier(.3,.85,.25,1)'}
      );
      this.dispatchEvent(new CustomEvent('sent', {bubbles: true, detail: {message}}));
    };
  }
  connectedCallback() {
    this.shadowRoot.querySelector('.bubble').animate(
      [{opacity: 0, transform: 'scale(.6)'}, {opacity: 1, transform: 'none'}],
      {duration: this.getAttribute('motion') !== 'full' &&
        matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260,
       easing: 'cubic-bezier(.25,.8,.25,1)'}
    );
  }
});
