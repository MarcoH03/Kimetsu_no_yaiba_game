// Portada, selección de personaje y sala en línea.
import { backdrop, drawBackdrop, GROUND } from '../art/backdrops.js';
import { drawNpc, warm } from '../art/actor.js';
import { KINDS } from '../sim/kinds.js';
import { MOVES, TIMBRES } from '../sim/moves.js';
import { ambient } from './story.js';
import { STAGES, Versus } from './versus.js';
import { h, btn, ui, panel, closePanel, face, toast, choose, clearUi } from '../ui/dom.js';
import { settingsBody } from '../ui/menus.js';
import { load, newProfile, options, saveOptions } from '../save.js';
import { music } from '../audio.js';
import { actions } from '../input.js';
import { Link, VERSION } from '../net/online.js';
import { CHAPTERS } from '../story/chapters.js';
const HEROES = Object.keys(KINDS).filter(k => KINDS[k].hero), rand = n => Math.floor(Math.random() * n);

export class Title {
  constructor(game) { this.game = game; this.tick = 0; this.z = { theme: 'playa', time: 'ocaso', w: 1200, opt: { seed: 6 } }; for (const k of HEROES) warm(k); music('titulo'); this.menu(); }
  destroy() { this.link?.close(); }
  menu() {
    clearUi(); this.link?.close(); this.link = null; const s = load(); ui().append(h('div.title', {}, h('h1', {}, h('small', {}, 'Última'), 'Campana'), h('nav', {}, btn(s ? 'Continuar historia' : 'Nueva historia', () => this.game.story(s || newProfile()), 'main'), s && btn('Empezar de cero', async () => { if (await choose(`Se borrará tu partida (nivel ${s.lv}, ${s.chapter} de ${CHAPTERS.length} capítulos).`, [['Conservarla', 0], ['Borrar y empezar', 1]])) this.game.story(newProfile()); }), btn('Duelo contra la máquina', () => this.cpu()), btn('Duelo en línea', () => this.online()), btn('Ajustes', () => panel('Ajustes', () => this.menu(), settingsBody(s, () => { toast('Partida cargada'); this.menu(); })))), h('p', {}, 'Mientras suene, no vendrán.')));
  }
  cast(sel, set) { const g = h('div.cast'), info = h('p.dim'), draw = () => { g.replaceChildren(...HEROES.map(k => { const K = KINDS[k], b = h('button' + (sel === k ? '.sel' : ''), { style: { '--c': TIMBRES[K.timbre].color }, ariaPressed: sel === k, onclick: () => { sel = k; set(k); draw(); } }, face(k, sel === k ? 'alegre' : 'serio'), h('b', {}, K.name)); return b; })); const K = KINDS[sel]; info.textContent = `${K.blurb} Timbre: ${TIMBRES[K.timbre].name}. Técnicas: ${K.techs.map(t => MOVES[t].name).join(', ')}.`; }; draw(); return [g, info]; }
  stagePick(v, set) { const r = h('div.row'), draw = () => r.replaceChildren(...STAGES.map((s, i) => btn(s.name, () => { v = i; set(i); draw(); }, v === i ? 'main' : ''))); draw(); return r; }
  cpu() {
    let me = this.me || 'nara', foe = HEROES[rand(4)], stage = rand(STAGES.length), sk = options.diff; const lv = h('div.row'), dl = () => lv.replaceChildren(...['Fácil', 'Normal', 'Difícil'].map((n, i) => btn(n, () => { sk = i; dl(); }, sk === i ? 'main' : ''))); dl(); const fo = h('div.row'), df = () => fo.replaceChildren(...HEROES.map(k => btn(KINDS[k].name, () => { foe = k; df(); }, foe === k ? 'main' : ''))); df();
    panel('Duelo contra la máquina', () => this.menu(), h('div.body', {}, ...this.cast(me, k => { this.me = me = k; }), h('h3', {}, 'Rival'), fo, h('h3', {}, 'Nivel'), lv, h('h3', {}, 'Escenario'), this.stagePick(stage, i => { stage = i; })), btn('¡A luchar!', () => this.game.set(() => new Versus(this.game, { chars: [me, foe], cpu: [false, true], skill: sk, stage, seed: Date.now() % 1e9 })), 'main'));
  }
  online() {
    const name = h('input', { value: options.name, maxLength: 10, placeholder: 'Tu nombre', ariaLabel: 'Tu nombre', oninput: e => { options.name = e.target.value.trim(); saveOptions(); } }), code = h('input.codein', { maxLength: 5, placeholder: 'CÓDIGO', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, ariaLabel: 'Código de sala' });
    const go = async c => { if (c !== undefined && !/^[A-Z2-9]{5}$/.test(c)) return toast('El código tiene 5 letras o números'); const l = this.link = new Link(); panel('Duelo en línea', () => this.menu(), h('div.body', {}, h('p', {}, c ? 'Conectando con la sala...' : 'Creando la sala...'))); l.on.open = () => this.lobby(l); l.on.fail = m => { if (l === this.link) { toast(m, '', 4000); this.online(); } }; try { const k = await l.open(c); if (l === this.link && !l.conn && !c) this.waiting(k); } catch { /* fail ya avisó */ } };
    this.link?.close(); this.link = null; panel('Duelo en línea', () => this.menu(), h('div.body', {}, h('label.item', { style: { 'max-width': '360px' } }, 'Tu nombre', name), h('div.grid', { style: { 'margin-top': '10px' } }, h('div.item', {}, h('b', {}, 'Crear sala'), h('p', {}, 'Recibes un código para pasárselo a tu rival.'), btn('Crear sala', () => go(), 'main')), h('div.item', {}, h('b', {}, 'Unirse'), h('p', {}, 'Escribe el código que te han pasado.'), code, btn('Entrar', () => go(code.value.trim().toUpperCase())))), h('p.dim', { style: { 'margin-top': '10px' } }, 'La partida va directa de un dispositivo al otro. Si dos redes no consiguen conectarse, probad con el mismo wifi.')));
  }
  waiting(k) { panel('Sala creada', () => this.online(), h('div.body', {}, h('p', {}, 'Pasa este código a tu rival:'), h('p.code', {}, k), h('div.row', { style: { margin: '10px 0' } }, btn('Copiar código', async () => { try { await navigator.clipboard.writeText(k); toast('Copiado'); } catch { toast('Cópialo a mano: ' + k); } })), h('p.dim', {}, 'Esperando a que entre. No cierres esta pantalla.'))); }
  lobby(l) {
    let me = this.me || 'nara', stage = rand(STAGES.length), ready = false, rival = null; const st = h('p'), nm = () => (options.name || KINDS[me].name).slice(0, 10), tell = () => l.send({ t: 'hello', v: VERSION, c: me, name: nm(), ready });
    const b = btn('Listo', () => { ready = !ready; b.textContent = ready ? 'Esperando...' : 'Listo'; tell(); check(); }, 'main'), show = () => { st.textContent = rival ? `Tu rival${rival.name ? ', ' + rival.name + ',' : ''} lleva a ${KINDS[rival.c].name}${rival.ready ? ' y está listo.' : '.'}` : 'Conectado. Esperando a tu rival...'; };
    const begin = o => { l.on = {}; this.link = null; this.game.set(() => new Versus(this.game, o, l)); }; const check = () => { if (l.host && ready && rival?.ready) { const o = { chars: [me, rival.c], stage, seed: Date.now() % 1e9, names: [nm(), rival.name || KINDS[rival.c].name] }; l.send({ t: 'start', o }); begin(o); } };
    l.on.hello = d => { if (d.v !== VERSION) { toast('Tenéis versiones distintas del juego. Recargad la página los dos.', '', 5000); return this.online(); } if (!KINDS[d.c]?.hero) return; const first = !rival; rival = { c: d.c, name: String(d.name || '').slice(0, 10), ready: !!d.ready }; if (first) tell(); show(); check(); };
    l.on.start = d => { const o = d.o; if (o?.chars?.every(c => KINDS[c]?.hero) && STAGES[o.stage]) begin({ chars: o.chars, stage: o.stage, seed: +o.seed || 1, names: (o.names || []).map(n => String(n).slice(0, 10)) }); }; l.on.lost = () => { toast('Tu rival ha salido'); this.online(); }; l.on.full = () => { toast('Esa sala ya está completa'); this.online(); };
    show(); panel('Sala ' + l.code, () => { l.close(); this.online(); }, st, h('div.body', {}, ...this.cast(me, k => { this.me = me = k; tell(); }), l.host && h('h3', {}, 'Escenario'), l.host && this.stagePick(stage, i => { stage = i; })), b); tell();
  }
  update() { this.tick++; actions.length = 0; }
  draw(g, VW) { this.bg ||= backdrop(this.z.theme, this.z.time, this.z.w, this.z.opt); const cam = 420 + Math.sin(this.tick * 0.0016) * 200; drawBackdrop(g, this.bg, cam, VW, this.tick); ambient(g, this.z, cam, VW, this.tick); HEROES.forEach((k, i) => { const n = { look: k, x: this.game.vis < VW - 2 ? VW / 2 + (i - 1.5) * this.game.vis * 0.23 : VW * 0.55 + i * Math.min(44, VW * 0.11), face: -1, pose: i === 0 ? 'idle' : i === 2 ? 'talk' : 'stand' }; g.fillStyle = 'rgba(16,12,32,.34)'; g.fillRect(n.x - 12 | 0, GROUND + 5, 24, 4); drawNpc(g, n, 0, GROUND + 6, this.tick); }); }
}
