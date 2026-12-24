"""Check source heights and the ten route samples offline. Uses NumPy + Pillow."""
from pathlib import Path
import base64, json, zlib
import numpy as np
import heights
import terrain

def load_js(name):
    t=Path('dist',name).read_text(encoding='utf-8')
    return json.loads(t.removeprefix('export const places=').removeprefix('export default ').strip().rstrip(';'))

places=load_js('places.js')
survey=load_js('survey.js')
assert len(places)==10
assert sum(not p.get('coarse') for p in places)==7
assert sum(bool(p.get('top')) for p in places)==5
r=survey['road']
a=np.arange(len(r['side']))+r['start']
s=np.array(r['station'])
x=np.interp(s,a,r['side'])
g=np.interp(s,a,r['z'])
sample=np.arange(0,161,40)
z=heights.interp(x,s)
inland=heights.interp(x-30,s)
plan=np.hypot(np.diff(s),np.diff(x)).sum()
assert abs(plan-160)<.03
assert np.max(abs(z[sample]-g[sample]))<.035
print("Stanley, fitted z, DEM z, delta, DEM 30 m inland")
for j in sample:print(j,*(round(float(v[j]),4) for v in (g,z,g-z,inland)))
assert np.allclose(survey['anchor'],heights.towers(),atol=.001)
# Check data after encoding, not the decorative rendering or the constructed decking.
for p in places[1:]:
    key=p['id']
    de,ds,coarse=terrain.fetch(key)
    assert p['coarse']==coarse
    width=p['sz']
    for entry,obj in [('dem',de),('top',ds)]:
        if obj is None:continue
        raw=np.frombuffer(zlib.decompress(base64.b64decode(p[entry])),dtype='<i2').reshape(width,width)
        src=obj['z'][80:361,80:361] if coarse else obj['z'][225:626,225:626]
        ok=raw!=-32768
        assert np.array_equal(ok,np.isfinite(src)), (key,entry)
        delta=abs(raw[ok]/p['quant']+p['offset']-src[ok])
        assert delta.max()<=.501/p['quant']+.0002,(key,delta.max())
    points=np.array(p['points'])
    arc=np.r_[0,np.cumsum(np.hypot(*np.diff(points,axis=0).T))]
    assert abs(arc[-1]-p['len'])<.001
    m=np.linspace(0,arc[-1],int(arc[-1]*2)+1)
    xx,nn=[np.interp(m,arc,a) for a in points.T]
    zz,_=terrain.raster(key,xx,nn)
    print(key,round(arc[-1],1),"m, valid source samples",np.isfinite(zz).sum(),"/",len(zz))
    if key not in ('market','lynn'):assert np.isfinite(zz).all(),key
    if key=='grouse':
        t=np.linspace(0,1,400)
        q,_=terrain.raster(key,-19-108*t,-5-109*t)
        clearance=1106-60*t+5*np.sin(np.pi*t)-2*np.sin(2*np.pi*t)-5.4-q
        print('Grouse cabin centreline, minimum clearance in the model',round(float(clearance.min()),2))
        assert clearance.min()>0
print('PASS')
