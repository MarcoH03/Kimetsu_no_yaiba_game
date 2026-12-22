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

## Siguientes pasos

1. **Pulido con tus pruebas:** dificultad, tamaño de botones, ritmo.
2. **Más historia:** capítulo 4, «La campana sumergida», y nuevas zonas.
3. **Timbre Eco** y más técnicas por héroe.
4. **Más duelos:** nuevos personajes, jefes jugables, 2 contra 2 y cooperativo.
5. **Conexión difícil:** añadir un servidor de relevo (TURN) si alguna red bloquea la conexión directa.

## Cómo funciona el multijugador con GitHub Pages

GitHub Pages solo entrega archivos, no puede coordinar partidas. Por eso los dos dispositivos hablan directamente entre sí (WebRTC). El servicio público gratuito de PeerJS solo los presenta mediante el código de sala. El anfitrión calcula la partida y el invitado predice sus propios movimientos para no notar el retraso.

Límites: 2 jugadores, ambos conectados a la vez, y algunas redes (móviles o de empresa) pueden impedir la conexión directa.
