"""Local LidarBC cutouts and regional meshes for the Pacific trips.
Run python bake_pacific.py CACHE with original tiles and map extracts from
docs/pacific-sources.md. No original aerial photos or map servers at runtime.
The eight terrain views store actual returns, including missing cells.
"""
from pathlib import Path
import base64
import json
import sys
import zlib
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image
from scipy import ndimage as nd

Image.MAX_IMAGE_PIXELS = 240000000
G = 'bc_092g025_'
DAY = '_xli1m_utm10_20250826_20250826'
# UTM 10N cell centre, downloadable tile stem, survey half-width, date
sites = {
 'coal':(491495.5,5459645.5,G+'3_4_4'+DAY,222,'2025-08-26'),
 'canada':(491905.5,5459560.5,G+'3_4_4'+DAY,310,'2025-08-26'),
 'science':(492453.5,5457850.5,G+'3_2_4'+DAY,193,'2025-08-26'),
 'kits':(488681.5,5457856.5,G+'3_1_4'+DAY,274,'2025-08-26'),
 'queen':(491709.5,5454355.5,G+'1_4_4_xli1m_utm10_20250425_20250826',189,'2025-04-25 / 2025-08-26'),
 'victoria':(472588.5,5363186.5,'bc_092b044_1_1_4_xli1m_utm10_20231117_20231117',245,'2023-11-17'),
 'highway':(482559.5,5479216.5,'bc_092g044_xl1m_utm10_2019',342,'2019'),
 'whistler':(503288.5,5551259.5,'bc_092j016_xl1m_utm10_170601',225,'2016')
}
REGIONS = {'vancouver': (491400.5,5459560.5), **{n: sites[n][:2] for n in ('victoria','highway','whistler')}}
def cut(src, e, n, half):
    with Image.open(src) as im:
        a,b=im.tag_v2[33922][3:5]
        edge = .5 if im.tag_v2[34735][11]!=2 else 0
        assert im.tag_v2[33550][0]==1
        x,y=int(e-a-edge),int(b-n-edge)
        assert (a+x+edge,b-y-edge)==(e,n)
        out=np.full((half*2+1,)*2,np.nan,np.float32)
        l,t,r,d=max(x-half,0),max(y-half,0),min(im.width,x+half+1),min(im.height,y+half+1)
        if r>l and d>t:
            block=np.asarray(im.crop((l,t,r,d)),dtype=np.float32)
            out[t-y+half:d-y+half,l-x+half:r-x+half]=block
        out[(out < -10)|(out>2800)]=np.nan
        return out

def simple_tiles(root):
    for key,(e,n,name,half,date) in sites.items():
        save={'e':e,'n':n}
        for field,end in [('z',''),('top','_dsm')]:
            if field=='top' and key in ('whistler','highway'):continue
            a=cut(root/(name+end+'.tif'),e,n,half)
            if key=='canada':
                b=cut(root/(G+'3_4_2'+DAY+end+'.tif'),e,n,half)
                a=np.where(np.isnan(a),b,a)
            # The northern strip of the Kitsilano crop is offshore.
            save[field]=a
        np.savez_compressed('data/'+key+'_lidar.npz',**save)
        print(key,round(np.isfinite(save['z']).mean(),4),flush=True)

def map_ways(src, ids):
    from extract import proj
    wanted={str(i) for i in ids}
    tree=ET.parse(src)
    ways={w.get('id'):[p.get('ref') for p in w.iter('nd')] for w in tree.iter('way') if w.get('id') in wanted}
    used=set(p for line in ways.values() for p in line)
    coords={p.get('id'):proj(float(p.get('lon')),float(p.get('lat'))) for p in tree.iter('node') if p.get('id') in used}
    return [np.array([coords[p] for p in ways[str(i)]]) for i in ids]

