"""Build north-up, shaded relief from twelve Copernicus GLO-30 elevation arrays.
All coordinates refer to cell centres. The 50th parallel changes longitude spacing.
This performs DEM math only. render-atlas.cjs encodes the resulting color planes.
"""
import os, math
from pathlib import Path
import numpy as np
from PIL import Image
cache={}
root=Path(os.getenv('LIDAR_ROOT',Path.home()/'Downloads'))
for lat in [48,49,50]:
 for west in [125,124,123,122]:
  name=f'Copernicus_DSM_COG_10_N{lat}_00_W{west}_00_DEM.tif'
  with Image.open(root/name) as tif:
   assert tif.tag_v2[33922][3:5]==(-west,lat+1) and tif.tag_v2[34735][11]==2
   cache[lat,west]=np.asarray(tif)
def sample(X,Y):
 H=np.zeros((len(Y),len(X)),np.float32)
 for (lat,west),tile in cache.items():
  w=tile.shape[1]
  j=(X>=-west)&(X<1-west)
  k=(Y>lat)&(Y<=lat+1)
  x=np.clip(np.round((X[j]+west)*w).astype(int),0,w-1)
  y=np.clip(np.round((lat+1-Y[k])*3600).astype(int),0,3599)
  H[np.ix_(k,j)]=tile[np.ix_(y,x)]
 return H
def blur(a,k):
 for i in range(2):
  b=np.pad(a,((0,0),(k+1,k)),mode='edge').cumsum(1,dtype=np.float32)
  a=((b[:,2*k+1:]-b[:,:-2*k-1])/(2*k+1)).T
 return a
def atlas(name,w,h,x0,y0,x1,y1):
 dx=(x1-x0)/w;dy=(y1-y0)/h
 pix=dy*111.2*1000
 raw=sample(x0+(np.arange(w)+.5)*dx,y1-(np.arange(h)+.5)*dy)
 H=raw.copy()
 if name in ('region','coast'):
  H=(H+sample(x0+(np.arange(w)+.16)*dx,y1-(np.arange(h)+.72)*dy)+sample(x0+(np.arange(w)+.84)*dx,y1-(np.arange(h)+.28)*dy))/3
 # Sea mask from flat zeros. Inland lakes on flat, level cells.
 sea=(raw==0)
 gy,gx=np.gradient(H)
 flat=np.maximum(abs(gx),abs(gy))<.015
 lake=(blur(flat*1.,1)>.51)&(H>2)&(H<1800)&(blur(H,2)>1.8)
 water=sea|lake
 sl=blur(H,1)*.68+H*.32
 y,x=np.gradient(sl,pix)
 y*=2.4;x*=2.4
 shade=(.59*x+.46*y+.665)/np.sqrt(1+x*x+y*y)
 big=blur(H,7)
 fac=np.clip(1.+.58*(shade-.63)+.10*np.tanh((sl-big)/65),.47,1.19)
 # Smooth light greens at sea level, cool alpine valleys and warm granite ridges.
 keys=[-10,3,23,55,119,210,400,740,1050,1350,1600,1810,2080,2450,3000]
 rgb=[[228,222,189],[232,226,199],[224,225,196],[206,221,186],[183,210,172],[150,197,164],[126,182,149],[111,167,137],[133,172,133],[168,185,142],[194,191,156],[202,191,171],[232,223,206],[255,253,244],[253,253,250]]
 edge=blur(water.astype('f'),5)
 outer=blur(water.astype('f'),28)
 coast=1-edge*.61-outer*.39
 color=np.zeros((h,w,3),np.uint8)
 for k in range(3):
  a=np.interp(H,keys,np.array(rgb)[:,k])*fac
  blue=[49,133,150][k]+coast*[114,86,63][k]+lake*[12,31,27][k]
  color[:,:,k]=np.where(water,blue,a).clip(0,255)
 color.tofile(name+'.rgb')
 print(name,w,h,pix,water.mean(),flush=True)
atlas('region',1800,2780,-124,49,-122,51)
atlas('metro',2060,1560,-123.52,49.135,-122.68,49.55)

atlas('island',1520,970,-124,48.24,-122,49.16)
atlas('coast',1544,1656,-125,48.24,-121,51)
