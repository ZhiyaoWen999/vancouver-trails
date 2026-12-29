"""Prepare the surface-colour and snow reference for the mountain trips.

Contains modified Copernicus Sentinel data (2024). Source: Sentinel-2A/B L2A,
16 July, 4 and 6 September 2024, via Earth Search and the AWS Sentinel COG public dataset.
Uses GDAL, Pillow and the existing survey coordinates in dist/places.js.
The game needs no network, STAC service or API key at runtime.
"""
import json
import os
import math
from pathlib import Path
import subprocess
import sys
import tempfile

from PIL import Image

# Site, metres across, offset south in metres, size, adjacent source granules.
REGIONS = [
    ('panorama', 20480, 4230, 2048, ['DA']),
    ('joffre', 12480, 1510, 1248, ['EA']),
    ('wedge', 9600, 1360, 960, ['EA']),
    ('golden', 20640, -3510, 2000, ['EV']),
    ('cove', 17840, 1350, 1592, ['DV','EV']),
    ('chief', 15520, -400, 1472, ['DV','DA']),
    ('porteau', 14336, -800, 1280, ['DV','DA']),
]


def granule(tile, date):
    month=int(date[4:6])
    satellite = 'S2A' if date=='20240906' else 'S2B'
    return ('https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/'
            f'10/U/{tile}/2024/{month}/{satellite}_10U{tile}_{date}_0_L2A/TCI.tif')


def bake(cache):
    cache.mkdir(exist_ok=True, parents=True)
    routes = json.loads(Path('dist/places.js').read_text().split('=',1)[1].split(';',1)[0])
    env = dict(os.environ, GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',
               GDAL_HTTP_MAX_RETRY='3', GDAL_HTTP_RETRY_DELAY='2')
    for name,extent,z0,size,tiles in REGIONS:
        d=next(item for item in routes if item['id']==name)
        xc,yc = d['lon'],d['lat']-z0/111230
        # North of 50° the DEM can use 1.5 arcseconds per column.
        metres_east = 111320 * math.cos(math.radians(d['lat']))
        dx,dy = extent/(2*metres_east),extent/(2*111230)
        date='20240906' if name in ('joffre','cove','golden') else '20240904' if name in ('wedge','panorama') else '20240716'
        out=cache / (name+'-'+date+'.tif')
        if not out.is_file():
            # Align the source to the same local grid as the packed DEM.
            # Only fetch the intersecting COG blocks, all in zone 10N.
            part=cache/(name+'.part.tif')
            subprocess.run(['gdalwarp','-overwrite','-q','-r','cubic','-et','0',
                            '-t_srs','EPSG:4326','-te',str(xc-dx),str(yc-dy),str(xc+dx),str(yc+dy),
                            '-ts',str(size),str(size),'-co','COMPRESS=DEFLATE',
                            *['/vsicurl/'+granule(tile,date) for tile in tiles], str(part)],env=env,check=True)
            part.replace(out)
        rgb=Image.open(out).convert('RGB')
        assert rgb.size==(size,size)
        for c in [(2,2),(2,size-3),(size-3,2),(size-3,size-3),(size//2,size//2)]:
            assert max(rgb.getpixel(c))>0,(name,c)
        dst=Path('dist')/('terrain-'+name+'.webp')
        rgb.save(dst,format='WEBP',quality=87,method=6)
        print(dst, dst.stat().st_size,flush=True)


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:
        bake(Path(sys.argv[1] if len(sys.argv)>1 else tmp))
