// Umbra background: first-run page, the loupe shortcut, tab captures for the loupe,
// and the anti-flash stylesheet, which is registered only where it is on (so a page
// never gets the black cover if you turned anti-flash off).
if (typeof importScripts === 'function') importScripts('settings.js');
const { api, load, effective } = globalThis.Umbra;

api.runtime.onInstalled.addListener(async (d) => {
  if (d.reason === 'install') api.tabs.create({ url: api.runtime.getURL('src/options.html#welcome') });
  syncAntiflash();
  injectOpenTabs();
});

// Tabs that were already open when Umbra was installed or updated don't have its page script
// yet; add it so every feature (and the loupe shortcut) works without reloading them.
async function injectOpenTabs() {
  const tabs = await api.tabs.query({ url: ['http://*/*', 'https://*/*'] });
  for (const tab of tabs) {
    const target = { tabId: tab.id, allFrames: true };
    try {
      await api.scripting.insertCSS({ target, files: ['src/content.css'] });
      await api.scripting.executeScript({ target, files: ['src/settings.js', 'src/content.js'] });
    } catch { /* store pages, discarded tabs… */ }
  }
}
api.runtime.onStartup?.addListener(syncAntiflash);
api.storage.onChanged.addListener((ch, area) => { if (area === 'sync' && (ch.cfg || ch.sites)) syncAntiflash(); });

const AF_ID = 'umbra-antiflash';
const patterns = (host) => [`*://${host}/*`, `*://www.${host}/*`];

async function syncAntiflash() {
  try {
    const { cfg, sites } = await load();
    const on = (h) => { const e = effective(cfg, sites, h); return e.enabled && e.antiflash; };
    const globalOn = cfg.enabled && cfg.antiflash;
    const hosts = Object.keys(sites);
    const script = {
      id: AF_ID,
      css: [cfg.antiflashDarkOnly ? 'src/antiflash-dark.css' : 'src/antiflash.css'],
      runAt: 'document_start',
      allFrames: false,
      persistAcrossSessions: true,
    };
    if (globalOn) {
      script.matches = ['http://*/*', 'https://*/*'];
      const ex = hosts.filter((h) => !on(h)).flatMap(patterns);
      if (ex.length) script.excludeMatches = ex;
    } else {
      script.matches = hosts.filter(on).flatMap(patterns);
    }
    const existing = await api.scripting.getRegisteredContentScripts({ ids: [AF_ID] });
    if (existing.length) await api.scripting.unregisterContentScripts({ ids: [AF_ID] });
    if (script.matches.length) {
      // Firefox does not know persistAcrossSessions as an option in every version
      try { await api.scripting.registerContentScripts([script]); }
      catch { delete script.persistAcrossSessions; await api.scripting.registerContentScripts([script]); }
    }
  } catch (e) { console.warn('Umbra anti-flash:', e); }
}


api.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg?.type === 'capture' && sender.tab) {
    api.tabs.captureVisibleTab(sender.tab.windowId, { format: 'png' })
      .then((url) => reply({ url }), (e) => reply({ error: String(e?.message || e) }));
    return true;
  }
  if (msg?.type === 'openOptions') { api.runtime.openOptionsPage(); return false; }
  // the loupe shortcut pressed inside a frame: the loupe lives in the top page
  if (msg?.type === 'loupeFromFrame' && sender.tab) { api.tabs.sendMessage(sender.tab.id, { type: 'loupe' }, { frameId: 0 }).catch(() => {}); return false; }
  return false;
});
