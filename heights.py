from pathlib import Path
from PIL import Image
import numpy as np
from math import *
def layer(ext):
    z=np.full((1660,1760),np.nan,dtype='f')
    for i in (1,3):
        src=Image.open(Path('survey')/('bc_092g035_1_2_%d_xli1m_utm10_20250826_20250826%s.tif'%(i,ext)))
        _,_,_,x,y,_=src.tag_v2[33922]
        assert src.tag_v2[33550][:2] == (1.,1.)
        x=int(x)-489000; y=5463400-int(y)
        r=np.asarray(src)
        a=z[max(0,y):y+r.shape[0],x:x+r.shape[1]]
        b=r[max(0,-y):max(0,-y)+a.shape[0],:a.shape[1]]
        a[b>-32000]=b[b>-32000]
    return z
m=layer(''); top=layer('_dsm')

import json,base64,hashlib
# Work in UTM10N metres relative to E489000 N5462000. +x is seaward, +s along the coast.
c=sqrt(.75)
def utm(x,s):
    return 926+x*c-(s+24)*.5,100+x*.5+(s+24)*c
def world(e,n):
    return (e-926)*c+(n-100)*.5,-(e-926)*.5+(n-100)*c-24
def interp(x,s,src=m):
    e,n=utm(x,s)
    a=e-.5; b=1399.5-n
    j=np.int32(np.floor(a)); i=np.int32(np.floor(b))
    u=a-j;v=b-i
    return (1-u)*((1-v)*src[i,j]+v*src[i+1,j])+u*((1-v)*src[i,j+1]+v*src[i+1,j+1])
def smooth(a,s):
    n=ceil(s*3)
    k=np.exp(-.5*(np.arange(-n,n+1)/s)**2)
    return np.convolve(np.pad(a,n,mode='edge'),k/k.sum(),mode='valid')

def towers():
    # Two clusters of the highest structure returns along the crossing. 
    anchors=[]
    for lo,hi,base in [(255,385,810),(690,760,1050)]:
        y,x=np.mgrid[lo+.5:hi+.5,base-40+.5:base+40+.5]
        z=top[np.int32(1399.99-y),np.int32(x)]
        ii=z>111
        anchors.append(world(x[ii].mean(),y[ii].mean()))
        print("Tower cluster UTM",489000+x[ii].mean(),5462000+y[ii].mean(),ii.sum())
    (x1,s1),(x2,s2)=anchors
    print("tower centre separation",hypot(x2-x1,s2-s1))
    return [round(x1,3),round(s1,3),round(atan2(s2-s1,x2-x1),7)]
def route():
    # For every cross section find the point on the outer flank where the terrain
    # descends through 2.5 m CGVD2013. Fit a smooth line 1.5 m inside this edge.
    tt=np.arange(-128,301)
    xx=np.arange(-90,51,.25)
    z=interp(xx[None,:],tt[:,None])
    ids=xx.size-np.argmax((z>2.5)[:,::-1],axis=1)-1
    assert np.all((ids>0)&(ids<xx.size-1))
    k=np.arange(len(ids))
    edge=xx[ids]+.25*(z[k,ids]-2.5)/(z[k,ids]-z[k,ids+1])
    med=np.median(np.lib.stride_tricks.sliding_window_view(np.pad(edge,4,mode='edge'),9),axis=-1)
    inner=smooth(med,3.2)
    x=inner-1.5*np.hypot(1,np.gradient(inner))
    # A robust estimate suppresses canopy leakage and points interpolated across the wall.
    raw=interp(x,tt)
    valid=np.isfinite(raw)&(raw>2.67)&(raw<3.27)
    fitted=np.interp(tt,tt[valid],raw[valid])
    y=smooth(np.median(np.lib.stride_tricks.sliding_window_view(np.pad(fitted,2,mode='edge'),5),axis=-1),2.75)
    arcl=np.r_[0,np.cumsum(np.hypot(np.diff(x),1))]
    arcl-=arcl[128]
    q=np.interp(np.arange(161),arcl,tt)
    a=np.interp(q,tt,x)
    b=np.interp(q,tt,y)
    cond=(arcl>=0)&(arcl<=160)
    print("fit/valid",cond.sum(),(valid&cond).sum(),"height range",b.min(),b.max(),"planar length",np.hypot(np.diff(q),np.diff(a)).sum())
    for j in (0,40,80,120,160):
        e,n=utm(a[j],q[j])
        print('station,UTM, fitted Z, unfiltered ground Z at point and inland 10/30/50/80 m',j,round(e+489000,2),round(n+5462000,2),round(b[j],2),np.round(interp(a[j]-np.array([0,10,30,50,80]),q[j]),2))
    err=abs(raw-y)[cond&valid]
    print('valid samples median abs residual:',np.median(err),'P95',np.quantile(err,.95))
    return dict(start=int(tt[0]),side=x.round(3).tolist(),z=y.round(3).tolist(),station=q.round(4).tolist(),zmin=round(min(b),3),zmax=round(max(b),3),valid=int((cond&valid).sum()),total=int(cond.sum()))
def export():
    # Resample both GeoTIFFs to a shared metre lattice. Missing values remain masked.
    r=route()
    anchor=towers()
    s0,x0=-160,-228
    ss,xx=np.mgrid[s0:375,x0:111]
    bare=interp(xx,ss)
    full=interp(xx,ss,top)
    # Exclude the bridge corridor before using local DSM peaks as candidate trees.
    dx,ds,ang=anchor
    cross=abs((xx-dx)*sin(ang)-(ss-ds)*cos(ang))
    ch=np.where(np.isfinite(full-bare)&(bare>3.25)&(cross>12)&(ss<298),full-bare,0.)
    valid=(ch>5)&(ch<65)&(xx < np.interp(ss,np.arange(len(r["side"]))+r["start"],r["side"])-4.9)
    cand=valid.copy()
    for a,b in ((0,1),(0,-1),(1,0),(-1,0),(-1,1),(-1,-1),(1,1),(1,-1)):
        cand&=ch>=np.roll(ch,(a,b),(0,1))
    occ=np.zeros_like(cand)
    trees=[]
    for i,j in zip(*np.unravel_index(np.argsort(-ch*cand,axis=None),cand.shape)):
        if not cand[i,j]:break
        if occ[i,j]:continue
        h=ch[i,j]
        rad=min(6,max(3,round(.13*h)))
        occ[max(0,i-rad):i+rad+1,max(0,j-rad):j+rad+1]=True
        trees.append([int(xx[i,j]),int(ss[i,j]),round(float(h),1)])
    data=np.stack([bare,full])
    raw=np.where(np.isfinite(data),np.rint(data*100),-32768).astype('<i2')
    print("grid",bare.shape,'valid DEM',np.isfinite(bare).sum(),'valid DSM',np.isfinite(full).sum(),'trees',len(trees),'z',np.nanmin(bare),np.nanmax(bare))
    print("max quantization [m]",np.nanmax(np.abs(raw*.01-data)))
    # Keep the decoded samples usable directly from file:// without fetching any data.
    info=dict(x0=x0,s0=s0,nx=xx.shape[1],ns=xx.shape[0],road=r,anchor=anchor,trees=trees,
              date='2025-08-26',crs='EPSG:3157 + EPSG:6647',credit='Contains information licensed under the Open Government License – British Columbia.',
              sources={f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in sorted(Path('survey').glob('*.tif'))},
              grid=base64.b64encode(raw.tobytes()).decode())
    Path("dist/survey.js").write_text("export default "+json.dumps(info,ensure_ascii=False,separators=(',',':'))+";\n",encoding="utf-8")
if __name__=='__main__': export()
