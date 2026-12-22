// Personajes humanoides: esqueleto + ropa + cabeza dibujada a mano, horneados cuadro a cuadro.
import { Pix, tones, mix } from './pixels.js';
import { ANIMS, poseAt } from './poses.js';
import { HEADS } from './heads.js';

export const FW = 128, FH = 104, FX = 60, FY = 88; // tamaño del cuadro y posición de los pies
const R = Math.PI / 180, dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];

export function drawRig(look, anim, u) {
  const p = poseAt(anim, u), s = look.scale || 1, W = look.width || 1;
  const TH = 8.5 * s, SH = 8.5 * s, TO = 12 * s, UA = 6.5 * s * (look.arm || 1), FA = 6.5 * s * (look.arm || 1);
  const sway = Math.sin(u * Math.PI * 2) * (ANIMS[anim]?.loop ? 1 : 0.4);
  const legs = [add(dir(p[1], TH), dir(p[2], SH)), add(dir(p[3], TH), dir(p[4], SH))];
  const sit = anim === 'focus' ? 5 * s : 0;
  const hy = FY - 2 - (sit || Math.max(legs[0][1], legs[1][1])) - p[10];
  const out = new Pix(FW, FH), layer = f => { const l = new Pix(FW, FH); f(l); out.stamp(l, true); };
  const C = k => tones(look[k]);
  const hip = [FX, hy], up = dir(180 - p[0], TO), neck = add(hip, up);
  const shN = add(neck, [1.5 * s, 2.5 * s]), shF = add(neck, [-1 * s, 2.5 * s]);
  const limb = (a, b, r0, r1, t) => layer(l => l.capsule(a[0], a[1], b[0], b[1], r0 * s, r1 * s, t));
  const back = -Math.max(-10, Math.min(60, p[0] * 1.1)) - (anim === 'run' ? 40 : anim === 'fall' ? 80 : 0);

  const leg = (h, a, b, far) => {
    const k = add(h, dir(a, TH)), f = add(k, dir(b, SH)), t = C('pants'), td = far ? { b: t.d, l: t.b, d: t.o } : t;
    layer(l => {
      l.capsule(h[0], h[1], k[0], k[1], 3.4 * s * W, 2.9 * s, td);
      l.capsule(k[0], k[1], f[0], f[1], 2.9 * s, (look.flare || 1.9) * s, td);
    });
    const bt = C('boots'), m = add(k, dir(b, SH * 0.62));
    layer(l => { l.capsule(m[0], m[1], f[0], f[1], 2.1 * s, 2 * s, bt); l.capsule(f[0], f[1], f[0] + 3 * s, f[1] + 0.6, 1.6 * s, 1.3 * s, bt); });
  };
  const arm = (sh, a, b, far) => {
    const e = add(sh, dir(a, UA)), h = add(e, dir(b, FA)), sl = C(look.sleeve || 'top'), fo = C(look.fore || 'skin');
    const D = t => far ? { b: t.d, l: t.b, d: t.o } : t;
    limb(sh, e, 2.7 * W, 2.2, D(sl)); limb(e, h, 2.1, look.cuff || 1.7, D(fo));
    layer(l => l.capsule(h[0], h[1], h[0], h[1], 1.9 * s, 1.9 * s, D(C('skin'))));
    return h;
  };

  // Detrás del cuerpo
  if (look.tail) { // coleta o trenza larga
    const h0 = add(neck, [-4 * s, -8 * s]), a = -50 + back * 0.8 + sway * 8, b = -18 + back + sway * 14;
    const m = add(h0, dir(a, 7 * s)), e = add(m, dir(b, look.tail * s));
    layer(l => { l.capsule(h0[0], h0[1], m[0], m[1], 2, 2.6, C('hair')); l.capsule(m[0], m[1], e[0], e[1], 2.6, 0.8, C('hair')); });
  }
  if (look.coat) { // faldón del abrigo
    const a = -14 + back * 0.8 + sway * 5, e = add(hip, dir(a, look.coat * s)), e2 = add(hip, dir(a + 22, look.coat * 0.86 * s));
    layer(l => l.poly([[hip[0] - 4 * s, hip[1] - 3], [hip[0] + 4 * s, hip[1] - 2], [e2[0] + 2, e2[1]], [e[0] - 4 * s, e[1]]], null, (x, y) => y > 0.86 ? C('trim').b : x < 0.35 ? C('top').d : C('top').b));
  }
  const hF = arm(shF, p[7], p[8], true);
  if (look.twin) drawWeapon(layer, look, hF, p[9] - 26, true);
  leg(add(hip, [-1.2 * s, 0]), p[3], p[4], true);
  leg(add(hip, [1.2 * s, 0]), p[1], p[2], false);

  // Torso
  const n = dir(90 - p[0], 1), w0 = 4.4 * s * W, w1 = (look.waist || 3.5) * s * W;
  layer(l => {
    const q = (c, w, o) => [c[0] + n[0] * w + o[0], c[1] - (90 - 90) + (-Math.sin(-p[0] * R)) * w * 1 + o[1]];
    const pts = [q(neck, -w0, [0, 1]), q(neck, w0, [0, 1]), q(hip, w1, [0, 1]), q(hip, -w1, [0, 1])];
    const T = C('top');
    l.poly(pts, null, (x, y) => (y > 0.84 ? C('trim').b : x < 0.3 ? T.d : x > 0.76 ? T.l : T.b));
    look.torso?.(l, { neck, hip, n, s, C, up });
  });
  if (look.scarf) layer(l => {
    const t = C('trim'), k = add(neck, [0, 0.5]); l.capsule(k[0] - 3 * s, k[1], k[0] + 3 * s, k[1] + 0.5, 2, 2, t);
    const a = -58 + back * 0.6 + sway * 12, m = add(k, dir(a, 6 * s)), e = add(m, dir(a + 22 - sway * 20, look.scarf * s));
    l.capsule(k[0] - 3, k[1], m[0], m[1], 1.6, 1.8, t); l.capsule(m[0], m[1], e[0], e[1], 1.8, 1.2, t);
  });

  // Cabeza
  const hd = HEADS[look.head], hx = Math.round(neck[0] + up[0] * 0.1), hyy = Math.round(neck[1] + 1);
  layer(l => l.map(hd.rows, hd.pal(look), hx - hd.ax, hyy - hd.ay));

  if (look.poncho) layer(l => {
    const a = back * 0.35 + sway * 3, c = add(neck, [0, 1]), L = look.poncho * s, T = C('top');
    const e1 = add(c, dir(-44 + a, L)), e2 = add(c, dir(40 + a * 0.5, L * 0.92));
    l.poly([[c[0] - 3 * s, c[1]], [c[0] + 3.4 * s, c[1]], e2, [(e1[0] + e2[0]) / 2, Math.max(e1[1], e2[1]) + 2], e1], null, (x, y) =>
      y > 0.62 && y < 0.8 ? C('trim').b : x < 0.3 ? T.d : x > 0.72 ? T.l : T.b);
  });
  // Brazo y arma cercanos
  const e = add(shN, dir(p[5], UA)), h = add(e, dir(p[6], FA));
  if (look.weapon) drawWeapon(layer, look, h, p[9], false);
  arm(shN, p[5], p[6], false);

  for (let y = FY + 1; y < FH; y++) for (let x = 0; x < FW; x++) out.a[y * FW + x] = null;
  out.outline(look.outline || '#1a1430');
  return p[11] ? rotate(out, p[11]) : out;
}

