"""Clay objects of the home page, one per project (public/media/objects, packed by pack.py).

Uses the Blender helpers and the Pilo model of emindundar/astro-biometric-life-radar (branch develop, tool/art),
Python 3.13, bpy 5.3.1:
python render.py <astro>/tool/art <out-dir> [--size 400] [--frames 0,1,...] [slug ...]
"""
import argparse
import math
import sys

import bpy

ap = argparse.ArgumentParser()
ap.add_argument('art')
ap.add_argument('out')
ap.add_argument('slugs', nargs='*')
ap.add_argument('--size', type=int, default=400)
ap.add_argument('--frames', default='')
a = ap.parse_args()
sys.path.insert(0, a.art)
from pilo import Pilo, frame_pose  # noqa: E402
from scene import arc, ball, box, clay, clear, empty, finish, plate, render, ring, rod, stage, tube  # noqa: E402

FRAMES = 11
TURN = 40  # degrees to either side
PLUM, CORAL, BUTTER, CREAM, SKY, LEAF = '7A1B45', 'FF6B57', 'FFC64A', 'FFF3E4', '7FBDF0', '4FB58A'


def lathe(mat, profile, parent, steps=96):
    """Solid of revolution around z from (radius, z) points."""
    me = bpy.data.meshes.new('lathe')
    v = [(r * math.cos(2 * math.pi * k / steps), r * math.sin(2 * math.pi * k / steps), z) for r, z in profile for k in range(steps)]
    f = [(i * steps + k, i * steps + (k + 1) % steps, (i + 1) * steps + (k + 1) % steps, (i + 1) * steps + k)
         for i in range(len(profile) - 1) for k in range(steps)]
    me.from_pydata(v, [], f)
    ob = bpy.data.objects.new('lathe', me)
    bpy.context.collection.objects.link(ob)
    return finish(ob, mat, parent)


def smooth(points, n=10):
    """Catmull-Rom through (r, z) points."""
    p = [points[0], *points, points[-1]]
    out = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            out.append(tuple(0.5 * (2 * p[i][c] + (p[i + 1][c] - p[i - 1][c]) * t + (2 * p[i - 1][c] - 5 * p[i][c] + 4 * p[i + 1][c] - p[i + 2][c]) * t * t
                                    + (3 * p[i][c] - p[i - 1][c] - 3 * p[i + 1][c] + p[i + 2][c]) * t ** 3) for c in (0, 1)))
    return [(max(0.0001, r), z) for r, z in [*out, points[-1]]]


def rounded(w, h, r, n=8):
    pts = []
    for cx, cz, start in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        pts += [(cx + r * math.cos(math.radians(start + 90 * i / n)), cz + r * math.sin(math.radians(start + 90 * i / n))) for i in range(n + 1)]
    return pts


def geotrack(p):
    lathe(clay(CORAL), smooth([(0.001, -1.5), (0.09, -1.42), (0.42, -0.72), (0.86, 0.1), (1.02, 0.62), (0.9, 1.12), (0.5, 1.48), (0.001, 1.6)]), p)
    ball(clay(CREAM), (0, -0.62, 0.62), (0.5, 0.5, 0.5), p)
    ball(clay(PLUM), (0, -1.02, 0.62), (0.2, 0.14, 0.2), p)
    ring(clay(SKY), (0, 0, -1.42), 0.78, 0.09, p)


def kipgoz(p):
    q = empty(parent=p)
    q.rotation_euler = (0, math.radians(-7), 0)
    plate(clay(BUTTER), rounded(2.1, 2.7, 0.25), 0.16, q)
    plate(clay(CREAM), rounded(1.7, 2.2, 0.12), 0.05, q, loc=(0, -0.2, -0.12), bevel=0.03)
    box(clay(PLUM), (0, -0.24, 1.22), (0.9, 0.26, 0.34), q, bevel=0.1)
    for i, z in enumerate((0.55, -0.1, -0.75)):
        c = clay([LEAF, LEAF, SKY][i])
        tube(c, [(-0.62, -0.32, z + 0.02), (-0.48, -0.32, z - 0.13), (-0.2, -0.32, z + 0.2)], 0.065, q)
        tube(clay('E3CDBE'), [(0.05, -0.3, z), (0.6, -0.3, z)], 0.055, q)
    r = empty((1.12, -0.5, -0.35), p)
    r.rotation_euler = (0, math.radians(24), 0)
    rod(clay(CORAL), (0, 0, 0.2), 0.17, 1.7, r, bevel=0.02)
    rod(clay(CREAM), (0, 0, -0.83), 0.03, 0.36, r, top=0.17, bevel=0.0)
    ball(clay(PLUM), (0, 0, -0.98), 0.06, r)
    rod(clay(PLUM), (0, 0, 1.12), 0.18, 0.24, r, bevel=0.05)


