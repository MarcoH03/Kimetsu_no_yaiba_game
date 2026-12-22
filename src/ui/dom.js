// Utilidades de interfaz: elementos, diálogos, avisos.
import { portrait } from '../art/portraits.js';
import { sfx, unlock } from '../audio.js';
import { usingTouch } from '../input.js';
export const ui = () => document.getElementById('ui');
export function h(tag, props = {}, ...kids) {
  const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div'); if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) { if (k === 'style' && typeof v === 'object') for (const s in v) e.style.setProperty(s, v[s]); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  e.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false)); return e;
}
export const btn = (label, f, cls = '') => h('button' + (cls ? '.' + cls : ''), { type: 'button', onclick: e => { unlock(); sfx('ui'); f(e); } }, label);
export function face(id, ex, cls = 'px') { const s = portrait(id, ex), c = h('canvas.' + cls, { width: 80, height: 80 }); c.getContext('2d').drawImage(s, 0, 0); return c; }
export function clearUi() { ui().replaceChildren(); document.body.classList.remove('menu'); }
export function panel(title, close, ...body) {
  document.querySelector('.panel')?.remove(); document.body.classList.add('menu');
  const p = h('section.panel', { role: 'dialog', ariaLabel: title }, h('header', {}, h('h2', {}, title), close && btn('Volver', close)), ...body); ui().append(p); return p;
}
export function closePanel() { document.querySelector('.panel')?.remove(); document.body.classList.remove('menu'); }
export function toast(s, cls = '', ms = 2600) { let t = document.querySelector('.toasts'); if (!t) ui().append(t = h('div.toasts', { ariaLive: 'polite' })); const p = h('p' + (cls ? '.' + cls : ''), {}, s); t.append(p); while (t.children.length > 4) t.firstChild.remove(); setTimeout(() => p.remove(), ms); }

let active = null; // diálogo en curso: el botón "use" también lo avanza
export const dialogOpen = () => !!active; export const advance = () => active?.(); export function dropDialog() { active = null; for (const e of document.querySelectorAll('.dlg, .narr, .choice')) e.remove(); }
export function say(who, name, ex, txt, right) {
  return new Promise(done => {
    const out = h('span'), box = h('div.dlg' + (right ? '.r' : ''), { onclick: () => go() }, face(who, ex), h('div', {}, h('b', {}, name), out)); ui().append(box); let i = 0; const t = setInterval(() => { i += 1; out.textContent = txt.slice(0, i); if (i % 3 === 0) sfx('talk'); if (i >= txt.length) clearInterval(t); }, 22);
    const go = () => { if (i < txt.length) { i = txt.length; out.textContent = txt; clearInterval(t); return; } clearInterval(t); active = null; box.remove(); sfx('ui'); done(); }; active = go;
  });
}
export async function narrate(lines) { for (const l of lines) await new Promise(done => { const b = h('div.narr', { onclick: () => go() }, h('p', {}, l)); ui().append(b); const t0 = performance.now(); const go = () => { if (performance.now() - t0 < 350) return; active = null; done(); setTimeout(() => b.remove(), 30); }; active = go; }); }
export function choose(q, opts) { return new Promise(done => { active = () => {}; const b = h('div.choice', {}, h('p', {}, q), opts.map(([l, v], i) => btn(l, () => { active = null; b.remove(); done(v); }, i ? '' : 'main'))); ui().append(b); b.querySelector('button').focus({ preventScroll: true }); }); }
const HINTS = {
  move: [['Muévete con ', ['←', '→'], '. Doble toque para correr. ', ['↑'], ' salta.'], 'Muévete con la cruceta. Doble toque a un lado para correr; arriba, saltar.'],
  attack: [['Golpea con ', ['Z'], '. Pulsa tres veces para encadenar.'], 'Pulsa Golpe. Tres seguidos encadenan un combo.'],
  block: [['Mantén ', ['↓'], ' para bloquear. Gasta stamina y desgasta la hoja.'], 'Mantén abajo para bloquear. Gasta stamina y desgasta la hoja.'],
  tech: [['Usa tu técnica con ', ['X'], '. Mantén pulsado para cargarla.'], 'Usa el botón de técnica. Mantenlo pulsado para cargarla.'],
  focus: [['Quédate quieta o mantén ', ['Espacio'], ' para recuperar el aliento.'], 'Quédate quieta o mantén Aliento para recuperar stamina.'],
  parry: ['Bloquea justo cuando llegue el golpe: bloqueo perfecto.', 'Bloquea justo cuando llegue el golpe: bloqueo perfecto.'],
  red: ['Un destello rojo avisa de un golpe imposible de bloquear. ¡Salta o aléjate!', 'Un destello rojo avisa de un golpe imposible de bloquear. ¡Salta o aléjate!'],
  sets: [['Pausa (', ['Esc'], ') → Técnicas para elegir tus sets. ', ['Q'], ' cambia de set peleando.'], 'Pausa → Técnicas para elegir tus sets. El botón Set los cambia peleando.'],
  reflect: ['Un bloqueo perfecto devuelve los proyectiles.', 'Un bloqueo perfecto devuelve los proyectiles.'], final: ['Con la Resonancia llena puedes usar una técnica final, si ya la conoces y la llevas en un set.', 'Con la Resonancia llena puedes usar una técnica final, si ya la conoces y la llevas en un set.'],
};
export function hint(k) { document.querySelector('.hintbox')?.remove(); if (!k) return; const v = HINTS[k][usingTouch ? 1 : 0], b = h('div.hintbox', {}, ...(Array.isArray(v) ? v.map(x => Array.isArray(x) ? x.map(y => h('kbd', {}, y)) : x) : [v])); ui().append(b); setTimeout(() => b.remove(), 6500); }
