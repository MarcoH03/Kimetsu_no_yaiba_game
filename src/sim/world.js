// Simulación de combate. Estado = JSON puro y sin acceso al navegador:
// se puede clonar, enviar por la red, rebobinar y probar en Node.
import { MOVES } from './moves.js';
import { KINDS } from './kinds.js';
import { enemyBrain, heroBrain } from './brain.js';

export const K = { L: 1, R: 2, U: 4, D: 8, ATK: 16, T1: 32, T2: 64, T3: 128, SWAP: 256, FOCUS: 512, RUN: 1024 };
const TS = [K.T1, K.T2, K.T3], ACT = K.ATK | K.T1 | K.T2 | K.T3;
const GRAV = 0.29, JUMP = -5.4;

export const RULES = {
  chargeMax: 55,          // ticks para la carga completa
  chargeBonus: 0.8,       // +80 % de daño a plena carga
  techGap: 26,            // pausa obligada entre técnicas distintas
  parry: 8,               // ticks de bloqueo perfecto (crece con el nivel)
  bladeMax: 100,
  brokenDamage: 0.5, brokenGuard: 2.2,
  levelUpHealsAll: false, // al subir de nivel solo se gana la vida nueva
};

export function makeWorld(o = {}) {
  return { tick: 0, seed: o.seed || 12345, minX: o.minX ?? 0, maxX: o.maxX ?? 640, next: 1, fighters: [], projs: [], ev: [], mode: o.mode || 'story', freeze: 0 };
}
export function rnd(w) { w.seed = (w.seed * 1664525 + 1013904223) >>> 0; return w.seed / 4294967296; }

export function addFighter(w, kind, o = {}) {
  const k = KINDS[kind], lv = o.level || 1;
  const maxHp = Math.round(o.maxHp || (w.mode === 'versus' ? 2 : 1) * k.hp * (k.hero ? 1 + 0.09 * (lv - 1) : 1 + 0.13 * (lv - 1)));
  const f = {
    id: w.next++, kind, team: o.team ?? 1, lv, x: o.x || 0, y: o.y || (k.fly ? -k.fly : 0), vx: 0, vy: 0, face: o.face || 1,
    hp: o.hp ?? maxHp, maxHp, st: o.st ?? (o.maxSt || k.st || 100), maxSt: o.maxSt || k.st || 100, res: o.res || 0, blade: o.blade ?? RULES.bladeMax,
    s: 'free', t: 0, mv: null, c: 0, slot: -1, hitIds: [], prev: 0, buf: 0, bufT: 0, stop: 0, inv: 0, gap: 0, stDelay: 0,
    cds: {}, sets: o.sets || [[...(k.techs || []).slice(0, 3)], [...(k.techs || []).slice(3, 5), null]], set: 0,
    run: 0, tapDir: 0, tapT: -99, walk: 0, ctl: o.ctl || (k.hero ? 'input' : 'enemy'), ai: { cd: 40 + Math.floor(rnd(w) * 50), b: 0, t: 0, skill: o.skill ?? 1 }, poise: 0, guardT: 99, flash: 0, tame: o.tame || 0,
  };
  w.fighters.push(f);
  return f;
}

export const byId = (w, id) => w.fighters.find(f => f.id === id);
export const alive = f => f.s !== 'dead' && f.hp > 0;
export const foes = (w, f) => w.fighters.filter(o => o.team !== f.team && alive(o));
export function nearest(w, f, max = 1e9) {
  let b = null, d = max;
  for (const o of foes(w, f)) { const q = Math.abs(o.x - f.x); if (q < d) { d = q; b = o; } }
  return b;
}
const ev = (w, e, f, o) => w.ev.push({ e, id: f?.id, x: f?.x, y: f?.y, ...o });
const go = (f, s) => { f.s = s; f.t = 0; };
export const broken = f => f.blade <= 0;
export const powerRatio = (a, d) => Math.max(0.55, Math.min(2.2, 1 + 0.07 * (a.lv - d.lv)));
export const parryWindow = f => RULES.parry + Math.min(4, Math.floor(f.lv / 3));

