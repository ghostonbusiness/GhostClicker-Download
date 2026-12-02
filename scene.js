// Hero-Szene: glänzender 3D-Geist, ein 3D-Mauszeiger klickt ihn im Takt an, Klick-Ringe + Funken,
// schwebende 3D-Tastenkappen. Alles prozedural (keine fremden Modelle). Rendert nur, wenn sichtbar.
import * as THREE from './vendor/three.module.js';

const ACC = new THREE.Color('#a274ff');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountScene(el, { onClick } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.4, 9.5);

  // Licht: weich von oben, kalte Kante hinten, grünes Glühen von unten
  scene.add(new THREE.HemisphereLight('#ffffff', '#14171a', 0.7));
  const key = new THREE.DirectionalLight('#ffffff', 2.6); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#bfe7ff', 2.2); rim.position.set(-4, 2, -4); scene.add(rim);
  const under = new THREE.PointLight(ACC, 14, 9, 1.6); under.position.set(0, -2.2, 1.5); scene.add(under);

  // ── Geist ──
  const ghost = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 18; i++) { const a = (i / 18) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.sin(a), 0.55 + Math.cos(a))); }
  for (let i = 1; i <= 14; i++) pts.push(new THREE.Vector2(1 + i * 0.01, 0.55 - (i / 14) * 1.6));
  const geo = new THREE.LatheGeometry(pts, 96);
  const base = Float32Array.from(geo.attributes.position.array);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: ACC, emissive: ACC, emissiveIntensity: 0.08, roughness: 0.28, metalness: 0,
    clearcoat: 1, clearcoatRoughness: 0.18, sheen: 0.15, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide,
  });
  const body = new THREE.Mesh(geo, bodyMat);
  // Farbe live umstellen (Farbtupfer im Hero)
  addEventListener('gc-accent', (e) => { ACC.set(e.detail); bodyMat.color.set(e.detail); bodyMat.emissive.set(e.detail); under.color.set(e.detail); });
  ghost.add(body);
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: '#0b0c0e', roughness: 0.15, clearcoat: 1 });
  const eyeGeo = new THREE.CapsuleGeometry(0.11, 0.17, 8, 16);
  const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const eyes = [], glints = [];
  for (const x of [-0.32, 0.32]) {
    const e = new THREE.Mesh(eyeGeo, eyeMat);
    e.position.set(x, 0.64, 0.93); e.rotation.x = -0.12; e.scale.z = 0.5; ghost.add(e); eyes.push(e);
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), glintMat);
    g.position.set(x - 0.04, 0.74, 0.99); ghost.add(g); glints.push(g);
  }
  ghost.scale.setScalar(1.05);
  scene.add(ghost);

  // weicher Schatten
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sx = sc.getContext('2d'); const sg = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
  sg.addColorStop(0, 'rgba(0,0,0,.6)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.3; scene.add(shadow);

  // ── 3D-Mauszeiger ──
  const arrow = new THREE.Shape();
  [[0, 0], [0, -1.55], [0.4, -1.18], [0.68, -1.78], [0.98, -1.64], [0.7, -1.06], [1.2, -1.06]].forEach(([x, y], i) => (i ? arrow.lineTo(x, y) : arrow.moveTo(x, y)));
  arrow.closePath();
  const cGeo = new THREE.ExtrudeGeometry(arrow, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.045, bevelSegments: 4 });
  cGeo.center();
  const cursor = new THREE.Group();
  const cBody = new THREE.Mesh(cGeo, new THREE.MeshPhysicalMaterial({ color: '#f4f5f1', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 }));
  const cEdge = new THREE.Mesh(cGeo, new THREE.MeshBasicMaterial({ color: '#0b0c0e', side: THREE.BackSide }));
  cEdge.scale.setScalar(1.09);
  cursor.add(cEdge, cBody);
  cursor.scale.setScalar(0.62);
  scene.add(cursor);

  // ── Tastenkappen ──
  function keycap(label, w = 1) {
    const s = new THREE.Shape(); const W = 0.78 * w, H = 0.78, r = 0.16;
    s.moveTo(-W / 2 + r, -H / 2); s.lineTo(W / 2 - r, -H / 2); s.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + r);
    s.lineTo(W / 2, H / 2 - r); s.quadraticCurveTo(W / 2, H / 2, W / 2 - r, H / 2); s.lineTo(-W / 2 + r, H / 2);
    s.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - r); s.lineTo(-W / 2, -H / 2 + r); s.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + r, -H / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 5 });
    g.translate(0, 0, -0.16);
    const k = new THREE.Group();
    k.add(new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#23272c', roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 })));
    const c = document.createElement('canvas'); c.width = 256 * w; c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#eceee9'; x.font = `800 ${label.length > 3 ? 84 : 110}px Archivo, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(label, c.width / 2, 134);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, H * 0.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
    lab.position.z = 0.24; k.add(lab);
    k.userData.redraw = () => { x.clearRect(0, 0, c.width, c.height); x.fillText(label, c.width / 2, 134); lab.material.map.needsUpdate = true; };
    return k;
  }
  const caps = []; // aufgeräumt: keine schwebenden Tasten mehr
  void keycap;
  caps.forEach((c, i) => { c.m.scale.setScalar(c.s); c.m.position.set(...c.p); c.ry = -0.4 + i * 0.5; c.m.rotation.set(0.3, c.ry, 0.12); c.ph = i * 2.1; scene.add(c.m); });
  document.fonts && document.fonts.ready.then(() => caps.forEach((c) => c.m.userData.redraw()));

  // ── Klick-Ringe + Funken ──
  const rings = [], pops = [];
  // "+1" wie in Roblox-Simulatoren: steigt vom Klickpunkt auf und verblasst
  const popTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const x = c.getContext('2d');
    const draw = () => {
      x.clearRect(0, 0, 256, 128);
      x.font = '900 96px Archivo, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineWidth = 14; x.strokeStyle = '#0b0c0e'; x.strokeText('+1', 128, 68);
      x.fillStyle = '#a274ff'; x.fillText('+1', 128, 68);
    };
    draw(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    document.fonts && document.fonts.ready.then(() => { draw(); t.needsUpdate = true; });
    return t;
  })();
  const ringGeo = new THREE.TorusGeometry(1, 0.012, 8, 128);
  function burst(at) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: popTex, transparent: true, depthWrite: false }));
    sp.position.copy(at).add(new THREE.Vector3(0.15 + Math.random() * 0.3, 0.25, 0.2)); sp.scale.set(0.7, 0.35, 1); sp.userData = { t: 0, x: (Math.random() - 0.5) * 0.3 };
    scene.add(sp); pops.push(sp);
    const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: ACC, transparent: true, depthWrite: false }));
    m.position.copy(at); m.lookAt(camera.position); m.userData = { t: 0 };
    scene.add(m); rings.push(m);
  }

  // ── Steuerung ──
  const mouse = { x: 0, y: 0 };
  let OFF = 0, NARROW = false; // Kamera nach links schieben → Objekte rechts im Bild
  let lastMove = -1e9; // Geist schläft, bis sich die Maus bewegt
  addEventListener('pointermove', (e) => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; lastMove = performance.now(); });
  // „z“ für den schlafenden Geist
  const zTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.font = '900 104px Archivo, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 12; x.strokeStyle = '#0b0a10'; x.strokeText('z', 64, 70); x.fillStyle = '#c9b2ff'; x.fillText('z', 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const zs = []; let nextZ = 0, open = 0;
  let visible = true, pulse = 0, clicks = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(el);
  function resize() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    camera.aspect = w / h; camera.updateProjectionMatrix();
    camera.position.z = w < 700 ? 11 : 11.5;
    NARROW = w < 900;
    OFF = NARROW ? 0 : -Math.min(3.2, (w / h) * 1.15);
  }
  new ResizeObserver(resize).observe(el); resize();

  const tip = new THREE.Vector3(), proj = new THREE.Vector3();
  const CLICK = 1.6; // Sekunden pro Klick-Zyklus – ruhig statt hektisch
  let lastPhase = 0, t0 = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = (now - t0) / 1000;

    // Geist schwebt und schaut zur Maus
    pulse = Math.max(0, pulse - 0.035);
    const bob = Math.sin(t * 1.1) * 0.1;
    ghost.position.y = bob - 0.1;
    const sq = Math.sin(pulse * Math.PI) * 0.5 + pulse * 0.5;
    ghost.scale.set(1.05 * (1 + sq * 0.04), 1.05 * (1 - sq * 0.06), 1.05 * (1 + sq * 0.04));
    ghost.rotation.y += ((mouse.x * 0.35 + Math.sin(t * 0.4) * 0.12) - ghost.rotation.y) * 0.03;
    ghost.rotation.x += (mouse.y * 0.1 - ghost.rotation.x) * 0.03;
    ghost.rotation.z = Math.sin(t * 1.1) * 0.035;
    bodyMat.emissiveIntensity = 0.06 + pulse * 0.2;
    under.intensity = 12 + pulse * 14;
    shadow.scale.setScalar(1 - bob * 0.6); shadow.material.opacity = 0.8 - bob;

    // Saum flattert
    const a = body.geometry.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) {
      const y = base[i + 1]; if (y > -0.4) continue;
      const k = Math.min(1, (-0.4 - y) / 0.65), ang = Math.atan2(base[i + 2], base[i]);
      a[i + 1] = y + Math.sin(ang * 5 + t * 1.8) * 0.12 * k;
      const r = 1 + Math.sin(ang * 3 - t * 1.3) * 0.035 * k; a[i] = base[i] * r; a[i + 2] = base[i + 2] * r;
    }
    body.geometry.attributes.position.needsUpdate = true; body.geometry.computeVertexNormals();

    // Schlafen / Aufwachen: Augen zu + „z“, bei Mausbewegung wach
    const awake = now - lastMove < 1800 ? 1 : 0;
    open += (awake - open) * (awake ? 0.18 : 0.05);
    eyes.forEach((e) => { e.scale.y = 0.1 + 0.9 * open; e.position.y = 0.6 + 0.04 * open; });
    glints.forEach((g) => { g.visible = open > 0.6; });
    if (!reduce && open < 0.3 && t > nextZ) {
      nextZ = t + 0.95;
      const z = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false }));
      z.userData = { t: 0, s: 0.22 + Math.random() * 0.1, d: Math.random() * 0.3 };
      z.position.set(0.55, 1.15 + bob, 0.6); scene.add(z); zs.push(z);
    }
    for (let i = zs.length - 1; i >= 0; i--) {
      const z = zs[i], u = z.userData; u.t += 1 / 60;
      const e = Math.min(1, u.t / 2.4);
      z.position.x = 0.55 + e * 0.9 + Math.sin(u.t * 3 + u.d * 10) * 0.08; z.position.y = 1.15 + bob + e * 1.3;
      const sc = u.s * (0.6 + e * 1.1); z.scale.set(sc, sc, 1);
      z.material.opacity = (e < 0.15 ? e / 0.15 : 1 - (e - 0.15) / 0.85) * (1 - open);
      if (e >= 1) { scene.remove(z); z.material.dispose(); zs.splice(i, 1); }
    }

    // Zeiger: fährt an, drückt, zuckt zurück
    const ph = reduce ? 0.5 : (t % CLICK) / CLICK;
    const press = ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) * 0.7 : 0;
    const orbit = t * 0.35;
    cursor.position.set(1.38 + Math.cos(orbit) * 0.08 - press * 0.1, -0.15 + bob + Math.sin(orbit * 1.3) * 0.06 - press * 0.06, 1.45 - press * 0.28);
    cursor.rotation.set(0.25 + mouse.y * 0.1, -0.5 + mouse.x * 0.15, 0.35);
    if (!reduce && ph < lastPhase) {
      pulse = 1; clicks++;
      tip.set(0.98, 0.12 + bob, 1.05);
      burst(tip);
      if (onClick) { proj.copy(tip).project(camera); const r = renderer.domElement.getBoundingClientRect(); onClick({ x: r.left + (proj.x + 1) / 2 * r.width, y: r.top + (1 - proj.y) / 2 * r.height, count: clicks }); }
    }
    lastPhase = ph;

    // Tasten schweben
    caps.forEach((c) => {
      c.m.position.y = c.p[1] + Math.sin(t * c.sp * 0.7 + c.ph) * 0.12;
      c.m.rotation.x = 0.3 + Math.sin(t * 0.5 + c.ph) * 0.06 + mouse.y * 0.06;
      c.m.rotation.y = c.ry + Math.sin(t * 0.4 + c.ph) * 0.08 + mouse.x * 0.08;
      c.m.position.x = c.p[0] * (NARROW ? 0.62 : 1) + mouse.x * 0.15 * c.s;
    });

    // Ringe + Funken
    for (let i = rings.length - 1; i >= 0; i--) {
      const m = rings[i]; m.userData.t += 1 / 60; const k = Math.max(0, m.userData.t);
      const e = 1 - Math.pow(1 - Math.min(1, k / 0.9), 3);
      m.scale.setScalar(0.25 + e * 1.6); m.material.opacity = 0.7 * (1 - e);
      if (k > 0.9) { scene.remove(m); m.material.dispose(); rings.splice(i, 1); }
    }

    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i], u = p.userData; u.t += 1 / 60;
      const e = Math.min(1, u.t / 1.1);
      p.position.y += 0.012 * (1 - e * 0.6); p.position.x += u.x * 0.01;
      const sc = 0.7 * (e < 0.12 ? e / 0.12 : 1);
      p.scale.set(sc, sc / 2, 1);
      p.material.opacity = e < 0.6 ? 1 : 1 - (e - 0.6) / 0.4;
      if (e >= 1) { scene.remove(p); p.material.dispose(); pops.splice(i, 1); }
    }
    camera.position.x += (OFF + mouse.x * 0.2 - camera.position.x) * 0.025;
    camera.position.y += (0.4 - mouse.y * 0.15 - camera.position.y) * 0.025;
    camera.lookAt(OFF, 0, 0);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}

