<h1 align="center">open-exercises-3d</h1>

<p align="center"><b>549 ejercicios con un mismo cuerpo en 3D, y se mueven.</b><br>Dibujos, animaciones, músculos y pasos en seis idiomas. Libre para cualquier proyecto, citando la fuente y con la misma licencia.</p>

<p align="center"><img src="https://img.shields.io/badge/ejercicios-549-ff6a2b" alt="549 ejercicios"> <img src="https://img.shields.io/badge/animaciones-514-ff6a2b" alt="514 animaciones"> <img src="https://img.shields.io/badge/idiomas-22-4d5b63" alt="22 idiomas"> <img src="https://img.shields.io/badge/datos-CC%20BY--SA%204.0-4d5b63" alt="Datos con licencia CC BY-SA 4.0"> <img src="https://img.shields.io/badge/programas-MIT-4d5b63" alt="Programas con licencia MIT"></p>

<p align="center">
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-1801"><img src="images/wger-1801/animation.webp" alt="Sentadilla con barra en movimiento" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-152"><img src="images/wger-152/animation.webp" alt="Dominada supina en movimiento" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-91"><img src="images/wger-91/animation.webp" alt="Curl con barra en movimiento" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#everkinetic-459"><img src="images/everkinetic-459/animation.webp" alt="Zancada con barra en movimiento" width="24%"></a>
</p>
<p align="center">
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-184"><img src="images/wger-184/animation.webp" alt="Peso muerto en movimiento" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#everkinetic-42"><img src="images/everkinetic-42/animation.webp" alt="Press militar sentado en movimiento" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-348"><img src="images/wger-348/animation.webp" alt="Elevación lateral en movimiento" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#gw-jog"><img src="images/gw-jog/animation.webp" alt="Trote suave en movimiento" width="24%"></a>
</p>

<p align="center"><a href="https://yupipi93.github.io/open-exercises-3d/?lang=es"><b>Abrir la galería</b></a> · <a href="README.md"><b>Read it in English</b></a></p>

Cada ejercicio tiene un identificador fijo, nombres, pasos, músculos, material, ejercicios parecidos y dibujos de un mismo cuerpo
anatómico con los músculos que trabajan encendidos. Cada texto y cada dibujo dice quién lo ha hecho y con qué licencia.
Desde la versión 1.1.0 hay ejercicios escritos para gym-week (27 desde la 1.2.0): caminar, correr, equilibrio, suelo y mano. Las animaciones de caminar y correr se repiten en bucle, paso tras paso.

```bash
BASE=https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0
curl -s $BASE/data/lang/es.json                 # todo en español
curl -s $BASE/data/exercises/wger-1801.json     # un ejercicio en todos los idiomas
curl -sO $BASE/images/wger-1801/animation.webp  # su animación
```

<p align="center"><img src="docs/img/movement.jpg" alt="Siete posiciones de un curl con barra y de una sentadilla" width="100%"></p>

| Estado de un texto | Qué quiere decir |
|---|---|
| `source` | El de la fuente, tal como lo publica |
| `project` | Escrito para gym-week, con ayuda de IA |
| `machine` | Escrito o traducido por un modelo de IA para esta base de datos. No lo ha revisado ningún hablante nativo |

```mermaid
flowchart LR
  F[wger, Everkinetic,<br/>exercises-dataset] --> E[Un archivo por ejercicio]
  M[Modelo de IA:<br/>traducciones y pasos que faltan] -->|con la marca machine| E
  Z[Z-Anatomy y BodyParts3D] --> B[Un cuerpo colocado<br/>en cada postura] --> E
  E --> S[JSON, CSV y<br/>un archivo por idioma]
```

Los dibujos los hace un programa a partir de un modelo anatómico colocado en cada postura. No salen de un modelo de imágenes.

- Datos y dibujos: [CC BY-SA 4.0](LICENSE). Programas: [MIT](LICENSE-CODE). Fuentes y cambios: [SOURCES.md](SOURCES.md).
- Para corregir un texto: [CONTRIBUTING.md](CONTRIBUTING.md).
- Es información general, no consejo médico. Si algo duele o hay una lesión, pregunta a un profesional.
