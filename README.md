<h1 align="center">open-exercises-3d</h1>

<p align="center"><b>522 gym exercises on one 3D body, and they move.</b><br>Pictures, animations, muscles and steps in six languages. Free for any project, with credit and the same licence.</p>

<p align="center"><img src="https://img.shields.io/badge/exercises-522-ff6a2b" alt="522 exercises"> <img src="https://img.shields.io/badge/animations-491-ff6a2b" alt="491 animations"> <img src="https://img.shields.io/badge/languages-22-4d5b63" alt="22 languages"> <img src="https://img.shields.io/badge/data-CC%20BY--SA%204.0-4d5b63" alt="Data under CC BY-SA 4.0"> <img src="https://img.shields.io/badge/code-MIT-4d5b63" alt="Code under MIT"></p>

<p align="center">
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-1801"><img src="images/wger-1801/animation.webp" alt="Barbell squat, moving" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-152"><img src="images/wger-152/animation.webp" alt="Chin-up, moving" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-91"><img src="images/wger-91/animation.webp" alt="Barbell curl, moving" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#everkinetic-459"><img src="images/everkinetic-459/animation.webp" alt="Barbell lunge, moving" width="24%"></a>
</p>
<p align="center">
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-184"><img src="images/wger-184/animation.webp" alt="Deadlift, moving" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#everkinetic-42"><img src="images/everkinetic-42/animation.webp" alt="Seated military press, moving" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-348"><img src="images/wger-348/animation.webp" alt="Lateral raise, moving" width="24%"></a>
<a href="https://yupipi93.github.io/open-exercises-3d/#wger-371"><img src="images/wger-371/animation.webp" alt="Leg press, moving" width="24%"></a>
</p>

<p align="center"><a href="https://yupipi93.github.io/open-exercises-3d/"><b>Open the gallery</b></a> · <a href="#use-it"><b>Use the data</b></a> · <a href="README.es.md"><b>Leer en español</b></a></p>



## Use it

```js
const base = 'https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.0.0/';
const { exercises } = await (await fetch(base + 'data/exercises.json')).json();
const picture = base + exercises.find(x => x.id === 'wger-1801').images.animation;
```

No key and no installation. Every exercise has the same body, the same light and the same way of choosing the angle, so any two
look right side by side. The background is transparent: they work on light and on dark.

## What is inside

| Part | What you get |
|---|---|
| **Pictures** | 520 exercises: small, card, start, end and the positions between |
| **Animations** | 491, from start to end and back without a seam. Half of them weigh under 75 KB |
| **Texts** | 22 languages. Names and steps complete in six, for 518 exercises |
| **Muscles** | How much each one works, from 0 to 1. The pictures light the same numbers |
| **Links** | Similar exercises, and what to do instead |
| **Credits** | Author and licence of every text and picture. Machine text is always marked |

<details><summary><b>With curl or Python</b></summary>

```bash
BASE=https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.0.0
curl -s $BASE/data/exercises/wger-1801.json     # one exercise
curl -s $BASE/data/lang/es.json                 # everything in one language
curl -sO $BASE/images/wger-1801/animation.webp  # its animation
```

```python
import json, urllib.request
base = 'https://raw.githubusercontent.com/yupipi93/open-exercises-3d/1.0.0/'
spanish = json.load(urllib.request.urlopen(base + 'data/lang/es.json'))['exercises']
```

</details>

More in [`examples/`](examples).

## Files

| Path | Holds | Size |
|---|---|---:|
| [`data/exercises.json`](data/exercises.json) | Everything | 5.0 MB |
| [`data/lang/<code>.json`](data/lang) | Name, steps and description in one language | up to 563 KB |
| [`data/exercises/<id>.json`](data/exercises) | One exercise, all languages. The files to edit | about 11 KB |
| [`data/exercises.csv`](data/exercises.csv) | Names and steps in the six full languages, one row for each exercise | 1.4 MB |
| [`data/index.json`](data/index.json) | Ids and counts | 16 KB |
| [`data/vocabulary.json`](data/vocabulary.json) | Labels of muscles, equipment and regions in six languages | 6 KB |
| [`schema/exercise.schema.json`](schema/exercise.schema.json) | JSON Schema of an exercise | 35 KB |
| `images/<id>/` | Pictures and animation, WebP with a transparent background | 90.5 MB in all |

