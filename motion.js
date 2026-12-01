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
  const n = $('#introN'), t0 = performance.now();
  const run = (t) => {
    const p = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - p, 3);
    n.textContent = String(Math.round(e * 1000)).padStart(4, '0');
    if (p < 1) { requestAnimationFrame(run); return; }
    setTimeout(() => { box.classList.add('done'); startHero(); setTimeout(hide, 1000); }, 180);
  };
  requestAnimationFrame(run);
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

// ── Punktfeld im Hero: Maus drückt Punkte weg, jeder Klick der Szene schickt eine Welle ──
const field = (() => {
  const cv = $('#field'), ctx = cv.getContext('2d');
  const GAP = 38, R = 170;
  let dots = [], W = 0, H = 0, vis = true;
  const mouse = { x: -1e4, y: -1e4 }, waves = [];
  function resize() {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    dots = [];
    for (let y = (H % GAP) / 2; y < H; y += GAP) for (let x = (W % GAP) / 2; x < W; x += GAP) dots.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 });
  }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    for (let i = waves.length - 1; i >= 0; i--) if (now - waves[i].t > 1600) waves.splice(i, 1);
    for (const d of dots) {
      let glow = 0;
      if (!RM) {
        const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy);
        if (dist < R && dist > 0.01) { const f = (1 - dist / R) ** 2; d.vx += (dx / dist) * f * 1.6; d.vy += (dy / dist) * f * 1.6; glow = f; }
        for (const w of waves) {
          const age = now - w.t, rad = age * 0.75, wx = d.ox - w.x, wy = d.oy - w.y, wd = Math.hypot(wx, wy), band = Math.abs(wd - rad);
          if (band < 40 && wd > 0.01) { const f = (1 - band / 40) * (1 - age / 1600) * w.k; d.vx += (wx / wd) * f * 1.1; d.vy += (wy / wd) * f * 1.1; glow = Math.max(glow, f); }
        }
        d.vx += (d.ox - d.x) * 0.045; d.vy += (d.oy - d.y) * 0.045; d.vx *= 0.86; d.vy *= 0.86; d.x += d.vx; d.y += d.vy;
      }
      const k = Math.max(glow, Math.min(1, Math.hypot(d.x - d.ox, d.y - d.oy) / 20));
      const fade = Math.min(1, (d.oy / H) * 1.4) * (1 - (d.oy / H) * 0.6);
      ctx.fillStyle = `rgba(${k > 0.4 ? '162, 116, 255' : '255, 255, 255'}, ${(0.07 + k * 0.5) * fade})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, 0.9 + k * 1.1, 0, 6.283); ctx.fill();
    }
  }
  const loop = (t) => { if (vis) draw(t); requestAnimationFrame(loop); };
  new ResizeObserver(resize).observe(cv); resize();
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(cv);
  const hero = $('.hero');
  hero.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });
  hero.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(); waves.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), k: 1 }); });
  requestAnimationFrame(loop);
  return { wave(x, y, k = 0.7) { const r = cv.getBoundingClientRect(); waves.push({ x: x - r.left, y: y - r.top, t: performance.now(), k }); } };
})();

// Klicks aus der 3D-Szene → Welle im Feld + Live-Zähler
const liveN = $('#liveN');
let liveCount = 0;
window.GC = {
  click(c) {
    field.wave(c.x, c.y, 0.45);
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
