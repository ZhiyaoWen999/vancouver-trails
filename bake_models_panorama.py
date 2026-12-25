"""Headless Blender 3.6 baker for Panorama Ridge fractured volcanic/granite rocks."""
import bmesh, bpy, math, os, random, struct, zlib, base64, json
from math import sqrt
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)

def build_rocks():
    def fractured_stone(cx, y0, cz, rx, ry, rz, seed, cuts=8,
                        base_rgb=(104, 92, 78), top_tint=(172, 148, 118)):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
        rng = random.Random(seed)
        u = rng.uniform
        lean, skew, twist = u(-.32, .32), u(-.18, .18), u(-.16, .16)
        for v in bm.verts:
            x, y, z = v.co
            a = twist * y
            c, s = math.cos(a), math.sin(a)
            v.co = (rx*(x*c-z*s+lean*y), ry*y, rz*(z*c+x*s+skew*y))
        for i in range(cuts):
            a = (i + u(-.32, .32)) * math.tau / max(1, cuts-2)
            n = Vector((math.cos(a), u(-.85, .85), math.sin(a))).normalized()
            if i < 2:
                n = Vector((0, 1 if i == 0 else -1, 0))
            normal = Vector((n.x/rx, n.y/ry, n.z/rz)).normalized()
            d = max(v.co.dot(normal) for v in bm.verts) * u(.62, .84)
            geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
            bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6, plane_co=normal*d,
                                   plane_no=normal, clear_outer=True, use_snap_center=False)
            rim = [e for e in bm.edges if e.is_boundary]
            if rim:
                bmesh.ops.holes_fill(bm, edges=rim, sides=0)
        lo = [min(v.co[k] for v in bm.verts) for k in range(3)]
        hi = [max(v.co[k] for v in bm.verts) for k in range(3)]
        for v in bm.verts:
            x, y, z = [(v.co[k]-lo[k])/max(1e-5, hi[k]-lo[k]) for k in range(3)]
            v.co = (cx+rx*(2*x-1), y0+2*ry*y, cz+rz*(2*z-1))
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.normal_update()
        faces = []
        for f in bm.faces:
            ny = f.normal.y
            t, ao = .78*max(0, ny)**1.3, 1+.44*min(0, ny)
            warm = u(-8, 12)
            rgb = tuple(max(0, min(255, round((b+(h-b)*t+(warm if k==0 else warm*0.55 if k==1 else -warm*0.25))*ao)))
                        for k, (b, h) in enumerate(zip(base_rgb, top_tint)))
            faces.append(([tuple(v.co) for v in f.verts], rgb, tuple(f.normal)))
        bm.free()
        return faces
    ridge, talus, cairn = [], [], []
    for i, p in enumerate([(-.12,-.16,0,.72,1.02,.52),(-.78,-.14,.08,.48,.62,.44),
                           (.68,-.14,-.08,.58,.48,.46),(-.42,-.10,.46,.42,.28,.32),
                           (.38,-.10,.44,.36,.22,.28)]):
        ridge.extend(fractured_stone(*p, 107+i, cuts=10))
    for i, p in enumerate([(-.46,-.12,.04,.46,.31,.36),(.31,-.10,-.20,.37,.25,.30),
                           (.68,-.09,.25,.28,.19,.23),(-.15,-.08,.45,.24,.16,.21),
                           (.24,-.07,.43,.18,.13,.16),(-.82,-.06,-.35,.13,.11,.11)]):
        talus.extend(fractured_stone(*p, 211+i, cuts=8, base_rgb=(98,87,74), top_tint=(162,138,108)))
    rng, y = random.Random(391), 0.0
    for i in range(11):
        r = .34 - .022*i
        h = (.168 - .0085*i) * 1.35 / 1.3475
        x, z = rng.uniform(-.035, .035), rng.uniform(-.028, .028)
        cairn.extend(fractured_stone(x, y, z, r, h/2, r*rng.uniform(.74, .94),
                                     401+i, cuts=9, base_rgb=(112,102,90), top_tint=(174,158,136)))
        y += h * 0.94
    return {'ridge_outcrop': ridge, 'talus_cluster': talus, 'summit_cairn': cairn}

