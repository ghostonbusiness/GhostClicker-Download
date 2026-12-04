// GhostClicker Download-Seite – Bewegung: Intro, weiches Scrollen, Wort-Animationen, Punktfeld,
// App-Kippen beim Scrollen, Tilt-Karten, magnetische Knöpfe, CPS-Test. Nutzt $, $$, nf aus app.js.
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Wörter einzeln aufsteigen lassen
function splitWords(el) {
  let i = 0;
  const wrap = (node) => {
    const w = document.createElement('span'); w.className = 'w';
    const inner = document.createElement('span'); inner.style.setProperty('--i', i++);
    inner.append(node); w.append(inner); return w;
  };
  [...el.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        frag.append(/^\s+$/.test(part) ? document.createTextNode(' ') : wrap(document.createTextNode(part)));
      });
      el.replaceChild(frag, n);
    } else if (n.nodeName !== 'BR') el.replaceChild(wrap(n.cloneNode(true)), n);
  });
}
$$('.split').forEach(splitWords);
const splitIo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); splitIo.unobserve(e.target); } }), { threshold: 0.3 });

// Buchstaben-Entschlüsselung
function decode(el) {
  const final = el.dataset.text, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*';
  let f = 0;
  const tick = () => {
    f++;
    el.textContent = [...final].map((c, i) => (c === ' ' || i < f * 1.4 ? c : chars[(Math.random() * chars.length) | 0])).join('');
    if (f * 1.4 < final.length) requestAnimationFrame(tick);
  };
  tick();
}