export function canTech(f, id) {
  const m = MOVES[id]; if (!m) return 'vacío';
  if (f.cds[id] > 0 || f.gap > 0) return 'enfriando';
  if (m.final && f.res < 100) return 'falta Resonancia';
  if (f.st < m.cost) return 'sin stamina';
  return '';
}

function startMove(w, f, id, c = 0) {
  const m = MOVES[id];
  f.mv = id; f.c = c; f.hitIds = []; go(f, 'move'); f.run = 0;
  f.st = Math.max(0, f.st - m.cost); if (m.cost) f.stDelay = m.tech ? 40 : 18;
  if (m.tech) { f.cds[id] = m.cd; f.gap = m.dur + RULES.techGap; if (m.final) { f.res = 0; w.freeze = 16; ev(w, 'final', f, { mv: id }); } ev(w, 'tech', f, { mv: id }); }
}

function aim(w, f, inp) {
  if (inp & K.L) f.face = -1; else if (inp & K.R) f.face = 1;
  else { const o = nearest(w, f, 150); if (o && Math.abs(o.x - f.x) > 4) f.face = o.x > f.x ? 1 : -1; }
}

function tryAct(w, f, inp) {
  const p = f.buf; if (!p || f.tame) return false;
  for (let i = 0; i < 3; i++) if (p & TS[i]) {
    const id = f.sets[f.set]?.[i], why = canTech(f, id); f.buf = 0;
    if (why) { ev(w, 'deny', f, { why }); return false; }
    aim(w, f, inp);
    if (f.y < 0 || !(inp & TS[i])) startMove(w, f, id); else { f.mv = id; f.slot = i; f.c = 0; go(f, 'charge'); ev(w, 'charge', f, { mv: id }); }
    return true;
  }
  if (p & K.ATK) { f.buf = 0; aim(w, f, inp); const k = KINDS[f.kind].combo; startMove(w, f, f.y < 0 ? k + 'A' : k + '1'); return true; }
  return false;
}