def road(root):
    # Highway 99 northbound at Lions Bay. Join the OSM segments in travel order.
    ids=[721497498,45759086,721497497,45758259,721497493,45758282,41936594,
         721497490,45758327,45758306,721497489,918460317,372781926,918460318,89374144,
         89374152,89374147,924606167,89374161,1346092706,1346092705,89374163,
         89374167,89374153,1346120140,89374160]
    lines=map_ways(root/'highway.osm',ids)
    for a,b in zip(lines,lines[1:]):assert np.linalg.norm(a[-1]-b[0])<.1
    line=np.vstack([w[:-1] for w in lines]+[lines[-1][-1:]])-REGIONS['highway']
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))]
    x,y=[nd.gaussian_filter1d(np.interp(np.arange(14,s[-1]-14,5),s,u),1.6) for u in line.T]
    grid=cut(root/(sites['highway'][2]+'.tif'),*REGIONS['highway'],2380)
    height=nd.map_coordinates(grid,[2380-y,2380+x],order=1)
    valid=np.isfinite(height)
    height=np.interp(np.arange(len(x)),np.flatnonzero(valid),height[valid])
    # DEM measures the ravine underneath a bridge. Interpolate only the road
    # surface across short depressions, preserving the terrain in the survey.
    deck=nd.grey_closing(nd.median_filter(height,5),size=28)
    dips=nd.binary_dilation(deck-height>1.6,iterations=4)
    height[dips]=np.interp(np.flatnonzero(dips),np.flatnonzero(~dips),height[~dips])
    height=nd.gaussian_filter1d(height,4)
    return np.round(np.array([x,height,-y]).T,2).tolist()

if __name__=='__main__':
    cache=Path(sys.argv[1])
    if len(sys.argv)<3 or sys.argv[2]=='survey':
        simple_tiles(cache)
        Path('dist/sea-highway.js').write_text('// OSM contributors, ODbL · LidarBC 2019 · see docs/pacific-sources.md\nconst howeDrive='+json.dumps(road(cache),separators=(',',':'))+';\n')


# GLO-30 elevations resampled to UTM. Sampling density falls with distance,
# so looking out of an Otter window never reveals a stack of flat panoramas.
def village_grid(root,half,shift,stride):
    """Use the neighbouring survey where it overlaps. In unmapped mountain
    areas, use the reprojected GLO-30 hill instead of extruding a void.
    Blend on the survey side of the seam and keep raw survey files intact.
    """
    e,n,tile=sites['whistler'][:3]
    ground=cut(root/(tile+'.tif'),e,n-shift,half)[::stride,::stride].copy()
    south=cut(root/(tile.replace('j016','j006')+'.tif'),e,n-shift,half)[::stride,::stride]
    ground=np.where(np.isfinite(ground),ground,south)
    with Image.open(root/'whistler-terrain.tif') as im:
        remote=np.array(im,dtype=float)
    x,z=np.meshgrid(np.arange(-half,half+1,stride),np.arange(-half,half+1,stride)+shift)
    regional=nd.map_coordinates(remote,[z/20+905,x/20+905],order=1)
    mask=np.isfinite(ground)
    print('Whistler coverage',round(mask.mean(),3),round(np.nanmax(ground),1),flush=True)
    bias=np.clip(nd.distance_transform_edt(mask)*stride/71,0,1)
    weight=bias**2*(3-2*bias)
    return np.where(mask,ground*weight+regional*(1-weight),regional)


def terrain_maps(heights,region):
    # Keep the full DEM gradients on ridges that are too far away for a
    # vertex per sample. Red/green encode normal XZ, blue is local convexity.
    z=np.clip(heights.astype(np.float32),0,4500)
    h=nd.gaussian_filter(z,.57)
    dz,dx=np.gradient(h,20.)
    inv=.5/np.sqrt(1+dx*dx+dz*dz)
    ridge=(h-nd.gaussian_filter(h,3.2))/44+(h-nd.gaussian_filter(h,12))/161
    field=np.stack([.5-dx*inv,.5-dz*inv,np.clip(ridge*.47+.5,0,1)],axis=-1)
    strength=np.clip((h-85)/190,0,1)
    packed=np.rint(127+255*strength[:,:,None]*(field-.5)).clip(0,255).astype(np.uint8)
    Image.fromarray(packed).save('dist/relief-'+region+'.webp',quality=90,method=5)