// Intro → danach Hero starten
function startHero() {
  $$('.split').forEach((el) => (el.closest('.hero') ? el.classList.add('in') : splitIo.observe(el)));
  $$('.decode').forEach(decode);
}
(function intro() {
  const box = $('#intro');
  const hide = () => { box.style.display = 'none'; };
  if (RM || sessionStorage.getItem('gcIntro')) { hide(); startHero(); return; }
  sessionStorage.setItem('gcIntro', '1');
  const cv = $('#introCv'), ctx = cv.getContext('2d'), n = $('#introN');
  let W = 0, H = 0;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  // Ablauf (s): 0–0.45 Linie zieht durch · 0.3–1.3 Klicks werden schneller bis 1000 CPS · 1.3–1.6 alles zieht sich zum Punkt ·
  // 1.45 Geist + Name · 1.9 Kreis öffnet die Seite · 2.5 weg
  const T_CLICK0 = 0.3, T_CLICK1 = 1.3, T_SHRINK = 1.6, T_OPEN = 1.9, T_END = 2.5;
  let t0 = performance.now(), nextClick = T_CLICK0, heroStarted = false, brandShown = false;
  const spikes = [], parts = [];
  const skip = () => { const t = (performance.now() - t0) / 1000; if (t < T_OPEN - 0.05) t0 = performance.now() - (T_OPEN - 0.05) * 1000; };
  box.addEventListener('pointerdown', skip); addEventListener('keydown', skip, { once: true });
  const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const c01 = (v) => Math.max(0, Math.min(1, v));
  function frame(now) {
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    // Klicks: Abstand schrumpft von 0.26 s auf ~0.012 s
    while (t >= nextClick && nextClick < T_CLICK1) {
      const k = (nextClick - T_CLICK0) / (T_CLICK1 - T_CLICK0);
      spikes.push({ t: nextClick, h: 0.55 + Math.random() * 0.45 });
      for (let i = 0; i < (k < 0.6 ? 6 : 2); i++) { const a = Math.random() * 6.283, v = 1.5 + Math.random() * 3.5; parts.push({ x: cx, y: cy, vx: Math.cos(a) * v - 2.2, vy: Math.sin(a) * v, life: 1 }); }
      nextClick += Math.max(0.012, 0.26 * Math.pow(1 - k, 2.2));
    }
    // CPS-Anzeige
    const ck = c01((t - T_CLICK0) / (T_CLICK1 - T_CLICK0));
    n.textContent = String(Math.round(1000 * Math.pow(ck, 1.6))).padStart(4, '0');
    // Linie: zieht von links durch, später zieht sie sich zur Mitte zusammen
    const draw = c01(t / 0.45), shrink = eio(c01((t - T_CLICK1) / (T_SHRINK - T_CLICK1)));
    const half = (W * 0.42) * (1 - shrink), x0 = cx - half, x1 = cx - half + (2 * half) * eio(draw);
    const SPEED = W * 0.55; // Impulse wandern vom Kopf (Mitte) nach links
    const amp = (x) => {
      let a = 0;
      for (const s of spikes) { const sx = cx - (t - s.t) * SPEED, dx = (x - sx) / 5; if (dx > -6 && dx < 6) a += s.h * Math.exp(-dx * dx) * (dx < 0 ? 1 : -0.35); }
      return Math.min(1.6, a) * (1 - shrink);
    };
    if (half > 1) {
      const g = ctx.createLinearGradient(x0, 0, x0 + 2 * half, 0);
      g.addColorStop(0, 'rgba(162,116,255,0)'); g.addColorStop(0.5, 'rgba(190,160,255,1)'); g.addColorStop(1, 'rgba(162,116,255,0)');
      for (const [lw, al] of [[10, 0.12], [3, 0.35], [1.5, 1]]) {
        ctx.beginPath();
        for (let x = x0; x <= x1; x += 2) { const y = cy - amp(x) * 70; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.strokeStyle = g; ctx.globalAlpha = al; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // Schreibkopf in der Mitte: pulsiert bei jedem Klick, wird am Ende zum Lichtpunkt
    const lastSpike = spikes.length ? t - spikes[spikes.length - 1].t : 9;
    const headR = 4 + Math.max(0, 1 - lastSpike / 0.12) * 5 + shrink * 22 * (1 - c01((t - T_SHRINK) / 0.25));
    const hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, headR * 4);
    hg.addColorStop(0, 'rgba(235,225,255,.95)'); hg.addColorStop(0.25, 'rgba(162,116,255,.6)'); hg.addColorStop(1, 'rgba(162,116,255,0)');
    if (t > 0.1 && t < T_SHRINK + 0.3) { ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(cx, cy, headR * 4, 0, 6.283); ctx.fill(); }
    // Funken
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96; p.life -= 0.025;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(200,180,255,${p.life * 0.8})`; ctx.fillRect(p.x, p.y, 2, 2);
    }
    // Geist + Name
    if (!brandShown && t >= T_SHRINK - 0.15) { brandShown = true; box.classList.add('brand'); decode($('#introWord')); }
    // Seite öffnet sich durch einen Kreis aus der Mitte
    const ok = eio(c01((t - T_OPEN) / (T_END - T_OPEN)));
    if (t >= T_OPEN) {
      if (!heroStarted) { heroStarted = true; startHero(); box.classList.add('open'); }
      const R = ok * Math.hypot(W, H) * 0.6;
      const m = `radial-gradient(circle at 50% 50%, transparent ${R}px, #000 ${R + 1}px)`;
      box.style.webkitMaskImage = m; box.style.maskImage = m;
      ctx.strokeStyle = `rgba(190,160,255,${1 - ok})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R + 2, 0, 6.283); ctx.stroke();
    }
    if (t < T_END) requestAnimationFrame(frame); else hide();
  }
  requestAnimationFrame(frame);
})();

// Weiches Scrollen
if (!RM && window.Lenis) {
  const lenis = new Lenis({ lerp: 0.1 });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(t, { offset: -70, duration: 1.4 });
  }));
}

// Scroll-abhängig: Fortschritt, App kippt in Position
const r3 = $('#app'), r3screen = $('#r3'), r3hud = $('#r3hud'), r3title = $('.r3-title'), tags = $$('.r3-tag');
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  const r = r3.getBoundingClientRect();
  const p = clamp01(-r.top / (r.height - innerHeight));
  r3screen.style.setProperty('--r', 1 - clamp01((p - 0.02) / 0.5));
  r3hud.style.setProperty('--r', 1 - clamp01((p - 0.3) / 0.25));
  r3title.style.setProperty('--tp', clamp01((r.top < innerHeight ? (innerHeight - r.top) / innerHeight : 0) * 1.6));
  tags.forEach((t) => t.classList.toggle('on', p >= +t.dataset.at));
}
// Kino-Scroll „Vier Extras“: Abschnitt bleibt stehen, Kapitel wechseln mit dem Scrollen
const xs = $('#extras');
if (xs) {
  const chs = $$('.xs-ch', xs), scs = $$('.xs-scene', xs), bars = $$('.xs-bar i', xs), win = $('.xs-win', xs), ttl = $('#xsTitle');
  const titles = ['Pet Simulator', 'Boss Raid', 'GhostClicker', 'Desktop'];
  let cur = -1;
  const xsScroll = () => {
    const r = xs.getBoundingClientRect();
    const p = clamp01(-r.top / (r.height - innerHeight));
    const n = Math.min(3, Math.floor(p * 4));
    bars.forEach((b, i) => b.style.setProperty('--f', clamp01(p * 4 - i)));
    win.style.setProperty('--tilt', (p * 4 - n - 0.5).toFixed(3));
    if (n === cur) return;
    cur = n;
    chs.forEach((c, i) => { c.classList.toggle('on', i === n); c.classList.toggle('past', i < n); });
    scs.forEach((c, i) => c.classList.toggle('on', i === n));
    ttl.textContent = titles[n];
  };
  addEventListener('scroll', xsScroll, { passive: true });
  xsScroll();
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Zahlen hochzählen
const countIo = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  countIo.unobserve(e.target);
  const to = +e.target.dataset.count, t0 = performance.now();
  const run = (t) => { const p = Math.min(1, (t - t0) / 1400); e.target.textContent = nf.format(Math.round((1 - Math.pow(1 - p, 4)) * to)); if (p < 1) requestAnimationFrame(run); };
  requestAnimationFrame(run);
}), { threshold: 0.6 });
$$('[data-count]').forEach((el) => countIo.observe(el));

// Karten kippen zur Maus, mit Glanz
$$('.tilt').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ty', `${(x - 0.5) * 5}deg`); el.style.setProperty('--tx', `${(0.5 - y) * 5}deg`);
    el.style.setProperty('--gx', `${x * 100}%`); el.style.setProperty('--gy', `${y * 100}%`);
  });
  el.addEventListener('pointerleave', () => { el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); });
});

// Magnetische Knöpfe
$$('.magnetic').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.08}px, ${(e.clientY - r.top - r.height / 2) * 0.14}px)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

// ── Klick-Signal im Hero (wie die Signal-Kurve in der App): jeder Klick schickt einen Impuls über die Linie ──
const field = (() => {
  const cv = $('#field'), ctx = cv.getContext('2d');
  let W = 0, H = 0, vis = true;
  const mouse = { x: -1e4, y: -1e4 }, pulses = [];
  function resize() {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const y0 = H - 40, SPEED = 0.55; // px pro ms
    for (let i = pulses.length - 1; i >= 0; i--) if (now - pulses[i].t > 2600) pulses.splice(i, 1);
    // Höhe an Stelle x: Impulse laufen von ihrem Ursprung nach links und rechts
    const amp = (x) => {
      let a = 0;
      for (const p of pulses) {
        const age = now - p.t, fade = 1 - age / 2600, r = age * SPEED;
        for (const c of [p.x - r, p.x + r]) { const dx = (x - c) / 9; a += p.k * fade * Math.exp(-dx * dx) * Math.sin((x - c) * 0.55 + 1.2); }
      }
      const dm = (x - mouse.x) / 70; a += Math.exp(-dm * dm) * 0.22 * (mouse.y > -1e3 ? 1 : 0); // Maus hebt die Linie leicht an
      return a;
    };
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, `rgba(${TINT},0)`); g.addColorStop(0.2, `rgba(${TINT},.55)`); g.addColorStop(0.8, `rgba(${TINT},.55)`); g.addColorStop(1, `rgba(${TINT},0)`);
    for (const [lw, al] of [[6, 0.12], [1.6, 1]]) { // Glühen + Linie
      ctx.beginPath();
      for (let x = 0; x <= W; x += 3) { const y = y0 - amp(x) * 34; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = g; ctx.globalAlpha = al; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Impulsköpfe leuchten
    for (const p of pulses) {
      const age = now - p.t, fade = Math.max(0, 1 - age / 2600), r = age * SPEED;
      for (const c of [p.x - r, p.x + r]) {
        if (c < 0 || c > W) continue;
        const edge = Math.min(1, Math.min(c, W - c) / (W * 0.2));
        ctx.fillStyle = `rgba(214,196,255,${0.9 * fade * edge * p.k})`; ctx.beginPath(); ctx.arc(c, y0 - amp(c) * 34, 2.2, 0, 6.283); ctx.fill();
      }
    }
  }
  const loop = (t) => { if (vis && !RM) draw(t); requestAnimationFrame(loop); };
  new ResizeObserver(resize).observe(cv); resize();
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(cv);
  if (RM) requestAnimationFrame(() => draw(performance.now()));
  const hero = $('.hero');
  hero.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });
  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    const r = cv.getBoundingClientRect(); pulses.push({ x: e.clientX - r.left, t: performance.now(), k: 1.25 });
    plusOne(e.clientX, e.clientY);
  });
  requestAnimationFrame(loop);
  return { wave(x, y, k = 0.7) { const r = cv.getBoundingClientRect(); pulses.push({ x: x - r.left, t: performance.now(), k }); } };
})();

// Farbtupfer im Hero: ganze Seite + 3D-Geist live umfärben („alles anpassbar“)
let TINT = '162,116,255';
(function tint() {
  const box = $('#tint'); if (!box) return;
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', box).forEach((x) => x.classList.toggle('on', x === b));
    const hex = b.dataset.c, n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, bl = n & 255;
    const light = (r * 299 + g * 587 + bl * 114) / 1000 > 150;
    const st = document.documentElement.style;
    st.setProperty('--acc', hex); st.setProperty('--acc-rgb', `${r}, ${g}, ${bl}`);
    st.setProperty('--acc-ink', light ? '#0b0d02' : '#ffffff');
    st.setProperty('--acc-deep', `rgb(${r * 0.5 | 0}, ${g * 0.5 | 0}, ${bl * 0.5 | 0})`);
    TINT = `${r},${g},${bl}`;
    dispatchEvent(new CustomEvent('gc-accent', { detail: hex }));
    const h = { a274ff: 185, d4ff3a: 0, ff7a3d: 300, '3fd8ff': 115, ff5fa2: 250 }[hex.slice(1)] ?? 185;
    $$('.logo img, .foot-l img').forEach((i) => { i.style.filter = `hue-rotate(${h}deg) saturate(1.1)`; });
  });
})();

// Eigene Klicks im Hero: „+1“ an der Maus
function plusOne(x, y) {
  const el = document.createElement('span'); el.className = 'plus1'; el.textContent = '+1';
  el.style.left = x + 'px'; el.style.top = y + 'px'; document.body.append(el);
  setTimeout(() => el.remove(), 900);
}

// Klicks aus der 3D-Szene → Welle im Feld + Live-Zähler
const liveN = $('#liveN');
let liveCount = 0;
window.GC = {
  click(c) {
    field.wave(c.x, c.y, 0.8);
    liveCount += 20; // ein sichtbarer Klick der Szene steht für eine Sekunde bei 20 CPS
    liveN.textContent = nf.format(liveCount);
  },
};

// ── CPS-Test ──
(function cpsTest() {
  const pad = $('#pad'), lbl = $('#padLbl'), time = $('#padTime');
  let n = 0, t0 = 0, timer = null, done = false;
  function finish() {
    clearInterval(timer); timer = null; done = true;
    const cps = n / 5;
    pad.classList.remove('run');
    const dec = (v) => (DE ? v.toFixed(1).replace('.', ',') : v.toFixed(1));
    $('#cpsYou').textContent = dec(cps);
    $('#barYou').style.width = `${Math.max(1.5, (cps / 1000) * 100)}%`;
    $('#barGhost').style.width = '100%';
    lbl.innerHTML = `${dec(cps)} CPS<br /><small class="mono">${tr(`GhostClicker ist ${Math.round(1000 / Math.max(0.1, cps))}× schneller · nochmal?`, `GhostClicker is ${Math.round(1000 / Math.max(0.1, cps))}× faster · again?`)}</small>`;
    time.textContent = '';
    setTimeout(() => { done = false; }, 800);
  }
  pad.addEventListener('pointerdown', (e) => {
    if (done) return;
    const r = pad.getBoundingClientRect(), rip = document.createElement('span');
    rip.className = 'rip'; rip.style.left = `${e.clientX - r.left}px`; rip.style.top = `${e.clientY - r.top}px`;
    pad.append(rip); setTimeout(() => rip.parentNode && rip.parentNode.removeChild(rip), 520);
    if (!timer) {
      n = 0; t0 = performance.now(); pad.classList.add('run');
      $('#barYou').style.width = '0'; $('#barGhost').style.width = '0';
      timer = setInterval(() => { const left = 5 - (performance.now() - t0) / 1000; if (left <= 0) finish(); else time.textContent = (DE ? left.toFixed(1).replace('.', ',') : left.toFixed(1)) + ' s'; }, 50);
    }
    n++;
    lbl.innerHTML = `${n}<br /><small class="mono">${tr('Klicks', 'clicks')}</small>`;
  });
})();
