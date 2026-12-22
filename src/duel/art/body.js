// Dibuja un personaje completo en una pose. Medidas en píxeles finales.
import { Art, ramp, mix, dir, add, tube, smooth, poly, oval, chain, R } from './raster.js';
import { LOOK } from './looks.js';
export const FW = 208, FH = 168, FX = 96, FY = 146;

export function skeleton(p, L) {
  const s = L.s || 1, TH = 18 * s, SH = 19 * s, TO = 22 * s, UA = 12.5 * s * (L.arm || 1), FA = 12.5 * s * (L.arm || 1), J = { s, p };
  const reach = (a, b) => dir(a, TH)[1] + dir(b, SH)[1] + 3 * s; let hy = FY - Math.max(reach(p[2], p[3]), reach(p[4], p[5])) - p[12];
  J.hip = [FX + p[11] * s, hy]; J.up = dir(180 - p[0]); J.fw = [-J.up[1], J.up[0]]; J.chest = add(J.hip, J.up, TO * 0.62); J.neck = add(J.hip, J.up, TO);
  J.shN = add(add(J.neck, J.up, -3.4 * s), J.fw, -1.6 * s); J.shF = add(add(J.neck, J.up, -3.4 * s), J.fw, 3.2 * s);
  J.hN = add(J.hip, [-1.4 * s, 0]); J.hF = add(J.hip, [1.8 * s, -0.6]); J.kN = add(J.hN, dir(p[2], TH)); J.fN = add(J.kN, dir(p[3], SH)); J.kF = add(J.hF, dir(p[4], TH)); J.fF = add(J.kF, dir(p[5], SH));
  J.eN = add(J.shN, dir(p[6], UA)); J.haN = add(J.eN, dir(p[7], FA)); J.eF = add(J.shF, dir(p[8], UA)); J.haF = add(J.eF, dir(p[9], FA)); J.ha = 180 - p[0] * 0.35 - p[1]; J.hu = dir(J.ha); J.hr = [-J.hu[1], J.hu[0]]; J.head = add(add(J.neck, J.up, 2 * s), J.hu, 7.5 * s); return J;
}

export function drawBody(id, pose, o = {}) { // o: {ph: fase del vaivén, ex: expresión}
  const L = LOOK[id], a = new Art(FW, FH), J = skeleton(pose, L), s = J.s, g = a.g, drag = pose[14], ph = o.ph || 0, X = { a, J, L, s, drag, ph, ex: o.ex || 'n' };
  if (pose[13]) { g.translate(FX, FY - 12); g.rotate(pose[13] * R); g.translate(-FX, -(FY - 34)); }
  // punto local de la cabeza → lienzo
  X.H = (x, y) => [J.head[0] + (J.hr[0] * x - J.hu[0] * y) * s * (L.hs || 1), J.head[1] + (J.hr[1] * x - J.hu[1] * y) * s * (L.hs || 1)]; X.HP = pts => pts.map(q => X.H(q[0], q[1]));
  // punto local del torso: u de 0 (cadera) a 1 (cuello), v hacia el frente
  X.T = (u, v) => add(add(J.hip, J.up, 22 * s * u), J.fw, v * s);
  L.behind?.(X); arm(X, 'F'); if (L.two) weapon(X, 1); leg(X, 'F'); leg(X, 'N'); torso(X); L.over?.(X); head(X); L.front?.(X); if (!L.two) weapon(X, 0); arm(X, 'N'); L.last?.(X);
  if (pose[13]) a.px = []; return a.bake();
}
const far = c => { const r = ramp(c); return { o: r.o, d: mix(r.d, '#120a22', 0.25), b: r.d, l: mix(r.d, r.b, 0.45), h: r.b }; };

