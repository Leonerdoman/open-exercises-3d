# Contributing

Corrections of a text are the most useful help, above all by people who speak the language and train.

## Correct a text

1. Open `data/exercises/<id>.json`. It is the only file of the data to edit by hand.
2. Change the text in `name` or `steps`. Keep the same number of steps, the same numbers and the same left and right as the text it comes from.
3. In `provenance`, at the same field and language, say who wrote it now: a person who writes or rewrites a text removes `"method"` and `"from"`, sets
   `"status": "community"` and `"source": "community"`, and puts their name or alias in `"author"`. Keep `based_on` if the text still adapts that work.
4. Run the two commands below and open a pull request with the generated files too.

```bash
python3 scripts/build.py                                   # writes every other file of data/
pip install jsonschema && python3 scripts/validate.py      # must say 0 problems
```

## What can enter

- Texts of your own, or under CC BY-SA 4.0, CC BY-SA 3.0, CC BY 4.0, CC0 or MIT, with their author and a link.
- No photographs of people, no text or picture of a commercial site, no output of an image model.
- A picture needs a posed body from an openly licensed model, start and end alike in size, and a transparent background.

By sending a change you publish your texts and pictures under CC BY-SA 4.0 and your code under MIT.

## Pictures and animations

`scripts/make_animations.py` makes `animation.webp` from the still pictures of an exercise. It needs Pillow.
A movement that goes round, like a stride, lists its way back in `images.back` and the seconds of one round in `images.cycle`;
its animation then runs forward and never back the way it came. A held position has one picture, `still`, and `"hold": true`.

## Checks

| Command | Looks at |
|---|---|
| `scripts/validate.py` | Shape, completeness, credits, numbers and sides in translations, pictures, sizes, generated files |
| `scripts/validate.py --controls` | That each of those checks notices a record broken on purpose |
| `scripts/privacy_check.py` | Mail addresses, private paths and keys in every file and in the whole history |
| `scripts/privacy_check.py --controls` | That it finds leaks planted in a test repository, also deleted ones |