// ───────────────────────── Roblox-Bereich: Pet-Ei mit Münzen & Edelsteinen ─────────────────────────
export function mountEgg(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.6, 8);
  scene.add(new THREE.HemisphereLight('#ffffff', '#15181b', 0.7));
  const key = new THREE.DirectionalLight('#ffffff', 2.6); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#cfe9ff', 2); rim.position.set(-4, 2, -3); scene.add(rim);
  const glow = new THREE.PointLight(ACC, 10, 8, 1.6); glow.position.set(0, -1.6, 1.2); scene.add(glow);

  // Ei: Profil mit spitzerem Oberteil, Punkte als Textur
  const pts = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, a = Math.PI * (1 - t); const y = -Math.cos(a); pts.push(new THREE.Vector2(Math.sin(a) * (0.78 - y * 0.1), y * 1.08)); }
  const tc = document.createElement('canvas'); tc.width = 512; tc.height = 256;
  const tx = tc.getContext('2d'); tx.fillStyle = '#a274ff'; tx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 26; i++) { tx.fillStyle = i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(120,150,10,.55)'; tx.beginPath(); tx.arc(Math.random() * 512, 30 + Math.random() * 196, 8 + Math.random() * 16, 0, 7); tx.fill(); }
  const tex = new THREE.CanvasTexture(tc); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
  const egg = new THREE.Mesh(new THREE.LatheGeometry(pts, 80), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }));
  const eggG = new THREE.Group(); eggG.add(egg); scene.add(eggG);

  // Münzen + Edelsteine auf einer Umlaufbahn
  const coinMat = new THREE.MeshPhysicalMaterial({ color: '#ffc93a', metalness: 0.35, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, emissive: '#ff9a00', emissiveIntensity: 0.22 });
  const gemMats = ['#45e3ff', '#b98cff', '#ff6b9a'].map((c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.08, metalness: 0.1, clearcoat: 1, emissive: c, emissiveIntensity: 0.12 }));
  const orbit = [];
  for (let i = 0; i < 9; i++) {
    const gem = i % 3 === 2;
    const m = gem ? new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), gemMats[Math.floor(i / 3) % 3])
      : new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32), coinMat);
    if (!gem) m.rotation.x = Math.PI / 2;
    m.userData = { a: (i / 9) * Math.PI * 2, r: 1.75 + (i % 2) * 0.35, y: (i % 3 - 1) * 0.45, s: 0.6 + (i % 4) * 0.12 };
    scene.add(m); orbit.push(m);
  }
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sx = sc.getContext('2d'); const sg = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
  sg.addColorStop(0, 'rgba(0,0,0,.6)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.45; scene.add(shadow);

  let vis = false, mx = 0;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(el);
  addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; });
  const resize = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'; camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(el); resize();
  const t0 = performance.now();
  (function frame(now) {
    requestAnimationFrame(frame);
    if (!vis) return;
    const t = (now - t0) / 1000;
    // alle 3,2 s ein kurzes "gleich schlüpft es"-Wackeln
    const ph = (t % 3.2) / 3.2, wob = ph < 0.22 ? Math.sin(ph / 0.22 * Math.PI * 4) * (1 - ph / 0.22) * 0.16 : 0;
    eggG.rotation.z = wob; eggG.position.y = Math.sin(t * 1.2) * 0.08 + Math.abs(wob) * 0.3;
    egg.rotation.y = t * 0.35 + mx * 0.3;
    glow.intensity = 10 + Math.abs(wob) * 60;
    orbit.forEach((m) => {
      const u = m.userData, a = u.a + t * 0.45;
      m.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * 1.3 + u.a) * 0.12, Math.sin(a) * u.r * 0.55);
      m.scale.setScalar(u.s * (0.85 + (Math.sin(a) + 1) * 0.15));
      m.rotation.y += 0.03; if (m.geometry.type === 'OctahedronGeometry') m.rotation.x += 0.02;
    });
    camera.position.x += (mx * 0.4 - camera.position.x) * 0.03; camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  })(t0);
}
