// Simulación del duelo con profundidad: x a lo ancho, z hacia la pantalla, y altura.
// Es pura y determinista (sin DOM, reloj ni azar del navegador): vale para pruebas, máquina y red.
import { PEOPLE, TECHS } from './moves.js';
export const B = { L: 1, R: 2, U: 4, D: 8, A: 16, B: 32, G: 64, J: 128, DASH: 256, FOC: 512 };
export const RULES = { W: 720, Z: 64, WINS: 2, ROUND: 99 * 60, grav: 0.36, parry: 8, parryRest: 24, gap: 28, link: 30, charge: 46, chargeBonus: 0.6, chargeCost: 0.2, broken: 0.72 };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sgn = v => v < 0 ? -1 : 1;
const rnd = w => { w.rng = (w.rng * 1664525 + 1013904223) >>> 0; return w.rng / 4294967296; };

const fighter = (id, kind) => ({ id, kind, x: id ? 430 : 290, y: 0, z: 32, vx: 0, vy: 0, vz: 0, face: id ? -1 : 1, s: 'idle', t: 0, hp: PEOPLE[kind].hp, st: 100, res: 0, blade: 100, mv: null, ch: 0, chd: 0, con: 0, hm: 0, cds: {}, gap: 0, buf: [], q: null, prev: 0, gt: 99, still: 0, combo: 0, jug: 0, inv: 0, dx: 0, dz: 0, tired: 0, dash0: 0, nh: 0, nb: 0, np: 0, nm: 0, nx: 0, deny: '', last: 0 });
export function newDuel(o) { // o: {chars:[a,b], cpu:[bool,bool], skill:0..2, stage, seed}
  return { o, round: 1, score: [0, 0], phase: 'intro', t: 0, timer: RULES.ROUND, winner: -1, w: { t: 0, rng: (o.seed || 1) >>> 0, stop: 0, sf: null, fighters: o.chars.map((c, i) => fighter(i, c)), projs: [], pid: 0, ev: [] }, ai: [{}, {}] };
}
export function stepDuel(m, a = 0, b = 0) {
  const w = m.w; m.t++; w.ev = [];
  if (m.phase === 'over') return m; if (m.phase === 'intro') { for (const [i, v] of [a, b].entries()) w.fighters[i].prev = v; for (const f of w.fighters) f.t++; if (m.t >= 130) { m.phase = 'fight'; m.t = 0; } return m; }
  const bits = [a, b]; for (const i of [0, 1]) if (m.o.cpu?.[i] && !m.o.train) bits[i] = m.phase === 'fight' && !w.stop && !w.sf ? think(w, m.ai[i], i, m.o.skill ?? 1) : m.ai[i].out || 0;
  stepWorld(w, m.phase === 'fight' ? bits : [0, 0]);
  if (m.o.train && m.phase === 'fight') { m.timer = RULES.ROUND; for (const f of w.fighters) { f.st = Math.min(100, f.st + 0.5); f.res = 100; f.blade = 100; for (const k in f.cds) f.cds[k] = Math.min(f.cds[k], 20); if (f.hp <= 0) f.hp = 1; if (f.s === 'idle' && f.still > 40) f.hp = PEOPLE[f.kind].hp; } return m; }
  if (m.phase === 'fight') {
    if (!w.sf && !w.stop) m.timer--; const [p, q] = w.fighters, dead = p.hp <= 0 || q.hp <= 0;
    if (dead || m.timer <= 0) { const r = p.hp / PEOPLE[p.kind].hp - q.hp / PEOPLE[q.kind].hp; m.winner = Math.abs(r) < 1e-9 ? 2 : r > 0 ? 0 : 1; m.phase = 'end'; m.t = 0; if (m.winner === 2) { m.score[0]++; m.score[1]++; } else m.score[m.winner]++; }
  } else if (m.phase === 'end') {
    const f = w.fighters[m.winner]; if (f && m.t > 50 && f.y === 0 && f.s === 'idle') set(f, 'win');
    if (m.t > 190) { const [x, y] = m.score; if ((x >= RULES.WINS || y >= RULES.WINS) && x !== y) { m.phase = 'over'; m.winner = x > y ? 0 : 1; m.t = 0; return m; } m.round++; const res = w.fighters.map(v => v.res); m.w = { ...w, stop: 0, sf: null, projs: [], ev: [], fighters: m.o.chars.map((c, i) => ({ ...fighter(i, c), res: res[i] * 0.5 })) }; m.phase = 'intro'; m.t = 0; m.timer = RULES.ROUND; m.winner = -1; m.ai = [{}, {}]; }
  } return m;
}
function set(f, s) { f.s = s; f.t = 0; if (s !== 'move') { f.mv = null; f.ch = f.chd = 0; } }
const free = f => f.s === 'idle' || f.s === 'walk' || f.s === 'guard' || f.s === 'focus';
export const mdef = f => f.mv && PEOPLE[f.kind].m[f.mv];
export function canTech(f, k) { const m = PEOPLE[f.kind].m[k]; if (f.cds[k] > 0) return 'Aún no'; if (m.final && f.res < 100) return 'Falta Resonancia'; if (f.st < m.cost) return 'Sin aliento'; if (f.gap > 0 && !(f.s === 'move' && f.con && !f.mv.startsWith('t'))) return 'Muy seguido'; return ''; }

