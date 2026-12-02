// Verwaltung von ghostclicker.at – Logik (eigene Datei → strenge Content-Security-Policy)
const SB_URL = 'https://dturpxoagnqdjpcufboi.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0dXJweG9hZ25xZGpwY3VmYm9pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNTY5MDEsImV4cCI6MjExMTYzMjkwMX0.2rJlCHaxMngyG9LaLAccmHX8SpRwewkoxKXhv6rtnfo'; // öffentlicher Key – alles läuft über geprüfte Funktionen
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const nf = new Intl.NumberFormat('de-DE');
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
let TOKEN = sessionStorage.getItem('gcAdmin') || '';

async function rpc(fn, args = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(r.status === 404 ? 'Verwaltung ist noch nicht eingerichtet (tools/Verwaltung-einrichten.command)' : `Server ${r.status}`);
  const j = await r.json();
  if (j && j.error === 'auth') { logout(true); throw new Error('Anmeldung abgelaufen'); }
  return j;
}
function toast(t, kind = 'ok') { const el = $('#toast'); el.textContent = t; el.className = `toast on ${kind}`; clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }
const dur = (s) => { s = +s; const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`; };

// ── Anmeldung: Geist schläft, blinzelt beim Tippen, schüttelt bei falschem Passwort den Kopf ──
const login = $('#login');
$('#pw').addEventListener('input', (e) => login.classList.toggle('peek', !!e.target.value));
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pw = $('#pw').value; if (!pw) return;
  $('#msg').textContent = '';
  try {
    const r = await rpc('gc_admin_login', { p_pw: pw });
    if (!r.ok) {
      login.classList.remove('nope'); void login.offsetWidth; login.classList.add('nope');
      $('#msg').textContent = r.error === 'locked' ? 'Zu viele Versuche – in 15 Minuten nochmal.' : 'Falsches Passwort.';
      $('#pw').select(); return;
    }
    TOKEN = r.token; sessionStorage.setItem('gcAdmin', TOKEN); $('#pw').value = '';
    login.classList.add('awake');
    setTimeout(() => openApp(true), 550);
  } catch (err) { $('#msg').textContent = err.message; }
});
function openApp(anim) {
  $('#app').hidden = false; load();
  if (!anim) { login.hidden = true; return; }
  login.classList.add('out'); const t0 = performance.now(), R = Math.hypot(innerWidth, innerHeight);
  const step = (t) => { const k = Math.min(1, (t - t0) / 650), e = k * k * (3 - 2 * k); login.style.setProperty('--r', `${e * R}px`); if (k < 1) requestAnimationFrame(step); else login.hidden = true; };
  requestAnimationFrame(step);
}
async function logout(silent) {
  if (TOKEN && !silent) try { await rpc('gc_admin_logout', { p_token: TOKEN }); } catch { /* egal */ }
  TOKEN = ''; sessionStorage.removeItem('gcAdmin');
  login.hidden = false; login.classList.remove('awake', 'peek', 'out'); login.style.removeProperty('--r'); $('#app').hidden = true; $('#pw').focus();
}
$('#logout').onclick = () => logout();

// ── Navigation ──
$$('.nav').forEach((b) => b.onclick = () => {
  $$('.nav').forEach((x) => x.classList.toggle('on', x === b));
  $$('.page').forEach((p) => p.classList.toggle('on', p.id === 'p-' + b.dataset.p));
  if (b.dataset.p === 'rank') players();
});
$$('[data-reload]').forEach((b) => b.onclick = () => load());

// ── Daten ──
const FILE_NAMES = { 'win-x64.exe': 'Windows · Installer', 'portable.zip': 'Windows · Portable', 'mac-arm64.dmg': 'Mac · Apple-Chip', 'mac-x64.dmg': 'Mac · Intel' };
const PAGE_NAMES = { en: 'Startseite (Englisch)', de: 'Startseite (Deutsch)', impressum: 'Impressum', datenschutz: 'Datenschutz', nutzung: 'Nutzung & Lizenz' };
let banner = { on: false, de: '', en: '', link: '' }, lastDays = null;
async function load() {
  try {
    const o = await rpc('gc_admin_overview', { p_token: TOKEN }); if (!o.ok) return;
    const days = o.days, today = days[days.length - 1] || { views: 0, downloads: 0 };
    const sum = (a, k) => a.reduce((s, d) => s + +d[k], 0);
    $('#kToday').textContent = nf.format(today.views);
    $('#kWeek').textContent = `${nf.format(sum(days.slice(-7), 'views'))} in 7 Tagen · ${nf.format(o.totals.views)} gesamt`;
    $('#kDl').textContent = nf.format(o.totals.downloads);
    $('#kDlWeek').textContent = `${nf.format(sum(days.slice(-7), 'downloads'))} in 7 Tagen`;
    $('#kPl').textContent = nf.format(o.totals.players);
    $('#kBan').textContent = o.totals.banned ? `${o.totals.banned} gesperrt` : 'niemand gesperrt';
    $('#kClicks').textContent = nf.format(o.totals.clicks);
    lastDays = days; chart(days);
    barsInto('#pages', o.pages, PAGE_NAMES, 'Noch keine Besuche gezählt.');
    barsInto('#files', o.files, FILE_NAMES, 'Noch keine Downloads gezählt.');
    banner = o.banner || banner; fillBanner();
    if (o.session_until) $('#until').textContent = 'angemeldet bis ' + new Date(o.session_until).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  } catch (e) { toast(e.message, 'err'); }
}
function barsInto(sel, obj, names, empty) {
  const list = Object.entries(obj || {}).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...list.map((x) => +x[1]));
  $(sel).innerHTML = list.length ? list.map(([k, n]) => `<div class="bar"><span>${esc(names[k] || k)}</span><b>${nf.format(n)}</b><div class="track"><i style="width:${(n / max) * 100}%"></i></div></div>`).join('') : `<div class="empty">${empty}</div>`;
}
function chart(days) {
  const svg = $('#chart'), W = svg.clientWidth || 600, H = 190, P = 22;
  const max = Math.max(4, ...days.map((d) => Math.max(+d.views, +d.downloads)));
  const x = (i) => P + (i / (days.length - 1)) * (W - 2 * P), y = (v) => H - P - (v / max) * (H - 2 * P);
  const line = (k) => days.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(+d[k]).toFixed(1)}`).join('');
  const area = `${line('views')}L${x(days.length - 1)},${H - P}L${x(0)},${H - P}Z`;
  const grid = [0, 0.5, 1].map((f) => `<line x1="${P}" x2="${W - P}" y1="${y(max * f)}" y2="${y(max * f)}" stroke="rgba(255,255,255,.06)"/><text x="${P}" y="${y(max * f) - 5}" fill="#686274" font-size="10" font-family="JB Mono">${Math.round(max * f)}</text>`).join('');
  const lbl = [0, 14, 29].map((i) => days[i] && `<text x="${x(i)}" y="${H - 4}" fill="#686274" font-size="10" text-anchor="${i ? (i === 29 ? 'end' : 'middle') : 'start'}" font-family="JB Mono">${new Date(days[i].day).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}</text>`).join('');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#a274ff" stop-opacity=".35"/><stop offset="1" stop-color="#a274ff" stop-opacity="0"/></linearGradient></defs>${grid}
    <path d="${area}" fill="url(#ga)"/><path d="${line('views')}" fill="none" stroke="#a274ff" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="${line('downloads')}" fill="none" stroke="#5ee6a0" stroke-width="2" stroke-dasharray="4 4" stroke-linejoin="round"/>${lbl}`;
}

// Rangliste
let qT;
$('#q').addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(players, 250); });
async function players() {
  try {
    const r = await rpc('gc_admin_players', { p_token: TOKEN, p_q: $('#q').value.trim() }); if (!r.ok) return;
    $('#players').innerHTML = r.list.length ? r.list.map((p) => `<tr class="${p.banned ? 'banned' : ''}" data-id="${p.id}"><td>${esc(p.name)}</td><td class="num">${dur(p.click_secs)}</td><td class="num">${nf.format(p.clicks)}</td><td class="num">${dur(p.use_secs)}</td><td class="mono" style="color:var(--mute);font-size:12px">${new Date(p.created_at).toLocaleDateString('de-DE')}</td>
      <td><div class="acts"><button class="btn ghosty sm" data-a="${p.banned ? 'unban' : 'ban'}">${p.banned ? 'Entsperren' : 'Sperren'}</button><button class="btn ghosty sm" data-a="reset">Auf 0</button><button class="btn red sm" data-a="delete">Löschen</button></div></td></tr>`).join('')
      : '<tr><td colspan="6" class="empty">Keine Spieler gefunden.</td></tr>';
  } catch (e) { toast(e.message, 'err'); }
}
$('#players').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const id = b.closest('tr').dataset.id, a = b.dataset.a;
  if ((a === 'delete' || a === 'reset') && b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Sicher?'; setTimeout(() => { b.dataset.armed = ''; b.textContent = a === 'delete' ? 'Löschen' : 'Auf 0'; }, 2500); return; }
  try { const r = await rpc('gc_admin_player', { p_token: TOKEN, p_id: id, p_action: a }); if (r.ok) { toast({ delete: 'Gelöscht', ban: 'Gesperrt – nicht mehr in der Rangliste', unban: 'Entsperrt', reset: 'Auf 0 gesetzt' }[a]); players(); } }
  catch (err) { toast(err.message, 'err'); }
});

// Ankündigung
function fillBanner() {
  $('#bOn').classList.toggle('on', !!banner.on); $('#bDe').value = banner.de || ''; $('#bEn').value = banner.en || ''; $('#bLink').value = banner.link || ''; prev();
}
function prev() { const t = $('#bDe').value.trim(); $('#bPrev').textContent = $('#bOn').classList.contains('on') ? (t || '(kein Text)') : 'ausgeschaltet – nichts zu sehen'; }
$('#bOn').onclick = () => { $('#bOn').classList.toggle('on'); prev(); };
['#bDe', '#bEn'].forEach((s) => $(s).addEventListener('input', prev));
$('#bSave').onclick = async () => {
  try {
    const r = await rpc('gc_admin_banner', { p_token: TOKEN, p_on: $('#bOn').classList.contains('on'), p_de: $('#bDe').value.trim(), p_en: $('#bEn').value.trim(), p_link: $('#bLink').value.trim() });
    toast(r.ok ? 'Gespeichert – ist jetzt online' : r.error === 'link' ? 'Link muss mit https://, # oder / beginnen' : 'Text zu lang', r.ok ? 'ok' : 'err');
  } catch (e) { toast(e.message, 'err'); }
};

// Zugang
$('#pSave').onclick = async () => {
  const o = $('#pOld').value, n = $('#pNew').value, n2 = $('#pNew2').value;
  if (n.length < 10) return toast('Neues Passwort: mindestens 10 Zeichen', 'err');
  if (n !== n2) return toast('Die neuen Passwörter stimmen nicht überein', 'err');
  try {
    const r = await rpc('gc_admin_password', { p_token: TOKEN, p_old: o, p_new: n });
    if (r.ok) { ['#pOld', '#pNew', '#pNew2'].forEach((s) => ($(s).value = '')); toast('Passwort geändert – andere Geräte abgemeldet'); }
    else toast(r.error === 'wrong' ? 'Aktuelles Passwort ist falsch' : 'Passwort zu kurz', 'err');
  } catch (e) { toast(e.message, 'err'); }
};

// schon angemeldet (gleicher Tab)?
if (TOKEN) rpc('gc_admin_overview', { p_token: TOKEN }).then((o) => (o && o.ok ? openApp(false) : logout(true))).catch(() => logout(true));
addEventListener('resize', () => { if (lastDays && !$('#app').hidden) chart(lastDays); });
