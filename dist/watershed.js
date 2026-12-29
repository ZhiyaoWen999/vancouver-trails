// Horizontal water for the two glacial lakes, the marine locations and
// the distant inlets below the mountain overlooks. All coordinates in metres.
// Elevation models include open-water flats, not measured bathymetry. Estimate
// optical depth from distance to dry ground and the height near the bank.
function shoreDistance(ground,y,extent,n){
  const side=n*n,dist=new Float32Array(side),rg=new Uint8Array(side*2);
  const step=extent/n,diagonal=step*Math.SQRT2;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=j*n+i,h=ground((i+.5-n/2)*step,(j+.5-n/2)*step);
    let m=h>=y?0:56;
    if(j){
      m=min(m,dist[k-n]+step);
      if(i+1<n)m=min(m,dist[k-n+1]+diagonal);
      if(i)m=min(m,dist[k-n-1]+diagonal);
    }
    if(i)m=min(m,dist[k-1]+step);
    dist[k]=m;
    rg[2*k+1]=Math.round(255*clamp((y-h+.8)/3.2));
  }
  for(let j=n-1;j>=0;j--)for(let i=n-1;i>=0;i--){
    const k=j*n+i;
    let m=dist[k];
    if(j+1<n){
      m=min(m,dist[k+n]+step);
      if(i+1<n)m=min(m,dist[k+n+1]+diagonal);
      if(i)m=min(m,dist[k+n-1]+diagonal);
    }
    if(i+1<n)m=min(m,dist[k+1]+step);
    dist[k]=m;
    rg[k*2]=Math.round(m*255/56);
  }
  const bank=new T.DataTexture(rg,n,n,T.RGFormat);
  bank.magFilter=bank.minFilter=T.LinearFilter;
  bank.needsUpdate=true;
  return bank;
}

