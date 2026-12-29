// Shared ocean geometry and filtered micro-wave spectrum. Each caller owns
// these resources and can dispose them independently on fast travel.
function swellSurface(sectors=240,rings=158,reach=4200) {
  // A continuous polar mesh follows the eye. Wave phase stays in world space.
  const positions=[], triangles=[];
  for(let i=0;i<=rings;i++){
    const radius=1.85*Math.expm1(i*Math.log1p(reach/1.85)/rings);
    for(let j=0;j<sectors;j++){
      const a=j*TAU/sectors;
      positions.push(radius*cos(a),0,radius*sin(a));
      if(!i)continue;
      const k=i*sectors+j, next=i*sectors+(j+1)%sectors;
      triangles.push(k-sectors,next,k);
      if(i>1)triangles.push(k-sectors,next-sectors,next);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(triangles);

  // Periodic wave spectrum. Bake height derivatives once, then sample three
  // travelling bands with different wavelengths, bearings and phase velocities.
  const width=256, count=width*width;
  const surface=new Float32Array(count*3), samples=new Uint8Array(count*4);
  const sine=Float32Array.from({length:width},(_,i)=>sin(TAU*i/width));
  for(let k=0;k<40;k++){
    const azimuth=TAU*hash(137,k), freq=8+22*hash(91,k);
    const u=Math.round(freq*cos(azimuth)), w=Math.round(freq*sin(azimuth));
    const offset=Math.floor(256*hash(61,k));
    for(let j=0,index=0;j<width;j++){
      let a=w*j+offset;
      for(let i=0;i<width;i++,a+=u,index+=3){
        const slope=sine[(a+64)&255]/freq;
        surface[index]+=slope*u;
        surface[index+1]+=slope*w;
        surface[index+2]+=sine[a&255];
      }
    }
  }
  for(let i=0;i<count;i++){
    samples[i*4]=255*clamp(.5+surface[3*i]*.047);
    samples[i*4+1]=255*clamp(.5+surface[3*i+1]*.047);
    samples[i*4+2]=255*clamp(.5+surface[3*i+2]*.034);
    samples[i*4+3]=255;
  }
  const wind=new T.DataTexture(samples,width,width,T.RGBAFormat);
  wind.wrapS=wind.wrapT=T.RepeatWrapping;
  wind.generateMipmaps=true;
  wind.magFilter=T.LinearFilter;
  wind.minFilter=T.LinearMipmapLinearFilter;
  wind.anisotropy=4;
  wind.needsUpdate=true;
  return {geometry,wind};
}

// Shared optical detail. Heights are local estimates, not measured bathymetry.
// Only the close, downward-looking shoreline needs a refracted bottom sample.
const littoralGLSL=`
  uniform sampler2D mineral;
  vec3 transmittedLight(vec3 body,vec3 V,vec3 n,vec2 p,float t,float depth,float strength,float agitation){
    if(strength<.008)return body;
    vec3 ray=refract(-V,n,.751);
    float path=depth/max(.59,-ray.y);
    vec2 bed=p+ray.xz*path;
    vec4 reef=texture2D(mineral,bed*.38);
    float grain=texture2D(mineral,bed*1.263).b;
    float rough=N(bed*.57+reef.rg*.33);
    // Light filaments migrate across the bottom independently of the viewer.
    vec2 eddy=vec2(.24,-.13)*t+agitation*.24;
    vec2 warp=vec2(N(bed*2.54+eddy),N(bed.yx*2.7-eddy));
    vec2 threads=vec2(N(bed*4.9+.84*warp-eddy),N(bed.yx*3.8-.74*warp+eddy));
    float glow=1.-smoothstep(.017,.11,min(abs(threads.x-.5),abs(threads.y-.5)));
    vec3 rock=mix(vec3(.233,.233,.173),vec3(.677,.617,.453),smoothstep(.19,.78,rough*.41+reef.a*.59));
    rock*=.57+.43*reef.b+.34*grain;
    vec3 transparency=exp(-path*vec3(.84,.455,.379));
    vec3 refracted=mix(body,rock,transparency);
    refracted+=vec3(.118,.159,.132)*glow*(1.-haze)*(1.-night)*transparency;
    return mix(body,refracted,strength*.45);
  }
  // Two staggered fields of small, independently timed raindrop impacts.
  vec2 drops(vec2 p,float t){
    vec2 cell=floor(p),q=fract(p);
    vec3 rnd=texture2D(mineral,(cell+.5)/256.).rba;
    q-=.39+.22*rnd.xy;
    float age=fract(t*.98+2.49*rnd.z);
    float r=length(q),a=r-.404*age;
    float ring=(1.-smoothstep(.016,.093,abs(a)))*sin(a*41.);
    return q/max(.002,r)*ring*(1.-age)*smoothstep(0.,.08,age);
  }
  vec2 rainSlope(vec2 p,float t,float d){
    // The climate controller encodes the rain preset with haze=.62.
    if(abs(haze-.62)>.005||d>28.)return vec2(0.);
    vec2 hit=drops(2.7*p,t)+drops(3.2*p+vec2(.47,.69),t*1.13);
    return .178*hit*(1.-smoothstep(10.,28.,d));
  }
  // Narrow lace on breaking fronts, then larger holes in the receding wash.
  float frothMix(vec2 p,float t,float foam,float breaker,float energy,float turbulence){
    vec2 drift=p+vec2(.089,-.132)*t;
    float air=N(drift*5.7);
    float voids=N(p*2.1+vec2(.18,.29)*t+.48*air);
    float lace=smoothstep(.26,.72,.62*air+.38*voids+.56*turbulence);
    float irregular=.49+.38*lace+.21*voids;
    return clamp((foam*(.53+.61*lace)+breaker*energy*irregular),.0,.90);
  }
`;

// First Narrows. World units are metres, phase is simulation time in seconds.
function tidalWater(U, y) {
  const {geometry,wind}=swellSurface();

  // The surveyed fringe carries both horizontal distance from the wall (R)
  // and local bed depth (G). No-data beyond the intertidal strip is open water.
  const profile=new Uint8Array(128*512*2);
  for(let j=0;j<512;j++){
    const t=j-136, wall=outer(t)+1.53;
    for(let i=0;i<128;i++){
      const x=i-72, dx=x-wall, index=2*(j*128+i);
      const depth=dx<0?0:dx>15?4:y-bankFloor(x,t);
      profile[index]=255*clamp((dx+2)/30);
      profile[index+1]=255*clamp((depth+1)/5);
    }
  }
  const bank=new T.DataTexture(profile,128,512,T.RGFormat);
  bank.magFilter=bank.minFilter=T.LinearFilter;
  bank.needsUpdate=true;
  U.tideWind=uniform(wind);
  U.tideBank=uniform(bank);
  U.tideShip=uniform(new T.Vector4(10000,10000,1,0));
  U.tideMoorings=uniform(new T.Vector4(...[0,1,2,3].map(i=>outer(18+i*49)+17)));

  const varyings=`
    uniform float phase;
    varying vec3 waterPoint;
    varying vec2 swellSlope;
    varying vec3 reflectedClip;
    varying float rise;
  `;
  const material=new T.ShaderMaterial({
    uniforms:U,
    vertexShader:varyings+`
      void swell(inout vec3 delta, inout vec2 slope, vec2 point,
                 vec2 heading, float waveNumber, float height, float range){
        float a=dot(heading,point)*waveNumber-phase*sqrt(9.81*waveNumber);
        // Remove frequencies finer than the local radial mesh can resolve.
        float amp=height*(1.-smoothstep(12.,29.,range*waveNumber));
        vec2 tilt=amp*cos(a)*heading;
        delta.xz+=.63*tilt;
        delta.y+=amp*sin(a);
        slope+=waveNumber*tilt;
      }
      void main(){
        vec2 point=cameraPosition.xz+position.xz;
        vec3 delta=vec3(0.);
        vec2 slope=vec2(0.);
        float range=length(position.xz);
        swell(delta,slope,point,vec2(-.94,.342),.398,.079,range);
        swell(delta,slope,point,vec2(-.546,.838),.81,.041,range);
        swell(delta,slope,point,vec2(.173,.985),1.51,.022,range);
        swell(delta,slope,point,vec2(-.735,-.678),2.65,.010,range);
        waterPoint=vec3(point.x,modelMatrix[3].y,point.y)+delta;
        swellSlope=slope;
        rise=delta.y;
        vec4 clip=projectionMatrix*viewMatrix*vec4(waterPoint,1.);
        gl_Position=clip;
        vec4 mirrored=clip-2.*rise*(projectionMatrix*viewMatrix[1]);
        reflectedClip=vec3(mirrored.x,-mirrored.y,mirrored.w);
      }
    `,
    fragmentShader:GLSL+varyings+littoralGLSL+`
      uniform sampler2D mirrorTex;
      uniform sampler2D tideWind;
      uniform sampler2D tideBank;
      uniform sampler2D coastLocal;
      uniform sampler2D coastSun;
      uniform vec4 tideShip,tideMoorings;
      void main(){
        vec3 toEye=cameraPosition-waterPoint;
        float d=length(toEye);
        vec3 V=toEye/d;
        vec2 p=waterPoint.xz;
        float t=phase;
        vec2 shore=texture2D(tideBank,(vec2(p.x,-p.y)+vec2(72.5,136.5))/vec2(128.,512.)).rg;
        float wall=shore.x*30.-2.;
        float depth=shore.y*5.-1.+rise;
        float coast=smoothstep(-299.,-265.,p.y)*(1.-smoothstep(100.,125.,p.y));
        float shelf=N(p*.092+vec2(.21,.17));
        float shoal=coast*(1.-smoothstep(.2,17.+6.*(shelf-.5),wall));

        // Directional wind, cross chop and short capillary waves.
        vec2 flow=p+vec2(-.035,.024)*t;
        float gust=N(flow*vec2(.14,.57));
        vec3 a=texture2D(tideWind,(p*vec2(.53,1.)+vec2(.29,-.98)*t)/19.).rgb-.5;
        mat2 turn=mat2(.8,.6,-.6,.8);
        vec3 b=texture2D(tideWind,((turn*p)*vec2(.49,1.)+vec2(.24,-.63)*t)/7.9).rgb-.5;
        vec3 c=texture2D(tideWind,(p*vec2(.6,1.)+vec2(-.17,-.42)*t)/2.75).rgb-.5;
        vec2 micro=a.xy*vec2(.20,.35)+(b.xy*vec2(.14,.27))*turn+c.xy*vec2(.11,.20);
        float windZone=N((flow+vec2(.11,-.16)*t)*vec2(.055,.192)+a.z*.147);
        vec2 slope=swellSlope+micro*(.61+.46*gust+.47*windZone+.13*haze);
        slope+=rainSlope(p,t,d);
        // Each buoy bobs with the vessel animation. A short train of
        // ripples expands from the nearest waterline, then dissolves.
        int buoy=int(clamp(floor((-p.y-18.)/49.+.5),0.,3.));
        vec2 br=p-vec2(tideMoorings[buoy],-18.-float(buoy)*49.);
        float brad=length(br),buoyShade=0.;
        if(brad<4.6){
          float pulse=brad*9.7-3.32*t-2.*float(buoy+5)+b.z*.93;
          float fade=(1.-smoothstep(.26,4.6,brad))*(1.-smoothstep(49.,101.,d));
          slope+=br/max(.05,brad)*cos(pulse)*.117*fade;
          buoyShade=(1.-smoothstep(.35,.96,brad))*.46;
        }

        // Ship-local bow wave, diverging crests and propeller wash follow the
        // animated 139 m hull, including its scale and heading in local space.
        vec2 axis=tideShip.zw;
        vec2 crossAxis=vec2(-axis.y,axis.x);
        vec2 relative=p-tideShip.xy;
        float aft=60.46-dot(relative,axis);
        float lateral=dot(relative,crossAxis);
        float side=abs(lateral);
        float foam=0.,hullShade=0.;
        if(aft>0. && aft<355. && side<90.){
          float span=min(.54*aft,8.6+.108*aft);
          float wedge=side-span+a.z*1.25+b.z*.66;
          float fade=smoothstep(0.,9.,aft)*(1.-smoothstep(55.,355.,aft));
          float edge=1.-smoothstep(.4,2.25+aft*.018,abs(wedge));
          float train=1.-smoothstep(.1,5.+aft*.057,abs(wedge));
          float stern=aft-119.;
          float wash=smoothstep(0.,8.,stern)*(1.-smoothstep(8.,220.,stern))
                    *(1.-smoothstep(1.,8.8+.063*max(0.,stern),side));
          float rib=sin(wedge*1.58+.041*aft+.82*a.z);
          float width=mix(9.44,6.78,smoothstep(94.,120.,aft))*smoothstep(-.6,28.,aft);
          hullShade=(1.-smoothstep(width,width+5.,side))*(1.-smoothstep(110.,126.,aft))*smoothstep(0.,6.,aft);
          slope+=crossAxis*sign(lateral)*(.115*train*fade*rib);
          float churn=wash*(.61+.63*N(relative*.313+vec2(.29,.61)*t));
          slope+=micro*(churn+edge*fade);
          foam=fade*(.68*edge+.18*train*(.5+.5*rib))+.69*churn;
        }
        vec3 normal=normalize(vec3(-slope.x,1.,-slope.y));
        vec3 R=reflect(-V,normal);
        float up=clamp(dot(V,normal),0.,1.);
        float fresnel=.021+.979*pow(1.-up,5.);
        float nearField=1./(1.+d*.021);

        // Distort the existing mirrored pass in camera space. Reduce offsets
        // at the target edges so that the horizon never smears into stripes.
        vec2 uv=reflectedClip.xy/reflectedClip.z*.5+.5;
        vec2 right=vec2(viewMatrix[0].x,viewMatrix[2].x);
        vec2 ripple=vec2(-dot(slope,right),-dot(slope,V.xz));
        vec2 margin=max(vec2(0.),min(uv,1.-uv));
        vec2 offset=ripple*vec2(.13,.45)*(.38+.82*nearField);
        vec3 mirror=texture2D(mirrorTex,uv+offset*smoothstep(vec2(0.),vec2(.12),margin)).rgb;

        // Coloured transmission, with a darker contact band at the seawall.
        float shallows=clamp(.56*shoal+.27*nearField+.123*gust+.097*windZone+.074*(shelf-.5),0.,1.);
        vec3 body=mix(vec3(.055,.181,.235),vec3(.112,.326,.298),shallows);
        body+=vec3(.05,.098,.097)*(.61*a.z+.36*b.z+.29*(gust-.5)+rise);
        float opticalDepth=max(.10,.32+.31*max(0.,depth)+.214*max(0.,wall)+.57*(shelf-.5));
        float nearShelf=shoal*(1.-smoothstep(22.,50.,d))*smoothstep(.096,.62,V.y);
        body=transmittedLight(body,V,normal,p,t,opticalDepth,nearShelf,a.z);
        body*=1.-.23*shoal*(1.-smoothstep(.2,3.,wall));
        body=mix(body,vec3(.26,.42,.48),haze*.45);
        body=mix(body,body*vec3(.81,.90,.94),ice*.65);
        body=grade(body,d,waterPoint.y);
        float reflection=.164+.60*fresnel;
        vec3 col=mix(body,mirror,reflection);
        col+=vec3(.105,.153,.157)*(R.y-V.y)*(1.-.84*night);
        col*=1.-max(buoyShade,hullShade*.42);

        // Narrow glints and the broader path of scattered sunlight.
        vec3 sun=normalize(mix(vec3(.84,.64,-.73),vec3(solarDir.x,.245,solarDir.y),lightMix));
        vec3 light=normalize(mix(sun,vec3(-solarDir.x,.48,solarDir.y),night));
        float ca=clamp(dot(R,light),0.,1.);
        float gleam=pow(ca,82.)*.17+pow(ca,1490.)*1.48;
        float fleck=smoothstep(.27,.43,R.y-V.y)*smoothstep(.06,.34,a.z+b.z+c.z);
        vec3 sunTint=mix(vec3(1.,.98,.87),vec3(1.,.62,.31),lightMix);
        sunTint=mix(sunTint,vec3(.46,.63,.87)*.39,night);
        col+=sunTint*(gleam+fleck*(.28+.51*ca))*(1.-.94*haze)*smoothstep(.0,.13,up);

        if(shoal>.001 || foam>.001){
          float breaker=1.-smoothstep(.03,.53,depth+.36*a.z+.16*b.z);
          float lap=1.-smoothstep(.03,.64,wall+.33*a.z+.05*sin(2.3*t+p.y));
          float wash=shoal*max(lap,breaker)*(1.-smoothstep(4.,7.,wall));
          // The second orthographic pass contains the actual boulders as
          // well as the DEM. Reconstruct height at the wet/dry boundary.
          vec2 st=(p-vec2(3.,-80.))/vec2(64.,-232.);
          if(wall<8.&&all(greaterThan(st,vec2(0.)))&&all(lessThan(st,vec2(1.)))){
            vec2 toward=vec2(-(.26+.066*sin(t*2.02-p.y*.66)+.17*a.z)/64.,.14/232.);
            float edge=min(texture2D(coastLocal,st+toward).r,texture2D(coastLocal,st+toward*vec2(1.,-1.)).r);
            float bottom=107.9-124.9*edge;
            float swash=smoothstep(-.61,.16,bottom-waterPoint.y+.35*a.z+.21*b.z);
            swash*=1.-smoothstep(3.7,7.5,wall);swash*=smoothstep(.0,.035,min(st.y,1.-st.y));
            float beat=.5+.5*sin(2.1*t+wall*2.25+.81*p.y+.51*a.z);
            wash=max(wash,swash*(.51+.52*beat));
            vec2 lightUv=st+waterPoint.y*vec2(.275/64.,-.37/232.);
            float shaded=smoothstep(.035,.29,107.9-124.9*texture2D(coastSun,lightUv).r-waterPoint.y);
            shaded*=smoothstep(0.,.036,min(st.y,1.-st.y))*(1.-smoothstep(4.3,8.,wall));
            col*=1.-.15*swash-.185*shaded*(1.-night);
          }
          foam=frothMix(p,t,foam,wash,.62,b.z+c.z);
          col=mix(col,grade(vec3(.82,.935,.915),d,waterPoint.y),foam);
        }
        gl_FragColor=vec4(max(col,vec3(0.)),1.);
      }
    `
  });
  const result=new T.Mesh(geometry,material);
  result.position.y=y;
  result.frustumCulled=false;
  return result;
}
