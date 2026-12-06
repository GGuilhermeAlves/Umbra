// Umbra page script. Runs at document_start in every frame. Each feature is an object with
// set(on) and update(); everything visible is driven by data-umbra-* attributes on <html>
// (see content.css), so a change can fade in and out smoothly.
(() => {
  const { api, load, effective, hostOf } = globalThis.Umbra;
  // After an update the old copy of this script stays in open pages but loses the extension;
  // a fresh copy is injected then, so only skip when the running copy is still alive.
  if (window.__umbraAlive?.()) return;
  // Each copy has a generation number; when a newer copy arrives, the old one retires
  // (stops observing and removes its own layer) instead of fighting over the page.
  const gen = (window.__umbraGen = (window.__umbraGen || 0) + 1);
  let retired = false;
  const alive = () => {
    if (retired) return false;
    let ok = window.__umbraGen === gen;
    try { ok = ok && !!api.runtime?.id; } catch { ok = false; }
    if (!ok) retire();
    return ok;
  };
  window.__umbraAlive = alive;
  function retire() {
    if (retired) return;
    retired = true;
    try { mo.disconnect(); themeMo.disconnect(); } catch { /* not started yet */ }
    try { AA.el?.remove(); clearInterval(Saver.timer); Saver.el?.remove(); Loupe.el?.remove(); } catch { /* nothing to remove */ }
  }
  const TOP = window === window.top;
  const FF = /Firefox\//.test(navigator.userAgent);
  const root = document.documentElement;
  const t = (k, s) => api.i18n.getMessage(k, s) || k;

  // Per-site settings follow the page in the address bar, also inside its frames.
  let host = hostOf(location.href);
  if (!TOP) {
    const anc = location.ancestorOrigins;
    if (anc && anc.length) host = hostOf(anc[anc.length - 1]) || host;
  }

  let cfg = null;
  let ready = false;     // after the first apply, changes fade

  const attr = (name, on, val = '') => (on ? root.setAttribute(name, val) : root.removeAttribute(name));
  const css = (name, val) => root.style.setProperty(name, val);
  const idle = window.requestIdleCallback || ((fn) => setTimeout(() => fn({ timeRemaining: () => 8 }), 1));
  const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- smooth fades ----------
  let fadeTimer = 0;
  function change(fn) {
    if (!ready || !cfg.fade) { fn(); return; }
    css('--umbra-fade', cfg.fadeMs + 'ms');
    root.setAttribute('data-umbra-fading', '');   // set in the same style change: transitions use the new values
    fn();
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => root.removeAttribute('data-umbra-fading'), cfg.fadeMs + 120);
  }

  const parseRGB = (s) => {
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(s);
    if (!m) return null;
    let a = m[4] === undefined ? 1 : parseFloat(m[4]);
    if (m[4] && m[4].endsWith('%')) a /= 100;
    return [+m[1], +m[2], +m[3], a];
  };
  const lum = ([r, g, b]) => {
    const f = (c) => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
    return .2126 * f(r) + .7152 * f(g) + .0722 * f(b);
  };
  const ours = (el) => el.localName === 'umbra-aa' || el.localName === 'umbra-ui';

  // ---------- 1a. sharp text (grey smoothing) ----------
  const AA = {
    on: false, el: null,
    build() {
      const el = document.createElement('umbra-aa');
      el.setAttribute('aria-hidden', 'true');
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      const f = document.createElementNS(NS, 'filter'); f.id = 'umbra-aa-noop';
      const o = document.createElementNS(NS, 'feOffset'); o.setAttribute('dx', '0'); o.setAttribute('dy', '0');
      f.append(o); svg.append(f); el.append(svg);
      return el;
    },
    set(on) {
      this.on = on;
      if (FF) { attr('data-umbra-ffaa', on); return; }
      if (on) { this.el ??= this.build(); this.place(); } else this.el?.remove();
    },
    place() { if (this.on && !FF && this.el && !retired && root.lastElementChild !== this.el) root.append(this.el); },
  };

  // ---------- 1b. smart contrast ----------
  const Smart = {
    on: false, seen: new WeakSet(),
    set(on) {
      this.on = on;
      this.vars();
      attr('data-umbra-smart', on);
      if (on) Scan.text(document.body || root);
    },
    vars() {
      css('--umbra-dw', (cfg.darkWeight / 100) + 'px');
      css('--umbra-lw', (cfg.lightWeight / 100) + 'px');
      css('--umbra-ld', String(1 - cfg.lightDim / 100));
    },
    mark(el) {
      if (this.seen.has(el) || ours(el)) return;
      this.seen.add(el);
      const c = parseRGB(getComputedStyle(el).color);
      if (!c || c[3] < .3) return;
      if (lum(c) > .45) {
        el.style.setProperty('--umbra-r', String(c[0]));
        el.style.setProperty('--umbra-g', String(c[1]));
        el.style.setProperty('--umbra-b', String(c[2]));
        el.style.setProperty('--umbra-a', String(c[3]));
        el.setAttribute('data-umbra-t', 'l');
      } else el.setAttribute('data-umbra-t', 'd');
    },
  };

  // ---------- 2. true black ----------
  const Black = {
    on: false, seen: new WeakSet(), marked: new Set(), base: null,
    set(on) {
      this.on = on;
      attr('data-umbra-black', on);
      if (on) Scan.all();
    },
    // Near-black backgrounds are remapped so the darkest becomes #000 and lighter dark
    // greys (cards, menus) keep their distance from it instead of all turning black.
    check(el, cs) {
      if (this.seen.has(el)) return;
      this.seen.add(el);
      const c = parseRGB(cs.backgroundColor);
      if (!c || c[3] < .85) return;
      const mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
      if (mx === 0 || mx > cfg.blackLevel || mx - mn > 16) return;
      el.__umbraBg = c;
      this.marked.add(el);
      if (this.base === null || mx < this.base) this.base = mx;
      this.paint(el);
    },
    paint(el) {
      const c = el.__umbraBg, L = cfg.blackLevel, b = Math.min(this.base ?? 0, L - 1);
      const map = (v) => Math.max(0, Math.round((v - b) * L / (L - b)));
      el.style.setProperty('--umbra-kb', `rgb(${map(c[0])} ${map(c[1])} ${map(c[2])})`);
      el.setAttribute('data-umbra-k', '');
    },
    repaintAll() { for (const el of this.marked) if (el.isConnected) this.paint(el); else this.marked.delete(el); },
    // the level slider moved: forget everything and look again, without our rule in the way
    rescan() {
      for (const el of this.marked) { el.removeAttribute('data-umbra-k'); delete el.__umbraBg; }
      this.marked.clear(); this.seen = new WeakSet(); this.base = null;
      if (this.on) Scan.all();
    },
  };

  // ---------- 3a. fixed headers and sidebars ----------
  const Static = {
    on: false, marked: new Set(),
    set(on) {
      this.on = on;
      css('--umbra-sb', String(1 - cfg.staticAmount / 100));
      attr('data-umbra-static', on);
      if (on) Scan.all();
    },
    check(el, cs) {
      const fixed = cs.position === 'fixed' || cs.position === 'sticky';
      const was = this.marked.has(el);
      if (!fixed) { if (was) { el.removeAttribute('data-umbra-s'); this.marked.delete(el); } return; }
      if (was || ours(el) || el.closest('[data-umbra-s]') || /^(video|canvas|iframe|img)$/.test(el.localName)) return;
      const r = el.getBoundingClientRect();
      const vw = innerWidth, vh = innerHeight;
      if (r.width < 40 || r.height < 24 || r.width * r.height < vw * vh * .015) return;
      if (r.width >= vw * .95 && r.height >= vh * .95) return;   // a full-screen layer (modal, player), not a bar
      el.setAttribute('data-umbra-s', '');
      this.marked.add(el);
    },
  };

  // ---------- 3b. video logos ----------
  const Watermarks = {
    set(on) { css('--umbra-wo', String(cfg.watermarkOpacity / 100)); attr('data-umbra-wm', on); },
  };

  // ---------- scanning (shared by black, static and smart contrast) ----------
  const Scan = {
    queue: [], textQueue: [], busy: false, pending: false,
    all() {
      if (!document.body) return;
      this.queue = [root, document.body, ...document.body.getElementsByTagName('*')];
      this.run();
    },
    text(node) { this.textQueue.push(node); this.run(); },
    add(node) {
      if (node.nodeType === 1) { this.queue.push(node, ...node.getElementsByTagName('*')); this.textQueue.push(node); }
      else if (node.nodeType === 3 && node.parentElement) this.textQueue.push(node.parentElement);
      this.run();
    },
    run() {
      if (this.busy) { this.pending = true; return; }
      this.busy = true;
      idle((dl) => this.step(dl), { timeout: 300 });
    },
    step(dl) {
      const until = performance.now() + Math.max(6, Math.min(14, dl.timeRemaining()));
      const doBlack = Black.on, doStatic = Static.on, doSmart = Smart.on;
      while (this.queue.length && performance.now() < until) {
        const el = this.queue.shift();
        if (!el.isConnected || ours(el)) continue;
        if (doBlack || doStatic) {
          const cs = getComputedStyle(el);
          if (doBlack) Black.check(el, cs);
          if (doStatic && TOP) Static.check(el, cs);
        }
      }
      while (doSmart && this.textQueue.length && performance.now() < until) {
        const node = this.textQueue.shift();
        if (!node.isConnected) continue;
        const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
          acceptNode: (n) => (/\S/.test(n.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
        });
        let n, count = 0;
        while ((n = w.nextNode())) {
          const p = n.parentElement;
          if (p && !/^(script|style|noscript|textarea)$/.test(p.localName)) Smart.mark(p);
          if (++count > 400 && performance.now() > until) { this.textQueue.unshift(node); break; } // continue later (seen elements are skipped)
        }
      }
      if (Black.on && Black.marked.size && Black.base !== null && this.queue.length === 0) Black.repaintAll();
      if (this.queue.length || (doSmart && this.textQueue.length)) { idle((d) => this.step(d), { timeout: 300 }); return; }
      if (!doSmart) this.textQueue.length = 0;
      this.busy = false;
      if (this.pending) { this.pending = false; this.run(); }
    },
  };

  const mo = new MutationObserver((list) => {
    if (!alive()) return;
    for (const m of list) {
      if (m.type === 'childList') {
        if (m.target === root && AA.on && root.lastElementChild !== AA.el) AA.place();
        for (const n of m.addedNodes) if (!(n.nodeType === 1 && ours(n))) Scan.add(n);
      }
    }
  });
  // a site switching theme (class or data-theme on <html>/<body>): look at the backgrounds again
  const themeMo = new MutationObserver(() => { if (alive()) themeChanged(); });
  let themeTimer = 0;
  const themeChanged = () => { clearTimeout(themeTimer); themeTimer = setTimeout(() => { if (Black.on) change(() => Black.rescan()); }, 250); };

  // sticky bars appear while scrolling: look again when the scroll settles
  let scrollTimer = 0;
  addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => { if (Static.on) Scan.all(); }, 900);
  }, { passive: true, capture: true });

  // ---------- 3c. screen saver for a page left untouched ----------
  let lastActive = Date.now();
  const Saver = {
    on: false, el: null, timer: 0, shown: false,
    set(on) {
      this.on = on && TOP;
      clearInterval(this.timer);
      if (this.on) this.timer = setInterval(() => this.tick(), 5000); else this.hide();
    },
    playing() {
      return [...document.querySelectorAll('video, audio')].some((m) => !m.paused && !m.ended && m.readyState > 2);
    },
    tick() {
      if (!alive()) return;
      if (this.shown || document.visibilityState !== 'visible') return;
      if (Date.now() - lastActive < cfg.saverMinutes * 60000 || this.playing()) return;
      this.show();
    },
    show() {
      this.shown = true;
      if (!this.el) {
        this.el = document.createElement('umbra-ui');
        const sh = this.el.attachShadow({ mode: 'closed' });
        sh.innerHTML = `<style>
          :host { all: initial; position: fixed; inset: 0; z-index: 2147483647; display: block; }
          .bg { position: absolute; inset: 0; background: #000; opacity: 0; transition: opacity 1.4s ease; cursor: none; }
          .on .bg { opacity: 1; }
          .ec { position: absolute; width: 140px; height: 140px; left: 0; top: 0; border-radius: 50%; background: #000;
            box-shadow: 0 0 0 2px #fffdf6, 0 0 12px 5px rgba(255,253,246,.55), 0 0 40px 14px rgba(220,218,210,.25), 0 0 90px 40px rgba(160,160,170,.12);
            animation: drift 180s linear infinite alternate, breathe 9s ease-in-out infinite alternate; }
          .ec::before, .ec::after { content: ""; position: absolute; width: 9px; height: 6px; border-radius: 50% 50% 30% 30%; background: #f0466a; }
          .ec::before { left: 28px; top: 14px; transform: rotate(-40deg); }
          .ec::after { right: 6px; top: 86px; transform: rotate(80deg); width: 7px; }
          .msg { position: absolute; left: 0; right: 0; bottom: 44px; text-align: center; color: #8a8a92;
            font: 13px/1.4 system-ui, sans-serif; opacity: 0; transition: opacity 1s ease 1.4s; }
          .on .msg { opacity: 1; animation: gone 1s ease 6s forwards; }
          @keyframes gone { to { opacity: 0; } }
          @keyframes drift { 0% { transform: translate(8vw, 12vh); } 25% { transform: translate(70vw, 30vh); }
            50% { transform: translate(40vw, 70vh); } 75% { transform: translate(12vw, 55vh); } 100% { transform: translate(78vw, 8vh); } }
          @keyframes breathe { from { filter: brightness(.75); } to { filter: brightness(1); } }
        </style><div class="w"><div class="bg"><div class="ec"></div><div class="msg"></div></div></div>`;
        this.w = sh.querySelector('.w');
        sh.querySelector('.msg').textContent = t('saverHint');
        const wake = (e) => { e.preventDefault(); e.stopPropagation(); this.hide(); };
        for (const ev of ['pointerdown', 'mousedown', 'click', 'wheel', 'touchstart']) this.el.addEventListener(ev, wake, { capture: true });
      }
      root.append(this.el);
      this.w.classList.remove('on');
      requestAnimationFrame(() => requestAnimationFrame(() => this.w.classList.add('on')));
    },
    hide() {
      if (!this.shown) return;
      this.shown = false;
      lastActive = Date.now();
      const el = this.el;
      this.w.querySelector('.bg').style.transition = 'opacity .45s ease';
      this.w.classList.remove('on');
      setTimeout(() => { if (!this.shown) { el.remove(); this.w.querySelector('.bg').style.transition = ''; } }, 480);
    },
  };

  // ---------- 4. idle cursor ----------
  const Cursor = {
    on: false, timer: 0, inside: false,
    set(on) { this.on = on; if (!on) { clearTimeout(this.timer); attr('data-umbra-nocursor', false); } },
    moved() {
      if (!this.on) return;
      if (root.hasAttribute('data-umbra-nocursor')) attr('data-umbra-nocursor', false);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => { if (this.inside && !(event_buttons > 0)) attr('data-umbra-nocursor', true); }, cfg.cursorSeconds * 1000);
    },
  };
  let event_buttons = 0;

  // loupe shortcut (Umbra's own, so it works in every browser and can be changed in the settings)
  let lastToggle = 0;
  addEventListener('keydown', (e) => {
    if (!alive() || !cfg?.enabled || !cfg.loupe || !cfg.loupeKey || e.repeat) return;
    if (globalThis.Umbra.comboOf(e) !== cfg.loupeKey) return;
    e.preventDefault(); e.stopPropagation();
    if (performance.now() - lastToggle < 300) return;
    lastToggle = performance.now();
    if (TOP) Loupe.toggle(); else api.runtime.sendMessage({ type: 'loupeFromFrame' }).catch(() => {});
  }, true);

  const activity = (e) => {
    if (retired) return;
    lastActive = Date.now();
    if (Saver.shown && e.type !== 'scroll') Saver.hide();
    if (e.type === 'mousemove' || e.type === 'pointermove') { Cursor.inside = true; event_buttons = e.buttons; Cursor.moved(); }
    if (e.type === 'keydown' && e.key === 'Escape' && Loupe.open) Loupe.close();
  };
  for (const ev of ['mousemove', 'keydown', 'wheel', 'touchstart', 'scroll', 'mousedown']) addEventListener(ev, activity, { passive: true, capture: true });
  document.addEventListener('mouseleave', () => { Cursor.inside = false; clearTimeout(Cursor.timer); attr('data-umbra-nocursor', false); });

  // ---------- 5. anti-flash (the cover itself comes from antiflash.css) ----------
  function liftCover() {
    if (!TOP) return;
    css('--umbra-af-ms', (cfg?.fade === false ? 120 : Math.round((cfg?.fadeMs ?? 450) * .8)) + 'ms');
    root.setAttribute('data-umbra-af', 'go');
    setTimeout(() => root.setAttribute('data-umbra-af', 'done'), 1200);
  }

  // ---------- 6. comparison loupe ----------
  const Loupe = {
    open: false, el: null, before: null, after: null, x: innerWidth / 2, y: innerHeight / 2, busy: false, lastShot: 0,
    async toggle() { if (this.open) this.close(); else if (cfg.enabled && cfg.loupe) this.show(); },
    build() {
      const el = document.createElement('umbra-ui');
      const sh = el.attachShadow({ mode: 'closed' });
      sh.innerHTML = `<style>
        :host { all: initial; position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none; display: block; }
        .l { position: fixed; width: 260px; height: 260px; margin: -130px 0 0 -130px; border-radius: 50%; overflow: hidden;
          box-shadow: 0 0 0 2px rgba(255,255,255,.9), 0 0 0 4px rgba(0,0,0,.6), 0 12px 40px rgba(0,0,0,.6);
          background: #000; opacity: 0; transform: scale(.85); transition: opacity .25s ease, transform .25s cubic-bezier(.2,.9,.3,1.2); }
        .on .l { opacity: 1; transform: scale(1); }
        canvas { width: 100%; height: 100%; display: block; image-rendering: pixelated; }
        .div { position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: rgba(255,255,255,.85); }
        .tag { position: absolute; top: 50%; margin-top: 46px; padding: 3px 8px; border-radius: 10px; background: rgba(0,0,0,.65);
          color: #fff; font: 600 11px/1.2 system-ui, sans-serif; backdrop-filter: blur(8px); }
        .a { right: 52%; } .b { left: 52%; }
        .wait { position: absolute; inset: 0; display: grid; place-items: center; color: #fff; font: 12px system-ui, sans-serif;
          background: rgba(0,0,0,.45); opacity: 0; transition: opacity .2s; }
        .busy .wait { opacity: 1; }
      </style><div class="w"><div class="l"><canvas></canvas><div class="div"></div>
        <span class="tag a"></span><span class="tag b"></span><div class="wait"></div></div></div>`;
      this.w = sh.querySelector('.w'); this.l = sh.querySelector('.l'); this.cv = sh.querySelector('canvas');
      sh.querySelector('.a').textContent = t('loupeBefore');
      sh.querySelector('.b').textContent = t('loupeAfter');
      sh.querySelector('.wait').textContent = t('loupeWait');
      return el;
    },
    async show() {
      this.open = true;
      this.el ??= this.build();
      root.append(this.el);
      this.move();
      await this.shoot();
      if (!this.open) return;
      requestAnimationFrame(() => this.w.classList.add('on'));
    },
    close() {
      this.open = false;
      this.w?.classList.remove('on');
      setTimeout(() => { if (!this.open) this.el?.remove(); }, 280);
    },
    capture: () => api.runtime.sendMessage({ type: 'capture' }).then((r) => r?.url || null, () => null),
    async img(url) { const i = new Image(); i.src = url; await i.decode(); return i; },
    async shoot() {
      if (this.busy) return;
      this.busy = true;
      this.w.classList.add('busy');
      const vis = this.el.style.visibility; this.el.style.visibility = 'hidden';
      const wait = async () => { const d = 560 - (performance.now() - this.lastShot); if (d > 0) await sleep(d); this.lastShot = performance.now(); };
      // "before": the page as the browser draws it without Umbra's text changes
      const keep = { aa: AA.on, smart: Smart.on };
      AA.set(false); attr('data-umbra-smart', false);
      await frame(); await frame(); await sleep(40);
      await wait();
      const a = await this.capture();
      AA.set(keep.aa); attr('data-umbra-smart', keep.smart);
      await frame(); await frame(); await sleep(40);
      await wait();
      const b = await this.capture();
      this.el.style.visibility = vis;
      this.busy = false;
      this.w.classList.remove('busy');
      if (!a || !b) { this.close(); return; }
      [this.before, this.after] = await Promise.all([this.img(a), this.img(b)]);
      this.draw();
    },
    move(e) {
      if (e) { this.x = e.clientX; this.y = e.clientY; }
      if (!this.l) return;
      this.l.style.left = this.x + 'px'; this.l.style.top = this.y + 'px';
      this.draw();
    },
    draw() {
      if (!this.before || !this.after) return;
      const dpr = devicePixelRatio || 1, S = 260, cv = this.cv;
      if (cv.width !== S * dpr) { cv.width = S * dpr; cv.height = S * dpr; }
      const z = cfg.loupeZoom, ctx = cv.getContext('2d');
      const scale = this.before.naturalWidth / innerWidth;   // image px per CSS px
      const span = (S * dpr) / z;                            // image px shown across the loupe
      const sx = this.x * scale - span / 2, sy = this.y * scale - span / 2;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
      const half = cv.width / 2;
      const sim = cfg.loupeSim;
      for (const [im, x0] of [[this.before, 0], [this.after, half]]) {
        ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, half, cv.height); ctx.clip();
        if (sim === 'none') ctx.drawImage(im, sx, sy, span, span, 0, 0, cv.width, cv.height);
        else this.subpixels(ctx, im, sx, sy, span, cv.width / span, sim);
        ctx.restore();
      }
    },
    // Draw each screen pixel as the panel's own subpixels light up.
    subpixels(ctx, im, sx, sy, span, cell, sim) {
      const n = Math.ceil(span) + 1, x0 = Math.floor(sx), y0 = Math.floor(sy);
      const off = this.off ??= document.createElement('canvas');
      off.width = n; off.height = n;
      const o = off.getContext('2d', { willReadFrequently: true });
      o.clearRect(0, 0, n, n); o.drawImage(im, -x0, -y0);
      const d = o.getImageData(0, 0, n, n).data;
      const ox = (x0 - sx) * cell, oy = (y0 - sy) * cell;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const k = (j * n + i) * 4, r = d[k], g = d[k + 1], b = d[k + 2];
        const X = ox + i * cell, Y = oy + j * cell, q = cell;
        if (sim === 'rgb') {
          ctx.fillStyle = `rgb(${r},0,0)`; ctx.fillRect(X + q * .04, Y + q * .06, q * .28, q * .88);
          ctx.fillStyle = `rgb(0,${g},0)`; ctx.fillRect(X + q * .37, Y + q * .06, q * .28, q * .88);
          ctx.fillStyle = `rgb(0,0,${b})`; ctx.fillRect(X + q * .70, Y + q * .06, q * .28, q * .88);
        } else if (sim === 'woled') {     // LG WOLED: red, white, blue, green
          const w = Math.min(r, g, b);
          ctx.fillStyle = `rgb(${r},0,0)`; ctx.fillRect(X + q * .03, Y + q * .06, q * .2, q * .88);
          ctx.fillStyle = `rgb(${w},${w},${w})`; ctx.fillRect(X + q * .27, Y + q * .06, q * .2, q * .88);
          ctx.fillStyle = `rgb(0,0,${b})`; ctx.fillRect(X + q * .51, Y + q * .06, q * .2, q * .88);
          ctx.fillStyle = `rgb(0,${g},0)`; ctx.fillRect(X + q * .75, Y + q * .06, q * .2, q * .88);
        } else {                          // QD-OLED: green on top, red and blue below
          ctx.fillStyle = `rgb(0,${g},0)`; ctx.fillRect(X + q * .3, Y + q * .08, q * .4, q * .36);
          ctx.fillStyle = `rgb(${r},0,0)`; ctx.fillRect(X + q * .06, Y + q * .54, q * .38, q * .38);
          ctx.fillStyle = `rgb(0,0,${b})`; ctx.fillRect(X + q * .56, Y + q * .54, q * .38, q * .38);
        }
      }
    },
  };
  addEventListener('mousemove', (e) => { if (Loupe.open) Loupe.move(e); }, { passive: true, capture: true });
  let loupeScroll = 0;
  addEventListener('scroll', () => {
    if (!Loupe.open) return;
    clearTimeout(loupeScroll); loupeScroll = setTimeout(() => Loupe.open && Loupe.shoot(), 350);
  }, { passive: true, capture: true });
  addEventListener('resize', () => { if (Loupe.open) Loupe.shoot(); });

  // ---------- applying settings ----------
  function apply(next) {
    const prev = cfg;
    cfg = next;
    const on = (k) => cfg.enabled && cfg[k];
    change(() => {
      AA.set(on('text'));
      Smart.on !== on('smart') || !prev ? Smart.set(on('smart')) : Smart.vars();
      if (prev && prev.blackLevel !== cfg.blackLevel) Black.rescan();
      if (Black.on !== on('black')) Black.set(on('black'));
      if (TOP) Static.set(on('staticDim'));
      Watermarks.set(on('watermarks'));
      Cursor.set(on('cursor'));
    });
    Saver.set(on('saver'));
    if (Loupe.open && (!on('loupe'))) Loupe.close();
    else if (Loupe.open) Loupe.draw();
  }

  async function refresh() {
    const { cfg: g, sites } = await load();
    apply(effective(g, sites, host));
  }

  api.storage.onChanged.addListener((ch, area) => { if (alive() && area === 'sync' && (ch.cfg || ch.sites)) refresh(); });
  api.runtime.onMessage.addListener((msg, _s, reply) => {
    if (msg?.type === 'loupe' && TOP) { Loupe.toggle(); reply({ ok: true }); }
    if (msg?.type === 'ping') reply({ host, top: TOP });
    return false;
  });

  refresh().then(() => {
    const start = () => {
      mo.observe(root, { childList: true, subtree: true });
      const themeOpts = { attributes: true, attributeFilter: ['class', 'data-theme', 'dark', 'theme'] };
      themeMo.observe(root, themeOpts);
      if (document.body) themeMo.observe(document.body, themeOpts);
      if (cfg.enabled && (cfg.black || cfg.staticDim)) Scan.all();
      if (cfg.enabled && cfg.smart) Scan.text(document.body);
      AA.place();
      ready = true;
      requestAnimationFrame(() => requestAnimationFrame(liftCover));
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
  });
})();
