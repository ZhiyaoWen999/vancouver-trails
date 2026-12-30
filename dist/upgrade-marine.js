// In-place high-fidelity upgrades for Marine scenes: stanley (01), bay (07), cove (03).
// Concatenated into 'trail-engine' by build.cjs — plain top-level functions, no ES import/export.

function upgradeStanley({ world, U, fleet, sea = -1.8, survey, mat, Batch, T, mktModels }) {
  if (fleet && mktModels && mktModels.sailboat) {
    // market sailboat bow is -Z; boats() vessels face +X so rotateY(-PI/2) aligns heading
    const sailGeo = mktModels.sailboat.clone();
    sailGeo.rotateY(-PI * 0.5);
    sailGeo.computeBoundingSphere();
    const objMat = mat(U, 'OBJECT', true);
    for (const item of fleet) {
      if (item.kind === 'sail') {
        item.mesh.geometry = sailGeo;
        item.mesh.material = objMat;
        item.mesh.userData.noBake = true;
      } else if (item.kind === 'freighter') {
        const g = new Batch(), steel = 0x3b454b, cream = 0xede6d5, dk = 0x262e33, crane = 0xd9a128;
        // 3 beveled deck cargo cranes (midship gaps + forward mast bay)
        for (const cx of [-21.8, 16.2, 52.4]) {
          const cz = cx > 40 ? 0 : 9.95;
          const tz = cz > 0 ? cz - 4.2 : 0;
          g.rod([cx, 9.0, cz], [cx, 17.6, cz], 0.85, crane, 0.68, 10, true);
          g.box(cx, 18.6, cz, 2.3, 2.1, 2.1, crane);
          g.box(cx + 0.85, 19.0, cz - (cz > 0 ? 0.55 : -0.75), 0.95, 0.95, 0.85, 0x22465e);
          g.rod([cx + 0.75, 19.4, cz], [cx + 12.6, 26.8, tz], 0.36, 0xb88618, 0.24, 8, true);
          g.rod([cx + 12.6, 26.8, tz], [cx + 12.6, 20.6, tz], 0.05, dk, 0.05, 5);
          g.box(cx + 12.6, 20.2, tz, 0.7, 0.9, 0.5, dk);
          g.rod([cx - 0.6, 19.8, cz], [cx + 12.6, 26.8, tz], 0.06, steel, 0.06, 5);
        }
        // Bridge wing radar scanner, twin satcom radomes & navigation wings
        g.box(-51, 34.15, 0, 0.55, 0.42, 4.4, cream);
        g.rod([-51, 33.4, 0], [-51, 34.1, 0], 0.24, steel, 0.22, 8, true);
        for (const s of [-1, 1]) {
          g.rod([-51, 26.0, s * 4.6], [-51, 27.6, s * 4.6], 0.32, cream, 0.22, 8);
          g.box(-51, 28.05, s * 4.6, 1.65, 1.45, 1.65, cream);
          g.box(-51, 24.4, s * 10.2, 5.2, 1.25, 2.2, 0x52646b);
          // Lifeboat davit A-frames cradling the orange rescue craft
          for (const dx of [-60.3, -55.7]) {
            g.rod([dx, 12.5, s * 8.1], [dx, 16.4, s * 9.5], 0.14, cream, 0.11, 6);
            g.rod([dx, 16.4, s * 9.5], [dx, 15.2, s * 9.5], 0.06, dk, 0.06, 5);
          }
          // Vertical container cell lashing lock-bars along outer deck edge
          for (let i = 0; i < 12; i++) {
            const bx = -37 + i * 7.6;
            const topY = 9.0 + (i % 5 === 2 ? 2 : 3) * 2.94;
            g.rod([bx - 3.68, 9.0, s * 9.22], [bx - 3.68, topY, s * 9.22], 0.08, dk, 0.08, 4);
            g.rod([bx + 3.68, 9.0, s * 9.22], [bx + 3.68, topY, s * 9.22], 0.08, dk, 0.08, 4);
          }
        }
        const detailMesh = g.bake(item.mesh, objMat);
        if (detailMesh) detailMesh.userData.noBake = true;
      }
    }
  }
  // Lions Gate Bridge tower portal arch bracing & cable saddle housings
  if (world && survey && survey.anchor) {
    const g = new Batch(), W = 472, green = 0x38746a, edge = 0x91bca0, deep = 0x1a3e36, bronze = 0x8f7a52;
    const [towerX, towerT, angle] = survey.anchor, rot = -angle, origin = [towerX, sea, -towerT];
    const P = (t, h, d = 0) => [origin[0] + t * cos(rot) - d * sin(rot), h + sea, origin[2] + t * sin(rot) + d * cos(rot)];
    const legD = (h, s) => s * (12.3 - 4.0 * ((h - 12) / 98));
    for (const t of [0, W]) {
      // Art Deco portal arch knees under major cross-struts
      for (const hTop of [31, 58, 80, 96, 109]) {
        const span = Math.abs(legD(hTop, 1));
        for (const s of [-1, 1]) {
          for (let k = 0; k < 5; k++) {
            const u0 = k / 5, u1 = (k + 1) / 5;
            const d0 = s * (span * 0.94 - u0 * span * 0.62);
            const d1 = s * (span * 0.94 - u1 * span * 0.62);
            const y0 = hTop - 6.8 * (1 - u0) * (1 - u0) - 0.5;
            const y1 = hTop - 6.8 * (1 - u1) * (1 - u1) - 0.5;
            g.rod(P(t, y0, d0), P(t, y1, d1), 0.68, green, 0.68, 6);
          }
          g.box(...P(t, hTop + 0.95, s * span * 0.52), 2.4, 0.36, 1.8, edge, rot);
        }
      }
      // Riveted cable saddle housings & maintenance catwalk crowns
      for (const s of [-1, 1]) {
        g.box(...P(t, 111.6, s * 8.3), 7.6, 2.5, 4.8, deep, rot);
        g.box(...P(t, 113.1, s * 8.3), 6.2, 1.2, 3.2, bronze, rot);
        g.rod(P(t - 3.6, 112.1, s * 8.3), P(t + 3.6, 112.1, s * 8.3), 0.92, green, 0.92, 10);
        g.box(...P(t, 12.6, s * 12.3), 10.6, 1.2, 9.5, deep, rot);
      }
      g.box(...P(t, 109.8, 0), 4.6, 0.45, 16.4, edge, rot);
    }
    const bridgeExtra = g.bake(world, mat(U, 'METAL', true));
    if (bridgeExtra) bridgeExtra.userData.noBake = true;
  }
}