function createSiteWater(U,waterY,{d,ground}){
  const id=d.id;
  if(id==='lynn'){
    const hidden=new T.Group();hidden.visible=false;
    hidden.userData={dispose(){},animate(){}};
    return hidden;
  }
  // Deep tint, shallow tint, swell height, wind ripples, whitewater strength.
  const rawBase=typeof location!=='undefined'&&location.search.includes('base=1');
  const styles={
    cove:   [0x124d60,0x3e9486,.58,.71,.4],
    light:  [0x124662,0x2b9591,1.14,1.04,1.05],
    bay:    [0x17506c,0x4b9a92,.86,.92,.91],
    market: [0x134452,0x397576,.39,.64,.37],
    lake:   [0x115a78,0x66aa9c,.38,.52,.17],
    panorama:rawBase?[0x1a4963,0x3a7182,.35,.5,.12]:[0x0e7c98,0x2fd0d4,.26,.52,.14],
    porteau:rawBase?[0x174a62,0x3c7e88,.55,.7,.35]:[0x0f4965,0x2d878f,.62,.82,.48],
    brandywine:rawBase?[0x164c56,0x3f847c,.45,.6,.3]:[0x0c5e62,0x3cb3a0,.55,.88,.95],
    chief:rawBase?[0x1a4a66,0x43788a,.3,.5,.12]:[0x195c73,0x67b8b6,.34,.56,.18],
    wedge:rawBase?[0x1a4963,0x3a7182,.3,.46,.12]:[0x0b7b92,0x38cbd0,.25,.48,.16],
    wreck:rawBase?[0x154d54,0x3c8478,.42,.62,.32]:[0x0d7d6e,0x30b892,.48,.76,.62],
    joffre: [0x157b8c,0x75beac,.26,.46,.13],
    cypress:[0x174668,0x3d7385,.48,.76,.4],
    grouse: [0x1a4963,0x3a7182,.48,.76,.4]
  };
  const [deep,shoal,waves,windScale,wash]=styles[id];
  const lake=id==='joffre'||id==='lake'||id==='panorama'||id==='wedge',distant=id==='grouse'||id==='cypress'||id==='chief';
  const {geometry,wind}=id==='panorama'||id==='chief'||id==='porteau'||id==='wedge'?swellSurface(180,120,id==='chief'?18000:12500):distant?swellSurface(80,46,6750):swellSurface(200,145,6750);
  const extent=id==='panorama'||id==='chief'?3800:id==='wedge'?2200:lake?912:408;
  const bank=shoreDistance(ground,waterY,extent,distant?8:448);
  const transit=new T.Vector4(0,0,1,0),plume=new T.Vector4(1,1,0,0);
  const shared=`
    uniform float phase;
    uniform float paddleTime;
    uniform vec4 waterStyle;
    uniform sampler2D soundings;
    varying vec3 wpSea;
    varying vec3 projectedSea;
    varying vec2 tiltSea;
    varying float heightSea;
    vec2 shoreValue(vec2 p){
      vec2 st=p/waterStyle.w;
      vec2 q=texture2D(soundings,st+.5).rg;
      return mix(q,vec2(1.),smoothstep(.42,.50,max(abs(st.x),abs(st.y))));
    }
  `;
  const material=new T.ShaderMaterial({
    uniforms:{...U,waterStyle:uniform(new T.Vector4(waves,windScale,wash,extent)),soundings:uniform(bank),
      paddleTime:uniform(0),windSea:uniform(wind),deepSea:uniform(v(...rgb(deep))),clearSea:uniform(v(...rgb(shoal))),
      seaSunHeight:uniform(id==='cypress'?.10:.255),transit:uniform(transit),plume:uniform(plume)},
    defines:{...(lake?{GLACIAL:1}:{}),...(id==='panorama'?{PANORAMA_BASIN:1}:{}),...((id==='panorama'||id==='wedge')&&!rawBase?{PANORAMA_LAKE:1}:{}),...(id==='bay'?{BEACH:1}:{}),...(id==='cove'?{KAYAK:1}:{}),
      ...(['bay','market','cove'].includes(id)?{VESSEL:1}:{}),...(id==='market'?{MARINA:1}:{})},
    vertexShader:shared+`
    void displacement(inout vec3 offset,inout vec2 tilt,vec2 pos,vec2 D,float k,float h,float range){
      float theta=dot(pos,D)*k-phase*sqrt(9.81*k);
      float gain=h*(1.-smoothstep(10.,27.,range*k));
      vec2 g=D*gain*cos(theta);
      tilt+=g*k;
      offset+=vec3(.52*g.x,gain*sin(theta),.52*g.y);
    }
    void main(){
      vec2 p=position.xz+cameraPosition.xz;
      float range=length(position.xz);
      vec3 delta=vec3(0.);
      vec2 tilt=vec2(0.);
      displacement(delta,tilt,p,vec2(.935,-.355),.39,.075,range);
      displacement(delta,tilt,p,vec2(.78,.625),.826,.041,range);
      displacement(delta,tilt,p,vec2(.983,.183),1.62,.024,range);
      displacement(delta,tilt,p,vec2(-.403,.915),2.73,.009,range);
      float amp=waterStyle.x*(.46+.54*smoothstep(.01,.119,shoreValue(p).r));
      tiltSea=tilt*amp;
      heightSea=delta.y*amp;
      wpSea=vec3(p.x,modelMatrix[3].y,p.y)+delta*amp;
      vec4 clip=projectionMatrix*viewMatrix*vec4(wpSea,1.);
      vec4 mirrored=clip-2.*heightSea*(projectionMatrix*viewMatrix[1]);
      projectedSea=vec3(mirrored.x,-mirrored.y,mirrored.w);
      gl_Position=clip;
    }`,
    fragmentShader:GLSL+shared+littoralGLSL+siteLight+`
    uniform sampler2D mirrorTex;
    uniform sampler2D windSea;
    uniform vec3 deepSea,clearSea;
    uniform float seaSunHeight;
    uniform vec4 transit,plume;
    void main(){
      vec2 p=wpSea.xz;
      vec3 view=cameraPosition-wpSea;
      float range=length(view);
      vec3 V=view/max(.001,range);
      vec2 sh=shoreValue(p);
      float shore=sh.x*56.,bed=sh.y*3.2-.8+heightSea;
      float t=phase;
      vec2 windP=p*vec2(.53,1.);
      mat2 turn=mat2(.8,.6,-.6,.8);
      vec3 ripple=texture2D(windSea,(windP+t*vec2(-.33,.93))/19.4).rgb-.5;
      vec3 chop=texture2D(windSea,((turn*p)*vec2(.49,1.)+t*vec2(.19,-.64))/7.68).rgb-.5;
      vec3 fine=texture2D(windSea,(windP+t*vec2(.14,.37))/2.8).rgb-.5;
      float gust=N((p+vec2(.047,-.07)*t)*vec2(.21,.47));
      vec2 smallWaves=ripple.xy*vec2(.22,.31)+(chop.xy*vec2(.16,.25))*turn+fine.xy*vec2(.113,.16);
      // Low-frequency fetch breaks repeating bands of chop. Breakers add
      // brief cross-waves where the bank transitions to open water.
      float windZone=N((p+t*vec2(.16,-.09))*vec2(.036,.122)+ripple.z*.143);
      float mineralPlume=N((p+2.82*ripple.z+gust*.57)*vec2(.013,.019));
      vec2 slope=tiltSea+smallWaves*waterStyle.y*(.48+.52*gust+.55*windZone+.22*haze);
      slope+=rainSlope(p,t,range);
      float foam=0.,hullShade=0.;
      #ifdef VESSEL
        // Hull-centred coordinates. A local tangent represents the ferry's
        // turn. The kayak's short, curved wake follows its circular route.
        vec2 normalAxis=vec2(-transit.w,transit.z);
        vec2 rel=p-transit.xy;
        float back=-dot(rel,transit.zw),side=dot(rel,normalAxis);
        float halfL=plume.x,halfB=plume.y,power=plume.z;
        if(power>.002&&back> -halfL&&back<halfL*13.&&abs(side)<18.){
          float h=back+halfL;
          side+=plume.w*max(0.,back)*max(0.,back);
          float taper=smoothstep(0.,halfL*.32,h)*(1.-smoothstep(halfL*1.94,halfL*14.,h));
          float sidePos=abs(side);
          float width=min(h*.61,halfB+.191*h);
          float g=sidePos-width+.36*ripple.z+.20*chop.z;
          float ridges=cos(g*6.3+h*.57);
          float bow=1.-smoothstep(.03,.29+h*.043,abs(g));
          float train=1.-smoothstep(.12,1.21+h*.086,abs(g));
          float churn=smoothstep(1.66*halfL,2.45*halfL,h)*(1.-smoothstep(2.46*halfL,12.*halfL,h));
          #ifdef BEACH
           float track=1.-smoothstep(.21,.51+.044*h,abs(sidePos-1.75));
          #else
           float track=1.-smoothstep(.21,halfB+.084*h,sidePos);
          #endif
          float wake=taper*power;
          slope+=wake*(normalAxis*sign(side)*train*ridges*.155+smallWaves*(churn*track+bow));
          foam=wake*(.71*bow+.17*train*(.5+.5*ridges)+churn*track*(.53+.74*gust));
          hullShade=wake*(1.-smoothstep(halfB*.81,halfB+.56,sidePos))*(1.-smoothstep(halfL*1.7,halfL*2.22,h));
          #ifdef KAYAK
            // Match the alternating paddle peaks and the 18 m turning circle.
            float beat=paddleTime*.9230987-.5;
            float age=fract(beat)*1.0833078;
            float hand=1.-2.*mod(floor(beat),2.);
            vec2 impact=vec2(side+hand*.975,back+.16-2.88*age);
            float radius=length(impact);
            float wavefront=radius-.86*age;
            float strength=step(0.,beat)*(1.-smoothstep(.03,.44,abs(wavefront)))*(1.-age*.92);
            slope+=strength*dot(impact,vec2(.5,1.))*sin(30.*wavefront)*.26*normalAxis;
            foam+=strength*.36;
          #endif
        }
      #endif
      vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
      vec3 R=reflect(-V,n);
      float up=clamp(dot(V,n),0.,1.);
      float fresnel=.021+.979*pow(1.-up,5.);
      float nearField=1./(1.+range*.027);
      vec2 st=projectedSea.xy/max(.001,projectedSea.z)*.5+.5;
      vec2 right=vec2(viewMatrix[0].x,viewMatrix[2].x);
      vec2 offset=-vec2(dot(slope,right),dot(slope,V.xz))*vec2(.143,.43)*(.34+.86*nearField);
      vec2 border=min(st,1.-st);
      vec3 mirror=texture2D(mirrorTex,clamp(st+offset*smoothstep(vec2(0.),vec2(.122),border),.001,.999)).rgb;
      float clear=1.-smoothstep(.1,22.+8.*mineralPlume,shore);
      float tint=clamp(.75*clear+.18*nearField+.077*gust+.118*mineralPlume+.066*windZone,0.,1.);
      vec3 volume=mix(deepSea,clearSea,tint);
      volume+=vec3(.067,.115,.097)*(.61*ripple.z+.38*chop.z+.33*(gust-.5)+heightSea);
      volume*=1.-.19*(1.-smoothstep(.11,1.81,shore));
      #ifdef PANORAMA_BASIN
        if(wpSea.z<200.||wpSea.z>6400.||wpSea.x<-3850.||wpSea.x>3800.||(wpSea.x<-2900.&&wpSea.z>3900.))discard;
      #endif
      #ifdef GLACIAL
        // Fine mineral suspension gives the glacial water a bright, diffuse body.
        volume+=vec3(.043,.085,.088)*(.37+.63*mineralPlume)*smoothstep(.0,.31,up);
        float bounce=.142+.568*fresnel;
      #else
        float bounce=.175+.602*fresnel;
      #endif
      #ifdef PANORAMA_LAKE
        float inflow=smoothstep(4200.,700.,length(wpSea.xz-vec2(400.,3900.)));
        volume=mix(deepSea,clearSea,.46+.30*inflow+.18*mineralPlume);
        volume+=vec3(.02,.09,.10)*(.4+.6*inflow);
        float csh=smoothstep(.41,.63,fnoise(wpSea.xz*.00072+vec2(.4+phase*.0008,1.1)));
        volume*=mix(.62,1.08,csh);
        bounce=.065+.21*fresnel;
      #endif
      #ifdef MARINA
        bounce+=.093;
      #endif
      // Surface flats on the DEM can continue for kilometres. Use shore
      // proximity for extinction so a distant lake bed is never visible.
      float opticalDepth=max(.08,.139+.056*shore+.69*max(.0,bed)+.21*(gust-.5));
      float windowStrength=clear*(1.-smoothstep(18.,42.,range))*smoothstep(.09,.64,V.y);
      volume=transmittedLight(volume,V,n,p,t,opticalDepth,windowStrength,chop.z);
      float lit=range<130.?siteSun(wpSea):1.;
      lit=mix(lit,1.,smoothstep(92.,129.,range));
      volume*=1.-(1.-lit)*.28;
      volume=mix(volume,vec3(.26,.42,.48),haze*.38);
      volume*=mix(vec3(1.),vec3(.83,.89,.945),ice*.62);
      #ifdef PANORAMA_LAKE
        vec3 color=mix(mix(volume,grade(volume,range,wpSea.y),.26),mirror,bounce);
        color+=vec3(.09,.151,.164)*(R.y-V.y)*.28*(1.-.86*night);
      #else
        vec3 color=mix(grade(volume,range,wpSea.y),mirror,bounce);
        color+=vec3(.09,.151,.164)*(R.y-V.y)*(1.-.86*night);
      #endif
      float coastBand=smoothstep(.08,.44,V.y)*(1.-smoothstep(18.,115.,range));
      float wv=fnoise(p*.28+t*.065);
      color=mix(color,color*vec3(.81,.929,.947)+vec3(.009,.024,.013)*wv,coastBand);
      color*=1.-.379*hullShade;

      vec3 sun=normalize(mix(vec3(.84,.64,-.73),vec3(solarDir.x,seaSunHeight,solarDir.y),lightMix));
      vec3 light=normalize(mix(sun,vec3(-solarDir.x,.48,solarDir.y),night));
      float glint=clamp(dot(light,R),0.,1.);
      float sparkle=pow(glint,88.)*.218+pow(glint,1250.)*1.51;
      float fleck=smoothstep(.21,.39,R.y-V.y)*smoothstep(.091,.37,ripple.z+chop.z+fine.z);
      vec3 sunColor=mix(vec3(1.,.986,.89),vec3(1.,.602,.29),lightMix);
      sunColor=mix(sunColor,vec3(.192,.26,.34),night);
      color+=sunColor*(sparkle+fleck*(.22+.48*glint))*(1.-.94*haze)*smoothstep(.0,.10,up)*mix(.22,1.,lit);

      if(shore<8.||foam>.001||range<36.){
        float lap=1.-smoothstep(.25,1.91,shore+.68*ripple.z+.34*sin(2.1*t+p.y)+.34*chop.z);
        float shallow=1.-smoothstep(.06,.49,bed+.51*ripple.z+.16*chop.z);
        float swash=max(lap,.77*shallow)*(1.-smoothstep(2.5,6.1,shore));
        // The static depth pass includes riprap and the jetty pilings.
        // Take the nearest obstruction from four sides of the wavelet.
        vec2 uv=siteUv(p);
        float proximity=siteInside(uv)*(1.-smoothstep(24.,36.,range));
        if(proximity>.001){
          vec2 e=(.26+.11*ripple.z+.068*sin(1.78*t+p.x+.69*p.y))/siteSize;
          float a=min(texture2D(siteContact,uv+e).r,texture2D(siteContact,uv-e).r);
          float b=min(texture2D(siteContact,uv+e*vec2(1.,-1.)).r,texture2D(siteContact,uv+e*vec2(-1.,1.)).r);
          float protrusion=siteMid.y+150.-300.*min(a,b)-wpSea.y;
          float meeting=proximity*smoothstep(-.11,.16,protrusion+.22*chop.z+.09*fine.z);
          color*=1.-.22*meeting;
          swash=max(swash,meeting*(.84+.15*sin(2.02*t-p.x-.65*p.y)));
        }
        #ifdef BEACH
          float br=sin(shore*2.35+1.84*t+.31*sin(p.y*.56)+ripple.z*1.11);
          swash+=.76*smoothstep(.73,.99,br)*(1.-smoothstep(.12,7.4,shore));
        #endif
        foam=frothMix(p,t,foam,swash,waterStyle.z*.75,chop.z+fine.z);
        color=mix(color,grade(vec3(.833,.924,.932)*mix(.77,1.,lit),range,wpSea.y),foam);
      }
      gl_FragColor=vec4(max(vec3(0.),color),1.);
    }`
  });
  const water=new T.Mesh(geometry,material);
  water.position.y=waterY;
  water.frustumCulled=false;
  water.userData.animate=(st,moving)=>{
    if(!moving)return;
    const {x,y,z}=moving.position;
    if(id==='market'){
      const t=.084*st.t,vx=48*cos(t),vz=12*sin(t),speed=Math.hypot(vx,vz);
      transit.set(x,z,vx/speed,vz/speed);
      plume.set(3.6,1.27,mix(.21,.98,speed/48),-.5*576/pow(speed,3));
    }else if(id==='cove'){
      const th=.16*st.eventTime;
      material.uniforms.paddleTime.value=st.eventTime;
      transit.set(x,z,sin(th),cos(th));
      plume.set(2.48,.36,st.special?.54:0,1/36);
    }else if(id==='bay'){
      transit.set(x,z,0,1);plume.set(4.6,1.91,1.-ease(2.71,4.37,y-waterY),0);
    }
  };
  water.userData.dispose=()=>{bank.dispose();wind.dispose()};
  return water;
}

