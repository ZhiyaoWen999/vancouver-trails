"""Bake a portable road corridor rather than streaming map tiles in play.

Run with a directory containing the inputs listed in docs/pacific-sources.md.
This script deliberately does not download anything. Processing uses GDAL
at UTM 10 N cell centres, and the northbound OSM direction of travel.
"""
import base64
import json
from pathlib import Path
import subprocess
import sys
import zlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from extract import proj

WEST,NORTH=448512,5578752
TILE=768
NX,NZ=102,176
UNIT=128
STRIDE=8
WIN=(32,28,78,164)
# File names for 1:20k BCGS tiles, in the order they contribute. Water,
# returns missing along survey seams and bridges are handled separately.
SHEETS={
    '170601':('g064','g065','g075','g085','g095','j005','j006','j016'),
    '170713':('g025','g034','g035'),
    '2018':('g064','g065','g075','g085','g095'),
    '2019':('g034','g044','g054','g064','g065'),
    '2020':('g064',),
}

def lidar_files(root):
    result=[]
    for date,codes in SHEETS.items():
        for id in codes:
            q=list(root.glob(f'bc_092{id}_xl*1m_utm10_{date}.tif'))
            if len(q)!=1:raise ValueError((id,date,q))
            result.append(q[0])
    return result

def assets(root,files):
    def warp(name,files,args,extra=()):
        path=root/('drive-'+name+'.tif')
        if not path.exists() or max(p.stat().st_mtime for p in files)>path.stat().st_mtime:
            subprocess.run(['gdalwarp','-q','-overwrite','-wm','284','-r','bilinear','-et','0',
                           '-t_srs','EPSG:32610',*args,*extra,'-co','COMPRESS=DEFLATE',
                           '-co','TILED=YES',*map(str,files),str(path)],check=True)
        return path
    def grid(size,win):
        i,j,u,v=win
        bounds=[WEST+TILE*i-size/2,NORTH-TILE*v-size/2,WEST+TILE*u+size/2,NORTH-TILE*j+size/2]
        return ['-te',*map(str,bounds),'-tr',str(size),str(size)]
    planet=[root/f'Copernicus_DSM_COG_10_N{lat}_00_W{lon}_00_DEM.tif' for lat in (49,50) for lon in (124,123)]
    full=(0,0,NX,NZ)
    region=warp('broad',planet,grid(UNIT,full))
    valley=warp('valley',planet,grid(32,full))
    fine=warp('ground',files,grid(STRIDE,WIN),['-ot','Float32','-dstnodata','-32767'])
    source=[root/(s+'.tif') for s in ('DA','EA','DVb','EVb')]
    width,height=NX*16,NZ*16
    colour=warp('satellite',source,['-te',*map(str,[WEST,NORTH-TILE*NZ,WEST+TILE*NX,NORTH]),
                                  '-ts',str(width),str(height)])
    with Image.open(colour) as im:
        im.convert('RGB').save('dist/roadtrip.webp',format='WEBP',quality=83,method=6)
    return [np.asarray(Image.open(p),dtype=np.float32) for p in (region,valley,fine)]

def route(root):
    src=json.loads((root/'to-whistler.json').read_text())
    points=np.array([proj(*p) for p in src['routes'][0]['geometry']['coordinates']])
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(points,axis=0),axis=1))]
    assert 120000<s[-1]<122000
    m=np.arange(0,s[-1],4.)
    return m,np.array([np.interp(m,s,col) for col in points.T]).T

def centre(root,files,s,points):
    # Select 1 m samples from the source, not the resampled landscape.
    cache=root/'drive-lidar.npz'
    if cache.exists() and cache.stat().st_mtime>max(p.stat().st_mtime for p in [*files,root/'to-whistler.json']):
        return np.load(cache)['heights']
    e,n=points.T
    heights=np.full(len(s),np.nan,dtype=np.float32)
    for p in files:
        with Image.open(p) as tile:
            x,y=tile.tag_v2[33922][3:5]
            edge=.5 if tile.tag_v2[34735][11]!=2 else 0
            ix=np.rint(e-x-edge).astype(int)
            iz=np.rint(y-n-edge).astype(int)
            ok=(ix>=0)&(iz>=0)&(ix<tile.width)&(iz<tile.height)
            if not ok.any():continue
            a,b=ix[ok],iz[ok]
            l,t=a.min(),b.min()
            field=np.asarray(tile.crop((l,t,a.max()+1,b.max()+1)))
            q=field[b-t,a-l]
            heights[ok]=np.where(np.isfinite(q)&(q>-8)&(q<2300),q,heights[ok])
    np.savez(cache,heights=heights)
    return heights