def regions(root):
    import subprocess as sp
    areas={}
    for region,(e,n) in REGIONS.items():
        names,extent,res,tiles = {
          'vancouver': (['DVb','EVb'],26400,2312,['49_00_W124','49_00_W123']),
          'victoria': (['DUb'],18000,1312,['48_00_W124']),
          'highway': (['DV'],20960,1696,['49_00_W124']),
          'whistler': (['DA','EA'],21000,1792,['50_00_W124','50_00_W123','49_00_W124','49_00_W123'])
        }[region]
        def project(name,width,span,files):
            out=root/(region+'-'+name+'.tif')
            if not out.exists():
                bounds=[e-span/2,n-span/2,e+span/2,n+span/2]
                sp.run(['gdalwarp','-overwrite','-q','-r','bilinear','-et','0',
                        '-t_srs','EPSG:32610','-te',*map(str,bounds),'-ts',str(width),str(width),
                        '-co','COMPRESS=DEFLATE',*map(str,files), str(out)],check=True)
            return out
        rgb=project('colour2',res,extent,[root/(q+'.tif') for q in names])
        with Image.open(rgb) as im:
            im.convert('RGB').save('dist/pacific-'+region+'.webp',format='WEBP',quality=86,method=6)
        cogs=[root/('Copernicus_DSM_COG_10_N'+q+'_00_DEM.tif') for q in tiles]
        with Image.open(project('terrain',1811,1811*20,cogs)) as im:
            heights=np.array(im,dtype=float)
        terrain_maps(heights,region)
        steps=np.cumsum(np.r_[np.full(62,10),np.full(78,35),np.full(48,139),np.full(20,390)])
        if region=='vancouver':
            steps=np.cumsum(np.r_[np.full(62,10),np.full(78,35),np.full(98,93),np.full(35,154)])
        if region=='highway':
            steps=np.cumsum(np.r_[np.full(90,8),np.full(76,26),np.full(50,132),np.full(20,390)])
        axis=np.r_[-steps[::-1],0,steps]
        x,z=np.meshgrid(axis,axis)
        h=nd.map_coordinates(heights,[z/20+905,x/20+905],order=1)
        if region in ('vancouver','victoria'):
            # Damp DSM roof spikes where we will add the measured high-rises.
            valley=nd.grey_opening(heights,(8,8))
            town=nd.map_coordinates(nd.gaussian_filter(valley,1.2),[z/20+905,x/20+905],order=1)
            mask=(np.hypot(x,z)<(5300 if region=='vancouver' else 1950))&(h>0)
            h[mask]=np.minimum(h[mask],town[mask]+2)
        h[h<=.02]=-3
        patches={'vancouver':list(sorted(root.glob('bc_092g025_3_*20250826.tif'))),
                 'victoria':[root/'bc_092b043_xli1m_utm10_20231117_20231126.tif',*sorted(root.glob('bc_092b044_1_[13]_[1234]_xli1m_utm10_20231117_*[0-9].tif'))],
                 'whistler':[root/(sites['whistler'][2]+'.tif'),root/'bc_092j006_xl1m_utm10_170601.tif'],
                 'highway':[root/(sites['highway'][2]+'.tif')]}[region]
        for tile in patches:
            with Image.open(tile) as im:
                east,north=im.tag_v2[33922][3:5]
                edge=.5 if im.tag_v2[34735][11]!=2 else 0
                c=np.rint(e+x-east-edge).astype(int)
                r=np.rint(north-n+z-edge).astype(int)
                mask=(c>=0)&(r>=0)&(c<im.width)&(r<im.height)
                l,t=c[mask].min(),r[mask].min()
                a=np.asarray(im.crop((l,t,c[mask].max()+1,r[mask].max()+1)),dtype=float)
                sample=a[r[mask]-t,c[mask]-l]
                use=np.isfinite(sample)&(sample>-10)&(sample<3000)
                if region in ('vancouver','victoria','highway'):
                    sample[sample<=(1.52 if region=='victoria' else .22)]=-3
                h[mask]=np.where(use,sample,h[mask])
        street={}
        if region=='victoria':
            # West approach over Esquimalt, the harbour and James Bay.
            # Tidal water is hydro-flattened around +1.05 m in this survey.
            # Remove it only in this visual sea-level mask. Preserve the scan.
            assert len(patches)==9
            stride=6
            close=np.full((914,1084),np.nan,dtype=np.float32)
            r,c=np.indices(close.shape)
            for tile in patches:
                with Image.open(tile) as im:
                    x,y=im.tag_v2[33922][3:5]
                    i,j=(c*stride+int(e-.5)-5400-int(x),r*stride+int(y)-int(n-.5)-3240-1)
                    ok=(i>=0)&(j>=0)&(i<im.width)&(j<im.height)
                    if not ok.any(): continue
                    l,t=i[ok].min(),j[ok].min()
                    field=np.asarray(im.crop((l,t,i[ok].max()+1,j[ok].max()+1)))[j[ok]-t,i[ok]-l]
                    close[ok]=np.where(field>-20,field,close[ok])
            missing=~np.isfinite(close)
            if missing.any():
                fallback=nd.map_coordinates(heights,[(r[missing]*stride-3240)/20+905,(c[missing]*stride-5400)/20+905],order=1)
                close[missing]=fallback
            close[close<1.52]=-3
            street=dict(detail=grid(close),stride=stride,shift=0,width=close.shape[1],height=close.shape[0],
                        x0=-5400,z0=-3240)
        if region in ('highway','whistler'):
            # Closer field covering the entire driving or skiing area.
            stride,half,shift=(6,2394,0) if region=='highway' else (5,1330,567)
            if region=='highway':
                exact=cut(patches[0],e,n-shift,half)
                close=exact[::stride,::stride].copy()
                close[~np.isfinite(close)]=-4
                close=close[:,219:603]
            else:
                close=village_grid(root,half,shift,stride)
                assert np.isfinite(close).all() and close.min()>400
            street=dict(detail=grid(close),stride=stride,shift=shift,width=close.shape[1],height=close.shape[0],
                        x0=-half+(219*stride if region=='highway' else 0),z0=-half+shift)
        areas[region]=dict(extent=extent,axis=axis.tolist(),h=grid(h),e=e,n=n,**street)
        print(region,len(axis),round(h.max(),2),flush=True)
    Path('dist/pacific-surveys.js').write_text('// Adapted Copernicus GLO-30 and LidarBC. See docs/pacific-sources.md\nconst pacificSurveys='+json.dumps(areas,separators=(',',':'))+';\n')

