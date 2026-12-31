from extract import *
import base64
from bake_pacific import sites as pacific
def fetch(name):
 if name in pacific:
  with np.load('data/'+name+'_lidar.npz') as tile:
   def field(k):
    z=np.full((850,850),np.nan,dtype=np.float32)
    crop=tile[k]; m=len(crop)//2
    z[425-m:426+m,425-m:426+m]=crop
    return dict(z=z,e=tile['e'],n=tile['n'])
   return field('z'),field('top') if 'top' in tile else None,False
 if name in ('panorama','porteau','brandywine','chief','wedge','wreck'):
  # Preserve the six 4-tile mosaics from the original release. The
  # published grids were cropped and quantized before being packed.
  with np.load('data/mosaic_grids.npz') as mosaics:
   offset,scale,sx,sy,ux,uy,lon,lat=mosaics[name+'_meta']
   raw=mosaics[name]
   z=np.where(raw==-32768,np.nan,offset+raw/scale)
   assert (name,lon,lat) in poi
   return dict(z=z,sx=sx,sy=sy,ux=ux,uy=uy,offset=int(offset),
               fname='Copernicus_4tile_mosaic'),None,True
 if name in ('grouse','lake','joffre'):
  r=np.load('data/'+name+'_globe.npz')
  return r,None,True
 p=next(Path("data").glob(name+"_dem*"+("170713" if name in ('cypress','golden') else "20231124" if name=="whiterock" else "20240217" if name=="steveston" else "20250826")+".npz"))
 q=list(Path('data').glob(name+'_dsm*.npz'))
 return np.load(p),np.load(q[0]) if q else None,False
def samp(H,x,y):
 u=np.floor(x).astype(np.int32);v=np.floor(y).astype(np.int32);a=x-u;b=y-v
 k=np.zeros_like(a,dtype=float);sw=np.zeros_like(a,dtype=float)
 for i,w1 in [(0,1-a),(1,a)]:
  for j,w2 in [(0,1-b),(1,b)]:
   ok=(v+j>=0)&(v+j<H.shape[0])&(u+i>=0)&(u+i<H.shape[1]);p=H[np.clip(v+j,0,H.shape[0]-1),np.clip(u+i,0,H.shape[1]-1)]
   wt=np.where(np.isfinite(p)&ok,w1*w2,0);k+=np.nan_to_num(p)*wt;sw+=wt
 return np.where(sw>.02,k/np.maximum(.00001,sw),np.nan)
def raster(name,X,N):
 r,q,coarse=fetch(name)
 if coarse:
  z=samp(r['z'],r['ux']+X/r['sx'],r['uy']-N/r['sy']);h=np.zeros_like(z)
 else:
  z=samp(r['z'],425+X,425-N)
  h=samp(q['z'],425+X,425-N) if q is not None else np.zeros_like(z)
 return z,h

def encode(arr):
 import zlib
 return base64.b64encode(zlib.compress(arr.tobytes(),7)).decode()
def bake(output='dist/places.js'):
 routes=json.loads(Path('places.json').read_text(encoding='utf8'))
 all=[]
 for i,route in enumerate(routes):
  name,zh,en,part,area,action,points,sea,pitch,season=route
  pts=np.asarray(points)
  length=160 if not i else float(np.linalg.norm(np.diff(pts,axis=0),axis=1).sum().round(3))
  if float(length).is_integer():length=int(length)
  d={'id':name,'zh':zh,'en':en,'part':part,'area':area,'action':action,'points':points,'water':sea,'pitch':pitch,'season':season,'len':length}
  if not i:
   d.update(lon=-123.1388,lat=49.3117,src="LidarBC 2025",res="1 m",date='2025-08-26')
   all.append(d);continue
  _,lon,lat=poi[i-1]
  r,q,coarse=fetch(name)
  if coarse:
   m=0 if 'offset' in r else 80
   z=r['z'][m:len(r['z'])-m,m:len(r['z'])-m].copy()
   z=z.astype(np.float32)
   sx,sy=r['sx'].item(),r['sy'].item();ux,uy=r['ux'].item()-m,r['uy'].item()-m
   fil=str(r['fname']);info={'src':'Copernicus','res':'约 30 m','date':'GLO-30','file':fil}
  else:
   # Include Moncton Street, First Avenue and No. 1 Road in the
   # Steveston crop. Its central 401 samples and cell spacing are unchanged.
   half=pacific[name][3] if name in pacific else 380 if name=='downtown' else 312 if name=='steveston' else 200
   z=r['z'][425-half:426+half,425-half:426+half].copy()
   sx=sy=1;ux=uy=half
   fil=pacific[name][2]+'.tif' if name in pacific else next(Path("data").glob(name+"_dem*"+("170713" if name in ('cypress','golden') else "20231124" if name=="whiterock" else "20240217" if name=="steveston" else "20250826")+".npz")).stem.split('_dem_')[1]+'.tif'
   info={'src':'LidarBC '+('2016' if name in ('cypress','golden') else '2025'),'res':'1 m','date':'2016' if name in ('cypress','golden') else '2025-08-26','file':fil,'E':float(r['e']),'N':float(r['n'])}
  if name in pacific:info.update(src='LidarBC '+pacific[name][4][:4],date=pacific[name][4])
  if name=="whiterock": info.update(src="LidarBC 2023",date="2023-11-24")
  if name=="steveston": info.update(src="LidarBC 2024",date="2024-02-17")
  offset=int(r['offset']) if coarse and 'offset' in r else round(float(np.nanmedian(z)))
  quant=10 if coarse else 100
  raw=np.where(np.isfinite(z),np.rint((z-offset)*quant),-32768)
  assert np.abs(raw[raw!=-32768]).max()<32768
  blob=encode(raw.astype('<i2'))
  tops=None
  if q is not None:
   s=q['z'][425-half:426+half,425-half:426+half].copy()
   tops=encode(np.where(np.isfinite(s),np.rint((s-offset)*100),-32768).astype('<i2'))
  print(name,round(length,1),len(blob),float(np.isfinite(z).mean().round(3)),fil,flush=True)
  d.update(**info,lon=lon,lat=lat,sz=len(z),sx=sx,sy=sy,ux=ux,uy=uy,offset=offset,quant=quant,dem=blob,top=tops,coarse=coarse)
  all.append(d)
 Path(output).write_text("export const places="+json.dumps(all,ensure_ascii=False,separators=(',',':'))+";\n",encoding="utf8")
if __name__=='__main__':bake()
