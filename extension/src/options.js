const { api, load, saveGlobal, resetSite } = globalThis.Umbra;
const { mount, t } = globalThis.UmbraUI;
const $ = (s) => document.querySelector(s);
const FF = /Firefox\//.test(navigator.userAgent);

for (const e of document.querySelectorAll('[data-i18n]')) e.textContent = t(e.dataset.i18n);
document.documentElement.lang = api.i18n.getUILanguage();

// This page shows the calibration samples, so it uses the same grey text smoothing as the pages.
function textMode(on) {
  if (FF) document.documentElement.toggleAttribute('data-umbra-ffaa', on);
  else $('#aa').hidden = !on;
}

const ui = mount($('#cards'), { where: 'options', onPaint: (view, _h, sites) => { textMode(view.enabled && view.text); paintSites(sites); } });

// ---------- sites with their own settings ----------
function paintSites(sites) {
  const ul = $('#sites');
  const hosts = Object.keys(sites).sort();
  const have = [...ul.querySelectorAll('li[data-host]')].map((li) => li.dataset.host);
  if (hosts.join() === have.join() && hosts.length) {
    for (const li of ul.children) li.querySelector('small').textContent = describe(sites[li.dataset.host]);
    return;
  }
  ul.textContent = '';
  if (!hosts.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = t('sitesEmpty'); ul.append(li); return; }
  for (const h of hosts) {
    const li = document.createElement('li'); li.dataset.host = h;
    li.innerHTML = '<div><div class="h"></div><small></small></div><button type="button" class="link"></button>';
    li.querySelector('.h').textContent = h;
    li.querySelector('small').textContent = describe(sites[h]);
    const b = li.querySelector('button'); b.textContent = t('resetSite');
    b.addEventListener('click', () => { li.classList.add('bye'); setTimeout(() => { resetSite(h); }, 300); });
    ul.append(li);
  }
}
function describe(entry) {
  if (entry.enabled === false) return t('siteAllOff');
  return Object.keys(entry).map((k) => {
    const name = t('f_' + k) !== 'f_' + k ? t('f_' + k) : t('o_' + k);
    return typeof entry[k] === 'boolean' ? `${name}: ${entry[k] ? t('on') : t('off')}` : `${name}: ${entry[k]}`;
  }).join(' · ');
}

$('#resetAll').addEventListener('click', async () => {
  if (!confirmReset()) return;
  await ui.resetAll();
});
let armed = 0;
function confirmReset() {   // two clicks instead of a browser dialog
  const b = $('#resetAll');
  if (Date.now() - armed < 3000) { b.textContent = t('resetAll'); armed = 0; return true; }
  armed = Date.now(); b.textContent = t('resetAllConfirm');
  setTimeout(() => { if (armed && Date.now() - armed >= 3000) { b.textContent = t('resetAll'); armed = 0; } }, 3100);
  return false;
}

// ---------- calibration: always before → after ----------
// Each round shows your text as it is now next to how it would look, with the options below.
// Hovering an option previews it; Back and Next move between rounds; nothing is saved until Apply.
const ROUNDS = [
  { key: 'darkWeight', vals: [0, 15, 30, 45], light: false, title: 'cal1', hint: 'cal1d' },
  { key: 'lightWeight', vals: [0, 8, 16, 24], light: true, title: 'cal2', hint: 'cal2d' },
  { key: 'lightDim', vals: [0, 8, 16, 24], light: true, title: 'cal3', hint: 'cal3d' },
];
const fmtVal = (k, v) => (k === 'lightDim' ? v + '%' : String(+(v / 100).toFixed(2)) + ' px');
let picks = {}, round = 0, current = null;

function look(vals, light) {
  if (!light) return `background:#f5f5f5;color:#161616;-webkit-text-stroke-width:${vals.darkWeight / 100}px`;
  const c = Math.round(236 * (1 - vals.lightDim / 100));
  return `background:#000;color:rgb(${c},${c},${c});-webkit-text-stroke-width:${vals.lightWeight / 100}px`;
}
const chosen = (over = {}) => ({ ...current, ...picks, ...over });

function compareHTML() {
  return `<div class="compare"><figure class="pane"><figcaption></figcaption><div class="sample"><p></p></div></figure>
    <div class="arrow" aria-hidden="true">→</div>
    <figure class="pane after"><figcaption></figcaption><div class="sample"><p></p></div></figure></div>`;
}
function fillCompare(box, light, after) {
  const [a, b] = box.querySelectorAll('.pane');
  a.querySelector('figcaption').textContent = t('calNow');
  b.querySelector('figcaption').textContent = t('calAfter');
  a.querySelector('.sample').style.cssText = look(current, light);
  b.querySelector('.sample').style.cssText = look(after, light);
  for (const p of box.querySelectorAll('.sample p')) p.textContent = t('calSample');
}