def grid(field):
    return base64.b64encode(zlib.compress(np.rint(field*10).astype('<i2').tobytes(),9)).decode()

if __name__=='__main__' and (len(sys.argv)<3 or sys.argv[2]=='regions'):
    regions(Path(sys.argv[1]))


# Light urban context for the flight and the shoreline views. Preserve the
# shape of larger blocks. Heights on low buildings without an OSM height are
# estimates from the building type. Towers use the separate cityRoofSurvey.
def urban_cache(root):
    import re
    from shapely.geometry import Polygon, LineString
    from extract import proj
    layer={}
    for region,names in [('vancouver',['port','west','centre','core','science','kits','rail','falserail','marina','waterst','queen','narrows']),
                         ('victoria',['victoria','ogden','james','esquimalt','vicwest','gorge','rockbay']),('whistler',['whistler'])]:
        e,n=REGIONS[region]
        seen=set()
        records=[]
        for key in names:
            tree=ET.parse(root/(key+'.osm'))
            nodes={}
            for node in tree.iter('node'):
                x,y=proj(float(node.get('lon')),float(node.get('lat')))
                nodes[node.get('id')]=(x-e,n-y)
            for way in tree.iter('way'):
                uid=way.get('id')
                if uid in seen: continue
                seen.add(uid)
                tag={t.get('k'):t.get('v') for t in way.iter('tag')}
                kind=tag.get('building','')
                line=[nodes[t.get('ref')] for t in way.iter('nd')]
                if len(line)<2: continue
                if kind and len(line)>3 and line[0]==line[-1]:
                    if kind in ('shed','roof','garages','garage','greenhouse','carport','no'): continue
                    a=Polygon(line)
                    if a.area<(145 if region=='vancouver' else 75) or a.area>37700: continue
                    if not a.is_valid: a=a.buffer(0)
                    if a.geom_type!='Polygon' or a.is_empty: continue
                    a=a.simplify(1.9 if region=='vancouver' else 1.4)
                    x,y=a.centroid.coords[0]
                    if max(abs(x),abs(y))>7500:continue
                    if region=='vancouver':
                        if (-188<x<285 and -330<y<39+x*.21) or (275<x<770 and y<(x-291)*.525+62): continue
                        if (x-451)**2+(y-1340)**2<124**2 or (x-1043)**2+(y-1712)**2<83**2: continue
                    elif region=='victoria' and -150<x<315 and -165<y<325: continue
                    elif region=='whistler' and -155<x<120 and -155<y<121: continue
                    def num(k):
                        m=re.match(r'[\d.]+',tag.get(k,''))
                        return float(m.group()) if m else 0
                    h=num('height') or num('building:levels')*3.05
                    if not h:
                        if kind in ('house','detached','residential','semidetached_house'): h=5
                        elif kind in ('commercial','office','apartments','hotel'): h=11
                        else: h=9 if a.area>540 else 6
                        h+=int(uid)%4
                    # Roof survey carries high rises. Only add the podium here.
                    if region=='vancouver' and (-2140<x<1250 and -534<y<2270) and h>24:h=9+int(uid)%8
                    ident=min(65,max(3,round(h)))
                    pts=list(a.exterior.coords)[:-1]
                else:
                    road=tag.get('highway')
                    if (tag.get('bridge') or tag.get('tunnel') or
                            road not in ('primary','secondary','tertiary','trunk','residential','unclassified','living_street')): continue
                    ident=-(16 if road in ('primary','trunk') else 12 if road in ('secondary','tertiary') else 7)
                    a=LineString(line)
                    if a.length<19: continue
                    pts=list(a.simplify(2.2).coords)
                pts=[(round(2*x),round(2*y)) for x,y in pts if max(abs(x),abs(y))<15700]
                if len(pts)<(3 if ident>0 else 2):continue
                records += [ident,len(pts)]+[i for p in pts for i in p]
        buf=zlib.compress(np.array(records,dtype='<i2').tobytes(),9)
        layer[region]=base64.b64encode(buf).decode()
        print(region,len(buf),'bytes',flush=True)
    Path('dist/pacific-streets.js').write_text('// Building footprints and roads © OpenStreetMap contributors, ODbL 1.0.\nconst bcStreets='+json.dumps(layer,separators=(',',':'))+';\n')

