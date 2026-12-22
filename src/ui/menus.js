// Menú de pausa: técnicas, mochila, misiones, mapa y ajustes.
import { h, btn, panel, closePanel, toast, face } from './dom.js';
import { MOVES, TIMBRES } from '../sim/moves.js';
import { ITEMS } from '../story/items.js';
import { PLACES, SIDES } from '../story/world.js';
import { CHAPTERS } from '../story/chapters.js';
import { options, saveOptions, exportCode, importCode, save } from '../save.js';
import { vol, applyVol, sfx } from '../audio.js';
import { xpFor, maxHpAt } from '../sim/progress.js';
import { Pix, mix } from '../art/pixels.js';

export const bagCount = p => Object.values(p.bag).reduce((a, b) => a + b, 0);
export function settingsBody(p, onImport) {
  const range = (l, k) => h('label.item', {}, l, h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: options[k], oninput: e => { options[k] = vol[k] = +e.target.value; applyVol(); saveOptions(); } }));
  const diff = h('div.row'), draw = () => diff.replaceChildren(...['Tranquila', 'Normal', 'Dura'].map((n, i) => btn(n, () => { options.diff = i; saveOptions(); draw(); }, options.diff === i ? 'main' : ''))); draw();
  const code = h('textarea', { rows: 3, placeholder: 'Pega aquí el código de otro dispositivo', ariaLabel: 'Código de partida' });
  return h('div.body', {}, h('div.grid', {}, range('Música', 'music'), range('Efectos', 'sfx'), h('div.item', {}, 'Dificultad de la historia', diff)), h('h3', {}, 'Pasar la partida a otro dispositivo'), h('p.dim', {}, 'La partida se guarda solo en este dispositivo. Copia el código aquí y pégalo en el otro.'), code,
    h('div.row', { style: { 'margin-top': '8px' } }, p && btn('Mostrar mi código', async () => { code.value = exportCode(p); code.select(); try { await navigator.clipboard.writeText(code.value); toast('Código copiado'); } catch { toast('Selecciona el código y cópialo'); } }), btn('Cargar código', () => { const q = importCode(code.value); if (!q) return toast('Ese código no es válido'); if (p && code.dataset.ok !== code.value) { code.dataset.ok = code.value; return toast('Sustituirá tu partida actual. Pulsa otra vez para confirmar.', '', 4000); } save(q); onImport(q); })));
}

