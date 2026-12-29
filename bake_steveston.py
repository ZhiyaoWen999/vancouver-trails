"""Project the Steveston map into the local NAD83 UTM zone 10N grid.

Usage: python bake_steveston.py path/to/steveston.osm
Input: https://api.openstreetmap.org/api/0.6/map?bbox=-123.1902,49.1213,-123.1807,49.1273
Map data © OpenStreetMap contributors, ODbL 1.0.
https://www.openstreetmap.org/copyright
The generated data file is included for offline builds. The simulated
walk, heights, modelled shop fronts and interiors are authored separately.
"""
from pathlib import Path
import json
import sys
import xml.etree.ElementTree as ET
from extract import proj

SHOPS = {
    "nikaido": 847301107, "splash": 847301042, "juvelisto": 11504387169,
    "timothy": 12038225436, "pajo": 695005828, "village": 2622957442,
    "sinfully": 3125156221, "fish": 12038225437, "donuts": 12291804430,
    "sally": 12291804464, "dave": 2312527993, "thrift": 1231409112,
    "lulu": 12038225438, "beau": 12038225439, "marine": 12038225440,
    "deli": 12038225441, "whale": 4139735316, "pizza": 12291804432,
}


def write_map(file):
    tree = ET.parse(file)
    points = {}
    for node in tree.iter('node'):
        x, n = proj(float(node.get('lon')), float(node.get('lat')))
        points[int(node.get('id'))] = [round(x - 486502.5, 2), round(5441256.5 - n, 2)]
    shops = {k: [*points[v], v] for k, v in SHOPS.items()}
    blocks, streets, piers = [], [], []
    for way in tree.iter('way'):
        tags = {t.get('k'): t.get('v') for t in way.iter('tag')}
        geom = [points[int(n.get('ref'))] for n in way.iter('nd')]
        x, z = zip(*geom)
        key = int(way.get('id'))
        if tags.get('building') and len(x) > 3:
            if max(x) < -160 or min(x) > 302 or max(z) < -265 or min(z) > 80:
                continue
            blocks.append([key, geom[:-1] if geom[-1] == geom[0] else geom])
        if tags.get('highway') in ('tertiary', 'residential', 'secondary', 'unclassified', 'primary'):
            if tags.get('name') in ('Moncton Street', 'Bayview Street', 'First Avenue', 'Second Avenue',
                                    'Third Avenue', 'Number 1 Road', 'Chatham Street'):
                streets.append([tags['name'], geom])
        if tags.get('man_made') == 'pier':
            piers.append([key, geom])
    dumps = lambda value: json.dumps(value, ensure_ascii=False, separators=(',', ':'))
    output = ('// © OpenStreetMap contributors. ODbL 1.0. https://www.openstreetmap.org/copyright\n'
              '// Created by bake_steveston.py. East, south in metres. Origin 486502.5 E 5441256.5 N.\n'
              'const stevestonMap={\n shops:' + dumps(shops))
    for k, rows in [('blocks', blocks), ('streets', streets), ('piers', piers)]:
        output += ',\n ' + k + ':[\n' + ',\n'.join('  ' + dumps(a) for a in rows) + '\n ]'
    Path('dist/steveston-map.js').write_text(output + '\n};\n', encoding='utf8')
    print(len(shops), 'shops,', len(blocks), 'building outlines,', len(streets), 'street segments,', len(piers), 'piers')


if __name__ == '__main__':
    write_map(sys.argv[1])