async function upgradeBay(ctx) {
  const { decor, U, ground, waterY, solids, stone, logs, animations, setMoving, R, pick, T, mat, Batch, firTree, getSeed, setSeed } = ctx;
  const [mkt, mar] = await Promise.all([
    ctx.mktModels ? Promise.resolve(ctx.mktModels) : loadMarketModels(T),
    ctx.marModels ? Promise.resolve(ctx.marModels) : loadMarineModels(T),
  ]);
  const boatMat = mat(U, 'OBJECT', true);
  // 1) Exact 14 sailboat PRNG calls matching original visit.js bay block
  for (let i = 0; i < 14; i++) {
    const sx = R(-318, -86), sz = R(-214, 174), sr = R(-2.5, 2.5);
    const sb = new T.Mesh(mkt.sailboat, boatMat);
    sb.userData.noBake = true;
    sb.userData.sailingLight=true;
    sb.position.set(sx, waterY + 0.04, sz);
    sb.rotation.y = sr;
    decor.add(sb);
    animations.push(t => sb.rotation.z = 0.05 * sin(t + sr));
  }
  // 2) Consume exact 7 * 8 * 6 = 336 PRNG calls of original flat slate Inukshuk
  const iy = ground(0, 0);
  for (let k = 0; k < 336; k++) R(0, 1);
  // 3) Exact 34 driftwood logs & 15 firTree calls untouched
  const drift = [];
  for (let i = 0; i < 34; i++) {
    const z = R(-176, -18), x = R(12, 29), y = ground(x, z), len = R(2, 5);
    drift.push([x, y, z, len]);
  }
  for (let i = 0; i < 15; i++) {
    firTree(57 + R(-3, 7), ground(56, i * 10 - 135), i * 10 - 135, R(9, 17), false);
  }
  // 4) Extra static architecture & Blender Inukshuk inside savedSeed
  const savedSeed = getSeed ? getSeed() : null;
  const archBatch = new Batch();
  if (mar && mar.inukshuk_monument) {
    archBatch.addGeometry(mar.inukshuk_monument, 0, iy, 0, 0, 1, 1, 1);
  }
  // Waterfront granite seawall coping along the backshore promenade (x~35..38, z=-124..8)
  for (let z = -124; z <= 4; z += 6.0) {
    const x = 35.5 + 1.1 * sin(z * 0.032);
    const y0 = ground(x, z);
    if (Number.isFinite(y0) && y0 > waterY + 0.9) {
      stone.box(x, y0 + 0.14, z, 1.35, 0.68, 6.18, 0x8d887e);
      stone.box(x - 0.12, y0 + 0.56, z, 1.56, 0.22, 6.22, 0xa8a399);
    }
  }
  // Cedar park benches facing English Bay sunset (-X) along the seawall walk
  for (const bz of [-96, -70, -44, -18, 2]) {
    const bx = 33.4 + 1.1 * sin(bz * 0.032), by = ground(bx, bz);
    if (!Number.isFinite(by) || by < waterY + 1.0) continue;
    for (const dz of [-0.82, 0.82]) {
      solids.box(bx, by + 0.24, bz + dz, 0.54, 0.48, 0.11, 0x263434);
      solids.box(bx + 0.24, by + 0.64, bz + dz, 0.09, 0.66, 0.10, 0x263434);
    }
    for (let k = 0; k < 4; k++) solids.box(bx - 0.19 + k * 0.125, by + 0.49, bz, 0.10, 0.06, 2.05, 0x9b6639);
    for (let k = 0; k < 3; k++) solids.box(bx + 0.21, by + 0.64 + k * 0.125, bz, 0.055, 0.10, 2.05, 0xac7946);
  }
  // Separate a pair of overlapping placements. Seating coordinates are
  // taken from the final bent log, rather than from an estimated height.
  drift[14]=[14.35,ground(14.35,-35.78),-35.78,3.72];
  bayCedar(drift,ground,decor,U,ctx.beachSeats);
  festivalPicnics(ctx);
  archBatch.bake(decor, mat(U, 'OBJECT', true));
  if (setSeed && savedSeed !== null) setSeed(savedSeed);
  // 5) Blender 3.6 DHC-2 Beaver floatplane on exact original flight/landing trajectory
  const mv = new T.Mesh(mar.beaver_plane, boatMat);
  mv.userData.noBake = true;
  mv.scale.setScalar(1.5);
  decor.add(mv);
  setMoving(mv);
  animations.push((t, s) => {
    const q = (s.special ? s.eventTime : t + 7) % 24;
    mv.position.set(-76 - 8 * sin(q * 0.32), 3.4 + 23 * (1 - ease(1, 10, q)) + 35 * ease(16, 24, q), -91 + q * 9.6);
    mv.rotation.y = PI;
    mv.rotation.z = 0.06 * sin(t * 2);
  });
}

