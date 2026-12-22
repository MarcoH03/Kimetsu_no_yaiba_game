// Arranque, bucle de 60 ticks por segundo y adaptación a cualquier pantalla.
import { initInput, readInput, clearInput, usingTouch, onMode } from './input.js';
import { unlock, suspend, vol } from './audio.js';
import { options } from './save.js';
import { warmStep } from './art/actor.js';
import { MOVES, TIMBRES } from './sim/moves.js';
import { canTech } from './sim/world.js';
import { Title } from './scenes/title.js';
import { Story } from './scenes/story.js';
import { clearUi } from './ui/dom.js';

const cv = document.getElementById('game'), g = cv.getContext('2d', { alpha: false }), controls = document.getElementById('controls'), padEls = [...document.querySelectorAll('#pads .t')], useEl = document.getElementById('buse');
vol.music = options.music; vol.sfx = options.sfx;
const game = {
  VW: 384, vis: 384, inset: 0, scene: null, get touch() { return usingTouch; },
  set(make) { this.scene?.destroy?.(); clearUi(); clearInput(); this.useBtn(''); this.scene = null; this.scene = make(); controls.hidden = this.scene instanceof Title; fit(); },
  title() { this.set(() => new Title(this)); }, story(p) { this.set(() => new Story(this, p)); },
  useBtn(s) { if (useEl.dataset.s === s) return; useEl.dataset.s = s; useEl.hidden = !s; useEl.textContent = s; },
  pads(f) { if (!usingTouch) return; const s = f.sets[f.set] || []; padEls.forEach((b, i) => { const m = MOVES[s[i]], k = m ? (m.name + '|' + Math.ceil(Math.max(0, f.cds[s[i]] || 0) / m.cd * 12) + '|' + !!canTech(f, s[i])) : '-'; if (b.dataset.s === k) return; b.dataset.s = k; b.firstChild.textContent = m ? m.name : ''; b.style.setProperty('--c', m ? TIMBRES[m.timbre].color : '#3b3065'); b.style.setProperty('--cd', m ? Math.min(1, (f.cds[s[i]] || 0) / m.cd) : 0); b.classList.toggle('no', !m || !!canTech(f, s[i])); }); },
};
function fit() {
  const r = document.getElementById('stage').getBoundingClientRect(); if (!r.width || !r.height) return;
  const a = r.width / r.height, VW = Math.round(Math.max(300, Math.min(500, 216 * a)) / 2) * 2; if (cv.width !== VW || cv.height !== 216) { cv.width = VW; cv.height = 216; } game.VW = VW;
  const cover = game.scene instanceof Title, k = (cover ? Math.max : Math.min)(r.width / VW, r.height / 216), w = VW * k, hh = 216 * k; // la portada llena; el juego se ve entero
  cv.style.cssText = `inset:auto;width:${w}px;height:${hh}px;left:${(r.width - w) / 2}px;top:${(r.height - hh) / 2}px`;
  game.vis = Math.min(VW, r.width / k); game.inset = Math.min(30, Math.round(safe.offsetWidth / k)); g.imageSmoothingEnabled = false;
}
const safe = document.createElement('div'); safe.style.cssText = 'position:fixed;visibility:hidden;width:env(safe-area-inset-left);height:0'; document.body.append(safe);
new ResizeObserver(fit).observe(document.getElementById('stage')); addEventListener('orientationchange', () => setTimeout(fit, 250)); onMode.f = fit;
for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, unlock, { passive: true });
document.addEventListener('visibilitychange', () => { suspend(document.hidden); last = 0; clearInput(); });

const TICK = 1000 / 60; let last = 0, acc = 0;
function frame(t) {
  requestAnimationFrame(frame); const d = last ? Math.min(100, t - last) : TICK; last = t; acc += d; let n = 0; const s = game.scene; if (!s) return;
  while (acc >= TICK - 0.5 && n < 6) { acc -= TICK; n++; s.update(readInput()); if (game.scene !== s) { acc = 0; return; } } if (acc > TICK * 6) acc = 0; if (n) { s.draw(g, game.VW); warmStep(2); }
}
initInput(); await Promise.race([Promise.all([document.fonts.load('8px Tiny5'), document.fonts.load('16px Jersey')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
fit(); game.title(); requestAnimationFrame(frame); window.__game = game; // acceso para las pruebas automáticas
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
