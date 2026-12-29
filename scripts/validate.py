#!/usr/bin/env python3
"""Checks the whole database. Exit 0: nothing wrong. Exit 1: something is, and it says what and where.

    pip install jsonschema && python3 scripts/validate.py
    python3 scripts/validate.py --controls     proves that each check notices a broken record

It looks at the shape of every record, that names and steps are complete in six languages, that every text says who
wrote it and under which licence, that numbers and left/right survive each translation, that every picture exists and
every animation loops, that nothing passes the limits of the CDN, and that the generated files are up to date.
"""
import copy, json, os, re, struct, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
from build import FULL, load

FIELDS = ('name', 'steps', 'description', 'aliases', 'notes', 'guide')
SIDES = {  # left, right. "right angle", "rechtwinklig", "rechter Winkel" and French "droit" for straight (a straight bar, back,
    # trunk, body or line, "stand straight") are not. "poignet droit" stays a side: it can be either, so a text must not use it.
    'en': (r'\bleft\b', r'\bright\b(?![ -]angle)'), 'es': (r'\bizquierd', r'\bderech[oa]s?\b'),
    'fr': (r'\bgauches?\b', r'(?<!barre )(?<!dos )(?<!buste )(?<!tronc )(?<!corps )(?<!bien )(?<!toi )(?<!angle )(?<!ligne )(?<!poignets )\bdroite?s?\b'),
    'de': (r'\blink(?:e[nmrs]?|s)\b', r'\brecht(?:e[nmrs]?|s)\b(?! Winkel)'),
    'it': (r'\bsinistr', r'\bdestr'), 'pt': (r'\besquerd', r'\bdireit')}
LICENCE_OF = {'everkinetic': {'CC-BY-SA-4.0'}, 'exercises-dataset': {'MIT'}, 'gym-week': {'CC-BY-SA-4.0'},
              'open-exercises-3d': {'CC-BY-SA-4.0'}, 'community': {'CC-BY-SA-4.0'}, 'wger': {'CC-BY-SA-4.0', 'CC-BY-SA-3.0', 'CC0-1.0', 'CC-BY-4.0'}}
OWNER = {'machine': 'open-exercises-3d', 'project': 'gym-week', 'community': 'community'}   # the rest is 'source'
# wger credits a few texts to commercial sites, whose words nobody on wger could license.
NOT_FREE = re.compile(r'bodybuilding\.com|exrx|mentzer', re.I)
LANGUAGES = '^(' + '|'.join(FULL + 'ar cs el fa he hi hr id ko nl pl ru sv tr uk zh'.split()) + ')$'
MAX_FILE, MAX_ALL = 20_000_000, 150_000_000        # jsDelivr, per file and per package (checked 2026-12-29)


def numbers(t):
    return sorted(x.replace(',', '.') for x in re.findall(r'\d+(?:[.,]\d+)?', t))


def same_facts(a, la, b, lb):
    """what is wrong in b as a translation of a, or None"""
    if numbers(a) != numbers(b):
        return 'numbers', f'{numbers(a)} became {numbers(b)}'
    for k, side in enumerate(('left', 'right')):
        if bool(re.search(SIDES[la][k], a, re.I)) != bool(re.search(SIDES[lb][k], b, re.I)):
            return 'sides', f'{side}: "{a}" became "{b}"'


def check(r, ids):
    """every problem of one record, as (code, text)"""
    bad = []
    say = lambda code, text: bad.append((code, f"{r['id']}: {text}"))
    pv = r['provenance']
    for l in FULL:
        if not r['name'].get(l, '').strip():
            say('name-missing', f'no name in {l}')
    if r['steps']:
        for l in FULL:
            if not r['steps'].get(l):
                say('steps-missing', f'no steps in {l}')
    for f in FIELDS:
        have, marked = set(r.get(f, {})), set(pv.get(f, {}))
        if have != marked:
            say('unmarked', f'{f}: without provenance {sorted(have - marked)}, provenance of nothing {sorted(marked - have)}')
        for l in sorted(have & marked):
            p = pv[f][l]
            if p['license'] not in LICENCE_OF.get(p['source'], ()):
                say('licence', f"{f}.{l}: {p['source']} does not publish under {p['license']}")
            if OWNER.get(p['status'], p['source']) != p['source'] or p['status'] == 'source' and p['source'] in OWNER.values():
                say('status', f"{f}.{l}: {p['status']} text cannot come from {p['source']}")
            if NOT_FREE.search(p['author'] + p.get('based_on', {}).get('author', '')):
                say('not-free', f"{f}.{l}: credited to {p['author']}")
            if p['status'] != 'machine':
                continue
            if p['method'] == 'translation':
                o = p.get('from')
                if o == l or o not in r[f]:
                    say('origin', f'{f}.{l}: translated from {o}, which is not there')
                    continue
                a, b = (r[f][o], r[f][l]) if f == 'steps' else ([r[f][o]], [r[f][l]])
                if len(a) != len(b):
                    say('step-count', f'{f}.{l}: {len(b)} steps, {len(a)} in {o}')
                for x, y in zip(a, b):
                    e = same_facts(x, o, y, l)
                    if e:
                        say(e[0], f'{f}.{l}: {e[1]}')
            for t in r[f][l] if f == 'steps' else [r[f][l]]:
                if re.search('[\u2013\u2014]|<[a-z/]', t):
                    say('style', f'{f}.{l}: long dash or HTML in "{t}"')
    m = r['muscles']
    top = max(m['groups'].values(), default=0)
    if set(m['primary']) != {k for k, v in m['groups'].items() if v == top} or set(m['secondary']) != {k for k, v in m['groups'].items() if v < top}:
        say('muscles', 'primary and secondary do not follow from groups')
    for k in ('similar', 'alternatives'):
        gone = [x for x in r[k] if x not in ids or x == r['id']]
        if gone:
            say('link', f'{k}: {gone}')
    return bad


