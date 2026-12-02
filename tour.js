// Player für das Erklär-Video (echte Aufnahme). Kapitel kommen aus promo/explainer.json.
(function () {
  const tv = document.getElementById('tv'), v = document.getElementById('vid');
  if (!tv || !v) return;
  const chaps = [...tv.querySelectorAll('.tv-chap span')];
  const playBtn = document.getElementById('tvPlay');
  let CH = [], LEN = 0, started = false;
  const PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const sync = () => { playBtn.innerHTML = v.paused ? PLAY : PAUSE; tv.classList.toggle('paused', v.paused); };
  const len = () => (isFinite(v.duration) && v.duration > 0 ? v.duration : LEN);

  fetch('promo/explainer.json').then((r) => r.json()).then((m) => {
    LEN = m.LEN; CH = m.CHAPTERS.map((c) => c[0]);
    // Kapitel-Balken so breit wie das Kapitel lang ist
    const w = CH.map((a, i) => Math.max(2, (CH[i + 1] ?? LEN) - a));
    document.getElementById('tvChap').style.gridTemplateColumns = w.map((x) => x.toFixed(2) + 'fr').join(' ');
  }).catch(() => {});

  v.addEventListener('timeupdate', () => {
    const t = v.currentTime, L = len();
    chaps.forEach((c, i) => {
      const a = CH[i] ?? 0, b = CH[i + 1] ?? L;
      c.classList.toggle('on', t >= a && t < b);
      c.style.setProperty('--p', t >= b ? 1 : t < a ? 0 : (t - a) / (b - a));
    });
  });
  v.addEventListener('play', sync); v.addEventListener('pause', sync);
  v.addEventListener('ended', () => { v.currentTime = 0; sync(); });

  const play = () => { started = true; v.play().catch(() => {}); };
  const toggle = () => (v.paused ? play() : v.pause());
  playBtn.onclick = toggle;
  document.getElementById('tvBig').onclick = play;
  v.onclick = toggle;
  chaps.forEach((c, i) => c.addEventListener('click', () => { if (CH[i] != null) v.currentTime = CH[i] + 0.05; play(); }));
  const fs = document.getElementById('tvFs');
  if (fs) fs.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : (tv.requestFullscreen || tv.webkitRequestFullscreen).call(tv));

  // Startet von selbst (stumm), sobald man hinscrollt – pausiert beim Wegscrollen
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !started) play();
    else if (!e.isIntersecting && !v.paused) v.pause();
  }, { threshold: 0.5 }).observe(tv);
  sync();
})();
