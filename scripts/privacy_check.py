#!/usr/bin/env python3
"""Looks for private data in every file AND in every commit there has ever been. Exit 1 if it finds any.

    python3 scripts/privacy_check.py [--words FILE]
    python3 scripts/privacy_check.py --controls

General rules are here: mail addresses, home folders, private network addresses, buckets, keys, links to chat sessions,
data hidden in pictures, authors of commits. FILE adds words that must not appear, one per line. It stays outside the
repository, because a list of private words is private.
"""
import os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAIL_OK = re.compile(rb'@(users\.noreply\.github\.com|anthropic\.com|example\.(com|org))$', re.I)
RULES = [(n, re.compile(p)) for n, p in {
    'mail': rb'[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}',
    'home folder': rb'/(?:home|Users)/[a-z][\w.-]*|~/\.(?:claude|local|cache)',
    'private address': rb'\b(?:192\.168|10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b|\b[a-z0-9-]+\.(?:local|lan|internal)\b(?!\()',
    'bucket': rb'\bg[s]://|\bs[3]://', 'key': rb'-----BEGIN [A-Z ]*PRIVATE KEY|\bgh[pousr]_[A-Za-z0-9]{30,}|\bAKIA[A-Z0-9]{16}\b',
    'session link': rb'claude\.ai/(?:code|chat|share)', 'temporary folder': rb'/tmp/[a-z]+-\d+'}.items()]


def git(root, *a, data=None):
    return subprocess.run(['git', '-C', root, *a], input=data, capture_output=True, check=True).stdout


def look(name, b, words):
    out = []
    if b[:4] == b'RIFF' or b[:4] == b'\x89PNG' or b[:4] == b'wOF2' or b[:2] == b'\xff\xd8':
        if re.search(rb'EXIF.{4}Exif|XMP .{4}<|<x:xmpmeta|tEXt|iTXt', b[:200] + b[-4000:], re.S):
            out.append((name, 'data hidden in the picture', ''))
    else:
        for rule, p in RULES:
            for m in p.finditer(b):
                if not (rule == 'mail' and MAIL_OK.search(m[0])):
                    out.append((name, rule, m[0].decode('utf-8', 'replace')))
    low = b.lower()
    return out + [(name, 'private word', f'number {k + 1} of the list') for k, w in enumerate(words) if w in low]


def scan(root, words):
    found, n = [], 0
    for f in git(root, 'ls-files', '-co', '--exclude-standard', '-z').split(b'\0'):
        p = os.path.join(root.encode(), f)
        if f and os.path.isfile(p):
            n += 1; found += look(f.decode(), open(p, 'rb').read(), words) + look(f.decode(), f, words)
    if git(root, 'for-each-ref', '--count=1').strip():
        names = dict(x.split(b' ', 1) for x in git(root, 'rev-list', '--objects', '--all').splitlines() if b' ' in x)
        raw, at = git(root, 'cat-file', '--batch', data=b'\n'.join(names) + b'\n'), 0
        while at < len(raw):
            end = raw.index(b'\n', at); sha, kind, size = raw[at:end].split(); size = int(size)
            if kind == b'blob':
                n += 1; found += look('history: ' + names[sha].decode(), raw[end + 1:end + 1 + size], words)
            at = end + size + 2
        found += look('commit messages', git(root, 'log', '--all', '--format=%B'), words)
        for who in set(git(root, 'log', '--all', '--format=%an <%ae>%n%cn <%ce>').decode().splitlines()):
            if not re.search(r'<[^>]*@users\.noreply\.github\.com>|<noreply@github\.com>', who):
                found.append(('commits', 'author with a real address', who))
            found += look('commits', who.encode(), words)
    return sorted(set(found)), n


def controls():
    """each kind of leak, planted in a new repository, and one that was deleted in a later commit: all must be seen"""
    at, slash = '@', '/'
    leaks = {'mail': 'someone' + at + 'mail.test.org', 'home folder': f'{slash}home{slash}someone/x', 'private address': '192.168' + '.1.20', 'bucket': 'g' + 's://a-bucket/x',
             'key': 'ghp' + '_' + 'a' * 36, 'session link': 'claude.ai' + '/code/abc', 'temporary folder': f'{slash}tmp{slash}abc-1000', 'private word': 'Secretville'}
    bad = 0
    with tempfile.TemporaryDirectory() as d:
        run = lambda mail, *a: git(d, '-c', 'user.name=t', '-c', f'user.email={mail}', *a)
        ok = '1+t' + at + 'users.noreply.github.com'
        run(ok, 'init', '-q'); open(d + '/a.txt', 'w').write('nothing here\n'); run(ok, 'add', '.'); run(ok, 'commit', '-qm', 'clean')
        if scan(d, [b'secretville'])[0]:
            print('FALSE ALARM', scan(d, [b'secretville'])[0]); bad += 1
        for k, v in leaks.items():
            open(d + '/b.txt', 'w').write(v); run(ok, 'add', '.'); run(ok, 'commit', '-qm', 'x'); os.remove(d + '/b.txt'); run(ok, 'add', '-A'); run(ok, 'commit', '-qm', 'gone')
            hit = any(r == k and n.startswith('history') for n, r, _ in scan(d, [b'secretville'])[0]); bad += not hit
            print('seen   ' if hit else 'MISSED ', k, '(deleted, only in the history)')
        run('t' + at + 'mail.test.org', 'commit', '-q', '--allow-empty', '-m', 'x')
        hit = any(r == 'author with a real address' for _, r, _ in scan(d, [])[0]); bad += not hit; print('seen   ' if hit else 'MISSED ', 'author with a real address')
    return bad


if __name__ == '__main__':
    if '--controls' in sys.argv:
        sys.exit(1 if controls() else 0)
    words = []
    if '--words' in sys.argv:
        words = [w.rstrip('\n').lower().encode() for w in open(sys.argv[sys.argv.index('--words') + 1], encoding='utf-8') if w.strip()]
    found, n = scan(ROOT, words)
    for f in found[:100]:
        print(': '.join(f))
    print(f'{n} files and versions, {len(RULES)} rules, {len(words)} private words, {len(found)} found')
    sys.exit(1 if found else 0)
