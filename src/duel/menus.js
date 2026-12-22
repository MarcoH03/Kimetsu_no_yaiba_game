// Piezas de menú del duelo: selección con ilustración grande, escenarios y guía de comandos.
import { h, btn } from '../ui/dom.js';
import { PEOPLE, IDS, guide } from './moves.js';
import { bust, icon } from './art/bust.js';
import { buildStage, drawStage, STAGES } from './art/stages.js';
import { sequence } from './art/hud.js';
const paint = (w, hh, f, cls = 'px') => { const c = h('canvas.' + cls, { width: w, height: hh }), g = c.getContext('2d'); g.imageSmoothingEnabled = false; f(g); return c; };
export const seqCanvas = (key, labs) => paint(key.length * 9 + 1, 11, g => sequence(g, key, 1, 2, 1, 1, labs), 'px.seq');
export function guideTable(id, labs, help) { return h('div.guide', {}, h('h3', {}, PEOPLE[id].name), h('div.moves', {}, guide(id).map(m => h('div', {}, seqCanvas(m.key, labs), h('span', {}, m.name + (m.final ? ' (Resonancia llena)' : ''))))), help && h('div.keys', {}, help.map(([k, t]) => h('div', {}, h('kbd', {}, k), h('span', {}, t))))); }
export function picker(sel, set, o = {}) { // tarjetas pequeñas y ficha grande
  const row = h('div.picks', { role: 'group', ariaLabel: o.label || 'Personaje' }), big = h('div.bigpick'); const draw = () => { row.replaceChildren(...IDS.map(k => h('button' + (k === sel ? '.sel' : ''), { type: 'button', style: { '--c': PEOPLE[k].color, '--d': PEOPLE[k].deep }, ariaPressed: k === sel, ariaLabel: PEOPLE[k].name, onclick: () => { sel = k; set(k); draw(); } }, paint(46, 46, g => g.drawImage(icon(k, 'n'), 0, 0))))); const P = PEOPLE[sel]; big.style.setProperty('--c', P.color); big.style.setProperty('--d', P.deep); big.replaceChildren(paint(160, 180, g => { if (o.flip) { g.translate(160, 0); g.scale(-1, 1); } g.drawImage(bust(sel, 'n'), 0, 0); }), h('div', {}, h('b', {}, P.name), h('em', {}, P.role), h('p', {}, P.say), !o.small && h('div.moves', {}, guide(sel).map(m => h('div', {}, seqCanvas(m.key, o.labs), h('span', {}, m.name)))))); }; draw(); return h('div.picker' + (o.flip ? '.flip' : ''), {}, o.title && h('h3', {}, o.title), row, big);
}
const thumbs = new Map(); const thumb = i => { if (!thumbs.has(i)) { const c = document.createElement('canvas'); c.width = 480; c.height = 270; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; drawStage(g, buildStage(i), 360, 480); thumbs.set(i, c); } return thumbs.get(i); };
export function stages(sel, set) { const r = h('div.stages'), draw = () => r.replaceChildren(...STAGES.map((s, i) => h('button' + (i === sel ? '.sel' : ''), { type: 'button', ariaPressed: i === sel, onclick: () => { sel = i; set(i); draw(); } }, paint(160, 90, g => g.drawImage(thumb(i), 80, 60, 320, 180, 0, 0, 160, 90)), h('span', {}, s.name)))); draw(); return r; }
