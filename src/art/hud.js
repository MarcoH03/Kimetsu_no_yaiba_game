// Texto de píxeles nítido y marcador de combate.
import { MOVES, TIMBRES } from '../sim/moves.js';
import { KINDS } from '../sim/kinds.js';
import { canTech } from '../sim/world.js';
import { portrait } from './portraits.js';

const tc = new Map();
export function text(g, s, x, y, c = '#fff6e0', o = {}) { // o: a(lineación) 0|.5|1, big, sh
  const px = o.big ? 16 : 8, k = s + '|' + c + '|' + px + '|' + (o.sh !== 0); let im = tc.get(k);
  if (!im) {
    im = document.createElement('canvas'); const m = im.getContext('2d'); m.font = px + 'px Tiny5'; const w = Math.ceil(m.measureText(s).width) + 4; im.width = w; im.height = px + 6; const q = im.getContext('2d', { willReadFrequently: true }); q.font = px + 'px Tiny5'; q.textBaseline = 'alphabetic'; q.fillStyle = '#fff'; q.fillText(s, 1, px + 1);
    const d = q.getImageData(0, 0, im.width, im.height), src = new Uint8Array(im.width * im.height); for (let i = 0; i < src.length; i++) src[i] = d.data[i * 4 + 3] > 110 ? 1 : 0;
    const n = parseInt(c.slice(1), 16); for (let i = 0; i < src.length; i++) { const X = i % im.width, on = src[i], e = !on && o.sh !== 0 && (src[i - 1] || src[i + 1] || src[i - im.width] || src[i + im.width] || src[i - im.width - 1]) && X; d.data[i * 4] = on ? n >> 16 : 22; d.data[i * 4 + 1] = on ? n >> 8 & 255 : 16; d.data[i * 4 + 2] = on ? n & 255 : 38; d.data[i * 4 + 3] = on || e ? 255 : 0; }
    q.putImageData(d, 0, 0); if (tc.size > 500) tc.clear(); tc.set(k, im);
  }
  g.drawImage(im, Math.round(x - im.width * (o.a || 0)), Math.round(y)); return im.width;
}
function bar(g, x, y, w, h, u, c, l, o = {}) {
  g.fillStyle = '#16102a'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#3b3358'; g.fillRect(x, y, w, h); const q = Math.round(w * Math.max(0, Math.min(1, u))), X = o.flip ? x + w - q : x;
  if (o.lag > u) { const L = Math.round(w * o.lag); g.fillStyle = '#fff0c8'; g.fillRect(o.flip ? x + w - L : x, y, L, h); } g.fillStyle = c; g.fillRect(X, y, q, h); g.fillStyle = l; g.fillRect(X, y, q, 1);
}
const lag = new Map(), smooth = (k, v) => { const p = lag.get(k) ?? v, n = v > p ? v : p + (v - p) * 0.06; lag.set(k, n); return n; };
export const clearLag = () => lag.clear();