def samples(area,x,z,step=32):
    return nd.map_coordinates(area,[z/step,x/step],order=1,mode='nearest')

def plan(s,pts,h,valley):
    valid=np.isfinite(h)
    ok=s[valid]
    height=np.interp(s,ok,h[valid])
    # Use the surrounding Copernicus terrain where the surveyed strip ends.
    for region in nd.find_objects(nd.label(~valid)[0]):
        section=region[0]
        if section.stop-section.start<210:continue
        x,n=pts[section].T
        w=nd.gaussian_filter1d(samples(valley,x-WEST,NORTH-n),6.5)
        weight=np.minimum(np.arange(len(w)),np.arange(len(w))[::-1])/43
        height[section]+=np.clip(weight,0,1)*(w-height[section])
    # The deck crosses the water with its piers at the projected positions
    # of both tower clusters from heights.py. Use the same 472 m profile
    # as the original on-foot Narrows scene and taper the approach ramps.
    from scipy.interpolate import PchipInterpolator
    bridge=(s>3616)&(s<5712)
    abut=[3560,3632,3808,4000,4236,4472,4708,4872,5210,5476,5680,5760]
    deck=[48.5,50.8,53.24,55.89,59.53,61.5,59.53,53.49,39.91,25.11,17.6,16.4]
    w=np.clip(np.minimum(s-3616,5712-s)/73,0,1)
    height[bridge]+=w[bridge]*(PchipInterpolator(abut,deck)(s[bridge])-height[bridge])
    # Remove glitches in the surface along cut faces. Fill short bridges
    # across deep stream channels, leaving their DEM underneath intact.
    b=nd.median_filter(height,5)
    top=nd.grey_closing(b,size=32)
    bump=nd.binary_dilation(top-b>1.62,iterations=4)
    b[bump]=np.interp(s[bump],s[~bump],b[~bump])
    bottom=nd.grey_opening(b,size=23)
    bump=nd.binary_dilation(b-bottom>2.39,iterations=3)
    b[bump]=np.interp(s[bump],s[~bump],b[~bump])
    # A bounded slope keeps short bridges over deep ravines driveable.
    for _ in range(3):
        b=nd.gaussian_filter1d(b,2.4)
        for i in range(1,len(b)):b[i]=min(b[i-1]+.48,max(b[i-1]-.48,b[i]))
        for i in range(len(b)-2,0,-1):b[i]=min(b[i+1]+.48,max(b[i+1]-.48,b[i]))
    b=np.maximum(2.31,nd.gaussian_filter1d(b,2.1))
    q=nd.gaussian_filter1d(pts,1.59,axis=0,mode='nearest')
    # Align the road deck over the centres measured by the trail's scan.
    delta=np.asarray([490046.920-489804.215,5462723.533-5462318.714])
    middle=np.array([489804.215,5462318.714])+np.outer((s-4236)/472,delta)
    w=np.clip(np.minimum(s-4062,4878-s)/124,0,1)
    q+=(middle-q)*w[:,None]
    return np.column_stack([q[:,0]-WEST,b,NORTH-q[:,1]])

def encode(y,delta=True):
    y=np.int16(y)
    if delta:y=np.diff(y,axis=-1,prepend=np.zeros((*y.shape[:-1],1),dtype='<i2'))
    return base64.b64encode(zlib.compress(y.astype('<i2').tobytes(),9)).decode()