if __name__=='__main__' and (len(sys.argv)<3 or sys.argv[2]=='urban'):
    urban_cache(Path(sys.argv[1]))


def lifts(root):
    # Individual line vertices are station / ropeway support positions.
    ways=map_ways(root/'peak.osm',[1525851044,29166965,32774598])
    pieces=[]
    for p in ways:
        line=(p-REGIONS['whistler'])*[1,-1]
        pieces.append(np.round(line,2).tolist())
    assert np.linalg.norm(ways[0][-1]-ways[1][0])<2
    out='// Ropeways © OpenStreetMap contributors, ODbL 1.0\nconst bcRopeways='
    Path('dist/pacific-lifts.js').write_text(out+json.dumps(pieces,separators=(',',':'))+';\n')

if __name__=='__main__' and (len(sys.argv)<3 or sys.argv[2]=='lifts'):
    lifts(Path(sys.argv[1]))


def village_runs(root):
    e,n,tile=sites['whistler'][:3]
    dem=village_grid(root,1330,567,5)
    def trace(ids):
        a=np.vstack(map_ways(root/'whistler.osm',ids))-REGIONS['whistler']
        length=np.r_[0,np.cumsum(np.linalg.norm(np.diff(a,axis=0),axis=1))]
        axis=np.arange(3,length[-1]-3,3)
        x,z=[nd.gaussian_filter1d(np.interp(axis,length,u),1.86) for u in (a[:,0],-a[:,1])]
        y=nd.map_coordinates(dem,[(1330+z-567)/5,(1330+x)/5],order=1)
        assert np.isfinite(y).all() and y[0]>y[-1]+180
        y=nd.gaussian_filter1d(nd.median_filter(y,size=3),2.531)
        print('Descent',round(length[-1]),'m',round(y[0]),'to',round(y[-1]),'m')
        return np.round(np.array([x,y,z]).T,2).tolist()
    routes={'ski':trace([48269887]),'bikepark':trace([130361889,1415500538,1415500537])}
    Path('dist/pacific-runs.js').write_text('// OpenStreetMap contributors (ODbL), LidarBC 2016. See docs/pacific-sources.md\nconst villageRuns='+json.dumps(routes,separators=(',',':'))+';\n')