export function pauseMenu(st, tab = 'tec') { // st: escena de historia
  const p = st.p, T = { tec: 'Técnicas', bag: 'Mochila', mis: 'Misiones', map: 'Mapa', opt: 'Ajustes' }, close = () => { closePanel(); st.paused = false; st.syncProfile(); };
  st.paused = true; const re = () => pauseMenu(st, tab), tabs = h('div.tabs', {}, Object.entries(T).map(([k, n]) => { const b = btn(n, () => pauseMenu(st, k)); b.setAttribute('aria-pressed', k === tab); return b; }), btn('Salir al título', () => { closePanel(); st.leave(); }));
  const f = st.hero, body = { tec: techTab, bag: bagTab, mis: misTab, map: mapTab, opt: () => settingsBody(p, () => location.reload()) }[tab](st, p, f, re, close);
  panel(`Nara · Nv ${p.lv}`, close, h('p.dim', {}, `Vida ${Math.ceil(f.hp)}/${f.maxHp} · Stamina máx. ${f.maxSt} · Hoja ${Math.ceil(f.blade)} % · XP ${p.xp}/${xpFor(p.lv)} · ${p.coins} monedas`), tabs, body);
}
let pick = null;
function techTab(st, p, f, re) {
  const slots = h('div.sets', {}, p.sets.map((s, i) => h('div.set', {}, h('span', {}, 'Set ' + (i + 1)), s.map((id, j) => { const m = MOVES[id]; const b = h('button.slot' + (pick && pick[0] === i && pick[1] === j ? '.sel' : ''), { style: { '--c': m ? TIMBRES[m.timbre].color : '#3b3065' }, onclick: () => { sfx('ui'); pick = pick && pick[0] === i && pick[1] === j ? null : [i, j]; re(); } }, m ? m.name : '—'); return b; }))));
  const list = p.techs.map(id => { const m = MOVES[id], C = TIMBRES[m.timbre]; return h('button.item', { onclick: () => { if (!pick) return toast('Primero elige un hueco de un set'); const [i, j] = pick, s = p.sets[i], o = s.indexOf(id); if (o >= 0) s[o] = s[j]; s[j] = id; sfx('ok'); st.syncSets(); pick = j < 2 ? [i, j + 1] : null; re(); } }, h('div.row', {}, h('b', {}, m.name), h('span.tag', { style: { '--c': C.color } }, C.name)), h('p', {}, m.desc), h('p', {}, `Stamina ${m.cost} · Espera ${(m.cd / 60).toFixed(1)} s${m.final ? ' · Resonancia llena' : ''}`)); });
  return h('div.body', {}, h('h3', {}, pick ? 'Ahora elige una técnica de la lista' : 'Elige un hueco y luego la técnica'), slots, pick && p.sets[pick[0]][pick[1]] && btn('Vaciar este hueco', () => { p.sets[pick[0]][pick[1]] = null; st.syncSets(); re(); }), h('h3', {}, 'Técnicas aprendidas'), h('div.grid', {}, list));
}
function bagTab(st, p, f, re) {
  const it = Object.entries(p.bag).filter(([, n]) => n > 0);
  return h('div.body', {}, h('h3', {}, `Mochila ${bagCount(p)}/${p.bagMax}`), it.length ? h('div.grid', {}, it.map(([id, n]) => h('div.item', {}, h('div.row', {}, h('b', {}, `${ITEMS[id].name} ×${n}`), btn('Usar', () => { const e = st.useItem(id); if (e) toast(e, '', 3200); re(); })), h('p', {}, ITEMS[id].desc)))) : h('p.dim', {}, 'Vacía. Las sordinas a veces sueltan cosas, y en los pueblos hay tiendas de día.'));
}
function misTab(st, p, f, re, close) {
  const main = CHAPTERS[p.chapter], free = st.mode === 'free', busy = st.mode === 'chapter';
  const sides = Object.entries(SIDES).filter(([, s]) => p.chapter >= s.from).map(([id, s]) => { const q = p.sides[id]; return h('div.item' + (q?.done ? '.off' : ''), {}, h('div.row', {}, h('b', {}, s.name), q?.done ? h('span.tag', {}, 'Completada') : q ? h('span.tag', { style: { '--c': '#ffc24a' } }, s.talk ? 'En curso' : `${q.n}/${s.n}`) : btn('Aceptar', () => { p.sides[id] = { n: 0 }; sfx('ok'); re(); })), h('p', {}, s.desc), h('p', {}, `${s.xp} XP · ${s.coins} monedas${s.reward ? ' · ' + s.reward : ''}`)); });
  return h('div.body', {}, h('div.row', {}, face('posta', 'normal', 'px'), h('p', { style: { flex: '1', 'min-width': '180px' } }, busy ? '«¡Cruac! Estás en mitad de una misión. Si te vas ahora, la retomas desde el último tramo.»' : main ? '«¡Cruac! Correo para la campanera. Esto es lo que hay.»' : '«¡Cruac! De momento no hay más correo principal. Pronto.»')), h('h3', {}, 'Historia principal'),
    busy ? h('div.item', {}, h('b', {}, CHAPTERS[st.chap].title), h('p', {}, 'Tramo: ' + CHAPTERS[st.chap].parts[st.part].name), h('div.row', {}, btn('Dejar para más tarde', () => { closePanel(); st.quitChapter(); }))) : main && h('div.item.sel', {}, h('div.row', {}, h('b', {}, `${p.chapter + 1}. ${main.title}`), btn(p.seg ? 'Continuar' : 'Empezar', () => { closePanel(); st.paused = false; st.startChapter(p.chapter, p.seg); }, 'main')), h('p', {}, main.blurb + (p.seg ? ` Tramo guardado: ${main.parts[p.seg].name}.` : ''))),
    h('h3', {}, 'Misiones secundarias'), sides.length ? h('div.grid', {}, sides) : h('p.dim', {}, 'Llegarán cuando termines el primer capítulo.'), free && p.chapter > 0 && h('h3', {}, 'Revivir capítulos'), free && h('div.grid', {}, CHAPTERS.slice(0, p.chapter).map((c, i) => h('div.item', {}, h('b', {}, `${i + 1}. ${c.title}`), h('div.row', {}, c.parts.map((q, j) => btn(q.name, () => { closePanel(); st.paused = false; st.startChapter(i, j, true); })))))));
}
let mapIm;
function mapCanvas(p) {
  if (!mapIm) { const x = new Pix(240, 120), n = (a, b) => Math.sin(a * 0.05 + 1) * 9 + Math.sin(a * 0.13 + b) * 4; x.fill(0, 0, 239, 119, (i, j) => { const c = 104 - i * 0.24 + n(i, 2); if (j > c + 5) return (j + (i >> 2)) % 7 === 0 ? '#3d86a0' : '#2f6f8c'; if (j > c) return '#e8e2c8'; if (j > c - 10) return '#d9c89a'; return (i * 7 + j * 13) % 29 === 0 ? '#9aa85c' : '#b5b56c'; });
    for (const [a, b, s] of [[190, 18, 13], [214, 22, 15], [150, 14, 11], [96, 20, 12], [120, 30, 9], [228, 50, 12]]) for (let j = 0; j < s; j++) { x.rect(a - j, b + j, j, 1, '#7d6a74'); x.rect(a, b + j, j, 1, '#b39a92'); } const pts = [[41, 79], [70, 66], [115, 53], [150, 44], [192, 29]]; for (let k = 0; k < 4; k++) for (let u = 0; u < 1; u += 0.12) x.rect(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u, 2, 1, '#6e4a3c'); mapIm = x.canvas(); }
  const c = h('canvas.px', { width: 240, height: 120 }), g = c.getContext('2d'); g.drawImage(mapIm, 0, 0); // niebla sobre lo no visitado
  for (let y = 0; y < 120; y += 2) for (let x = 0; x < 240; x += 2) { const d = Math.min(...p.visited.map(v => Math.hypot(x - PLACES[v].x * 2.4, y - PLACES[v].y * 1.2))); if (d > 46 + ((x * 3 + y * 5) % 11)) { g.fillStyle = d > 60 ? '#2b2450' : '#4b4278'; g.fillRect(x, y, 2, 2); } } return c;
}
function mapTab(st, p, f, re, close) {
  const free = st.mode === 'free', foes = st.foesNear(400); return h('div.body', {}, h('p.dim', {}, !free ? 'Durante una misión principal no se puede viajar.' : foes ? 'Hay sordinas cerca: no puedes viajar ahora.' : 'Toca un lugar para viajar. Solo ves donde ya has estado.'), h('div.map', {}, mapCanvas(p), p.visited.map(id => { const q = PLACES[id], b = btn(q.name, () => { close(); st.travel(id); }, id === p.loc ? 'main' : ''); b.style.left = q.x + '%'; b.style.top = q.y + '%'; b.disabled = !free || foes || id === p.loc; return b; })));
}
export function shopMenu(st, npc) {
  const p = st.p; st.paused = true; const close = () => { closePanel(); st.paused = false; st.syncProfile(); }, re = () => shopMenu(st, npc);
  panel(npc.name, close, h('p.dim', {}, `${p.coins} monedas · Mochila ${bagCount(p)}/${p.bagMax}`), h('div.body', {}, h('div.grid', {}, npc.smith && h('div.item', {}, h('div.row', {}, h('b', {}, 'Reparar la hoja'), (() => { const c = Math.ceil((100 - st.hero.blade) * 0.22), b = btn(c ? c + ' monedas' : 'Perfecta', () => { p.coins -= c; st.hero.blade = 100; sfx('bronce'); re(); }); b.disabled = !c || p.coins < c; return b; })()), h('p', {}, 'Como recién fundida.')), npc.shop.map(id => { const i = ITEMS[id], b = btn(i.price + ' monedas', () => { p.coins -= i.price; p.bag[id] = (p.bag[id] || 0) + 1; sfx('coin'); re(); }); b.disabled = p.coins < i.price || bagCount(p) >= p.bagMax; return h('div.item', {}, h('div.row', {}, h('b', {}, i.name), b), h('p', {}, i.desc)); }))));
}