function render(dir = 0) {
  const stage = $('#stage');
  document.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i <= Math.min(round, ROUNDS.length)));
  const step = document.createElement('div');
  step.className = 'step' + (dir > 0 ? ' in' : dir < 0 ? ' in-back' : '');
  const nav = (nextLabel, primary) => `<div class="nav"><button type="button" class="btn back"${round === 0 ? ' disabled' : ''}>← ${t('calBack')}</button>
    <button type="button" class="btn next${primary ? ' primary' : ''}">${nextLabel}</button></div>`;

  if (round < ROUNDS.length) {
    const r = ROUNDS[round];
    step.innerHTML = `<h3></h3><p class="hint"></p>${compareHTML()}<div class="pick-label"></div><div class="tiles"></div>${nav(t('calNext') + ' →', true)}`;
    step.querySelector('h3').textContent = t(r.title);
    step.querySelector('.hint').textContent = t(r.hint);
    step.querySelector('.pick-label').textContent = t('calPick');
    const cmp = step.querySelector('.compare');
    const show = (v) => fillCompare(cmp, r.light, chosen(v === undefined ? {} : { [r.key]: v }));
    show();
    const sel = picks[r.key] ?? current[r.key];
    // your current value is always one of the options
    const vals = r.vals.includes(current[r.key]) ? r.vals : [...r.vals, current[r.key]].sort((x, y) => x - y);
    vals.forEach((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile' + (r.light ? '' : ' light-bg') + (v === sel ? ' pick' : '');
      b.style.cssText = look(chosen({ [r.key]: v }), r.light);
      b.innerHTML = `<span class="tag"><b>${'ABCDE'[i]}</b> <i></i></span><p>Aa Bb Gg</p>`;
      b.querySelector('i').textContent = fmtVal(r.key, v) + (v === current[r.key] ? ' · ' + t('calCurrent') : '');
      b.addEventListener('mouseenter', () => show(v));
      b.addEventListener('focus', () => show(v));
      b.addEventListener('click', () => {
        picks[r.key] = v;
        step.querySelectorAll('.tile').forEach((x) => x.classList.toggle('pick', x === b));
        show();
      });
      step.querySelector('.tiles').append(b);
    });
    step.querySelector('.tiles').addEventListener('mouseleave', () => show());
  } else if (round === ROUNDS.length) {
    step.innerHTML = `<h3></h3><p class="hint"></p><div class="sum"></div><div class="sum"></div>${nav(t('calApply'), true)}`;
    step.querySelector('h3').textContent = t('calReview');
    step.querySelector('.hint').textContent = t('calReviewText');
    const [s1, s2] = step.querySelectorAll('.sum');
    s1.innerHTML = compareHTML(); fillCompare(s1, false, chosen());
    s2.innerHTML = compareHTML(); fillCompare(s2, true, chosen());
  } else {
    step.innerHTML = `<div class="done"><div class="big">◐</div><h3></h3><p></p><div class="actions">
      <button type="button" class="btn" id="again"></button><button type="button" class="btn primary" id="toFeatures"></button></div></div>`;
    step.querySelector('h3').textContent = t('calDone');
    step.querySelector('p').textContent = t('calDoneText');
    step.querySelector('#again').textContent = t('calAgain');
    step.querySelector('#toFeatures').textContent = t('calSeeFeatures');
    step.querySelector('#again').addEventListener('click', () => startCalibration(-1));
    step.querySelector('#toFeatures').addEventListener('click', () => $('#cards').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
  step.querySelector('.back')?.addEventListener('click', () => { round--; render(-1); });
  step.querySelector('.next')?.addEventListener('click', async () => {
    if (round === ROUNDS.length) {
      await saveGlobal({ ...chosen(), smart: true, text: true, calibrated: true });
      hideWelcome();
    }
    round++; render(1);
  });

  const old = stage.firstElementChild;
  if (old && dir) {
    stage.style.height = stage.offsetHeight + 'px';
    old.classList.add(dir > 0 ? 'out' : 'out-back');
    setTimeout(() => {
      old.remove(); stage.append(step);
      stage.style.height = step.offsetHeight + 'px';
      requestAnimationFrame(() => requestAnimationFrame(() => step.classList.remove('in', 'in-back')));
      setTimeout(() => { stage.style.height = ''; }, 420);
    }, 280);
  } else { stage.textContent = ''; stage.append(step); }
}

async function startCalibration(dir = 0) {
  const { cfg } = await load();
  // "now" is how your text looks today; with smart contrast off there is no extra weight or dimming
  current = cfg.smart ? { darkWeight: cfg.darkWeight, lightWeight: cfg.lightWeight, lightDim: cfg.lightDim } : { darkWeight: 0, lightWeight: 0, lightDim: 0 };
  picks = {}; round = 0;
  render(dir);
}

function hideWelcome() {
  const w = $('#welcome');
  if (w.hidden) return;
  w.style.overflow = 'hidden'; w.style.height = w.offsetHeight + 'px';
  w.style.transition = 'opacity .35s ease, transform .35s ease, height .45s ease .2s, padding .45s ease .2s, margin .45s ease .2s';
  requestAnimationFrame(() => { w.style.opacity = '0'; w.style.transform = 'translateY(-6px)'; w.style.height = '0'; w.style.paddingTop = w.style.paddingBottom = '0'; w.style.marginBottom = '0'; });
  setTimeout(() => { w.hidden = true; }, 700);
}

(async () => {
  await ui.reload();
  const { cfg } = await load();
  if (location.hash === '#welcome' || !cfg.calibrated) {
    $('#welcome').hidden = false;
    $('#goCal').addEventListener('click', () => $('#calibrate').scrollIntoView({ behavior: 'smooth', block: 'start' }));
    $('#skipCal').addEventListener('click', async () => { await saveGlobal({ calibrated: true }); hideWelcome(); });
  }
  await startCalibration();
  if (location.hash === '#calibrate') setTimeout(() => $('#calibrate').scrollIntoView({ behavior: 'smooth' }), 200);
})();
