# Trivial Pursuit — Edición de Mesa

Juego de **Trivial Pursuit** 100 % client-side en español (`HTML5`, `CSS3`, `JavaScript` y `SVG` interactivo), sin backend y listo para desplegar directamente en **GitHub Pages** usando rutas relativas.

## Características principales

- **Tablero circular SVG de alta precisión**: 73 casillas (hexágono central, 6 radios de 5 casillas, 6 cuarteles generales de quesito y anillo exterior con 12 casillas de «Volver a tirar»).
- **Hasta 6 jugadores** (humanos o CPU) con fichas circulares y quesitos individuales que se rellenan al acertar en los cuarteles generales.
- **Banco independiente de 500 preguntas en español** (`questions.js`):
  - **Geografía**: 84 preguntas
  - **Entretenimiento**: 84 preguntas
  - **Historia**: 83 preguntas
  - **Arte y Literatura**: 83 preguntas
  - **Ciencias y Naturaleza**: 83 preguntas
  - **Deportes y Pasatiempos**: 83 preguntas
  - Dificultad variada (`fácil`, `media` y `difícil`), explicación breve de una línea tras responder y barajado por categoría sin repeticiones hasta agotar cada mazo.
- **Reglas oficiales**: movimiento exacto por grafo sin retroceder, tirada extra automática en casillas de dado, doble modo de respuesta (**Test de 4 opciones** o **Clásico de mesa** con «Ver respuesta» + «Acerté / Fallé») y entrada al centro con **tirada exacta** al reunir todos los quesitos.
- **Efectos de sonido con Web Audio API** (dado, acierto, fallo, quesito y victoria) sin archivos MP3 externos.
- **Guardado automático en `localStorage`** con botón «Continuar partida» al recargar la página.

## Mejoras educativas incluidas

- **Dificultad seleccionable y adaptativa**: elige `Todas`, `Fácil`, `Media`, `Difícil` o `Adaptativa (por racha)`, además de ajuste individual por jugador (`Auto` / `Fácil` / `Media` / `Difícil`).
- **Cuaderno de fallos (Repaso espaciado)**: botón de libro en el panel superior y al finalizar partida para filtrar, revisar y marcar como dominadas las preguntas falladas en **Modo Repaso** sin reloj.
- **Pistas educativas (antes de responder)**: el botón **Pedir pista** ofrece una clave contextual en todos los modos y además elimina 2 opciones incorrectas (50/50) en modo Test.
- **Estadísticas por categoría**: barras de precisión (`%` y `aciertos/intentos`) al terminar la partida destacando tu punto fuerte y la categoría a repasar.
- **Filtros temáticos / escolares**: selector **Enfoque temático** para concentrar las casillas normales en una categoría o subtema concreto (por ejemplo, *Capitales y ciudades*, *Edad Antigua*, *Química* o *Juegos y pasatiempos*).
- **Mazos propios (JSON / CSV)**: botón **Mazos propios** para importar preguntas locales, descargar plantillas, añadir preguntas manualmente y alternar entre combinar con las 500 base o usar solo el mazo propio.
- **Lectura en voz alta e insignias educativas**: etiquetas de dificultad, subtema y racha en cada tarjeta, botón **Leer en voz alta** (`Web Speech API`) y opción para leer automáticamente la explicación tras responder.

## Estructura del juego

- `index.html` — Estructura HTML y carga con rutas relativas (`./style.css`, `./questions.js`, `./game.js`).
- `style.css` — Estilos visuales y diseño adaptable (escritorio y móvil).
- `questions.js` — Banco de 500 preguntas, clasificación por subtema, pistas, importador JSON/CSV y barajado sin repeticiones.
- `game.js` — Grafo del tablero, renderizado SVG, IA de la CPU, audio procedural, síntesis de voz, cuaderno de fallos y persistencia.
- `tests/game.test.mjs` — Pruebas automáticas de topología del tablero, movimiento exacto, mazo de preguntas y utilidades educativas.

## Publicar en GitHub Pages

1. Sube este repositorio a GitHub.
2. Ve a **Settings → Pages**.
3. En **Source**, elige **Deploy from a branch**, selecciona la rama principal (`main`) y la carpeta `/ (root)`.
4. Guarda los cambios: GitHub Pages servirá `index.html` directamente usando las rutas relativas del proyecto.

## Pruebas automáticas

```bash
npx tsx --test tests/game.test.mjs
```