export function drawPlayer(g, f, x, y, o = {}) {
  const flip = o.flip, W = o.w || 92, C = TIMBRES[KINDS[f.kind].timbre], px = flip ? x - 28 : x, bx = flip ? x - 32 - W : x + 32, tick = o.tick || 0;
  g.fillStyle = '#16102a'; g.fillRect(px - 1, y - 1, 30, 30); g.fillStyle = C.dark; g.fillRect(px, y, 28, 28); g.save(); g.beginPath(); g.rect(px, y, 28, 28); g.clip(); const im = portrait(f.kind, f.s === 'hurt' || f.s === 'stun' || f.hp <= 0 ? 'dolor' : f.s === 'move' || f.s === 'charge' ? 'enfado' : 'serio'); if (flip) { g.translate(px + 28, 0); g.scale(-1, 1); g.drawImage(im, 14, 14, 50, 50, 0, y, 28, 28); } else g.drawImage(im, 14, 14, 50, 50, px, y, 28, 28); g.restore();
  bar(g, bx, y + 8, W, 6, f.hp / f.maxHp, f.hp / f.maxHp < 0.28 && tick % 20 < 10 ? '#ff8a5a' : '#e0483e', '#ff9a80', { lag: smooth(f.id + 'h', f.hp / f.maxHp), flip });
  bar(g, bx, y + 17, W - 10, 4, f.st / f.maxSt, f.st < 14 ? '#c99a3a' : '#5ac46a', '#b9f0a0', { flip });
  const n = Math.floor(f.res / 25); for (let i = 0; i < 4; i++) { const q = flip ? bx + W - 8 - i * 9 : bx + i * 9, on = i < n, full = f.res >= 100; g.fillStyle = '#16102a'; g.fillRect(q - 1, y + 23, 9, 5); g.fillStyle = on ? (full && tick % 16 < 8 ? '#ffffff' : C.color) : '#3b3358'; g.fillRect(q, y + 24, 7, 3); if (i === n) { g.fillStyle = C.dark; g.fillRect(q, y + 24, Math.round(7 * (f.res % 25) / 25), 3); } }
  const hx = flip ? bx : bx + W - 34; bar(g, hx + 10, y + 24, 24, 2, f.blade / 100, f.blade <= 0 ? '#ff4a4a' : '#cfe3ee', '#ffffff', { flip }); g.fillStyle = f.blade <= 0 ? (tick % 20 < 10 ? '#ff4a4a' : '#7a3040') : '#cfe3ee'; g.fillRect(hx, y + 26, 2, 2); g.fillRect(hx + 1, y + 25, 6, 1); g.fillRect(hx + 2, y + 24, f.blade <= 0 ? 2 : 6, 1);
  text(g, (o.name || KINDS[f.kind].name) + (o.lv ? '  Nv ' + f.lv : ''), flip ? bx + W + 2 : bx - 2, y - 5, '#fff6e0', { a: flip ? 1 : 0 });
}
export function drawSlots(g, f, VW, y, keys, setName) {
  const set = f.sets[f.set] || [], w = 74, x0 = Math.round(VW / 2 - w * 1.5 - 12); text(g, setName || 'Set ' + (f.set + 1), x0 - 4, y + 1, '#b9add8', { a: 1 }); if (f.sets.length > 1) text(g, 'Q', x0 - 4, y + 9, '#7c70a0', { a: 1 });
  set.forEach((id, i) => {
    const x = x0 + i * (w + 4), m = MOVES[id], C = m && TIMBRES[m.timbre], why = m && canTech(f, id); g.fillStyle = '#16102ad8'; g.fillRect(x, y, w, 20); if (!m) { text(g, '—', x + w / 2, y + 4, '#5a5078', { a: 0.5 }); return; }
    const cd = Math.max((f.cds[id] || 0) / m.cd, 0); g.fillStyle = why ? '#3b3358' : C.dark; g.fillRect(x + 1, y + 1, w - 2, 18); if (cd > 0) { g.fillStyle = '#241c40'; g.fillRect(x + 1, y + 1, Math.round((w - 2) * Math.min(1, cd)), 18); } g.fillStyle = why ? '#5a5078' : C.color; g.fillRect(x + 1, y + 18, w - 2, 1);
    text(g, keys[i], x + 3, y - 1, '#ffffff'); let nm = m.name; if (nm.length > 13) nm = nm.slice(0, 12) + '.'; text(g, nm, x + 3, y + 7, why ? '#8c80b0' : C.color2); text(g, m.final ? 'RES' : String(m.cost), x + w - 2, y - 1, f.st < m.cost ? '#ff8a7a' : '#a8e0a0', { a: 1 });
    if (f.s === 'charge' && f.slot === i) { g.fillStyle = '#ffffff'; g.fillRect(x, y - 3, Math.round(w * f.c / 55), 2); }
  });
}
export function drawBoss(g, f, VW, tick) { const w = Math.min(230, VW - 120), x = (VW - w) / 2 | 0, y = 192; text(g, KINDS[f.kind].name, VW / 2, y - 14, '#ffe2a0', { a: 0.5 }); bar(g, x, y, w, 6, f.hp / f.maxHp, '#a05ac8', '#d8a8f0', { lag: smooth(f.id + 'h', f.hp / f.maxHp) }); bar(g, x, y + 9, w, 1, f.s === 'stun' ? (tick % 8 < 4 ? 1 : 0) : f.poise / KINDS[f.kind].poise, '#ffd24a', '#ffd24a'); }
export function drawFoeBar(g, f, cam, gy) { if (f.hp >= f.maxHp || f.hp <= 0) return; const k = KINDS[f.kind], x = Math.round(f.x - cam - 13), y = Math.round(f.y + gy - k.h - 11); bar(g, x, y, 26, 2, f.hp / f.maxHp, '#e0483e', '#ff9a80'); }
export function drawTexts(g, fx, cam, gy) { for (const t of fx.texts) text(g, t.s, t.x - cam, t.y + gy - Math.min(16, t.t * 1.6) - (t.big ? 10 : 4), t.c, { a: 0.5, big: t.big && t.s.length < 5 }); }