function stepFighter(w, f, inp) {
  const k = KINDS[f.kind], press = inp & ~f.prev; f.prev = inp;
  if (press & ACT) { f.buf = press & ACT; f.bufT = 9; } else if (f.bufT > 0 && --f.bufT === 0) f.buf = 0;
  if (press & K.SWAP && k.hero && f.s !== 'dead') { const n = f.sets.length, old = f.set; for (let i = 1; i <= n; i++) { const q = (old + i) % n; if (f.sets[q].some(Boolean)) { f.set = q; break; } } if (f.set !== old) ev(w, 'swap', f, {}); } // salta los sets vacíos
  if (f.flash > 0) f.flash--;
  if (f.stop > 0) { f.stop--; return; }
  f.t++; if (f.inv > 0) f.inv--; if (f.gap > 0) f.gap--; if (f.stDelay > 0) f.stDelay--; if (f.guardT < 99) f.guardT++;
  for (const c in f.cds) if (f.cds[c] > 0) f.cds[c]--;
  if (f.poise > 0) f.poise = Math.max(0, f.poise - 0.12);
  const ground = f.y >= 0 && !k.fly; let grav = !k.fly;

  switch (f.s) {
    case 'free': {
      if (!f.tame && inp & K.FOCUS && ground && k.hero) { go(f, 'focus'); f.vx = 0; break; }
      if (inp & K.D && ground && k.hero && !f.tame) { go(f, 'block'); f.vx = 0; aim(w, f, inp); break; }
      if (tryAct(w, f, inp)) break;
      const d = (inp & K.R ? 1 : 0) - (inp & K.L ? 1 : 0);
      if (press & (K.L | K.R)) { if (w.tick - f.tapT < 15 && f.tapDir === d) f.run = 1; f.tapT = w.tick; f.tapDir = d; }
      if (inp & K.RUN && d) f.run = 1;
      if (!d || f.st <= 0) f.run = 0;
      const sp = k.spd * (f.run ? 1.85 : 1);
      if (k.fly) { f.vx += (d * k.spd - f.vx) * 0.08; f.vy += ((f.ai.hy ?? -k.fly) - f.y) * 0.012; f.vy *= 0.88; f.y += f.vy; }
      else f.vx = ground ? d * sp : f.vx + (d * sp - f.vx) * 0.12;
      if (d) f.face = d;
      if (ground && k.hop && d) { if (f.t % 34 === 0) { f.vy = -2.2; f.y = -0.1; } }
      if (press & K.U && ground && k.hero) { f.vy = JUMP; f.y = -0.1; ev(w, 'jump', f, {}); }
      f.walk = d && ground ? f.walk + Math.abs(f.vx) : 0;
      if (f.run && !w.calm) { f.st = Math.max(0, f.st - 0.2); f.stDelay = 14; }
      if (!f.stDelay) f.st = Math.min(f.maxSt, f.st + (d ? 0.14 : 0.34));
      break;
    }
    case 'block':
      f.vx *= 0.7; if (inp & K.L) f.face = -1; if (inp & K.R) f.face = 1;
      if (!(inp & K.D)) { go(f, 'free'); f.guardT = 0; } else if (tryAct(w, f, inp)) f.guardT = 0;
      if (!f.stDelay) f.st = Math.min(f.maxSt, f.st + 0.06);
      break;
    case 'focus': // recuperar el aliento: rápido pero vulnerable
      f.vx = 0; if (f.t > 14) { f.st = Math.min(f.maxSt, f.st + 0.95); if (f.t % 18 === 0) ev(w, 'breath', f, {}); }
      if (!(inp & K.FOCUS) && f.t > 10) go(f, 'free');
      break;
    case 'charge': {
      f.vx = 0; f.c = Math.min(RULES.chargeMax, f.t); f.st = Math.max(0, f.st - 0.08); f.stDelay = 20;
      if (f.t === RULES.chargeMax) ev(w, 'charged', f, {});
      if (f.t > 6 && inp & K.D) { go(f, 'free'); f.mv = null; break; } // abajo cancela
      if (!(inp & TS[f.slot]) || f.t > RULES.chargeMax + 50) startMove(w, f, f.mv, f.c / RULES.chargeMax);
      break;
    }
    case 'move': {
      const m = MOVES[f.mv], t = f.t; let mvx = null;
      for (const q of m.move) if (t >= q.a && t < q.b) { mvx = q.vx * f.face; if (q.vy !== undefined) { if (k.fly) f.y += q.vy; else if (t === q.a) { f.vy = q.vy; f.y = Math.min(f.y, -0.1); } } }
      if (mvx !== null) f.vx = mvx; else f.vx *= f.y < 0 && !k.fly ? 0.97 : 0.75;
      if (m.drop && t >= m.drop && f.y < 0) { f.vy = 9; if (f.t > m.drop + 1) f.t--; }
      if (m.inv && t >= m.inv[0] && t < m.inv[1]) f.inv = Math.max(f.inv, 1);
      if (m.tell && t === 4) ev(w, 'tell', f, { unb: m.unb });
      for (const p of m.proj) if (p.t === t) w.projs.push({ id: w.next++, own: f.id, team: f.team, k: p.k, mv: f.mv, x: f.x + p.x * f.face, y: f.y + p.y, vx: p.vx * f.face, vy: p.vy, w: p.w * (1 + 0.4 * f.c), h: p.h * (1 + 0.4 * f.c), life: p.life, dmg: p.dmg, kx: p.kx, ky: p.ky, pierce: p.pierce, ground: p.ground, c: f.c, hit: [], age: 0, face: Math.sign(p.vx) * f.face });
      if (m.proj.some(p => p.t === t)) ev(w, 'shoot', f, { mv: f.mv });
      if (t === m.start || t === m.at2 || t === m.at3 || t === m.at4) ev(w, 'swing', f, { mv: f.mv, face: f.face, c: f.c, n: t === m.start ? 0 : 1 });
      if (m.summon && t === m.summon.t && foes(w, { team: 0 }).length < 4) for (let i = 0; i < m.summon.n; i++) { const q = addFighter(w, m.summon.kind, { x: f.x + (i ? 50 : -50), y: -90, team: f.team, lv: f.lv, level: Math.max(1, f.lv - 1) }); q.brood = 1; }
      if (m.chainAt && t > m.chainAt && f.buf) {
        if (f.buf & K.ATK && m.chain) { f.buf = 0; aim(w, f, inp); startMove(w, f, m.chain); break; }
        if (f.buf & ~K.ATK && f.hitIds.length && tryAct(w, f, inp)) break;
      }
      if (f.t >= m.dur) { f.mv = null; go(f, 'free'); f.hitIds = []; }
      else if (m.air && f.y >= 0 && f.t > m.start + 6) { f.mv = null; go(f, 'free'); }
      break;
    }
    case 'hurt': f.vx *= ground ? 0.86 : 0.99; if (f.t >= f.c && (ground || k.fly)) { go(f, 'free'); f.mv = null; } break;
    case 'stun': f.vx *= 0.85; if (f.t >= f.c) go(f, 'free'); break;
    case 'down': f.vx *= 0.88; if (f.t > 38) { go(f, 'free'); f.inv = 34; } break;
    case 'dead': f.vx *= 0.9; if (k.fly && f.y < 0) f.vy += GRAV, f.y = Math.min(0, f.y + f.vy); break;
  }

  if (grav) {
    if (f.y < 0 || f.vy < 0) {
      f.vy += GRAV; f.y += f.vy;
      if (f.y >= 0) { f.y = 0; const hard = f.vy > 3; f.vy = 0; if (f.s === 'hurt' && f.air) { f.air = 0; go(f, 'down'); ev(w, 'thud', f, {}); } else if (hard) ev(w, 'land', f, {}); }
    } else f.y = 0;
  } else if (f.s !== 'dead') f.y = Math.max(-150, Math.min(k.boss ? 0 : -8, f.y));
  f.x += f.vx; const m = k.w / 2; f.x = Math.max(w.minX + m, Math.min(w.maxX - m, f.x));
}

