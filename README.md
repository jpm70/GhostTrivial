<div align="center">
  <a href="https://www.unfantasmaenelsistema.com/">
    <img src="./logo.png" alt="Logo de Un Fantasma en el Sistema" width="96" />
  </a>

# GhostTrivial

**[▶ Abrir GhostTrivial](https://unfantasmaenelsistema.github.io/GhostTrivial/)**
</div>

Juego de preguntas y respuestas de mesa para el aula o para casa. Hasta seis jugadores (personas o CPU) comparten pantalla, recorren un tablero circular y reúnen quesitos de seis categorías. Funciona en el navegador, **sin cuentas, sin servidor y sin instalar nada**.

Proyecto de [Un Fantasma en el Sistema](https://www.unfantasmaenelsistema.com/), hecho con HTML, CSS, JavaScript y SVG, sin dependencias.

![Tablero con cuatro jugadores](./docs/screenshots/tablero.png)

![Pregunta tipo test](./docs/screenshots/pregunta.png)

## Qué incluye

- **500 preguntas en español** de geografía, entretenimiento, historia, arte y literatura, ciencias y deportes, con dificultad, subtema, pista y explicación.
- **Dos modos de respuesta:** test de cuatro opciones o «clásico de mesa» (se responde en voz alta y el grupo juzga).
- **Partida clásica (6 quesitos) o rápida (3)**, con temporizador opcional.
- **Dificultad** fija, por jugador o adaptativa según la racha.
- **Enfoque temático:** concentra las casillas normales en una categoría o en un subtema.
- **Mazos propios** en CSV o JSON, combinados con las preguntas base o en solitario.
- **Cuaderno de fallos** con modo repaso sin reloj.
- **Lectura en voz alta**, manejo con teclado y estadísticas por categoría.
- **Guardado automático:** al recargar se retoma el turno donde estaba, con la misma tirada y la misma pregunta.

## Mazos propios

En la pantalla de inicio, **Mazos propios** permite descargar una plantilla, importar un archivo o escribir preguntas a mano. El CSV puede venir directamente de Excel (separado por `;` o `,`):

```csv
categoria;pregunta;opcion1;opcion2;opcion3;opcion4;respuesta;explicacion;dificultad;subtema;pista
Ciencias;¿Qué puerto usa HTTPS?;80;443;22;25;2;Es el puerto estándar de HTTPS.;fácil;Redes;Tiene tres cifras.
```

- `categoria`: Geografía, Entretenimiento, Historia, Arte, Ciencias o Deportes.
- `respuesta`: el número de la opción (1 a 4) o su texto exacto.
- Si el mazo no cubre todas las categorías, las casillas vacías usan preguntas de las demás.

## Límites

- Todos juegan en la misma pantalla; no hay partida en red.
- Las preguntas propias, el cuaderno y la partida guardada se quedan en ese navegador. Si se borran sus datos, se pierden.
- Las respuestas están en el código de la página, así que no sirve para poner nota.
- Las tipografías se cargan de Google Fonts; sin conexión se usan las del sistema.

## Desarrollo

Abre la carpeta con cualquier servidor estático:

```bash
python -m http.server 8000
```

Pruebas (Node.js 22 o posterior, sin instalar nada):

```bash
npm test
```

| Archivo | Contenido |
| --- | --- |
| `index.html`, `style.css` | Página y estilos |
| `questions.js` | Banco de preguntas, subtemas, pistas e importadores |
| `game.js` | Tablero, reglas, CPU, sonido, guardado y repaso |
| `tests/` | Pruebas automáticas |

Cada cambio en `main` pasa las pruebas y se publica en GitHub Pages.

## Licencia

Código bajo licencia [MIT](./LICENSE). GhostTrivial es un proyecto independiente, sin relación con los fabricantes de otros juegos de preguntas.
