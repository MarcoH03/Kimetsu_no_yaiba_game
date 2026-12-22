// Modo historia: capítulos guionizados y mundo libre sobre la misma simulación.
import { makeWorld, addFighter, step, K, alive } from '../sim/world.js';
import { KINDS } from '../sim/kinds.js';
import { MOVES } from '../sim/moves.js';
import { gainXp, maxHpAt, maxStAt, xpWorth } from '../sim/progress.js';
import { backdrop, drawBackdrop, GROUND } from '../art/backdrops.js';
import { drawActor, drawShadow, drawNpc, warm } from '../art/actor.js';
import { Fx, drawProj } from '../art/fx.js';
import { drawPlayer, drawSlots, drawBoss, drawFoeBar, drawTexts, text, clearLag } from '../art/hud.js';
import { CHAPTERS } from '../story/chapters.js';
import { PLACES, NPCS, SIDES } from '../story/world.js';
import { ITEMS } from '../story/items.js';
import { save, options } from '../save.js';
import { music, sfx } from '../audio.js';
import { actions, clearInput } from '../input.js';
import { ui, h, btn, say, narrate, choose, toast, hint, dialogOpen, advance, dropDialog, closePanel } from '../ui/dom.js';
import { pauseMenu, shopMenu, bagCount } from '../ui/menus.js';
import { sound } from './sounds.js';

const NAMES = { ...Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.name])), lucio: 'Lucio', remedios: 'Doña Remedios', salinera: 'Salinera', elva: 'Elva', bastian: 'Bastián', herrero: 'Hernán', posta: 'Posta' };
const DAY = 60 * 150, clockTime = c => c < DAY ? 'dia' : 'noche';

export class Story {
  constructor(game, profile) {
    this.game = game; this.p = profile; this.mode = 'free'; this.waits = []; this.npcs = []; this.fx = new Fx(); this.cam = 0; this.tick = 0; this.fade = 1; this.fadeTo = 0; this.bars = 0; this.auto = null; this.paused = false; this.gen = 0;
    warm('nara'); this.goalEl = h('div.goal'); ui().append(this.goalEl); document.body.classList.add('playing');
    if (profile.chapter === 0) this.startChapter(0, profile.seg); else this.enterFree(profile.loc, profile.zone);
  }
  get lv() { return this.p.lv; } get px() { return this.hero.x; }

  // ---------- Montaje de zonas ----------
  setup(z) {
    const old = this.hero, p = this.p, w = this.w = makeWorld({ seed: Date.now() % 1e9, minX: 0, maxX: z.w }); w.enemyDmg = [0.55, 0.85, 1.25][options.diff] * Math.max(0.6, 1 - 0.1 * (this.falls || 0)); w.calm = 1; clearLag();
    const maxHp = maxHpAt(100, p.lv), maxSt = maxStAt(100, p.lv, p.stBonus); this.hero = addFighter(w, 'nara', { x: z.x, team: 0, level: p.lv, maxHp, hp: Math.max(1, Math.min(maxHp, p.hp)), maxSt, st: old ? Math.min(maxSt, old.st) : maxSt, blade: p.blade, sets: p.sets.map(s => [...s]), res: old?.res || 0, face: z.face || 1 }); if (old) this.hero.set = old.set;
    this.z = z; this.bg = null; this.npcs = []; this.fx.list = []; this.cam = Math.max(0, Math.min(z.w - this.game.VW, z.x - this.game.VW / 2)); this.lock = null; this.allyF = null; this.fighting = false; this.auto = null; if (z.song !== undefined) { this.song = z.song; music(z.song); }
  }
  syncProfile() { const f = this.hero; if (!f) return; this.p.hp = f.hp; this.p.blade = f.blade; }
  syncSets() { this.hero.sets = this.p.sets.map(s => [...s]); this.store(); }
  store() { this.syncProfile(); if (!this.replay) save(this.p); }
  async fadeOut() { this.fadeTo = 1; await this.until(() => this.fade >= 1); }
  until(check) { return new Promise(r => this.waits.push({ check, r })); }
  wait(n) { const t = this.tick + n; return this.until(() => this.tick >= t); }
  abort() { this.waits = []; this.gen++; dropDialog(); hint(null); this.auto = null; this.bars = 0; this.drillF = null; this.goalEl.textContent = ''; }

