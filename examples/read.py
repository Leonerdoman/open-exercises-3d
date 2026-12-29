"""How much of each language is source text and how much is machine text. Run it in a clone: python3 examples/read.py"""
import collections, json, pathlib

data = json.loads((pathlib.Path(__file__).parent.parent / 'data/exercises.json').read_text(encoding='utf-8'))
count = collections.Counter((lang, credit['status']) for x in data['exercises'] for lang, credit in x['provenance'].get('steps', {}).items())
for (lang, status), n in sorted(count.items()):
    print(lang, status, n)