function begin(w, f, k) {
  const m = PEOPLE[f.kind].m[k], tech = k[0] === 't', o = w.fighters[1 - f.id]; if (tech) { const no = canTech(f, k); if (no) { f.deny = no; f.nx++; return false; } f.cds[k] = m.cd + m.dur; f.gap = m.dur + RULES.gap; if (m.final) { f.res = 0; w.sf = { id: f.id, t: 52 }; } }
  else if (m.cost > f.st) return false; f.st = Math.max(0, f.st - m.cost); if (!m.air) f.face = sgn(o.x - f.x || f.face); set(f, 'move'); f.mv = k; f.con = 0; f.hm = 0; f.q = null; f.still = 0; f.nm++; return true;
}
export function command(f, now, btn) { // lee la secuencia desde el último "guardia"
  let s = '', t = now; for (let i = f.buf.length - 1; i >= 0; i--) { const [c, q] = f.buf[i]; if (t - q > RULES.link) return null; s = c + s; t = q; if (c === 'G') { s += btn; return TECHS.find(k => PEOPLE[f.kind].m[k].key === s) || null; } } return null;
}
function hurt(w, a, d, h, o = {}) { // a golpea a d con h. Devuelve qué ocurrió
  if (d.hp <= 0 || d.inv > 0 || d.s === 'down' || d.s === 'getup' || (d.s === 'fly' && d.jug > 5)) return ''; const dm = mdef(d), from = o.x ?? a.x, side = sgn(d.x - from || a.face), P = PEOPLE[a.kind];
  if (dm?.inv && d.t >= dm.inv[0] && d.t <= dm.inv[1]) return '';
  if (dm?.counter && !h.unb && d.t >= dm.counter[0] && d.t <= dm.counter[1]) { d.np++; d.res = Math.min(100, d.res + 10); w.stop = 10; if (!o.proj) set(a, 'stun'), a.t = 22; begin(w, d, 'r3'); if (o.proj) { d.x = clamp(a.x - d.face * 60, 14, RULES.W - 14); d.z = a.z; } return 'counter'; }
  const weak = a.blade <= 0 ? RULES.broken : 1; let dmg = h.d * (1 + (o.ch || 0) * RULES.chargeBonus) * weak * Math.max(0.4, 1 - Math.max(0, a.combo - 2) * 0.09);
  if (d.s === 'guard' && d.face === -side && !h.unb) {
    if (d.gt <= RULES.parry) { d.np++; d.res = Math.min(100, d.res + 12); d.st = Math.min(100, d.st + 10); w.stop = 11; if (!o.proj) { set(a, 'stun'); a.vx = side * -2; a.t = 14; } return 'parry'; }
    d.nb++; d.st -= dmg * 0.62 * P.wt; d.blade = Math.max(0, d.blade - dmg * 0.3); d.hp = Math.max(1, d.hp - dmg * (d.blade <= 0 ? 0.3 : 0.08)); d.vx = side * Math.min(4, Math.abs(h.kb) * 0.7); d.bs = 10; w.stop = 4; a.res = Math.min(100, a.res + dmg * 0.1); if (d.st <= 0) { d.st = 0; d.nh++; set(d, 'stun'); d.t = -14; } return 'block';
  }
  a.combo = d.s === 'hurt' || d.s === 'fly' || d.s === 'stun' ? a.combo + 1 : 1; a.comboT = 70; d.hp = Math.max(0, d.hp - dmg); d.nh++; d.last = dmg; a.res = Math.min(100, a.res + dmg * 0.24); d.res = Math.min(100, d.res + dmg * 0.13); if (h.drain) d.st = Math.max(0, d.st - h.drain); w.stop = Math.round(clamp(dmg * 0.24, 4, 12));
  if (dm?.armor && d.t >= dm.armor[0] && d.t <= dm.armor[1] && d.hp > 0 && !h.unb) return 'hit';
  const wt = PEOPLE[d.kind].wt; d.vx = side * h.kb / wt; d.vz = 0; d.face = -side; if (h.kb < 0) d.vz = clamp((a.z - d.z) * 0.08, -2, 2);
  if (h.ky > 0 || d.y > 0 || d.hp <= 0) { d.jug = d.s === 'fly' ? d.jug + 1 : 0; set(d, 'fly'); d.vy = Math.max(h.ky, d.hp <= 0 ? 4.4 : 2.4) / Math.sqrt(wt) * (1 - d.jug * 0.08); } else { set(d, 'hurt'); d.hs = h.hs; } d.q = null; return 'hit';
}
function control(w, f, o, b) {
  const P = PEOPLE[f.kind], down = b & ~f.prev, T = w.t; const fwd = f.face > 0 ? B.R : B.L, bwd = f.face > 0 ? B.L : B.R; for (const [k, c] of [[B.G, 'G'], [fwd, 'F'], [bwd, 'B'], [B.U, 'U'], [B.D, 'D']]) if (down & k) f.buf.push([c, T]); if (f.buf.length > 9) f.buf.splice(0, f.buf.length - 9);
  if (down & B.G) { f.gt = f.guardRest > 0 ? 99 : 0; f.guardRest = RULES.parryRest; }
  if (down & (B.A | B.B)) { const btn = down & B.B ? 'B' : 'A', c = command(f, T, btn); f.q = { k: c || btn, t: 13 }; if (c) f.buf = []; }
  if (f.s === 'move') { // encadenar
    const m = mdef(f); if (m.hold && f.t === m.hold) { if (b & (B.A | B.B) && f.ch < RULES.charge && f.st > 0) { f.ch++; f.st = Math.max(0, f.st - RULES.chargeCost); f.t--; } }
    if (f.q && f.s === 'move') { const k = f.q.k; if (k[0] === 't' && f.con && f.mv[0] !== 't' && f.mv !== 'r3' && f.y === 0) begin(w, f, k) || (f.q = null); else if (k === 'A' && m.next && f.t >= m.from) begin(w, f, m.next); else if (k === 'B' && f.con && f.mv[0] === 'a' && f.t >= 8) begin(w, f, 'b1'); }
    return;
  }
  if (f.s === 'jump' || f.s === 'air') { if (f.q && (f.q.k === 'A' || f.q.k === 'B')) begin(w, f, 'ja'); else { const ax = (b & B.R ? 1 : 0) - (b & B.L ? 1 : 0); f.vx += (ax * P.walk * 1.2 - f.vx) * 0.05; } return; }
  if (f.s === 'dash') { if (f.q && f.t > 3) { const k = f.q.k; if (k[0] === 't') begin(w, f, k) || (f.q = null); else begin(w, f, 'da'); } else if (down & B.J && f.t > 3) hop(f, P, f.dx * 1.6); return; }
  if (!free(f)) return; f.face = sgn(o.x - f.x || f.face);
  if (f.q) { const k = f.q.k; if (begin(w, f, k === 'A' ? 'a1' : k === 'B' ? 'b1' : k)) return; f.q = null; }
  const ax = (b & B.R ? 1 : 0) - (b & B.L ? 1 : 0), az = (b & B.D ? 1 : 0) - (b & B.U ? 1 : 0);
  if (down & B.J) return hop(f, P, ax * P.walk * 1.35); if (down & B.DASH && f.st >= 9) { f.st -= 9; set(f, 'dash'); const n = ax || az ? Math.hypot(ax, az) : 1; f.dx = ax || az ? ax / n : -f.face; f.dz = az / n; f.inv = 8; f.nm++; return; }
  if (b & B.G) { if (f.s !== 'guard') set(f, 'guard'); f.vx *= 0.8; f.vz = 0; return; } if (b & B.FOC) { if (f.s !== 'focus') set(f, 'focus'); f.vx = f.vz = 0; return; }
  if (ax || az) { if (f.s !== 'walk') set(f, 'walk'); const n = ax && az ? 0.8 : 1, k = ax && ax !== f.face ? 0.82 : 1; f.vx = ax * P.walk * n * k; f.vz = az * P.walk * 0.62 * n; } else { if (f.s !== 'idle') set(f, 'idle'); f.vx *= 0.6; f.vz *= 0.5; }
}
function hop(f, P, vx) { set(f, 'jump'); f.vy = P.jump || 6.3; f.vx = vx; f.vz *= 0.8; f.nm++; }