if __name__=='__main__' and (len(sys.argv)<3 or sys.argv[2]=='runs'):
    village_runs(Path(sys.argv[1]))


def shipping(root):
    """Waterfront Station through Centerm. Coordinates local to the seaplane world."""
    from shapely.geometry import LineString, Polygon,box
    from extract import proj
    e,n=REGIONS['vancouver']
    seen=set()
    tracks=[]
    edges={}
    piers=[]
    rail_yard=[]
    apron=[]
    focus=box(342,-230,2820,639)
    def points(a):
        return [[round(x,1),round(y,1)] for x,y in a]
    for key in ['port','core','rail','waterst']:
        tree=ET.parse(root/(key+'.osm'))
        nodes={}
        for node in tree.iter('node'):
            x,y=proj(float(node.get('lon')),float(node.get('lat')))
            nodes[node.get('id')]=(x-e,n-y)
        for way in tree.iter('way'):
            uid=int(way.get('id'))
            if uid in seen:continue
            seen.add(uid)
            p=[nodes[nd.get('ref')] for nd in way.iter('nd')]
            if len(p)<2:continue
            line=LineString(p)
            if not line.intersects(focus):continue
            tag={t.get('k'):t.get('v') for t in way.iter('tag')}
            if tag.get('railway')=='rail' and not tag.get('tunnel') and line.length>15:
                line=line.intersection(focus)
                if line.geom_type=='LineString' and line.length>19:
                    tracks.append([uid,points(line.simplify(.38).coords)])
            if tag.get('natural')=='coastline':
                edges[uid]=points(line.simplify(1.7).coords)
            if tag.get('man_made')=='pier' and len(p)>3 and p[0]==p[-1]:
                piers.append([uid,points(Polygon(p).simplify(.49).exterior.coords)[:-1]])
            if uid==96773567:
                rail_yard=points(Polygon(p).simplify(.94).exterior.coords)[:-1]
            if uid==220771243:
                apron=points(Polygon(p).simplify(1.4).exterior.coords)[:-1]
    # Coastline nodes ordered west to east. Close inland behind the yard.
    edge=[]
    for uid in [1216968926,591277606,5455071]:
        q=edges[uid][::-1]
        if edge:assert edge[-1]==q[0]
        edge+=q[bool(edge):]
    assert tracks and piers and rail_yard and apron
    pack=dict(tracks=tracks,edge=edge,piers=piers,yard=rail_yard,apron=apron)
    print(len(tracks),'yard and mainline segments,',len(piers),'piers')
    Path('dist/pacific-docks.js').write_text('// Shoreline, wharves and railway alignments © OpenStreetMap contributors, ODbL 1.0.\nconst bcDocks='+json.dumps(pack,separators=(',',':'))+';\n')