const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => Math.abs(ax - bx) * 2 < aw + bw && Math.abs(ay - by) * 2 < ah + bh;

function dealHit(w, a, d, h, o) {
  // a: atacante · h: golpe · o: {dir, c, mv, proj}
  const k = KINDS[d.kind], m = MOVES[o.mv], ratio = powerRatio(a, d);
  if (d.inv > 0 || d.s === 'dead' || (d.s === 'down' && !m.tech)) return 'miss';
  let dmg = h.dmg * ratio * (1 + RULES.chargeBonus * o.c) * (KINDS[a.kind].hero && broken(a) ? RULES.brokenDamage : 1);
  if (a.team === 1) dmg *= w.enemyDmg || 1; // dificultad de la historia
  const facing = d.face === -o.dir, hx = d.x - o.dir * k.w * 0.3, hy = d.y - k.h * 0.55;

  if (d.s === 'block' && facing && !m.unb) {
    if (d.t <= parryWindow(d) && d.guardT > 14) { // bloqueo perfecto
      d.res = Math.min(100, d.res + 24); d.st = Math.min(d.maxSt, d.st + 12); d.stop = 8; d.flash = 6;
      if (!o.proj) { a.stop = 8; if (!KINDS[a.kind].boss) { go(a, 'stun'); a.c = 62; a.mv = null; a.vx = -a.face * 1.5; } else { a.poise += 14; if (a.poise >= KINDS[a.kind].poise) { go(a, 'stun'); a.c = 90; a.mv = null; a.poise = 0; } } }
      ev(w, 'parry', d, { x: hx, y: hy }); return 'parry';
    }
    const weak = (broken(d) ? RULES.brokenGuard : 1), leak = Math.max(1, dmg * 0.14 * ratio * weak);
    d.hp = Math.max(1, d.hp - leak); d.st -= dmg * 0.75 * ratio * weak * (m.gb ? 2.4 : 1); d.stDelay = 50; d.vx = o.dir * 1.8; d.stop = 4; if (!o.proj) a.stop = 4;
    wear(w, d, dmg * 0.34 * ratio);
    ev(w, 'block', d, { x: hx, y: hy, n: leak });
    if (d.st <= 0) { d.st = 0; go(d, 'stun'); d.c = 58; ev(w, 'guardbreak', d, {}); }
    return 'block';
  }

  if (d.s === 'focus') dmg *= 1.3;
  if (d.s === 'stun') dmg *= 1.25;
  const cur = d.s === 'move' && MOVES[d.mv], armor = cur && cur.armor && d.t >= cur.armor[0] && d.t < cur.armor[1];
  d.hp -= dmg; d.flash = 7; a.stop = o.proj ? a.stop : (dmg > 20 ? 8 : 4); d.stop = dmg > 20 ? 8 : 5;
  if (KINDS[a.kind].hero) { a.res = Math.min(100, a.res + (m.basic ? 3 : m.final ? 0 : 5)); if (!o.proj) wear(w, a, 0.35 * ratio); }
  if (k.hero) d.res = Math.min(100, d.res + 2);
  ev(w, 'hit', d, { x: hx, y: hy, n: dmg, big: dmg > 20 || !!m.final, dir: o.dir, timbre: m.timbre, by: a.id });
  if (d.hp <= 0) {
    d.hp = 0; go(d, 'dead'); d.mv = null; d.vx = o.dir * 2.4; d.vy = k.fly ? -1 : -2.6; if (!k.fly) d.y = Math.min(d.y, -0.1);
    ev(w, 'ko', d, { by: a.id, kind: d.kind, lv: d.lv, brood: d.brood }); return 'ko';
  }
  if (armor) return 'hit';
  if (k.boss) { // los jefes solo se tambalean al acumular golpes
    d.poise += dmg * (m.tech ? 0.5 : 0.28); if (d.poise < k.poise || d.s === 'stun') { return 'hit'; }
    d.poise = 0; go(d, 'stun'); d.c = 70; d.mv = null; ev(w, 'stagger', d, {}); return 'hit';
  }
  go(d, 'hurt'); d.c = h.stun ?? 20; d.mv = null; d.run = 0; d.vx = h.kx * o.dir * (1 + 0.3 * o.c); d.air = 0; d.buf = 0;
  if (!KINDS[a.kind].hero || o.dir) d.face = -o.dir;
  if (h.ky < 0 && !k.fly) { d.vy = h.ky; d.y = Math.min(d.y, -0.1); d.air = h.ky < -2 ? 1 : 0; }
  return 'hit';
}