def pictures(im):
    return [] if not im else [v for k in ('thumb', 'card', 'still', 'start', 'end', 'animation') if k in im for v in [im[k]]] + im.get('steps', []) + im.get('between', []) + im.get('back', [])


def webp(path):
    """(frames, loop count or None) of a WebP, or None if it is not a whole one"""
    b = open(path, 'rb').read()
    if len(b) < 20 or b[:4] != b'RIFF' or b[8:12] != b'WEBP' or struct.unpack('<I', b[4:8])[0] + 8 != len(b):
        return None
    at, n, loop = 12, 0, None
    while at + 8 <= len(b):
        kind, size = b[at:at + 4], struct.unpack('<I', b[at + 4:at + 8])[0]
        n += kind == b'ANMF'
        if kind == b'ANIM':
            loop = struct.unpack('<H', b[at + 12:at + 14])[0]
        at += 8 + size + size % 2
    return max(n, 1), loop


def check_pictures(r, root=ROOT):
    bad = []
    im = r['images'] or {}
    still = pictures({k: v for k, v in im.items() if k != 'animation'})
    for p, moving in [(p, False) for p in still] + [(v, True) for k, v in im.items() if k == 'animation']:
        full = os.path.join(root, p)
        w = webp(full) if os.path.exists(full) else None
        if not p.startswith(f"images/{r['id']}/") or not w:
            bad.append(('picture', f"{r['id']}: {p} is missing or broken"))
        elif moving and (w[0] < 8 or w[1] != 0) or not moving and w[0] != 1:
            bad.append(('animation', f"{r['id']}: {p} has {w[0]} frames, loop {w[1]}"))
    if bool(im.get('back')) != bool(im.get('cycle')) or im.get('back') and not im.get('between'):
        bad.append(('cycle', f"{r['id']}: a round needs between, back and cycle together"))
    if r.get('hold') and ('still' not in im or 'animation' in im):
        bad.append(('hold', f"{r['id']}: a held position has one still picture and no animation"))
    return bad


def schema_errors(rows):
    """The credits repeat thousands of times, so each different one is checked once and the record without them."""
    from jsonschema import Draft202012Validator
    s = json.load(open(os.path.join(ROOT, 'schema', 'exercise.schema.json'), encoding='utf-8'))
    credit = Draft202012Validator(s['properties']['provenance']['properties']['name']['patternProperties'][LANGUAGES])
    for f in s['properties']['provenance']['properties'].values():
        f['patternProperties'] = {LANGUAGES: {'type': 'object'}}
    v, out, known = Draft202012Validator(s), [], {}
    for r in rows:
        out += [('schema', f"{r.get('id')}: {'/'.join(map(str, e.absolute_path))}: {e.message[:200]}") for e in v.iter_errors(r)]
        for f, by in r.get('provenance', {}).items():
            for l, p in by.items():
                k = json.dumps(p, sort_keys=True)
                if k not in known:
                    known[k] = [e.message[:200] for e in credit.iter_errors(p)]
                out += [('schema', f"{r.get('id')}: provenance/{f}/{l}: {m}") for m in known[k]]
    return out


def files():
    """what a clone holds: tracked files, or all of them outside a repository"""
    try:
        got = subprocess.run(['git', '-C', ROOT, 'ls-files', '-co', '--exclude-standard', '-z'], capture_output=True, check=True).stdout.decode().split('\0')
        return [f for f in got if f and os.path.exists(os.path.join(ROOT, f))]
    except (OSError, subprocess.CalledProcessError):
        return [os.path.relpath(os.path.join(d, f), ROOT) for d, s, fs in os.walk(ROOT) for f in fs if '.git' + os.sep not in d + os.sep]


def everything():
    ex = load()
    ids = {r['id'] for r in ex}
    bad = schema_errors(ex)
    for name, r in zip(sorted(os.listdir(os.path.join(ROOT, 'data', 'exercises'))), sorted(ex, key=lambda r: r['id'] + '.json')):
        if name != r['id'] + '.json':
            bad.append(('id', f"{name} holds {r['id']}"))
    for r in ex:
        bad += check(r, ids) + check_pictures(r)
    tree = files()
    used = {p for r in ex for p in pictures(r['images'])}
    bad += [('orphan', f'{f} belongs to no exercise') for f in tree if f.startswith('images/') and f not in used]
    sizes = {f: os.path.getsize(os.path.join(ROOT, f)) for f in tree}
    bad += [('size', f'{f} has {s} bytes') for f, s in sizes.items() if s > MAX_FILE]
    if sum(sizes.values()) > MAX_ALL:
        bad.append(('size', f'{sum(sizes.values())} bytes in all'))
    if subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'build.py'), '--check'], stdout=subprocess.DEVNULL).returncode:
        bad.append(('stale', 'generated files are not up to date: run scripts/build.py'))
    return ex, bad, sum(sizes.values())