export function stepWorld(w, bits) {
  const F = w.fighters; if (w.sf) { if (--w.sf.t <= 0) w.sf = null; for (const f of F) f.prev = bits[f.id]; return; } if (w.stop > 0) { w.stop--; for (const f of F) { const d = bits[f.id] & ~f.prev; if (d) { const s = w.stop; latch(w, f, d); w.stop = s; } f.prev = bits[f.id]; } return; } w.t++;
  for (const f of F) {
    const o = F[1 - f.id], P = PEOPLE[f.kind]; f.t++; f.gt++; if (f.guardRest > 0) f.guardRest--; if (f.gap > 0) f.gap--; if (f.inv > 0) f.inv--; if (f.bs > 0) f.bs--; if (f.comboT > 0 && --f.comboT === 0) f.combo = 0; for (const k in f.cds) if (f.cds[k] > 0) f.cds[k]--; if (f.q && --f.q.t <= 0) f.q = null;
    if (f.hp > 0) control(w, f, o, bits[f.id]); f.prev = bits[f.id];
    f.still = f.s === 'idle' ? f.still + 1 : 0; f.st = Math.min(100, f.st + (f.s === 'focus' ? (f.t > 14 ? 0.85 : 0.1) : f.s === 'idle' ? (f.still > 20 ? 0.3 : 0.17) : f.s === 'walk' ? 0.13 : f.s === 'guard' || f.s === 'dash' || f.s === 'move' ? 0 : 0.08)); if (f.s === 'focus' && f.t > 14) f.blade = Math.min(100, f.blade + 0.12);
    const m = mdef(f);
    switch (f.s) {
      case 'move': {
        if (!m.air && f.y === 0) f.vx *= 0.72; f.vz *= 0.6; for (const [a, b, v] of m.mot) if (f.t >= a && f.t < b) f.vx = f.face * v; if (f.mv !== 'ja' && f.t < 14) f.vz = clamp((o.z - f.z) * 0.12, -1, 1); // endereza un poco hacia el rival
        if (m.jump && f.t === m.jump[0]) { f.vy = m.jump[1]; f.vx = f.face * m.jump[2]; } if (m.dive && f.t >= m.dive && f.y > 0) f.vy = Math.min(f.vy, -7.5);
        if (m.blink && f.t === m.blink) { f.x = clamp(o.x + f.face * 40, 14, RULES.W - 14); f.z = o.z; f.face = sgn(o.x - f.x || -f.face); }
        if (m.pull && f.t >= m.pull[0] && f.t < m.pull[1] && Math.abs(o.x - f.x) < m.pull[3] && o.s !== 'down' && o.s !== 'dash' && (o.x - f.x) * f.face > 46) { o.x -= f.face * m.pull[2] * (o.s === 'guard' ? 0.4 : 1); o.z += clamp(f.z - o.z, -0.7, 0.7); }
        const c = f.ch / RULES.charge; m.hits.forEach((h, i) => { if (f.t < h.a || f.t > h.b || f.hm & 1 << i) return; const dx = (o.x - f.x) * f.face; if (dx < h.x0 - 9 || dx > h.x1 + 9 || Math.abs(o.z - f.z) > h.dz || o.y + 66 < f.y + h.y0 || o.y > f.y + h.y1) return; f.hm |= 1 << i; const r = hurt(w, f, o, h, { ch: c }); if (r === 'hit' || r === 'block') f.con = 1; });
        if (f.s !== 'move') break; for (const p of m.proj || []) if (f.t === p.t && f.ps !== p.t + f.nm * 1000) { f.ps = p.t + f.nm * 1000; w.projs.push({ ...p, id: w.pid++, own: f.id, mv: f.mv, x: p.sky ? clamp(o.x + o.vx * 14 + (rnd(w) - 0.5) * 30, 20, RULES.W - 20) : f.x + f.face * p.x, z: p.sky ? o.z : f.z, vx: p.vx * f.face, face: f.face, age: 0, ch: c, left: p.n || 1, rest: 0 }); }
        if (f.t >= m.dur && f.y === 0) set(f, 'idle'); else if (m.air && f.t >= m.dur) set(f, 'air'); break;
      }
      case 'dash': { const u = f.t / 16; f.vx = f.dx * P.dash * (1 - u * 0.5); f.vz = f.dz * P.dash * 0.5 * (1 - u * 0.5); if (f.t >= 16) { set(f, 'idle'); f.vx *= 0.3; } break; }
      case 'hurt': f.vx *= 0.86; if (f.t >= f.hs) set(f, 'idle'); break; case 'stun': f.vx *= 0.85; if (f.t >= 44) set(f, 'idle'); break;
      case 'down': f.vx *= 0.8; if (f.hp > 0 && f.t > 26) { set(f, 'getup'); f.inv = 26; } break; case 'getup': f.vx = 0; if (f.t >= 16) set(f, 'idle'); break; case 'win': f.vx = f.vz = 0; break;
      case 'idle': case 'guard': case 'focus': if (f.hp <= 0) set(f, 'down'); break;
    }
    if (f.y > 0 || f.vy > 0) { f.vy -= RULES.grav; f.y += f.vy; if (f.y <= 0) { f.y = 0; f.vy = 0; if (f.s === 'jump' || f.s === 'air' || f.mv === 'ja') { set(f, 'land'); } else if (f.s === 'fly') { set(f, 'down'); f.nd = (f.nd || 0) + 1; } } } else f.vy = 0;
    if (f.s === 'land') { f.vx *= 0.5; if (f.t > 5) set(f, 'idle'); }
    f.x = clamp(f.x + f.vx, 14, RULES.W - 14); f.z = clamp(f.z + f.vz, 0, RULES.Z);
  }
  const [a, b] = F, dx = b.x - a.x; if (Math.abs(dx) < 20 && Math.abs(b.z - a.z) < 9 && Math.abs(b.y - a.y) < 44 && ![a, b].some(f => f.s === 'down' || f.s === 'fly' || mdef(f)?.ghost)) { const p = (20 - Math.abs(dx)) / 2 * sgn(dx || 1); a.x = clamp(a.x - p, 14, RULES.W - 14); b.x = clamp(b.x + p, 14, RULES.W - 14); }
  if (Math.abs(b.x - a.x) > 400) { const c = (a.x + b.x) / 2; for (const f of F) f.x = clamp(f.x, c - 200, c + 200); }
  for (const p of w.projs) {
    p.age++; p.life--; const o = F[1 - p.own], f = F[p.own]; if (p.rest > 0) p.rest--; p.x += p.vx; p.z = clamp(p.z + p.vz, -4, RULES.Z + 4); if (p.home) p.z += clamp(o.z - p.z, -p.home, p.home); if (p.sky) p.y = p.age < 22 ? 150 : Math.max(0, p.y - 13); const live = p.sky ? p.age >= 26 && p.age < 36 : 1; if (!live || p.rest) continue;
    if (Math.abs(o.x - p.x) < p.r + 9 && Math.abs(o.z - p.z) < p.dz && o.y < p.y + p.h && o.y + 64 > p.y) { const r = hurt(w, f, o, p, { proj: 1, x: p.x - sgn(p.vx || f.face) * 20, ch: p.ch }); if (r === 'parry') { p.own = o.id; p.vx = -p.vx * 1.2; p.face = -p.face; p.vz = 0; p.life = Math.max(p.life, 50); p.kb = Math.abs(p.kb); continue; } if (r) { p.left--; p.rest = p.every || 0; if (p.left <= 0 && !p.sky) p.life = 0; } }
  }
  for (const p of w.projs) for (const q of w.projs) if (p.own !== q.own && p.life > 0 && q.life > 0 && !p.sky && !q.sky && !p.n && !q.n && Math.abs(p.x - q.x) < p.r + q.r && Math.abs(p.z - q.z) < 14) p.life = q.life = 0;
  w.projs = w.projs.filter(p => p.life > 0 && p.x > -40 && p.x < RULES.W + 40);
}
function latch(w, f, d) { // pulsaciones durante la pausa de impacto: no se pierden
  const fwd = f.face > 0 ? B.R : B.L, bwd = f.face > 0 ? B.L : B.R; for (const [k, c] of [[B.G, 'G'], [fwd, 'F'], [bwd, 'B'], [B.U, 'U'], [B.D, 'D']]) if (d & k) f.buf.push([c, w.t]); if (d & (B.A | B.B)) { const btn = d & B.B ? 'B' : 'A', c = command(f, w.t, btn); f.q = { k: c || btn, t: 13 }; if (c) f.buf = []; }
}

