#!/usr/bin/env python3
"""Parkview photo grade — the one treatment every photo on the site gets.

Warm monochrome duotone, baked into the file: shadows fall to deep
pine-black, highlights to warm cream, bronze in the upper mids. Stock
stops reading as stock when it is visibly one system (DESIGN.md).

Sources are full-size downloads in /tmp/pv-src (Unsplash photo IDs are
recorded per file below). Outputs land in ../img/ next to the site.

The smile pair is the exception: it keeps most of its colour (a whitening
result has to read as a real mouth), with the same warm family blended in.
'Before' is the same crop dulled and yellowed; 'after' is it cleaned up.
"""
from PIL import Image, ImageEnhance
import os

SRC = '/tmp/pv-src'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
os.makedirs(OUT, exist_ok=True)

# duotone stops: luminance -> (r, g, b)
STOPS = [
    (0,   (16, 26, 23)),     # deep pine-black
    (70,  (64, 58, 47)),
    (140, (133, 110, 80)),   # bronze mid
    (200, (196, 170, 132)),
    (255, (248, 242, 230)),  # warm cream
]

def lut():
    out = [[], [], []]
    for v in range(256):
        for i in range(len(STOPS) - 1):
            x0, c0 = STOPS[i]
            x1, c1 = STOPS[i + 1]
            if x0 <= v <= x1:
                t = (v - x0) / max(1, (x1 - x0))
                for ch in range(3):
                    out[ch].append(round(c0[ch] + (c1[ch] - c0[ch]) * t))
                break
    return out

LUT = lut()

def duotone(im):
    grey = im.convert('L').point(lambda v: max(0, min(255, int(v * 1.04 - 4))))
    return Image.merge('RGB', [grey.point(LUT[ch]) for ch in range(3)])

def crop_frac(im, box):
    w, h = im.size
    return im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))

def save(im, name, width):
    if im.size[0] > width:
        im = im.resize((width, int(im.size[1] * width / im.size[0])), Image.LANCZOS)
    im.save(os.path.join(OUT, name), quality=84)
    print(name, im.size)

def graded(src, name, width, box=None):
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    if box:
        im = crop_frac(im, box)
    save(duotone(im), name, width)

# --- scenes (Unsplash IDs in comments) ---
graded('hero-room.jpg', 'hero-room.jpg', 1500)          # 1629909613654 — the treatment room
graded('exam.jpg', 'exam.jpg', 1600)                    # 1606811841689 — a checkup, close
graded('clinic-wide.jpg', 'clinic-wide.jpg', 1400)      # 1629909615184 — the rooms, wide
graded('austin.jpg', 'austin.jpg', 1200)                # 1531218150217 — downtown Austin

# --- portraits, all cropped 4:5, all through the grade ---
graded('lindqvist.jpg', 'dr-lindqvist.jpg', 880, (0.14, 0.03, 0.94, 0.697))  # 1567532939604
graded('okafor2.jpg', 'dr-okafor.jpg', 880, (0.06, 0.02, 0.94, 0.753))       # 1566492031773
graded('raman.jpg', 'dr-raman.jpg', 880, (0.0, 0.02, 0.72, 0.62))            # 1594824476967
graded('beckett.jpg', 'dr-beckett.jpg', 880, (0.30, 0.0, 0.833, 1.0))        # 1537368910025

# --- the smile pair (1508214751196), one crop, two treatments ---
smile = Image.open(os.path.join(SRC, 'smile.jpg')).convert('RGB')
smile = crop_frac(smile, (0.22, 0.30, 0.70, 0.62))
duo = duotone(smile)

after = Image.blend(smile, duo, 0.28)
after = ImageEnhance.Brightness(after).enhance(1.06)
after = ImageEnhance.Color(after).enhance(1.03)
save(after, 'smile-after.jpg', 1100)

before = ImageEnhance.Color(smile).enhance(0.35)
before = ImageEnhance.Brightness(before).enhance(0.92)
before = ImageEnhance.Contrast(before).enhance(0.94)
r, g, b = before.split()
r = r.point(lambda v: min(255, int(v * 1.05)))
b = b.point(lambda v: int(v * 0.82))
before = Image.merge('RGB', (r, g, b))
before = Image.blend(before, duo, 0.30)
save(before, 'smile-before.jpg', 1100)
