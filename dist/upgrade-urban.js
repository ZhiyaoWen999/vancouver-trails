// In-place upgrades for Vancouver urban landmarks & first-person Mobi bike overlay.
// Concatenated into 'trail-engine' by build.cjs — plain top-level functions, no ES import/export.

const _urbanOff = () => typeof location !== 'undefined' && location.search.includes('base=1');

function _makeGlowPoints(T, U, positions, colors, sizes, dim = 0.08, pulse = 0.0) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('aColor', new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new T.Float32BufferAttribute(sizes, 1));
  const matP = new T.ShaderMaterial({
    uniforms: { night: U.night, lightMix: U.lightMix, timeWind: U.timeWind, dim: { value: dim }, pulse: { value: pulse } },
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 aColor; attribute float aSize; varying vec3 vCol; varying float vIdx;
      uniform float timeWind, pulse;
      void main() {
        vCol = aColor; vIdx = position.x * 0.13 + position.y * 0.21 + position.z * 0.09;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float w = 1.0 + pulse * sin(timeWind * 1.4 + vIdx);
        gl_PointSize = clamp(aSize * w * 320.0 / max(1.0, -mv.z), 1.5, 42.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying vec3 vCol; varying float vIdx;
      uniform float night, lightMix, dim;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float glow = exp(-d * d * 4.2) * 0.85 + exp(-d * d * 16.0) * 0.55;
        float power = max(dim, max(night * 1.05, lightMix * 0.68));
        gl_FragColor = vec4(vCol * glow * power, glow * power);
      }`
  });
  const pts = new T.Points(geo, matP);
  pts.renderOrder = 36;
  pts.userData.noBake = true;
  return pts;
}

function upgradeUrbanStanley({ world, U, sea, mat, Batch, T, urbanModels, routePoint, track }) {
  if (_urbanOff() || !urbanModels) return;
  const objMat = mat(U, 'OBJECT', true);
  // 1) Canada Place cruise terminal pier at (485, sea, -145), yaw -2.2
  if (urbanModels.canada_place) {
    const cx = 485, cz = -145, yaw = -2.2;
    const cp = new T.Mesh(urbanModels.canada_place, objMat);
    cp.position.set(cx, sea, cz);
    cp.rotation.y = yaw;
    cp.userData.noBake = true;
    world.add(cp);
    // Warm night pier promenade lamps & soft sail uplight glow
    const cs = Math.cos(yaw), si = Math.sin(yaw);
    const addPt = (lx, ly, lz, r, g, b, sz) => {
      pos.push(cx + lx * cs + lz * si, sea + ly, cz - lx * si + lz * cs);
      col.push(r, g, b);
      sizes.push(sz);
    };
    const pos = [], col = [], sizes = [];
    for (let lx = -72; lx <= 72; lx += 12) {
      for (const lz of [-20.8, 20.8]) addPt(lx, 5.4, lz, 1.0, 0.78, 0.44, 14.0);
      addPt(lx, 12.6, 0, 1.0, 0.85, 0.60, 12.0);
    }
    for (const mx of [-52, -29, -6, 17, 40]) {
      const py = 43.0 - ((mx + 52) / 23) * 2.2;
      addPt(mx, py * 0.55, 0, 0.96, 0.92, 0.84, 24.0);
      addPt(mx, py + 0.6, 0, 1.0, 0.95, 0.82, 11.0);
    }
    world.add(_makeGlowPoints(T, U, pos, col, sizes, 0.0, 0.08));
  }
  // The seawall bike docks are built with the benches in detailBank().
}
async function upgradeUrbanMarket({ decor, U, waterY, solids, animations, T, mat, Batch, getSeed, setSeed }) {
  if (_urbanOff() || typeof loadUrbanModels !== 'function') return;
  marketGable({U,decor});
  const saved = getSeed ? getSeed() : 0;
  try {
    if (setSeed) setSeed(94001);
    const um = await loadUrbanModels(T);
    const objMat = mat(U, 'OBJECT', true);
    // 1) Science World geodesic dome at (265, waterY, -134) + 90 additive LED Points
    if (um.science_world) {
      const sx = 265, sz = -134, sy = waterY;
      const sw = new T.Mesh(um.science_world, objMat);
      sw.position.set(sx, sy, sz);
      sw.userData.noBake = true;
      decor.add(sw);
      const pos = [], col = [], sizes = [], N = 90, ga = Math.PI * (3 - Math.sqrt(5));
      const pal = [[0.24, 0.90, 1.0], [1.0, 0.30, 0.78], [0.28, 1.0, 0.66], [1.0, 0.82, 0.34], [0.32, 0.56, 1.0]];
      for (let i = 0; i < N; i++) {
        const yU = 1 - (i / (N - 1)) * 1.72; // covers upper ~86% down to collar
        const rXZ = Math.sqrt(Math.max(0, 1 - yU * yU)), th = ga * i;
        const py = sy + 29.2 + yU * 21.45;
        pos.push(sx + Math.cos(th) * rXZ * 21.45, py, sz + Math.sin(th) * rXZ * 21.45);
        const c = pal[i % pal.length];
        col.push(c[0], c[1], c[2]);
        sizes.push(9.5 + (i % 3) * 2.2);
      }
      decor.add(_makeGlowPoints(T, U, pos, col, sizes, 0.02, 0.28));
    }
    // 2) Elevated SkyTrain guideway (z=-146, x=152..380, y=19.5) visible across Granville Bridge arch
    const gw = new Batch(), gz = -146, gy = 19.5, gMid = 266, gLen = 228;
    gw.box(gMid, gy - 0.65, gz, gLen, 1.3, 4.6, 0xa8aeb2);
    for (const s of [-1, 1]) {
      gw.box(gMid, gy + 0.42, gz + s * 2.15, gLen, 0.84, 0.32, 0xc2c7cb);
      gw.box(gMid, gy + 0.06, gz + s * 0.72, gLen, 0.12, 0.14, 0x3b4046);
    }
    gw.box(gMid, gy + 0.05, gz, gLen, 0.10, 0.38, 0x4f555c);
    for (let px = 152; px <= 380.5; px += 28.5) {
      gw.box(px, gy - 1.55, gz, 2.2, 0.9, 5.2, 0x9aa0a6);
      const ph = gy - 2.0 - (waterY - 2.0);
      for (const s of [-1, 1]) gw.box(px, waterY - 2.0 + ph * 0.5, gz + s * 1.45, 1.3, ph, 1.2, 0x8a9096);
    }
    const gwMesh = gw.bake(decor, objMat);
    if (gwMesh) gwMesh.userData.noBake = true;
    if (um.skytrain_car) {
      const train = new T.Group();
      const lp = [], lc = [], ls = [];
      for (const ox of [-8.95, 8.95]) {
        const car = new T.Mesh(um.skytrain_car, objMat);
        car.position.x = ox;
        car.userData.noBake = true;
        train.add(car);
        for (const wx of [-6.3, -4.0, -1.75, 1.75, 4.0, 6.3]) {
          for (const sd of [-1, 1]) {
            lp.push(ox + wx, 2.22, sd * 1.44);
            lc.push(1.0, 0.88, 0.62);
            ls.push(5.2);
          }
        }
      }
      lp.push(17.7, 1.05, -0.75, 17.7, 1.05, 0.75, -17.7, 1.05, -0.75, -17.7, 1.05, 0.75);
      lc.push(1.0, 0.95, 0.78, 1.0, 0.95, 0.78, 1.0, 0.22, 0.16, 1.0, 0.22, 0.16);
      ls.push(4.6, 4.6, 4.6, 4.6);
      train.add(_makeGlowPoints(T, U, lp, lc, ls, 0.18, 0.0));
      const gap = new T.Mesh(new T.BoxGeometry(0.95, 2.1, 2.1), new T.MeshBasicMaterial({ color: 0x262b31 }));
      gap.position.y = 1.65; gap.userData.noBake = true; train.add(gap);
      train.position.set(205, gy + 0.08, gz);
      decor.add(train);
      animations.push(t => {
        const ph = (t * 0.045 + 0.22) % 2.0;
        const u = ph < 1.0 ? ph : 2.0 - ph;
        train.position.x = 160 + u * 205;
        train.rotation.y = ph < 1.0 ? 0 : Math.PI;
      });
    }
    // 3) Granville Bridge (x=141, y=33.8) trolley poles, overhead wires & 6 moving cars
    const gb = new Batch(), bx = 141, by = 33.8;
    for (let pz = -222; pz <= 210; pz += 36) {
      for (const s of [-1, 1]) {
        gb.rod([bx + s * 10.6, by - 0.2, pz], [bx + s * 10.6, by + 7.4, pz], 0.16, 0x454e52, 0.11, 5);
        gb.rod([bx + s * 10.6, by + 6.3, pz], [bx + s * 3.2, by + 6.2, pz], 0.09, 0x3b4448, 0.07, 4);
      }
    }
    for (const wx of [bx - 4.4, bx - 3.5, bx + 3.5, bx + 4.4]) {
      gb.rod([wx, by + 6.08, -222], [wx, by + 6.08, 210], 0.042, 0x23282c, 0.042, 4, false);
    }
    const gbMesh = gb.bake(decor, objMat);
    if (gbMesh) gbMesh.userData.noBake = true;
    const carCols = [0xe8eaed, 0x3a5673, 0xa83834, 0xc8ccd0, 0x2f363c, 0x5c7268];
    const cars = carCols.map((hc, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      const cb = new Batch();
      cb.box(0, 0.62, 0, 1.88, 0.72, 4.35, hc);
      cb.box(0, 1.24, dir * -0.18, 1.62, 0.62, 2.3, 0x1d2b36);
      for (const lx of [-0.65, 0.65]) {
        cb.box(lx, 0.62, dir * 2.19, 0.34, 0.20, 0.08, 0xfff3c4);
        cb.box(lx, 0.62, dir * -2.19, 0.36, 0.18, 0.08, 0xff2b22);
      }
      const cm = cb.bake(decor, objMat);
      cm.userData.noBake = true;
      return { cm, dir, laneX: bx + (dir > 0 ? 3.9 : -3.9), off: Math.floor(i / 2) / 3, spd: 0.042 + (i % 3) * 0.008 };
    });
    animations.push(t => cars.forEach(c => {
      const u = ((t * c.spd + c.off) % 1 + 1) % 1;
      c.cm.position.set(c.laneX, by, c.dir > 0 ? -220 + u * 430 : 210 - u * 430);
    }));
    // 4) Mobi bike-share dock beside Granville Island seawall promenade
    if (um.mobi_dock) {
      const dock = new T.Mesh(um.mobi_dock, objMat);
      dock.position.set(-18, 4.13, -34.5);
      decor.add(dock);
    }
  } finally {
    if (setSeed) setSeed(saved);
  }
}
// The shared-bike key unit is 114 x 82 mm on the baked handlebars.
// Print the raised keys, branding and a row of LCD glyphs once. The minute
// handoff only changes uniforms, never the texture or the mesh.
function bikePanel(T){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1024;
  const g=sheet.getContext('2d');
  const box=(x,y,w,h,r,c)=>{
    g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  };
  g.textAlign='center';g.textBaseline='middle';
  const label=(name,x,y,font,color)=>{
    g.font=font;g.fillStyle=color;g.fillText(name,x,y)
  };
  g.fillStyle='#14232a';g.fillRect(0,0,1024,1024);
  box(13,13,998,710,48,'#46868d');
  box(20,20,984,696,42,'#142e39');
  box(34,35,956,109,28,'#0e7984');
  label('mobi',512,81,'italic 900 110px Arial, sans-serif','#f7faf2');
  for(let i=0;i<3;i++){
    g.strokeStyle='#b3e0db';g.lineWidth=11;g.beginPath();
    g.arc(820,133,33+i*22,-2.29,-.85);g.stroke()
  }
  box(264,158,496,218,24,'#36545a');box(273,167,478,199,17,'#06171e');
  for(const x of [89,935])for(const y of [86,652]){
    box(x-19,y-19,38,38,19,'#899ca3');
    box(x-14,y-4,28,8,3,'#1c313a');box(x-4,y-14,8,28,3,'#1c313a')
  }
  for(let i=0;i<12;i++){
    const x=i>9?(i===10?171:853):512+(i%5-2)*144;
    const y=i>9?269:i<5?467:602;
    box(x-57,y-53,114,116,21,'#081821');
    box(x-50,y-49,100,97,18,i===10?'#efb358':i===11?'#47c3b1':'#dcdfd8');
    label(i===10?'×':i===11?'✓':(i+1)%10,x,y+3,'bold 86px Arial,sans-serif','#10252d')
  }
  for(let k=0;k<11;k++)label(k===10?':':k,k*90+49,843,'bold 145px monospace','#b0fff0');
  const texture=new T.CanvasTexture(sheet);texture.flipY=false;texture.anisotropy=4;
  return texture
}

function bikeFittings(pivot,material){
  const fittings=new Batch(),dark=0x212e34,chrome=0x9caeb6;
  // Left and right clamps, grip rings, shifter dial, bolt heads and the
  // flared lip of the bell. Local positions follow bake_models_urban.py.
  for(const s of [-1,1]){
    const grip=t=>[s*(.205+.1*t),.184+.005*t,.092+.09*t];
    for(let i=0;i<30;i++){
      const t=.166+i*.027;
      if(i%7===0)continue;
      fittings.rod(grip(t),grip(t+.011),.0201,0x293337,.0201,14)
    }
    for(const t of [.125,.968])fittings.rod(grip(t),grip(t+.038),.021,chrome,.0208,16);
    for(let i=0;i<8;i++){
      const a=i*.42;
      const P=(r,l)=>[s*(.202+.7*r*sin(a)+l),.184+r*cos(a),.09-.7*r*sin(a)+l];
      fittings.rod(P(.023,-.005),P(.023,.005),.0016,i===2?0xee9660:0xaab3ae,.0016,5)
    }
    const x=s*.163;
    fittings.rod([x,.159,.05],[x,.193,.05],.006,dark,.006,8,true);
    fittings.rod([x,.193,.05],[x,.196,.05],.004,chrome,.004,6,true);
    const a=[.187*s,.168,.061],b=[.212*s,.181,-.042],c=[.085*s,.194,-.103],d=[.03*s,.078,-.042];
    const cable=t=>a.map((v,j)=>v*(1-t)**3+3*b[j]*t*(1-t)**2+3*c[j]*t*t*(1-t)+d[j]*t**3);
    for(let i=0;i<16;i++)fittings.rod(cable(i/16),cable((i+1)/16),.0029,dark,.0029,6)
  }
  fittings.rod([-.168,.184,.056],[-.168,.19,.056],.0224,dark,.0228,20,true);
  fittings.rod([-.168,.212,.056],[-.168,.215,.056],.005,0x687477,.004,10,true);
  // A fine diamond mesh inside the front basket leaves the view open.
  for(let s of [-1,1])for(let i=-14;i<=14;i++){
    const k=i*.022;
    const P=h=>[k+s*(h-.5)*.126,.05+.141*h,-.337-.022*h];
    let prev=null;
    for(let j=0;j<=10;j++){
      const p=P(j*.1);
      if(abs(p[0])>.141+j*.0026)continue;
      if(prev)fittings.rod(prev,p,.00153,0x58686b,.00153,4);
      prev=p
    }
  }
  fittings.bake(pivot,material)
}

function createBikeOverlay(T, U, mat, urbanModels) {
  if (_urbanOff() || !urbanModels || !urbanModels.bike_handlebar) return null;
  const bikeScene = new T.Scene();
  const bikeCam = new T.PerspectiveCamera(50, 1, 0.05, 5);
  const pivot = new T.Group();
  pivot.position.set(0, -0.375, -0.66);
  pivot.scale.setScalar(0.78);
  bikeScene.add(pivot);
  const bU = { uNight: { value: 0 }, uSun: { value: 0 }, uRain: { value: 0 }, uPanel:{value:bikePanel(T)},uClock:{value:new T.Vector4()} };
  const bikeMat = new T.ShaderMaterial({
    uniforms: bU, side: T.DoubleSide,
    vertexShader: `attribute vec3 tint; varying vec3 vCol, vNrm, vPos, vLocal;
      void main() {
        vCol = tint;vLocal=position;
        vNrm = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `varying vec3 vCol, vNrm, vPos, vLocal;
      uniform float uNight, uSun, uRain;
      uniform sampler2D uPanel;
      uniform vec4 uClock;
      void main() {
        vec3 n = normalize(vNrm);
        vec3 eye = normalize(-vPos);
        vec3 sunDir = normalize(vec3(0.45, 0.78, 0.42));
        float ndl = max(0.0, dot(n, sunDir));
        vec3 h = normalize(sunDir + eye);
        float spec = pow(max(0.0, dot(n, h)), 36.0);
        float rim = pow(1.0 - max(0.0, dot(n, eye)), 3.0);
        vec3 skyTint = mix(vec3(0.95, 0.98, 1.0), vec3(1.0, 0.74, 0.50), uSun * 0.75);
        vec3 amb = mix(vec3(0.56, 0.62, 0.68), vec3(0.20, 0.24, 0.34), uNight);
        float lightPow = mix(1.0, 0.42, uNight);
        vec3 col = vCol * (amb + skyTint * ndl * 0.68 * lightPow)
                 + skyTint * spec * (0.34 + 0.26 * uRain) * mix(1.0, 0.35, uNight)
                 + vec3(0.46, 0.64, 0.80) * rim * 0.16;
        vec2 q=vLocal.yz-vec2(.168,.024);
        float up=dot(q,vec2(.777573,.628793));
        vec2 pad=vec2(vLocal.x,dot(q,vec2(-.628793,.777573)));
        if(abs(pad.x)<.0571 && abs(pad.y)<.0411 && up>.0152){
          vec2 st=pad/vec2(.114,.082)+.5;
          vec3 ink=texture2D(uPanel,st*vec2(1.,.71875)).rgb;
          vec2 lcd=pad-vec2(0.,-.011);
          if(abs(lcd.x)<.0249&&abs(lcd.y)<.0091){
            vec2 v=lcd/vec2(.047,.0169)+.5;
            float slot=clamp(floor(5.*v.x),0.,4.);
            float digit=slot<.5?uClock.x:slot<1.5?uClock.y:slot<2.5?10.:slot<3.5?uClock.z:uClock.w;
            vec2 screen=vec2((digit+fract(v.x*5.))*90.+4.,843.+(clamp(v.y,0.,1.)-.5)*155.);
            ink=texture2D(uPanel,screen/1024.).rgb;
            col=ink*(.95+.25*uNight)+vec3(.029,.052,.072)*smoothstep(.73,.88,v.x+.48*v.y);
          }else{
            col=ink*(.86-.38*uNight)+(.062+.21*uRain)*spec;
          }
          gl_FragColor=vec4(col,1.);return;
        }
        if(vLocal.z<-.126)col*=vec3(.71,.79,.8);
        if(abs(vLocal.x)>.216&&vCol.r<.24){
          float knurl=sin((vLocal.z+abs(vLocal.x))*580.)*cos(vLocal.y*593.);
          col=col*(.8+.118*knurl)+.03*spec;
        }
        if(abs(vLocal.x+.168)<.0212&&vLocal.y>.19&&vCol.r>.68){
          vec3 convex=normalize(vLocal-vec3(-.168,.192,.056));
          vec3 reflected=reflect(-eye,convex);
          float road=smoothstep(-.07,.118,reflected.y);
          col=mix(vec3(.157,.168,.156),vec3(.576,.738,.87),road)*lightPow;
          col+=.25*rim+.63*pow(max(0.,dot(convex,h)),26.);
        }
        // Reflected light off the basket plate.
        float isTeal = step(vCol.r * 1.45, vCol.g) * step(vCol.r * 1.45, vCol.b) * step(0.45, vCol.b);
        col = mix(col,col*.65+vec3(.014,.044,.056),isTeal);
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const mesh = new T.Mesh(urbanModels.bike_handlebar, bikeMat);
  pivot.add(mesh);
  bikeFittings(pivot,bikeMat);
  let prevYaw = null, bank = 0;
  return {
    update(st, ratio) {
      if (ratio && bikeCam.aspect !== ratio) {
        bikeCam.aspect = ratio;
        bikeCam.updateProjectionMatrix();
      }
      const yaw = st && typeof st.yaw === 'number' ? st.yaw : 0;
      const dy = prevYaw === null ? 0 : yaw - prevYaw;
      prevYaw = yaw;
      const clamped = Math.abs(dy) < 0.35 ? Math.max(-0.14, Math.min(0.14, dy * 4.8)) : 0;
      bank += (clamped - bank) * 0.18;
      const pace = (st && st.pace) || 0;
      const t = (st && st.t) || 0;
      pivot.position.set(Math.sin(t * 3.4) * Math.abs(pace) * 0.28, -0.375 + pace * 0.72, -0.66);
      pivot.rotation.set(0.08 + pace * 0.35, bank * 0.55, -bank);
      bU.uNight.value = (st && st.night) || 0;
      bU.uSun.value = (st && st.sun) || 0;
      bU.uRain.value = st && st.weather === 2 ? 1 : 0;
      const minute=Math.floor((st?.hr||0)*60+1e-7)%1440,hour=Math.floor(minute/60);
      bU.uClock.value.set(Math.floor(hour/10),hour%10,Math.floor(minute%60/10),minute%10);
    },
    render(gl) {
      const prevAuto = gl.autoClear;
      gl.autoClear = false;
      gl.clearDepth();
      gl.render(bikeScene, bikeCam);
      gl.autoClear = prevAuto;
    }
  };
}


// Granville Island's glazed market gable. The letter outlines, glass
// triangles, rivets and framing are drawn locally from the massing shown
// in Granville Island's own Public Market photograph.
// Small paved forecourt from the fixed-height wharf down to the market.
// Keep it separate from the raw survey and use the same slope for free walk.
function marketApron(x,z){
  const edge=-34.1-(x+58)/7;
  if(abs(x+58)<6.48&&z>=edge-.33&&z<=-25)return 3.836+.287*clamp((-31-z)/(-31-edge));
}
function marketGable({U,decor}){
  const frames=new Batch(),sign=new Batch(),truss=0x223333,steel=0x33454a;
  // The middle hall faces the boardwalk. +X runs right-to-left when
  // looking south from False Creek, so the shop lettering faces north.
  const P=(x,h,z=0)=>[-58-x,4.12+h,-30.43+z];
  const rod=(a,b,r=.052,c=truss)=>frames.rod(a,b,r,c,r,4);
  const box=(x,y,z,w,h,l,c)=>frames.box(...P(x,y,z),w,h,l,c);
  const top=x=>7.353-.407*abs(x);
  const glass=new Batch(),half=5.76;
  for(const s of [-1,1]){
    for(const d of [0,2.325,4.65]){
      const x=half*s;
      rod(P(x,-.38,d),P(x,top(x),d),.144);
      rod(P(x,top(x),d),P(0,top(0),d),.137);
      rod(P(x,4.502,d),P(0,4.502,d),.116);
      rod(P(x,2.92,d),P(4.22*s,4.52,d),.094);
      rod(P(3.99*s,4.52,d),P(1.62*s,top(1.62),d),.095);
      rod(P(s*1.64,4.52,d),P(1.64*s,top(1.64),d),.076);
      rod(P(0,4.52,d),P(0,top(0),d),.071);
      box(x,.03,d,.356,.752,.369,0x474742);
      for(let k=0;k<3;k++)box(x,2.942+k*.14,d,.295,.062,.304,k===1?0x282b29:0xd9a448)
    }
    for(const x of [0,1.63,3.16,4.62,5.76]){
      rod(P(x*s,top(x),-.07),P(x*s,top(x),5.13),.076);
      rod(P(x*s,4.518,0),P(x*s,4.518,4.65),.067)
    }
    for(let j=0;j<8;j++){
      const u=j*half/8*s,w=(j+1)*half/8*s;
      const c=shade(0x426272,.77+hash(j,s+1)*.29);
      glass.quad(P(u,4.52,.134),P(w,4.52,.134),P(w,top(w),.134),P(u,top(u),.134),c);
      glass.quad(P(u,top(u),0),P(w,top(w),0),P(w,top(w),5.3),P(u,top(u),5.3),c);
      rod(P(u,4.52,.09),P(u,top(u),.09),.021,0x4e6561)
    }
    for(const z of [0,2.325,4.65])for(let k=0;k<8;k++){
      const x=half*s*(k+.5)/8;
      box(x,4.54,z-.107,.063,.064,.069,0x91a0a0)
    }
  }
  for(const y of [3.607,4.408])box(0,y,.027,10.96,.071,.09,steel);
  box(0,3.371,0,11.71,.156,.308,truss);
  for(let i=-5;i<=5;i++){
    box(i*1.025,3.932,.061,.063,1.11,.086,truss);
    for(const z of [1.18,3.49])if(i%2===0){
      rod(P(i,5.377,z),P(i,4.226,z),.017,steel);
      frames.rod(P(i,4.307,z),P(i,4.147,z),.058,0x2d4444,.203,10,true);
      frames.rod(P(i,4.148,z),P(i,4.116,z),.172,0xffcd75,.14,10,true)
    }
  }
  const produce=new Batch(),rand=habitatRandom(327);
  const oak=0xb48455;
  // Shelf cards and the overhead lettering occupy the same atlas.
  const card=(x,i)=>{
    const base=sign.uv.length;
    sign.quad(P(x-.242,.435,.473),P(x+.242,.435,.473),
              P(x+.242,.709,.486),P(x-.242,.709,.486),0xffffff);
    for(let k=base;k<sign.uv.length;k+=2){
       sign.uv[k]=(sign.uv[k]*385+10+406*i)/2048;
       sign.uv[k+1]=(18+sign.uv[k+1]*214)/512;
    }
  };
  const board=(x,y,z,w,h,l,c=oak)=>produce.box(...P(x,y,z),w,h,l,c);
  // Wedge-shaped paving tiles fan out to the slanted edge of the wharf.
  const tile=(i,j)=>{
    const x=i*.54,z=mix(-34.1+x/7,-31,j/6),X=-58-x;
    return [X,marketApron(X,z)??(4.123-j*.287/6),z];
  };
  for(let i=-12;i<12;i++){
    for(let j=0;j<6;j++)produce.quad(tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1),shade(0x9c9583,rand(.85,1.04)));
    const x=(i+.5)*.54;
    for(let j=0;j<11;j++)board(x,-.371,-.31+j*.538,.535,.174,.532,shade(0x968e7f,rand(.88,1.1)));
    for(let j=0;j<2;j++)board(x,-.382,-.282+j*.36,.338,.223,.065,0xc79d58)
  }
  for(const s of [-1,1]){
    const x=s*4.317,z=1.3;
    const planks=(a,b,c,w,h,d,color)=>board(x+a*s,b,z+c,w,h,d,color);
    planks(0,.196,.02,3.9,.945,1.28,0x6a4832);
    for(let k=0;k<19;k++)planks((k-9)*.201,.189,-.618,.194,.883,.086,shade(0xad7447,rand(.73,1.07)));
    for(const y of [-.222,.615])planks(0,y,-.663,3.95,.108,.086,0x73462b);
    for(const side of [-1,1]){
      planks(side*1.885,1.188,.289,.128,2.951,.131,0x734533);
      planks(side*1.88,.256,-.645,.124,1.056,.124,0x8b6443)
    }
    planks(0,.663,0,4.033,.091,1.472,0xc0925a);
    // Characteristic striped awnings, scalloped valances and narrow rafters.
    for(let j=-8;j<=8;j++){
      const a=x+(j-.5)*.245,b=a+.245,c=j%2?0xf5edcf:s===1?0x326f52:0xab4933;
      produce.quad(P(a,2.319,-.175),P(b,2.319,-.175),P(b,2.748,2.544),P(a,2.748,2.544),c);
      const pt=t=>P(a+(b-a)*t,2.217-.072*sin(t*PI),-.175);
      for(let k=0;k<4;k++)produce.quad(pt(k/4),pt((k+1)/4),P(a+(b-a)*(k+1)/4,2.32,-.175),P(a+(b-a)*k/4,2.32,-.175),shade(c,.93));
      if(j%4===0)rod(P(a,2.243,-.134),P(a,2.685,2.472),.035)
    }
    planks(0,2.288,-1.41,4.15,.082,.095,steel);
    planks(0,2.622,.31,4.15,.091,.084,steel);
    // Each variety has its own profile, skin colour and height.
    for(let k=0;k<5;k++){
      const x0=x+(k-2)*.769;
      const type=(k+(s>0?0:3))%5;
      const c=[0xe33b1b,0xb6cd47,0xff991d,0x86204b,0xffda39][type];
      card(x0,type);
      board(x0,.79,1.063,.746,.17,.962,0x734631);
      for(let l=-1;l<=1;l++)board(x0,.808+l*.062,.564,.753,.052,.046,l===1?0xbf975f:0x976436);
      for(const dir of [-1,1])board(x0+dir*.365,.917,1.088,.033,.301,1.04,0xba8453);
      for(let j=0;j<6;j++){
        board(x0,.805+j*.038,.673+j*.16,.704,.137,.164,0x5a3420);
        for(let p=0;p<5;p++){
          const X=x0+(p-2)*.138+rand(-.012,.012),Z=.676+j*.157+rand(-.018,.018);
          const radius=rand(.061,.072),h=.94+j*.038;
          const fruit=shade(c,rand(.82,1.22)),tilt=rand(-.22,.22),angle=rand(0,TAU);
          // Three complete rings share normals around each piece of fruit.
          const pear=type===1,lemon=type===4;
          const scale=pear?1.33:lemon?1.19:type===3?.92:1;
          const bottom=produce.point(P(X-tilt*radius,h-radius*scale,Z),shade(fruit,.54),0,0,[0,-1,0]);
          const top=produce.point(P(X+tilt*radius,h+radius*scale*.96,Z),shade(fruit,1.06),0,0,[0,1,0]);
          const ns=9;
          for(let band=-1;band<=1;band++){
            const dy=band*.691;
            const rad=radius*(band===0?.992:.732)*(pear?(band===1?.63:band===0?.86:1.104):1);
            for(let j=0;j<ns;j++){
              const a=TAU*j/ns+angle,u=cos(a),v=sin(a);
              const px=X+rad*u+dy*tilt*radius,py=h+radius*scale*dy,pz=Z+rad*v;
              const normal=[-u*(band?.728:1),dy,v*(band?.728:1)];
              produce.point(P(px,py,pz),shade(fruit,.966+.28*dy+.077*u),0,0,normal);
            }
          }
          for(let j=0;j<ns;j++){
            const a=top+1+j,b=top+1+(j+1)%ns;
            produce.ix.push(bottom,b,a,top,a+ns*2,b+ns*2);
            for(let k=0;k<2;k++){
              const row=a+k*ns,next=b+k*ns;
              produce.ix.push(row,next,next+ns,row,next+ns,row+ns);
            }
          }
          const tx=X+tilt*radius,ty=h+radius*scale;
          if(type===0||pear){
            produce.tri(P(tx-.005,ty-.013,Z),P(tx+.006,ty-.013,Z),P(tx+.007,ty+.024,Z+.007),0x4f371f);
          }
          if(rand(0,1)<.21){
            const dx=.072*cos(angle),dz=.072*sin(angle);
            produce.tri(P(tx,ty,Z),P(tx+dx*.41-dz*.31,ty+.014,Z+dz*.41+dx*.31),P(tx+dx,ty+.018,Z+dz),0x26412d,0x659344,0x8aab58);
            produce.tri(P(tx,ty,Z),P(tx+dx*.5+dz*.28,ty+.009,Z+dz*.5-dx*.28),P(tx+dx,ty+.018,Z+dz),0x335425,0x61994b,0x98b861)
          }
        }
      }
    }
    // Reflections, metal stiles, bump rails and paired pull handles.
    const lo=.04*s,hi=1.553*s;
    glass.quad(P(lo,-.28,4.914),P(hi,-.28,4.914),P(hi,3.629,4.914),P(lo,3.629,4.914),0x26464b);
    for(const y of [-.177,.808,2.52,3.6])box(s*.787,y,4.842,1.513,y<0?.167:.065,.086,steel);
    for(const a of [lo,hi])box(a,1.638,4.835,.095,3.853,.097,steel);
    for(const h of [.698,1.235])rod(P(.21*s,h,4.889),P(.21*s,h,4.671),.024,0xdeb170);
    rod(P(.21*s,.694,4.671),P(.21*s,1.24,4.671),.029,0xe8c791);
    box(s*.791,1.533,4.899,1.451,.028,.013,0xe7c585)
  }
  produce.bake(decor,mat(U,'OBJECT',true));
  frames.bake(decor,mat(U,'HARDWARE',true));
  const roof=glass.bake(decor,new T.ShaderMaterial({
    uniforms:U,side:T.DoubleSide,vertexShader:worldVert,fragmentShader:GLSL+`
      varying vec3 wp,hue;
      varying vec2 coord;
      uniform sampler2D cloudDeck;
      void main(){
        vec3 v=normalize(cameraPosition-wp);
        vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
        vec3 r=reflect(-v,n);
        vec3 cloud=texture2D(cloudDeck,vec2(atan(r.x,-r.z)*.159+.47,clamp(.09+.63*r.y,.01,.9))).rgb;
        float edge=min(coord.x,1.-coord.x);
        float bar=min(abs(fract((wp.y-8.65)*1.18)-.5),abs(fract((wp.x+58.)*.71)-.5));
        vec3 c=mix(hue,cloud,.29+.28*max(0.,r.y));
        if(wp.y>8.55)c*=.59+.41*smoothstep(.0,.022,bar);
        c*=.45+.32*smoothstep(.01,.05,edge);
        gl_FragColor=vec4(grade(c,length(wp-cameraPosition),wp.y)+night*vec3(.15,.048,.016),1.);
      }`}));
  roof.userData.noBake=true;
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=512;
  const g=canvas.getContext('2d');
  g.textAlign='center';g.textBaseline='middle';
  for(const [i,name] of ['Apples','Pears','Oranges','Plums','Lemons'].entries()){
    const x=10+406*i;
    g.fillStyle='#9e7348';g.fillRect(x,280,385,214);
    g.fillStyle='#182a28';g.fillRect(x+9,289,367,196);
    g.strokeStyle='#aebaa3';g.lineWidth=2;g.strokeRect(x+18,298,349,178);
    g.fillStyle='#fff8d3';g.font='italic bold 79px Georgia, serif';g.fillText(name,x+192,381,298);
    g.beginPath();g.moveTo(x+109,432);g.quadraticCurveTo(x+211,423,x+273,429);g.stroke()
  }
  g.font='900 221px Arial, sans-serif';
  const text='PUBLIC MARKET';
  g.translate(1024,137);
  g.scale(1937/g.measureText(text).width,1.033);
  g.lineJoin='round';g.strokeStyle='#33191b';g.lineWidth=15;g.strokeText(text,0,5);
  g.strokeStyle='#c4362c';g.lineWidth=7;g.strokeText(text,0,1);
  g.fillStyle='#ff6950';g.fillText(text,0,0);g.fillStyle='#fff9ec';g.fillText(text,0,-4);
  const decal=new T.CanvasTexture(canvas);decal.anisotropy=8;
  const offset=sign.uv.length;
  sign.quad(P(-5.41,3.323,-.19),P(5.41,3.323,-.19),P(5.41,4.672,-.19),P(-5.41,4.672,-.19),0xffffff);
  for(let i=offset+1;i<sign.uv.length;i+=2)sign.uv[i]=.5+.5*sign.uv[i];
  const label=new T.ShaderMaterial({
    uniforms:{...U,labelMap:uniform(decal)},side:T.FrontSide,vertexShader:worldVert,alphaToCoverage:true,
    fragmentShader:GLSL+`
      uniform sampler2D labelMap;
      varying vec2 coord;
      varying vec3 wp;
      void main(){
        vec4 mask=texture2D(labelMap,coord);
        if(mask.a<.28)discard;
        if(coord.y<.5){
          gl_FragColor=vec4(grade(mask.rgb*.88,length(wp-cameraPosition),wp.y)+mask.rgb*night*.14,1.);
          return;
        }
        float luminous=mask.g;
        float lit=max(night,lightMix*.65);
        vec3 bright=mix(vec3(.385,.052,.038),vec3(.837,.131,.082),luminous);
        bright+=vec3(.148,.122,.096)*luminous+lit*vec3(.69,.123,.078)*luminous;
        gl_FragColor=vec4(mix(bright,mist,.16*haze),mask.a);
      }`});
  label.addEventListener('dispose',()=>decal.dispose());
  const mesh=sign.bake(decor,label);mesh.userData.noBake=true;
}
