#!/usr/bin/env python3
"""Export the approved photo set (picks.json + candidates.json) to
public/images/ at widths 640/1080/1600, WebP q85, no upscale."""
import json, os, re
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PICKS = json.load(open(f'{ROOT}/.superpowers/photos/picks.json'))
CANDS = json.load(open(f'{ROOT}/.superpowers/photos/candidates.json'))
OUT = f'{ROOT}/public/images'
WIDTHS = (640, 1080, 1600)

BY = {(r['slot'], r['n']): r for r in CANDS}
AUTHOR_FIX = {'tavola-espresso': 'Can İğdeli'}
ADAM_AUTHOR = 'Michelangelo Buonarroti (scan via Wikimedia Commons)'
# crop boxes (full-res) tuned by eye so fingertips sit near the inner edges, ~1.17:1
ADAM_CROPS = {
    'adam-left': (2050, 1550, 3450, 2720),   # Adam's hand + forearm, fingertip at right
    'adam-right': (2560, 1500, 3960, 2670),  # God's hand + forearm, fingertip at left
}
LIC = {
    'cc0': 'CC0 1.0', 'public domain': 'Public Domain', 'pexels license': 'Pexels License',
    'unsplash license': 'Unsplash License',
}
def norm_lic(v):
    v = re.sub(r'<[^>]+>', '', (v or '')).strip()
    low = v.lower()
    if low in LIC: return LIC[low]
    m = re.match(r'cc by(?:-sa)? ?(\d\.\d)', low) or re.match(r'(cc by|cc by-sa)', low)
    if 'by-sa' in low: return 'CC BY-SA ' + (m.group(1) if m and m.group(1)[0].isdigit() else '4.0')
    if 'cc by' in low: return 'CC BY ' + (m.group(1) if m and m.group(1)[0].isdigit() else '4.0')
    return v or 'Public Domain'

LIMITS = {640: 160_000, 1080: 320_000, 1600: 550_000}

def write_widths(im, name):
    written = []
    for w in WIDTHS:
        if im.width < w:
            continue
        r = im.resize((w, max(1, round(im.height * w / im.width))), Image.LANCZOS)
        f = f'{OUT}/{name}-{w}.webp'
        q = 85
        while True:
            r.save(f, 'WEBP', quality=q, method=6)
            if os.path.getsize(f) < LIMITS[w] or q <= 45:
                break
            q -= 5
        assert Image.open(f).width == w, f'{f} width mismatch'
        written.append(w)
    return written

credits = []
for slot, n in PICKS.items():
    row = BY[(slot, n)]
    im = Image.open(row['file']).convert('RGB')
    author = re.sub(r'<[^>]+>', ' ', (row.get('author') or ''))
    author = re.sub(r'\s+', ' ', author).strip()
    m = re.match(r'This Photo was taken by (.+)', author)
    if m: author = m.group(1).strip().rstrip('.')
    author = author or AUTHOR_FIX.get(slot, '')
    if slot == 'creation-of-adam':
        for name, box in ADAM_CROPS.items():
            c = im.crop(box)
            c.save('/tmp/' + name + '-preview.jpg', quality=90)
            w = write_widths(c, name)
            credits.append((name, w, ADAM_AUTHOR, row['sourcePage'], norm_lic(row['license'])))
        continue
    w = write_widths(im, slot)
    credits.append((slot, w, author, row['sourcePage'], norm_lic(row['license'])))

# delete old single-width webps
for f in os.listdir(OUT):
    if f.endswith('.webp') and not re.search(r'-(640|1080|1600)\.webp$', f):
        os.remove(f'{OUT}/{f}')

lines = ['| File | Author | Source | Licence |', '| --- | --- | --- | --- |']
for name, w, author, page, lic in credits:
    spec = ','.join(str(x) for x in w)
    lines.append(f'| {name}-{{{spec}}}.webp | {author} | {page} | {lic} |')
open(f'{OUT}/CREDITS.md', 'w').write('\n'.join(lines) + '\n')
print(len(credits), 'photos exported')