// Lynn Canyon has a descending stream, so a flat reflecting plane would cut
// through the measured rock and pool elevations. Fit a continuous ribbon to
// a smoothed low point from each cross section and advect foam downstream.
function canyonRiver(U,path,ground){
  const line=new T.CatmullRomCurve3(path.map(([x,z,y])=>v(x,y,z)));
  const n=Math.ceil(line.getLength()/.43),across=40,rows=[],xyz=[],stream=[],indices=[];
  let length=0;
  for(let j=0;j<=n;j++){
    const t=j/n,p=line.getPointAt(t),f=line.getTangentAt(t);
    const r=new T.Vector2(-f.z,f.x).normalize();
    if(j)length+=p.distanceTo(rows[j-1].p);
    let low=Infinity;
    for(let k=-7;k<=7;k++)low=min(low,ground(p.x+r.x*k,p.z+r.y*k)+.013*k*k);
    rows.push({p,r,bed:low+.86,s:length});
  }
  for(let j=0;j<=n;j++){
    const row=rows[j];
    let y=0;
    for(let k=-5;k<=5;k++)y+=rows[clamp(j+k,0,n)].bed*(6-abs(k));
    row.y=y/36;
    // The raster contains a transverse sill near the lower bend. Keep
    // a continuous free surface over it, with a rapid below the lip.
    if(row.p.x>-7){
      const lower=mix(92.06,89.95,ease(35.8,40.8,row.p.x));
      row.y=mix(row.y,lower,ease(-8.,-3.,row.p.x)*(1-ease(62,77,row.p.x)));
    }
    if(j)row.y=min(row.y,rows[j-1].y);
  }
  for(let j=0;j<=n;j++){
    const {p,r,s,y}=rows[j],grade=(rows[max(j-4,0)].y-rows[min(j+4,n)].y)/3.4;
    const fall=ease(.018,.37,grade),width=10.6-.93*fall+8.4*ease(60,79,p.x);
    // The broad reach lies east of the bridge: align cross sections with
    // the grid here, so the inside of a tight turn cannot fold over.
    const reach=ease(4,23,p.x)*(1-ease(53,72,p.x));
    for(let k=0;k<=across;k++){
      const u=k/across*2-1,side=mix(width,20.,reach)*u;
      const x=p.x+side*r.x*(1-reach),z=p.z+side*mix(r.y,1,reach);
      const high=y-1.95*ease(.78,1,abs(u));
      const clearance=high-ground(x,z);
      xyz.push(x,high,z);stream.push(side,s,fall,min(clearance,1.2));
      if(j&&k){
        const i=j*(across+1)+k,upper=i-across-1;
        // Omit quads fully buried in the gorge. Leave a generous band
        // behind the shoreline for wave crests and irregular cliffs.
        const gap=max(stream[4*upper-1],stream[4*i-1],stream[4*i+3],stream[4*upper+3]);
        if(gap>=-3.6)indices.push(upper-1,i-1,i,upper-1,i,upper);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('stream',new T.Float32BufferAttribute(stream,4));
  geometry.setIndex(indices);
  const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,
    vertexShader:`
    attribute vec4 stream;
    varying vec4 river;
    varying vec3 world;
    uniform float phase;
    void main(){
      river=stream;world=position;
      world.y+=(.023+.09*stream.z)*sin(stream.y*3.7-5.1*phase+.61*stream.x)*cos(stream.x*2.19+stream.y);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader:GLSL+siteLight+`
    varying vec4 river;
    varying vec3 world;
    uniform float phase;
    void main(){
      float d=length(cameraPosition-world);
      float fall=river.z;
      vec2 uv=river.xy;
      // Foam accelerates through the steep reach. The wake decays downstream.
      float spray=max(fall,smoothstep(120.,134.,uv.y)*(1.-smoothstep(136.,149.,uv.y)));
      spray=max(spray,smoothstep(207.,214.,uv.y)*(1.-smoothstep(215.,226.,uv.y)));
      float drift=phase*1.13;
      float boil=fnoise(uv*.78-vec2(.15,1.5)*phase);
      float eddy=fnoise(uv*.34+vec2(.32,-.51)*phase);
      vec2 flow=vec2(uv.x+.59*eddy+.38*boil,uv.y-drift);
      float streak=N((flow-vec2(0.,phase*1.4))*vec2(4.2,.66)+boil);
      float ripple=N(flow*vec2(2.,8.1)+eddy*1.73);
      float lace=fnoise(flow*vec2(2.9,1.76)+boil*2.);
      float edge=1.-smoothstep(.015,.42,river.w);
      float foam=smoothstep(.28,.81,.52*streak+.25*boil+.23*lace+.095*fall);
      float white=(.12+.46*foam)*fall+.49*spray*foam+.36*edge*foam;
      white+=.31*spray*smoothstep(.31,.83,lace*.7+boil*.3);
      white+=.26*smoothstep(.66,.88,lace+.14*spray)*(.4+.6*streak);
      float sun=siteSun(world+vec3(0.,.12,0.));
      float bed=smoothstep(.07,.74,river.w);
      float pool=smoothstep(137.,151.,uv.y)*(1.-smoothstep(172.,189.,uv.y))+.62*smoothstep(216.,228.,uv.y);
      vec3 color=mix(vec3(.17,.466,.403),vec3(.017,.189,.176),bed);
      color=mix(color,vec3(.012,.133,.169),pool*bed*.81);
      color*=.59+.51*eddy+.20*boil;
      color+=vec3(.099,.322,.263)*(.46*spray+.29*boil+.25*sun);
      vec3 sky=mix(vec3(.032,.098,.112),vec3(.52,.729,.788),smoothstep(.35,.76,ripple*.58+eddy*.42));
      color=mix(color,sky,.19+.13*pool);
      color+=vec3(.62,.77,.83)*smoothstep(.75,.94,ripple*.69+lace*.31)*(.64+.4*sun);
      color=mix(color,vec3(.81,.925,.962)*(.77+.32*ripple),clamp(white,0.,.98));
      color*=mix(vec3(.69,.82,.89),vec3(1.14,1.12,1.05),sun);
      gl_FragColor=vec4(grade(color,d,world.y),1.);
    }`
  });
  return new T.Mesh(geometry,material);
}
