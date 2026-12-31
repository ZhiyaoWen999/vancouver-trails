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
    coal:[0x0d4059,0x287472,.45,.71,.5],canada:[0x0d4059,0x287472,.45,.71,.5],
    science:[0x0f3d50,0x33726b,.31,.58,.44],kits:[0x144465,0x458c8a,.78,.88,.83],
    victoria:[0x0a3751,0x327767,.51,.83,.6],highway:[0x15405b,0x3c7371,.42,.89,.41],
    golden: [0x0a3046,0x39615b,.18,.412,.11],
    cove:   [0x0d374c,0x337b76,.49,.71,.37],
    light:  [0x124662,0x2b9591,1.14,1.04,1.05],
    bay:    [0x17506c,0x4b9a92,.86,.92,.91],
    whiterock: [0x0a4561,0x44958d,.54,.69,.37],
    steveston: [0x1e4549,0x628477,.32,.58,.28],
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
  const lake=id==='golden'||id==='joffre'||id==='lake'||id==='panorama'||id==='wedge',distant=id==='grouse'||id==='cypress'||id==='chief';
  const {geometry,wind}=isPacific(id)?swellSurface(178,136,20100):id==='golden'||id==='panorama'||id==='chief'||id==='porteau'||id==='wedge'?swellSurface(180,120,id==='chief'?18000:12500):distant?swellSurface(80,46,6750):swellSurface(200,145,6750);
  const extent=isPacific(id)?996:id==='golden'?478:id==='panorama'||id==='chief'?3800:id==='wedge'?2200:lake?912:408;
  const bank=shoreDistance(ground,waterY,extent,distant?8:448);
  const transit=new T.Vector4(0,0,1,0),plume=new T.Vector4(1,1,0,0);
  const wildlife=id==='steveston'||id==='whiterock'||['coal','canada','victoria'].includes(id);
  if(id==='porteau')U.billWake=uniform(new T.Vector4(0,0,-40,0));
  if(id==='golden'){
    U.paddler=uniform(new T.Vector4(157.68,63.39,.928,-.372));
    U.paddleWake=uniform(new T.Vector2(0,0));
    U.eddies=uniform(Array.from({length:4},()=>new T.Vector4(0,0,99,0)))
  }
  if(wildlife){
    U.sealWake=uniform([new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]);
    U.sealTrack=uniform([new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]);
  }
  const shared=`
    uniform float phase;
    uniform float paddleTime;
    #ifdef BEACH
      uniform vec4 bayGlow[6];
    #endif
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
  const clearLake=(id==='golden'||id==='lake'||id==='joffre')&&!rawBase;
  const material=new T.ShaderMaterial({
    transparent:clearLake||id==='grouse',
    uniforms:{...U,waterStyle:uniform(new T.Vector4(waves,windScale,wash,extent)),soundings:uniform(bank),
      paddleTime:uniform(0),windSea:uniform(wind),deepSea:uniform(v(...rgb(deep))),clearSea:uniform(v(...rgb(shoal))),
      seaSunHeight:uniform(id==='cypress'?.10:.255),transit:uniform(transit),plume:uniform(plume)},
    defines:{...(id==='porteau'?{HERON:1}:{}),...(clearLake?{CLEAR_LAKE:1}:{}),...(wildlife?{SEAL_WAKE:1}:{}),...(id==='golden'?{ALOUETTE:1}:lake?{GLACIAL:1}:{}),...(id==='panorama'?{PANORAMA_BASIN:1}:{}),...(id==='chief'||id==='porteau'?{HOWE:1}:{}),...(id==='chief'&&!rawBase?{SQUAMISH:1}:{}),...(id==='wedge'?{WEDGE_BASIN:1}:{}),...((id==='panorama'||id==='wedge')&&!rawBase?{PANORAMA_LAKE:1}:{}),...(id==='bay'?{BEACH:1}:{}),...(id==='whiterock'?{PIER:1}:{}),...(id==='cypress'?{INLET:1}:{}),...(id==='grouse'?{PASSAGE:1}:{}),...(id==='cove'?{KAYAK:1}:{}),
      ...(['bay','market','cove','golden',...pacificStops].includes(id)?{VESSEL:1}:{}),...(id==='market'?{MARINA:1}:{})},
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
    #ifdef HERON
      uniform vec4 billWake;
    #endif
    #ifdef ALOUETTE
      uniform vec4 paddler,eddies[4];
      uniform vec2 paddleWake;
    #endif
    #ifdef SEAL_WAKE
      uniform vec4 sealWake[2],sealTrack[2];
    #endif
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
      #ifdef HERON
        // Use the same water normals as the sky and bird reflections.
        vec2 beak=p-billWake.xy;
        float age=t-billWake.z;
        if(age>=0.&&age<2.6&&dot(beak,beak)<3.24){
          float r=length(beak),wave=r-age*.65;
          float group=exp(-33.*wave*wave-1.16*age)*smoothstep(.0,.151,age);
          slope+=beak/max(.03,r)*.269*group*cos(85.*wave);
          foam+=.24*exp(-26.*r-6.2*age);
        }
      #endif
      #ifdef SEAL_WAKE
        // Disturb the same normals used for the sky and boat reflection.
        // Advect the ripples by the animal's actual horizontal velocity.
        for(int i=0;i<2;i++){
          vec4 f=sealWake[i],track=sealTrack[i];
          vec2 delta=p-f.xy;
          if(f.z>0.&&dot(delta,delta)<2.56){
            vec2 dir=track.xy,rightFin=vec2(-dir.y,dir.x);
            float behind=-dot(delta,dir),width=dot(delta,rightFin);
            vec2 h=delta+track.zw*min(.94,length(delta));
            float radius=length(h)+.02*chop.z+.017*fine.z;
            float pulses=sin(40.*radius-8.1*t+sin(15.*radius-3.2*t));
            float wave=(1.-smoothstep(.14,1.02,radius))*f.z;
            float wedge=abs(width)-.15-.22*max(0.,behind);
            float tail=smoothstep(.0,.27,behind)*(1.-smoothstep(.34,1.35,behind))*f.z;
            float front=exp(-65.*wedge*wedge)*tail;
            slope+=h/max(.08,length(h))*(.186*pulses+.079*cos(77.*radius-11.4*t))*wave;
            slope+=rightFin*sign(width)*.174*sin(wedge*48.-t*5.)*front+smallWaves*(front+wave)*.6;
            float outline=length(vec2(width,max(0.,abs(behind-.33)-.36)));
            hullShade=max(hullShade,(1.-smoothstep(.06,.26,outline))*f.z);
            foam=max(foam,(.136*wave+.18*front)*smoothstep(.0,.3,fine.x+chop.z));
          }
        }
      #endif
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
      #ifdef ALOUETTE
        vec2 offsetLake=p-paddler.xy,beamAxis=vec2(-paddler.w,paddler.z);
        float lateral=dot(offsetLake,beamAxis),along=dot(offsetLake,paddler.zw);
        float hullProximity=abs(lateral)+.082*along*along;
        // The open boat has a floor below the surface. Clip only the
        // footprint of its immersed cross section, even after a turn.
        float stem=abs(along)/2.278;
        float draught=.134+heightSea-.205*stem*stem*stem*stem;
        float depth=clamp(draught/.393,0.,1.);
        float halfBeam=.462*pow(max(0.,1.-stem*stem),.82)*sqrt(depth*(2.-depth));
        if(abs(lateral)<halfBeam+.014&&draught>.003)discard;
        float waterlineFoam=0.;
        if(range<14.&&paddleWake.y>.5){
          // A diverging bow pair and four successive paddle contacts.
          // Contacts are fixed in world space as the boat passes them.
          float speed=abs(paddleWake.x);
          float aft=2.14-along*sign(paddleWake.x);
          float bloom=smoothstep(0.,.68,aft)*(1.-smoothstep(2.2,11.,aft))*smoothstep(.04,2.3,speed);
          float front=abs(lateral)-min(.69*aft,.252+.235*aft)+.14*fine.z;
          float crests=cos(front*19.-aft*1.9+fine.y*.55);
          float width=1.-smoothstep(.05,.24+max(0.,aft)*.082,abs(front));
          slope+=beamAxis*sign(lateral)*crests*width*bloom*.114;
          foam+=bloom*width*(.15+.12*crests+fine.z*.17);
          waterlineFoam+=bloom*(.35+.65*gust)*(.52+.48*crests)*width;
          for(int i=0;i<4;i++){
            vec4 hit=eddies[i];
            if(hit.z>=2.7)continue;
            vec2 v=p-hit.xy;
            float radial=length(v)+chop.z*.046;
            float delta=radial-.085-.89*hit.z;
            float ttl=(1.-smoothstep(.04,2.65,hit.z))*hit.w;
            float ring=ttl*(1.-smoothstep(.01,.235+.08*hit.z,abs(delta)));
            float swirl=ttl*exp(-radial*5.);
            slope+=v/max(.063,abs(radial))*(ring*sin(38.*delta)*.126+swirl*fine.z*.27);
            foam+=.18*ring+.51*swirl*(.8+fine.z);
            waterlineFoam+=.36*ring*(.5+.5*sin(42.*delta))+.63*swirl*(.95+2.*fine.z);
          }
        }
      #endif
      #if defined(HOWE)||defined(PANORAMA_LAKE)
        // Use metre-scale chop below and a filtered, long-wavelength slope
        // from the lookout. A small normal map alone vanishes in the distance.
        float breeze=smoothstep(44.,480.,range);
        vec2 w=vec2(p.x*.031+p.y*.013,p.y*.133)+t*vec2(-.014,.117);
        float rippleD=N(w)-.5;
        float coarseD=fnoise(w*.079+3.4)-.5;
        slope+=breeze*vec2(.047*rippleD+.034*coarseD,.083*rippleD-.039*coarseD);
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
        float inflow=1.-smoothstep(700.,4200.,length(wpSea.xz-vec2(400.,3900.)));
        #ifdef WEDGE_BASIN
          float field=fnoise(p*.0043+vec2(.5,t*.002));
          float bankTint=1.-smoothstep(1.,37.,shore);
          float silt=fnoise(.012*p+vec2(t*.001,.62)*field);
          volume=mix(vec3(.04,.274,.344),vec3(.196,.627,.636),.23+.37*field+.31*silt);
          volume+=vec3(.09,.144,.136)*(.37+.43*mineralPlume)*bankTint;
          volume*=.84+.17*smoothstep(.14,5.,shore);
          bounce=.109+.283*fresnel+.074*windZone;
        #else
          // At Panorama Ridge the lake is viewed from well above. Suspended
          // minerals lighten the centre, dark slopes reflect near the rim.
          float cloudShade=smoothstep(.274,.754,fnoise(p*.00099+vec2(.4+phase*.0008,1.1)));
          float drift=fnoise(p*vec2(.0026,.0044)+vec2(4.+t*.0008,.8)+cloudShade);
          float pattern=N(p*vec2(.059,.118)+t*.087+drift*.85);
          float sky=smoothstep(.265,.783,dot(mirror,vec3(.26,.61,.13)));
          volume=mix(vec3(.012,.251,.363),vec3(.26,.706,.799),.11+.29*inflow+.33*cloudShade+.24*sky);
          volume+=vec3(.041,.105,.115)*(drift-.52)+vec3(.047,.062,.067)*(pattern-.5);
          bounce=.107+.146*fresnel+.036*sky;
        #endif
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
        vec3 body=mix(volume,grade(volume,min(range,1140.),wpSea.y),.35+.65*night);
        vec3 color=mix(body,mirror,bounce);
        #ifdef PANORAMA_BASIN
          // Broken sky glitter, filtered at long range so it never reads
          // as a continuous stripe across the lake.
          vec2 across=normalize(vec2(-.414,.909));
          float ray=dot(normalize(p),across);
          float band=pow(max(.0,ray),196.)*smoothstep(1760.,3170.,range)*(1.-smoothstep(3270.,4980.,range));
          float flash=N(p*vec2(.071,.237)+vec2(.04,-.24)*t);
          color+=vec3(.87,.949,1.)*band*(.041+.62*smoothstep(.81,.995,flash))*(1.-night)*(1.-haze);
        #endif
        color+=vec3(.09,.151,.164)*(R.y-V.y)*.28*(1.-.86*night);
      #else
        vec3 color=mix(grade(volume,range,wpSea.y),mirror,bounce);
        color+=vec3(.09,.151,.164)*(R.y-V.y)*(1.-.86*night);
      #endif
      #ifdef ALOUETTE
        // Tea-dark gravel shallows, clearer glacier-free water than the
        // turquoise alpine basins. Keep wavelet reflections at the margin.
        float shoreTint=1.-smoothstep(1.,19.,shore);
        vec3 deepLake=mix(vec3(.032,.141,.202),vec3(.196,.29,.261),shoreTint);
        deepLake+=vec3(.026,.044,.061)*fnoise(p*vec2(.069,.66)+.029*t);
        deepLake*=.91+.15*gust+.67*chop.z+.31*fine.z;
        float gloss=clamp(.219+.659*fresnel+.071*(windZone-.37),.16,.91);
        color=mix(grade(deepLake,range,wpSea.y),mirror,gloss);
        color+=vec3(.061,.116,.172)*(R.y-V.y)*(1.-night);
        color+=vec3(.19,.26,.245)*waterlineFoam*(1.-.87*night);
        float contact=hullProximity;
        color*=.57+.43*smoothstep(.27,.84,contact);
        color+=vec3(.094,.141,.163)*exp(-9.*abs(contact-.448))*(.45+.35*fine.z)*(.84-.61*night);
      #endif
      #ifdef PASSAGE
        // From the tram, reflected sky is diluted by the long column of
        // air between the forest shoulder and the distant strait.
        float rippleBand=fnoise(p*vec2(.00084,.0021)+.002*t);
        vec3 distant=mix(vec3(.102,.237,.322),vec3(.309,.458,.553),rippleBand);
        distant=mix(distant,vec3(.427,.571,.68),smoothstep(1630.,13500.,range)*.69);
        vec3 basin=mix(grade(distant,573.,wpSea.y),mirror,.072+.102*fresnel);
        color=mix(color,basin,smoothstep(500.,2340.,range));
      #endif
      #ifdef KAYAK
        // From Quarry Rock a single pixel can cover metres of inlet.
        // Resolve the wind streaks in world space and soften only the
        // reflected cloud contrast, keeping the boat wakes intact below.
        float fetch=smoothstep(78.,280.,range)*smoothstep(.0,.092,V.y);
        vec2 wind=vec2(.77*p.x-.64*p.y,.64*p.x+.77*p.y);
        float squall=fnoise(wind*.0097+t*.004);
        float capillary=N(wind*vec2(.36,.32)+t*vec2(.035,-.13)+squall*2.1);
        float streaks=fnoise(p*vec2(.034,.117)-t*.04+1.87*squall);
        float choppy=smoothstep(.28,.75,.55*squall+.45*streaks);
        vec3 current=mix(vec3(.069,.148,.191),vec3(.153,.248,.29),choppy);
        current+=vec3(.091,.106,.121)*((.73*capillary+.27*streaks)-.5);
        float spec=.094+.374*fresnel+.041*(1.-choppy);
        vec3 inlet=mix(grade(current,min(range,1130.),wpSea.y),mirror,spec);
        color=mix(color,inlet,fetch*.73);
      #endif
      #ifdef HOWE
        float farEffect=smoothstep(185.,1120.,range);
        float swell=fnoise(p*vec2(.004,.006)+t*.003);
        float squall=N(p*vec2(.088,.15)+t*.032+1.35*swell);
        vec3 sound=mix(vec3(.042,.162,.214),vec3(.163,.373,.461),.61+.25*coarseD+.09*rippleD+.40*(swell-.5));
        #ifdef SQUAMISH
          // Suspended glacial silt enters west of the terminal. The current
          // sweeps south around the spit and spreads into deeper Howe Sound.
          vec2 q=p+vec2(2130.,250.);
          float spread=smoothstep(-170.,2170.,q.y);
          float eddies=fnoise(p*.0022+4.*swell);
          float front=abs(q.x-140.+q.y*.49+145.*sin(q.y*.005)+(116.+256.*spread)*(eddies-.5));
          float plume=(1.-smoothstep(85.,433.+1212.*spread,front))*(1.-spread);
          float shoal=(1.-smoothstep(90.,2190.,q.y+290.*(swell-.51)))*smoothstep(-2250.,-952.,p.x);
          vec3 jade=mix(vec3(.137,.355,.372),vec3(.372,.573,.511),.73*plume+.23*(eddies-.38));
          sound=mix(sound,jade,.93*plume+.70*shoal*(1.-plume));
        #endif
        sound+=vec3(.06,.075,.08)*((squall-.5)*.65+.38*rippleD);
        vec3 loch=mix(grade(sound,min(range,433.),wpSea.y),mirror,.166+.216*fresnel);
        loch+=vec3(.087,.114,.13)*smoothstep(2800.,10500.,range)*(1.-night);
        color=mix(color,loch,farEffect);
      #endif
      float coastBand=smoothstep(.08,.44,V.y)*(1.-smoothstep(18.,115.,range));
      float wv=fnoise(p*.28+t*.065);
      color=mix(color,color*vec3(.81,.929,.947)+vec3(.009,.024,.013)*wv,coastBand);
      #ifdef SEAL_WAKE
        color=mix(color,vec3(.062,.159,.166),.27*hullShade);
      #endif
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
      #ifdef PIER
        if(night>.0){
          float amber=smoothstep(.065,.64,night);
          vec2 delta=p-cameraPosition.xz;
          vec2 rays=normalize(delta);
          float harbourBand=fnoise(vec2(68.*rays.x,3.2));
          float wind=N(vec2(139.*rays.x+t*.4,range*2.1-t*1.01));
          float marks=N(vec2(355.*rays.x+1.61*wind,3.79));
          vec3 shimmer=vec3(.07,.115,.168)*wind*wind;
          shimmer+=vec3(.708,.404,.174)*pow(wind,2.)*pow(marks,3.)*smoothstep(.393,.716,harbourBand);
          color+=amber*shimmer*smoothstep(8.,55.,range)*(1.-.48*haze);
          vec3 source=pierLampVector(wpSea);
          float local=exp(-.044*dot(source.xz,source.xz));
          color+=vec3(.45,.239,.088)*amber*local*(.27+.78*wind);
        }
      #endif
      #ifdef INLET
        float dusk=smoothstep(.017,.655,night);
        if(dusk>.0){
          // Mirror the lights in bearing rather than repeating the vertical
          // facades on a flat surface. Modulate the path with driven waves.
          vec2 delta=wpSea.xz-cameraPosition.xz;
          float angleX=delta.x/max(2.,delta.y);
          float chisel=N(vec2(angleX*88.,delta.y*.28+.68*t));
          float wavelets=N(vec2(angleX*480.+.81*chisel,delta.y*.93+t));
          float u=angleX+.005*(chisel+wavelets-1.);
          vec3 glimmer=vec3(.036,.077,.142)+mirror*vec3(.318,.351,.408);
          float lamps=N(vec2(u*189.+.5,77.));
          float islands=fnoise(vec2(u*27.,11.));
          float wash=.075+1.48*pow(lamps,3.2);
          float rippleLight=.18+.99*wavelets+.34*chisel;
          float farShore=smoothstep(1230.,2170.,wpSea.z);
          vec3 shorelight=mix(vec3(.194,.388,.546),vec3(.936,.494,.173),smoothstep(.16,.52,islands));
          glimmer+=shorelight*wash*rippleLight*(.091+.743*farShore);
          glimmer+=vec3(.059,.086,.097)*wavelets*wavelets;
          for(int k=0;k<2;k++){
            float v=k==0?.302:.682;
            vec2 base=vec2(356.-937.*v,1214.+874.*v)-cameraPosition.xz;
            float q=abs(u-base.x/base.y);
            float rangeLight=base.y-delta.y;
            float streak=(.59*exp(-284.*q)+.29*exp(-52.*q))*exp(-abs(rangeLight-82.)*.009);
            glimmer+=vec3(.648,.873,1.)*streak*rippleLight;
          }
          color=mix(color,glimmer,dusk*step(.1,delta.y)*(1.-.41*haze));
        }
      #endif
      #ifdef BEACH
        // Wave-broken light paths from the active shells towards the viewer.
        if(night>.22){
          vec2 ray=normalize(p-cameraPosition.xz);
          vec2 lightUV=vec2(length(p-cameraPosition.xz),atan(ray.y,ray.x));
          float crests=N(vec2(lightUV.x*2.35-t*1.16,lightUV.y*87.));
          float wave=.13+.84*smoothstep(.36,.82,crests);
          float shine=smoothstep(.54,.9,N(vec2(lightUV.x*3.9+t,lightUV.y*195.)));
          float reach=1.-smoothstep(231.,448.,range);
          float bearing=N(vec2(floor(lightUV.y*143.)+.5,7.));
          color+=vec3(.856,.479,.187)*(.07+.12*shine)*pow(bearing,3.);
          color+=vec3(.057,.081,.146)*(.21+.63*crests);
          for(int i=0;i<6;i++){
            vec4 shell=bayGlow[i];
            vec2 aim=normalize(vec2(-190.,shell.w)-cameraPosition.xz);
            float gap=length(aim-ray)+.079*(gust-.5)+.037*(crests-.5);
            float ribbon=exp(-20.*abs(gap))+.31*exp(-6.8*abs(gap));
            color+=shell.rgb*(wave+shine*.49)*ribbon*1.42*reach*(1.-haze*.8);
          }
        }
      #endif
      float alpha=1.;
      #ifdef PASSAGE
        // The real mesh ends 6.75 km away. Blend into the matching low
        // part of the sky panorama well before the last circular ring.
        alpha=1.-smoothstep(3870.,6590.,range);
      #endif
      #ifdef CLEAR_LAKE
        // The surveyed bed and shore stones remain visible at the waterline.
        // Fade to the opaque mineral colour well before the DEM lake flat.
        float nearBank=1.-smoothstep(.13,4.85,shore);
        float edgeGlass=1.-smoothstep(.014,.265,bed+.056*(wv-.5));
        alpha-=nearBank*edgeGlass*(1.-smoothstep(38.,81.,range))*(.988-.29*fresnel)*(1.-ice);
        #ifdef ALOUETTE
          color+=vec3(.03,.044,.058)*nearBank*(.54+.41*wv)*(1.-night);
        #else
          color+=vec3(.068,.121,.118)*nearBank*(.54+.41*wv)*(1.-night);
        #endif
      #endif
      gl_FragColor=vec4(max(vec3(0.),color),alpha);
    }`
  });
  const water=new T.Mesh(geometry,material);
  water.position.y=waterY;
  water.frustumCulled=false;
  water.userData.animate=(st,moving)=>{
    if(isPacific(id)){
      if(!moving){plume.z=0;return}
      transit.set(moving.x,moving.z,sin(moving.a),-cos(moving.a));
      plume.set(moving.length??3.1,moving.width??1.18,moving.wake||0,0);
      return
    }
    if(!moving)return;
    const {x,y,z}=moving.position;
    if(id==='market'){
      const t=.084*st.t,vx=48*cos(t),vz=12*sin(t),speed=Math.hypot(vx,vz);
      transit.set(x,z,vx/speed,vz/speed);
      plume.set(3.6,1.27,mix(.21,.98,speed/48),-.5*576/pow(speed,3));
    }else if(id==='golden'){
      const a=moving.rotation.y;
      const b=st.canoe;
      transit.set(x,z,sin(a),cos(a));plume.set(2.37,.455,.34*(b?.traffic??1),-1/56);
      if(b){
        U.paddler.value.set(b.x,b.z,sin(b.a),-cos(b.a));
        U.paddleWake.value.set(b.speed,1);
        U.eddies.value.forEach((v,i)=>{
          const e=b.contacts[i];
          if(e)v.set(e.x,e.z,b.clock-e.t,e.catch?1:.72);
          else v.set(0,0,99,0)
        })
      }else{
        U.paddler.value.set(157.68,63.39,.928,-.372);
        U.paddleWake.value.set(0,0)
      }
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
