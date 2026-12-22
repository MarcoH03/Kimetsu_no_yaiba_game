# Última Campana

Juego de acción 2D en pixel art con modo historia y duelos en línea. Es una web app: el mismo enlace sirve en iPhone, Android, Mac y Windows, sin instalar nada.

> En la costa de sal, cada pueblo tiene una campana. Mientras suena al anochecer, las *sordinas*, criaturas de fieltro que devoran el sonido, se quedan en el mar. Una noche, la de Salobre enmudece.

Es un juego original: personajes, mundo, historia, gráficos y música son propios. Los gráficos y el sonido se generan con código; solo son externos las fuentes (Jersey 10 y Tiny5, licencia OFL) y PeerJS (MIT).

## Jugar

- **En la web:** en GitHub, *Settings → Pages → Deploy from a branch*, elige la rama y la carpeta `/ (root)`. En un par de minutos queda en `https://marcoh03.github.io/Kimetsu_no_yaiba_game/`.
- **En iPhone:** abre el enlace en Safari → Compartir → *Añadir a pantalla de inicio*. Se abre a pantalla completa y funciona sin conexión (salvo los duelos en línea).
- **En local:** `npm start` y abre `http://localhost:8080`.

### Duelos

| Acción | Un jugador / en línea | Jugador 1 | Jugador 2 |
|---|---|---|---|
| Moverse (arriba = al fondo, abajo = hacia la pantalla) | W A S D o flechas | W A S D | Flechas |
| Saltar | Espacio | Espacio | Mayús derecha o 0 |
| Golpe / golpe fuerte | J / K | F / G | , / . (o 1 / 2) |
| Guardia | L | H | - (o 3) |
| Impulso | Mayús o doble toque | Mayús izquierda | Intro |
| Recuperar el aliento | I | R | M (o 5) |

Las técnicas empiezan por Guardia, siguen con direcciones y acaban en un golpe: por ejemplo `L → J`. Cuanto más fuertes, más largas. Mantener el último botón las carga. La lista de tu personaje está al pie de la pantalla y en la pausa (Esc).

### Historia

| Acción | Teclado | Táctil |
|---|---|---|
| Moverse / correr | ← → (o A D) / doble toque o Mayús | Cruceta / doble toque |
| Saltar / bloquear | ↑ / ↓ (o W / S) | Arriba / abajo |
| Golpe | Z o J | Golpe |
| Técnicas (mantener = cargar) | X C V o K L I | Los tres botones |
| Cambiar de set | Q | Set |
| Recuperar el aliento | Espacio o F | Aliento |
| Hablar / pausa | E / Esc | Botón contextual / II |

También funciona con mando.

## Código

| Carpeta | Contenido |
|---|---|
| `src/duel/` | Duelos: personajes, reglas con profundidad, controles, escena y dibujo |
| `src/sim/` | Reglas de combate de la historia, sin gráficos. Estado en JSON, determinista |
| `src/art/` | Sprites, retratos, escenarios y efectos generados por código |
| `src/story/` | Capítulos, misiones, objetos y lugares, como datos |
| `src/net/` | Conexión directa entre jugadores |
| `src/scenes/`, `src/ui/` | Portada, historia, duelos y menús |

`npm test` pasa las pruebas. `node tests/balance.mjs` mide la dificultad de cada combate. El plan de trabajo está en [PLAN.md](PLAN.md).