def controls():
    """a good record, broken in one way at a time: each check must see its own fault, and none may see one in the good record"""
    ex = load()
    ids = {r['id'] for r in ex}
    mt = lambda r, f, l: r['provenance'].get(f, {}).get(l, {}).get('method') == 'translation'
    good = next(r for r in ex if r['images'] and r['images'].get('animation') and mt(r, 'steps', 'de') and mt(r, 'name', 'pt') and any(numbers(s) for s in r['steps']['de'])
                and r['similar'] and any(re.search(SIDES['de'][0], s, re.I) for s in r['steps']['de']) and not check(r, ids))
    def digits(r): r['steps']['de'] = [re.sub(r'\d+', lambda m: str(int(m[0]) + 1), s) for s in r['steps']['de']]
    def swap(r): r['steps']['de'] = [re.sub(r'\blink', 'recht', s, flags=re.I) for s in r['steps']['de']]
    def put(*path):
        *keys, value = path
        def f(r):
            for k in keys[:-1]:
                r = r[k]
            r[keys[-1]] = value
        return f
    cases = [
        ('schema', put('movement', 'kind', 'dance')), ('schema', put('provenance', 'steps', 'de', 'status', 'human')), ('schema', lambda r: r.pop('equipment')),
        ('name-missing', lambda r: r['name'].pop('it')), ('steps-missing', lambda r: r['steps'].pop('fr')),
        ('unmarked', lambda r: r['provenance']['name'].pop('de')), ('unmarked', put('provenance', 'name', 'xx', good['provenance']['name']['en'])),
        ('status', put('provenance', 'steps', 'de', 'source', 'wger')), ('status', put('provenance', 'name', 'pt', 'status', 'source')),
        ('licence', put('provenance', 'steps', 'de', 'license', 'MIT')), ('not-free', put('provenance', 'name', 'en', 'author', 'http://www.bodybuilding.com/')),
        ('origin', put('provenance', 'steps', 'de', 'from', 'de')), ('step-count', lambda r: r['steps']['de'].pop()),
        ('numbers', digits), ('sides', swap), ('style', lambda r: r['steps']['de'].__setitem__(0, r['steps']['de'][0] + ' \u2014 ja')),
        ('muscles', lambda r: r['muscles']['primary'].append('neck')), ('muscles', lambda r: r['muscles']['secondary'].clear() or r['muscles']['groups'].update(neck=.1)),
        ('link', lambda r: r['similar'].append('wger-0')), ('picture', put('images', 'card', good['images']['card'].replace('card', 'cards'))),
        ('animation', put('images', 'animation', good['images']['start'])), ('animation', put('images', 'card', good['images']['animation'])),
        ('cycle', put('images', 'cycle', 1.0)), ('hold', put('hold', True))]
    # A movement that goes round, broken in its own ways: its way back missing, a frame of it missing, its time missing.
    goround = next((r for r in ex if r['images'] and r['images'].get('back')), None)
    if goround:
        def lose(r): r['images']['back'][-1] = r['images']['back'][-1].replace('back-', 'backs-')
        rounds = [('picture', lose), ('cycle', lambda r: r['images'].pop('cycle')), ('cycle', lambda r: r['images'].pop('between'))]
    else:
        rounds = []
    probe = lambda r: {c for c, _ in schema_errors([r]) + check(r, ids) + check_pictures(r)}
    if probe(good):
        print('the good record is not clean:', probe(good)); return 1
    if goround and probe(goround):
        print('the good round is not clean:', probe(goround)); return 1
    missed = 0
    for code, harm, base in [(c, h, good) for c, h in cases] + [(c, h, goround) for c, h in rounds]:
        r = copy.deepcopy(base); harm(r)
        try: seen = probe(r)
        except KeyError as e: seen = {'schema'} if code == 'schema' else {f'KeyError {e}'}
        ok = code in seen; missed += not ok
        print('seen  ' if ok else 'MISSED', code)
    total = len(cases) + len(rounds)
    print(f'{total - missed} of {total} faults seen, on {good["id"]}' + (f' and {goround["id"]}' if goround else ''))
    return 1 if missed else 0


if __name__ == '__main__':
    if '--controls' in sys.argv:
        sys.exit(controls())
    ex, bad, total = everything()
    for code, text in bad[:200]:
        print(f'{code}: {text}')
    print(f'{len(ex)} exercises, {sum(not r["steps"] for r in ex)} without steps, {total / 1e6:.1f} MB, {len(bad)} problems')
    sys.exit(1 if bad else 0)
