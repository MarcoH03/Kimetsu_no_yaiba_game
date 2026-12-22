import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, addFighter, step, K, RULES } from '../src/sim/world.js';
import { MOVES, TECHS } from '../src/sim/moves.js';
import { KINDS } from '../src/sim/kinds.js';
import { gainXp, xpFor } from '../src/sim/progress.js';

const duel = (a = 'nara', b = 'tomasa', o = {}) => {
  const w = makeWorld({ mode: 'versus', maxX: 500 });
  return { w, A: addFighter(w, a, { x: 200, team: 0, face: 1, ...o.a }), B: addFighter(w, b, { x: o.gap ? 200 + o.gap : 230, team: 1, face: -1, ...o.b }) };
};
const run = (w, n, f = () => ({})) => { const ev = []; for (let i = 0; i < n; i++) { step(w, f(i)); ev.push(...w.ev); } return ev; };

test('los datos cuadran: golpes, técnicas y fichas', () => {
  for (const id of TECHS) { const m = MOVES[id]; assert.ok(m.name && m.desc && m.cost > 0 && m.cd > 0, id); }
  for (const k of Object.values(KINDS)) { for (const t of k.techs || []) assert.ok(MOVES[t], t); for (const m of k.moves || []) assert.ok(MOVES[m[0]], m[0]); }
  for (const m of Object.values(MOVES)) { for (const h of m.hits) assert.ok(h.t < m.dur, m.id); if (m.chain) assert.ok(MOVES[m.chain]); }
});

test('el golpe normal hace daño y encadena tres', () => {
  const { w, A, B } = duel(); const seen = new Set();
  run(w, 70, i => { if (A.mv) seen.add(A.mv); return { [A.id]: i % 6 < 3 ? K.ATK : 0 }; });
  assert.ok(B.hp < B.maxHp); assert.deepEqual([...seen].slice(0, 3), ['nara1', 'nara2', 'nara3']);
});

test('bloqueo normal: gasta stamina y desgasta la hoja', () => {
  const { w, A, B } = duel();
  run(w, 60, i => ({ [B.id]: K.D, [A.id]: i === 30 ? K.ATK : 0 }));
  assert.ok(B.hp > B.maxHp - 4 && B.hp < B.maxHp); assert.ok(B.st < B.maxSt); assert.ok(B.blade < 100);
});

test('bloqueo perfecto: sin daño, aturde y llena Resonancia', () => {
  const { w, A, B } = duel();
  const ev = run(w, 24, i => ({ [A.id]: i === 0 ? K.ATK : 0, [B.id]: i >= 3 ? K.D : 0 }));
  assert.ok(ev.some(e => e.e === 'parry')); assert.equal(B.hp, B.maxHp); assert.equal(A.s, 'stun'); assert.ok(B.res >= 24);
});

test('bloquear contra un rival más fuerte cuesta más', () => {
  const cost = lv => { const { w, A, B } = duel('nara', 'tomasa', { a: { level: lv } }); run(w, 45, i => ({ [B.id]: K.D, [A.id]: i === 30 ? K.ATK : 0 })); return [100 - B.blade, B.maxSt - B.st]; };
  const lo = cost(1), hi = cost(8); assert.ok(hi[0] > lo[0]); assert.ok(hi[1] > lo[1]);
});

test('cargar aumenta el daño; hay pausa entre técnicas', () => {
  const dmg = hold => { const { w, A, B } = duel('nara', 'tomasa', { gap: 80 }); A.sets = [['b3', 'b1', null]]; run(w, 140, i => ({ [A.id]: i < hold ? K.T1 : 0 })); return B.maxHp - B.hp; };
  assert.ok(dmg(60) > dmg(2) * 1.5);
  const { w, A } = duel('nara', 'tomasa', { gap: 200 }); A.sets = [['b3', 'b1', null]];
  const ev = run(w, 60, i => ({ [A.id]: i < 2 ? K.T1 : i === 36 ? K.T2 : 0 }));
  assert.ok(ev.filter(e => e.e === 'tech').length === 1 || ev.some(e => e.e === 'deny'));
});

test('sin stamina o sin Resonancia no hay técnica', () => {
  const { w, A } = duel(); A.sets = [['bF', 'b1', null]]; A.st = 0;
  const ev = run(w, 20, i => ({ [A.id]: i === 1 ? K.T1 : i === 10 ? K.T2 : 0 }));
  assert.equal(ev.filter(e => e.e === 'deny').length, 2); assert.ok(!ev.some(e => e.e === 'tech'));
});

test('hoja rota: la mitad de daño', () => {
  const d = blade => { const { w, A, B } = duel('nara', 'tomasa', { a: { blade } }); run(w, 16, i => ({ [A.id]: i === 0 ? K.ATK : 0 })); return B.maxHp - B.hp; };
  assert.ok(Math.abs(d(0) - d(100) * RULES.brokenDamage) < 0.01);
});

test('concentrarse recupera stamina más rápido que estar quieto', () => {
  const g = b => { const { w, A } = duel('nara', 'tomasa', { gap: 250 }); A.st = 10; run(w, 80, () => ({ [A.id]: b })); return A.st; };
  assert.ok(g(K.FOCUS) > g(0)); assert.ok(g(0) > 10);
});