  // ---------- Capítulos ----------
  async startChapter(i, j = 0, replay = false) {
    this.abort(); const g = this.gen; this.mode = 'chapter'; this.chap = i; this.replay = replay; this.paused = false; const c = CHAPTERS[i];
    if (replay) this.syncProfile(); await this.fadeOut(); if (g !== this.gen) return;
    if (j === 0) { this.card = { a: 'Capítulo ' + (i + 1), b: c.title, t: 200 }; await this.wait(170); }
    for (let k = j; k < c.parts.length; k++) {
      this.part = k; if (!replay) { this.p.seg = k; this.p.hp = maxHpAt(100, this.p.lv); if (this.hero) this.hero.hp = this.p.hp; if (this.hero && k > j) { this.store(); toast('Progreso guardado. Aquí puedes dejarlo y continuar más tarde.', '', 3600); } else save(this.p); } else this.p.hp = maxHpAt(100, this.p.lv);
      this.p.blade = Math.max(60, this.p.blade); if (this.hero) this.hero.blade = this.p.blade; await c.parts[k].run(this.api(g)); if (g !== this.gen) return; this.syncProfile();
    }
    this.goalEl.textContent = ''; const xp = replay ? Math.round(c.xp * 0.3) : c.xp; this.reward(xp, replay ? 5 : c.coins); if (!replay) { this.falls = 0; this.p.chapter = i + 1; this.p.seg = 0; this.p.loc = c.end.loc; this.p.zone = c.end.zone; this.p.clock = c.end.clock; if (!this.p.visited.includes(c.end.loc)) this.p.visited.push(c.end.loc); }
    this.replay = false; this.p.hp = maxHpAt(100, this.p.lv); this.hero.hp = this.hero.maxHp; this.store(); await this.wait(120); if (g !== this.gen) return; const nx = CHAPTERS[this.p.chapter];
    if (!replay && nx) { await say('posta', 'Posta', 'normal', `¡Cruac! Correo para la campanera: «${nx.title}».`); if (g !== this.gen) return; const go = await choose('¿Qué haces?', [['Seguir con la historia', 1], ['Explorar por mi cuenta', 0]]); if (g !== this.gen) return; if (go) return this.startChapter(this.p.chapter, 0); }
    this.enterFree(this.p.loc, this.p.zone);
  }
  quitChapter() { if (this.replay) this.replay = false; this.abort(); this.paused = false; this.p.hp = maxHpAt(100, this.p.lv); if (this.p.chapter === 0) { save(this.p); return this.leave(); } if (this.hero) this.hero.hp = this.p.hp; this.enterFree(this.p.loc, this.p.zone); toast('Misión aparcada. Posta te la guarda.'); }
  api(g) {
    const s = this, alive_ = f => async (...a) => { if (g !== s.gen) return new Promise(() => {}); const r = await f(...a); return g === s.gen ? r : new Promise(() => {}); };
    const cut = f => alive_(async (...a) => { s.auto = s.auto || { hold: 1 }; const r = await f(...a); if (s.auto?.hold) s.auto = null; return r; });
    return {
      get px() { return s.hero.x; }, get lv() { return s.p.lv; },
      zone: alive_(async z => { s.syncProfile(); if (s.fade < 1) await s.fadeOut(); s.setup({ opt: {}, ...z }); s.fadeTo = 0; await s.wait(24); }),
      narrate: alive_(async (...l) => { await narrate(l); }), say: cut((w, ex, t) => { const n = s.npcs.find(q => q.look === w); if (n) n.talk = 1; return say(w, NAMES[w] || w, ex, t, w !== 'nara').then(() => { if (n) n.talk = 0; }); }),
      goal: t => { s.goalEl.textContent = t; if (t) sfx('ok'); }, hint: k => hint(k), sound: n => sfx(n), music: n => music(n), shake: n => { s.fx.shake = n; }, flash: () => s.fx.flashOn('#fff6d8', 24), wait: alive_(n => s.wait(n)), reach: alive_(x => s.until(() => s.hero.x >= x)),
      npc: (look, x, face, o = {}) => { const n = { look, x, face, ...o }; s.npcs.push(n); if (!KINDS[look] || KINDS[look].hero) warm(look); return n; }, remove: n => { s.npcs = s.npcs.filter(q => q !== n); },
      walk: alive_((n, x, gone) => { if (n === 'p') { s.auto = { x }; return s.until(() => Math.abs(s.hero.x - x) < 5).then(() => { s.auto = null; }); } n.to = x; n.gone = gone; return gone ? null : s.until(() => n.to === undefined); }),
      fight: alive_((list, o) => s.fight(list, o)), drill: alive_((k, x, o) => s.drill(k, x, o)), ally: (k, x) => { warm(k); s.allyF = addFighter(s.w, k, { x, team: 0, ctl: 'cpu', skill: 1, level: s.p.lv }); }, unally: () => { s.w.fighters = s.w.fighters.filter(f => f !== s.allyF); s.allyF = null; },
      give: (id, n) => { for (let i = 0; i < n; i++) if (bagCount(s.p) < s.p.bagMax) s.p.bag[id] = (s.p.bag[id] || 0) + 1; toast(`Recibes ${ITEMS[id].name}${n > 1 ? ' ×' + n : ''}`, 'gold'); sfx('coin'); }, visit: id => { if (!s.p.visited.includes(id)) s.p.visited.push(id); },
      teach: alive_(async id => { s.learn(id); await s.wait(50); }),
    };
  }
  learn(id) { if (this.p.techs.includes(id)) return; this.p.techs.push(id); this.slotTech(id); toast('Nueva técnica: ' + MOVES[id].name, 'gold', 4200); sfx('level'); }
  slotTech(id) { for (const s of this.p.sets) for (let i = 0; i < 3; i++) if (!s[i]) { s[i] = id; this.hero.sets = this.p.sets.map(q => [...q]); return; } }
  async fight(list, o = {}) {
    const w = this.w; w.calm = 0; this.fighting = true; const mid = this.hero.x; this.lock = [Math.max(0, Math.min(this.z.w - this.game.VW - 40, mid - this.game.VW / 2 - 20)), 0]; this.lock[1] = this.lock[0] + this.game.VW + 40; const prev = this.song; music(o.song || 'combate');
    const fs = list.map(([k, x, lv, e = {}]) => { warm(k); const f = addFighter(w, k, { x: Math.max(this.lock[0] + 14, Math.min(this.lock[1] - 14, x)), team: 1, face: x > mid ? -1 : 1, level: lv, ctl: KINDS[k].hero ? 'cpu' : 'enemy', maxHp: e.hp, ...e, hp: e.hp }); f.inv = 20; this.fx.burst(f.x, f.y - 14, 18, ['#cfc4e0', '#8f86a6', '#4b3a70'], { v: 2, g: -0.01, life: 34 }); return f; });
    await this.until(() => !w.fighters.some(f => f.team === 1 && alive(f))); await this.wait(o.duel || o.song ? 60 : 26); if (o.duel) w.fighters = w.fighters.filter(f => !fs.includes(f));
    this.fighting = false; this.lock = null; w.calm = 1; this.goalEl.textContent = ''; this.song = prev; music(prev); if (this.hero.hp < this.hero.maxHp * 0.35) { this.heal(Math.round(this.hero.maxHp * 0.2)); } w.minX = 0; w.maxX = this.z.w;
  }
  async drill(k, x, goal) { // práctica con Tomasa: pega a ritmo fijo y no hace daño de verdad
    const w = this.w; w.calm = 0; this.fighting = true; const f = this.drillF = addFighter(w, k, { x, team: 1, face: -1, ctl: 'input', level: this.p.lv, maxHp: 9999 }); const st = this.drillS = { t: 0, parries: 0, charged: 0, goal }; const lab = () => goal.parries ? `Bloqueos perfectos: ${st.parries}/${goal.parries}` : `Técnica bien cargada: ${st.charged}/${goal.charged}`; hint(goal.parries ? 'parry' : 'tech'); this.goalEl.textContent = lab(); let last = '';
    await this.until(() => { const l = lab(); if (l !== last) { this.goalEl.textContent = last = l; } this.hero.hp = Math.max(this.hero.hp, this.hero.maxHp * 0.5); return st.parries >= (goal.parries || 0) && st.charged >= (goal.charged || 0); }); await this.wait(50); w.fighters = w.fighters.filter(q => q !== f); this.drillF = null; this.fighting = false; w.calm = 1; const n = { look: k, x: Math.max(40, Math.min(this.z.w - 40, f.x)), face: -1 }; if (Math.abs(n.x - this.hero.x) < 30) n.x = this.hero.x + 50; this.npcs = this.npcs.filter(q => q.look !== k); this.npcs.push(n); this.hero.hp = this.hero.maxHp; this.goalEl.textContent = '';
  }
  drillBits() { const s = this.drillS, f = this.drillF, p = this.hero, d = p.x - f.x; s.t++; f.face = d > 0 ? 1 : -1; if (s.goal.charged) return 0; const c = s.t % 130; if (c === 78) this.fx.on({ e: 'tell', x: f.x, y: f.y }, this.w, KINDS.tomasa); if (c < 70) return Math.abs(d) > 40 ? (d > 0 ? K.R : K.L) : 0; return c === 96 ? K.ATK : 0; }

