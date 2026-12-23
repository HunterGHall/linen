// Stylesheet paths are resolved from this script, so the box works from any page.
{
const source = document.currentScript.src;

customElements.define('chat-composer', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <link rel="stylesheet" href="${new URL('ai-send.css', source)}">
      <style>
        :host { display: block; }
        form {
          display: flex;
          align-items: flex-end;
          gap: 6px;
          padding: 4px;
          border: 1px solid #ffffff0f;
          border-radius: 23px;
          background: #2c2d2f;
          cursor: text;
        }
        form:has(textarea:focus-visible) { border-color: #ffffff40; }
        textarea {
          flex: 1;
          min-width: 0;
          box-sizing: border-box;
          height: 36px;
          max-height: 128px;
          margin: 0;
          padding: 8px 0 8px 12px;
          border: 0;
          outline: 0;
          resize: none;
          background: none;
          color: white;
          font: 14px/20px "Segoe UI", system-ui, sans-serif;
          scrollbar-width: thin;
          transition: height .18s cubic-bezier(.3,.85,.25,1);
        }
        textarea::placeholder { color: #8a8d90; }
        /* The send button is Linen's AI send button, sized to fit the box. */
        .ai-send { flex: none; width: 36px; height: 36px; }
        .ai-send[data-state=idle][aria-disabled=true] { color: #6f7275; background: #161616; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <form>
        <textarea rows="1" aria-label="Message" placeholder="Message" enterkeyhint="send"></textarea>
        <button class="ai-send" type="submit" data-state="idle" data-motion="full" aria-label="Send message" aria-disabled="true">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <g class="arrow">
              <path d="M32 45V19M21 30l11-11 11 11"/>
            </g>
            <circle class="orbit" cx="32" cy="32" r="27" pathLength="100"/>
            <rect class="stop" x="23" y="23" width="18" height="18" rx="3.5"/>
            <path class="check" pathLength="1" d="m20 32 8 8 16-16"/>
          </svg>
        </button>
      </form>`;
    const form = root.querySelector('form');
    const field = root.querySelector('textarea');
    const button = root.querySelector('button');
    let timer;
    const state = (name, label, locked = false) => {
      button.dataset.state = name;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-disabled', String(locked));
    };
    const idle = () => state('idle', 'Send message', !field.value.trim());
    // The same hand-off the AI send button uses on its way back to the arrow.
    const settle = name => {
      clearTimeout(timer);
      state(name, 'Returning to send', true);
      timer = setTimeout(idle, 165);
    };
    // Call done() when the reply has arrived.
    this.done = () => {
      if (button.dataset.state !== 'running') return;
      state('done', 'Response complete', true);
      timer = setTimeout(() => settle('reset'), 1150);
    };
    button.onclick = event => {
      if (button.dataset.state !== 'running') return;
      // While a reply is running the button is Stop, not Send.
      event.preventDefault();
      settle('cancel');
      this.dispatchEvent(new CustomEvent('stop', {bubbles: true}));
    };

    // Grow with the text, up to about six lines.
    const fit = () => {
      const from = field.offsetHeight;
      field.style.transition = 'none';
      field.style.height = '0px';
      const to = Math.min(128, Math.max(36, field.scrollHeight));
      field.style.height = from + 'px';
      field.offsetHeight;
      field.style.transition = '';
      field.style.height = to + 'px';
    };
    field.oninput = () => {
      if (button.dataset.state === 'idle') idle();
      fit();
    };
    field.onkeydown = event => {
      // Shift+Enter makes a new line; Enter while composing picks a character.
      if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
      // With enter="newline", only Ctrl or Command with Enter sends.
      if (this.getAttribute('enter') === 'newline' && !event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      form.requestSubmit();
    };
    form.onsubmit = event => {
      event.preventDefault();
      const text = field.value.trim();
      // One reply at a time; the draft stays until the button is free.
      if (!text || button.dataset.state !== 'idle') return;
      field.value = '';
      field.oninput();
      field.focus();
      state('running', 'Stop response');
      this.dispatchEvent(new CustomEvent('send', {bubbles: true, detail: {text}}));
    };
    form.onpointerdown = event => {
      if (event.target !== form) return;
      event.preventDefault();
      field.focus();
    };
  }
});
}
