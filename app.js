// GhostClicker Download-Seite: passendes System erkennen, neueste Version von GitHub, Live-Rangliste.
const SB_URL = 'https://dturpxoagnqdjpcufboi.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0dXJweG9hZ25xZGpwY3VmYm9pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNTY5MDEsImV4cCI6MjExMTYzMjkwMX0.2rJlCHaxMngyG9LaLAccmHX8SpRwewkoxKXhv6rtnfo'; // öffentlicher Key – Daten nur über geprüfte Funktionen lesbar
let version = '1.3.0';
// Dateien liegen direkt auf dieser Seite (site/download/, per tools/sync-downloads.js) – keine Weiterleitung
const FILES = { 'win-x64.exe': 'GhostClicker-Windows-Setup.exe', 'portable.zip': 'GhostClicker-Windows-Portable.zip', 'mac-arm64.dmg': 'GhostClicker-Mac-AppleChip.dmg', 'mac-x64.dmg': 'GhostClicker-Mac-Intel.dmg' };
let SIZES = {}, VERS = {};
const DE = document.documentElement.lang === 'de';
const tr = (de, en) => (DE ? de : en);
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const file = (suffix) => FILES[suffix];
const url = (suffix) => `download/${FILES[suffix]}`;

// System erkennen: Windows / Mac (Apple-Chip oder Intel) → Knopf lädt direkt die richtige Datei
const ua = navigator.userAgent;
const touch = 'ontouchend' in document;
const os = /Windows/i.test(ua) ? 'win' : /Mac OS X|Macintosh/i.test(ua) && !touch ? 'mac' : /Android|iPhone|iPad|Mobile/i.test(ua) || touch ? 'mobile' : 'other';
let arch = 'arm';
function guessArch() {
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
    const r = gl ? gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) : '';
    if (/Intel|AMD|Radeon|NVIDIA/i.test(r)) arch = 'x64';
  } catch {}
}
if (os === 'mac') {
  guessArch();
  navigator.userAgentData?.getHighEntropyValues?.(['architecture']).then((h) => {
    if (h.architecture === 'x86') arch = 'x64'; else if (h.architecture === 'arm') arch = 'arm';
    wire();
  }).catch(() => {});
}
const mainAsset = () => (os === 'win' ? 'win-x64.exe' : os === 'mac' ? (arch === 'x64' ? 'mac-x64.dmg' : 'mac-arm64.dmg') : null);
const NAMES = { 'win-x64.exe': 'Windows', 'portable.zip': 'Windows Portable', 'mac-arm64.dmg': tr('Mac (Apple-Chip)', 'Mac (Apple silicon)'), 'mac-x64.dmg': 'Mac (Intel)' };

function wire() {
  $$('.dl').forEach((a) => { a.href = url(a.dataset.asset); a.setAttribute('download', ''); a.classList.toggle('mine', a.dataset.asset === mainAsset()); });
  $('#ver').textContent = 'v' + version;
  const main = $('#dlMain'), nav = $('#dlNav'), alt = $('#dlAlt'), m = mainAsset();
  if (m) {
    main.href = nav.href = url(m); main.setAttribute('download', ''); nav.setAttribute('download', '');
    $('#dlMainLbl').textContent = os === 'win' ? tr('Für Windows laden', 'Download for Windows') : tr('Für Mac laden', 'Download for Mac');
    $('#dlMainSub').textContent = `v${VERS[m] || version} · ${os === 'win' ? 'Installer · 64-' + tr('Bit', 'bit') : arch === 'x64' ? 'Intel' : tr('Apple-Chip', 'Apple silicon')} · ${SIZES[m] || 3} MB`;
    const others = os === 'win' ? ['portable.zip'] : [arch === 'x64' ? 'mac-arm64.dmg' : 'mac-x64.dmg'];
    alt.innerHTML = tr('Andere: ', 'Other: ') + others.map((o) => `<a href="${url(o)}" data-asset="${o}" download>${NAMES[o]}</a>`).join(' · ') + ` · <a href="#alle">${tr('alle Systeme', 'all systems')}</a>`;
  } else if (os === 'mobile') {
    $('#dlMainLbl').textContent = tr('Am PC laden', 'Get it on your PC'); $('#dlMainSub').textContent = tr('nur Windows & Mac', 'Windows & Mac only');
  }
}
wire();

