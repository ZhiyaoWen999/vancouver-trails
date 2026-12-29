"""Bake only the head UV island, its adult morphs and movement targets.

Run from this directory with local MPFB 2.0.6-rc2, MakeHuman system assets
and Natural Male Skins 02 zip files. All mesh and skin inputs are CC0.
The output lives in dist and is linked inline in the offline build.
"""
import argparse
import base64
import gzip
import io
import json
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile
import zlib

import numpy as np
from PIL import Image


def packed(array):
    data = np.rint(array)
    assert np.abs(data).max() < 32768
    return base64.b64encode(zlib.compress(data.astype('<i2').tobytes(), 9)).decode()


def read_obj(archive):
    groups = defaultdict(list)
    points, uv = [], []
    for line in archive.read('mpfb/data/3dobjs/base.obj').decode().splitlines():
        if line.startswith('g '):
            group = line.split()[1]
        if line.startswith('f '):
            groups[group].append([[int(i)-1 for i in j.split('/')[:2]] for j in line.split()[1:]])
        if line.startswith('v '):
            points.append([float(i) for i in line.split()[1:4]])
        if line.startswith('vt '):
            uv.append([float(i) for i in line.split()[1:3]])
    # Only the contiguous UV island containing the nose. No body texture.
    quads = np.array(groups['body'])
    uv = np.array(uv)
    # Include all quads connected in UV space to the first face, then stop
    # at the jaw / neck seam. Rectangular bounds alone catch other islands.
    by_uv = defaultdict(list)
    for i, q in enumerate(quads):
        for t in q[:, 1]:
            by_uv[t].append(i)
    todo, found = [0], set()
    while todo:
        i = todo.pop()
        if i in found:
            continue
        found.add(i)
        for t in quads[i, :, 1]:
            todo.extend(by_uv[t])
    head = quads[sorted(found)]
    print('Head quads', len(head))
    assert len(head) == 3116
    return np.array(points), uv, groups, head


def subdivide(faces, data):
    """One Catmull-Clark step on the quad surface including both blend shapes."""
    n = len(data)
    mids = data[faces].mean(1)
    edges = np.stack((faces, np.roll(faces, -1, axis=1)), axis=2).reshape(-1, 2)
    adjacent = defaultdict(list)
    for i, pair in enumerate(edges):
        adjacent[tuple(sorted(pair))].append(i // 4)
    fixed = np.zeros(n, bool)
    points = np.zeros_like(data)
    weights = np.zeros(n)
    edge_ids, edge_points = {}, []
    for (a, b), links in adjacent.items():
        edge_ids[(a, b)] = n + len(edge_points)
        if len(links) == 2:
            f = mids[links].mean(0)
            edge_points.append((data[a] + data[b] + 2*f) / 4)
            for i in (a, b):
                points[i] += f + data[a] + data[b]
                weights[i] += 1
        else:
            fixed[a] = fixed[b] = True
            edge_points.append((data[a] + data[b]) / 2)
    weights = np.maximum(1, weights[:, None])
    new = (points / weights + data * (weights - 3)) / weights
    new[fixed] = data[fixed]
    out = []
    for j, f in enumerate(faces):
        mid = n + len(edge_points) + j
        ids = [edge_ids[tuple(sorted((a, b)))] for a, b in zip(f, np.roll(f, -1))]
        for i in range(4):
            out.append([f[i], ids[i], mid, ids[i-1]])
    return np.asarray(out), np.concatenate([new, edge_points, mids])


def bake(args):
    mp, system, skins = [ZipFile(v) for v in (args.mpfb, args.system, args.skins)]
    base, uv, groups, quads = read_obj(mp)
    # UV seams may give a vertex two indices. Keep the geometry smooth across them.
    uv_id, back = np.unique(quads[:, :, 1], return_inverse=True)
    position_ids = dict((k, v) for v, k in quads.reshape(-1, 2))
    geom_id = np.array([position_ids[i] for i in uv_id])
    faces = back.reshape(-1, 4)
    # A bit of edge bleed keeps lower mip levels on the face.
    offset = np.array([1306, 304])
    extent = np.array([740, 1382])
    tex = (uv[uv_id] * 2048 - offset) / extent
    assert tex.min() >= 0 and tex.max() <= 1
    atlas_box = (1306, 362, 2046, 1744)
    ff, subdiv_uv = subdivide(faces, tex)
    common = {'uv': packed(subdiv_uv * 30000), 'faces': packed(ff[:, [0, 1, 2, 2, 3, 0]])}

    def target(name):
        s = gzip.decompress(mp.read('mpfb/data/targets/'+name+'.target.gz'))
        a = np.loadtxt(io.BytesIO(s))
        d = np.zeros_like(base)
        d[a[:, 0].astype(int)] = a[:, 1:4]
        return d

    roles = [
        ('caucasian', 'male', .50, skins, 'Beard_lsdif_lighter.png'),
        ('asian', 'female', .18, system, 'young_asian_female/'),
        ('asian', 'male', .71, system, 'old_asian_male/'),
        ('african', 'male', .39, system, 'middleage_african_male/')
    ]
    heads = []
    for morph, sex, age, archive, filename in roles:
        prefix = 'macrodetails/' + morph + '-' + sex + '-'
        p = base + (1-age)*target(prefix+'young') + age*target(prefix+'old')
        expr = 'expression/units/' + morph + '/'
        blink = target(expr+'eye-left-closure') + target(expr+'eye-right-closure')
        smile = target(expr+'mouth-corner-puller') + .23*target(expr+'mouth-open')
        p += .14*smile
        eye = p[np.array(groups['joint-l-eye'])[:, :, 0]].mean((0, 1))
        joint = p[np.array(groups['joint-head'])[:, :, 0]].mean((0, 1))
        p -= [0, eye[1], joint[2]]
        values = np.concatenate([p, blink, smile], 1)[geom_id]
        _, sub = subdivide(faces, values)
        # Encode only the selected head region for offline use.
        source = next(k for k in archive.namelist() if filename in k and k.endswith('.png'))
        tex = Image.open(io.BytesIO(archive.read(source)))
        assert tex.size == (2048, 2048)
        output = io.BytesIO()
        tex.crop(atlas_box).convert('RGB').save(output, 'WEBP', quality=92, method=6)
        heads.append({
            'position': packed(sub[:, :3]*15000),
            'blink': packed(sub[:, 3:6]*30000),
            'smile': packed(sub[:, 6:]*30000),
            'eyes': [round(float(eye[0])/10, 6), round(float(eye[2]-joint[2])/10, 6)],
            'albedo': 'data:image/webp;base64,' + base64.b64encode(output.getvalue()).decode()
        })
        print(source, sub.shape, sub[:, :3].min(0).round(2), sub[:, :3].max(0).round(2), heads[-1]['eyes'])
    common['heads'] = heads
    Path('dist/harbour-heads.js').write_text(
        '// CC0 head regions from MakeHuman. See bake_waterfront_heads.py and README.md.\n'
        'const harbourHeads=' + json.dumps(common, separators=(',', ':')) + ';\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    for option in ('mpfb', 'system', 'skins'):
        parser.add_argument(option, type=Path)
    bake(parser.parse_args())
