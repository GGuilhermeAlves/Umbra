const { api, hostOf, saveGlobal, saveSite, effective } = globalThis.Umbra;
const { mount, t } = globalThis.UmbraUI;
const $ = (s) => document.querySelector(s);

for (const e of document.querySelectorAll('[data-i18n]')) e.textContent = t(e.dataset.i18n);

// Frosted "see-through" look: a blurred, live snapshot of the visible tab sits behind the popup
// (same as Glaux and Lampyris). Images only live in this popup's memory.
let baseId = null, lastUrl = '', fading = false;
function showShot(url, w) {
  if (url === lastUrl || fading) return;
  lastUrl = url;
  const nextId = baseId === 'shotA' ? 'shotB' : 'shotA';
  const next = $('#' + nextId), dpr = window.devicePixelRatio || 1;
  next.style.backgroundImage = `url(${url})`;
  next.style.backgroundSize = `${w / dpr}px auto`;
  next.style.backgroundPosition = 'right 16px top 0';
  next.className = 'shot incoming';
  void next.offsetWidth;
  fading = true;
  next.classList.add('in');
  setTimeout(() => {
    next.className = 'shot base';
    if (baseId) $('#' + baseId).className = 'shot';
    baseId = nextId; fading = false;
  }, 380);
}
async function captureBackdrop() {
  try {
    const url = await api.tabs.captureVisibleTab({ format: 'jpeg', quality: 45 });
    const img = new Image();
    img.onload = () => showShot(url, img.naturalWidth);
    img.src = url;
    return true;
  } catch { return false; }
}
captureBackdrop().then((ok) => { if (ok) setInterval(captureBackdrop, 700); });

(async () => {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  const host = hostOf(tab?.url || '');
  let scope = 'all';

  const ui = mount($('#cards'), {
    where: 'popup',
    getScope: () => (scope === 'site' ? host : null),
    onAction: async (id) => {
      if (id === 'calibrate') { api.tabs.create({ url: api.runtime.getURL('src/options.html#calibrate') }); window.close(); }
      if (id === 'openLoupe') {
        try { await api.tabs.sendMessage(tab.id, { type: 'loupe' }, { frameId: 0 }); window.close(); }
        catch { $('[data-action=openLoupe]').textContent = t('loupeNoPage'); }
      }
    },
    onPaint: (view, h, sites) => {
      $('#enabled').checked = !!view.enabled;
      $('#cards').classList.toggle('off', !view.enabled);
      const siteOn = effective(ui.get().cfg, sites, host).enabled;
      $('#status').textContent = !host ? t('statusNoSite')
        : !ui.get().cfg.enabled ? t('statusOff') : siteOn ? t('statusOn', [host]) : t('statusSiteOff', [host]);
      $('#resetSite').hidden = !(host && sites[host]);
    },
  });

  // scope: all sites / this site
  const paintScope = () => {
    for (const b of $('#scope').children) b.classList.toggle('on', b.dataset.v === scope);
    $('#scopeBox').classList.toggle('site', scope === 'site');
  };
  if (host) {
    $('#scopeSite').textContent = host;
    $('#scopeHint').textContent = t('scopeHint', [host]);
    $('#scope').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      scope = b.dataset.v; paintScope(); ui.paint();
    });
  } else $('#scopeBox').hidden = true;
  paintScope();

  $('#enabled').addEventListener('change', (e) => {
    if (scope === 'site') saveSite(host, { enabled: e.target.checked }); else saveGlobal({ enabled: e.target.checked });
  });
  $('#resetSite').addEventListener('click', () => ui.reset(host));
  $('#more').addEventListener('click', () => { api.runtime.openOptionsPage(); window.close(); });

  await ui.reload();
})();
