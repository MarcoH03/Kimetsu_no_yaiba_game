// Inteligencia de las sordinas y de los héroes manejados por la máquina.
import { MOVES } from './moves.js';
import { KINDS } from './kinds.js';
import { K, rnd, nearest, canTech } from './world.js';

export function enemyBrain(w, f) {
  const k = KINDS[f.kind], o = nearest(w, f), a = f.ai;
  if (!o || w.calm) return { b: 0 };
  const dx = o.x - f.x, d = Math.abs(dx), face = dx > 0 ? 1 : -1, toward = face > 0 ? K.R : K.L, away = face > 0 ? K.L : K.R;
  if (f.s !== 'free') { return { b: 0 }; }
  f.face = face;
  if (k.fly) a.hy = (k.boss ? -k.fly : -k.fly - 8) + Math.sin((w.tick + f.id * 40) * 0.05) * 7;
  if (a.cd > 0) a.cd--;
  if (a.cd <= 0) {
    // No atacan más de dos a la vez
    const busy = w.fighters.filter(q => q.team === f.team && q.id !== f.id && q.s === 'move').length;
    const opts = k.moves.filter(m => d >= m[1] && d <= m[2] && !(m[0] === 'mad_brood' && w.fighters.filter(q => q.brood).length >= 2));
    if (opts.length && (busy < 2 || k.boss)) {
      let r = rnd(w) * opts.reduce((s, m) => s + m[3], 0), pick = opts[0];
      for (const m of opts) { r -= m[3]; if (r <= 0) { pick = m; break; } }
      const rage = k.boss && f.hp < f.maxHp * 0.45 ? 0.5 : 1;
      a.cd = Math.round((k.cool[0] + rnd(w) * (k.cool[1] - k.cool[0])) * rage);
      return { b: 0, mv: pick[0], face };
    }
  }
  const keep = k.keep || k.moves[0][2] * 0.7;
  if (d > keep + 12) return { b: toward };
  if (k.keep && d < k.keep - 40) return { b: away };
  if (!k.keep && a.cd > 40 && d < keep * 0.6) return { b: (w.tick + f.id * 31) % 90 < 50 ? away : 0 };
  return { b: 0 };
}

// skill: 0 fácil · 1 normal · 2 difícil
export function heroBrain(w, f) {
  const a = f.ai, o = nearest(w, f), sk = a.skill;
  if (!o || w.calm) { // acompañante: sigue a quien lidera
    const lead = w.fighters.find(q => q.team === f.team && q.ctl === 'input'); if (!lead) return 0;
    const dx = lead.x - f.face * 0 - f.x; return Math.abs(dx) > 46 ? (dx > 0 ? K.R : K.L) | (Math.abs(dx) > 140 ? K.RUN : 0) : 0;
  }
  const dx = o.x - f.x, d = Math.abs(dx), to = dx > 0 ? K.R : K.L, away = dx > 0 ? K.L : K.R;
  if (f.s === 'charge') return a.hold-- > 0 && d > 30 ? a.b : 0;
  // Reacción defensiva
  const m = o.s === 'move' && MOVES[o.mv], threat = (m && o.t < m.start + 4 && o.face === -Math.sign(dx) && d < 78 && (m.hits.length || d < 50)) || w.projs.some(p => p.team !== f.team && Math.abs(p.x - f.x) < 46 && Math.sign(p.vx) === Math.sign(f.x - p.x));
  if (threat && f.s === 'free' && a.th !== o.mv + ':' + (o.t < 3 ? w.tick : 0)) {
    if (!a.dec) a.dec = rnd(w) < [0.22, 0.5, 0.8][sk] ? 1 : 2;
    if (a.dec === 1) return m && m.unb ? K.U | away : K.D | (dx > 0 ? K.R : K.L);
  } else if (!threat) a.dec = 0;
  if (f.s === 'block') return threat ? K.D : 0;
  if (a.t-- > 0) return a.b;
  const r = rnd(w); a.t = [22, 14, 9][sk] + Math.floor(rnd(w) * 10);
  if (f.st < 22 && d > 90) { a.t = 50; return a.b = K.FOCUS; }
  const slots = (f.sets[f.set] || []).map((id, i) => [id, i]).filter(([id]) => id && !canTech(f, id));
  for (const [id, i] of slots) {
    const q = MOVES[id], reach = q.proj.length ? 210 : Math.max(...q.hits.map(h => Math.abs(h.x) + h.w / 2)) + q.move.reduce((s, v) => s + Math.max(0, v.vx) * (v.b - v.a), 0) * 0.8;
    if (d < reach && (q.final || r < [0.16, 0.3, 0.42][sk]) && (q.final || !q.proj.length || d > 46)) { a.t = 3; a.hold = rnd(w) < 0.3 ? Math.floor(rnd(w) * 45) : 2; a.b = [K.T1, K.T2, K.T3][i]; if (dx > 0 !== f.face > 0) f.face = Math.sign(dx); return a.b; }
  }
  if (!slots.length && r < 0.3 || r < 0.04 || (f.res >= 100 && !(f.sets[f.set] || []).some(id => MOVES[id]?.final))) { a.t = 1; a.b = 0; return K.SWAP; }
  if (d < 60 && o.y < -40 && f.y >= 0) { a.t = 12; a.b = to; return K.U | to; }
  if (d < 50 && f.y < 0) { a.t = 3; a.b = to; return K.ATK | to; }
  if (d < 46) { if (r < [0.5, 0.75, 0.9][sk]) { a.t = 3; a.b = 0; return K.ATK | to; } return a.b = r < 0.95 ? away : K.U | to; }
  if (r < 0.1) return a.b = away;
  if (r < 0.16) { a.t = 6; return a.b = K.U | to; }
  return a.b = to | (d > 120 && f.st > 40 ? K.RUN : 0);
}
