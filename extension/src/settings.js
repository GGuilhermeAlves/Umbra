// Shared by the content scripts, the popup, the options page and the background.
// Global settings live in storage.sync under "cfg"; per-site overrides under "sites"
// ({ "example.com": { black: false, ... } }). A site entry only holds what differs.
(() => {
  const api = globalThis.browser ?? globalThis.chrome;

  // Out of the box only the text fringing fix and smart contrast are on; everything else
  // waits for the user to switch it on.
  const DEFAULTS = {
    enabled: true,
    // transitions
    fade: true, fadeMs: 450,
    // 1. sharp text
    text: true,            // grey text smoothing instead of coloured edges
    smart: true,           // smart contrast (light vs dark text)
    darkWeight: 20,        // extra thickness for dark text, in 1/100 px
    lightWeight: 0,        // extra thickness for light text, in 1/100 px
    lightDim: 8,           // % less brightness for light text
    // 2. true black
    black: false,
    blackLevel: 40,        // how dark (0-255, brightest channel) still counts as "almost black"
    // 3. burn-in care
    staticDim: false, staticAmount: 15,     // % darker for fixed headers/sidebars
    watermarks: false, watermarkOpacity: 15, // % opacity left on video logos
    saver: false, saverMinutes: 5,
    // 4. idle cursor
    cursor: false, cursorSeconds: 3,
    // 5. anti-flash
    antiflash: false, antiflashDarkOnly: true,
    // 6. loupe
    loupe: false, loupeKey: 'Alt+Shift+KeyU', loupeZoom: 8, loupeSim: 'none', // none | rgb | woled | qdoled
    // first run
    calibrated: false,
  };

  // Keys that may be set per site (everything that changes a page).
  const SITE_KEYS = ['enabled', 'text', 'smart', 'darkWeight', 'lightWeight', 'lightDim', 'black', 'blackLevel',
    'staticDim', 'staticAmount', 'watermarks', 'watermarkOpacity', 'saver', 'saverMinutes', 'cursor', 'cursorSeconds',
    'antiflash', 'loupe'];

  const hostOf = (url) => {
    try {
      const u = new URL(url);
      return /^https?:$/.test(u.protocol) ? u.hostname.replace(/^www\./, '') : '';
    } catch { return ''; }
  };

  async function load() {
    const got = await api.storage.sync.get({ cfg: {}, sites: {} });
    return { cfg: { ...DEFAULTS, ...got.cfg }, sites: got.sites || {} };
  }

  function effective(cfg, sites, host) {
    return { ...cfg, ...(host && sites[host] ? sites[host] : {}) };
  }

  async function saveGlobal(patch) {
    const { cfg } = await load();
    const next = { ...cfg, ...patch };
    // only store what differs from the defaults, to stay far from the sync quota
    const slim = {};
    for (const k of Object.keys(next)) if (next[k] !== DEFAULTS[k]) slim[k] = next[k];
    await api.storage.sync.set({ cfg: slim });
  }

  async function saveSite(host, patch) {
    const { cfg, sites } = await load();
    const entry = { ...(sites[host] || {}), ...patch };
    for (const k of Object.keys(entry)) if (entry[k] === cfg[k] || !SITE_KEYS.includes(k)) delete entry[k];
    if (Object.keys(entry).length) sites[host] = entry; else delete sites[host];
    await api.storage.sync.set({ sites });
  }

  async function resetSite(host) {
    const { sites } = await load();
    delete sites[host];
    await api.storage.sync.set({ sites });
  }

  // Shortcuts are stored as "Ctrl+Alt+Shift+Meta+<KeyboardEvent.code>" (the code keeps working
  // whatever the keyboard layout, and with Alt held on layouts where Alt changes the letter).
  const comboOf = (e) => {
    if (['Control', 'Alt', 'Shift', 'Meta', 'AltGraph'].includes(e.key)) return '';
    return [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Meta', e.code].filter(Boolean).join('+');
  };
  const comboLabel = (c, mac = /Mac|iPhone|iPad/.test(navigator.platform)) => (c || '').split('+').map((p) => {
    if (mac) p = { Ctrl: '⌃', Alt: '⌥', Shift: '⇧', Meta: '⌘' }[p] || p;
    else if (p === 'Meta') p = 'Win';
    return p.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ');
  }).join(mac ? '' : '+');

  globalThis.Umbra = { comboOf, comboLabel, api, DEFAULTS, SITE_KEYS, hostOf, load, effective, saveGlobal, saveSite, resetSite };
})();
