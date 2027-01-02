# Ascenso · Sistema de Despertar

PWA de hábitos gamificada: misiones diarias, XP, rangos ninja (Academia a Kage), Modo Duro, dos misiones sorpresa por semana en días al azar, jefes de creencias, programa de 66 días, senderos (retos de raíz japonesa, editables, y los que crees tú), emblemas, temporizador de foco y respiración guiada.

Web estática (HTML + CSS + JS, sin compilación). Se publica con GitHub Pages desde la rama `main`.

## Instalar en el iPhone
1. Abre https://maurocheesemonger-cmd.github.io/Ascenso/ en Safari.
2. Compartir → "Añadir a pantalla de inicio".
3. Ábrela siempre desde el icono: los datos viven en la app instalada.

## Ilustraciones y animaciones
Los jefes se dibujan con código en `jefes.js` y las escenas (golpes, derrotas, subidas de nivel, XP) están en `fx.js`. Los fondos de Senderos, en `paisajes.js`. Se apagan en Sistema → Aspecto.

## Arcos de estación
Winter, Spring, Summer y Autumn Arc se eligen en Sistema → Aspecto. Las fechas de cada estación en España se calculan en `arcos.js` y, al cambiar, sale un aviso en Misiones. Los tonos están en `styles.css`.

## Empezar de cero
La fecha prevista (`START_PLAN`) y la lista de preparación están en `arranque.js`. Volver al día 1 archiva lo anterior (`ritual.js`, Temporadas).

## Semana Infernal
`infernal.js`: guardada en Kit y se activa a mano (la primera, del 1 al 7 de enero; después se puede repetir). Un plan por horas (editable) y cinco retos diarios que sustituyen a las misiones y a las sorpresa. Cada tarea suma a un reto y cada reto es una misión con `h.cave`. Fecha y plan de partida, al principio del archivo.

## Entrenos propios
`libre.js`: entrenos montados desde cero en Kit › Entreno › Míos, en blanco o guardados para repetir. Se registran en el mismo historial, con sesión `L`, y no mueven el orden S1-S5 de Miguel.

## Flexiones pica
`pica.js` es el sendero que sube una repetición cada día (1 de enero = 1). También pinta «Desafíos activos» en Misiones.

## Libros del mentor
Cada libro está en `MENTOR_BOOKS` (`app.js`) con sus principios, preguntas, ejercicio del Kit y jefe; el dibujo del jefe va en `jefes.js`. Solo hay uno activo: los demás quedan en pausa con su vida y su página.

## Misiones sorpresa
Dos por semana en días al azar y distintos (`ensureSurprise` en `app.js`); si la semana se empieza con menos de 4 días por delante, solo una. Son cosas que incomodan y convienen: los retos de `CHALLENGES` y la lista propia «Lo que me incomoda» (Kit › Un paso más, o Sistema).

## Días difíciles, rutinas, impulso y botín
- `dias.js`: tregua (congela racha, castigos y programa), versión mínima, momento del día y rescate de la racha.
- `rutinas.js`: rutinas encadenadas con temporizador y voz.
- `impulso.js`: aguantar una tentación y cambiar monedas por premios propios.

## Copias de seguridad
Sistema → Copia de seguridad → Exportar. Guarda el `.json` en Archivos o iCloud.

## Cómo se organizan las pantallas
- Misiones: primero lo que hay que hacer hoy; avisos y accesos, debajo. El menú ⋯ de cada misión (`habitMenu`) sirve para apuntar cantidad, omitir o editar, y al completar una sale «Deshacer» (`markHabit`).
- Kit (`TOOLS`) y Sistema (`renderSystem`) son índices: cada apartado se abre en su propia pantalla (`ui.tool`, `ui.sys`).
- Progreso tiene tres pestañas (`ui.ptab`).
- Todo lo que se toca mide al menos 44 px y el texto normal no baja de 12 px.
