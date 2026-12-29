"""Build the outer shoreline and canopy for Quarry Rock.

Six one-metre LidarBC ground/surface pairs provide the near shoreline.
The inner 398 m remains part of the original survey. A Copernicus GLO-30
ring continues the view to the horizon. Requires GDAL, NumPy and Pillow.
Use an optional local cache (same directory as bake_lakes.py).
"""
from pathlib import Path
from urllib.request import urlopen
import base64
import json
import subprocess
import sys
import tempfile
import zlib

import numpy as np
from PIL import Image


def pack(x):
    return base64.b64encode(zlib.compress(x.astype('<i2').tobytes(), 9)).decode()


def bake(cache):
    cache.mkdir(parents=True, exist_ok=True)
    sources = Path('sources.txt').read_text().splitlines()

    def fetch(match):
        paths = []
        for url in sources:
            if not url.startswith('https://') or match not in url:
                continue
            dst = cache / url.split('/')[-1]
            if not dst.is_file():
                with urlopen(url, timeout=120) as response:
                    dst.write_bytes(response.read())
            paths.append(str(dst))
        return paths

    scene = json.loads(Path('dist/places.js').read_text().split('=', 1)[1].split(';', 1)[0])[2]
    assert scene['id'] == 'cove'
    e, n = scene['E'], scene['N']

    def sample(paths, name, step, x0, x1, z0, z1):
        bounds = (e+x0-step/2, n-z1-step/2, e+x1+step/2, n-z0+step/2)
        out = cache / (name + '.tif')
        subprocess.run(['gdalwarp', '-overwrite', '-q', '-r', 'bilinear' if step>1 else 'near',
                        '-t_srs', 'EPSG:26910', '-te', *map(str,bounds), '-tr', str(step), str(step),
                        '-dstnodata', '-32767', *paths, str(out)], check=True)
        return np.array(Image.open(out), dtype=np.float32)

    # The 90 m ring and the corners of the 10 m grid line up exactly.
    horizon = sample(fetch('copernicus-dem-30m.s3'), 'outer', 90, -10620, 10620, -10620, 10620)
    assert horizon.shape == (237, 237) and horizon.min() > -500
    horizon[115:143,91:146] = 0
    grid = (-2524, 2525, -364, 2255)
    paths = fetch('/dem/bc_092g036_')
    tops = fetch('/dsm/bc_092g036_')
    assert len(paths)==len(tops)==6
    terrain = sample(paths, 'banks', 1, *grid)
    surface = sample(tops, 'canopy', 1, *grid)
    assert terrain.shape == (2620, 5050)
    def cells(a):
        return a.reshape(262, 10, 505, 10).transpose(0, 2, 1, 3).reshape(262, 505, 100)

    valid = terrain > -10
    canopy = np.where(valid & (surface>=terrain), surface-terrain, 0)
    canopy = np.clip(canopy, 0, 62)
    samples = cells(canopy)
    # Canopy peaks are kept separately. A flat, raised, contiguous return
    # near the water is a candidate roof. Individual houses are illustrative.
    peak = np.partition(samples, 88, axis=-1)[:, :, 88]
    mean = np.mean(samples, axis=-1)
    roof = (peak>3) & (peak<14) & (mean>peak*.59) & (samples.std(axis=-1)<3.12)
    ground = cells(np.where(valid,terrain,-3.6))
    height = np.median(ground, axis=-1)
    crown = np.where(roof, -1, 1)*np.rint(peak)
    # Skip the inner 398 m. Its intact high-resolution copy ships in places.js.
    height[17:56, 233:272] = 0
    crown[17:56, 233:272] = 0
    info = {'relief': pack(np.rint(horizon*8)), 'shore': pack(np.rint(height*8)),
            'canopy': pack(crown)}
    Path('dist/indian-arm.js').write_text('// Derived by bake_inlet.py. LidarBC 2025 and Copernicus GLO-30.\n'
        + 'const indianArm=' + json.dumps(info, separators=(',', ':')) + ';\n')
    print('bytes', sum(map(len, info.values())), 'candidate roofs', roof.sum())


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp:
        bake(Path(sys.argv[1]) if len(sys.argv)>1 else Path(tmp))
