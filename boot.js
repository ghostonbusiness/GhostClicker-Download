// Startet die 3D-Szene (eigene Datei statt Inline-Skript → strenge Content-Security-Policy möglich)
import { mountScene, mountEgg } from './scene.js';
const el = document.getElementById('scene');
try { mountScene(el, { onClick: (c) => window.GC && GC.click(c) }); } catch (e) { el.classList.add('no3d'); }
try { mountEgg(document.getElementById('egg3d')); } catch (e) { /* ohne WebGL */ }