async function upgradeCove(ctx) {
  const { decor, U, ground, waterY, logs, animations, setMoving, R, T, mat, Batch, hash, getSeed, setSeed, buildHills } = ctx;
  const [mkt, mar] = await Promise.all([
    ctx.mktModels ? Promise.resolve(ctx.mktModels) : loadMarketModels(T),
    ctx.marModels ? Promise.resolve(ctx.marModels) : loadMarineModels(T),
  ]);
  const boatMat = mat(U, 'OBJECT', true);
  // 1) Exact 11 sailboat PRNG calls matching original visit.js cove block
  for (let j = 0; j < 11; j++) {
    const sx = R(-223, 248), sz = R(175, 349), sr = R(-2.5, 2.5);
    if (j===1 || j===4 || j===6 || j===8) continue;
    const sb = new T.Mesh(mkt.sailboat, boatMat);
    sb.scale.setScalar(.61+.34*hash(sx,sz));
    sb.userData.noBake = true;
    sb.userData.sailingLight=true;
    sb.position.set(sx+44*sin(j*4.37), waterY + 0.04, sz+30*hash(sx+3,sz));
    sb.rotation.y = sr;
    decor.add(sb);
    animations.push(t => sb.rotation.z = 0.05 * sin(t + sr));
  }
  // The shoreline across Indian Arm is on a separate survey and random seed.
  if (buildHills) await buildHills();
  // 3) Save PRNG seed: add mooring dolphin clusters & cedar kayak launch float near shoreline
  const savedSeed = getSeed ? getSeed() : null;
  const archBatch = new Batch();
  if (mkt && mkt.dolphin_piles) {
    for (const [dx, dz] of [[-36, 134], [-22, 139], [-2, 139], [28, 132], [44, 126]]) {
      archBatch.addGeometry(mkt.dolphin_piles, dx, waterY, dz, R(0, TAU), 0.9, 0.9, 0.9);
    }
  }
  // Low-profile cedar kayak launch float at (-12, waterY, 136) with gangway toward shore
  const fx = -12, fz = 136;
  archBatch.box(fx, waterY + 0.16, fz, 14.0, 0.30, 3.2, 0x866849);
  archBatch.box(fx, waterY + 0.02, fz, 14.2, 0.18, 3.4, 0x2c3436);
  archBatch.box(fx - 4.8, waterY + 0.24, fz + 2.45, 4.4, 0.18, 1.8, 0x765a3f);
  for (let k = -3; k <= 3; k++) {
    archBatch.box(fx + k * 2.1, waterY + 0.36, fz + 1.52, 0.22, 0.14, 0.18, 0x262e30);
    archBatch.box(fx + k * 2.1, waterY + 0.36, fz - 1.52, 0.22, 0.14, 0.18, 0x262e30);
  }
  for (const bx of [fx - 6.6, fx + 6.6]) {
    archBatch.rod([bx, waterY - 0.8, fz - 1.4], [bx, waterY + 1.05, fz - 1.4], 0.16, 0x453b31, 0.15, 8, true);
    archBatch.box(bx, waterY + 1.08, fz - 1.4, 0.36, 0.12, 0.36, 0xd8a12d);
  }
  const sy = ground(fx, 124);
  if (Number.isFinite(sy) && sy > waterY + 0.3 && sy < waterY + 8) {
    logs.rod([fx - 0.85, sy + 0.2, 124], [fx - 0.85, waterY + 0.32, fz - 1.5], 0.11, 0x6f573f, 0.11, 6);
    logs.rod([fx + 0.85, sy + 0.2, 124], [fx + 0.85, waterY + 0.32, fz - 1.5], 0.11, 0x6f573f, 0.11, 6);
    archBatch.quad([fx - 0.9, sy + 0.24, 124], [fx + 0.9, sy + 0.24, 124], [fx + 0.9, waterY + 0.34, fz - 1.5], [fx - 0.9, waterY + 0.34, fz - 1.5], 0x8f7152);
  }
  archBatch.bake(decor, boatMat);
  if (setSeed && savedSeed !== null) setSeed(savedSeed);
  // 4) Blender 3.6 lofted touring sea kayak + exact original paddle, spray & animation
  const mv = new T.Mesh(mar.sea_kayak, boatMat);
  mv.userData.noBake = true;
  decor.add(mv);
  setMoving(mv);
  const paddle = new Batch();
  paddle.rod([-1, 0, 0], [1, 0, 0], 0.017, 0x262d30, 0.017, 10, true);
  for (const k of [-1, 1]) {
    paddle.rod([0.285 * k, 0, 0], [0.407 * k, 0, 0], 0.022, 0x161e1d, 0.022, 9, true);
    paddle.rod([0.644 * k, 0, 0], [0.661 * k, 0, 0], 0.041, 0x2f393b, 0.041, 12, true);
    const shape = [[0.746, 0.023], [0.81, 0.055], [0.976, 0.087], [1.142, 0.09], [1.205, 0.065], [1.232, 0.025]];
    for (let i = 1; i < shape.length; i++) {
      const [a, l] = shape[i - 1], [b, r] = shape[i];
      for (const f of [-1, 1]) {
        const pt = (x, y, z) => [k * x, y, k * z];
        paddle.quad(pt(a, 0.022, 0), pt(b, 0.022, 0), pt(b, 0, r * f), pt(a, 0, l * f), i === 4 ? 0xf9bc51 : 0xc2672b, 0x934124);
      }
    }
  }
  const bar = paddle.bake(decor, boatMat);
  if (bar) bar.userData.noBake = true;
  const drops = new T.BufferGeometry(), scatter = new Float32Array(38 * 3);
  drops.setAttribute('position', new T.BufferAttribute(scatter, 3).setUsage(T.DynamicDrawUsage));
  const spray = new T.Points(drops, new T.PointsMaterial({ size: 0.009, color: 0xd2f4fa, transparent: true, opacity: 0.74, depthWrite: false }));
  spray.frustumCulled = false; spray.renderOrder = 19; spray.userData.noBake = true; decor.add(spray);
  animations.push((t, s) => {
    const tm = s.eventTime, th = 0.16 * tm, phase = 2.9 * tm, stroke = Math.floor(phase / PI - 0.5), age = (phase - PI * (stroke + 0.5)) / 2.9;
    mv.position.set(12 + 18 * (1 - cos(th)), waterY + 0.037 * sin(3 * t), 230 + 18 * sin(th));
    mv.rotation.order = 'YXZ'; mv.rotation.y = PI + th; mv.rotation.x = 0.012 * sin(t * 1.87);
    mv.rotation.z = 0.021 * sin(phase - 0.29) + 0.013 * sin(t * 2.1);
    const reach = 0.23 + 0.07 * cos(phase * 2);
    if (bar) {
      bar.position.copy(mv.position); bar.position.y += 0.55; bar.position.x += reach * sin(th); bar.position.z += reach * cos(th);
      bar.rotation.order = 'YXZ'; bar.rotation.y = mv.rotation.y - 0.32 * cos(phase); bar.rotation.z = 0.63 * sin(phase); bar.visible = !!s.special;
    }
    spray.visible = !!s.special && stroke >= 0 && age < 0.6;
    if (!spray.visible) return;
    const h = 0.16 * (tm - age), sg = stroke % 2 === 0 ? -1 : 1;
    for (let j = 0; j < 38; j++) {
      const u = age - hash(j, 301) * 0.11, r = sg * (0.935 + hash(j, 2) * 0.092 + u * hash(j, 89) * 0.92);
      const advance = 0.16 - u * (0.3 + hash(j, 1) * 1.01);
      scatter[j * 3] = 12 + 18 * (1 - cos(h)) - r * cos(h) + advance * sin(h);
      scatter[j * 3 + 1] = waterY + u * (0.65 + hash(j, 41) * 1.51) - 4.905 * u * u;
      scatter[j * 3 + 2] = 230 + 18 * sin(h) + r * sin(h) + advance * cos(h);
    }
    drops.attributes.position.needsUpdate = true;
  });
}

