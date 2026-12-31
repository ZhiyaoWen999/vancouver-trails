from pathlib import Path
import numpy as np, json, math, os,sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=240000000
poi=[('lynn',-123.0179583,49.3437417),('cove',-122.93659,49.3337),('grouse',-123.08334,49.37928),('cypress',-123.17921,49.35359),('light',-123.26453,49.33038),('bay',-123.14373,49.28431),('market',-123.135239,49.272621),('joffre',-122.49659,50.36639),('lake',-123.05361,49.94111),('panorama',-123.01458,49.95319),('porteau',-123.23537,49.55806),('brandywine',-123.1175,50.03503),('chief',-123.14608,49.6822),('wedge',-122.81979,50.16372),('wreck',-123.04448,50.08107),('steveston',-123.185,49.124),('whiterock',-122.80571474,49.01760922),('golden',-122.446316672171,49.328746936811),('downtown',-123.11984799149518,49.281365278780946) ,('coal',-123.1169523231,49.2894998847),('canada',-123.1113123684,49.288740866),('science',-123.1037442312,49.273366153),('kits',-123.1555991649,49.2733619302),('queen',-123.1138998587,49.2419183097),('victoria',-123.3704949289,48.4212326058),('highway',-123.2406958684,49.4653502753),('whistler',-122.95400577091912,50.11357385146332)]
def proj(lon,lat):
 from math import sin,cos,tan,sqrt,radians
 f=radians(lat);e=.00669438;a=6378137; x=radians(lon+123)*cos(f);n=a/sqrt(1-e*sin(f)**2);t=tan(f)**2;c=e/(1-e)*cos(f)**2;m=a*((1-e/4-3*e*e/64-5*e**3/256)*f-(3*e/8+3*e**2/32+45*e**3/1024)*sin(2*f)+(15*e**2/256+45*e**3/1024)*sin(4*f)-(35*e**3/3072)*sin(6*f))
 return (500000+.9996*n*(x+(1-t+c)*x**3/6),.9996*(m+n*tan(f)*(x**2/2+(5-t+9*c+4*c*c)*x**4/24)))
root=Path(os.environ.get("LIDAR_ROOT",Path.home()/"Downloads"))
def steveston_grid(south,north):
 # The 850 m square spans two tiles with different western origins.
 grid=np.full((850,850),np.nan,dtype=np.float32)
 for tile in (north,south):
  with Image.open(tile) as im:
   east,northing=im.tag_v2[33922][3:5]
   x,y=round(east-486077),round(5441682-northing)
   a,b=max(0,x),max(0,y)
   c,d=min(850,x+im.width),min(850,y+im.height)
   part=np.asarray(im.crop((a-x,b-y,c-x,d-y)),dtype=np.float32)
   grid[b:d,a:c]=part
 grid[grid<-100]=np.nan
 return grid

def getraw():
 south=root/'bc_092g015_1_1_3_xli1m_utm10_20240217_20240217.tif'
 north=root/south.name.replace('1_1_3','1_3_1')
 if south.exists() and north.exists():
  np.savez_compressed('data/steveston_dem_'+south.stem,z=steveston_grid(south,north),e=486502.5,n=5441256.5)
 for p in sorted(root.glob("bc_092*.tif")):
  if p.name[3:10] not in ['092g006','092g025','092g034','092g035','092g036','092j038','092g095']:continue
  with Image.open(p) as src:
   w,h=src.size
   ex,ny=src.tag_v2[33922][3:5];rz=src.tag_v2[33550][0];nod=src.tag_v2.get(42113,'-32767')
   pts=[]
   for name,lon,lat in poi:
    if Path('data/'+name+'_lidar.npz').exists():continue # bake_pacific.py
    e,n=proj(lon,lat);u=round(e-ex);v=round(ny-n)
    if not(-2<u<w+2 and -2<v<h+2):continue
    pts.append((name,u,v))
   if not pts:continue
   print(p.name,w,h,'crs',src.tag_v2.get(34737,'')[:85],nod,'points',pts,flush=True)
   for name,u,v in pts:
    crop=src.crop((max(0,u-425),max(0,v-425),min(w,u+425),min(h,v+425)))
    H=np.asarray(crop,dtype=np.float32).copy()
    H[(H<-100)|(H>4000)|(H==float(nod))]=np.nan
    grid=np.full((850,850),np.nan,dtype=np.float32);X=max(0,425-u);Y=max(0,425-v);grid[Y:Y+len(H),X:X+H.shape[1]]=H
    point=src.tag_v2[34735][11]==2 # RasterPixelIsPoint
    fn='data/'+name+('_dsm' if 'dsm' in p.name else '_dem')+('_'+p.stem)
    np.savez_compressed(fn,z=grid,e=ex+u+(.0 if point else .5),n=ny-v-(.0 if point else .5))
    print(name,round(ex+u+.5,2),round(ny-v-.5,2),np.isfinite(grid).mean().round(3),np.isfinite(grid[335:515,335:515]).mean().round(3),grid[425,425],np.nanpercentile(grid,[5,50,95]),flush=True)
if __name__=='__main__':getraw()