function leg(X, k) {
  const { a, J, L, s } = X, F = k === 'F', h = J['h' + k], n = J['k' + k], f = J['f' + k], C = F ? far(L.pants) : ramp(L.pants), B = F ? far(L.boot) : ramp(L.boot), W = L.leg || 1, sh = X.J.p[F ? 5 : 3], fl = L.flare || 1;
  const up = J.fN[1] < J.fF[1] === (k === 'N') && Math.abs(J.fN[1] - J.fF[1]) > 9, fa = up ? sh + 62 : 90, m = [(n[0] * 0.42 + f[0] * 0.58), (n[1] * 0.42 + f[1] * 0.58)], toe = add(f, dir(fa, 7.4 * s)), heel = add(f, dir(fa - 180, 2.6 * s));
  // bota: caña, empeine y suela
  a.part(tube([m, add(f, dir(sh, -2))], [3.3 * s, 2.9 * s], 0), B); a.part(smooth([add(heel, dir(fa + 90, 1.6 * s)), add(f, dir(fa + 90, 3.4 * s)), add(toe, dir(fa + 90, 1.5 * s)), add(toe, dir(fa, 1.8 * s)), add(toe, dir(fa - 90, 1.7 * s)), add(heel, dir(fa - 90, 1.8 * s))]), B, { sh: 1.1 });
  if (L.wrap) for (const u of [0.25, 0.5, 0.75]) { const q = [m[0] + (f[0] - m[0]) * u, m[1] + (f[1] - m[1]) * u], r = dir(sh + 90, 3 * s); a.line([add(q, r, -1), add(q, add(r, [0, 1]))], F ? ramp(L.wrap).d : L.wrap, 1.2); }
  // pernera amplia, recogida en la caña
  const e = add(m, dir(sh, 2.4 * s)); a.part(tube([h, [(h[0] + n[0]) / 2, (h[1] + n[1]) / 2], n, [(n[0] + e[0]) / 2, (n[1] + e[1]) / 2], e], [5.4 * W * s, 5.8 * W * s, 5.3 * W * s, 4.9 * W * fl * s, 3.6 * W * fl * s], 0.6), C, { sh: 2.1, hi: 1.1, in: (g, c) => { g.strokeStyle = c.d; g.lineWidth = 1; g.beginPath(); g.moveTo(n[0] - 3 * s, n[1] - 3 * s); g.lineTo(n[0] + 2 * s, n[1] - 0.5 * s); g.moveTo(n[0] - 2 * s, n[1] + 3 * s); g.lineTo(n[0] + 2.4 * s, n[1] + 1.4 * s); g.moveTo(h[0] - 1, h[1] + 5 * s); g.lineTo(h[0] + 3 * s, h[1] + 9 * s); g.stroke(); } });
  if (L.knee) a.part(oval(n[0] + 1.6 * s, n[1], 3 * s, 3.6 * s), F ? far(L.knee) : L.knee);
}
function arm(X, k) {
  const { a, J, L, s } = X, F = k === 'F', c = q => F ? far(q) : ramp(q), S = J['sh' + k], e = J['e' + k], h = J['ha' + k], w = L.armw || 1, mid = [(e[0] * 0.3 + h[0] * 0.7), (e[1] * 0.3 + h[1] * 0.7)];
  a.part(tube([e, mid, h], [2.7 * w * s, 2.7 * w * s, 2.1 * w * s]), c(L.fore || L.skin), { sh: 1.2 });
  if (L.bracer) a.part(tube([[(e[0] + h[0]) / 2, (e[1] + h[1]) / 2], [(e[0] * 0.14 + h[0] * 0.86), (e[1] * 0.14 + h[1] * 0.86)]], [3.1 * w * s, 2.8 * w * s], 0.2), c(L.bracer), { sh: 1.2 });
  const sl = L.sleeve || 0.5, q = [e[0] + (h[0] - e[0]) * Math.max(0, sl - 0.5) * 2, e[1] + (h[1] - e[1]) * Math.max(0, sl - 0.5) * 2], bell = L.bell || 1; if (sl > 0) a.part(tube(sl > 0.55 ? [S, e, q] : [S, [(S[0] + e[0]) / 2, (S[1] + e[1]) / 2], [S[0] + (e[0] - S[0]) * Math.min(1, sl * 2), S[1] + (e[1] - S[1]) * Math.min(1, sl * 2)]], [4.1 * w * s, 3.7 * w * s, 3.3 * w * s * bell]), c(L.sleeveC || L.top), { sh: 1.7, hi: 0.9 });
  a.part(oval(h[0], h[1], 2.7 * w * s, 2.7 * w * s), c(L.glove || L.skin), { sh: 1, hi: 0.8 });
}
function torso(X) {
  const { a, L, T, J } = X, W = L.wide || 1, wa = L.waist || 1; a.part(tube([add(J.neck, J.up, -2), add(J.neck, J.up, 4 * X.s)], [2.7 * X.s, 2.5 * X.s], 0), { ...ramp(L.skin), b: ramp(L.skin).d }, { sh: 0, hi: 0 });
  a.part(smooth([T(1.02, -2.5), T(0.9, -6.4 * W), T(0.6, -6.2 * W), T(0.2, -4.9 * W * wa), T(-0.12, -5.6 * W), T(-0.16, 5 * W), T(0.2, 4.8 * W * wa), T(0.6, 6.5 * W), T(0.9, 5.8 * W), T(1.02, 2.8)]), L.top, { sh: 2.4, hi: 1.3, in: (g, c) => L.chest?.(X, g, c) });
}
export function weapon(X, back) { const { J, L } = X, h = J.haN; L.weapon?.(X, h, X.J.p[10], back); }

