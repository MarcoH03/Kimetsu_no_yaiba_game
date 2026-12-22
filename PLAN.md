# Plan de trabajo

## Notas del diseño → estado

| Nota | Estado en la versión 1 |
|---|---|
| Arriba salta, abajo bloquea | Hecho |
| Bloqueo según fuerza del rival y nivel | Hecho (propuesta, la nota estaba vacía): gasta stamina, deja pasar algo de daño y desgasta la hoja según la diferencia de nivel. Bloquear en el instante justo anula el golpe, aturde y devuelve proyectiles |
| Stamina: baja con técnicas y al correr; sube quieto, con objetos o recuperando el aliento | Hecho |
| Sets de técnicas configurables que se cambian peleando | Hecho: 3 sets de 3 |
| Técnicas cargables, unas más caras que otras | Hecho: hasta +80 % de daño |
| Evitar técnicas seguidas | Hecho: espera por técnica y pausa entre técnicas |
| ¿Cómo hacer más difícil la técnica final? | Propuesta hecha: exige Resonancia llena, que se gana acertando y con bloqueos perfectos |
| ¿Cómo hacer más difícil el estilo superior? | Pendiente. Propuesta: el timbre «Eco» gastará vida cuando falte stamina |
| Golpe normal rápido y barato | Hecho: combo de tres |
| La hoja se rompe: menos daño y peor bloqueo | Hecho |
| Vida: se mantiene entre zonas, se cura en momentos de la historia y entre tramos | Hecho |
| Al subir de nivel, ¿se cura? | Solo se gana la vida nueva. Se cambia con `levelUpHealsAll` en `src/sim/world.js` |
| XP por enemigos y misiones | Hecho |
| Mochila limitada; comida prohibida en combate; comprar y encontrar objetos | Hecho |
| Misiones principales y secundarias; mensajero; dejarlas a medias | Hecho: Posta, la gaviota |
| Mapa que solo muestra lo visitado; caminar entre zonas | Hecho |
| Día y noche | Hecho |
| Niveles unidos por escenas; repetir anteriores | Hecho |
| Retratos grandes con expresiones | Hecho |

## Versión 2: duelos con profundidad

Todo el contenido (personajes, técnicas, escenarios, dibujos) es original.

| Pedido | Estado |
|---|---|
| Priorizar jugador contra jugador en Mac y PC | Hecho: en línea, dos en un teclado, contra la máquina y práctica. Admite mandos |
| Sprites menos cuadrados | Hecho: 5 personajes, unos 80 px de alto, contorno propio, luz y sombra por pieza |
| Moverse hacia la pantalla y hacia el fondo; saltar con botón | Hecho: los golpes también tienen profundidad, apartarse los esquiva |
| Técnicas por combinación, más largas cuanto más fuertes | Hecho: 5 por personaje, de 3 a 6 pulsaciones, empezando siempre por Guardia |
| Escenarios con profundidad; el básico, un dojo | Hecho: 5, con capas, suelo en perspectiva y elementos en movimiento |
| Barras al estilo de los juegos de pelea modernos | Hecho: retrato, vida, aliento, Resonancia y rondas |
| Ilustraciones grandes con más detalle | Hecho: selección, presentación y técnica final |
| Llevar escenarios y sprites nuevos a la historia | Pendiente: la historia usa aún el motor de la versión 1 |

Código en `src/duel/`: `moves.js` (datos de personajes y técnicas), `sim.js` (reglas y rival), `keys.js` (teclas), `scene.js` (partida), `art/` (dibujo).

## Siguientes pasos

1. **Ajustes con tus pruebas:** ritmo, daño, teclas y secuencias.
2. **Más personajes y escenarios** para el duelo.
3. **Historia con el motor nuevo:** mismos sprites, profundidad y variaciones de los escenarios.
4. **Controles táctiles** pensados para las combinaciones.
5. **Conexión difícil:** servidor de relevo (TURN) si alguna red bloquea la conexión directa.

## Cómo funciona el multijugador con GitHub Pages

GitHub Pages solo entrega archivos, no puede coordinar partidas. Por eso los dos dispositivos hablan directamente entre sí (WebRTC). El servicio público gratuito de PeerJS solo los presenta mediante el código de sala. El anfitrión calcula la partida y el invitado predice sus propios movimientos para no notar el retraso.

Límites: 2 jugadores, ambos conectados a la vez, y algunas redes (móviles o de empresa) pueden impedir la conexión directa.
