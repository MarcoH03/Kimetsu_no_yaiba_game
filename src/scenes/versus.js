// Duelos: contra la máquina o en línea. Dibuja un match de sim/match.js.
import { newMatch, stepMatch, WINS } from '../sim/match.js';
import { KINDS } from '../sim/kinds.js';
import { backdrop, drawBackdrop, GROUND } from '../art/backdrops.js';
import { drawActor, drawShadow, warm } from '../art/actor.js';
import { Fx, drawProj } from '../art/fx.js';
import { drawPlayer, drawSlots, drawTexts, text, clearLag } from '../art/hud.js';
import { ambient } from './story.js';
import { sound } from './sounds.js';
import { music, sfx } from '../audio.js';
import { actions, clearInput } from '../input.js';
import { choose, dropDialog, closePanel, toast } from '../ui/dom.js';
export const STAGES = [{ name: 'Plaza de Salobre', theme: 'salobre', time: 'ocaso', opt: { tower: 0.5 } }, { name: 'Playa de sal', theme: 'playa', time: 'alba' }, { name: 'Camino de noche', theme: 'camino', time: 'noche' }, { name: 'Tejados de cobre', theme: 'cobre', time: 'dia' }, { name: 'La fundición', theme: 'fundicion', time: 'noche' }];

export class Versus {
  constructor(game, o, link) { // o: opciones del match · link: conexión en línea o null
    this.game = game; this.o = o; this.link = link; this.me = link && !link.host ? 1 : 0; this.fx = new Fx(); this.tick = 0; this.cam = 90; this.names = o.names || o.chars.map(c => KINDS[c].name); document.body.classList.add('playing'); for (const c of o.chars) warm(c); this.start(o.seed);
    if (link) { link.on.lost = () => { if (this.dead) return; this.dead = 1; dropDialog(); choose('Se ha perdido la conexión con tu rival.', [['Volver al título', 1]]).then(() => game.title()); }; link.on.again = d => { if (d.seed) this.start(d.seed); else { this.rivalReady = 1; this.tryAgain(); } }; }
  }
  start(seed) { dropDialog(); this.asked = this.ready = this.rivalReady = 0; this.o.seed = seed; clearLag(); this.link?.resetMatch(); this.m = newMatch(this.o); this.fx = new Fx(); this.banner = null; music('combate'); }
  tryAgain() { if (this.link.host && this.ready && this.rivalReady) { const seed = Date.now() % 1e9; this.link.send({ t: 'again', seed }); this.start(seed); } }
  destroy() { this.dead = 1; dropDialog(); document.body.classList.remove('playing'); this.link?.close(); }
  update(bits) {
    while (actions.length) { const a = actions.shift(); if (a === 'pause' && !this.asked && !this.dead) { if (this.quit) { continue; } this.quit = 1; this.hold = !this.link; clearInput(); choose(this.link ? '¿Abandonar el duelo?' : 'Pausa', [['Seguir', 0], ['Salir al título', 1]]).then(v => { this.quit = this.hold = 0; if (v) this.game.title(); }); } }
    if (this.dead || this.hold) return; this.tick++; if (this.quit) bits = 0; this.m = this.link ? this.link.tick(this.m, bits) : stepMatch(this.m, bits, 0); const w = this.m.w, me = w.fighters.find(f => f.team === this.me);
    for (const e of w.ev) { const f = w.fighters.find(q => q.id === e.id); if (e.e === 'round') { this.banner = { s: 'Asalto ' + this.m.round, t: 78 }; clearLag(); } else if (e.e === 'go') { this.banner = { s: '¡A sonar!', t: 40 }; sfx('parry'); } else if (e.e === 'roundend') this.banner = { s: e.winner === 2 ? 'Empate' : e.winner === this.me ? '¡Asalto ganado!' : this.link ? 'Asalto perdido' : this.names[e.winner] + ' gana', t: 120 }; else { this.fx.on(e, w, f ? { ...KINDS[f.kind], face: f.face, hero: f.team === this.me ? 1 : 0, timbre: KINDS[f.kind].timbre } : null); sound(e, f, me); if (e.e === 'deny' && f === me) this.fx.text(f.x, f.y - 50, e.why, '#c9bde8'); } }
    if (this.m.phase === 'over' && this.m.t > 10 && !this.asked) this.over(); this.fx.step(); if (this.banner && --this.banner.t <= 0) this.banner = null; const [a, b] = w.fighters, VW = this.game.VW; this.cam += (Math.max(0, Math.min(560 - VW, (a.x + b.x) / 2 - VW / 2)) - this.cam) * 0.1;
  }
  async over() { this.asked = 1; const win = this.m.score[this.me] >= WINS; sfx(win ? 'level' : 'dull'); music(null); const again = await choose(win ? `¡Ganas ${this.m.score[this.me]} a ${this.m.score[1 - this.me]}!` : `Pierdes ${this.m.score[1 - this.me]} a ${this.m.score[this.me]}.`, [['Revancha', 1], ['Volver al título', 0]]); if (!again) return this.game.title(); if (!this.link) return this.start(Date.now() % 1e9); this.ready = 1; this.link.send({ t: 'again' }); toast('Esperando a tu rival...'); this.tryAgain(); }
  draw(g, VW) {
    const S = STAGES[this.o.stage], w = this.m.w, bg = this.bg ||= backdrop(S.theme, S.time, 560, S.opt || {}), s = this.fx.shake, cam = Math.round(this.cam + (s ? (Math.random() - 0.5) * s : 0)), gy = GROUND + 6; g.save(); g.translate(0, s ? Math.round((Math.random() - 0.5) * s * 0.7) : 0); drawBackdrop(g, bg, cam, VW, this.tick); ambient(g, S, cam, VW, this.tick); for (const f of w.fighters) drawShadow(g, f, cam, gy); for (const f of [...w.fighters].sort((a, b) => (a.s === 'move') - (b.s === 'move'))) drawActor(g, f, cam, gy, this.tick); for (const p of w.projs) drawProj(g, p, cam, gy, this.tick); this.fx.draw(g, cam, gy); drawTexts(g, this.fx, cam, gy); const me = w.fighters.find(f => f.team === this.me); if (this.m.phase === 'intro' || this.link) text(g, 'Tú', me.x - cam, me.y + gy - 62, '#ffe2a0', { a: 0.5 }); g.restore();
    if (this.fx.flash) { g.globalAlpha = Math.min(0.8, this.fx.flash / 9); g.fillStyle = this.fx.flashC; g.fillRect(0, 0, VW, 216); g.globalAlpha = 1; }
    const I = this.game.inset, W = Math.min(120, VW / 2 - 64 - I) | 0, R = VW - 10 - Math.max(I, this.game.touch ? 34 : 0); drawPlayer(g, w.fighters[0], 10 + I, 9, { w: W, tick: this.tick, name: this.names[0] }); drawPlayer(g, w.fighters[1], R, 9, { w: Math.min(W, R - VW / 2 - 50), flip: 1, tick: this.tick, name: this.names[1] }); text(g, String(Math.ceil(this.m.timer / 60)), VW / 2, 4, this.m.timer < 600 ? '#ff8a7a' : '#fff6e0', { a: 0.5, big: 1 });
    for (const i of [0, 1]) for (let k = 0; k < WINS; k++) { g.fillStyle = '#16102a'; const x = (i ? VW / 2 + 5 + k * 8 : VW / 2 - 11 - k * 8) | 0; g.fillRect(x, 27, 6, 6); g.fillStyle = this.m.score[i] > k ? '#ffc24a' : '#3b3358'; g.fillRect(x + 1, 28, 4, 4); }
    if (this.link) text(g, Math.round(this.link.rtt) + ' ms', VW / 2, 33, '#b9add8', { a: 0.5 }); if (!this.game.touch) drawSlots(g, me, VW, 192, ['X', 'C', 'V']); this.game.pads(me); if (this.banner) { g.fillStyle = '#120e24b8'; g.fillRect(0, 84, VW, 30); text(g, this.banner.s, VW / 2, 86, '#ffc24a', { a: 0.5, big: 1 }); }
  }
}
