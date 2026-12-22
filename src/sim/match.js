// Combate por asaltos. También JSON puro: es exactamente lo que se sincroniza en línea.
import { makeWorld, addFighter, step } from './world.js';
export const WINS = 2, ROUND = 90 * 60;
export function newMatch(o) { // o: {chars:[a,b], cpu:[bool,bool], skill, stage, seed}
  const m = { o, score: [0, 0], round: 0, phase: 'intro', t: 0, timer: ROUND, winner: -1, w: null }; nextRound(m); return m;
}
function nextRound(m) {
  m.round++; m.phase = 'intro'; m.t = 0; m.timer = ROUND; m.winner = -1; const w = m.w = makeWorld({ mode: 'versus', seed: m.o.seed + m.round * 7919, minX: 0, maxX: 560 });
  for (const i of [0, 1]) addFighter(w, m.o.chars[i], { x: i ? 350 : 210, face: i ? -1 : 1, team: i, ctl: m.o.cpu?.[i] ? 'cpu' : 'input', skill: m.o.skill ?? 1 });
}
export function stepMatch(m, a, b) {
  m.t++; const [A, B] = [m.w.fighters.find(f => f.team === 0), m.w.fighters.find(f => f.team === 1)];
  if (m.phase === 'intro') { m.w.ev = []; if (m.t === 1) m.w.ev.push({ e: 'round' }); if (m.t === 80) { m.phase = 'fight'; m.t = 0; m.w.ev.push({ e: 'go' }); } return m; }
  if (m.phase === 'over') { m.w.ev = []; return m; }
  if (m.phase === 'end') { // cámara lenta y siguiente asalto
    if (m.t < 50 ? m.t % 3 === 0 : true) { for (const f of m.w.fighters) if (f.ctl === 'cpu' && f.s === 'free') f.ai.cd = 99; m.w.calm = 1; step(m.w, {}); } else m.w.ev = [];
    if (m.t > 170) { if (Math.max(...m.score) >= WINS) { m.phase = 'over'; m.t = 0; } else nextRound(m); } return m;
  }
  step(m.w, { [A.id]: a, [B.id]: b }); m.timer--;
  if (A.hp <= 0 || B.hp <= 0 || m.timer <= 0) {
    const ra = A.hp / A.maxHp, rb = B.hp / B.maxHp; m.winner = ra === rb ? 2 : ra > rb ? 0 : 1; if (m.winner < 2) m.score[m.winner]++; else { m.score[0]++; m.score[1]++; if (m.score[0] >= WINS && m.score[1] >= WINS) m.score = [WINS - 1, WINS - 1]; }
    m.phase = 'end'; m.t = 0; m.w.ev.push({ e: 'roundend', winner: m.winner });
  }
  return m;
}