// ---------- Rival de la máquina: pulsa los mismos botones que una persona ----------
const LV = [{ re: 34, blk: 0.18, tech: 0.25, agg: 0.4 }, { re: 20, blk: 0.42, tech: 0.5, agg: 0.62 }, { re: 11, blk: 0.7, tech: 0.75, agg: 0.8 }];
function think(w, a, i, skill) {
  const f = w.fighters[i], o = w.fighters[1 - i], L = LV[skill], R = () => rnd(w); a.keys ||= []; a.wait = (a.wait || 0) - 1; if (f.s === 'hurt' || f.s === 'fly' || f.s === 'down') a.keys = [];
  if (a.keys.length) { const k = a.keys[0]; if (--k[1] <= 0) a.keys.shift(); return a.out = k[0]; }
  const dx = o.x - f.x, ad = Math.abs(dx), dz = o.z - f.z, F = f.face > 0 ? B.R : B.L, K = f.face > 0 ? B.L : B.R, om = mdef(o), toZ = dz > 5 ? B.D : dz < -5 ? B.U : 0;
  const seq = k => { const s = PEOPLE[f.kind].m[k].key, map = { G: B.G, F: B.G | F, B: s => B.G | K, U: B.G | B.U, D: B.G | B.D }; const n = skill === 2 ? 2 : skill ? 4 : 6; a.keys = [[0, 1]]; [...s].forEach((c, j) => { if (j === s.length - 1) a.keys.push([B.G, 1], [c === 'A' ? B.A : B.B, 3 + (R() < 0.25 ? 26 : 0)]); else { const v = c === 'B' ? B.G | K : map[c]; a.keys.push([v, n], [B.G, 2]); } }); };
  if (a.seen !== o.nm) { a.seen = o.nm; a.threat = R() < L.blk; a.tr = L.re * (0.3 + R() * 0.5); } if (om && a.threat && ad < 120 && Math.abs(dz) < 24 && f.s !== 'move') { if (o.t > a.tr && o.t < (om.hits.at(-1)?.b ?? 20) + 2) { if (om.hits[0]?.unb || R() < 0.02) { a.keys = [[(toZ ? toZ ^ 12 : B.D) | B.DASH, 3]]; return a.out = 0; } return a.out = B.G; } }
  const pj = w.projs.find(p => p.own !== i && Math.abs(p.x - f.x) < 70 && Math.abs(p.z - f.z) < p.dz + 4); if (pj && R() < L.blk * 0.25) { a.keys = pj.unb ? [[B.D | B.DASH, 3], [0, 4]] : [[B.G, 18]]; return a.out = 0; }
  if (f.s === 'move') { if (f.con && a.wait <= 0) { a.wait = 6; if (R() < L.tech * 0.5) { const c = TECHS.filter(k => !canTech(f, k) && k !== 't3'); if (c.length) { seq(c[Math.floor(R() * c.length)]); return a.out = 0; } } if (R() < 0.5 + L.agg / 2) a.keys = [[B.A, 2], [0, 3]]; } return a.out = 0; }
  if (a.wait > 0) return a.out = a.hold || 0; a.wait = Math.round(L.re * (0.4 + R() * 0.7)); a.hold = 0; const near = ad < 78 && Math.abs(dz) < 13;
  if (o.s === 'down' || o.s === 'getup') { a.hold = ad < 70 ? K : f.st < 70 ? B.FOC : 0; return a.out = a.hold; } if (f.st < 22 && ad > 110) { a.hold = B.FOC; a.wait = 30; return a.out = B.FOC; }
  if (R() < L.tech * (near ? 0.45 : 0.3)) { const c = TECHS.filter(k => { const m = PEOPLE[f.kind].m[k]; if (canTech(f, k)) return 0; if (m.counter) return om && ad < 100; const far = m.proj && !m.hits.length; return far ? ad > 70 && ad < 260 && Math.abs(dz) < 20 : m.pull ? ad < 200 : ad < (m.hits[0]?.x1 || 60) + (m.mot[0] ? 26 : 8) + (m.jump ? m.jump[2] * 14 : 0) && Math.abs(dz) < (m.hits[0]?.dz || 12) + 6; }); if (c.length) { const fin = c.find(k => k === 't5'); seq(fin && R() < 0.7 ? fin : c[Math.floor(R() * c.length)]); return a.out = 0; } }
  if (near) { const r = R(); if (r < L.agg) a.keys = R() < 0.78 ? [[B.A, 2], [0, 5]] : [[B.B, 2 + (R() < 0.3 ? 24 : 0)], [0, 3]]; else if (r < L.agg + 0.12) a.keys = [[K | B.DASH, 3]]; else if (r < L.agg + 0.2) a.keys = [[F | B.J, 3], [F, 14], [B.A, 3]]; else a.hold = R() < 0.5 ? B.G : K; return a.out = 0; }
  a.hold = (ad > 66 ? F : 0) | toZ; if (ad > 150 && R() < 0.35) a.keys = [[F | toZ, 2], [F | toZ | B.DASH, 3], [F, 12]]; else if (ad > 80 && ad < 130 && R() < 0.12) a.keys = [[F | B.J, 3], [F, 16], [B.A, 3]]; else if (R() < 0.12) { a.hold = R() < 0.5 ? B.U : B.D; } return a.out = a.hold;
}
