// Portada, selección de personaje y sala en línea.
import { PEOPLE, IDS } from '../duel/moves.js';
import { Duel } from '../duel/scene.js';
import { LAYOUT } from '../duel/keys.js';
import { picker, stages } from '../duel/menus.js';
import { STAGES, buildStage, drawStage, drawFront, ambient, proj, VH } from '../duel/art/stages.js';
import { drawFighter, shadow } from '../duel/art/actor.js';
import { h, btn, ui, panel, closePanel, face, toast, choose, clearUi } from '../ui/dom.js';
import { settingsBody } from '../ui/menus.js';
import { load, newProfile, options, saveOptions } from '../save.js';
import { music } from '../audio.js';
import { actions } from '../input.js';
import { Link, VERSION } from '../net/online.js';
import { CHAPTERS } from '../story/chapters.js';


export class Title {
  constructor(game) { this.game = game; this.tick = 0; this.VH = VH; music('titulo'); this.menu(); }
  destroy() { this.link?.close(); }
  menu() {
    clearUi(); this.link?.close(); this.link = null; const s = load(); ui().append(h('div.title', {}, h('h1', {}, h('small', {}, 'Última'), 'Campana'), h('nav', {}, btn('Duelo en línea', () => this.online(), 'main'), btn('Dos en un teclado', () => this.setup('local')), btn('Duelo contra la máquina', () => this.setup('cpu')), btn('Práctica', () => this.setup('train')), btn(s ? 'Continuar historia' : 'Nueva historia', () => this.game.story(s || newProfile())), s && btn('Empezar de cero', async () => { if (await choose(`Se borrará tu partida (nivel ${s.lv}, ${s.chapter} de ${CHAPTERS.length} capítulos).`, [['Conservarla', 0], ['Borrar y empezar', 1]])) this.game.story(newProfile()); }), btn('Ajustes', () => panel('Ajustes', () => this.menu(), settingsBody(s, () => { toast('Partida cargada'); this.menu(); })))), h('p', {}, 'Mientras suene, no vendrán.')));
  }
  setup(mode) { // máquina, práctica o dos en un teclado
    const two = mode === 'local', c = this.pick ||= { a: 'nara', b: 'sacristan', stage: 0 }, lv = h('div.row'), dl = () => lv.replaceChildren(...['Fácil', 'Normal', 'Difícil'].map((n, i) => btn(n, () => { options.diff = i; saveOptions(); dl(); }, options.diff === i ? 'main' : ''))); dl();
    const go = () => this.game.set(() => new Duel(this.game, { mode, chars: [c.a, c.b], cpu: [false, !two], skill: options.diff, stage: c.stage, seed: Date.now() % 1e9, names: two && c.a === c.b ? [PEOPLE[c.a].name + ' 1', PEOPLE[c.b].name + ' 2'] : null }));
    panel({ cpu: 'Duelo contra la máquina', train: 'Práctica', local: 'Dos en un teclado' }[mode], () => this.menu(), h('div.body', {}, h('div.vs', {}, picker(c.a, k => { c.a = k; }, { title: two ? 'Jugador 1' : 'Tú', labs: LAYOUT[two ? 'p1' : 'solo'].labs }), picker(c.b, k => { c.b = k; }, { title: two ? 'Jugador 2' : 'Rival', flip: 1, small: !two, labs: LAYOUT.p2.labs })), mode === 'cpu' && h('h3', {}, 'Nivel'), mode === 'cpu' && lv, h('h3', {}, 'Escenario'), stages(c.stage, i => { c.stage = i; }), h('h3', {}, 'Teclas'), h('div.vs', {}, ...(two ? ['p1', 'p2'] : ['solo']).map((l, i) => h('div.guide', {}, two && h('b', {}, 'Jugador ' + (i + 1)), h('div.keys', {}, LAYOUT[l].help.map(([k, t]) => h('div', {}, h('kbd', {}, k), h('span', {}, t)))))))), btn('¡A luchar!', go, 'main'));
  }
  online() {
    const name = h('input', { value: options.name, maxLength: 10, placeholder: 'Tu nombre', ariaLabel: 'Tu nombre', oninput: e => { options.name = e.target.value.trim(); saveOptions(); } }), code = h('input.codein', { maxLength: 5, placeholder: 'CÓDIGO', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, ariaLabel: 'Código de sala' });
    const go = async c => { if (c !== undefined && !/^[A-Z2-9]{5}$/.test(c)) return toast('El código tiene 5 letras o números'); const l = this.link = new Link(); panel('Duelo en línea', () => this.menu(), h('div.body', {}, h('p', {}, c ? 'Conectando con la sala...' : 'Creando la sala...'))); l.on.open = () => this.lobby(l); l.on.fail = m => { if (l === this.link) { toast(m, '', 4000); this.online(); } }; try { const k = await l.open(c); if (l === this.link && !l.conn && !c) this.waiting(k); } catch { /* fail ya avisó */ } };
    this.link?.close(); this.link = null; panel('Duelo en línea', () => this.menu(), h('div.body', {}, h('label.item', { style: { 'max-width': '360px' } }, 'Tu nombre', name), h('div.grid', { style: { 'margin-top': '10px' } }, h('div.item', {}, h('b', {}, 'Crear sala'), h('p', {}, 'Recibes un código para pasárselo a tu rival.'), btn('Crear sala', () => go(), 'main')), h('div.item', {}, h('b', {}, 'Unirse'), h('p', {}, 'Escribe el código que te han pasado.'), code, btn('Entrar', () => go(code.value.trim().toUpperCase())))), h('p.dim', { style: { 'margin-top': '10px' } }, 'La partida va directa de un dispositivo al otro. Si dos redes no consiguen conectarse, probad con el mismo wifi.')));
  }
  waiting(k) { panel('Sala creada', () => this.online(), h('div.body', {}, h('p', {}, 'Pasa este código a tu rival:'), h('p.code', {}, k), h('div.row', { style: { margin: '10px 0' } }, btn('Copiar código', async () => { try { await navigator.clipboard.writeText(k); toast('Copiado'); } catch { toast('Cópialo a mano: ' + k); } })), h('p.dim', {}, 'Esperando a que entre. No cierres esta pantalla.'))); }
  lobby(l) {
    let me = this.me || 'nara', stage = 0, ready = false, rival = null; const st = h('p'), nm = () => (options.name || PEOPLE[me].name).slice(0, 10), tell = () => l.send({ t: 'hello', v: VERSION, c: me, name: nm(), ready });
    const b = btn('Listo', () => { ready = !ready; b.textContent = ready ? 'Esperando...' : 'Listo'; tell(); check(); }, 'main'), show = () => { st.textContent = rival ? `Tu rival${rival.name ? ', ' + rival.name + ',' : ''} lleva a ${PEOPLE[rival.c].name}${rival.ready ? ' y está listo.' : '.'}` : 'Conectado. Esperando a tu rival...'; };
    const begin = o => { l.on = {}; this.link = null; this.game.set(() => new Duel(this.game, { ...o, mode: 'online' }, l)); }; const check = () => { if (l.host && ready && rival?.ready) { const o = { chars: [me, rival.c], stage, seed: Date.now() % 1e9, names: [nm(), rival.name || PEOPLE[rival.c].name] }; l.send({ t: 'start', o }); begin(o); } };
    l.on.hello = d => { if (d.v !== VERSION) { toast('Tenéis versiones distintas del juego. Recargad la página los dos.', '', 5000); return this.online(); } if (!IDS.includes(d.c)) return; const first = !rival; rival = { c: d.c, name: String(d.name || '').slice(0, 10), ready: !!d.ready }; if (first) tell(); show(); check(); };
    l.on.start = d => { const o = d.o; if (o?.chars?.every(c => IDS.includes(c)) && STAGES[o.stage]) begin({ chars: o.chars, stage: o.stage, seed: +o.seed || 1, names: (o.names || []).map(n => String(n).slice(0, 10)) }); }; l.on.lost = () => { toast('Tu rival ha salido'); this.online(); }; l.on.full = () => { toast('Esa sala ya está completa'); this.online(); };
    show(); panel('Sala ' + l.code, () => { l.close(); this.online(); }, st, h('div.body', {}, picker(me, k => { this.me = me = k; tell(); }, { labs: LAYOUT.solo.labs }), l.host && h('h3', {}, 'Escenario'), l.host && stages(stage, i => { stage = i; })), b); tell();
  }
  update() { this.tick++; actions.length = 0; }
  draw(g, VW) { const b = this.bg ||= buildStage(0), t = this.tick, cam = 360 + Math.sin(t * 0.004) * 60, C = this.game.vis < VW - 2 ? 360 : 400; drawStage(g, b, cam, VW); [['sacristan', 150, 6, -1], ['iria', 6, 14, 1], ['tomasa', 92, 30, -1], ['pio', -52, 40, 1], ['nara', 34, 58, 1]].forEach(([k, x, z, f], i) => { const [X, Y] = proj(cam, VW, C + x, z); shadow(g, X, Y, 0); drawFighter(g, { kind: k, s: 'idle', t: t + i * 11, face: f }, X, Y); }); ambient(g, b.S, cam, VW, t); drawFront(g, b, cam, VW); }
}
