// Escena del duelo: contra la máquina, práctica, dos en un teclado o en línea.
import { newDuel, stepDuel, B, RULES } from './sim.js';
import { PEOPLE, guide } from './moves.js';
import { Player, listen, endRead } from './keys.js';
import { STAGES, buildStage, drawStage, drawFront, ambient, proj, VH } from './art/stages.js';
import { drawFighter, shadow, warm } from './art/actor.js';
import { bust, icon } from './art/bust.js';
import { moveFx, projFx, Sparks } from './art/fx.js';
import * as hud from './art/hud.js';
import { rect } from './art/px.js';
import { text } from '../art/hud.js';
import { music, sfx } from '../audio.js';
import { actions, clearInput } from '../input.js';
import { choose, dropDialog, toast, h } from '../ui/dom.js';
import { guideTable } from './menus.js';

export class Duel {
  constructor(game, o, link) { // o: { chars, cpu, skill, stage, seed, names, mode: 'cpu'|'train'|'local'|'online' }
    this.game = game; this.VH = VH; this.o = o; this.link = link; this.me = link && !link.host ? 1 : 0; this.names = o.names || o.chars.map(c => PEOPLE[c].name); this.tick = 0; this.cam = 360; this.fx = new Sparks(); document.body.classList.add('playing'); listen(true); game.duelPads(1);
    this.P = o.mode === 'local' ? [new Player('p1', 0), new Player('p2', 1)] : [new Player('solo', 0)]; this.labs = this.P.map(p => p.L.labs); this.load = this.loader(); this.loaded = 0; this.total = new Set(o.chars).size * 215; this.showGuide = o.mode !== 'local';
    if (link) { link.on.lost = () => { if (this.dead) return; this.dead = 1; dropDialog(); choose('Se ha perdido la conexión con tu rival.', [['Volver al título', 1]]).then(() => game.title()); }; link.on.go = () => { this.rivalLoaded = 1; }; link.on.again = d => { if (d.seed) this.start(d.seed); else { this.rivalReady = 1; this.tryAgain(); } }; } music('combate');
  }
  *loader() { this.bg = buildStage(this.o.stage); yield; for (const c of this.o.chars) { for (const e of ['n', 'x', 'a', 's']) icon(c, e); bust(c, 'a'); bust(c, 'n', { w: 226, h: 270, k: 1.36, x: 2, y: 18 }); yield; } for (const c of new Set(this.o.chars)) yield* warm(c); }
  start(seed) { dropDialog(); this.asked = this.ready = this.rivalReady = 0; this.o.seed = seed; this.link?.resetMatch(); this.m = newDuel({ chars: this.o.chars, cpu: this.o.cpu, skill: this.o.skill, train: this.o.mode === 'train', stage: this.o.stage, seed }); this.fx = new Sparks(); this.old = null; this.round = 0; this.phase = ''; hud.resetHud(); }
  tryAgain() { if (this.link.host && this.ready && this.rivalReady) { const seed = Date.now() % 1e9; this.link.send({ t: 'again', seed }); this.start(seed); } }
  destroy() { this.dead = 1; dropDialog(); listen(false); this.game.duelPads(0); document.body.classList.remove('playing'); this.link?.close(); }
  pause() { if (this.quit || this.asked || this.dead) return; this.quit = 1; this.hold = !this.link; clearInput(); const box = h('div.pauseguide', {}, this.o.chars.map((c, i) => (this.o.mode === 'local' || i === this.me) && guideTable(c, this.labs[this.o.mode === 'local' ? i : 0], this.P[this.o.mode === 'local' ? i : 0].L.help))); const p = choose(this.link ? 'El duelo sigue en marcha' : 'Pausa', [['Seguir', 0], ['Salir al título', 1]]); document.querySelector('.choice p')?.after(box); p.then(v => { this.quit = this.hold = 0; if (v) this.game.title(); }); }
  update() {
    while (actions.length) if (actions.shift() === 'pause') this.pause(); this.tick++;
    if (this.load) { const t = performance.now(); while (performance.now() - t < 13) { if (this.load.next().done) { this.load = null; this.link?.send({ t: 'go' }); if (!this.link) this.start(this.o.seed); break; } this.loaded++; } endRead(); return; }
    if (!this.m) { if (this.rivalLoaded) this.start(this.o.seed); endRead(); return; } const bits = this.P.map(p => p.read()); endRead(); if (this.dead || this.hold) return; if (this.quit) bits.fill(0);
    this.m = this.link ? this.link.tick(this.m, bits[0]) : stepDuel(this.m, bits[0], bits[1] || 0); this.react(); this.fx.step(); const [a, b] = this.m.w.fighters, VW = this.game.VW, lim = Math.max(0, 360 - VW * 0.44); this.cam += (Math.max(360 - lim, Math.min(360 + lim, (a.x + b.x) / 2)) - this.cam) * 0.12;
    if (this.m.phase === 'over' && this.m.t > 20 && !this.asked) this.over();
  }
  react() { // compara con el tick anterior para sonidos y chispas: funciona igual con correcciones de red
    const m = this.m, F = m.w.fighters, old = this.old, s = (f, y = 36) => { const [, Y] = proj(0, 0, f.x, f.z, f.y + y); return [(f.x - 360) * (0.84 + f.z * 0.0047), Y]; };
    if (m.phase !== this.phase) { if (m.phase === 'fight') { sfx('bigbell'); this.word = { s: '¡A sonar!', t: 0, n: 46 }; } if (m.phase === 'intro') { this.word = m.round > 1 ? { s: 'Asalto ' + m.round, t: 0, n: 110 } : null; hud.resetHud(); } if (m.phase === 'end') { const w = m.winner; sfx('ko'); this.fx.shake = 9; this.word = { s: w === 2 ? 'Empate' : this.names[w] + ' gana el asalto', sub: w < 2 && F[w].hp >= PEOPLE[F[w].kind].hp ? '¡Perfecto!' : m.timer <= 0 ? 'Se acabó el tiempo' : '', t: 0, n: 130 }; } this.phase = m.phase; }
    if (this.word && ++this.word.t >= this.word.n) this.word = null;
    if (old && old.round === m.round) for (const f of F) {
      const p = old.f[f.id], P = PEOPLE[f.kind], o = F[1 - f.id], Q = PEOPLE[o.kind], [x, y] = s(f), mv = P.m[f.mv];
      if (f.nh > p.nh) { const big = p.hp - f.hp > 21; this.fx.hit(x - f.face * -8, y, Q.color, '#ffffff', big, -f.face); sfx(big ? 'hitBig' : 'hit'); if (big) sfx(Q.sound); if (o.combo > 1) this.combo = { id: o.id, n: o.combo, t: 60 }; } if (f.nb > p.nb) { this.fx.guard(x + f.face * 18, y); sfx('block'); if (f.blade <= 0 && p.blade > 0) { sfx('broken'); this.fx.word(x, y - 50, '¡Arma rota!', '#ff9a80'); } } if (f.np > p.np) { this.fx.guard(x + f.face * 18, y, 1); sfx('parry'); this.fx.word(x, y - 48, '¡Perfecto!', '#ffe070'); }
      if (f.nm > p.nm) { if (f.s === 'move') { if (mv?.fx) { sfx(P.sound); if (mv.final) sfx('final'); else this.fx.word(x, y - 52, mv.name, P.pale); } } else if (f.s === 'jump') { sfx('jump'); this.fx.dust(...s(f, 0), 4); } else if (f.s === 'dash') { sfx('breath'); this.fx.dust(...s(f, 0), 6); } } if (f.nx > p.nx && (!this.link || f.id === this.me) && !this.o.cpu?.[f.id]) { sfx('deny'); this.fx.word(x, y - 48, f.deny, '#c9bde8'); } if ((f.nd || 0) > p.nd) { this.fx.dust(...s(f, 0), 9); sfx('dull'); }
      if (mv && p.mv === f.mv) { for (const q of mv.hits) if (p.t < q.a && f.t >= q.a) { sfx(mv.fx || f.mv === 'b1' ? 'slashBig' : 'slash'); if (/quake|bell|mute/.test(mv.fx)) { this.fx.shake = mv.final ? 9 : 6; sfx('hitBig'); this.fx.dust(...s(f, 0), 12); } } } if (f.ch === 1 && p.ch === 0) sfx('charge'); if (f.ch >= RULES.charge && p.ch < RULES.charge) sfx('charged');
    }
    if (this.combo && --this.combo.t <= 0) this.combo = null; this.old = { round: m.round, f: F.map(({ nh, nb, np, nm, nx, nd, hp, t, mv, ch, blade }) => ({ nh, nb, np, nm, nx, nd: nd || 0, hp, t, mv, ch, blade })) };
  }
  async over() { this.asked = 1; const m = this.m, w = m.winner, L = this.o.mode === 'local', win = w === this.me, sc = Math.max(...m.score) + ' a ' + Math.min(...m.score); sfx(win || L ? 'level' : 'dull'); music(null); const again = await choose(L ? `¡${this.names[w]} gana ${sc}!` : win ? `¡Ganas ${sc}!` : `Pierdes ${sc}.`, [['Revancha', 1], ['Volver al título', 0]]); if (!again) return this.game.title(); music('combate'); if (!this.link) return this.start(Date.now() % 1e9); this.ready = 1; this.link.send({ t: 'again' }); toast('Esperando a tu rival...'); this.tryAgain(); }
  draw(g, VW) {
    if (!this.m) { rect(g, 0, 0, VW, VH, '#140c24'); const u = this.load ? Math.min(1, this.loaded / this.total) : 1; text(g, this.load ? 'Afinando' : 'Esperando a tu rival', VW / 2, 116, '#ffe2a0', { a: 0.5, big: 1 }); rect(g, VW / 2 - 81, 143, 162, 7, '#3a2a54'); rect(g, VW / 2 - 80, 144, 160 * u, 5, '#ffc24a'); return; }
    const m = this.m, w = m.w, F = w.fighters, T = this.tick, sh = this.fx.shake, S = this.bg.S, cam = this.cam + (sh ? (Math.random() - 0.5) * sh : 0); g.save(); if (sh) g.translate(0, Math.round((Math.random() - 0.5) * sh * 0.7)); drawStage(g, this.bg, cam, VW); const at = f => { const [x, y] = proj(cam, VW, f.x, f.z, f.y); return [x, y, y + f.y]; };
    for (const f of F) { const [x, , G] = at(f); shadow(g, x, G, f.y, f.kind === 'sacristan' ? 1.25 : 1); if (this.o.mode !== 'cpu' || m.phase === 'intro' || f.id === 0) { const c = f.id ? '#ff8a7a' : '#8ad0ff'; rect(g, x - 9, G + 6, 18, 1, c); rect(g, x - 5, G + 7, 10, 1, c); } if (f.s === 'move') moveFx(g, f, ...at(f), cam, VW, T, 1); } for (const p of w.projs) projFx(g, p, cam, VW, T, 1);
    for (const q of [...F.map(f => ({ z: f.z + (f.s === 'move' ? 0.5 : 0), f })), ...w.projs.map(p => ({ z: p.z + 1, p }))].sort((a, b) => a.z - b.z)) { if (q.p) { projFx(g, q.p, cam, VW, T); continue; } const f = q.f, [x, y, G] = at(f), mv = PEOPLE[f.kind].m[f.mv]; if (f.inv > 8 && T % 4 < 2 && f.s !== 'dash') continue; if (mv?.inv && f.t > mv.inv[0] && f.t < mv.inv[1] && mv.blink) { drawFighter(g, f, x, y, { a: 0.25, tint: '#3a2470' }); continue; }
      if (f.s === 'dash' || mv?.ghost || (mv?.fx && Math.abs(f.vx) > 3.5)) for (const k of [3, 2, 1]) drawFighter(g, f, x - f.vx * k * 3, y, { a: 0.4 - k * 0.09, tint: PEOPLE[f.kind].color }); const hurt = (f.s === 'hurt' || f.s === 'fly') && f.t < 3 && T % 6 < 3, pow = mv?.armor && f.t > mv.armor[0] && f.t < mv.armor[1] && T % 6 < 2; drawFighter(g, f, x + (w.stop && (f.s === 'hurt' || f.s === 'fly') ? (T % 4 < 2 ? 2 : -2) : 0), y, hurt ? { tint: '#fff6e8' } : pow || (f.ch && T % 6 < 2) ? { tint: PEOPLE[f.kind].pale } : {}); if (f.s === 'move') moveFx(g, f, x, y, G, cam, VW, T); if (f.s === 'focus') for (let i = 0; i < 6; i++) { const u = ((T + i * 9) % 54) / 54; rect(g, x + Math.sin(i * 2.4 + T * 0.03) * (30 - u * 14), G - u * 74, 2, 3, i % 2 ? '#a8f0ff' : '#ffffff'); } if (f.s === 'stun') for (let i = 0; i < 3; i++) rect(g, x + Math.cos(T * 0.12 + i * 2.1) * 16, y - 80 + Math.sin(T * 0.12 + i * 2.1) * 4, 3, 3, '#ffe070'); }
    ambient(g, S, cam, VW, T); this.fx.draw(g, (cam - 360) * 1 - VW / 2, text); drawFront(g, this.bg, cam, VW); g.restore(); if (this.fx.flash) { g.globalAlpha = this.fx.flash / 12; rect(g, 0, 0, VW, VH, '#fff6d8'); g.globalAlpha = 1; }
    if (m.phase === 'intro' && m.round === 1) return hud.versus(g, VW, this.o.chars[0], this.o.chars[1], this.names, m.t / 130, S.name);
    hud.panel(g, F[0], VW, 0, this.names[0], m.score[0], T); hud.panel(g, F[1], VW, 1, this.names[1], m.score[1], T); if (this.o.mode === 'train') text(g, 'Práctica', VW / 2, 6, '#ffe2a0', { a: 0.5 }); else hud.timer(g, VW, Math.max(0, Math.ceil(m.timer / 60)));
    if (this.o.mode === 'local') { hud.techBar(g, F[0], 2, VW / 2 - 5, VH - 14, this.labs[0], w.t); hud.techBar(g, F[1], VW / 2 + 4, VW / 2 - 5, VH - 14, this.labs[1], w.t); } else if (!this.game.touch) hud.techBar(g, F[this.me], 5, VW - 8, VH - 24, this.labs[0], w.t, 1);
    if (this.combo && this.combo.n > 1) { const s = this.combo.id, x = s ? VW - 14 : 14; text(g, String(this.combo.n), x, 64, '#ffe070', { a: s, big: 1 }); text(g, 'golpes', s ? x - 22 : x + 22, 71, '#fff6e0', { a: s }); } if (this.link) text(g, Math.round(this.link.rtt) + ' ms', VW / 2, 45, '#d8cce8', { a: 0.5 });
    if (w.sf) hud.cutIn(g, VW, F[w.sf.id], PEOPLE[F[w.sf.id].kind].m[F[w.sf.id].mv]?.name || '', w.sf.t); else if (this.word) hud.banner(g, VW, this.word.s, this.word.sub, this.word.t / this.word.n);
  }
}