if __name__=='__main__' and (len(sys.argv)<3 or sys.argv[2]=='shipping'):
    shipping(Path(sys.argv[1]))


def creek(root):
    """Both sides of False Creek, the Granville Island approach and its pontoons."""
    from shapely.geometry import LineString,Polygon,box
    from shapely.ops import linemerge
    from extract import proj
    e,n=sites['science'][:2]
    ids=[850028420,5455076,236020243,236020245,236020242,1223181903,1182582796,
         850173145,100702629,990068016,849918720,5457143,591277596,851644032,
         1033099741,1033099742,591278418]
    seen=set()
    lines=[]
    pontoons=[]
    bounds=box(-2480,-206,-198,627)
    def pts(coords):
        return [[round(x,1),round(y,1)] for x,y in coords]
    for key in ['science','falserail','centre','waterst','kits']:
        t=ET.parse(root/(key+'.osm'))
        nodes={p.get('id'):p for p in t.iter('node')}
        for way in t.iter('way'):
            uid=int(way.get('id'))
            if uid in seen:continue
            seen.add(uid)
            tag={a.get('k'):a.get('v') for a in way.iter('tag')}
            if uid not in ids and tag.get('man_made')!='pier': continue
            arr=[]
            for nd in way.iter('nd'):
                p=nodes[nd.get('ref')]
                u,v=proj(float(p.get('lon')),float(p.get('lat')))
                arr.append((u-e,n-v))
            if len(arr)<2: continue
            line=LineString(arr)
            if uid in ids: lines.append(line)
            elif line.intersects(bounds) and line.length>5:
                if arr[0]==arr[-1]:
                    g=Polygon(arr).simplify(.47)
                    if g.geom_type=='Polygon' and not g.is_empty and g.area>6:
                        pontoons.append([1,pts(g.exterior.coords)[:-1]])
                else: pontoons.append([0,pts(line.simplify(.56).coords)])
    path=linemerge(lines)
    if path.geom_type!='LineString':
        for a in path.geoms:print(a.length,a.coords[0],a.coords[-1])
        raise RuntimeError('False Creek shore has a break')
    arm=pts(path.simplify(1.25).coords)
    if arm[0][1]>arm[-1][1]:arm.reverse()
    p=Polygon(arm)
    print('False Creek',len(arm),len(pontoons),'piers',arm[0],arm[-1],p.is_valid)
    pack=dict(shore=arm,piers=pontoons)
    Path('dist/pacific-inlet.js').write_text('// False Creek shoreline and piers © OpenStreetMap contributors, ODbL 1.0.\nconst bcCreekMap='+json.dumps(pack,separators=(',',':'))+';\n')

if __name__=='__main__' and (len(sys.argv)<3 or sys.argv[2]=='creek'):
    creek(Path(sys.argv[1]))


