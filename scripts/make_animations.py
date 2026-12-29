#!/usr/bin/env python3
"""Makes images/<id>/animation.webp from the still pictures of each exercise: start to end and back, without a seam.

    python3 scripts/make_animations.py [--extra DIR] [--jobs N] [--force] [id ...]

With the positions in between, the movement is eased: slow at both ends. A movement that goes round (walking, running,
a carry: "back" and "cycle" in the record) runs start, between, end, back and on to start, at the pace of "cycle". DIR may hold more positions, <id>.x0.png to
<id>.x5.png, that fall between the published ones; with them a repetition has 13 positions, without them 7.
Exercises with no positions in between (turns, circles, movements of three or four pictures) show each picture for a
moment and fade to the next. Needs Pillow with WebP.
"""
import argparse, json, math, os, sys
from multiprocessing import Pool
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIDE, HOLD, HALF = 320, 420, 1050     # longest side in px, rest at each end and time of half a repetition in ms
QUALITY, ALPHA, STEP = 50, 100, 8    # the soft shadow is most of the weight: its alpha goes in steps of 8


def blend(a, b, t):
    """between two pictures with transparency: the colours are weighted by their alpha, so no dark edge appears"""
    return Image.blend(a.convert('RGBa'), b.convert('RGBa'), t).convert('RGBA')


def lean(f):
    """alpha in steps and one colour under what is invisible: a third of the bytes, and the shadow stays smooth"""
    r, g, b, a = f.split()
    a = a.point([0 if v < 8 else 255 if v > 247 else min(255, (v + STEP // 2) // STEP * STEP) for v in range(256)])
    f = Image.merge('RGBA', (r, g, b, a))
    return Image.composite(f, Image.new('RGBA', f.size), a.point(lambda v: 255 if v else 0))


def times(n):
    """how long each position shows, so that n positions at equal distance look like one eased movement"""
    edge = [math.acos(1 - 2 * min(1, max(0, (k - .5) / (n - 1)))) / math.pi for k in range(n + 1)]
    return [max(20, round(HALF * (b - a))) for a, b in zip(edge, edge[1:])]


def frames(folder, im, extra, name):
    size = lambda p: Image.open(os.path.join(ROOT, p)).convert('RGBA')
    ends = [size(p) for p in [im['start'], *im.get('steps', []), im['end']]]
    k = SIDE / max(ends[0].size)
    box = tuple(round(v * k) for v in ends[0].size)
    ends = [e.resize(box, Image.LANCZOS) for e in ends]
    if im.get('back'):
        # A movement that goes round (a stride) never goes back the way it came: start, the way out, end, the way back,
        # and start again, every position for the same time, so one round lasts what "cycle" says.
        way = [ends[0], *[size(p).resize(box, Image.LANCZOS) for p in im['between']], ends[1], *[size(p).resize(box, Image.LANCZOS) for p in im['back']]]
        return way, [max(20, round(im['cycle'] * 1000 / len(way)))] * len(way)
    if im.get('between'):
        way = [ends[0], *[size(p).resize(box, Image.LANCZOS) for p in im['between']], ends[1]]
        more = [os.path.join(extra, f'{name}.x{j}.png') for j in range(len(way) - 1)] if extra else []
        if more and all(map(os.path.exists, more)):
            fill = [Image.open(p).convert('RGBA').resize(box, Image.LANCZOS) for p in more]
            way = [f for pair in zip(way, fill) for f in pair] + [way[-1]]
        t = times(len(way))
        t[0], t[-1] = HOLD, HOLD
        return way + way[-2:0:-1], t + t[-2:0:-1]
    # A turn goes back and forth; a movement of several pictures runs to its end and back too, as a repetition does.
    tour = ends + ends[-2:0:-1]
    out, t = [], []
    for a, b in zip(tour, tour[1:] + tour[:1]):
        out += [a] + [blend(a, b, x / 5) for x in range(1, 5)]
        t += [900] + [45] * 4
    return out, t


def one(job):
    path, extra, force = job
    r = json.load(open(path, encoding='utf-8'))
    im = r['images']
    if not im or not im.get('animation'):
        return None
    out = os.path.join(ROOT, im['animation'])
    if force or not os.path.exists(out):
        fs, t = frames(os.path.dirname(out), im, extra, r['id'])
        fs = [lean(f) for f in fs]
        fs[0].save(out + '.tmp', 'WEBP', save_all=True, append_images=fs[1:], duration=t, loop=0, quality=QUALITY,
                   alpha_quality=ALPHA, method=4, minimize_size=False, allow_mixed=False, background=(0, 0, 0, 0))
        os.replace(out + '.tmp', out)
    return r['id'], os.path.getsize(out)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('ids', nargs='*'); p.add_argument('--extra'); p.add_argument('--jobs', type=int, default=2); p.add_argument('--force', action='store_true')
    a = p.parse_args()
    folder = os.path.join(ROOT, 'data', 'exercises')
    ids = a.ids or sorted(f[:-5] for f in os.listdir(folder) if f.endswith('.json'))
    with Pool(a.jobs) as pool:
        done = [d for d in pool.imap_unordered(one, [(os.path.join(folder, i + '.json'), a.extra, a.force) for i in ids]) if d]
    sizes = sorted(s for _, s in done)
    print(len(done), 'animations', round(sum(sizes) / 1e6, 1), 'MB, median', sizes[len(sizes) // 2] if sizes else 0, 'bytes, largest', sizes[-1] if sizes else 0)