def gymai(p):
    q = empty(parent=p)
    q.rotation_euler = (0, math.radians(-24), 0)
    side = (0, math.pi / 2, 0)
    rod(clay(CREAM), (0, 0, 0), 0.17, 2.2, q, rot=side)
    for s in (-1, 1):
        rod(clay(CORAL), (s * 0.78, 0, 0), 0.92, 0.36, q, rot=side, bevel=0.12)
        rod(clay(PLUM), (s * 1.16, 0, 0), 0.68, 0.32, q, rot=side, bevel=0.12)
        rod(clay(BUTTER), (s * 1.42, 0, 0), 0.25, 0.26, q, rot=side, bevel=0.07)


def karaoke_sync(p):
    q = empty(parent=p)
    q.rotation_euler = (math.radians(10), math.radians(26), 0)
    ball(clay(BUTTER, rough=0.3), (0, 0, 0.95), 0.78, q)
    for z in (-0.5, -0.25, 0, 0.25, 0.5):
        ring(clay('E9A524'), (0, 0, 0.95 + z), math.sqrt(0.78 ** 2 - z * z), 0.028, q)
    for k in range(6):
        ring(clay('E9A524'), (0, 0, 0.95), 0.78, 0.026, q, rot=(math.pi / 2, 0, math.pi * k / 6))
    rod(clay(CREAM), (0, 0, 0.3), 0.66, 0.26, q, bevel=0.09)
    rod(clay(PLUM), (0, 0, -0.75), 0.3, 1.95, q, top=0.56, bevel=0.1)
    ball(clay(CORAL), (0, -0.47, -0.2), (0.14, 0.09, 0.14), q)


def notifyx(p):
    q = empty(parent=p)
    q.rotation_euler = (0, math.radians(12), 0)
    lathe(clay(BUTTER), smooth([(0.001, 1.28), (0.42, 1.18), (0.72, 0.8), (0.82, 0.2), (0.9, -0.4), (1.12, -0.82), (1.22, -0.98), (1.12, -1.08), (0.8, -1.06), (0.001, -1.0)]), q)
    ring(clay(PLUM), (0, 0, 1.38), 0.17, 0.075, q, rot=(math.pi / 2, 0, 0))
    ball(clay(PLUM), (0, 0, -1.16), 0.3, q)
    ball(clay(CORAL), (0.72, -0.72, 0.85), 0.4, q)
    tube(clay(CREAM), [(0.68, -1.12, 0.94), (0.74, -1.13, 1.02), (0.74, -1.13, 0.7)], 0.05, q)


def cursor_notion_mcp(p):
    q = empty(parent=p)
    q.rotation_euler = (math.radians(38), 0, 0)
    box(clay(PLUM), (0, 0, -0.32), (2.3, 2.3, 0.5), q, bevel=0.24)
    box(clay(CREAM), (0, 0, 0.28), (1.86, 1.86, 0.8), q, bevel=0.26)
    tube(clay(CORAL), [(-0.45, 0.42, 0.7), (0.02, 0.02, 0.7), (-0.45, -0.38, 0.7)], 0.1, q)
    tube(clay(SKY), [(0.16, -0.42, 0.7), (0.58, -0.42, 0.7)], 0.1, q)


BUILD = {'geotrack': geotrack, 'kipgoz': kipgoz, 'gymai': gymai, 'karaoke-sync': karaoke_sync, 'notifyx': notifyx, 'cursor-notion-mcp': cursor_notion_mcp}

for slug in a.slugs or [*BUILD, 'bio-astral']:
    clear()
    root = empty()
    if slug == 'bio-astral':
        stage(a.size, 4.2, look=(0, 0, 1.52), samples=20, shadow=False)
        before = set(bpy.data.objects)
        pilo = Pilo()
        pose = frame_pose('give', 0.1)
        pilo.pose(**pose)
        for ob in set(bpy.data.objects) - before:
            if ob.parent is None:
                ob.parent = root
    else:
        stage(a.size, 3.9, samples=20, shadow=False)
        BUILD[slug](root)
    for i in map(int, a.frames.split(',')) if a.frames else range(FRAMES):
        root.rotation_euler = (0, 0, math.radians(TURN * (2 * i / (FRAMES - 1) - 1)))
        render(f'{a.out}/{slug}_{i:02}.png')