# A continuous terrain strip for the controllable Vancouver / Victoria trip.
# Sampling centres use UTM 10N throughout. The surface colour is from a
# separate, finer Sentinel-2 mosaic, not a stretched copy of the city tile.
def strait_flight(root):
    import subprocess as sp
    west=436000
    north=5480000
    width,height,cell=833,1185,120
    east=west+cell*(width-1)
    south=north-cell*(height-1)
    def project(name,files,w,h,delta,resampling):
        dst=root/('crossing-'+name+'.tif')
        if not dst.exists():
            cmd=['gdalwarp','-overwrite','-q','-r',resampling,'-et','0','-t_srs','EPSG:32610',
                 '-te',*map(str,[west-delta,south-delta,east+delta,north+delta]),
                 '-ts',str(w),str(h),'-co','COMPRESS=DEFLATE','-wm','64']
            sp.run([*cmd,*map(str,files),str(dst)],check=True)
        return dst
    inputs=[root/('Copernicus_DSM_COG_10_N'+str(lat)+'_00_W'+str(lon)+'_00_DEM.tif')
        for lat in (48,49) for lon in (124,123)]
    with Image.open(project('dem',inputs,width,height,cell/2,'bilinear')) as dem:
        h=np.clip(np.asarray(dem,dtype=np.float32),0,3400)
        h=np.where(h>.26,h,-4)
    # Whole metres retain the shape of small islands with a modest file.
    band=base64.b64encode(zlib.compress(np.rint(h).astype('<i2').tobytes(),9)).decode()
    meta=dict(west=west,north=north,cell=cell,width=width,height=height,dem=band)
    Path('dist/pacific-channel.js').write_text('// Copernicus GLO-30. UTM 10N, values in metres. See docs/pacific-sources.md.\nconst bcStraitData='+json.dumps(meta,separators=(',',':'))+';\n')
    # Join the four Sentinel-2 tiles at the zone boundaries.
    raw=project('colour4',[root/(k+'.tif') for k in ['DUb','DVb','EUb','EVb']],(width-1)*3,(height-1)*3,0,'bilinear')
    with Image.open(raw) as sat:
        sat.convert('RGB').save('dist/strait-flight.webp',format='WEBP',quality=84,method=5)
    print('Strait flight',h.shape,len(band),east,south,flush=True)

if __name__=='__main__' and (len(sys.argv)<3 or sys.argv[2]=='channel'):
    strait_flight(Path(sys.argv[1]))


def outer_harbour(root):
    """Victoria outer harbour. OSM pier polygons and breakwater centreline."""
    from shapely.geometry import LineString, Polygon,box
    from extract import proj
    e,n=REGIONS['victoria']
    seen=set()
    floats=[]
    wall=[]
    light=None
    focal=box(-1380,-795,-310,-98)
    def points(a):
        return [[round(x,2),round(y,2)] for x,y in a]
    for key in ['ogden','victoria','james']:
        tree=ET.parse(root/(key+'.osm'))
        nodes={}
        for node in tree.iter('node'):
            x,y=proj(float(node.get('lon')),float(node.get('lat')))
            u,w=nodes[node.get('id')]=(x-e,n-y)
            if -1740<u<-1720 and 840<w<860 and any(t.get('v')=='lighthouse' for t in node.iter('tag')):
                light=points([[u,w]])[0]
        for way in tree.iter('way'):
            uid=way.get('id')
            if uid in seen:continue
            seen.add(uid)
            tag={t.get('k'):t.get('v') for t in way.iter('tag')}
            if uid=='169019359':
                wall=points([nodes[k.get('ref')] for k in way.iter('nd')])
                continue
            if tag.get('man_made')!='pier':continue
            p=[nodes[k.get('ref')] for k in way.iter('nd')]
            if len(p)<2:continue
            a=LineString(p)
            if not focal.contains(a) or a.length<6:continue
            if len(p)>3 and p[0]==p[-1]:
                a=Polygon(p).buffer(0)
                if a.geom_type!='Polygon' or a.is_empty:continue
                floats.append([1,points(a.simplify(.36).exterior.coords[:-1])])
            else:
                floats.append([0,points(a.simplify(.35).coords)])
    assert len(wall)>4 and light and floats
    obj=dict(wall=wall,light=light,piers=floats)
    print('Ogden Point',light,len(floats),'nearby docks')
    Path('dist/pacific-ogden.js').write_text('// Breakwater and marina outlines © OpenStreetMap contributors, ODbL 1.0.\nconst bcOgden='+json.dumps(obj,separators=(',',':'))+';\n')

if __name__=='__main__' and (len(sys.argv)<3 or sys.argv[2]=='ogden'):
    outer_harbour(Path(sys.argv[1]))