function rotate(src, deg) {
  const o = new Pix(FW, FH), c = Math.cos(deg * R), s = Math.sin(deg * R), cy = FY - 8;
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
    const dx = x - FX, dy = y - (FY - 5);
    const v = src.get(Math.round(FX + dx * c + dy * s), Math.round(cy + 3 - dx * s + dy * c - 14)); if (v) o.set(x, y, v);
  }
  return o;
}

// Armas: siempre orientadas según el ángulo de la mano
function drawWeapon(layer, look, h, ang, far) {
  const s = look.scale || 1, m = tones(look.metal), g = tones(look.grip || '#5b3a2e'), d = dir(ang, 1), n = [d[1], -d[0]];
  const at = (a, b = 0) => [h[0] + d[0] * a + n[0] * b, h[1] + d[1] * a + n[1] * b];
  const ln = (l, a, b, c, th = 1) => l.line(a[0], a[1], b[0], b[1], c, th);
  layer(l => {
    switch (look.weapon) {
      case 'cuarto': { // hoja ancha en cuarto de campana
        ln(l, at(-4), at(3), g.b, 2);
        const L = 21 * s, pts = [at(3, -2), at(3, 2.4), at(L * 0.55, 4.6), at(L * 0.85, 4), at(L + 2, -1.5), at(L * 0.6, -1.2)];
        l.poly(pts, m.b); ln(l, at(4, 2.6), at(L * 0.6, 4.4), m.l); ln(l, at(L * 0.6, 4.4), at(L + 1, -0.8), m.l); ln(l, at(5, 0), at(L * 0.75, 0.8), m.d);
        const c = at(3); l.capsule(c[0], c[1], c[0], c[1], 2.3, 2.3, tones(look.trim)); break;
      }
      case 'aguja': { // estoque larguísimo
        ln(l, at(-5), at(3), g.b, 2); ln(l, at(3, -3), at(3, 3), tones(look.trim).b, 1);
        ln(l, at(4), at(31), m.b, 1); ln(l, at(4, 1), at(24, 1), m.l, 1); break;
      }
      case 'cana': { // vara de caña con lengüetas
        ln(l, at(-17), at(20), m.b, 2); ln(l, at(-16, 1), at(19, 1), m.l, 1);
        for (const k of [-12, -5, 6, 13]) ln(l, at(k, -1), at(k, 1.6), m.d, 1);
        ln(l, at(19, 0), at(26, 2), m.l, 1); ln(l, at(19, 1), at(25, -2), m.l, 1); ln(l, at(-16), at(-22, 2), m.l, 1); break;
      }
      case 'mazo': { // mazo de tambor
        ln(l, at(-7), at(15), g.b, 2);
        const c0 = at(18, -5), c1 = at(18, 5); l.capsule(c0[0], c0[1], c1[0], c1[1], 5, 5, m);
        ln(l, at(13.5, -8), at(23, -8), tones(look.trim).b, 2); ln(l, at(13.5, 8), at(23, 8), tones(look.trim).b, 2); break;
      }
      case 'garra': { for (const k of [-1.6, 0, 1.6]) ln(l, at(1, k), at(7, k * 1.7), m.l, 1); break; }
      case 'esquila': { // campana de mano rellena de lana
        ln(l, at(-3), at(6), g.b, 2);
        const L = 20 * s; l.poly([at(6, -3), at(6, 3), at(L * 0.7, 5), at(L, 8.5), at(L, -8.5), at(L * 0.7, -5)], null, (x, y) => x > 0.6 ? m.l : x < 0.3 ? m.d : m.b);
        ln(l, at(L - 1, -8), at(L - 1, 8), m.d, 2);
        for (const k of [-6, -2, 2, 6]) { const c = at(L + 2, k); l.capsule(c[0], c[1], c[0], c[1], 2.4, 2.4, tones('#b9b3c4')); } break;
      }
    }
  });
}
