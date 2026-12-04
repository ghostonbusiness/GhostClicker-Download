// GhostClicker Promo-Video – reine Canvas-Animation (32 s, 1920×1080). Läuft auf der Website als Player
// und wird für Social Media als .webm aufgenommen (promo/record.js). GCVideo.mount(canvas, { lang, loop })
window.GCVideo = (() => {
  const W = 1920, H = 1080, LEN = 32;
  const ACC = '#a274ff', BG = '#0c0d0f', TXT = '#f2f4ef', DIM = '#a3aaa5';
  const TX = {
    en: {
      tag: 'THE AUTO CLICKER FOR ROBLOX', s1: 'Up to', s1b: 'clicks per second', s1c: 'Tap simulators, +1 games, idle grinds.',
      s2: 'One hotkey.', s2b: 'Works anywhere.', s2c: 'F6 starts · F8 stops everything', clicking: 'CLICKING', stopped: 'STOPPED',
      s3: 'Roblox guard', s3b: 'Only clicks while Roblox is in front.', game: 'Your Roblox game', other: 'Browser', paused: 'PAUSED · Roblox not in front',
      s4: 'Anti-AFK', s4b: 'Never kicked after 20 minutes again.', idle: 'idle', reset: 'Space pressed · timer reset',
      s5: 'Macros', s5b: 'Show it once. Replay it forever.', rec: 'REC', play: 'REPLAY ∞',
      s6: 'Make it yours', s6b: 'Colors, glass, 3D, text, overlay – all adjustable.',
      s7: 'Grind in your sleep.', s7b: 'Free · 3 MB · Windows & Mac', cta: 'Download free', url: 'ghostclicker.at',
    },
    de: {
      tag: 'DER AUTOCLICKER FÜR ROBLOX', s1: 'Bis zu', s1b: 'Klicks pro Sekunde', s1c: 'Tap-Simulatoren, +1-Spiele, Idle-Grind.',
      s2: 'Ein Hotkey.', s2b: 'Funktioniert überall.', s2c: 'F6 startet · F8 stoppt alles', clicking: 'KLICKT', stopped: 'GESTOPPT',
      s3: 'Roblox-Schutz', s3b: 'Klickt nur, solange Roblox vorne ist.', game: 'Dein Roblox-Spiel', other: 'Browser', paused: 'PAUSIERT · Roblox nicht vorne',
      s4: 'Anti-AFK', s4b: 'Nie mehr nach 20 Minuten rausgeworfen.', idle: 'untätig', reset: 'Leertaste gedrückt · Timer zurück',
      s5: 'Makros', s5b: 'Einmal vormachen. Endlos abspielen.', rec: 'REC', play: 'ABSPIELEN ∞',
      s6: 'Mach ihn zu deinem', s6b: 'Farben, Glas, 3D, Schrift, Anzeige – alles einstellbar.',
      s7: 'Grind im Schlaf.', s7b: 'Kostenlos · 3 MB · Windows & Mac', cta: 'Kostenlos laden', url: 'ghostclicker.at',
    },
  };
  // Szenen: [Start, Ende]
  const SC = [[0, 3.2], [3.2, 8], [8, 12.4], [12.4, 16.8], [16.8, 21], [21, 25.2], [25.2, 28.4], [28.4, 32]];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const eo = (k) => 1 - Math.pow(1 - clamp(k), 3); // easeOutCubic
  const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

  function mount(cv, opt = {}) {
    const ctx = cv.getContext('2d');
    cv.width = W; cv.height = H;
    const L = TX[opt.lang === 'de' ? 'de' : 'en'];
    const st = { t: 0, playing: true, img: {}, last: 0, onTime: opt.onTime || (() => {}) };
    const base = opt.base || '';
    Promise.all([load(base + 'img/icon.webp'), load(base + 'img/clicker.webp'), load(base + 'img/macros.webp'), load(base + 'img/hud-click.webp')])
      .then(([icon, clicker, macros, hud]) => {
        // Logo-Datei ist noch im alten Grün → wie auf der Website per Farbdrehung violett
        if (icon) { const c = document.createElement('canvas'); c.width = icon.width; c.height = icon.height; const x = c.getContext('2d'); x.filter = 'hue-rotate(185deg) saturate(1.1)'; x.drawImage(icon, 0, 0); icon = c; }
        Object.assign(st.img, { icon, clicker, macros, hud });
      });

    const font = (w, s, mono) => `${w} ${s}px ${mono ? '"JB Mono", ui-monospace, monospace' : 'Archivo, system-ui, sans-serif'}`;
    function text(s, x, y, size, o = {}) {
      ctx.save();
      ctx.globalAlpha *= o.a ?? 1;
      ctx.font = font(o.w || 850, size, o.mono);
      ctx.fillStyle = o.c || TXT; ctx.textAlign = o.al || 'left'; ctx.textBaseline = 'alphabetic';
      if (o.ls) ctx.letterSpacing = o.ls + 'px';
      if (o.glow) { ctx.shadowColor = o.c || ACC; ctx.shadowBlur = o.glow; }
      ctx.fillText(s, x, y);
      ctx.restore();
    }
    function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    function panel(x, y, w, h, r = 28, fill = '#15181b') {
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
      rrect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
      ctx.save(); rrect(x, y, w, h, r); ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    }
    function keycap(label, x, y, s, down, accent) {
      const w = Math.max(120, label.length * 46 + 60) * s, h = 120 * s, d = (down ? 2 : 12) * s;
      ctx.save();
      rrect(x - w / 2, y - h / 2 + 12 * s, w, h, 22 * s); ctx.fillStyle = '#050606'; ctx.fill();
      const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#2c3136'); g.addColorStop(1, '#1b1e22');
      rrect(x - w / 2, y - h / 2 + 12 * s - d, w, h, 22 * s); ctx.fillStyle = g; ctx.fill();
      if (down || accent) { ctx.shadowColor = ACC; ctx.shadowBlur = 40; ctx.strokeStyle = ACC; ctx.lineWidth = 3; ctx.stroke(); }
      ctx.restore();
      text(label, x, y + 30 * s - d + 12 * s - 12 * s, 58 * s, { al: 'center', c: down || accent ? ACC : TXT });
    }
    function pill(label, x, y, s, a, red) {
      ctx.save(); ctx.globalAlpha = a;
      ctx.font = font(800, 30 * s, true);
      const w = ctx.measureText(label).width + 110 * s, h = 76 * s;
      ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30;
      rrect(x - w / 2, y - h / 2, w, h, 22 * s); ctx.fillStyle = 'rgba(14,15,17,.95)'; ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(x - w / 2 + 42 * s, y, 9 * s, 0, 7); ctx.fillStyle = red ? '#ff5b4d' : ACC; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 20; ctx.fill();
      ctx.restore();
      text(label, x - w / 2 + 70 * s, y + 11 * s, 30 * s, { mono: true, w: 800, c: red ? '#ff7b6e' : ACC, a, ls: 3 });
    }
    function plusOnes(t, cx, cy, n, spread) {
      for (let i = 0; i < n; i++) {
        const ph = (t * 1.6 + i / n) % 1, x = cx + Math.sin(i * 12.9898) * spread, y = cy - ph * 260;
        ctx.save(); ctx.globalAlpha = ph < 0.15 ? ph / 0.15 : 1 - (ph - 0.15) / 0.85;
        ctx.font = font(900, 64, false); ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#0b0c0e'; ctx.lineJoin = 'round';
        ctx.strokeText('+1', x, y); ctx.fillStyle = ACC; ctx.fillText('+1', x, y); ctx.restore();
      }
    }
    function cursor(x, y, s = 1, press = 0) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 - press * 0.15), s * (1 - press * 0.15));
      ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
      ctx.beginPath(); [[0, 0], [0, 62], [16, 47], [27, 72], [39, 67], [28, 42], [48, 42]].forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath();
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 4; ctx.strokeStyle = '#0b0c0e'; ctx.stroke(); ctx.restore();
    }
    function heading(sc, t, title, sub) {
      const k = t - SC[sc][0], out = SC[sc][1] - t;
      const a = clamp(k / 0.4) * clamp(out / 0.35);
      text(title, 140, 250 - (1 - eo(k / 0.6)) * 30, 108, { a });
      text(sub, 140, 330, 40, { w: 500, c: DIM, a: a * clamp((k - 0.2) / 0.4) });
    }
    function bgFx(t) {
      ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.045)';
      for (let x = 24; x < W; x += 48) for (let y = 24; y < H; y += 48) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
      const g = ctx.createRadialGradient(W * 0.7, H * 0.65, 0, W * 0.7, H * 0.65, 760);
      g.addColorStop(0, `rgba(162,116,255,${0.12 + Math.sin(t) * 0.02})`); g.addColorStop(1, 'rgba(162,116,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    function fade(t) { // Übergänge zwischen Szenen
      for (const [, e] of SC) { const d = Math.abs(t - e); if (d < 0.18) { ctx.fillStyle = `rgba(12,13,15,${1 - d / 0.18})`; ctx.fillRect(0, 0, W, H); } }
    }

    const scenes = [
      // 0 · Logo
      (t) => {
        const k = t / 3.2, i = st.img.icon, s = 0.6 + eo(k / 0.35) * 0.4;
        for (let r = 0; r < 3; r++) { const p = (k * 1.6 + r / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - p) * 0.5; ctx.strokeStyle = ACC; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, 440, 160 + p * 420, 0, 7); ctx.stroke(); ctx.restore(); }
        if (i) { ctx.save(); ctx.globalAlpha = clamp(k / 0.2); ctx.shadowColor = 'rgba(162,116,255,.4)'; ctx.shadowBlur = 80; ctx.drawImage(i, W / 2 - 170 * s, 440 - 170 * s, 340 * s, 340 * s); ctx.restore(); }
        text('Ghost', W / 2 - 8, 780, 120, { al: 'right', a: clamp((k - 0.25) / 0.2) });
        text('Clicker', W / 2 - 8, 780, 120, { w: 400, c: DIM, a: clamp((k - 0.25) / 0.2) });
        text(L.tag, W / 2, 860, 30, { mono: true, w: 600, c: ACC, al: 'center', ls: 8, a: clamp((k - 0.45) / 0.2) });
      },
      // 1 · 1000 CPS
      (t) => {
        const k = t - SC[1][0];
        text(L.s1, 140, 250, 54, { w: 600, c: DIM, a: clamp(k / 0.3) });
        const n = Math.round(eio(k / 2.2) * 1000);
        text(String(n), 130, 520, 300, { c: ACC, glow: 40, a: clamp(k / 0.3) });
        text(L.s1b, 140, 610, 64, { a: clamp((k - 0.4) / 0.4) });
        text(L.s1c, 140, 690, 38, { w: 500, c: DIM, a: clamp((k - 0.8) / 0.4) });
        // TAP-Knopf + +1
        const bx = 1440, by = 560, press = (Math.sin(k * 40) + 1) / 2;
        ctx.save(); rrect(bx - 230, by - 80 + 22, 460, 160, 40); ctx.fillStyle = '#a86000'; ctx.fill();
        const g = ctx.createLinearGradient(0, by - 80, 0, by + 80); g.addColorStop(0, '#ffd23a'); g.addColorStop(1, '#ff9f1a');
        rrect(bx - 230, by - 80 + press * 14, 460, 160, 40); ctx.fillStyle = g; ctx.fill(); ctx.restore();
        text('TAP', bx, by + 34 + press * 14, 96, { al: 'center', c: '#fff' });
        if (k > 0.5) plusOnes(k, bx, by - 120, 9, 260);
        cursor(bx + 60, by + 40 + press * 10, 1.2, press);
      },
      // 2 · Hotkey
      (t) => {
        const k = t - SC[2][0];
        heading(2, t, L.s2, L.s2b);
        const f6 = k > 0.9 && k < 1.2, f8 = k > 3.3 && k < 3.6, running = k >= 1.2 && k < 3.6;
        keycap('F6', 620, 660, 1.6, f6, running);
        keycap('F8', 980, 660, 1.6, f8, false);
        text(L.s2c, 140, 900, 36, { mono: true, w: 500, c: DIM, ls: 2, a: clamp((k - 0.5) / 0.4) });
        if (running) pill(`${L.clicking}  ${Math.round((k - 1.2) * 1000).toLocaleString()}`, 1450, 660, 1.3, clamp((k - 1.2) / 0.25));
        else if (k >= 3.6) pill(L.stopped, 1450, 660, 1.3, clamp(1 - (k - 3.8) / 0.4), true);
      },
      // 3 · Roblox-Schutz
      (t) => {
        const k = t - SC[3][0];
        heading(3, t, L.s3, L.s3b);
        const sw = eio((k - 2) / 0.5); // Alt-Tab
        const win = (x, y, title, game, front) => {
          ctx.save(); ctx.globalAlpha = front ? 1 : 0.45;
          panel(x, y, 640, 400, 26, game ? '#62b9ff' : '#1d2125');
          if (game) { const g = ctx.createLinearGradient(0, y, 0, y + 400); g.addColorStop(0, '#5fb6ff'); g.addColorStop(1, '#bfe6ff'); rrect(x, y, 640, 400, 26); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = '#4fbf5c'; ctx.fillRect(x, y + 290, 640, 110); }
          else { ctx.fillStyle = '#2a2e33'; for (let i = 0; i < 5; i++) { rrect(x + 40, y + 90 + i * 56, 420 - i * 40, 22, 11); ctx.fill(); } }
          rrect(x, y, 640, 58, [26, 26, 0, 0]); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill(); ctx.restore();
          text(title, x + 28, y + 40, 26, { w: 700, a: front ? 1 : 0.5 });
        };
        win(880 + sw * 100, 400 - sw * 30, L.other, false, sw > 0.5);
        win(300 - sw * 60, 440 + sw * 30, L.game, true, sw <= 0.5);
        if (sw <= 0.5 && k > 0.6) { plusOnes(k, 620, 720, 6, 160); cursor(640, 720, 1, (Math.sin(k * 30) + 1) / 2); pill(`${L.clicking}`, 960, 930, 1.15, 1); }
        if (sw > 0.5) pill(L.paused, 960, 930, 1.15, clamp((k - 2.3) / 0.3), true);
      },
      // 4 · Anti-AFK
      (t) => {
        const k = t - SC[4][0];
        heading(4, t, L.s4, L.s4b);
        const tick = k < 2.3 ? 1185 + k * 6 : 0 + (k - 2.4) * 6;
        const m = Math.floor(tick / 60), s = Math.floor(tick % 60);
        const near = k > 1.6 && k < 2.3;
        text(`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`, 1330, 640, 170, { mono: true, w: 700, al: 'center', c: near ? '#ff7b6e' : TXT, glow: near ? 40 : 0 });
        text(`${L.idle} / 20:00`, 1330, 712, 34, { mono: true, w: 500, al: 'center', c: DIM });
        const press = k > 2.25 && k < 2.6;
        keycap('Space', 560, 680, 1.4, press, k > 2.25);
        if (k > 2.4) text(L.reset, 560, 860, 34, { al: 'center', w: 600, c: ACC, a: clamp((k - 2.4) / 0.3) });
      },
      // 5 · Makros
      (t) => {
        const k = t - SC[5][0];
        heading(5, t, L.s5, L.s5b);
        const pts = [[300, 820], [520, 600], [800, 760], [1050, 520], [1350, 700], [1620, 540]];
        const prog = clamp((k - 0.5) / 2), rec = k < 2.6;
        ctx.save(); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = rec ? 'rgba(255,91,77,.85)' : ACC; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 20;
        ctx.setLineDash(rec ? [] : [2, 18]); ctx.lineDashOffset = -k * 60;
        ctx.beginPath();
        const segs = (pts.length - 1) * (rec ? prog : 1);
        pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else if (i <= segs + 1) { const f = clamp(segs - (i - 1)); const [px, py] = pts[i - 1]; ctx.lineTo(px + (x - px) * f, py + (y - py) * f); } });
        ctx.stroke(); ctx.restore();
        pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); });
        const along = (f) => { const s2 = f * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(s2)), r = s2 - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r]; };
        const [cx, cy] = along(rec ? prog : ((k - 2.6) * 0.6) % 1);
        cursor(cx, cy, 1);
        pill(rec ? `● ${L.rec}` : L.play, 1500, 900, 1, 1, rec);
      },
      // 6 · Anpassen
      (t) => {
        const k = t - SC[6][0];
        heading(6, t, L.s6, L.s6b);
        const cols = ['#a274ff', '#ff6b2c', '#45e3ff', '#d4ff3a', '#f1f1ee'], ci = Math.floor(k * 1.6) % cols.length;
        const im = st.img.clicker;
        if (im) {
          ctx.save(); const x = 760, y = 380, w = 980, h = w * im.height / im.width;
          ctx.translate(x, y); ctx.rotate(-0.03); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 60;
          rrect(0, 0, w, h, 26); ctx.fillStyle = '#0c0d0f'; ctx.fill(); ctx.shadowBlur = 0; ctx.clip(); ctx.drawImage(im, 0, 0, w, h);
          if (ci) { ctx.globalCompositeOperation = 'hue'; ctx.globalAlpha = 0.85; ctx.fillStyle = cols[ci]; ctx.fillRect(0, 0, w, h); }
          ctx.restore();
        }
        cols.forEach((c, i) => { ctx.save(); rrect(140 + i * 92, 520, 70, 70, 18); ctx.fillStyle = c; ctx.fill(); if (i === ci) { ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke(); } ctx.restore(); });
        ['Glass', '3D', 'Text'].forEach((lab, i) => {
          const y = 690 + i * 90, v = 0.3 + ((Math.sin(k * 2 + i) + 1) / 2) * 0.6;
          text(lab, 140, y + 12, 32, { w: 600, c: DIM });
          ctx.save(); rrect(300, y - 6, 340, 14, 7); ctx.fillStyle = '#060707'; ctx.fill(); rrect(300, y - 6, 340 * v, 14, 7); ctx.fillStyle = cols[ci]; ctx.fill();
          ctx.beginPath(); ctx.arc(300 + 340 * v, y + 1, 18, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
        });
      },
      // 7 · CTA
      (t) => {
        const k = t - SC[7][0], i = st.img.icon;
        if (i) { ctx.save(); ctx.globalAlpha = clamp(k / 0.4); ctx.shadowColor = 'rgba(162,116,255,.45)'; ctx.shadowBlur = 90; const s = 360 + Math.sin(k * 2) * 6; ctx.drawImage(i, 1400, 330 + Math.sin(k * 1.6) * 14, s, s); ctx.restore(); }
        plusOnes(k, 1580, 380, 5, 200);
        text(L.s7, 140, 420, 104, { a: clamp(k / 0.4), c: ACC, glow: 30 });
        text(L.s7b, 140, 510, 44, { w: 600, c: DIM, a: clamp((k - 0.3) / 0.4) });
        const a = clamp((k - 0.6) / 0.4);
        ctx.save(); ctx.globalAlpha = a; rrect(140, 610 + 16, 560, 130, 32); ctx.fillStyle = '#6f8a10'; ctx.fill();
        rrect(140, 610, 560, 130, 32); ctx.fillStyle = ACC; ctx.shadowColor = ACC; ctx.shadowBlur = 60; ctx.fill(); ctx.restore();
        text(L.cta, 420, 694, 54, { al: 'center', c: '#0b0d02', a });
        text(L.url, 140, 860, 34, { mono: true, w: 500, c: DIM, a: clamp((k - 1) / 0.4) });
      },
    ];

    function draw(t) {
      bgFx(t);
      const i = SC.findIndex(([a, b]) => t >= a && t < b);
      scenes[i < 0 ? 0 : i](t);
      fade(t);
      // Fortschritt unten
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, H - 6, W, 6);
      ctx.fillStyle = ACC; ctx.fillRect(0, H - 6, W * (t / LEN), 6);
    }
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - (st.last || now)) / 1000); st.last = now;
      if (!st.playing) return;
      st.t += dt;
      if (st.t >= LEN) { if (opt.loop === false) { st.t = LEN - 0.001; st.playing = false; opt.onEnd && opt.onEnd(); } else st.t = 0; }
      draw(st.t); st.onTime(st.t, LEN);
    }
    requestAnimationFrame(frame);
    return {
      play() { st.playing = true; }, pause() { st.playing = false; }, get playing() { return st.playing; },
      seek(t) { st.t = clamp(t, 0, LEN - 0.01); draw(st.t); }, LEN, SC,
    };
  }
  return { mount, LEN };
})();
