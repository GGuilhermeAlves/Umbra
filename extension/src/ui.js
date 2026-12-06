// The feature list, shared by the popup and the options page. Each card has its own switch;
// its settings slide open below it while it is on. Every setting has a ↺ button that appears
// when it differs from the default (or, for a single site, from your setting for all sites).
(() => {
  const { api, DEFAULTS, SITE_KEYS, load, effective, saveGlobal, saveSite, resetSite, comboOf, comboLabel } = globalThis.Umbra;
  const t = (k, s) => api.i18n.getMessage(k, s) || k;

  const px = (v) => String(+(v / 100).toFixed(2)) + ' px';
  const pct = (v) => v + '%';
  const SCHEMA = [
    { key: 'text', icon: 'Aa', children: [
      { type: 'switch', key: 'smart', hint: true },
      { type: 'range', key: 'darkWeight', min: 0, max: 60, step: 5, fmt: px, dep: 'smart' },
      { type: 'range', key: 'lightWeight', min: 0, max: 40, step: 4, fmt: px, dep: 'smart' },
      { type: 'range', key: 'lightDim', min: 0, max: 30, step: 2, fmt: pct, dep: 'smart' },
      { type: 'button', id: 'calibrate', where: 'popup' },
    ] },
    { key: 'black', icon: '◉', children: [
      { type: 'range', key: 'blackLevel', min: 16, max: 80, step: 2, fmt: (v) => `<i class="sw" style="background:rgb(${v},${v},${v})"></i>`, hint: true },
    ] },
    { key: 'staticDim', icon: '▭', children: [{ type: 'range', key: 'staticAmount', min: 5, max: 40, step: 5, fmt: pct }] },
    { key: 'watermarks', icon: '◩', children: [{ type: 'range', key: 'watermarkOpacity', min: 0, max: 60, step: 5, fmt: pct }] },
    { key: 'saver', icon: '◐', children: [{ type: 'range', key: 'saverMinutes', min: 1, max: 30, step: 1, fmt: (v) => t('unitMin', [String(v)]) }] },
    { key: 'cursor', icon: '➚', children: [{ type: 'range', key: 'cursorSeconds', min: 1, max: 10, step: 1, fmt: (v) => t('unitSec', [String(v)]) }] },
    { key: 'antiflash', icon: '✦', children: [{ type: 'switch', key: 'antiflashDarkOnly', global: true }] },
    { key: 'loupe', icon: '⌕', children: [
      { type: 'button', id: 'openLoupe', where: 'popup' },
      { type: 'keys', key: 'loupeKey', global: true },
      { type: 'seg', key: 'loupeZoom', global: true, opts: [4, 8, 12, 16], label: (v) => v + '×' },
      { type: 'seg', key: 'loupeSim', global: true, opts: ['none', 'rgb', 'woled', 'qdoled'], label: (v) => t('sim_' + v), hint: true },
    ] },
    { key: 'fade', icon: '≈', global: true, children: [{ type: 'range', key: 'fadeMs', min: 150, max: 1000, step: 50, fmt: (v) => t('unitMs', [String(v)]) }] },
  ];

  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const sw = (id) => { const l = el('label', 'switch'); l.innerHTML = `<input type="checkbox" data-key="${id}"><span></span>`; return l; };
  const resetBtn = (k) => { const b = el('button', 'reset', '↺'); b.type = 'button'; b.dataset.reset = k; b.title = t('resetOne'); b.setAttribute('aria-label', t('resetOne')); return b; };

  // mount(container, { where: 'popup'|'options', getScope: () => host|null, onAction(id), onPaint() })
  function mount(box, opts) {
    const cards = [];
    for (const f of SCHEMA) {
      const card = el('section', 'card');
      card.dataset.key = f.key;
      if (f.global) card.dataset.global = '1';
      const head = el('div', 'head');
      head.innerHTML = `<span class="ic">${f.icon}</span><div class="tx"><div class="ti"></div><small></small></div>`;
      head.querySelector('.ti').textContent = t('f_' + f.key);
      head.querySelector('small').textContent = t('f_' + f.key + '_d');
      head.append(resetBtn(f.key), sw(f.key));
      const body = el('div', 'body'); const inner = el('div', 'inner'); body.append(inner);
      for (const c of f.children) {
        if (c.where && c.where !== opts.where) continue;
        let row;
        if (c.type === 'switch') {
          row = el('div', 'opt sw-row');
          row.innerHTML = `<div class="grow"><div class="lb"></div>${c.hint ? '<small></small>' : ''}</div>`;
          row.querySelector('.lb').textContent = t('o_' + c.key);
          if (c.hint) row.querySelector('small').textContent = t('o_' + c.key + '_d');
          row.append(resetBtn(c.key), sw(c.key));
        } else if (c.type === 'range') {
          row = el('div', 'opt range');
          row.innerHTML = `<div class="rl"><span class="lb"></span><span class="val"></span></div>
            <input type="range" min="${c.min}" max="${c.max}" step="${c.step}" data-key="${c.key}">${c.hint ? '<small></small>' : ''}`;
          row.querySelector('.lb').textContent = t('o_' + c.key);
          row.querySelector('.rl').append(resetBtn(c.key));
          if (c.hint) row.querySelector('small').textContent = t('o_' + c.key + '_d');
          row._fmt = c.fmt;
        } else if (c.type === 'seg') {
          row = el('div', 'opt');
          row.innerHTML = `<div class="rl"><span class="lb"></span></div><div class="seg" data-key="${c.key}"></div>${c.hint ? '<small></small>' : ''}`;
          row.querySelector('.lb').textContent = t('o_' + c.key);
          row.querySelector('.rl').append(resetBtn(c.key));
          if (c.hint) row.querySelector('small').textContent = t('o_' + c.key + '_d');
          for (const v of c.opts) { const b = el('button'); b.type = 'button'; b.dataset.v = String(v); b.textContent = c.label(v); row.querySelector('.seg').append(b); }
          row._num = typeof c.opts[0] === 'number';
        } else if (c.type === 'keys') {
          row = el('div', 'opt sw-row');
          row.innerHTML = `<div class="grow"><div class="lb"></div><small></small></div><button type="button" class="keycap" data-keys="${c.key}"></button>`;
          row.querySelector('.lb').textContent = t('o_' + c.key);
          row.querySelector('small').textContent = t('o_' + c.key + '_d');
          row.insertBefore(resetBtn(c.key), row.querySelector('.keycap'));
        } else if (c.type === 'button') {
          row = el('div', 'opt');
          const b = el('button', 'btn'); b.type = 'button'; b.textContent = t('b_' + c.id); b.dataset.action = c.id;
          row.append(b);
        }
        if (c.dep) row.dataset.dep = c.dep;
        if (c.global) row.dataset.global = '1';
        inner.append(row);
      }
      card.append(head, body);
      box.append(card);
      cards.push(card);
    }

    let cfg = null, sites = null, view = null, recording = null;
    const scope = () => opts.getScope?.() || null;
    const isGlobalKey = (k) => !SITE_KEYS.includes(k);
    // what ↺ goes back to: the default, or for one site the value for all sites
    const baseOf = (k) => (scope() && !isGlobalKey(k) ? cfg[k] : DEFAULTS[k]);

    function paintRange(input) {
      const row = input.closest('.range');
      const v = +input.value, p = ((v - input.min) / (input.max - input.min)) * 100;
      input.style.setProperty('--p', p + '%');
      row.querySelector('.val').innerHTML = row._fmt(v);
    }

    function paint() {
      const host = scope();
      view = host ? effective(cfg, sites, host) : cfg;
      box.classList.toggle('site-scope', !!host);
      for (const card of cards) {
        const k = card.dataset.key;
        const on = !!view[k];
        card.querySelector(`.head input[data-key="${k}"]`).checked = on;
        card.classList.toggle('open', on);
        card.classList.toggle('locked', !!host && isGlobalKey(k));
        card.classList.toggle('changed', !!host && !!sites[host] && k in sites[host]);
      }
      for (const input of box.querySelectorAll('.inner input[type=checkbox]')) input.checked = !!view[input.dataset.key];
      for (const input of box.querySelectorAll('input[type=range]')) { if (document.activeElement !== input) input.value = view[input.dataset.key]; paintRange(input); }
      for (const seg of box.querySelectorAll('.seg')) {
        for (const b of seg.children) b.classList.toggle('on', b.dataset.v === String(view[seg.dataset.key]));
      }
      for (const kc of box.querySelectorAll('.keycap')) {
        if (recording === kc) continue;
        kc.textContent = view[kc.dataset.keys] ? comboLabel(view[kc.dataset.keys]) : t('keysNone');
      }
      for (const b of box.querySelectorAll('.reset')) b.classList.toggle('show', view[b.dataset.reset] !== baseOf(b.dataset.reset));
      for (const row of box.querySelectorAll('[data-dep]')) row.classList.toggle('dim', !view[row.dataset.dep]);
      for (const row of box.querySelectorAll('.opt[data-global]')) row.classList.toggle('locked', !!host);
      opts.onPaint?.(view, host, sites);
    }

    // Writes are throttled: storage.sync allows about two per second.
    let pend = {}, timer = 0;
    function flush() {
      timer = 0;
      const patch = pend; pend = {};
      const host = scope();
      const site = {}, glob = {};
      for (const [k, v] of Object.entries(patch)) (host && !isGlobalKey(k) ? site : glob)[k] = v;
      if (Object.keys(glob).length) saveGlobal(glob);
      if (host && Object.keys(site).length) saveSite(host, site);
    }
    function set(k, v, now) {
      pend[k] = v;
      const host = scope();   // update the view at once so the controls feel instant
      if (host && !isGlobalKey(k)) {
        const entry = { ...(sites[host] || {}), [k]: v };
        if (v === cfg[k]) delete entry[k];
        if (Object.keys(entry).length) sites[host] = entry; else delete sites[host];
      } else cfg[k] = v;
      paint();
      if (now) { clearTimeout(timer); flush(); } else if (!timer) timer = setTimeout(flush, 350);
    }

    function record(kc) {
      if (recording) return;
      recording = kc;
      kc.classList.add('rec'); kc.textContent = t('keysPress');
      const done = (combo) => {
        removeEventListener('keydown', onKey, true);
        recording = null; kc.classList.remove('rec');
        if (combo !== undefined) set(kc.dataset.keys, combo, true); else paint();
      };
      const onKey = (e) => {
        e.preventDefault(); e.stopPropagation();
        if (e.key === 'Escape') return done();
        if (e.key === 'Backspace' || e.key === 'Delete') return done('');
        const c = comboOf(e);
        if (!c) return;   // only a modifier so far
        if (!/Ctrl|Alt|Meta/.test(c) && !/^F\d+$/.test(e.code)) { kc.textContent = t('keysNeedMod'); return; }
        done(c);
      };
      addEventListener('keydown', onKey, true);
      kc.addEventListener('blur', () => recording === kc && done(), { once: true });
    }

    box.addEventListener('change', (e) => {
      const i = e.target;
      if (i.type === 'checkbox') set(i.dataset.key, i.checked, true);
      if (i.type === 'range') set(i.dataset.key, +i.value, true);
    });
    box.addEventListener('input', (e) => { if (e.target.type === 'range') { paintRange(e.target); set(e.target.dataset.key, +e.target.value); } });
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.reset) { b.classList.add('spin'); setTimeout(() => b.classList.remove('spin'), 450); set(b.dataset.reset, baseOf(b.dataset.reset), true); return; }
      if (b.dataset.keys) { record(b); return; }
      const seg = b.closest('.seg');
      if (seg) { const row = seg.closest('.opt'); set(seg.dataset.key, row._num ? +b.dataset.v : b.dataset.v, true); return; }
      if (b.dataset.action) opts.onAction?.(b.dataset.action);
    });

    async function reload() { ({ cfg, sites } = await load()); paint(); }
    api.storage.onChanged.addListener((ch, area) => { if (area === 'sync' && !timer && !Object.keys(pend).length) reload(); });
    return {
      reload, paint,
      reset: async (host) => { await resetSite(host); await reload(); },
      resetAll: async () => { await api.storage.sync.set({ cfg: { calibrated: true } }); await reload(); },
      get: () => ({ cfg, sites, view }),
    };
  }

  globalThis.UmbraUI = { SCHEMA, mount, t };
})();