// Nach dem Klick: kurze Anleitung für den ersten Start
const STEPS = {
  win: [
    [tr('Installer öffnen', 'Open the installer'), tr('Die geladene Datei in deinem Browser anklicken.', 'Click the downloaded file in your browser.')],
    [tr('Windows-Warnung?', 'Windows warning?'), tr('<b>Weitere Informationen</b> → <b>Trotzdem ausführen</b>. Nur beim ersten Mal.', '<b>More info</b> → <b>Run anyway</b>. Only the first time.')],
    [tr('Hotkey drücken', 'Press your hotkey'), tr('Fertig. Standard ist F6 – frei änderbar.', 'Done. Default is F6 – change it any time.')],
  ],
  mac: [
    [tr('In „Programme“ ziehen', 'Drag into Applications'), tr('.dmg öffnen und GhostClicker auf den Ordner ziehen.', 'Open the .dmg and drag GhostClicker onto the folder.')],
    [tr('„Nicht überprüft“?', '“Can’t be verified”?'), tr('<b>Systemeinstellungen → Datenschutz &amp; Sicherheit → Trotzdem öffnen</b>.', '<b>System Settings → Privacy &amp; Security → Open Anyway</b>.')],
    [tr('Klicks erlauben', 'Allow clicks'), tr('Bedienungshilfen einschalten – die App zeigt dir den Knopf.', 'Turn on Accessibility – the app shows you the button.')],
  ],
};
const sheet = $('#dlSheet');
function showSheet(asset) {
  const kind = asset.startsWith('mac') ? 'mac' : 'win';
  sheet.innerHTML = `<div class="ds-card" role="dialog" aria-modal="true" aria-labelledby="dsT">
    <button class="ds-x" aria-label="${tr('Schließen', 'Close')}">×</button>
    <div class="ds-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
    <h3 id="dsT">${tr('Download läuft', 'Your download started')}</h3>
    <p class="ds-file mono">${file(asset)}</p>
    <ol class="ds-steps">${STEPS[kind].map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
    <p class="ds-foot">${tr('Startet nicht?', 'Nothing happened?')} <a href="${url(asset)}" download>${tr('Nochmal laden', 'Try again')}</a> · <a href="#alle" class="ds-all">${tr('Andere Systeme', 'Other systems')}</a></p>
  </div>`;
  sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('on'));
}
const hideSheet = () => { sheet.classList.remove('on'); setTimeout(() => { sheet.hidden = true; }, 250); };
sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('.ds-x, .ds-all')) hideSheet(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) hideSheet(); });
// Jeder Datei-Link (Hero, Navi, Liste) lädt direkt – danach erscheint die Anleitung
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="download/"]');
  if (!a || sheet.contains(a)) return;
  const asset = a.dataset.asset || mainAsset();
  if (asset) setTimeout(() => showSheet(asset), 350);
});

// Version + Größen der Dateien auf dieser Seite
fetch('download/version.json').then((r) => (r.ok ? r.json() : null)).then((j) => {
  if (!j) return; version = j.version; for (const [k, f] of Object.entries(j.files)) { SIZES[k] = Math.max(1, Math.round(f.mb)); VERS[k] = f.version; } wire();
}).catch(() => {});

// Zähler (nur Summen pro Tag, keine IP, kein Cookie) + Ankündigungs-Leiste aus der Verwaltung
const hit = (kind, key) => fetch(`${SB_URL}/rest/v1/rpc/gc_hit`, { method: 'POST', keepalive: true, headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_kind: kind, p_key: key }) }).catch(() => {});
hit('view', DE ? 'de' : 'en');
// Besuche + Downloads öffentlich anzeigen (zählt hoch)
setTimeout(() => fetch(`${SB_URL}/rest/v1/rpc/gc_public_counts`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' }, body: '{}' })
  .then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j) return;
    const box = $('#counts'); box.hidden = false;
    const up = (el, to) => { const t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3); el.textContent = nf.format(Math.round(to * e)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
    up($('#cViews'), +j.views); up($('#cDl'), +j.downloads);
  }).catch(() => {}), 600);
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="download/"]'); if (a) hit('download', a.dataset.asset || mainAsset() || 'unknown'); });
fetch(`${SB_URL}/rest/v1/rpc/gc_site_public`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' }, body: '{}' })
  .then((r) => (r.ok ? r.json() : null)).then((j) => {
    const b = j && j.banner; const txt = b && b.on && (DE ? b.de : b.en || b.de); if (!txt) return;
    const bar = document.createElement(b.link ? 'a' : 'div'); bar.className = 'news-bar'; bar.textContent = txt;
    if (b.link && /^(https:\/\/|#|\/)/.test(b.link)) bar.href = b.link;
    document.body.prepend(bar); document.body.classList.add('has-news');
  }).catch(() => {});

// Rangliste
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const nf = new Intl.NumberFormat(DE ? 'de-DE' : 'en-US');
const fmt = (m, v) => {
  v = Number(v);
  if (m === 'clicks') return v >= 1e6 ? (DE ? (v / 1e6).toFixed(1).replace('.', ',') + ' Mio.' : (v / 1e6).toFixed(1) + 'M') : nf.format(v);
  const h = Math.floor(v / 3600), min = Math.floor((v % 3600) / 60);
  return h ? `${h} h ${String(min).padStart(2, '0')} min` : `${min} min`;
};
async function ranks(metric) {
  const list = $('#rk');
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/gc_top`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_metric: metric, p_limit: 10 }) });
    const top = r.ok ? await r.json() : [];
    list.innerHTML = top.length
      ? top.map((x) => `<li><span class="n">${x.rank}</span><span class="nm">${esc(x.name)}</span><span class="v">${fmt(metric, x.value)}</span></li>`).join('')
      : `<li class="rk-empty">${tr('Noch leer – lad GhostClicker und sei die Nummer 1.', 'Still empty – get GhostClicker and be number 1.')}</li>`;
  } catch { list.innerHTML = `<li class="rk-empty">${tr('Rangliste gerade nicht erreichbar.', 'Leaderboard is unreachable right now.')}</li>`; }
}
$('#rkSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#rkSeg button').forEach((x) => x.classList.toggle('on', x === b));
  ranks(b.dataset.m);
});
ranks('click_secs');

// sanft einblenden
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
$$('.strip, .row, .card, .ranks, .all, .faq').forEach((el) => { el.classList.add('rv'); io.observe(el); });