  // ---------- Mundo libre ----------
  async enterFree(loc, zone = 0, side = 'l') {
    this.abort(); const g = this.gen; this.mode = 'free'; this.replay = false; if (this.hero) { this.syncProfile(); if (this.fade < 1) await this.fadeOut(); } if (g !== this.gen) return; const p = this.p, L = PLACES[loc], Z = L.zones[zone], day = clockTime(p.clock) === 'dia'; const nw = p.loc !== loc || !this.freeShown; this.freeShown = 1; p.loc = loc; p.zone = zone; if (!p.visited.includes(loc)) p.visited.push(loc);
    const x = side === 'l' ? 50 : side === 'r' ? Z.w - 50 : side; this.setup({ ...Z, x, face: side === 'r' ? -1 : 1, time: day ? 'dia' : 'noche', song: day ? 'pueblo' : 'noche', opt: { ...(Z.opt || {}), ...(p.chapter > 2 && loc === 'salobre' ? { bell: '#e0a040' } : {}) } }); this.placeNpcs(); this.fadeTo = 0; this.spawnT = 160; if (nw) this.card = { a: L.name, b: day ? 'De día' : 'De noche', t: 120 }; this.store();
  }
  placeNpcs() { const p = this.p, day = clockTime(p.clock) === 'dia'; this.npcs = NPCS.filter(n => n.loc === p.loc && n.zone === p.zone && p.chapter >= (n.from || 0) && (n.when === 'a' || (n.when === 'd') === day)).map(n => ({ ...n, def: n, face: -1 })); for (const n of this.npcs) warm(n.look); }
  async travel(id) { const p = this.p, i = Object.keys(PLACES), fwd = i.indexOf(id) > i.indexOf(p.loc); p.clock = (p.clock + 60 * 45) % (DAY * 2); await this.enterFree(id, fwd ? 0 : PLACES[id].zones.length - 1, fwd ? 'l' : 'r'); }
  foesNear(d = 260) { return this.w.fighters.some(f => f.team === 1 && alive(f) && Math.abs(f.x - this.hero.x) < d); }
  stepFree() {
    const p = this.p, L = PLACES[p.loc], f = this.hero, w = this.w, foes = w.fighters.filter(q => q.team === 1 && alive(q)), night = clockTime(p.clock) === 'noche'; this.fighting = foes.length > 0; w.calm = foes.length ? 0 : 1; if (this.busy) return;
    const before = night; if (!foes.length || night) p.clock = (p.clock + 1) % (DAY * 2); const now = clockTime(p.clock) === 'noche';
    if (before !== now) { for (const q of foes) q.hp = 0, q.s = 'dead', q.t = 30; toast(now ? 'Cae la noche. Las calles se vacían.' : 'Amanece. Las sordinas se deshacen.', 'gold'); this.enterFree(p.loc, p.zone, f.x); return; }
    const pool = L.spawns[p.zone], max = L.max[p.zone]; if (night && pool.length && --this.spawnT <= 0 && foes.length < max) { this.spawnT = 260 + Math.random() * 420; let r = Math.random() * pool.reduce((a, q) => a + q[1], 0), k = pool[0][0]; for (const q of pool) { r -= q[1]; if (r <= 0) { k = q[0]; break; } } const side = Math.random() < 0.5 ? -1 : 1, x = f.x + side * (this.game.VW * 0.5 + 20), X = x < 20 || x > w.maxX - 20 ? f.x - side * (this.game.VW * 0.5) : x; warm(k); addFighter(w, k, { x: Math.max(20, Math.min(w.maxX - 20, X)), team: 1, level: Math.max(1, p.lv - 1 + Math.floor(Math.random() * 2)) }); }
    if (!foes.length && f.s === 'free') { // cruzar de zona o abrir el mapa
      const l = f.x < 14 && f.vx < 0, r = f.x > w.maxX - 14 && f.vx > 0; if (l || r) { const z = p.zone + (r ? 1 : -1); if (L.zones[z]) { this.busy = 1; this.enterFree(p.loc, z, r ? 'l' : 'r').then(() => { this.busy = 0; }); } else { f.x += r ? -12 : 12; clearInput(); pauseMenu(this, 'map'); } }
    }
  }
  near() { if (this.mode !== 'free' || this.fighting || this.auto || this.hero.s !== 'free') return null; return this.npcs.filter(n => n.def && Math.abs(n.x - this.hero.x) < 30).sort((a, b) => Math.abs(a.x - this.hero.x) - Math.abs(b.x - this.hero.x))[0] || null; }
  async talk(n) {
    const p = this.p, d = n.def, g = this.gen, who = (e, t) => say(d.look, d.name, e, t, true); this.auto = { hold: 1 }; this.hero.face = n.x > this.hero.x ? 1 : -1; n.face = -this.hero.face; p.played++; const co = p.sides.correo;
    if (d.side === 'correo' && co && !co.done && !co.has) { await who('alegre', '¿Vas a Cobre Alto? ¡Dale esto a mi abuela Tina! No lo leas. Bueno, un poco sí.'); co.has = 1; toast('Llevas la carta de Lucio', 'gold'); }
    else if (d.deliver === 'correo' && co?.has && !co.done) { await who('sorpresa', '¿Una carta? ¿De Lucio? «Abuela, ya sé escribir». ¡Ay, qué letra más horrible! ¡Qué maravilla!'); await who('alegre', 'Toma mi mochila de vendedora. A mí ya me sobra sitio.'); this.finishSide('correo'); }
    else await who('normal', d.say(p)); if (g !== this.gen) return;
    const o = []; if (d.shop) o.push(['Ver la tienda', 'shop']); if (d.spar) o.push(['Duelo de práctica', 'spar']); if (d.inn) o.push([clockTime(p.clock) === 'dia' ? 'Descansar hasta la noche' : 'Descansar hasta el día', 'rest']); if (o.length) { const c = await choose(d.name, [...o, ['Adiós', '']]); if (g !== this.gen) return; this.auto = null; if (c === 'shop') shopMenu(this, d); if (c === 'rest') { this.hero.hp = this.hero.maxHp; this.hero.st = this.hero.maxSt; p.clock = clockTime(p.clock) === 'dia' ? DAY : 0; sfx('heal'); this.enterFree(p.loc, p.zone, this.hero.x); } if (c === 'spar') this.spar(n); }
    this.auto = null;
  }
  async spar(n) { const g = this.gen, hp = this.hero.hp; this.npcs = this.npcs.filter(q => q !== n); this.busy = 1; this.sparring = 1; await this.fight([[n.def.spar, n.x, this.p.lv, { skill: options.diff, hp: 150 + this.p.lv * 14 }]], { duel: 1, song: 'combate' }); if (g !== this.gen) return; this.sparring = this.busy = 0; this.hero.hp = Math.max(hp, this.hero.hp); this.reward(20 + this.p.lv * 5, 8); this.placeNpcs(); }
  finishSide(id) { const s = SIDES[id], q = this.p.sides[id]; q.done = 1; if (s.bag) this.p.bagMax += s.bag; if (s.st) { this.p.stBonus += s.st; this.hero.maxSt += s.st; } if (s.teach) this.learn(s.teach); toast('Misión completada: ' + s.name, 'gold', 4000); this.reward(s.xp, s.coins); this.store(); }