// Weathered western red cedar on the sand, with fractured end-grain and
// contact shadows following the same measured beach surface as the log.
function bayCedar(drift,ground,decor,U,seats){
 const wood=new Batch(),chips=new Batch(),r=habitatRandom(260259);
 const shadows=[];
 for(let j=0;j<drift.length;j++){
   let [x,y,z,len]=drift[j];
   const phase=r(0,TAU),tilt=r(-.26,.28),rad=r(.169,.33);
   const bark=blend(0x78624b,0xc0ae8d,r(.08,.87));
   const C=t=>{
     const u=x+tilt*len*t+.08*sin(PI*t),w=z+len*t;
     return [u,mix(y,ground(x+tilt*len,z+len),t)+.76*rad+.048*sin(PI*t),w]
   };
   const rib=(a,t,f=1)=>{
     const [x,y,z]=C(t);
     const edge=1.+.067*cos(3*a+phase)+.1*sin(5*a+.9*t+phase)+.065*cos(11*a+phase);
     const b=f*rad*edge*(1-.19*t+.19*(1.-ease(0,.129,t)));
     const split=(.027+.056*sin(4*a+phase)+.028*cos(a*8.))*(ease(.88,1,t)-1+ease(0,.15,t));
     return [x+b*cos(a),y+b*sin(a),z+split-tilt*b*cos(a)]
   };
   const occupied=j===15?[.57]:j===0||j===9?[.31,.67]:[];
   if(occupied.length){
     for(const t of occupied){
       const [X,Y,Z]=rib(PI*.5,t);
       seats.push({x:X-.046,y:Y,z:Z,yaw:-1.46+tilt*.54+(t-.5)*.42});
     }
   }
   const n=27;
   for(let i=0;i<n;i++){
     const a=TAU*i/n,b=TAU*(i+1)/n;
     const c=shade(bark,r(.65,1.13));
     for(let k=0;k<11;k++){
       const t=k/11,v=(k+1)/11;
       const col=shade(c,.84+.12*cos(a)+.18*sin(a)+r(-.05,.05));
       wood.quad(rib(a,t),rib(b,t),rib(b,v),rib(a,v),col,shade(col,r(.914,1.09)))
     }
     for(const f of [0,1]){
       const u=rib(a,f),v=rib(b,f),o=C(f);
       const cut=shade(0xac8157,r(.8,1.12));
       const E=(p,h)=>p.map((s,e)=>mix(o[e],s,h));
       for(let k=0;k<5;k++){
         const radius=1-k*.195;
         wood.quad(E(u,radius),E(v,radius),E(v,radius-.195),E(u,radius-.195),shade(cut,k===0?.63:.87),cut)
       }
       if(i%7===0)wood.tri(u,E(v,.86),o,0x422d20)
     }
   }
   for(let k=0;k<(j%3===0?5:2);k++){
     const a=r(.25,2.79),t=r(.08,.91),p=rib(a,t),v=r(.075,.29);
     const width=rad*r(.139,.31);
     // A broken limb must not cross a seated visitor's back or elbow.
     if(occupied.some(s=>abs(s-t)*len<.49))continue;
     wood.rod(p,[p[0]+cos(a)*v,p[1]+sin(a)*v,p[2]-v*.48],width,shade(bark,.74),.025,5,true)
   }
   shadows.push([x,z,tilt*len,len]);
   for(let k=0;k<25;k++){
     const s=r(-.25,1.32),u=x+s*tilt*len+r(-1.35,1.4),v=z+s*len,w=r(.015,.105);
     const c=blend(0x52483e,0xaf9c74,r()),h=ground(u,v);
     chips.rod([u,h+.003,v],[u+w,h+.006,v+w*r(-.75,.32)],w*.19,c,.003,4)
   }
 }
 // Store a small world-space shadow and footprint field. It remains fixed
 // while walking and is released with this visit.
 const size=1024,c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,size,size);
 g.setTransform(size/52,0,0,-size/184,0,0);
 g.lineCap='round';
 for(const [x,z,w,d] of shadows)for(const [line,alpha,shift] of [[1.87,.115,.32],[1.09,.18,.14],[.66,.42,0],[.44,.42,0]]){
   g.beginPath();g.moveTo(x-shift,z);g.lineTo(x+w-shift,z+d);
   g.lineWidth=line;g.strokeStyle='rgba(0,0,0,'+alpha+')';g.stroke()
 }
 for(let j=0;j<10;j++){
   let x=r(11,29),z=r(-94,-10),a=r(-.63,.59);
   for(let i=0;i<27;i++){
     a+=r(-.084,.084);x+=sin(a)*.63;z+=cos(a)*.63;
     g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x+(i%2?.096:-.096),z,.063,.138,-a,0,TAU);g.fill()
   }
 }
 const map=new T.CanvasTexture(c);map.flipY=false;
 U.shorePrints=uniform(map);
 wood.bake(decor,mat(U,'BARK',true));chips.bake(decor,mat(U,'OBJECT',true));
}

