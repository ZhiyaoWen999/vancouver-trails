"""Check source heights and all route samples offline. Uses NumPy + Pillow."""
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
assert len(places)==len(json.loads(Path('places.json').read_text(encoding='utf8')))==28
# Sharing crawlers and the first frame see the HTML before the app sets the counter.
page=Path('dist/index.html').read_text(encoding='utf8')
assert f'id="idx">01 / {len(places)}<' in page
for field in ['name="description"', 'property="og:description"', 'property="og:image:alt"']:
    line=next(line for line in page.splitlines() if field in line)
    assert f" {len(places)} " in line, (field, len(places))
assert sum(not p.get('coarse') for p in places)==19
assert sum(bool(p.get('top')) for p in places)==14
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
        margin=(len(obj['z'])-width)//2 if coarse else 425-int(p['ux'])
        src=obj['z'][margin:margin+width,margin:margin+width]
        ok=raw!=-32768
        assert np.array_equal(ok,np.isfinite(src)), (key,entry)
        delta=abs(raw[ok]/p['quant']+p['offset']-src[ok])
        assert delta.max()<=.501/p['quant']+.0002,(key,delta.max())
    points=np.array(p['points'])
    arc=np.r_[0,np.cumsum(np.hypot(*np.diff(points,axis=0).T))]
    assert abs(arc[-1]-p['len'])<.001
    m=np.linspace(0,arc[-1],int(arc[-1]*2)+1)
    xx,nn=[np.interp(m,arc,a) for a in points.T]
    zz,surface=terrain.raster(key,xx,nn)
    print(key,round(arc[-1],1),"m, valid source samples",np.isfinite(zz).sum(),"/",len(zz))
    if key in terrain.pacific:
        assert p['quant']==100 and not p['coarse'] and p['sx']==p['sy']==1
        assert np.allclose([p['E'],p['N']],terrain.proj(p['lon'],p['lat']),rtol=0,atol=.02)
        assert p['date']==terrain.pacific[key][4]
        assert np.max(np.abs(points))<=p['ux']
    if key in ('coal','canada','science','victoria'):
        # Keep water and elevated-pier voids as NoData. Modelled decks
        # never enter the raw survey or the contour mode as ground.
        ground_min,surface_min={'coal':(.72,.999),'canada':(.05,.85),
                                'science':(.97,.97),'victoria':(.96,.999)}[key]
        assert np.isfinite(zz).mean()>=ground_min and np.isfinite(surface).mean()>=surface_min,key
    elif key=='whiterock':
        # The pier is above the sea. Use the measured deck surface.
        assert np.isfinite(surface).all(),key
    elif key=='steveston':
        # The floating market has no ground returns on the water.
        assert p['sz']==625 and p['ux']==p['uy']==312
        # Village route, up to the deck. The low sales float is simulated.
        assert np.isfinite(zz[nn>0]).all(),key
    else:
        assert np.isfinite(zz).all(),key
    if key=='downtown':
        assert p['date']=='2025-08-26' and p['sz']==761 and p['quant']==100
        assert np.allclose([p['E'],p['N']],terrain.proj(p['lon'],p['lat']),rtol=0,atol=.02)
        assert np.isfinite(surface).all() and 5.8 < zz[0]-zz[-1] < 7.3
    if key=='golden':
        assert p['date']=='2016' and p['quant']==100
        assert (zz>p['water']).all() and 36<zz[0]-zz[-1]<40
        assert np.allclose([p['E'],p['N']],terrain.proj(p['lon'],p['lat']),rtol=0,atol=.02)
    if key=='grouse':
        # Check the cabin footprint along the actual rope, allowing for
        # its overhang, hanger length, slight roll and pitch (skyride.js).
        t=np.linspace(0,1,401)[:,None]
        side,along=np.meshgrid(np.linspace(-2.2,2.2,7),np.linspace(-3,3,9))
        side=side.flatten()[None,:]
        along=along.flatten()[None,:]
        length=np.hypot(108,109)
        x=-19-108*t+(109*side-108*along)/length
        north=-5-109*t-(108*side+109*along)/length
        q,_=terrain.raster(key,x,north)
        clearance=1106-60*t+5*np.sin(np.pi*t)-2*np.sin(2*np.pi*t)-6.67-q
        print('Grouse cabin footprint, minimum clearance in the model',round(float(clearance.min()),2))
        assert clearance.min()>0
# The two harbour routes must meet in world coordinates, even after a
# change of origin. No discrepancy may be hidden by the camera easing.
port={p['id']:p for p in places if p['id'] in ('coal','canada')}
def utm(name,index):
    p=port[name]
    return np.asarray([p['E'],p['N']])+p['points'][index]
assert np.allclose(utm('coal',-1),utm('canada',0),rtol=0,atol=.01)
for file,token in [('sea-highway','howeDrive'),('pacific-runs','villageRuns')]:
    raw=Path('dist/'+file+'.js').read_text().split('const '+token+'=',1)[1].strip().rstrip(';')
    lines=json.loads(raw)
    if file=='sea-highway':lines={'drive':lines}
    for name,track in lines.items():
        a=np.asarray(track)
        length=np.linalg.norm(np.diff(a[:,[0,2]],axis=0),axis=1)
        assert np.isfinite(a).all() and np.all(length>0)
        assert abs(length.sum()-{'drive':4457.82,'ski':2022.42,'bikepark':1776.15}[name])<.1
        assert np.max(np.abs(np.diff(a[:,1])/length))<.55
        if name!='drive':assert a[0,1]-a[-1,1]>200
        print(name,round(length.sum(),2),'m horizontal length')
print('PASS')