function wear(w, f, n) {
  if (!KINDS[f.kind].hero || broken(f)) return;
  f.blade = Math.max(0, f.blade - n * (w.mode === 'versus' ? 0.6 : 1));
  if (f.blade <= 0) ev(w, 'broken', f, {});
}

export function step(w, inputs = {}) {
  w.ev = []; w.tick++;
  if (w.freeze > 0) { w.freeze--; for (const f of w.fighters) if (inputs[f.id] !== undefined) { const p = inputs[f.id] & ~f.prev; if (p & ACT) { f.buf = p & ACT; f.bufT = 9; } f.prev = inputs[f.id]; } return w; }
  for (const f of [...w.fighters]) {
    let inp = 0;
    if (f.s !== 'dead') {
      if (f.ctl === 'input') inp = inputs[f.id] || 0;
      else if (f.ctl === 'enemy') { const r = enemyBrain(w, f); inp = r.b; if (r.mv && f.s === 'free' && !f.stop) { f.face = r.face; startMove(w, f, r.mv); } }
      else if (f.ctl === 'cpu') inp = heroBrain(w, f);
    }
    stepFighter(w, f, inp);
  }
  // Los cuerpos no se atraviesan en combate
  if (!w.calm) for (const a of w.fighters) for (const b of w.fighters) if (a.id < b.id && a.team !== b.team && alive(a) && alive(b) && a.s !== 'move' && b.s !== 'move' && !KINDS[a.kind].fly && !KINDS[b.kind].fly && Math.abs(a.y - b.y) < 26) {
    const min = (KINDS[a.kind].w + KINDS[b.kind].w) * 0.42, d = b.x - a.x; if (Math.abs(d) < min) { const p = (min - Math.abs(d)) / 2 * (d < 0 ? -1 : 1) * 0.4; a.x -= p; b.x += p; }
  }
  // Golpes directos
  for (const a of [...w.fighters]) {
    if (a.s !== 'move' || a.stop) continue;
    const m = MOVES[a.mv];
    for (let i = 0; i < m.hits.length; i++) {
      const h = m.hits[i]; if (a.t < h.t || a.t >= h.t + h.len) continue;
      const g = 1 + 0.35 * a.c, hx = a.x + h.x * g * a.face, hy = a.y + h.y;
      for (const d of w.fighters) {
        if (d.team === a.team || !alive(d)) continue;
        const key = d.id * 10 + i; if (a.hitIds.includes(key)) continue;
        const k = KINDS[d.kind]; if (!overlap(hx, hy, h.w * g, h.h * g, d.x, d.y - k.h / 2, k.w, k.h)) continue;
        const dir = Math.abs(h.x) < 1 ? (d.x >= a.x ? 1 : -1) : a.face;
        const r = dealHit(w, a, d, h, { dir, c: a.c, mv: a.mv }); if (r !== 'miss') a.hitIds.push(key);
        if (a.s !== 'move') break;
      }
      if (a.s !== 'move') break;
    }
  }
  // Proyectiles
  for (const p of w.projs) {
    p.age++; p.life--; p.x += p.vx; p.y += p.vy; if (p.ground) p.y = -p.h / 2; else if (p.y > -4) p.life = Math.min(p.life, 0);
    const a = byId(w, p.own) || { id: 0, kind: 'pelusa', lv: 1, team: p.team, s: '', stop: 0 };
    for (const d of w.fighters) {
      if (d.team === p.team || !alive(d) || p.hit.includes(d.id) || p.life <= 0) continue;
      const k = KINDS[d.kind]; if (!overlap(p.x, p.y, p.w, p.h, d.x, d.y - k.h / 2, k.w, k.h)) continue;
      const r = dealHit(w, a, d, p, { dir: Math.sign(p.vx) || 1, c: p.c, mv: p.mv, proj: 1 });
      if (r === 'miss') continue;
      if (r === 'parry') { p.team = d.team; p.own = d.id; p.vx *= -1.3; p.face *= -1; p.life = 60; p.hit = []; break; } // se devuelve
      p.hit.push(d.id); if (!p.pierce) p.life = 0;
    }
    if (p.x < w.minX - 60 || p.x > w.maxX + 60) p.life = 0;
    if (p.life <= 0) ev(w, 'fizz', p, { k: p.k });
  }
  w.projs = w.projs.filter(p => p.life > 0);
  w.fighters = w.fighters.filter(f => !(f.s === 'dead' && f.t > 70 && !KINDS[f.kind].hero));
  return w;
}
