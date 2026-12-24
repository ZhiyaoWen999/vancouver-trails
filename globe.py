from extract import *
def pullCogs():
 for name,lon,lat in poi:
  if name not in ['grouse','lake','joffre']:continue
  p=root/f'Copernicus_DSM_COG_10_N{math.floor(lat)}_00_W{-math.floor(lon)}_00_DEM.tif'
  src=Image.open(p); a,b=src.tag_v2[33550][0:2]; e,n=src.tag_v2[33922][3:5]
  H=np.asarray(src); sx=a*111320*math.cos(math.radians(lat)); sy=b*111230
  x=(lon-e)/a; y=(n-lat)/b
  print(name,'centroid',round(x,2),round(y,2),round(sx,2),round(sy,2),'raster',H[int(y),int(x)])
  idx=np.int32(np.clip(np.arange(-220,221)+round(x),0,H.shape[1]-1)); idy=np.int32(np.clip(np.arange(-220,221)+round(y),0,H.shape[0]-1))
  area=H[idy[:,None],idx]
  np.savez_compressed('data/'+name+'_globe',z=area,ux=x-round(x)+220,uy=y-round(y)+220,sx=sx,sy=sy,fname=p.name)
  A=H[round(y)-8:round(y)+9,round(x)-11:round(x)+12]
  print('local',np.unique(A,return_counts=True)[0][np.unique(A,return_counts=True)[1].argmax()],np.percentile(A,[0,25,50,100]))
  if name!='grouse':
   for i in range(0,len(A),2):print(' '.join('%4d'%int(round(a)) for a in A[i,::2]))
if __name__=='__main__':pullCogs()