  // ---------- Recompensas, objetos y derrota ----------
  reward(xp, coins) { this.p.coins += coins; this.xp(xp); toast(`+${xp} XP · +${coins} monedas`); sfx('coin'); }
  xp(n) { const f = this.hero; this.p.hp = f.hp; for (const u of gainXp(this.p, n)) { f.lv = u.lv; f.maxHp = maxHpAt(100, u.lv); f.maxSt = maxStAt(100, u.lv, this.p.stBonus); f.hp = Math.min(f.maxHp, this.p.hp); toast(`¡Nivel ${u.lv}! Vida máxima ${f.maxHp}`, 'gold', 3600); sfx('level'); this.fx.burst(f.x, f.y - 20, 30, ['#ffd24a', '#fff6d8'], { a: -1.57, v: 3, g: -0.02, life: 44 }); for (const t of u.techs) { this.slotTech(t); toast('Nueva técnica: ' + MOVES[t].name, 'gold', 4200); } if (this.allyF) this.allyF.lv = u.lv; } }
  heal(n) { const f = this.hero; f.hp = Math.min(f.maxHp, f.hp + n); this.fx.on({ e: 'heal', x: f.x, y: f.y, n: Math.round(n) }); sfx('heal'); }
  useItem(id) {
    const i = ITEMS[id], f = this.hero, p = this.p; if (!(p.bag[id] > 0)) return 'No te queda.'; if (f.s === 'dead') return 'Ahora no.'; if (!i.quick && (this.fighting || this.foesNear())) return i.food ? 'No puedes comer ahora: tardarías demasiado con una sordina delante.' : 'No hay tiempo para arreglos en plena pelea.';
    if (i.hp && !i.st && f.hp >= f.maxHp) return 'Tienes la vida completa.'; if (i.blade && f.blade >= 100) return 'La hoja está perfecta.'; p.bag[id]--; if (i.hp) this.heal(i.hp); if (i.st) { f.st = Math.min(f.maxSt, f.st + i.st); sfx('heal'); } if (i.blade) { f.blade = Math.min(100, f.blade + i.blade); sfx('bronce'); } return '';
  }
  event(e) {
    const f = this.w.fighters.find(q => q.id === e.id), k = f ? KINDS[f.kind] : e.kind && KINDS[e.kind]; this.fx.on(e, this.w, k ? { ...k, face: f?.face } : null); sound(e, f, this.hero);
    if (e.e === 'deny' && f === this.hero) this.fx.text(f.x, f.y - 50, e.why, '#c9bde8'); const S = this.drillS;
    if (this.drillF) { if (e.e === 'parry' && f === this.hero) S.parries++; if (e.e === 'hit' && f === this.drillF && this.hero.c > 0.8 && MOVES[this.hero.mv]?.tech) S.charged = 1; if (e.e === 'hit' && f === this.drillF && !S.charged) { const pr = this.w.projs.find(q => q.c > 0.8); if (pr) S.charged = 1; } }
    if (e.e === 'ko' && f?.team === 1 && !k.hero && !e.brood) { const n = xpWorth(k.xp, f.lv, this.p.lv), c = k.coins[0] + Math.floor(Math.random() * (k.coins[1] - k.coins[0] + 1)); this.p.coins += c; this.fx.text(f.x, f.y - 40, `+${n} XP`, '#9be08a'); this.xp(n); if (Math.random() < 0.1 && bagCount(this.p) < this.p.bagMax) { const id = ['pan', 'venda', 'tonico'][Math.random() * 3 | 0]; this.p.bag[id] = (this.p.bag[id] || 0) + 1; toast('Encuentras ' + ITEMS[id].name); } for (const [id, q] of Object.entries(this.p.sides)) { const s = SIDES[id]; if (!q.done && s?.kill === f.kind && (!s.loc || (this.mode === 'free' && s.loc === this.p.loc))) { q.n++; if (q.n >= s.n) this.finishSide(id); else toast(`${s.name}: ${q.n}/${s.n}`); } } }
    if (e.e === 'ko' && f === this.hero) { if (this.sparring) setTimeout(() => { if (this.sparring) { this.gen++; this.waits = []; this.sparring = this.busy = 0; this.p.hp = maxHpAt(100, this.p.lv); this.hero.hp = this.p.hp; toast('Esta vez no. Otra será.'); this.enterFree(this.p.loc, this.p.zone, this.hero.x); } }, 1400); else this.defeat(); }
  }
  async defeat() {
    const g = ++this.gen; this.waits = []; dropDialog(); hint(null); music(null); await this.wait(110); if (g !== this.gen) return; const full = maxHpAt(100, this.p.lv); if (this.mode === 'chapter') { const v = await choose('Tu voz se apaga. Pero la campana todavía te oye.', [['Reintentar este tramo', 1], ['Dejarlo para más tarde', 0]]); if (g !== this.gen) return; this.p.hp = this.hero.hp = full; this.falls = (this.falls || 0) + 1; this.p.blade = this.hero.blade = 100; if (v) this.startChapter(this.chap, this.part || 0, this.replay); else this.quitChapter(); }
    else { const lost = Math.floor(this.p.coins * 0.15); await choose(`Alguien te encuentra al alba y te lleva a cubierto. Pierdes ${lost} monedas.`, [['Levantarse', 1]]); if (g !== this.gen) return; this.p.coins -= lost; this.p.hp = this.hero.hp = full; this.p.clock = 0; this.enterFree(this.p.loc, 0, 200); }
  }
  leave() { this.syncProfile(); if (this.hero?.hp <= 0) this.p.hp = maxHpAt(100, this.p.lv); if (!this.replay) save(this.p); this.abort(); this.game.title(); }
  destroy() { this.abort(); document.body.classList.remove('playing'); }