The whole repository is 107 MB, under the 150 MB that [jsDelivr](https://www.jsdelivr.com/documentation) accepts for a package.

## Pictures

<p align="center"><img src="docs/img/movement.jpg" alt="Seven positions of a barbell curl and of a squat, on a light and on a dark background" width="100%"></p>

| File in `images/<id>/` | What it is |
|---|---|
| `thumb.webp`, `card.webp` | One position, up to 176 and 400 px |
| `start.webp`, `end.webp` | Both ends of the movement, up to 640 px and cropped alike |
| `step-1.webp`, `step-2.webp` | What happens in the middle, when it is not on the way (clean and press) |
| `between-1.webp` to `between-5.webp` | The way from start to end, up to 384 px |
| `animation.webp` | Start to end and back, without a seam, up to 320 px |
| `still.webp` | For positions that are held |

A program renders them from a posed anatomical model. They do not come from an image model. In 43 animations the way
between the positions is not drawn, and one picture fades into the next.

## One exercise

```jsonc
{
  "id": "wger-91",
  "name":  { "en": "Biceps Curls With Barbell", "es": "Curl con barra", "...": "" },
  "steps": { "en": ["..."], "es": ["..."] },
  "muscles": { "primary": ["biceps"], "secondary": ["forearms"], "groups": { "biceps": 1, "forearms": 0.5 }, "shares": { "biceps_brachii": 1 } },
  "equipment": ["barbell"], "region": ["arms"], "movement": { "kind": "isolation", "pattern": "curl" },
  "similar": ["wger-1290"], "alternatives": ["wger-94"],
  "images": { "card": "images/wger-91/card.webp", "animation": "images/wger-91/animation.webp" },
  "provenance": { "name": { "es": { "status": "source", "author": "...", "license": "CC-BY-SA-4.0" } } }
}
```

`groups` and `shares` go from 0 to 1. They are this project's own estimates, not measurements. `primary` is the top of `groups` and
`secondary` the rest. What the source says is apart, in `muscles.source_tag`.

## Languages

| Language | Names: source | project | machine | Steps: source | project | machine |
|---|---:|---:|---:|---:|---:|---:|
| English (`en`) | 522 | 0 | 0 | 100 | 90 | 328 |
| Spanish (`es`) | 250 | 54 | 218 | 100 | 90 | 328 |
| French (`fr`) | 218 | 0 | 304 | 100 | 0 | 418 |
| German (`de`) | 228 | 0 | 294 | 0 | 0 | 518 |
| Italian (`it`) | 65 | 0 | 457 | 100 | 0 | 418 |
| Portuguese (`pt`) | 29 | 0 | 493 | 0 | 0 | 518 |

`source` is the text of the source as published. `project` was written for gym-week, with AI help. `machine` was written or
translated by an AI model for this database, and no native speaker has reviewed it. The names of the sources are kept as they are, and some are wrong. `community` was written or corrected by a person here. `provenance` says which one each text is.

4 exercises have no steps, because no source makes the movement clear: `wger-1022` (Single Arm Plank to Row), `wger-1275` (Plantarflexion Stretch with Band), `wger-1863` (Hip Crossover), `wger-1865` (Banded Ankle Mobility).

<details><summary>The other 16 languages: names, steps and descriptions, all from the sources</summary>

| Code | Names | Steps | Descriptions |
|---|---:|---:|---:|
| `ar` | 18 | 0 | 17 |
| `cs` | 16 | 0 | 13 |
| `el` | 18 | 0 | 17 |
| `fa` | 2 | 0 | 1 |
| `he` | 10 | 0 | 3 |
| `hi` | 0 | 100 | 0 |
| `hr` | 10 | 0 | 2 |
| `id` | 18 | 0 | 17 |
| `ko` | 0 | 100 | 0 |
| `nl` | 18 | 0 | 17 |
| `pl` | 1 | 100 | 1 |
| `ru` | 5 | 100 | 2 |
| `sv` | 2 | 0 | 1 |
| `tr` | 13 | 100 | 12 |
| `uk` | 1 | 0 | 1 |
| `zh` | 18 | 100 | 17 |

</details>

## How it is made

```mermaid
flowchart LR
  W[wger, Everkinetic,<br/>exercises-dataset] --> E[data/exercises/ID.json]
  A[AI model:<br/>translations and missing steps] -->|marked machine| E
  Z[Z-Anatomy and<br/>BodyParts3D] --> B[Posed body,<br/>drawn by a program] --> I[images/ID/] --> E
  E --> V{validate.py} --> P[build.py] --> O[JSON, CSV,<br/>one file for each language]
```

## Gallery

| Phone, light | Phone, dark |
|:---:|:---:|
| <img src="docs/img/gallery-phone-light.png" alt="The gallery on a phone: search, filters and a grid of exercises" width="300"> | <img src="docs/img/gallery-phone-dark.png" alt="An exercise open on a phone, with its animation and its steps in Spanish" width="300"> |

It has no trackers and asks no other site for anything. Run it in a clone with `python3 -m http.server`, then open `/docs/`.
On GitHub Pages, publish the branch from `/ (root)`, because the gallery reads `data/` and `images/`.

## Credit and licence

- Data and pictures: [CC BY-SA 4.0](LICENSE). Scripts: [MIT](LICENSE-CODE). Some texts keep CC BY-SA 3.0, CC0 or MIT, and their record says so.
- Enough credit for most uses: *"Exercises: open-exercises-3d (CC BY-SA 4.0), from wger, Everkinetic and exercises-dataset. Body: Z-Anatomy and BodyParts3D, © The Database Center for Life Science"*, with a link here.
- If you publish a changed version, use the same licence. An app that only shows the data keeps its own.
- Sources, changes and what was left out: [SOURCES.md](SOURCES.md). Authors: [AUTHORS.md](AUTHORS.md).

> [!IMPORTANT]
> This is general information and not medical advice. Ask a professional if something hurts or if you have an injury.

## Help

| Read | For |
|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | Correct a text, add a picture, run the checks |
| [CHANGELOG.md](CHANGELOG.md) | What changed |
| [CITATION.cff](CITATION.cff) | Cite it |
