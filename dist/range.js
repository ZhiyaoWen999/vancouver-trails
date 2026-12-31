// Coast Mountains. All relief and the topographic shadow term below use
// the existing elevations. Scree, vegetation and snow cover are scenic.
const mountainSites=['panorama','chief','wedge','porteau','joffre','lake'];

// Position of each image centre in the local survey, in metres. Garibaldi
// Lake reuses the neighbouring Panorama Ridge tile at the correct offset.
const rangeTile={
 panorama:[20480,0,4230], lake:[20480,2795.82,2886.34],
 wedge:[9600,0,1360], joffre:[12480,0,1510],
 golden:[20640,0,-3510], chief:[15520,0,-400], porteau:[14336,0,-800]
};
function mountainSun(id){
 if(id==='joffre')return [-.67,.75,-.73];
 if(id==='lake')return [.84,.78,.48];
 if(id==='wedge')return [-.82,.59,-.56];
 return id==='panorama'?[.84,.62,-.54]:[.87,.65,-.5]
}
function mountainLighting(geo,d,at,far){
 const pos=geo.getAttribute('position'),n=pos.count,lighting=new Float32Array(2*n);
 // Walk a ray through the measured heights once, at load. In the outer
 // ring, sample the same lower-resolution DEM that supplies the skyline.
 // The near survey often ends well before the opposite side of a lake.
 const [ax,,az]=mountainSun(d.id),farStart=far?.baseI??n;
 const sample=(x,z)=>{
   const k=(far.sz-1)*.5,a=x/far.step+k,b=z/far.step+k;
   if(a<0||b<0||a>=far.sz-1||b>=far.sz-1)return NaN;
   const j=Math.floor(b),i=Math.floor(a),p=j*far.sz+i,q=p+far.sz,h=far.z;
   return far.offset+mix(mix(h[p],h[p+1],a-i),mix(h[q],h[q+1],a-i),b-j)/far.quant;
 };
 for(let i=0;i<n;i++){
   const x=pos.getX(i),z=pos.getZ(i),outer=i>=farStart;
   // Overlap skirts are lowered to hide cracks. Read the unlowered value
   // for lighting so that the seam cannot cast a false band of shadow.
   const y=outer?far.offset+far.z[i-farStart]/far.quant:pos.getY(i);
   const radius=outer?max(49,far.step*1.26):49;
   let shadeH=0;
   for(let span=radius;span<3840;span*=1.75){
     const xx=x+ax*span,zz=z+az*span;
     let h=outer?sample(xx,zz):at(xx,zz);
     if(!outer&&!Number.isFinite(h)&&far)h=sample(xx,zz);
     if(Number.isFinite(h))shadeH=max(shadeH,(h-y)/span);
   }
   let hollow=0;
   for(let s=radius;s<=radius*3;s*=2.8){
     let sum=0;
     for(let k=0;k<4;k++){
       const xx=x+(k===0?s:k===2?-s:0),zz=z+(k===1?s:k===3?-s:0);
       const h=outer?sample(xx,zz):at(xx,zz);
       if(Number.isFinite(h))sum+=h-y
     }
     hollow+=sum/(s*4)
   }
   lighting[2*i]=1-ease(.375,.68,shadeH);
   lighting[2*i+1]=clamp(.5+1.08*hollow)
 }
 geo.setAttribute('relief',new T.BufferAttribute(lighting,2));
}
// The atlas is packed as rock face, high ledges, talus and beach sand.
// Canvas textures use a bottom-left UV origin. Each source wraps in-place.
const rangeStone=`
 uniform sampler2D rangeAtlas;
 vec3 alpineTex(vec2 uv,vec2 tile){
   vec2 p=abs(fract(uv*.5)*2.-1.);
   return texture2D(rangeAtlas,.5*tile+.005+.49*p).rgb;
 }
 vec3 rockSample(vec3 p,vec3 weight,vec2 tile){
   return alpineTex(p.xz,tile)*weight.y+
          alpineTex(p.xy,tile)*weight.z+
          alpineTex(p.zy,tile)*weight.x;
 }
 float brightness(vec3 v){return dot(v,vec3(.31,.55,.14));}
 vec3 rockAxis(vec3 n){
   vec3 w=n*n;w*=w;
   return w/max(.001,dot(w,vec3(1.)));
 }
 vec3 lichenRock(vec3 p,vec3 n,float d,float cold){
   vec3 weight=rockAxis(n);
   float lumps=fnoise(p.xz*.74+p.y);
   vec3 rock=rockSample(p*.22+.19*lumps,weight,vec2(0,1));
   vec3 grit=rockSample(p*1.41+.52,weight,vec2(0));
   float g=brightness(grit);
   float ash=brightness(rock);
   float strata=abs(fract(p.y*.58+dot(p.xz,vec2(.395,-.137))+.054*lumps+.024*ash)-.5);
   float seam=1.-smoothstep(.001,.014+.32*fwidth(strata),strata);
   float fleck=smoothstep(.56,.72,g)*.26;
   float grey=.077+.81*ash+.61*g+.104*lumps;
   vec3 c=mix(vec3(.91,.942,.993),vec3(1.08,.982,.87),cold)*grey;
   c+=.27*(rock-ash)+fleck;
   float lichen=smoothstep(.605,.72,.41*lumps+.25*g+.34*fnoise(p.xz*5.5+.64*ash));
   c=mix(c,vec3(.358,.408,.236)*(.66+.67*g),lichen*(.74-.48*cold));
   c*=1.-.32*seam*(1.-smoothstep(10.,40.,d));
   return c;
 }
`;
function rangeMaterial(U,id){
 const summit=id==='panorama',moraine=id==='wedge',coast=id==='chief'||id==='porteau'||id==='golden';
 // Extent and centre (metres south) match bake_landcover.py.
 const lake=id==='joffre'||id==='lake';
 const direction=mountainSun(id);
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,slopeLight:uniform(v(...direction).normalize()),bounds:uniform(v(...rangeTile[id]))},
    defines:{...(summit?{RIDGE:1}:{}),...(lake?{ALPINE_LAKE:1}:{}),...(moraine?{MORAINE:1}:{}),...(coast?{SOUND:1}:{}),...(id==='porteau'?{PORTEAU:1}:{}),...(id==='chief'?{TERMINAL:1}:{})},
    userData:{localBounds:true},vertexShader:worldVert.replace('void main(){','attribute vec2 relief;varying vec2 zone;void main(){zone=relief;'),
    fragmentShader:GLSL+siteLight+rangeStone+`
    varying vec3 wp,hue,vNormal;
    varying vec2 zone;
    uniform vec3 slopeLight;
    uniform sampler2D highlands;
    uniform vec3 bounds;
    void main(){
      float d=length(wp-cameraPosition);
      float altitude=wp.y;
      float above=altitude-siteLevel;
      // The shoreline depth is still the surveyed water height. Clipping
      // below it avoids coplanar fragments at kilometre distances.
      #if defined(RIDGE)
        if(above<-.016&&d>160.&&wp.z>186.&&wp.z<5910.&&wp.x> -3790.)discard;
      #else
        if(above<-.012&&d>90.)discard;
        #ifdef MORAINE
          if(above<.104&&d>25.)discard;
        #endif
      #endif
      vec3 n=normalize(vNormal);
      vec3 face=normalize(cross(dFdx(wp),dFdy(wp)));
      if(n.y<0.)n=-n;
      if(face.y<0.)face=-face;
      n=normalize(mix(n,face,.09+.29*(1.-smoothstep(11.,69.,d))));
      vec3 eyeDir=normalize(cameraPosition-wp);
      vec3 axis=rockAxis(n);
      float up=clamp(n.y,0.,1.);
      float lee=clamp(zone.y,0.,1.);
      float sun=clamp(dot(slopeLight,n),0.,1.);
      float sunAccess=zone.x;
      vec2 g=wp.xz;
      float rough=fnoise(g*.055+wp.y*.016);
      vec3 result=vec3(0.);
      float snow=0.;
      float rockMask=0.;
      float closeView=1.-smoothstep(39.,177.,d);
      if(closeView>0.){
        // On the trail: grey monolithic granite at the Chief, darker
        // talus and ochre scree around the two volcanic lake basins.
        vec3 nearRock=lichenRock(wp,n,d,.53);
        vec2 p=g*.31+fnoise(g*.254)*.165;
        vec3 field=alpineTex(p,vec2(0.));
        vec3 flats=alpineTex(.18*g+vec2(.084,-.081)*rough,vec2(1,1));
        float gravel=brightness(field);
        float mineral=brightness(flats);
        float cracks=brightness(alpineTex(.067*g+.35*mineral,vec2(0,1)));
        float scatter=fnoise(g*.68+.33*mineral);
        float soil=smoothstep(.34,.68,.61*rough+.39*scatter);
        vec3 c=nearRock;
        #ifdef SOUND
          float pale=.156+.61*mineral+.674*cracks+.21*scatter;
          c=mix(c,pale*vec3(.916,.91,.894),.43);
          float moss=smoothstep(.47,.73,.35*mineral+.52*rough+.26*scatter)*smoothstep(.64,.91,up);
          c=mix(c,mix(vec3(.169,.201,.123),vec3(.49,.49,.24),mineral+gravel*.41),moss*.47);
          #ifdef PORTEAU
            float turf=smoothstep(.05,.3,hue.g-hue.r+.14*rough+.078*gravel)*smoothstep(1.8,4.,above);
            c=mix(c,hue*(.35+mineral+.62*field+.39*gravel),turf);
            c=mix(field*1.33,c,smoothstep(.9,3.4,above));
          #endif
        #else
          vec3 chips=field*vec3(1.16,1.05,.95)*(.53+.69*mineral+.56*rough);
          vec3 ochre=vec3(.443,.367,.282)*(.31+.81*gravel+.71*mineral+.38*scatter);
          c=mix(nearRock,mix(chips,ochre,soil),.59+.38*up);
          c*=.71+.78*cracks+.176*scatter;
          #ifdef MORAINE
            c=mix(c,c.bgr*vec3(.85,.92,.984),.40);
            float bench=smoothstep(.33,.71,soil)*smoothstep(.7,3.1,above);
            c=mix(c,c*vec3( .726,.755,.68),bench*.7);
          #endif
        #endif
        c*=.72+.19*scatter+.28*gravel+.12*soil;
        #if defined(RIDGE)||defined(MORAINE)
          // Pockets of soil among the talus hold heather and lichen. Use
          // two different scales so the edge of a patch dissolves into grit.
          float pocket=fnoise(g*vec2(.212,.371)+.36*mineral);
          float turf=smoothstep(.513,.68,pocket*.48+.21*mineral+.19*rough+.21*gravel);
          vec3 heath=mix(vec3(.073,.119,.042),vec3(.473,.435,.164),clamp(.42+1.4*(gravel-.39)+.44*(scatter-.43),0.,1.));
          heath*=.39+.64*cracks+.52*mineral+.47*rough;
          heath=mix(heath,heath*vec3(1.64,.70,.41),autumn);
          #ifdef RIDGE
            float alpineBed=smoothstep(.32,.84,pocket+.16*(rough-.5));
            c*=mix(vec3(1.017,1.,.97),vec3(.75,.78,.69),alpineBed);
            c=mix(c,heath,turf*.89);
          #else
            float basin=1.-smoothstep(6.,26.,above);
            c=mix(c,heath,turf*basin*.74);
            float banding=fnoise(vec2(.065*wp.x+.032*wp.z,.48*wp.y)+pocket*.73);
            c*=.687+.63*banding;
          #endif
        #endif
        #ifdef ALPINE_LAKE
          float leaf=smoothstep(.001,.053,hue.g-hue.r);
          vec3 pebbles=mix(vec3(.275,.322,.35),vec3(.682,.612,.473),.43*gravel+.57*mineral);
          pebbles*=.49+.51*field+.54*cracks+.29*scatter;
          pebbles*=1.07+.21*smoothstep(-.08,1.21,above+gravel*.31);
          vec3 moss=hue*(.27+.65*mineral+.68*gravel+.33*scatter);
          moss=mix(moss,vec3(.214,.226,.172)*(.3+.96*gravel+.68*cracks),.19+.27*soil);
          moss=mix(moss,moss*vec3(1.36,.856,.59),autumn*.72);
          c=mix(pebbles,moss,leaf*smoothstep(1.57,3.95,above+soil*.63));
        #endif
        #ifdef ALPINE_LAKE
          float silt=fnoise(g*.56+vec2(.82,.52)*rough);
          float band=above+.124*(silt-.42)+.191*(gravel-.45);
          float beach=1.-smoothstep(1.04,2.82,above);
          float sand=smoothstep(.228,.579,.41*cracks+.31*silt+.33*scatter);
          vec3 shingle=mix(vec3(.147,.168,.166),vec3(.488,.426,.337),sand);
          shingle*=.283+.76*gravel+.637*mineral+.35*scatter;
          c=mix(c,shingle,beach*(.39+.45*rough));
          c*=mix(vec3(.57,.67,.694),vec3(1.),smoothstep(.019,.44,band));
          c*=1.-.29*(1.-smoothstep(.014,.163,abs(band-.079)));
          c+=vec3(.067,.085,.113)*smoothstep(.54,.78,gravel)*(1.-smoothstep(.03,.32,band));
        #else
          c*=mix(vec3(.45,.557,.64),vec3(1.),smoothstep(.034,.72,above+gravel*.18));
        #endif
        result=c;
      }
      if(closeView<1.){
        // Break steep faces along their actual axes. Coarse bedding and
        // finer runoff fields have different directions and wavelengths.
        float broad=fnoise(g*.0024+wp.y*.0012);
        vec3 w=wp+vec3(31.,-10.,21.)*(broad-.5)+vec3(5.,2.,1.)*(rough-.5);
        vec3 a=rockSample(w*vec3(.00313,.00425,.00353),axis,vec2(1.,1.));
        vec3 b=rockSample((w+34.)*vec3(.0147,.0078,.0123),axis,vec2(0.,1.));
        vec3 debris=alpineTex(w.xz*.068+vec2(.0018,.006)*wp.y,vec2(.0));
        float ridges=brightness(a),pits=brightness(b),loose=brightness(debris);
        float etched=smoothstep(.124,.508,.54*ridges+.35*pits+.11*loose);
        float slash=abs(fract(.018*wp.y-.0052*wp.z+.0045*wp.x+broad*.77+etched*.135)-.5);
        float fissure=1.-smoothstep(.002,.048+fwidth(slash)*.32,slash);
        float vertical=1.-smoothstep(.40,.84,up);
        float cwm=clamp(.49*lee+.28*broad+.23*rough,0.,1.);
        float runnels=fnoise(g*.011+vec2(.006,-.004)*wp.y+etched*.84);
        float scree=smoothstep(.74,.98,up+.19*(rough-.5)-.08*(etched-.5));
        vec3 c=mix(vec3(.099,.118,.153),vec3(.501,.486,.477),etched);
        c*=.675+.51*pits+.53*loose;
        c*=1.-fissure*.43*vertical;
        vec3 gravel=mix(vec3(.202,.202,.186),vec3(.526,.444,.359),broad);
        gravel*=.30+1.05*loose+.44*ridges+.25*runnels;
        c=mix(c,gravel,scree*.893);
        float rockEdge=1.-smoothstep(.19,.635,up);
        #ifdef SOUND
          float line=1480.+360.*(broad-.45);
          float trees=(1.-smoothstep(line-264.,line+131.,altitude))*(1.-rockEdge);
          float veg=smoothstep(.36,.81,runnels*.59+.31*etched+.33*rough);
          float stipple=N(g*.158+wp.y*.22);
          vec3 canopy=mix(vec3(.017,.067,.079),vec3(.148,.242,.106),veg);
          canopy*=.45+.42*stipple+.58*loose+.26*ridges+.29*runnels;
          canopy=mix(canopy,vec3(.201,.178,.083),autumn*.38);
          c=mix(c,canopy,trees);
          float level=1420.+184.*broad-486.*ice;
        #else
          #if defined(RIDGE)||defined(ALPINE_LAKE)
            #ifdef ALPINE_LAKE
            float level=2087.-411.*ice-174.*bloom;
            #else
            float level=1834.-386.*ice-114.*bloom;
            #endif
            float trees=(1.-smoothstep(1585.,1701.,altitude+147.*(rough-.5)+93.*(broad-.5)))*(1.-rockEdge);
            vec3 canopy=mix(vec3(.046,.123,.11),vec3(.234,.29,.119),.34*etched+.48*runnels);
            canopy*=.46+.48*loose+.53*ridges+.34*N(g*.169);
            #ifdef ALPINE_LAKE
              trees=(1.-smoothstep(1672.,1855.,altitude+89.*(rough-.5)+148.*(broad-.5)))*(1.-rockEdge);
              canopy=mix(canopy,canopy*vec3(1.19,.88,.58),autumn*.62);
              canopy*=.78+.27*N(g*.48+altitude*.23);
            #endif
            c=mix(c,canopy,trees);
          #else
            float level=2157.-393.*ice-147.*bloom;
            c*=mix(vec3(1.13,1.028,.911),vec3(.778,.91,1.09),smoothstep(1960.,2250.,altitude));
          #endif
        #endif
        // Snow is held in concavities and bowls with dark exposed ribs at
        // the convex crests. Fractures, scree and gullies modulate its margin.
        float deposit=altitude-level+442.*(cwm-.53)+385.*(up-.85)
                    +208.*(runnels-.55)-213.*(etched-.5)+126.*(loose-.46)-71.*sun;
        snow=smoothstep(-25.,21.+.32*fwidth(deposit),deposit)*(1.-smoothstep(.59,.89,1.-up));
        #ifdef RIDGE
          snow*=smoothstep(424.,1580.,d);
        #endif
        #ifdef MORAINE
          float channel=(1.-smoothstep(.55,1.,abs((g.x-226.+.216*g.y+86.*(runnels-.5))/(48.+g.y*.117))));
          float tongue=smoothstep(657.,914.,g.y+78.*(runnels-.5))*channel*smoothstep(1.,22.,above);
          snow=max(snow,.96*tongue);
        #endif
        // Sentinel-2, July and September 2024. A planimetric land-cover
        // reference. Keep the original mesh, near materials and lighting.
        vec2 irregular=vec2(.41*pits+.39*runnels+.2*etched-.5,.64*rough+.36*loose-.5);
        vec2 geoUV=vec2(.5)+(vec2(g.x-bounds.y,bounds.z-g.y)+irregular*15.8)/bounds.x;
        vec2 room=min(geoUV,1.-geoUV);
        float inTile=smoothstep(.002,.064,min(room.x,room.y));
        // Let the sampler clamp edges. Clipping UVs before mip selection
        // collapses both gradients beyond a corner on anisotropic drivers.
        vec3 sampleRGB=texture2D(highlands,geoUV,-.27).rgb;
        vec3 average=texture2D(highlands,geoUV,1.52).rgb;
        vec3 tci=inTile>0.?max(sampleRGB,vec3(0.)):vec3(0.);
        float tintLum=brightness(tci);
        float avgLum=inTile>0.?brightness(average):0.;
        float glacialDetail=clamp(.5+.8*(tintLum-avgLum),0.,1.);
        float white=smoothstep(.46,.911,tintLum+.162*(etched-.5)+.12*(pits-.34));
        float wetland=smoothstep(.023,.082,tci.b-tci.r)*smoothstep(.012,.046,tci.g-tci.r);
        float support=inTile*smoothstep(48.,218.,d)*smoothstep(.004,.036,tintLum)*(1.-.871*wetland);
        float grove=smoothstep(.001,.031,tci.g-tci.r)*smoothstep(.005,.026,tci.g-tci.b)*(1.-white);
        float glacialMask=smoothstep(.478,.913,tintLum+.127*(rough-.48)+.13*(runnels-.45));
        // Restrict bright snow and the spectral colour to plausible ranges.
        // The winter layer still responds to slope, wind and season.
        vec3 neutral=mix(vec3(tintLum),tci,.61);
        vec3 baseCol=vec3(.028,.049,.064)+vec3(.916,.934,.913)*pow(max(neutral,vec3(.000001)),vec3(.814));
        baseCol=mix(baseCol,baseCol*vec3(.88,.946,.81),grove*.55);
        baseCol*=.453+.28*loose+.33*etched+.23*pits+.398*glacialDetail;
        baseCol=mix(baseCol,baseCol*vec3(1.35,.93,.66),grove*autumn*.51);
        #ifdef SOUND
          c=mix(c,baseCol,.42*support);
          float needles=N(g*.39+altitude*.51);
          c*=.658+.40*loose+.35*needles+.128*etched;
        #else
          baseCol=mix(baseCol,min(vec3(.51,.52,.53),baseCol),.73);
          #ifdef MORAINE
            baseCol=mix(baseCol,vec3(brightness(baseCol))*.931+vec3(.026,.021,.019),.7);
          #endif
          c=mix(c,baseCol, (.38+.21*smoothstep(164.,4180.,d))*support);
          c*=.557+.33*runnels+.51*loose+.353*pits;
        #endif
        float rockExposure=.56*(pits-.31)+.42*(loose-.33)+.51*(runnels-.52)+.51*(etched-.46);
        float margin=smoothstep(.318,.68,.81*glacialMask+rockExposure+.27*(up-.833));
        float seasonalWhite=max(margin,(.91*ice+.48*bloom)*snow)*(1.-autumn*.39);
        #ifdef SOUND
          seasonalWhite*=smoothstep(798.,1347.,altitude);
        #endif
        #ifdef ALPINE_LAKE
          seasonalWhite*=smoothstep(261.,542.,above);
        #endif
        snow=mix(snow,seasonalWhite,support*.845);
        #ifdef MORAINE
          snow*=smoothstep(17.,100.,above);
        #endif
        vec3 glacier=mix(vec3(.507,.645,.822),vec3(.99,.995,1.),smoothstep(.059,.73,.4*runnels+.55*up+.19*loose-.32*lee));
        glacier*=.654+.12*sun+.14*runnels+.156*etched+.152*glacialDetail;
        glacier+=vec3(.051,.057,.064)*(rough-.5);
        c=mix(c,glacier,snow);
        float bank=1.-smoothstep(.74,9.+6.*rough,above);
        #ifdef SOUND
          // Howe Sound estuary: a dark tidal margin and higher rush beds.
          float rush=smoothstep(.41,.66,.38*runnels+.26*broad+.22*rough+.28*loose+.055*above);
          vec3 silt=mix(vec3(.178,.197,.168),vec3(.227,.308,.123),rush);
          vec3 littoral=mix(vec3(.125,.184,.194),silt,smoothstep(.16,1.5,above+rough*.37));
          c=mix(c,littoral*(.48+.76*loose+.62*etched),bank*.90);
        #else
          c=mix(c,vec3(.412,.394,.336)*(.33+.57*loose+.64*etched),bank*.86);
        #endif
        #ifdef TERMINAL
          // A few returns hit the old shed roofs. Give those high points
          // yard aggregate rather than grass where they meet the new sheds.
          if(g.x< -1510.&&g.x> -1965.&&g.y> -757.&&g.y< -161.&&above<16.)
            c=mix(c,vec3(.31,.295,.267)*(.7+.51*rough),.91);
        #endif
        // Divide the rock faces along gullies instead of tinting entire
        // mountains uniformly. Snow in those bowls keeps a cool sky fill.
        float channelShade=1.-.41*smoothstep(.47,.92,lee)*(1.-.52*snow);
        result=mix(c*channelShade,result,closeView);
        rockMask=vertical;
      }
      vec3 bounce=vec3(.437,.551,.705)*(.71+.27*up+.09*rough);
      float glint=sunAccess*sun*(.92+.19*rough);
      vec3 diffuse=bounce+vec3(.918,.786,.602)*glint;
      diffuse=mix(diffuse,vec3(.78,.834,.871),.73*haze);
      diffuse=mix(diffuse,vec3(.672,.782,.918)+glint*.58,snow*.73);
      float fieldDepth=smoothstep(91.,510.,d);
      float sunlit=sunAccess*smoothstep(.045,.77,sun+.218*(rough-.5)-.29*(lee-.5));
      vec3 skylight=mix(vec3(.291,.415,.613),vec3(.438,.586,.774),up);
      vec3 keylight=mix(skylight,vec3(1.292,1.193,1.037),sunlit);
      keylight+=vec3(.123,.16,.184)*snow;
      diffuse=mix(diffuse,keylight,fieldDepth*.81*(1.-haze*.81));
      result*=diffuse;
      float frost=ice*smoothstep(.48,.94,up+.14*(rough-.5));
      result=mix(result,vec3(.798,.871,.941)*diffuse,frost*.88);
      if(d<169.)result=mix(result,siteShade(wp,d,result),closeView);
      result=mix(result,result*vec3(1.17,.85,.649)+vec3(.058,.031,.076),lightMix*.878);
      float aerial=1.-exp(-max(0.,d-124.)*.000093);
      vec3 fog=mix(vec3(.28,.474,.681),vec3(.586,.733,.861),smoothstep(3850.,19300.,d));
      fog=mix(fog,vec3(.974,.673,.492),lightMix);
      #ifdef SOUND
        aerial=1.-exp(-max(0.,d-267.)*.000093);
        fog=mix(vec3(.367,.504,.659),vec3(.586,.761,.857),smoothstep(2810.,14880.,d));
        fog=mix(fog,vec3(.96,.657,.449),lightMix);
      #endif
      #ifdef ALPINE_LAKE
        aerial=1.-exp(-max(0.,d-165.)*.000059);
      #endif
      float valley=1.-smoothstep(62.,954.,above);
      float vapour=.19*valley*smoothstep(740.,7390.,d);
      fog=mix(fog,vec3(.114,.291,.514),(.42+.29*valley)*(1.-lightMix)*(1.-smoothstep(4760.,15800.,d)));
      result=mix(result,fog,min(.91,(aerial+vapour)*(1.-.09*rockMask)*(1.-.36*snow)));
      result=mix(result,vec3(.667,.762,.82),.91*(1.-exp(-haze*.0042*d)));
      result=mix(result,result*vec3(.136,.221,.358)+vec3(.009,.023,.066),night);
      gl_FragColor=vec4(result,1.);
    }`});
}