// ---------- Rostro a tres cuartos ----------
function head(X) {
  const { a, H, HP, L, ex, s } = X, S = ramp(L.skin); L.hairBack?.(X); if (L.mask) return L.mask(X);
  a.part(smooth(HP([[-6.5, -6], [0, -9.5], [6.4, -7], [7.6, -1], [7.8, 1.6], [6.8, 4.6], [4.4, 8], [1.8, 8.6], [-2.4, 6], [-5.8, 2]])), L.skin, { sh: 1.5, hi: 0.9 }); a.part(oval(...H(-3.6, 1.2), 1.9 * s, 2.5 * s), L.skin, { sh: 0.9, hi: 0 });
  const st = (x, y, c) => { const q = H(x, y); a.stamp(q[0], q[1], c); }, dk = '#1a0f28', eye = L.eye || '#4a2a3a';
  if (ex === 'x') { for (const [x, y] of [[1, 0], [2, 1], [3, 0], [6, 0], [7, 1]]) st(x, y, dk); } else { for (const x of [1, 2, 3]) st(x, -1, dk); st(1, 0, '#fff8ec'); st(2, 0, eye); st(3, 0, dk); st(2, 1, eye); st(3, 1, mix(eye, '#ffffff', 0.35)); st(6, -1, dk); st(7, -1, dk); st(6, 0, eye); st(7, 0, dk); st(6, 1, mix(eye, '#ffffff', 0.3)); st(1, 1, S.d); }
  const br = L.brow || ramp(L.hair).d, by = ex === 'a' ? -3 : ex === 'x' ? -3 : -4; st(0, by - (ex === 'a' ? 1 : 0), br); st(1, by, br); st(2, by, br); st(3, by + (ex === 'a' ? 1 : 0), br); st(6, by + (ex === 'a' ? 1 : 0), br); st(7, by, br);
  st(5, 2, S.d); if (ex === 'a') { for (const x of [3, 4, 5, 6]) st(x, 4, '#5a1428'); for (const x of [3, 4, 5]) st(x, 5, '#b8404c'); st(3, 4, '#fff3e4'); st(4, 4, '#fff3e4'); } else if (ex === 'x') { st(3, 5, dk); st(4, 4, '#fff3e4'); st(5, 5, dk); } else { st(3, 5, S.o); st(4, 5, S.o); st(5, 5, S.o); }
  L.hair3?.(X); L.hat?.(X);
}
