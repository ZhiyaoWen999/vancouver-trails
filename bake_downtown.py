"""Turn the Granville corridor into a compact, offline neighbourhood.

python bake_downtown.py path/to/core.osm
https://api.openstreetmap.org/api/0.6/map?bbox=-123.1281,49.2766,-123.1111,49.2867
Map data © OpenStreetMap contributors, ODbL 1.0.
https://www.openstreetmap.org/copyright
Elevations from LidarBC 092g025_3_4_2, 26 Aug 2025. Uses NumPy, Pillow
and Shapely 2. The generated outlines are checked in for offline builds.
"""
import json
import math
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

import numpy as np
from shapely import Polygon, contains_xy
from extract import proj

ANGLE = .782
C, S = math.cos(ANGLE), math.sin(ANGLE)
# X towards Seymour, Z along Granville towards Smithe.
TO_LOCAL = np.array([[C, -S], [-S, -C]])
SOURCE = 'bc_092g025_3_4_2_xli1m_utm10_20250826_20250826'


def extract_blocks(src):
    dem = np.load(f'data/downtown_dem_{SOURCE}.npz')
    dsm = np.load(f'data/downtown_dsm_{SOURCE}_dsm.npz')
    center = np.array([dem['e'], dem['n']])
    ground, top = dem['z'], dsm['z']
    assert np.array_equal(center, [dsm['e'], dsm['n']])
    tree = ET.parse(src)
    nodes = {node.get('id'): (np.array(proj(float(node.get('lon')), float(node.get('lat')))) - center) @ TO_LOCAL
             for node in tree.iter('node')}
    blocks = []
    for way in tree.iter('way'):
        tags = {t.get('k'): t.get('v') for t in way.iter('tag')}
        if not (tags.get('building') or tags.get('building:part')):
            continue
        points = [nodes[nd.get('ref')] for nd in way.iter('nd')]
        if len(points) < 4 or not np.array_equal(points[0], points[-1]):
            continue
        footprint = Polygon(points).buffer(0)
        if footprint.geom_type != 'Polygon' or footprint.area < 32:
            continue
        x, z, X, Z = footprint.bounds
        if min(X-x, Z-z) < 3 or max(abs(x+X), abs(z+Z)) > 1250:
            continue
        near = x < 200 and X > -315 and z < 325 and Z > -341
        local = footprint.simplify(.44 if near else 1.42)
        p = np.array(local.exterior.coords)[:-1]
        # Sample roof plateaus inside each ring, not the centre of the box
        # (often an alley or courtyard). Bare earth under towers is NoData.
        ring = (p @ TO_LOCAL) * [1, -1] + 425
        lo, hi = np.floor(ring.min(0)).astype(int), np.ceil(ring.max(0)).astype(int)
        def ranges(m):
            return tuple(slice(a, b) for a, b in zip(np.clip(lo-m, 0, 850)[::-1], np.clip(hi+m+1, 0, 850)[::-1]))
        sy, sx = ranges(0)
        sky = top[sy, sx]
        roof = np.array([])
        if sky.size:
            mask = contains_xy(Polygon(ring), np.arange(sx.start, sx.stop), np.arange(sy.start, sy.stop)[:, None])
            roof = sky[mask & np.isfinite(sky)]
        land = ground[ranges(9)]
        land = land[np.isfinite(land)]
        grade = np.median(land) if land.size else max(8., 30 - .018*abs(z) - .015*abs(x))
        height = re.match(r'^[\d.]+', tags.get('height', ''))
        levels = re.match(r'^\d+', tags.get('building:levels', ''))
        est = float(height.group()) if height else (int(levels.group())*3.25+1.6 if levels else 12.)
        if len(roof) >= 30 and np.percentile(roof, 68)-grade > 2.7:
            h = np.percentile(roof, 68) - grade
            # Separate podiums from tall, smaller towers where OSM carries
            # an enclosing building and one or more building:part outlines.
            if height and est < h*.57 and np.percentile(roof, 15)-grade < est+5:
                h = est
        else:
            h = est
        if 'building' not in tags and h < 15:
            continue
        blocks.append([int(way.get('id')), round(float(grade), 1), round(float(h), 1),
                       0 if 'building' in tags else 1, np.round(p.ravel(), 1).tolist()])
    return sorted(blocks)


if __name__ == '__main__':
    data = extract_blocks(sys.argv[1])
    Path('dist/downtown-map.js').write_text(
        '// Map data © OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright\n'
        '// [OSM way, ground elevation, estimated rise (m), building part, local footprint (m)]\n'
        'const downtownBlocks=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(len(data), 'downtown footprints')