// Small pools of portable light among the logs. The blanket follows the
// beach grade and the same lamp positions light the sand and the crowd.
function festivalPicnics({U,decor,ground,solids}){
 const blankets=new Batch(),lantern=new Batch(),glows=new Batch();
 const bronze=0x554a39,ivory=0xede1bd;
 for(const [i,p] of U.bayLamps.value.entries()){
   const {x,y,z}=p,a=1.09-1.17*i;
   const pt=(u,v,h)=>{
     const X=x+u*cos(a)-v*sin(a),Z=z+u*sin(a)+v*cos(a);
     return [X,ground(X,Z)+h,Z]
   };
   const cloth=(i%2===1?0x984632:0x365566);
   const corner=(j,k)=>{
     const u=j/24,v=k/18;
     return pt(2.13*u-.17+.019*cos(19*v),1.43*v-.21+.033*sin(13*u),.018+.011*abs(sin(17.*v+2.*sin(15.*u)))+.009*abs(sin(27.*u+v)))
   };
   for(let j=0;j<24;j++)for(let k=0;k<18;k++){
     const tint=(k===1||k===16||j===1||j===22)?ivory:shade(cloth,(j%5===0?.8:1)*(k%5===0?.79:1));
     blankets.quad(corner(j,k),corner(j+1,k),corner(j+1,k+1),corner(j,k+1),tint)
   }
   for(let j=0;j<25;j++){
     for(const k of [0,18]){
       const start=corner(j,k),end=pt(j/24*2.13-.17,k===0?-.289:1.299,.026);
       solids.rod(start,end,.011,ivory,.004,3);
     }
   }
   // Enamel cups, a vacuum flask and a canvas bag with a webbing handle.
   const cup=(u,v,h,r,c)=>{
     const bottom=pt(u,v,.025),top=pt(u,v,h);
     solids.rod(bottom,top,r*.88,c,r,10,true);
     solids.rod(top,pt(u,v,h+.014),r*1.04,ivory,r,10,true);
     solids.rod(pt(u,v,h+.014),pt(u,v,h+.016),r*.86,0x372c22,r*.86,10,true)
   };
   cup(.32,.47,.178,.052,0xf2dfb7);cup(.64,.28,.17,.049,0x4b8b8a);cup(.452,.68,.361,.071,0x617e75);
   solids.box(...pt(1.61,.22,.208),.4,.36,.31,0x937f59,a);
   solids.box(...pt(1.61,.22,.377),.424,.071,.32,0x4d5543,a);
   for(const u of [1.5,1.72])solids.box(...pt(u,.22,.426),.024,.111,.023,bronze,a);
   solids.box(...pt(1.61,.22,.481),.241,.022,.024,bronze,a);
   for(const h of [-.111,.121])solids.rod([x,y+h-(h<0?.067:.04),z],[x,y+h+.022,z],.102,bronze,.092,11,true);
   lantern.rod([x,y-.092,z],[x,y+.091,z],.069,0xfffbdb,.072,12,true);
   for(const s of [-1,1])solids.rod([x+s*.081,y-.147,z],[x+s*.081,y+.132,z],.007,bronze,.007,4);
   for(let k=0;k<13;k++){
     const loop=j=>[x+.073*cos(PI*j/13),y+.142+.092*sin(PI*j/13),z];
     solids.rod(loop(k),loop(k+1),.005,bronze,.005,4)
   }
   glows.quad(p.toArray(),p.toArray(),p.toArray(),p.toArray(),0xffb552);
 }
 blankets.bake(decor,mat(U,'BOTANIC',true));
 lantern.bake(decor,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:worldVert,fragmentShader:GLSL+`
   void main(){gl_FragColor=vec4(mix(vec3(.76,.72,.61),vec3(2.33,1.29,.458),max(.28*lightMix,night)),1.);}
 `}));
 harbourLightHalo(glows,decor,U,.85,.134);
}

// Each entry is a point expanded into a camera-facing quad. One batch
// supplies all the lanterns on a beach or along the length of a pier.
function harbourLightHalo(glows,decor,U,size,offset){
 const aura=glows.bake(decor,new T.ShaderMaterial({
   uniforms:{night:U.night,lightMix:U.lightMix,radius:uniform(size),lift:uniform(offset)},
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:`varying vec2 q;uniform float radius,lift;void main(){
     q=2.*uv-1.;vec4 p=viewMatrix*vec4(position,1.);p.z+=lift;p.xy+=q*radius;gl_Position=projectionMatrix*p;
   }`,
   fragmentShader:`varying vec2 q;uniform float night,lightMix;void main(){
     float r=length(q);float a=(.61*exp(-r*8.)+.102*exp(-r*3.))*(1.-smoothstep(.67,1.,r));
     gl_FragColor=vec4(1.,.54,.218,a*(night+.24*lightMix));
   }`}));
 aura.renderOrder=20;aura.userData.noBake=true;
}
