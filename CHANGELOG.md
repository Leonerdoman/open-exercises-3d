# Changelog

Versions follow [semantic versioning](https://semver.org). An id is never used twice and never changes its meaning.
A field that disappears or changes its type is a new major version.

## 1.1.0 (2026-12-29)

- 26 new exercises written for gym-week, with ids `gw-<name>`: walking, jogging, bounds, balance, floor work, hand and wrist work, and a few
  machine and cable variants. Pictures, animations, muscles, equipment, links, and names and steps in English, Spanish, French, German,
  Italian and Portuguese (English and Spanish `project`, the other four `machine`), with a guide in Spanish and English.
- Walking, jogging, bounds and the carry go round: the new `images.back` holds the way from end back to start, `images.cycle` the seconds
  of one round, and the animation runs forward with no way back.
- New optional fields `one_side` and `hold`. The id and picture paths of the schema also accept `gw-<name>`. Nothing of 1.0.0 was renamed
  or removed, and its records, pictures and animations are unchanged.
- 548 exercises, 546 with pictures, 513 animations.

## 1.0.0 (2026-12-29)

- 522 exercises from wger and Everkinetic, with muscles, equipment, movement and similar exercises.
- Names and texts in 22 languages; names and steps complete in English, Spanish, French, German, Italian and Portuguese, except the exercises listed in `without_steps` of `data/index.json`.
- Every text marked with its status, author and licence.
- 3D pictures of 520 exercises and 491 animations.
- JSON, CSV, JSON Schema, a static gallery, a validator and a privacy check, both with negative controls.
