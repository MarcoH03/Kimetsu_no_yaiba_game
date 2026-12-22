// Teclado, táctil y mando → un único entero de botones, el mismo que viaja por la red.
import { K } from './sim/world.js';
const KEYS = {
  ArrowLeft: K.L, ArrowRight: K.R, ArrowUp: K.U, ArrowDown: K.D, KeyA: K.L, KeyD: K.R, KeyW: K.U, KeyS: K.D,
  KeyZ: K.ATK, KeyJ: K.ATK, KeyX: K.T1, KeyK: K.T1, KeyC: K.T2, KeyL: K.T2, KeyV: K.T3, KeyI: K.T3, KeyQ: K.SWAP, KeyU: K.SWAP, Space: K.FOCUS, KeyF: K.FOCUS, ShiftLeft: K.RUN, ShiftRight: K.RUN,
};
const PAD = { 0: K.U, 1: K.T3, 2: K.ATK, 3: K.T1, 5: K.T2, 4: K.SWAP, 6: K.FOCUS, 7: K.RUN, 12: K.U, 13: K.D, 14: K.L, 15: K.R };
let kb = 0, touch = 0, tapped = 0; /* toques más cortos que un fotograma */ const held = new Set(); export const actions = []; // 'use' (interactuar) y 'pause'
let padPrev = {};
export let usingTouch = matchMedia('(pointer: coarse)').matches;
export const onMode = { f: () => {} };
const setTouch = v => { if (usingTouch !== v) { usingTouch = v; document.body.classList.toggle('touch', v); onMode.f(); } };

export function initInput() {
  document.body.classList.toggle('touch', usingTouch);
  addEventListener('keydown', e => {
    if (e.target.matches?.('input, textarea, select')) return;
    if (!e.repeat) setTouch(false);
    if (KEYS[e.code]) { held.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') { if (!document.querySelector('.panel')) e.preventDefault(); } }
    if (!e.repeat && (e.code === 'KeyE' || e.code === 'Enter')) actions.push('use'); if (!e.repeat && (e.code === 'Escape' || e.code === 'KeyP')) actions.push('pause');
    calc();
  });
  addEventListener('keyup', e => { held.delete(e.code); calc(); });
  addEventListener('blur', () => { held.clear(); touch = 0; calc(); });
  addEventListener('touchstart', () => setTouch(true), { passive: true });
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());

  // Cruceta: el dedo puede deslizarse sin levantar
  const pad = document.getElementById('dpad'), knob = pad.firstElementChild; let pid = null, bits = 0;
  const mv = e => {
    const r = pad.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width * 2 - 1, dy = (e.clientY - r.top) / r.height * 2 - 1; bits = 0;
    if (Math.hypot(dx, dy) > 0.22) { if (dx < -0.3) bits |= K.L; if (dx > 0.3) bits |= K.R; if (dy < -0.45) bits |= K.U; if (dy > 0.45) bits |= K.D; }
    const m = Math.min(1, 0.75 / (Math.hypot(dx, dy) || 1)); knob.style.transform = `translate(${dx * m * 34}%, ${dy * m * 34}%)`; touch = touch & ~15 | bits;
  };
  pad.addEventListener('pointerdown', e => { pid = e.pointerId; pad.setPointerCapture(pid); mv(e); e.preventDefault(); }); pad.addEventListener('pointermove', e => { if (e.pointerId === pid) mv(e); });
  for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, e => { if (e.pointerId === pid) { pid = null; touch &= ~15; knob.style.transform = ''; } });
  for (const b of document.querySelectorAll('[data-k]')) {
    const v = K[b.dataset.k]; b.addEventListener('pointerdown', e => { touch |= v; tapped |= v; b.classList.add('on'); b.setPointerCapture(e.pointerId); e.preventDefault(); });
    for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { touch &= ~v; b.classList.remove('on'); });
  }
  for (const b of document.querySelectorAll('[data-a]')) b.addEventListener('pointerdown', e => { actions.push(b.dataset.a); e.preventDefault(); });
}
function calc() { kb = 0; for (const c of held) kb |= KEYS[c] || 0; }
export function readInput() {
  let g = 0; const p = navigator.getGamepads?.().find?.(q => q); // mando
  if (p) { p.buttons.forEach((b, i) => { if (b.pressed) { g |= PAD[i] || 0; if (!padPrev[i] && i === 9) actions.push('pause'); if (!padPrev[i] && i === 8) actions.push('use'); } padPrev[i] = b.pressed; }); if (p.axes[0] < -0.4) g |= K.L; if (p.axes[0] > 0.4) g |= K.R; if (p.axes[1] > 0.6) g |= K.D; }
  return kb | touch | g;
}
export const readTouch = () => { const v = touch | tapped; tapped = 0; return v; };
export function clearInput() { held.clear(); kb = 0; touch = tapped = 0; actions.length = 0; }