// Two resolutions per boulder. The last two records are whole outcrops.
// Only decode these CC0 meshes if the current stop uses them.
let outcropBank;
async function scannedRocks(){
 if(outcropBank)return outcropBank;
 const raw=await unpack(rockBank),stones=[];
 for(let i=0;i<raw.length;){
   const nv=raw[i++],nf=raw[i++],o=new T.BufferGeometry();
   const pos=Float32Array.from(raw.subarray(i,i+nv*3),x=>x/30000);
   i+=3*nv;
   o.setAttribute('position',new T.BufferAttribute(pos,3));
   o.setIndex(new T.BufferAttribute(new Uint16Array(raw.subarray(i,i+nf*3)),1));
   i+=3*nf;
   o.computeVertexNormals();
   stones.push(o)
 }
 outcropBank=stones;
 return stones
}
function boulderSurface(U,coast,wet=false,gravel=false){
 return new T.ShaderMaterial({uniforms:{...U,patina:uniform(coast?.19:.78)},side:T.DoubleSide,
    defines:{...(wet?{GORGE_FACE:1}:{}),...(gravel?{GRAVEL:1}:{})},vertexShader:worldVert,fragmentShader:GLSL+siteLight+rangeStone+`
    varying vec3 wp,hue,vNormal;
    uniform float patina;
    void main(){
      float d=length(wp-cameraPosition);
      vec3 n=normalize(vNormal);
      vec3 face=normalize(cross(dFdx(wp),dFdy(wp)));
      if(dot(n,face)<0.)n=-n;
      n=normalize(mix(n,face,.29));
      float h=wp.y-siteLevel;
      vec3 stone=lichenRock(wp,n,d,patina);
      float grit=brightness(rockSample(wp*vec3(.94,1.57,.883),rockAxis(n),vec2(1,1)));
      float weathering=fnoise(wp.xz*.712+wp.y*.533);
      float l=dot(n,normalize(vec3(siteBeam.x,1.,siteBeam.y)));
      #ifdef GRAVEL
        vec3 c=hue*(vec3(.53)+stone*.87)*(.97+.35*grit);
      #else
        vec3 c=hue*stone*(.81+.51*grit);
      #endif
      #ifdef GORGE_FACE
        float spores=smoothstep(.4,.7,weathering+.22*n.y-.23*grit);
        c=mix(c,vec3(.176,.224,.112)*(.58+grit),spores*.74);
      #endif
      c*=vec3(.51,.573,.664)*(.887+.16*n.y)+vec3(.654,.568,.471)*max(.0,l);
      c*=.63+.37*smoothstep(.02,.86,h+.15*grit);
      c=mix(c,vec3(.828,.873,.914),ice*smoothstep(.44,.957,n.y+.17*(grit-.42)));
      if(d<161.)c=siteShade(wp,d,c);
      c=mix(c,c*vec3(1.18,.858,.677)+vec3(.04,.02,.051),lightMix);
      c=mix(c,vec3(.56,.665,.714),1.-exp(-d*(.00035+.004*haze)));
      c=mix(c,c*vec3(.18,.251,.376)+vec3(.004,.012,.022),night);
      gl_FragColor=vec4(c,1.);
    }`})
}
// Scatter by talus run and by water contour. The rock flats at the Chief
// and the moraine are deliberately much cooler than the volcanic ridge.
async function mountainLayer({U,id,decor,ground,pos,L,waterY,roadDistance}){
 const bank=await scannedRocks(),rocks=new Batch(),tufts=new Batch();
 const wedge=id==='wedge',chief=id==='chief',summit=id==='panorama';
 const saved=seed;seed=chief?91417:wedge?71404:340721;
 const colors=chief?[0xb1b3ae,0x74787d,0xa59e93,0x81868b,0x7c8087]:
    wedge?[0x9b9997,0x717678,0x827877,0x8a8079,0xbeb3a1,0x64656b]:
          [0x9f846e,0x827674,0xb0916d,0x746358,0x938779,0x765e52];
 const clear=(x,z,r)=>!wedge||(
    Math.hypot(x+49.8,z-210.2)>3.87+r*.48&&
    (abs(x+43.4)>2.54+r*.44||abs(z-205.8)>2.21+r*.44)&&
    Math.hypot(x+39,z-196.5)>1.88);
 function block(x,z,w,h,k=0,wet=false){
   let y=ground(x,z);
   if(!Number.isFinite(y)||(!wet&&y<waterY+.056)||y<waterY-.35*h||!clear(x,z,w))return;
   const tint=pick(colors),m=k||pick([0,0,2,2,4,6,8,10,12,14]);
   const far=wedge&&Math.hypot(x+44,z-205)>34;
   const scan=m<18&&m%2===0&&(w<1.13||far||wet)?m+1:m;
   const d=w*R(.58,1.02);
   // Bury the roots of slabs. Sit small scree particles on the slope.
   const lift=h*(w<.46?.17:w<1.41?.053:-.052);
   rocks.addGeometry(bank[scan],x,y+lift,z,R(0,TAU),w,h,d,tint);
 }
 function fringe(x,z,r){
   for(let j=0;j<8;j++){
     let a=R(0,TAU),dist=r*R(.27,.90),w=r*R(.056,.246);
     block(x+dist*cos(a),z+dist*sin(a),w,w*R(.35,.77))
   }
 }
 // Pockets of alpine moss campion, sedge and dry, wind-bent grass.
 function tuft(x,z,r,flower){
   if(!clear(x,z,.31))return;
   const y=ground(x,z);
   if(y<waterY+.26)return;
   const root=[x,y-.039,z],col=pick([0x96913d,0x606e28,0x838239,0x77743b,0x525f31]);
   const petals=pick([0xf0b3e3,0xd592cd,0xe5ddac,0xefbb60]);
   for(let j=0;j<17;j++){
     let a=j*2.4,zr=R(.23,.81),span=r*zr,dx=span*cos(a),dz=span*sin(a),h=r*R(.49,1.18)*(1.31-zr);
     const tip=[x+dx+r*.13,y+h,z+dz],p=[x+dx*.47,y+h*.79,z+dz*.48],bot=shade(col,.37),top=shade(col,R(.93,1.37));
     const side=(q,w)=>[q[0]+dz*w,q[1],q[2]-dx*w];
     tufts.quad(side(root,-.21),side(root,.21),side(p,.12),side(p,-.12),bot,col);
     tufts.tri(side(p,-.12),side(p,.12),tip,col,top,top);
     if(j%4||!flower)continue;
     for(let l=0;l<5;l++){
       let t=l*TAU/5;
       const edge=k=>[tip[0]+.019*cos(t+k),tip[1]+.009,tip[2]+.019*sin(t+k)];
       tufts.tri(tip,edge(-.52),edge(.52),0xe49d26,petals,petals)
     }
   }
 }
 for(let j=0;j<(wedge?222:chief?87:134);j++){
   const side=j%2?1:-1,s=R(0,L),[x,,z]=pos(s,side*(1.38+18*pow(rand(),1.88)));
   let w=min((roadDistance(x,z)-1.04)*1.14,R(.36,chief?3.14:2.69));
   if(w<.12||!clear(x,z,w))continue;
   block(x,z,w,w*R(chief?.24:.38,chief?.51:.71),j%10===0?18:0);
   if(j%3===0||w>1.53)fringe(x,z,w);
   if(noise(x*.27,z*.27)<.352)continue;
   for(let i=0;i<6;i++){
     tuft(x+R(-.98,.98),z+R(-.84,.84),R(.086,.25),j%4===0);
   }
 }
 if(chief||summit){
   const points=chief?[[-5.54,4.01,4.25,1.01,19],[-8.56,3.22,4.56,1.21,18],[-9.9,-.71,5.5,1.1,19],
     [-6.98,-3.2,2.66,.58,2],[-4.2,-6.18,4.8,.94,18],[-3.52,-9.44,5.33,1.09,19],
     [-5.27,5.72,1.65,.55,0],[-12.7,-8.5,5.08,1.66,16],[-2.4,7.9,2.28,.96,2]]:
     [[5.3,5.1,3.8,1.56,18],[2.7,9.51,4.1,2.26,19],[8.18,7.3,4.38,2.25,16],
      [-4.52,4.53,2.81,1.2,19],[-7.55,4.3,3.54,1.56,18],[-12.1,6.2,5.3,2.8,16],
      [-1.21,6.2,1.56,.61,2],[3.56,4.61,1.65,.67,0]];
   for(let [x,z,w,h,k] of points){
     block(x,z,w,h,k);fringe(x,z,w);
     for(let j=0;j<19;j++){
       const u=x+R(-w,w)*.62,v=z+R(-w,w)*.72;
       if(roadDistance(u,v)>1.3)tuft(u,v,R(.087,.22),j<5)
     }
   }
   for(let i=0;i<214;i++){
     let x=R(-9,5),z=R(-6,11),w=R(.045,.33);
     if(roadDistance(x,z)>1.3)block(x,z,w,w*R(.26,.69))
   }
 }else{
   // The shore is not a rectangular pad. Walk the submerged/dry edge
   // and locate boulder groups along its winding contact with the lake.
   for(let x=-202;x<=105;x+=1.04){
     let lo=150,hi=375;
     if(ground(x,lo)<waterY||ground(x,hi)>waterY)continue;
     for(let j=0;j<10;j++){
       let m=(lo+hi)/2;
       if(ground(x,m)>waterY+.039)lo=m;else hi=m
     }
     const k=noise(x*.118,3.51);
     for(let i=0;i<6;i++){
       let s=x+R(-.84,.84),z=hi+R(-4.61,1.06),w=(.13+rand()**2*1.01)*(.59+1.51*k);
       if(roadDistance(s,z)>1.3)block(s,z,w,w*R(.37,.838),i===0&&k>.69?17:0,true)
     }
   }
   for(let i=0;i<487;i++){
     const x=R(-71,-28),z=R(199,227),w=.068+pow(rand(),3)*1.19;
     if(roadDistance(x,z)<1.3||!clear(x,z,w))continue;
     block(x,z,w,w*R(.31,.81));
     if(i%7===1)for(let j=0;j<8;j++)tuft(x+R(-.62,.62),z+R(-.74,.74),R(.06,.29),j===2)
   }
   for(let i=0;i<245;i++){
     const x=R(-344,-90),z=R(108,228),w=.55+pow(rand(),1.77)*7.82;
     if(roadDistance(x,z)<2.34+w*.47)continue;
     block(x,z,w,w*R(.43,.91),pick([1,3,5,9,13,17]))
   }
 }
 // Small groups of wind-pruned heather among the larger clasts. Short
 // shoots shelter behind the raised centre. Keep the path and the tent
 // pad open, including in free walk. The seed is local to this layer.
 const heather=[];
 function heath(x,z,r,lush){
   const colour=pick([0x7a7728,0x485025,0x39411e,0x60662b,0x787036,0x485025]);
   const petal=pick([0xf0a9d8,0xd688b3,0xf7df93,0xd1b4ef,0xf5e5d7]);
   for(let i=0;i<26;i++){
     const a=i*2.4,t=Math.sqrt(rand()),X=x+r*t*cos(a),Z=z+r*t*sin(a)*.68,y=ground(X,Z);
     if(y<waterY+.34||roadDistance(X,Z)<1.05||!clear(X,Z,.29))continue;
     const h=R(.101,.29)*(1.65-.78*t)*min(1.3,.53+r*.52);
     heather.push([X,y-.039,Z,h,shade(colour,R(.69,1.16)),lush&&i%5===0?petal:0]);
   }
 }
 if(summit||wedge){
   for(let i=0;i<(summit?107:75);i++){
     const [x,z]=summit?[R(-22,8),R(1.3,23)]:[R(-61,-27),R(192,222)];
     const size=R(.54,1.57);
     if(roadDistance(x,z)<1.1||!clear(x,z,.6))continue;
     heath(x,z,size,i%3===0);
     for(let j=0;j<4;j++)tuft(x+R(-size,size),z+R(-.56,.56),R(.14,.43),j===0);
   }
   const pocket=summit?[[-2.2,1.1],[-1.51,3.41],[-3.2,3.3],[.52,4.17],[-4,5.91],[-4.8,2.52]]:
     [[-45.54,208.37],[-46.79,203.7],[-48.79,205.76],[-40.39,204.9],[-38.6,207.58]];
   for(const [x,z] of pocket)heath(x,z,R(.66,.97),true);
 }
 if(wedge){
   // Fans of stones below the left cirque, with bare channels between
   // them. These distant pieces reuse only the low-resolution scans.
   for(let i=0;i<76;i++){
     const cx=R(-121,56),cz=R(100,261);
     if(roadDistance(cx,cz)<7||ground(cx,cz)<waterY+.74)continue;
     for(let k=0;k<13;k++){
       const x=cx+R(-15,15),z=cz+R(-7,7),w=R(.34,1.46)*(1.+.61*k/6);
       if(roadDistance(x,z)<1.88+w*.51)continue;
       block(x,z,w,w*R(.42,.87),pick([1,3,5,7,9,13,17]));
     }
   }
 }
 rocks.bake(decor,boulderSurface(U,chief));
 tufts.bake(decor,mat(U,'BOTANIC',true));
 seed=saved;
 return heather;
}
