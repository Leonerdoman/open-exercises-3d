#!/usr/bin/env python3
"""Build app/data.json: the small slice of open-exercises-3d the workout app needs.

Run from the repo root:  python3 scripts/build_app_data.py
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(p): return json.load(open(os.path.join(ROOT, p), encoding='utf-8'))

exercises = {e['id']: e for e in load('data/exercises.json')['exercises']}
split = load('data/routines/split-semanal.json')
abs_videos = load('data/routines/abs-videos.json')
cues = load('data/routines/form-cues.json')

# Thursday mobility and cardio choices, all from the repo.
EXTRA = ['gw-brisk-walk', 'gw-jog', 'gw-jog-in-place', 'wger-320', 'wger-983',
         'gw-open-book', 'gw-breathing-360', 'gw-rock-back-fists', 'gw-dead-bug-heel-slide']

def anim(e):
    return bool((e.get('images') or {}).get('animation'))

wanted = set(EXTRA)
for b in split['blocks'].values():
    for it in b['items']:
        i = it['match']['exercise_id']
        if i:
            wanted.add(i)
            for a in exercises[i].get('alternatives', []) + exercises[i].get('similar', []):
                wanted.add(a)
for v in abs_videos['videos']:
    for it in v['items']:
        i = (it.get('match') or {}).get('exercise_id')
        if i: wanted.add(i)

out = {}
for i in sorted(wanted):
    e = exercises.get(i)
    if not e: continue
    img = e.get('images') or {}
    out[i] = {
        'name': e['name'].get('es') or e['name']['en'],
        'steps': (e.get('steps') or {}).get('es') or (e.get('steps') or {}).get('en') or [],
        'anim': img.get('animation'),
        'still': img.get('card') or img.get('start') or img.get('thumb'),
        'credit': (img.get('credit') or {}).get('author'),
        'eq': e.get('equipment', []),
        'swap': [a for a in e.get('alternatives', []) + e.get('similar', []) if a in exercises and anim(exercises[a])][:6],
    }

data = {
    'about': 'Datos de open-exercises-3d (CC BY-SA 4.0) y rutinas de Leonardo.',
    'exercises': out,
    'split': split,
    'abs': abs_videos,
    'cues': cues['blocks'],
}
os.makedirs(os.path.join(ROOT, 'app'), exist_ok=True)
with open(os.path.join(ROOT, 'app', 'data.json'), 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
print(len(out), 'exercises,', os.path.getsize(os.path.join(ROOT, 'app', 'data.json')) // 1024, 'KB')
