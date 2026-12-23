customElements.define('drop-zone', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <style>
        :host { display: block; width: 360px; max-width: 100%; }
        .card {
          padding: 8px;
          border-radius: 28px;
          background: #161616;
          box-shadow: inset 0 1px 0 #333, 0 4px 8px #0001;
          color: white;
          font: 500 14px/20px "Segoe UI", system-ui, sans-serif;
        }
        .zone {
          display: grid;
          justify-items: center;
          gap: 4px;
          box-sizing: border-box;
          width: 100%;
          padding: 24px 16px;
          border: 2px dashed #444;
          border-radius: 20px;
          background: none;
          color: inherit;
          font: inherit;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: border-color .2s, background-color .2s;
        }
        @media (hover: hover) { .zone:hover { border-color: #777; } }
        .zone:focus-visible { outline: 2px solid #999; outline-offset: -8px; }
        .zone * { pointer-events: none; }
        svg { overflow: visible; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        .arrow, .tray { transition: transform .32s cubic-bezier(.2,.8,.2,1); }
        .over .zone { border-color: white; background: #ffffff14; }
        /* While a file hovers, the arrow lifts and the tray opens to receive it. */
        .over .arrow { transform: translateY(-6px); }
        .over .tray { transform: translateY(2px) scaleX(1.18); }
        .tray { transform-origin: center; }
        .sub { color: #999; font-weight: 400; font-size: 13px; }
        ul { margin: 0; padding: 0; list-style: none; }
        li { overflow: hidden; }
        .file {
          position: relative;
          display: grid;
          grid-template-columns: minmax(0, 1fr) 36px;
          align-items: center;
          margin-top: 8px;
          padding: 8px 8px 8px 16px;
          overflow: hidden;
          border-radius: 20px;
          background: #ffffff12;
        }
        .name, .meta { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
        .meta { color: #999; font-weight: 400; font-size: 12px; font-variant-numeric: tabular-nums; }
        .bar { position: absolute; left: 0; bottom: 0; width: 100%; height: 3px; background: white; transform: scaleX(0); transform-origin: left; transition: transform .2s linear, opacity .3s .2s; }
        .action { position: relative; display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 50%; background: none; color: white; cursor: pointer; }
        @media (hover: hover) { .action:hover { background: #fff2; } }
        .action:focus-visible { outline: 2px solid #999; outline-offset: -2px; }
        .action svg { grid-area: 1 / 1; transition: opacity .2s, transform .3s; }
        .check path { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset .1s; }
        .check { opacity: 0; }
        /* A finished row shows a check, and turns back into a cross on hover or focus. */
        .done .bar { opacity: 0; }
        .done .check { opacity: 1; color: #4cc38a; }
        .done .check path { stroke-dashoffset: 0; transition: stroke-dashoffset .34s .1s ease-out; }
        .done .cross { opacity: 0; transform: rotate(-90deg) scale(.6); }
        .done .action:focus-visible .cross { opacity: 1; transform: none; }
        .done .action:focus-visible .check { opacity: 0; }
        @media (hover: hover) {
          .done .action:hover .cross { opacity: 1; transform: none; }
          .done .action:hover .check { opacity: 0; }
        }
        .failed .meta { color: #ff8a8a; }
        .failed .bar { background: #e5484d; }
        .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
        input { display: none; }
        @media (prefers-reduced-motion: reduce) {
          :host(:not([motion="full"])) * { transition: none !important; }
        }
      </style>
      <div class="card">
        <button class="zone" type="button">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <path class="arrow" d="M16 4v16M9.500 13.5L16 20l6.500-6.500"/>
            <path class="tray" d="M5 22v4a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2v-4"/>
          </svg>
          <span class="title">Drop files here</span>
          <span class="sub">or click to browse</span>
        </button>
        <input type="file" multiple tabindex="-1">
        <ul></ul>
      </div>
      <span class="status" role="status"></span>`;
    const card = root.querySelector('.card');
    const zone = root.querySelector('.zone');
    const input = root.querySelector('input');
    const list = root.querySelector('ul');
    const title = root.querySelector('.title');
    const status = root.querySelector('.status');
    const time = ms => this.getAttribute('motion') !== 'full' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms;
    const ease = 'cubic-bezier(.25,.8,.25,1)';
    input.accept = this.getAttribute('accept') || '';

    const size = bytes => {
      if (bytes < 1024) return bytes + ' B';
      const unit = bytes < 1048576 ? 'KB' : bytes < 1073741824 ? 'MB' : 'GB';
      const value = bytes / {KB: 1024, MB: 1048576, GB: 1073741824}[unit];
      return (value < 10 ? value.toFixed(1) : Math.round(value)) + ' ' + unit;
    };

    const addFile = file => {
      const li = document.createElement('li');
      li.innerHTML = `
        <div class="file">
          <span><span class="name"></span><span class="meta"></span></span>
          <button class="action" type="button">
            <svg class="cross" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.500 3.500l9 9M12.500 3.500l-9 9"/></svg>
            <svg class="check" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path pathLength="1" d="M4 10.500l4 4L16 6"/></svg>
          </button>
          <span class="bar"></span>
        </div>`;
      const row = li.querySelector('.file');
      const meta = li.querySelector('.meta');
      const bar = li.querySelector('.bar');
      const button = li.querySelector('.action');
      li.querySelector('.name').textContent = file.name;
      meta.textContent = size(file.size);
      button.setAttribute('aria-label', 'Remove ' + file.name);
      const controller = new AbortController();

      // The host page reports real progress through these.
      const upload = {
        file,
        signal: controller.signal,
        progress(amount) {
          if (controller.signal.aborted) return;
          const done = Math.min(1, Math.max(0, amount));
          bar.style.transform = 'scaleX(' + done + ')';
          meta.textContent = done < 1 ? size(file.size) + ' · ' + Math.round(done * 100) + '%' : size(file.size);
          if (done === 1 && !row.classList.contains('done')) {
            row.classList.add('done');
            status.textContent = file.name + ' uploaded';
          }
        },
        fail(message) {
          if (controller.signal.aborted) return;
          row.classList.add('failed');
          meta.textContent = message || 'Upload failed';
          status.textContent = file.name + ': ' + meta.textContent;
        }
      };

      button.onclick = async () => {
        if (controller.signal.aborted) return;
        controller.abort();
        li.inert = true;
        await li.animate(
          [{height: li.offsetHeight + 'px', opacity: 1}, {height: '0px', opacity: 0}],
          {duration: time(240), easing: ease, fill: 'forwards'}
        ).finished;
        li.remove();
        zone.focus({preventScroll: true, focusVisible: false});
        status.textContent = file.name + ' removed';
        this.dispatchEvent(new CustomEvent('remove', {bubbles: true, detail: {file}}));
      };

      list.append(li);
      li.animate(
        [{height: '0px', opacity: 0}, {height: li.offsetHeight + 'px', opacity: 1}],
        {duration: time(280), easing: ease}
      );
      this.dispatchEvent(new CustomEvent('add', {bubbles: true, detail: upload}));
    };
    const addFiles = files => [...files].forEach(addFile);

    // Entering a child fires another dragenter, so count them to know when the file has left.
    let depth = 0;
    const over = active => {
      card.classList.toggle('over', active);
      title.textContent = active ? 'Let go to add' : 'Drop files here';
    };
    const hasFiles = event => event.dataTransfer.types.includes('Files');
    card.ondragenter = event => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      depth++;
      over(true);
    };
    card.ondragover = event => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    };
    card.ondragleave = event => {
      if (!hasFiles(event)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) over(false);
    };
    card.ondrop = event => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      depth = 0;
      over(false);
      addFiles(event.dataTransfer.files);
    };
    zone.onclick = () => input.click();
    input.onchange = () => {
      addFiles(input.files);
      // Cleared so that choosing the same file again still counts.
      input.value = '';
    };
    this.addFiles = addFiles;
  }
});