def pack(root,s,road,region,valley,fine):
    cache=root/'drive-profile.npz'
    np.savez(cache,s=s,x=road[:,0],y=road[:,1],z=road[:,2])
    # Nested, cell-centred grids. Distant mountains use 128 m cells.
    # Within 210 m of the track a tile carries 8 m LiDAR samples and
    # progressively blends to 32 m regional elevations at its edge.
    x,h,z=road.T
    start=[round(v*100) for v in road[0]]
    deltas=np.int32(np.rint(road.T*100))
    path=encode(np.diff(deltas),False)
    region=np.where(region<.1,-3,region)
    valley=np.where(valley<.1,-3,valley)
    horizon=encode(np.rint(region*2))
    index=cKDTree(road[:,::2],leafsize=12)
    n=TILE//STRIDE
    sparse=[]
    packed=[]
    dx,dz=np.meshgrid(np.arange(n)*STRIDE,np.arange(n)*STRIDE)
    level=nd.gaussian_filter(valley,1.03)
    for j in range(WIN[1],WIN[3]):
        for i in range(WIN[0],WIN[2]):
            if index.query(((i+.5)*TILE,(j+.5)*TILE))[0]>TILE*.708+384:continue
            X,Z=i*TILE+dx,j*TILE+dz
            dist,which=index.query(np.stack([X,Z],axis=2),distance_upper_bound=391.)
            if np.min(dist)>=382:continue
            mask=dist<384
            if not mask.any():continue
            here=fine[(j-WIN[1])*n+dz//STRIDE,(i-WIN[0])*n+dx//STRIDE]
            # Tidal returns in the Vancouver cutouts can be a metre above
            # the play sea plane. Keep the surveyed bridge underpasses open.
            pos=np.minimum(which,len(h)-1)
            y=h[pos]
            ground=np.where(((here<1.46)&(pos*4<58000))|(here<-3),-3,here)
            broad=samples(level,X,Z)
            land=np.where((here<-10)|(here>2800)|(~np.isfinite(here)),broad,ground)
            land=np.where((broad<-.1)&(pos*4<61400)&(here<1.8),-3,land)
            keep=(pos*4>=3942)&(pos*4<=5586)
            # Each terrain quad may overlap a tight curve, several metres
            # of climbing road, or both sides of a highway interchange.
            # Keep the full 8 m cell clear under the running surface.
            stop=np.zeros_like(dist)
            for p in (2756,11272,16732,31796,43432,60600,103556,112776,120796):
                stop=np.maximum(stop,np.clip((124-abs(pos*4-p))/51.,0,1))
            bank=np.clip((dist-15.39-6.8*stop)/10.38,0,1)
            blend=bank*bank*(3-2*bank)
            bottom=np.minimum(y-1.04,land)
            # At ground level the road sits on a graded shoulder rather than
            # riding on columns. Retain water and rivers where the cut dips.
            bottom=np.where(keep|(land<-.09)|(land<y-3.07),bottom,y-1.23)
            land=bottom+(land-bottom)*blend
            near=dist<20.5+6.55*stop
            if near.any():
                p=np.stack([X[near],Z[near]],axis=1)
                r,k=index.query(p,k=18,distance_upper_bound=27.1)
                bound=h[np.minimum(k,len(h)-1)]
                limit=20.5+6.55*stop[near,None]
                ramp=np.clip((r-limit+4.2)/4.2,0,1)
                top=np.min(bound-.94+9.3*ramp*ramp,axis=1)
                land[near]=np.minimum(land[near],top)
            far=np.clip((dist-230)/151,0,1)
            land+=(samples(region,X,Z,UNIT)-land)*far*far*(3-2*far)
            out=np.where(mask,np.round(land*4),-16400)
            packed.append(np.int16(out))
            sparse.append(j*NX+i)
    terrain=encode(np.array(packed))
    print('Scenery',len(sparse),'tiles, path',len(path),'far',len(horizon),'near',len(terrain),flush=True)
    print('Max grade',np.abs(np.diff(h)).max()*.25,'outside deck',flush=True)
    bundle=dict(west=WEST,north=NORTH,nx=NX,nz=NZ,span=TILE,unit=UNIT,stride=STRIDE,
                start=start,step=4,tiles=sparse,profile=path,far=horizon,local=terrain)
    Path('dist/roadtrip-grid.js').write_text('// OSM route © OpenStreetMap contributors, ODbL 1.0. Height samples from LidarBC and Copernicus GLO-30.\nconst roadSurvey='+json.dumps(bundle,separators=(',',':'))+';\n')

def bake(root):
    files=lidar_files(root)
    region,valley,fine=assets(root,files)
    s,points=route(root)
    raw=centre(root,files,s,points)
    print('1 m coverage',np.isfinite(raw).mean())
    road=plan(s,points,raw,valley)
    pack(root,s,road,region,valley,fine)

if __name__=='__main__':bake(Path(sys.argv[1]))

