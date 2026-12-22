// Historia principal. Cada capítulo es una lista de tramos; entre tramos se guarda la partida
// y se puede abandonar y continuar más tarde.
const N = 'nara', T = 'tomasa', I = 'iria', P = 'pio';

export const CHAPTERS = [
  { title: 'La campana que no sonó', place: 'Salobre', loc: 'salobre', end: { loc: 'salobre', zone: 0, clock: 0 }, xp: 40, coins: 20, blurb: 'Una noche, la campana de Salobre enmudece.', parts: [
    { name: 'El silencio', run: async s => {
      await s.zone({ theme: 'salobre', time: 'noche', w: 900, x: 400, song: 'noche' });
      await s.narrate('En la costa de sal, cada pueblo tiene una campana.', 'Mientras suena al anochecer, la niebla se queda en el mar. Con la niebla se quedan ellas: las sordinas.', 'Son bolas de fieltro, trapo y polilla. Se comen los sonidos. Primero los grillos. Después las voces.');
      await s.say(N, 'normal', 'Ocho en punto. Hora de tocar.'); s.sound('dull'); s.shake(3); await s.wait(50);
      await s.say(N, 'sorpresa', '¿...? He tirado de la cuerda con todo mi peso y no ha sonado nada.'); s.sound('dull'); await s.wait(40);
      await s.say(N, 'serio', 'Ya ni siquiera se oyen los grillos.');
      const l = s.npc('lucio', 760, -1); s.goal('Busca a quien grita al este'); s.hint('move'); await s.reach(640);
      l.x = 720; await s.say('lucio', 'sorpresa', '¡Nara! ¡Hay una pelusa con dientes en la calle! ¡Se ha comido el ruido de mis zapatos!'); await s.say(N, 'enfado', 'Métete en casa. La campana es cosa mía, y la hoja también está hecha de campana.'); s.walk(l, 880, true);
      s.goal('Derrota a la pelusa'); s.hint('attack'); await s.fight([['pelusa', 800, 1]]);
      s.hint('block'); s.goal('Vienen más'); await s.fight([['pelusa', 860, 1], ['pelusa', 440, 1]]);
      await s.say(N, 'serio', 'Dejan hebras de lana. Todas vienen de la playa.'); s.goal('Sal hacia la playa, al este'); await s.reach(860);
    } },
    { name: 'Hebras en la sal', run: async s => {
      await s.zone({ theme: 'playa', time: 'noche', w: 1000, x: 40, song: 'noche', opt: { nofaro: 1 } });
      s.goal('Sigue el rastro de lana'); const r = s.npc('remedios', 330, -1, { pose: 'stun' }); await s.reach(215);
      await s.say('remedios', 'sorpresa', '... ... ¡...!'); await s.say(N, 'sorpresa', '¿Doña Remedios? ¡Le han robado la voz!');
      s.hint('tech'); s.goal('Protege a Remedios'); await s.fight([['pelusa', 440, 1], ['pelusa', 500, 1], ['polilla', 470, 1]]);
      r.pose = null; await s.say('remedios', 'alegre', '¡Ay! ¡Ya me oigo! Qué voz más bonita tengo, se me había olvidado.'); await s.say('remedios', 'serio', 'Iban hacia el faro, niña. Detrás de uno muy alto que llevaba una campana en la cabeza.'); s.give('caldo', 1); s.hint('focus');
      s.goal('Continúa hacia el faro'); await s.reach(700); await s.say(N, 'serio', 'Este no es una pelusa.');
      s.goal('Derrota al embozado'); await s.fight([['embozado', 860, 1]]);
      await s.wait(20); const t = s.npc(T, 990, -1); await s.walk(t, 830); await s.say(T, 'normal', 'Peleas como quien parte leña. Con ganas y sin escuchar.');
      await s.say(N, 'enfado', '¿Y usted quién es?'); await s.say(T, 'normal', 'Tomasa. Fundidora. Esa hoja que llevas la vertí yo, con el mismo bronce que tu campana. Por eso les duele.');
      await s.say(T, 'serio', 'Cada metal tiene su timbre. Mantén pulsada la técnica, deja que vibre, y suéltala cuando esté llena. Pega casi el doble.'); await s.say(T, 'serio', 'Y si bloqueas justo en el instante del golpe, el golpe se lo queda quien lo dio. Eso llena tu Resonancia.'); s.hint('parry');
      await s.say(N, 'serio', 'Hay luz en el faro.'); await s.say(T, 'enfado', 'Ve tú delante. Yo ya tengo rodillas de campanario.'); s.goal('Entra en la explanada del faro'); await s.reach(950);
    } },
    { name: 'El Sacristán', run: async s => {
      await s.zone({ theme: 'playa', time: 'noche', w: 620, x: 60, song: null, opt: { seed: 3 } }); const b = s.npc('sacristan', 440, -1, { pose: 'idle' }); s.goal(''); await s.walk('p', 230);
      await s.say('sacristan', 'normal', 'Shhh. Con lo que me ha costado dormir este pueblo.'); await s.say(N, 'enfado', '¡Tú rellenaste mi campana de lana!'); await s.say('sacristan', 'normal', 'La arropé. Llevaba trescientos años gritando cada noche. ¿Nadie le preguntó si estaba cansada?'); await s.say(N, 'serio', 'Yo le pregunto todos los días. Y siempre contesta.'); await s.say('sacristan', 'normal', 'Entonces te arroparé a ti también.');
      s.remove(b); s.music('jefe'); s.goal('Derrota al Sacristán'); s.hint('red'); await s.fight([['sacristan', 440, 2]], { song: 'jefe' });
      s.music('noche'); await s.wait(40); await s.say('sacristan', 'normal', 'Tocadla, pues... Ella ya sabe... dónde sonáis...'); await s.say(N, 'serio', '¿Ella?');
      await s.zone({ theme: 'salobre', time: 'alba', w: 900, x: 330, song: 'pueblo' }); const t = s.npc(T, 420, -1); await s.say(T, 'serio', 'Le he sacado la lana. Mira aquí, junto al labio.'); await s.say(N, 'dolor', 'Una grieta.'); await s.say(T, 'normal', 'Rajada no aguanta el invierno. Hay que refundirla en Cobre Alto. Tres jornadas por el camino de sal.'); await s.say(N, 'serio', '¿Y quién toca aquí mientras tanto?'); await s.say(T, 'alegre', 'El pueblo entero, con cazuelas. Ya se lo he pedido. Suena horrible. Funciona de maravilla.'); s.remove(t);
    } } ] },

  { title: 'El camino de sal', place: 'Camino de Sal', loc: 'camino', end: { loc: 'camino', zone: 1, clock: 0 }, xp: 110, coins: 30, blurb: 'Tres jornadas con una maestra gruñona y un cartero que silba.', parts: [
    { name: 'Lecciones de martillo', run: async s => {
      await s.zone({ theme: 'camino', time: 'dia', w: 900, x: 60, song: 'pueblo' }); s.visit('camino'); const t = s.npc(T, 130, 1); await s.walk('p', 210); t.face = 1; await s.walk(t, 300); t.face = -1;
      await s.say(T, 'normal', 'Alto. Aquí hay sitio para romper cosas.'); await s.say(N, 'sorpresa', '¿Qué cosas?'); await s.say(T, 'alegre', 'A ti, si no bloqueas a tiempo.'); s.remove(t);
      await s.drill(T, 320, { parries: 2 }); await s.say(T, 'alegre', '¡Eso es! ¿Has oído? El golpe ha sonado en mi lado.'); await s.say(T, 'serio', 'Ahora enséñame una técnica bien cargada. No me voy a quitar.'); await s.drill(T, 320, { charged: 1 });
      await s.say(T, 'sorpresa', '...'); await s.say(T, 'alegre', 'Mañana me dolerá. Muy bien. Toma, esto es del cuero, no del bronce, pero tu brazo ya lo entiende.'); await s.teach('u2'); s.hint('sets'); await s.say(T, 'normal', 'Yo me quedo a ajustar el carro de la campana. Tú adelántate y limpia el camino.'); s.goal('Sigue el camino hacia el este'); await s.reach(860);
    } },
    { name: 'El que silba', run: async s => {
      await s.zone({ theme: 'camino', time: 'ocaso', w: 1000, x: 40, song: 'noche', opt: { seed: 2 } }); s.goal('Alguien silba más adelante'); const p = s.npc(P, 460, 1, { pose: 'talk' }); await s.reach(360);
      await s.say(P, 'alegre', 'Fiu, fiu, fiuuu... ¡Ah, hola! ¿Carta para ti? No, espera. No tengo carta para ti. ¿Quieres una?'); await s.say(N, 'enfado', '¡Deja de silbar! ¡Las atraes!'); await s.say(P, 'normal', 'Claro que las atraigo. Si vienen a por mí, no van a por las casas.'); await s.say(P, 'sorpresa', 'Aunque hoy vienen... bastantes.');
      s.remove(p); s.ally(P, 460); s.goal('Lucha junto a Pío'); await s.fight([['polilla', 700, 2], ['polilla', 240, 2], ['pelusa', 760, 2]]); await s.fight([['embozado', 800, 2], ['pelusa', 160, 2], ['polilla', 720, 2]]);
      s.unally(); const q = s.npc(P, s.px + 50, -1); await s.say(P, 'alegre', 'Pío, cartero. Reparto entre Salobre y Cobre Alto. Si llega. Si llego.'); await s.say(N, 'alegre', 'Nara, campanera. Llevo una campana a arreglar.'); await s.say(P, 'serio', 'Entonces vas a la fundición. No recibe a nadie desde hace una semana. Mis cartas vuelven sin abrir.'); await s.say(P, 'alegre', 'Voy contigo. Alguien tiene que entregar el correo.'); s.give('tonico', 2); s.remove(q); s.goal('Sigue adelante'); await s.reach(950);
    } },
    { name: 'La caravana', run: async s => {
      await s.zone({ theme: 'camino', time: 'noche', w: 1000, x: 40, song: 'noche', opt: { seed: 4 } }); s.ally(P, 20); const c = s.npc('salinera', 540, -1, { pose: 'block' }); s.goal('Hay una caravana detenida'); await s.reach(420);
      await s.say('salinera', 'enfado', '¡Ayuda! ¡Nos están tejiendo el carro! ¡El carro entero!'); await s.say(P, 'sorpresa', '¿Tejiendo?'); s.goal('Defiende la caravana'); s.hint('reflect');
      await s.fight([['tejedor', 780, 3], ['pelusa', 700, 2], ['pelusa', 260, 2]]); await s.fight([['embozado', 820, 3], ['tejedor', 860, 3], ['polilla', 240, 3]]);
      c.pose = null; await s.say('salinera', 'alegre', 'Os debo un carro y medio. Tomad, para la hoja. Y no os acerquéis a Cobre Alto de noche.'); s.give('estano', 1); await s.say(N, 'serio', '¿Por qué?'); await s.say('salinera', 'serio', 'Porque las chimeneas ya no echan humo. Echan polillas.'); await s.wait(30);
    } } ] },

  { title: 'Fundir la noche', place: 'Cobre Alto', loc: 'cobre', end: { loc: 'cobre', zone: 0, clock: 0 }, xp: 140, coins: 60, blurb: 'La ciudad de los hornos se ha apagado. Hay que encenderla una sola noche.', parts: [
    { name: 'La guardiana', run: async s => {
      await s.zone({ theme: 'cobre', time: 'ocaso', w: 1000, x: 40, song: 'pueblo' }); s.visit('cobre'); s.goal('Busca la fundición'); const i = s.npc(I, 640, -1); await s.reach(520);
      await s.say(I, 'serio', 'La fundición está cerrada.'); await s.say(N, 'normal', 'Traigo una campana rota.'); await s.say(I, 'serio', 'Yo traigo una ciudad rota. Hace siete noches alguien encendió el horno y ellas vinieron a la luz. No se volverá a encender.'); await s.say(N, 'enfado', 'Sin fuego no hay campana. Y sin campana vendrán igual, solo que a oscuras.'); await s.say(I, 'enfado', 'Convénceme. Pero rápido, que oscurece.');
      s.remove(i); s.goal('Vence a Iria en duelo'); await s.fight([[I, 660, Math.max(1, s.lv - 1), { skill: 1, hp: 125 }]], { song: 'combate', duel: 1 });
      const j = s.npc(I, s.px + 70, -1); await s.say(I, 'dolor', 'Basta. ... Hacía una semana que no oía nada tan claro.'); await s.say(I, 'normal', 'Una noche. El horno necesita una noche entera para fundir el bronce. Si se apaga, no habrá otra.'); await s.say(N, 'alegre', 'Entonces no se apagará.'); s.remove(j); s.goal('Entra en la fundición, al este'); await s.reach(950);
    } },
    { name: 'Una noche entera', run: async s => {
      await s.zone({ theme: 'fundicion', time: 'noche', w: 760, x: 300, song: 'noche' }); const t = s.npc(T, 420, -1), i = s.npc(I, 240, 1); await s.say(T, 'serio', 'El bronce está dentro. Mientras el fuego ruja, vendrán a comérselo.'); await s.say(I, 'normal', 'Ventanas a los dos lados. Yo cubro las que tú no veas.'); s.remove(t); s.remove(i); s.ally(I, 260);
      s.goal('Defiende el horno: oleada 1 de 3'); await s.fight([['pelusa', 60, 4], ['pelusa', 700, 4], ['polilla', 90, 4], ['polilla', 680, 4]]); s.goal('Defiende el horno: oleada 2 de 3'); await s.fight([['embozado', 50, 4], ['tejedor', 720, 4], ['polilla', 660, 4]]); s.goal('Defiende el horno: oleada 3 de 3'); await s.fight([['embozado', 50, 5], ['embozado', 710, 4], ['tejedor', 730, 4]]);
      s.unally(); s.shake(8); s.sound('dull'); const j = s.npc(I, s.px - 40, 1), u = s.npc(T, s.px + 60, -1); await s.say(T, 'sorpresa', 'El tejado. Algo se ha posado en el tejado.'); await s.say(I, 'serio', 'Es ella. La que vino la primera noche.'); await s.say(N, 'serio', 'Verted el bronce. Yo le enseño la salida.'); s.give('venda', 1); s.give('tonico', 1);
    } },
    { name: 'Madre Polilla', run: async s => {
      await s.zone({ theme: 'fundicion', time: 'noche', w: 640, x: 120, song: null, opt: { seed: 1 } }); await s.walk('p', 200); s.shake(10); s.sound('ko'); await s.wait(40); await s.say('madre', 'normal', 'Cuánta luz. Cuánto ruido. ¿Sabéis lo que es tener mil hijas y no poder oír a ninguna?'); await s.say(N, 'serio', 'Por eso robáis voces.'); await s.say('madre', 'normal', 'Las guardo. Alguna noche, una será la suya.'); await s.say(N, 'dolor', '...'); await s.say(N, 'serio', 'Lo siento. Pero las nuestras no son.');
      s.goal('Derrota a la Madre Polilla'); s.hint('final'); await s.fight([['madre', 470, 4]], { song: 'jefe' });
      s.music(null); await s.wait(60); await s.say('tomasa', 'enfado', '¡AHORA! ¡Está colada! ¡Tócala, Nara, tócala ya!'); s.sound('bigbell'); s.flash(); s.shake(7); await s.wait(150);
      await s.say('madre', 'normal', 'Ah... Esa. Esa se parece.'); await s.wait(30);
      await s.zone({ theme: 'cobre', time: 'alba', w: 1000, x: 480, song: 'titulo' }); const a = s.npc(T, 560, -1), b = s.npc(I, 610, -1), c = s.npc(P, 420, 1); await s.say(P, 'alegre', '¡Las polillas se marchan! ¡Y tengo cuarenta cartas que por fin puedo leer en voz alta!'); await s.say(I, 'alegre', 'Los hornos se quedan encendidos. Todos.'); await s.say(T, 'normal', 'Escuchad.'); s.sound('bigbell'); await s.wait(140); await s.say(N, 'alegre', 'Contesta Salobre. ¡Son las cazuelas!'); await s.say(T, 'serio', 'Sí. ¿Y la otra?'); await s.say(N, 'sorpresa', '¿Qué otra?'); await s.say(T, 'serio', 'La que suena debajo del mar.'); await s.narrate('Fin de la primera parte.', 'Continuará en: «La campana sumergida».'); s.remove(a); s.remove(b); s.remove(c);
    } } ] },
];