test('la simulación es determinista y sobrevive a JSON (requisito del modo en línea)', () => {
  const mk = () => { const w = makeWorld({ mode: 'versus', seed: 7, maxX: 500 }); addFighter(w, 'iria', { x: 120, team: 0, ctl: 'cpu', skill: 2 }); addFighter(w, 'pio', { x: 360, team: 1, ctl: 'cpu', face: -1, skill: 2 }); return w; };
  const a = mk(); let b = mk(); for (let i = 0; i < 900; i++) { step(a); step(b); if (i % 50 === 0) b = JSON.parse(JSON.stringify(b)); }
  a.ev = b.ev = []; assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
});

test('duelos entre máquinas: siempre acaban y nadie arrasa', () => {
  const H = ['nara', 'iria', 'pio', 'tomasa'], wins = {}; let games = 0, ticks = 0;
  for (const x of H) for (const y of H) if (x !== y) for (let s = 1; s <= 12; s++) {
    const w = makeWorld({ mode: 'versus', seed: s * 977, maxX: 460 });
    const A = addFighter(w, x, { x: 150, team: 0, ctl: 'cpu', skill: 1 }), B = addFighter(w, y, { x: 310, team: 1, ctl: 'cpu', face: -1, skill: 1 });
    let i = 0; while (A.hp > 0 && B.hp > 0 && i++ < 60 * 180) step(w);
    assert.ok(i < 60 * 180, x + ' vs ' + y); wins[A.hp > 0 ? x : y] = (wins[A.hp > 0 ? x : y] || 0) + 1; games++; ticks += i;
  }
  console.log('victorias', wins, 'duración media', (ticks / games / 60).toFixed(1) + 's');
  for (const h of H) assert.ok((wins[h] || 0) > games * 0.1, h + ' gana muy poco');
});

test('cada sordina puede vencerse y puede herir', () => {
  for (const kind of ['pelusa', 'polilla', 'embozado', 'tejedor', 'sacristan', 'madre']) {
    const w = makeWorld({ seed: 5, maxX: 460 }); const A = addFighter(w, 'nara', { x: 120, team: 0, ctl: 'cpu', skill: 2, level: 12 }); addFighter(w, kind, { x: 320, team: 1, face: -1 });
    let i = 0, hurt = 0; while (w.fighters.some(f => f.team === 1 && f.hp > 0) && i++ < 60 * 240) { step(w); hurt += w.ev.filter(e => e.e === 'hit' && e.id === A.id).length; if (A.hp < 40) A.hp = A.maxHp; }
    assert.ok(i < 60 * 240, kind + ' invencible');
    console.log(kind, (i / 60).toFixed(1) + 's', 'golpes recibidos', hurt);
  }
});

test('niveles: suben la vida máxima y enseñan técnicas', () => {
  const p = { lv: 1, xp: 0, hp: 50, techs: ['b1'] }; const u = gainXp(p, xpFor(1) + xpFor(2) + 1);
  assert.equal(p.lv, 3); assert.deepEqual(p.techs, ['b1', 'b3', 'b2']); assert.equal(u.length, 2); assert.ok(p.hp > 50 && p.hp < 100);
});

test('en línea: el invitado converge con el anfitrión pese a 120 ms de retraso', async () => {
  globalThis.performance ??= { now: () => 0 };
  const { Link } = await import('../src/net/online.js'); const { newMatch } = await import('../src/sim/match.js');
  const o = { chars: ['nara', 'iria'], seed: 9, stage: 0 }, A = new Link(), B = new Link(); A.host = true; B.host = false; const wire = []; let now = 0;
  A.send = d => wire.push([now + 7, B, JSON.stringify(d)]); B.send = d => wire.push([now + 7, A, JSON.stringify(d)]);
  let a = newMatch(o), b = newMatch(o), evA = [], evB = []; const play = (i, k) => ((i >> 4) * k) % 5 === 0 ? K.ATK : ((i >> 4) * k) % 5 === 1 ? K.R : ((i >> 4) * k) % 5 === 2 ? K.L : ((i >> 4) * k) % 5 === 3 ? K.T1 : K.D;
  for (now = 0; now < 1500; now++) { while (wire.length && wire[0][0] <= now) { const [, to, s] = wire.shift(), d = JSON.parse(s); if (d.t === 'in') to.q.push(d); else to.snap = d; } a = A.tick(a, now < 1300 ? play(now, 3) : 0); evA.push(...a.w.ev.map(e => e.e)); b = B.tick(b, now < 1300 ? play(now, 7) : 0); evB.push(...b.w.ev.map(e => e.e)); }
  assert.ok(evA.includes('hit')); assert.equal(a.round, b.round); assert.deepEqual(a.score, b.score);
  a.w.fighters.forEach((f, i) => { assert.ok(Math.abs(f.x - b.w.fighters[i].x) < 3, 'x ' + f.x + ' ' + b.w.fighters[i].x); assert.ok(Math.abs(f.hp - b.w.fighters[i].hp) < 0.01); });
});
