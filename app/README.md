# Mi entrenamiento

App web para el celular, hecha sobre open-exercises-3d. Abre la sesión del día de la rutina semanal, muestra la animación y las claves de postura de cada ejercicio, lleva el registro de series, el descanso, el abdomen y el cardio, los retos de la semana y el peso promedio por semana.

- Funciona sin internet después de abrirla una vez (los videos de YouTube sí necesitan internet).
- Los datos se guardan solo en el teléfono, en el navegador.
- `app/data.json` se genera con `python3 scripts/build_app_data.py` a partir de `data/exercises.json` y `data/routines/`.

## Créditos

Ejercicios, imágenes, animaciones y textos: open-exercises-3d, CC BY-SA 4.0 (ver `LICENSE`, `AUTHORS.md` y `SOURCES.md`). Las rutinas y claves de postura de `data/routines/` también son CC BY-SA 4.0. Los videos de abdomen son del canal ATHLEAN-X Español y se muestran con el reproductor oficial de YouTube. Código de la app: MIT (ver `LICENSE-CODE`).