  // ---------- Bucle ----------
  update(bits) {
    this.tick++; while (actions.length) { const a = actions.shift(); if (a === 'use') { if (dialogOpen()) advance(); else { const n = !this.paused && this.near(); if (n) this.talk(n); } } if (a === 'pause' && !dialogOpen() && this.w && this.hero.hp > 0) { if (this.paused) { closePanel(); this.paused = false; this.syncProfile(); } else if (this.fade < 0.5) { clearInput(); pauseMenu(this); } } }
    if (this.paused) return; if (this.fade !== this.fadeTo) this.fade += Math.sign(this.fadeTo - this.fade) * Math.min(0.07, Math.abs(this.fadeTo - this.fade)); if (this.card && --this.card.t <= 0) this.card = null;
    if (this.w) {
      const w = this.w, f = this.hero; let b = bits; if (this.auto) b = this.auto.x !== undefined ? (this.auto.x > f.x ? K.R : K.L) : 0; if (this.fade > 0.3 || this.card && this.mode === 'chapter') b = 0;
      const inp = { [f.id]: b }; if (this.drillF) inp[this.drillF.id] = this.drillBits(); if (this.lock) { w.minX += (this.lock[0] - w.minX) * (w.minX < this.lock[0] ? 0.06 : 1); w.maxX += (this.lock[1] - w.maxX) * (w.maxX > this.lock[1] ? 0.06 : 1); }
      step(w, inp); for (const e of w.ev) this.event(e); if (this.mode === 'free') this.stepFree();
      for (const n of this.npcs) if (n.to !== undefined) { const d = n.to - n.x; if (Math.abs(d) < 2) { n.to = undefined; n.walking = false; if (n.gone) this.npcs = this.npcs.filter(q => q !== n); } else { n.walking = true; n.face = Math.sign(d); n.x += Math.sign(d) * 1.5; } } else if (n.def && Math.abs(n.x - f.x) < 60) n.face = n.x > f.x ? -1 : 1;
      const VW = this.game.VW, foe = this.fighting && w.fighters.find(q => q.team === 1 && alive(q) && Math.abs(q.x - f.x) < VW * 0.7), tx = (foe ? f.x * 0.65 + foe.x * 0.35 : f.x + f.face * 24) - VW / 2, a = this.lock ? Math.max(0, this.lock[0]) : 0, z = this.lock ? this.lock[1] : this.z.w; this.cam += (Math.max(a, Math.min(z - VW, tx)) - this.cam) * 0.09; this.cam = Math.max(0, Math.min(Math.max(0, this.z.w - VW), this.cam));
    }
    this.fx.step(); this.bars += ((this.auto ? 1 : 0) - this.bars) * 0.15; const ready = []; this.waits = this.waits.filter(q => { if (q.check()) { ready.push(q.r); return false; } return true; }); for (const r of ready) r();
  }
  draw(g, VW) {
    if (!this.w) { g.fillStyle = '#0b0818'; g.fillRect(0, 0, VW, 216); this.drawCard(g, VW); return; }
    if (!this.bg) this.bg = backdrop(this.z.theme, this.z.time, this.z.w, this.z.opt || {}); const sx = this.fx.shake ? Math.round((Math.random() - 0.5) * this.fx.shake) : 0, sy = this.fx.shake ? Math.round((Math.random() - 0.5) * this.fx.shake * 0.7) : 0, cam = Math.round(this.cam) + sx, gy = GROUND + 6; g.save(); g.translate(0, sy); drawBackdrop(g, this.bg, cam, VW, this.tick); ambient(g, this.z, cam, VW, this.tick);
    for (const n of this.npcs) { g.fillStyle = 'rgba(16,12,32,.34)'; g.fillRect(n.x - cam - 12 | 0, gy - 1, 24, 4); if (KINDS[n.look] && !KINDS[n.look].hero) drawActor(g, { ...n, kind: n.look, id: 1, s: 'free', y: 0, vx: 0, vy: 0, t: 0, inv: 0, flash: 0, stop: 0 }, cam, gy, this.tick); else drawNpc(g, n, cam, gy - 1, this.tick); }
    const L = [...this.w.fighters].sort((a, b) => (a === this.hero) - (b === this.hero)); for (const f of L) drawShadow(g, f, cam, gy); for (const f of L) drawActor(g, f, cam, gy, this.tick); for (const p of this.w.projs) drawProj(g, p, cam, gy, this.tick); this.fx.draw(g, cam, gy);
    for (const f of L) if (f.team === 1 && !KINDS[f.kind].boss && f !== this.drillF) drawFoeBar(g, f, cam, gy); drawTexts(g, this.fx, cam, gy); const n = this.near(); if (n) text(g, this.game.touch ? n.def.name : 'E  ' + n.def.name, n.x - cam, gy - 66, '#ffe2a0', { a: 0.5 }); this.game.useBtn(n ? 'Hablar con ' + n.def.name : ''); g.restore();
    if (this.fx.flash) { g.globalAlpha = Math.min(0.8, this.fx.flash / 9); g.fillStyle = this.fx.flashC; g.fillRect(0, 0, VW, 216); g.globalAlpha = 1; } const b = Math.round(this.bars * 15); if (b) { g.fillStyle = '#0b0818'; g.fillRect(0, 0, VW, b); g.fillRect(0, 216 - b, VW, b); }
    if (this.bars < 0.4) { drawPlayer(g, this.hero, 10 + this.game.inset, 9, { lv: 1, tick: this.tick }); const boss = this.w.fighters.find(f => f.team === 1 && (KINDS[f.kind].boss || (KINDS[f.kind].hero && f !== this.drillF)) && f.hp > 0); if (boss) drawBoss(g, boss, VW, this.tick); if (!this.game.touch && !boss) drawSlots(g, this.hero, VW, 192, ['X', 'C', 'V']); else if (!this.game.touch) drawSlots(g, this.hero, VW, 42, ['X', 'C', 'V']); if (this.mode === 'free') { const t = this.p.clock % DAY / DAY, d = clockTime(this.p.clock) === 'dia', x = 14 + this.game.inset; g.fillStyle = '#16102a'; g.fillRect(x - 1, 45, 44, 6); g.fillStyle = d ? '#5ab0cc' : '#2a3668'; g.fillRect(x, 46, 42, 4); g.fillStyle = d ? '#ffe9a0' : '#f3f0dc'; g.fillRect(x + Math.round(t * 38), 45, 5, 5); text(g, this.p.coins + ' mon.', x + 48, 41, '#ffd24a'); } }
    this.game.pads(this.hero); if (this.fade > 0) { g.fillStyle = '#0b0818'; const s = Math.ceil(12 * this.fade); for (let y = 0; y < 216; y += 12) for (let x = 0; x < VW; x += 12) g.fillRect(x + 6 - s / 2, y + 6 - s / 2, s, s); } this.drawCard(g, VW);
  }
  drawCard(g, VW) { if (!this.card) return; const c = this.card; g.globalAlpha = Math.min(1, c.t / 20); if (this.mode === 'free') { g.fillStyle = '#120e24b0'; g.fillRect(0, 70, VW, 44); } text(g, c.a, VW / 2, this.mode === 'free' ? 72 : 78, this.mode === 'free' ? '#ffc24a' : '#b9add8', { a: 0.5, big: this.mode === 'free' }); text(g, c.b, VW / 2, 92, '#ffc24a', { a: 0.5, big: this.mode !== 'free' }); g.globalAlpha = 1; }
}
export function ambient(g, z, cam, VW, t) { // motas: sal, polen, chispas o niebla
  const k = z.theme === 'fundicion' ? 0 : z.time === 'noche' ? 1 : 2; for (let i = 0; i < 26; i++) { const s = 0.3 + (i % 5) * 0.16, x = ((i * 97.3 + t * s * (k === 0 ? 0.2 : 0.6) - cam * (0.5 + s * 0.6)) % (VW + 20) + VW + 20) % (VW + 20) - 10, y = k === 0 ? 185 - (i * 53 + t * s * 1.6) % 190 : (i * 41 + Math.sin(t * 0.01 + i) * 12) % 176; g.fillStyle = k === 0 ? (i % 3 ? '#ff9a3c' : '#ffe08a') : k === 1 ? '#8fa6d8' : '#fff6da'; g.fillRect(x | 0, y | 0, i % 7 ? 1 : 2, 1); }
  if (k === 1) for (let i = 0; i < 5; i++) { const w = 130 + i * 30, x = ((i * 170 + t * (0.12 + i * 0.03) - cam * 0.9) % (VW + w * 2) + VW + w * 2) % (VW + w * 2) - w; g.fillStyle = 'rgba(150,170,220,.1)'; g.fillRect(x | 0, 158 + i * 4, w, 7); g.fillRect(x + 18 | 0, 154 + i * 4, w - 44, 4); }
}