buf, meta = bytearray(), {}
for m_name, faces in build_rocks().items():
    max_coord = max(0.01, max(abs(c) for vs, _, _ in faces for p in vs for c in p))
    scale = max_coord / 32000.0
    V, idx = [], []
    bounds = [1e9,1e9,1e9,-1e9,-1e9,-1e9]
    for vs, (r, g, b), (nx, ny, nz) in faces:
        nl = max(1e-4, sqrt(nx*nx+ny*ny+nz*nz)); nx, ny, nz = nx/nl, ny/nl, nz/nl
        for px, py, pz in vs:
            bounds = [min(bounds[0],px),min(bounds[1],py),min(bounds[2],pz),max(bounds[3],px),max(bounds[4],py),max(bounds[5],pz)]
            V.append((max(-32767,min(32767,round(px/scale))), max(-32767,min(32767,round(py/scale))),
                      max(-32767,min(32767,round(pz/scale))), max(-127,min(127,round(nx*127))),
                      max(-127,min(127,round(ny*127))), max(-127,min(127,round(nz*127))), r, g, b))
            idx.append(len(V)-1)
    v_off = len(buf)
    for vi in V: buf.extend(struct.pack('<hhhbbbBBBx', *vi))
    if len(buf)%4: buf.extend(b'\x00'*(4-len(buf)%4))
    i_off, use32 = len(buf), len(V) > 65535
    for ii in idx: buf.extend(struct.pack('<I' if use32 else '<H', ii))
    if len(buf)%4: buf.extend(b'\x00'*(4-len(buf)%4))
    meta[m_name] = {'vOff':v_off,'vCnt':len(V),'iOff':i_off,'iCnt':len(idx),'scale':round(scale,8),'u32':use32,'bounds':[round(x,2) for x in bounds]}
    print(f"Model {m_name:15s}: verts={len(V):5d}, tris={len(idx)//3:5d}, bounds={[round(x,2) for x in bounds]}")

comp = base64.b64encode(zlib.compress(bytes(buf), 9)).decode('ascii')
js = f"""// Auto-generated by Blender 3.6 bake_models_panorama.py
export const panoramaModelsMeta = {json.dumps(meta, separators=(',', ':'))};
const panoramaModelsBin = "{comp}";
let _cached = null;
export async function loadPanoramaModels(T) {{
  if (_cached) return _cached;
  const bin = Uint8Array.from(atob(panoramaModelsBin), c => c.charCodeAt(0));
  const ab = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
  const dv = new DataView(ab), out = {{}};
  for (const [name, m] of Object.entries(panoramaModelsMeta)) {{
    const pos = new Float32Array(m.vCnt*3), norm = new Float32Array(m.vCnt*3), tint = new Float32Array(m.vCnt*3), uv = new Float32Array(m.vCnt*2);
    for (let i = 0; i < m.vCnt; i++) {{
      const o = m.vOff + i * 13;
      const px = dv.getInt16(o,true)*m.scale, py = dv.getInt16(o+2,true)*m.scale, pz = dv.getInt16(o+4,true)*m.scale;
      pos[i*3]=px; pos[i*3+1]=py; pos[i*3+2]=pz;
      norm[i*3]=dv.getInt8(o+6)/127; norm[i*3+1]=dv.getInt8(o+7)/127; norm[i*3+2]=dv.getInt8(o+8)/127;
      tint[i*3]=dv.getUint8(o+9)/255; tint[i*3+1]=dv.getUint8(o+10)/255; tint[i*3+2]=dv.getUint8(o+11)/255;
      uv[i*2]=(px+pz)*0.4; uv[i*2+1]=py*0.4;
    }}
    const ix = m.u32 ? new Uint32Array(ab,m.iOff,m.iCnt) : new Uint16Array(ab,m.iOff,m.iCnt);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos,3)); geo.setAttribute('normal', new T.BufferAttribute(norm,3));
    geo.setAttribute('tint', new T.BufferAttribute(tint,3)); geo.setAttribute('uv', new T.BufferAttribute(uv,2));
    geo.setIndex(new T.BufferAttribute(ix.slice(),1)); geo.computeBoundingSphere(); out[name] = geo;
  }}
  _cached = out; return out;
}}
"""
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist', 'models-panorama.js')
with open(out_path, 'w', encoding='utf-8') as f: f.write(js)
print(f"Wrote {out_path}: {len(js):,} bytes (raw={len(buf):,} bytes)")
