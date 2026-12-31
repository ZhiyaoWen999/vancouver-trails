// The large mesh is shared in geographic coordinates, never in camera space.
// The survey view keeps the original bare earth and surface arrays separate.
async function pacificRelief(S){
 const {region,d,origin,U,at,port}=S;
 if(d.id==='science')S.creek=bcCurve([[-69,71],[-89,59],[-194,34],[-342,9],[-482,22],[-568,53],[-643,98],[-738,151],[-866,184],
   [-1053,239],[-1198,359],[-1328,409],[-1552,423],[-1783,422],[-1922,301],[-2015,189],[-2094,117],[-2179,12],[-2246,-35]]);
 const data=pacificSurveys[region],A=data.axis,n=A.length;
 const dx=origin[0]-data.e,dz=data.n-origin[1];
 const [heights,detail]=await Promise.all([unpack(data.h),unpack(data.detail)]);
 const interval=q=>{
   let lo=0,hi=n-1;
   while(lo+1<hi){const j=(lo+hi)>>1;if(A[j]>q)hi=j;else lo=j}
   return lo+clamp((q-A[lo])/(A[hi]-A[lo]))
 };
 function sample(h,w,x,z){
   const i=min(w-2,Math.floor(x)),j=min(h.length/w-2,Math.floor(z)),a=i+j*w;
   return .1*mix(mix(h[a],h[a+1],x-i),mix(h[a+w],h[a+w+1],x-i),z-j)
 }
 function broad(x,z){
   if(detail){
     const i=(x-data.x0)/data.stride,j=(z-data.z0)/data.stride;
     if(i>=0&&i<data.width-1&&j>=0&&j<data.height-1)return sample(detail,data.width,i,j)
   }
   return sample(heights,n,interval(x+dx),interval(z+dz))
 }
 function local(x,z){
   const h=at(x-S.ox,z-S.oz);
   return Number.isFinite(h)?h:broad(x,z)
 }
 const creekSurvey=S.creek?bcCreekSurvey():null;
 const quays=port?bcQuayOutline():null;
 if(quays)S.quays=quays;
 // Separate modeled decks from sea level. A bare-earth DEM does not tell
 // us whether there is water underneath an elevated passenger terminal.
 function base(x,z){
   if(port){
     if(x>=398&&x<3000&&z<711&&z>-530){
       const y=quays.ground(x,z);
       if(y!==null)return y
     }
     if(z< -128&&z> -780&&x> -770&&x<1380)return -3;
     if(x> -285&&x<1060&&z> -215&&z<319){
       if(x>310&&z<74+(x-300)*.421)return -3;
       if(x>206&&x<311&&z<39+(x-209)*.46)return -3;
       if(x<=206&&z< -90+x*.26)return -3;
       return clamp(4.35+max(0,z-91)*.061,3.1,18)
     }
   }
   if(creekSurvey&&x< -382){
     const y=creekSurvey(x,z,broad(x,z));if(y!==null)return y
   }
   if(d.id==='science'&&x> -406&&x<156&&z> -308&&z<245){
     const inlet=x<63&&z<130&&z> -247;
     if(inlet)return -2.7;
     return clamp(3.43+(z-140)*.007,3.1,6.1)
   }
   if(d.id==='kits'&&abs(x)<389&&abs(z)<269){
     const shore=x< -172?-54-.12*(x+172):x< -25?-21+.228*(x+25):x<14?-21-.0035*(x+20)**2:
       x<31?-25-3.68*(x-14):-87-1.53*(x-31);
     if(x>104&&x<208&&z< -162&&z> -276&&z>shore+8)return 2.31;
     if(x< -115&&x> -265&&z<=2&&z>=-48)return 2.48;
     const y=clamp((z-shore)*.115,-3.5,4.51);
     const inland=ease(18,163,z+max(0,x-71)*.547);
     return mix(y,max(y,local(x,z)),inland)
   }
   if(d.id==='victoria'&&x> -470&&x<341&&z> -501&&z<313){
     if(x<106&&z<min(59,49+(x-33)*.48))return -4;
     if(z< -172&&x<75)return -3;
     return clamp(local(x,z),2.35,11)
   }
   if(d.id==='queen'||d.id==='whistler'||d.id==='highway')return local(x,z);
   return broad(x,z)
 }
 S.base=base;S.broad=broad;S.local=local;
 S.airportBorder=uniform(1e6);
 const u={...U,airfieldEdge:S.airportBorder,colourGrid:uniform(new T.Vector3(dx,dz,data.extent))};
 if(d.id==='kits'){
   const r=habitatRandom(71714);
   const tracks=tex(1536,(c,W)=>{
     c.fillStyle='#f5f5f5';c.fillRect(0,0,W,W);
     const unit=W/48;c.scale(unit,unit);
     for(let j=0;j<12;j++){
       let x=r(0,48),z=r(0,48),a=r(-PI,PI),tone=Math.floor(r(125,200));
       for(let i=0;i<74;i++){
         const s=i%2?1:-1;
         c.save();c.translate(x,z);c.rotate(a+.14*s);c.translate(s*.123,0);
         const print=(y,r,b,k)=>{
           c.fillStyle='rgb('+[k,k,k].join(',')+')';
           c.beginPath();c.ellipse(0,y,r,b,0,0,TAU);c.fill()
         };
         print(.029,.067,.152,224);print(.094,.052,.062,tone);print(-.01,.063,.083,tone+14);
         for(let k=0;k<5;k++){c.translate(.024,0);if(!k)c.translate(-.096,0);print(-.117+.002*k,.011,.021,tone)}
         c.restore();
         x-=.668*sin(a);z+=.668*cos(a);a+=r(-.107,.107)
       }
     }
   });tracks.anisotropy=6;u.tracks=uniform(S.keep(tracks))
 }
 const vs=`varying vec3 w,n;void main(){w=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const fs=GLSL+siteLight+`
 varying vec3 w,n;
 uniform sampler2D cover,rangeAtlas,tracks,slopeMask;uniform vec3 colourGrid;
 uniform float airfieldEdge;
 void main(){
   float d=distance(cameraPosition,w);
   if(max(abs(w.x),abs(w.z))>airfieldEdge)discard;
   vec2 q=(w.xz+colourGrid.xy)/colourGrid.z;
   vec2 uv=vec2(.5)+vec2(q.x,-q.y);
   vec3 cols=texture2D(cover,clamp(uv,.001,.999)).rgb;
   vec3 normal=normalize(n);
   if(normal.y<0.)normal=-normal;
   // Resolve ridges and incised valleys at the projected survey resolution.
   // Fade these normals out on the local LiDAR meshes and near the shoreline.
   vec2 geo=(w.xz+colourGrid.xy)*vec2(1.,-1.)/36220.;
   vec3 reliefSample=texture2D(rangeAtlas,clamp(.5+geo,.001,.999)).rgb;
   vec2 orient=2.*reliefSample.rg-vec2(.99608);
   vec3 facet=normalize(vec3(orient.x,sqrt(max(.021,1.-dot(orient,orient))),orient.y));
   float ridgeWeight=smoothstep(247.,1150.,d)*smoothstep(125.,332.,w.y)*
     (1.-smoothstep(.458,.496,max(abs(geo.x),abs(geo.y))));
   normal=normalize(mix(normal,facet,.817*ridgeWeight));
   vec3 key=normalize(vec3(.38,.83,.36));
   float sun=.69+.368*max(0.,dot(normal,key));
   float glacial=clamp(reliefSample.b-.5,-.46,.46);
   float beam=max(0.,dot(normal,normalize(vec3(-.696,.31,.36))));
   sun*=mix(1.,(.692+.981*beam)*(1.+.497*glacial),ridgeWeight);
   float steep=1.-normal.y;
   float a=fnoise(w.xz*.071+23.);
   float b=N(w.xz*.223);
   float seam=1.-smoothstep(.433,.499,max(abs(q.x),abs(q.y)));
   float slope=clamp(.97*steep+smoothstep(.154,.482,steep)*.73,0.,1.);
   vec3 grass=mix(vec3(.044,.133,.072),vec3(.378,.445,.197),a*.87+.13*b);
   vec3 rock=mix(vec3(.148,.18,.188),vec3(.477,.481,.435),a);
   vec3 c=mix(grass,rock,slope);
   vec3 real=pow(max(cols,vec3(.003)),vec3(1.28))*vec3(1.27,1.27,1.26);
   real*=.882+.162*a+.084*b;
   float forest=smoothstep(.004,.046,cols.g-cols.r);
   real=mix(real,real*vec3(.69,.946,.88)+grass*.156,forest);
   float drift=103.*a+69.*fnoise(w.xz*.0196)-45.*glacial+18.*b;
   float snowline=smoothstep(1032.,1117.,w.y+drift-74.+ice*431.-222.*slope);
   #ifdef URBAN
     // The exposed ridges of the North Shore sit above the dark conifers.
     snowline=max(snowline,smoothstep(974.,1093.,w.y+drift*.92-69.+ice*428.-176.*slope+92.*normal.x));
   #endif
   #ifdef WHISTLER_VALLEY
     snowline=max(snowline,ice*(.83+.17*normal.y));
   #endif
   float detailed=1.-smoothstep(30.,137.,d);
   #ifdef URBAN
     c=mix(c,real,seam*(.947-.351*detailed));
     float high=smoothstep(103.,419.,w.y);
     vec3 foothills=c*vec3(.76,.83,.92)+vec3(.016,.048,.106);
     c=mix(c,foothills,.87*high);
     float relief=smoothstep(91.,462.,w.y)*smoothstep(907.,2571.,d);
     float spruce=smoothstep(.11,.58,a*.53+.368*N(w.xz*.19)+.24*b);
     float highland=smoothstep(150.,468.,w.y)*(1.-smoothstep(1176.,1680.,w.y));
     float firClass=smoothstep(.31,.736,spruce*.236+fnoise(w.xz*.041)*.81);
     vec3 treeline=mix(vec3(.018,.073,.084),vec3(.143,.256,.144),firClass);
     treeline*=.841+.312*N(w.xz*.067);
     c=mix(c,treeline,relief*highland*.67*(1.-.831*slope));
     c=mix(c,rock*vec3(.713,.794,.81),relief*.73*slope);
     c*=1.-.19*step(172.,w.y)*(1.-normal.y);
     if(w.y>370.)c*=.88+.32*max(0.,dot(normal,normalize(vec3(-.5,.33,-.71))));
   #else
     c=mix(c,real,seam*(.764-.704*detailed));
     c=mix(c,rock,detailed*slope);
   #endif
   #ifdef ISLAND_PORT
     float streets=1.-smoothstep(4700.,7350.,length(w.xz));
     float detailCity=streets*(1.-smoothstep(888.,2640.,d));
     vec3 garden=mix(vec3(.081,.169,.091),vec3(.337,.398,.183),.63*a+.29*b+.16*N(w.xz*.462));
     vec3 sediment=mix(vec3(.121,.112,.084),vec3(.446,.427,.388),a+.13*b);
     float built=1.-smoothstep(.008,.071,cols.g-cols.r);
     vec3 yard=mix(garden,sediment,.64*built);
     yard=mix(yard,sediment,1.-smoothstep(1.2,3.7,w.y));
     c=mix(c,yard,.726*detailCity);
     c*=.901+.199*smoothstep(.23,.78,a+.09*N(w.xz*.484));
   #endif
   #ifdef ROAD_VALLEY
     vec2 uvRock=vec2(.831*w.x+.548*w.z,w.y-.178*w.x+.072*w.z);
     float joints=abs(fract(.339*uvRock.y+.093*fnoise(.65*uvRock))-.5);
     float crack=.09+.85*smoothstep(.008,.039,joints+.016*N(w.xz*4.));
     vec3 granite=mix(vec3(.115,.122,.11),vec3(.626,.583,.543),fnoise(.27*uvRock));
     granite*=crack*(.67+.332*fnoise(uvRock*3.)+.236*N(w.xz*29.7));
     float dry=smoothstep(.123,.468,steep+N(w.xz*.14)*.17);
     vec3 moss=mix(grass,vec3(.056,.112,.067),.65*fnoise(w.xz*.6));
     moss*=.836+.342*N(w.xz*1.5)+.167*N(w.xz*41.);
     c=mix(c,mix(moss,granite,dry),.897*(1.-smoothstep(25.,250.,d)));
     float snowCap=smoothstep(1020.,1620.,w.y+drift-154.*slope);
     c=mix(c,vec3(.91,.923,.963),snowCap*.863);
   #endif
   #ifdef GARDENS
     float grassband=(1.-smoothstep(100.,242.,length(w.xz)))*.99;
     vec3 sod=vec3(.136,.256,.071)*(.916+.331*a+.233*N(w.xz*2.28));
     sod*=.87+.34*fnoise(w.xz*37.);
     sod=mix(sod,vec3(.372,.497,.175),smoothstep(.39,.69,N(w.xz*.33))*.488);
     sod=mix(sod,rock*.894,smoothstep(.12,.423,steep));
     c=mix(c,sod,grassband);
   #endif
   #ifdef SAND
     float inland=w.z+max(0.,w.x-63.)*.935+5.*N(w.xz*.082);
     float beach=(1.-smoothstep(5.1,7.4,w.y))*(1.-smoothstep(314.,396.,length(w.xz)))*(1.-smoothstep(7.,17.,inland));
     float wet=1.-smoothstep(.44,1.83,w.y+.45*N(w.xz*.62));
     float ripple=sin(17.*w.x+9.4*w.z+9.*fnoise(w.xz*1.26));
     vec3 sand=mix(vec3(.452,.363,.256),vec3(.868,.749,.546),.24+.696*N(w.xz*.59)+.194*b);
     sand*=.82+.074*ripple+.35*fnoise(w.xz*6.27);
     sand*=texture2D(tracks,w.xz*vec2(1.,-1.)/48.).r;
     sand*=.88+.23*N(w.xz*87.);
     sand=mix(sand,sand*vec3(.53,.632,.716)+.142*vec3(.617,.682,.81)*pow(1.-abs(normalize(cameraPosition-w).y),3.),wet);
     c=mix(c,grass,smoothstep(6.,16.,inland)*(1.-smoothstep(80.,148.,inland))*(1.-smoothstep(191.,358.,length(w.xz))));
     c=mix(c,sand,beach);
   #endif
   c=mix(c,vec3(.862,.917,.974)*(.90+.184*a),snowline);
   #ifdef WHISTLER_VALLEY
     // R and G are graded run and bike trail. B is conifer contact shade.
     vec2 pathUV=(w.xz+vec2(608.,124.))/vec2(1024.,2048.);
     vec3 path=texture2D(slopeMask,vec2(pathUV.x,1.-pathUV.y)).rgb;
     float piste=smoothstep(.22,.80,path.r+.12*b);
     vec2 grain=texture2D(tracks,w.xz*vec2(1.,-1.)*.096).rg-.505;
     float bike=smoothstep(.261,.786,path.g+.18*N(w.xz*2.)+grain.g*.57+.135*(N(w.xz*8.)-.5));
     vec3 loam=mix(vec3(.323,.215,.117),vec3(.754,.596,.349),.59*b+.37*N(w.xz*6.));
     float firShade=1.-clamp(path.b*1.32,0.,.42);
     vec3 snowfall=mix(vec3(.514,.63,.754),vec3(1.,.974,.893),smoothstep(-.12,.77,dot(normal,normalize(vec3(-.28,.39,.91)))));
     snowfall*=.928+.094*b+.052*N(w.xz*.542);
     c=mix(c,loam,bike*(1.-ice));
     c=mix(c,snowfall,ice*(.857-.49*slope));
     c=mix(c,vec3(.91,.954,.996)*(.967+.053*N(w.xz*4.13)),piste*ice);
     float grooves=.5+.5*sin(w.x*131.+w.z*62.+6.*fnoise(w.xz*.7));
     c*=1.-.067*grooves*ice*piste*(1.-smoothstep(4.,17.,d));
     float mottled=N(w.xz*1.84)*.536+N(w.xz*3.471)*.294+N(w.xz*15.46)*.17-.5;
     float closeUp=1.-smoothstep(25.,92.,d);
     float summerSoil=1.-ice;
     float rut=smoothstep(.65,.998,path.g);
     c*=1.-.106*N(w.xz*2.66)*bike*summerSoil;
     c*=1.+closeUp*(mottled*.391+grain.r*.741)*summerSoil;
     c=mix(c,c*vec3(.718,.801,.79),smoothstep(.125,.243,grain.r)*summerSoil*closeUp);
     c*=1.-.136*(1.-rut)*bike*summerSoil;
     c*=1.+grain.g*ice*closeUp*.096;
     c*=firShade;
     c=mix(c,c*vec3(.651,.846,1.071),clamp(path.b*1.79,0.,.653)*ice);
     if(ice>.1&&d>245.){
       float bareRock=smoothstep(.20,.42,steep+.135*a);
       float trees=smoothstep(.011,.056,cols.g-cols.r)*(1.-smoothstep(1510.,1840.,w.y));
       c=mix(c,rock*vec3(.811,.827,.891),bareRock*.80);
       float hanging=(1.-smoothstep(1080.,1615.,w.y))*.31;
       float needle=N(w.xz*.121)+.381*N(w.xz*.52);
       trees=clamp(trees+(.337+hanging)*smoothstep(.29,.81,needle)*(1.-smoothstep(1497.,1744.,w.y)),0.,1.);
       vec3 forestSnow=mix(vec3(.087,.153,.184),vec3(.393,.508,.548),smoothstep(.27,1.16,needle));
       c=mix(c,forestSnow,.768*trees*seam*(1.-piste)*smoothstep(245.,610.,d));
     }
   #endif
   float dust=N(w.xz*63.);
   c*=sun*(.854+.166*a+.145*b+.16*detailed*(dust-.52));
   if(detailed>0.)c*=.69+.31*siteSun(w);
   c=mix(c,c*vec3(1.,.855,.621),autumn*forest*.34);
   float fog=1.-exp(-max(d-145.,0.)*.000064);
   vec3 ink=grade(c,min(d*.234,2174.),w.y);
   vec3 blue=mix(vec3(.629,.772,.863),vec3(.936,.623,.492),lightMix);
   blue=mix(blue,vec3(.059,.097,.181),night);
   vec3 hazeColour=mix(blue,blue*vec3(.76,.889,1.03),ridgeWeight*(1.-night));
   ink=mix(ink,hazeColour,fog*(.76-.119*ridgeWeight));
   #ifdef URBAN
     if(night>.01&&w.y<110.){
       vec2 street=floor(w.xz*.27);
       float lane=step(.7,N(street*5.23))*step(.075,cols.r-cols.g+.08);
       ink+=lane*night*vec3(.945,.573,.235)*smoothstep(83.,450.,d)*(1.-fog);
     }
   #endif
   gl_FragColor=vec4(ink,1.);
 }`;
 const material=S.keep(new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
   defines:{...(region==='whistler'?{WHISTLER_VALLEY:1}:{}),...(region==='vancouver'||region==='victoria'?{URBAN:1}:{}),
   ...(d.id==='victoria'?{ISLAND_PORT:1}:{}),...(d.id==='highway'?{ROAD_VALLEY:1}:{}),
   ...(d.id==='queen'?{GARDENS:1}:{}),...(d.id==='kits'?{SAND:1}:{})},vertexShader:vs,fragmentShader:fs}));
 // Shared vertices at the boundaries prevent Z fighting between the near
 // 1 m survey, the 5/6 m driving strips and the regional grid.
 S.buildHills=()=>{
   if(S.slopeMask){u.slopeMask=uniform(S.slopeMask);u.tracks=uniform(S.grit)}
   const axis=(a,shift)=>{
     if(S.creek){
       const [lo,hi]=a===A?[-2448,331]:[-317,716];
       const out=a.map(x=>x-shift).filter(x=>x<lo-2||x>hi+2);
       for(let x=lo;x<=hi;x+=x< -356?6:4)out.push(x);
       return out.sort((a,b)=>a-b)
     }
     if(d.id==='victoria'){
       const [lo,hi,outer]=a===A?[-2172,582,-5232]:[-876,1176,-3168];
       const out=a.filter(x=>x<outer-4||x>hi+3);
       for(let x=outer;x<lo-6;x+=15)out.push(x);
       for(let x=lo;x<=hi;x+=6)out.push(x);
       return out.sort((a,b)=>a-b)
     }
     if(d.id==='whistler'){
       const [lo,hi]=a===A?[-562,274]:[-188,1696];
       const out=a.filter(x=>x<lo-1||x>hi+1);
       for(let x=lo;x<=hi;x+=x>=-135&&x<116?2:4)out.push(x);
       return out.sort((a,b)=>a-b)
     }
     const q=a.map(x=>x-shift);
     const steps=d.id==='kits'?[0,273,2.45]:d.id==='queen'?[0,166,1.13]:
       d.id==='highway'?[-100,650,7]:port?[0,500,9]:[0,305,5];
     const center=d.id==='highway'&&a!==A?0:steps[0];
     const radius=d.id==='highway'&&a!==A?2320:steps[1];
     const step=d.id==='highway'&&a!==A?9:steps[2];
     const keep=q.filter(x=>abs(x-center)>radius+step*.51);
     for(let i=-Math.floor(radius/step);i<=Math.floor(radius/step);i++)keep.push(center+i*step);
     return keep.sort((a,b)=>a-b)
   };
   const X=axis(A,dx),Z=axis([...A],dz),W=X.length;
   const points=new Float32Array(W*Z.length*3);
   for(let j=0;j<Z.length;j++)for(let i=0;i<W;i++){
     const x=X[i],z=Z[j],k=(j*W+i)*3;points[k]=x;points[k+1]=S.earth(x,z);points[k+2]=z
   }
   if(d.id==='whistler'){
     // Sample the same diagonal and two triangles that are displayed. The
     // runner, wheels, ski edges and marker poles ride right on the mesh.
     const find=(axis,x)=>{
       let lo=0,hi=axis.length-1;
       while(lo+1<hi){const m=(lo+hi)>>1;if(axis[m]>x)hi=m;else lo=m}
       return lo
     };
     S.hillAt=(x,z)=>{
       const i=find(X,x),j=find(Z,z),f=(x-X[i])/(X[i+1]-X[i]),g=(z-Z[j])/(Z[j+1]-Z[j]);
       const k=(i+j*W)*3+1,H=points[k];
       return H+min(f,g)*(points[k+W*3+3]-H)+max(f-g,0)*(points[k+3]-H)+max(g-f,0)*(points[k+W*3]-H)
     };
     S.anchorPosts?.()
   }
   // Separating tiles lets the frustum discard the terrain behind the player.
   const plane=new T.BufferGeometry(),ix=[];
   for(let j=1;j<Z.length;j++)for(let i=1;i<W;i++){
     const k=j*W+i;
     ix.push(k-W-1,k-1,k,k-W-1,k,k-W)
   }
   plane.setAttribute('position',new T.BufferAttribute(points,3));plane.setIndex(ix);plane.computeVertexNormals();
   const normals=plane.attributes.normal.array;
   for(let z=0;z<Z.length-1;z+=64)for(let x=0;x<W-1;x+=64){
     const w=min(65,W-x),h=min(65,Z.length-z);
     const q=new Float32Array(w*h*3),m=new Float32Array(q.length),list=[];
     for(let j=0;j<h;j++){
       const k=((j+z)*W+x)*3;
       q.set(points.subarray(k,k+3*w),j*w*3);m.set(normals.subarray(k,k+3*w),j*w*3)
     }
     for(let j=1;j<h;j++)for(let i=1;i<w;i++){
       const k=j*w+i;
       if(max(q[k*3+1],q[(k-1)*3+1],q[(k-w)*3+1],q[(k-w-1)*3+1])<-.3&&S.sea)continue;
       list.push(k-w-1,k-1,k,k-w-1,k,k-w)
     }
     if(!list.length)continue;
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.BufferAttribute(q,3));geo.setAttribute('normal',new T.BufferAttribute(m,3));geo.setIndex(list);
     S.decor.add(new T.Mesh(geo,material))
   }
   plane.dispose()
 };
 S.earth=base
}

// Geodesic lattice shared by the two very different exhibition domes.
function bcDome(g,x,y,z,r,h,cut,sub,frame,glass,lights=false){
 const poly=new T.IcosahedronGeometry(1,sub),p=poly.attributes.position;
 const point=i=>[x+r*p.getX(i),y+h*p.getY(i),z+r*p.getZ(i)];
 const edges=new Set();
 for(let i=0;i<p.count;i+=3){
   const q=[point(i),point(i+1),point(i+2)];
   if(max(...q.map(a=>a[1]))<cut)continue;
   const n=q.map(([u,v,w])=>[u,max(v,cut),w]);
   g.use('glass').tri(...n,shade(glass,.88+hash(i,3)*.21));
   g.use('alloy');
   for(let j=0;j<3;j++){
     const a=n[j],b=n[(j+1)%3],id=[a,b].map(q=>q.map(u=>Math.round(u*100)).join(',')).sort().join('/');
     if(edges.has(id))continue;
     edges.add(id);
     g.rod(a,b,r*.0045,frame,r*.0045,4);
     if(lights){
       g.use('lamp',.016);
       const m=q=>[x+(q[0]-x)*1.006,q[1]+(q[1]-y)*.006,z+(q[2]-z)*1.006];
       g.rod(m(a),m(b),.065,[0x54efff,0x6e84ff,0xf599ff,0xb3dfff][Math.floor(4*hash(Math.floor(a[1]/6),33))],.065,3);
       g.use('alloy')
     }
   }
 }
 poly.dispose();g.use()
}

// Flight landmarks. The Narrows crossing uses OSM endpoints in the same
// UTM frame as the shoreline. The tower distances use the measured main span.
function bcCrossing(S,g,x,z,X,Z,width,deck,tower,cable,span=''){
 const a=atan2(Z-z,X-x),P=bcFrame(x,z,a),len=Math.hypot(X-x,Z-z);
 const level=t=>tower?deck*(.75+.25*sin(PI*t/len)):5.73+(deck-5.73)*Math.sin(PI*clamp(t/len))**.84;
 const road=span==='granville',art=span==='burrard';
 const num=road?5:6;
 for(let j=0;j<52;j++){
   const u=len*j/52,v=len*(j+1)/52;
   g.use('asphalt').quad(P(u,level(u),-width),P(u,level(u),width),P(v,level(v),width),P(v,level(v),-width),0x676c6d);
   for(const s of [-1,1]){
     g.use().quad(P(u,level(u)-5,s*width),P(v,level(v)-5,s*width),P(v,level(v),s*width),P(u,level(u),s*width),shade(cable,.6),cable);
     g.rod(P(u,level(u)+1,s*width),P(v,level(v)+1,s*width),.41,cable,.41,4);
   }
   if(tower)continue;
   const high=level(u),end=level(v);
   g.use().quad(P(u,high-4.95,-width),P(u,high-4.95,width),P(v,end-4.95,width),P(v,end-4.95,-width),0x464f54);
   for(let side of [-1,1]){
     const edge=side*(width-.69);
     if(road||art){
       const h=road?3.2+8.5*sin(PI*j/52):7.48;
       const low=(road?high-4.8:high+.24),w=low+(road?-1:1)*h;
       const row=end-high;
       g.rod(P(u,w,edge),P(v,w+row,edge),.563,cable,.571,4);
       g.rod(P(u,low,edge),P(u,w,edge),.334,cable,.39,4);
       g.rod(P((u+v)*.5,low+.5*row,edge),P(u,w,edge),.344,cable,.379,4);
       g.rod(P((u+v)*.5,low+.5*row,edge),P(v,w+row,edge),.38,cable,.369,4)
     }
     if(j%2===0){
       g.use('alloy').rod(P(u,high,edge),P(u,high+6.19,edge),.091,0x657375,.078,4);
       g.use('lamp',.027).box(...P(u,high+6.34,edge),1.487,.366,.645,0xffdb96,a);
       S.halo(...P(u,high+6.53,edge),6.365,0xfac476)
     }
     g.use().rod(P(u,high+.53,edge),P(v,end+.53,edge),.083,0xced0c6,.093,4)
   }
   if(j%num===0&&(!S.creek||S.creek.project(x+(X-x)*j/52,z+(Z-z)*j/52).d>51)){
     const h=road?high-7.68-8.5*sin(PI*j/52):high-4.84;
     g.use('stone').box(...P(u,h*.5-1.1,0),4.51,h+2.24,8.6,0x938e84,a);
     g.box(...P(u,.39,0),8.31,2.26,15.721,0x616567,a);
     g.box(...P(u,h-.913,0),4.443,2.19,width*2.024,0x959790,a);
     for(const k of [-1,1])g.rod(P(u,h-9,0),P(u,h-1.749,k*(width-2)),1.62,0x949284,1.35,4)
   }
   if(art&&(j===14||j===31))for(const k of [-1,1]){
     g.use('stone').box(...P(u,high+3,width*k),11.633,35.226,5.863,0xb4ac96,a);
     g.box(...P(u,high+21,width*k),12.071,1.349,6.1,0xd5be8e,a);
     g.use('lamp').box(...P(u,high+22.082,width*k),7.332,.645,4.77,0xffc453,a)
   }
 }
 if(!tower)return;
 const main=473,m=(len-main)/2;
 for(let u of [m,m+main]){
   for(let s of [-1,1]){
     g.box(...P(u,3,width*s),12,16,10,0x9f9b8e,a);
     g.box(...P(u,tower*.51,width*s),6.6,tower,5.1,cable,a);
     g.use('lamp').box(...P(u,tower+3,width*s),2,2.8,2,0xe23927,a);g.use()
   }
   for(let i=0;i<6;i++){
     const h=10+i*(tower-22)/6;
     for(let s of [-1,1])g.rod(P(u,h,width*s),P(u,h+15,-width*s),.93,cable,.93,4);
     g.box(...P(u,h,0),4,3,2*width,cable,a)
   }
 }
 for(let s of [-1,1])for(let j=0;j<104;j++){
   const Q=t=>{
     const u=len*t,q=clamp((u-m)/main);
     const h=tower-4*(tower-deck-9)*q*(1-q)-.000281*max(0,m-u,u-m-main)**2;
     return P(u,h,width*s)
   };
   const a=Q(j/104),b=Q((j+1)/104);
   g.rod(a,b,1.06,cable,1.06,4);g.rod(a,P(len*j/104,level(len*j/104),s*width),.18,cable,.18,3)
 }
}
async function bcMetro(S){
 const {origin,decor,U,animations,d}=S;
 S.roofs=new Map();
 await harbourCity({id:d.id,decor,U,animations,origin,context:S});
 const g=S.batch(),dx=491400.5-origin[0],dz=origin[1]-5459560.5;
 bcLookout(S,g,431.3+dx,459+dz);
 if(S.port||S.d.id==='kits'||S.d.id==='science')bcShoreline(S,dx,dz);
 bcCrossing(S,g,-1715+dx,-2568+dz,-911+dx,-3899+dz,11,66,111,0x326555);
 // The three False Creek crossings in east, south UTM metres, including
 // approach spans so that an elevated deck always lands above solid ground.
 bcCrossing(S,g,-2113+dx,1833+dz,-767+dx,1184+dz,13,39,0,0x94948b,'burrard');
 bcCrossing(S,g,-632+dx,1341+dz,-1653+dx,2376+dz,14.3,36,0,0x638189,'granville');
 bcCrossing(S,g,264+dx,1394+dz,234+dx,2546+dz,15.5,25,0,0xa4a497,'cambie');
 if(d.id!=='science'){
   const x=1043+dx,z=1712+dz;
   g.rod([x,-2,z],[x,9,z],38,0x8e969d,35,32,true);
   bcDome(g,x,24,z,23.5,23.5,8,4,0xe7f1f4,0x909ca3,true)
 }
 const X=451+dx,Z=1340+dz;
 g.use().ell(X,21,Z,118,32,115,0xdee1e0,36,10);
 for(let i=0;i<36;i++){
   const a=i*TAU/36,w=cos(a),u=sin(a),P=(r,h)=>[X+r*w,h,Z+r*u];
   g.rod(P(109,9),P(118,65),1.46,0xc8c6c1,1,5);
   g.rod(P(118,65),P(41,49),.38,0xe3e2d5,.38,3)
 }
 // North Shore low-rise residential band, with port cranes to the east.
 for(let j=0;j<200;j++){
   const x=R(-1880,3530)+dx,z=R(-4850,-3220)+dz,h=S.broad(x,z);
   if(h<2||h>120||x-dx<0&&z-dz> -3800)continue;
   const rise=R(9,36)+(j%9===0?39:0);
   g.use().box(x,h+rise*.38,z,R(17,34),rise,R(16,31),pick([0x9daba5,0xabac99,0xb4c6cc,0x8b8f84]))
 }
 S.mount(g)
}

// Urban fabric below the LiDAR towers. Decoding is per region and the
// geometry stays in paint batches small enough for frustum culling.
async function bcDistrict(S){
 const data=await unpack(bcStreets[S.region]),city=S.region==='vancouver',harbour=S.region==='victoria';
 const ox=city?491400.5-S.origin[0]:0,oz=city?S.origin[1]-5459560.5:0;
 const r=habitatRandom(74121);
 const roof=[0xadaba2,0x948e85,0x9c9c96,0xd5cec4,0xcbc6ac,0x6b7a7b],wall=[0x916b5d,0xb28d74,0xbebcb7,0xadada9,0x9fa299,0x628195,0xb29276,0x81919b];
 const groups=new Map();
 const limit=S.port?4250:S.d.id==='science'?3170:city?2360:harbour?5190:1050;
 const close=(x,z)=>S.port?(x> -228&&x<340&&z> -265&&z<66+x*.109||x>243&&x<822&&z<195&&z> -83):
    S.d.id==='science'?(x> -100&&x<109&&z> -165&&z<136):
    S.d.id==='kits'?(x> -360&&x<301&&z<76):S.d.id==='queen'?abs(x)<212&&abs(z)<202:
    harbour?(x> -125&&x<315&&z> -171&&z<315):abs(x)<144&&abs(z)<134;
 for(let i=0;i<data.length;){
   const size=data[i++],n=data[i++],p=[];
   let x=0,z=0;
   for(let j=0;j<n;j++){
     const X=ox+data[i++]*.5,Z=oz+data[i++]*.5;
     x+=X;z+=Z;p.push([X,Z])
   }
   x/=n;z/=n;
   const dist=Math.hypot(x,z);
   if(dist>limit||close(x,z)||S.clearRoute?.(p,x,z,size)||(!S.port&&dist>1360&&size>0&&size<9&&S.compact))continue;
   const h=S.base(x,z);
   if(h<.09)continue;
   const key=Math.floor(x/1060)+':'+Math.floor(z/1060);
   if(!groups.has(key))groups.set(key,S.batch());
   const g=groups.get(key).use();
   if(size<0){
     if(S.region==='whistler'&&dist>453)continue;
     const street=[];
     for(let j=1;j<p.length;j++){
       const [x,z]=p[j-1],[X,Z]=p[j],len=Math.hypot(X-x,Z-z);
       const count=clamp(Math.ceil(len/23),1,80);
       for(let k=j===1?0:1;k<=count;k++){
         const sx=mix(x,X,k/count),sz=mix(z,Z,k/count),ground=S.base(sx,sz);
         if(close(sx,sz)||ground<1.3){if(street.length>1)bcRibbon(g,street,-size,0x434b4d);street.length=0;continue}
         street.push([sx,ground+.232,sz]);
         if(k&&k%2===1&&r()<.49&&dist<2180){
           const side=(r()>.5?-1:1)*(1.72-size*.51)/max(.1,len);
           const u=sx+(Z-z)*side,v=sz-(X-x)*side;
           const tall=r(6,13);
           S.crown(u,S.base(u,v)+tall*.59,v,tall*.78,tall*.92,[0x405935,0x445421,0x687639,0x577344][Math.floor(r(0,4))])
         }
       }
     }
     if(street.length>1)bcRibbon(g,street,-size,0x51555a);
     continue
   }
   const y=h+size;
   const t=Math.floor(r(0,wall.length)),w=wall[t],c=roof[Math.floor(r(0,roof.length))];
   const verts=p.map(([X,Z])=>new T.Vector2(X,Z)),tri=T.ShapeUtils.triangulateShape(verts,[]);
   const top=i=>[p[i][0],y,p[i][1]];
   for(const [a,b,d] of tri)g.tri(top(a),top(b),top(d),c);
   const stories=Math.max(1,Math.round(size/3.46)),shadeKey=r();
   for(let j=0;j<n;j++){
     const k=(j+1)%n,[X,Z]=p[j],[u,v]=p[k],width=Math.hypot(X-u,Z-v);
     const Y=h-3.05;
     if(dist<780||size>12||width>18){
       g.use('block',shadeKey).tile([X,Y,Z],[u,Y,v],top(k),top(j),shade(w,.681),[0,0,Math.max(1,Math.round(width/2.79)),stories+1],w);
       g.use()
     }else g.quad([X,Y,Z],[u,Y,v],top(k),top(j),shade(w,.58),w);
   }
   if(size>=7&&dist<1300&&r()<.538){
     g.box(x,y+.51,z,r(3,6.3),1.37,r(3,6.3),0x767770)
   }
 }
 for(const g of groups.values())S.mount(g);
 groups.clear();
 // The forest is rooted in the height field, so it has parallax in a banked
 // turn or on the sea bus. Leave the water and the developed blocks open.
 if(city&&(S.port||S.d.id==='kits'||S.d.id==='science')){
   const count=S.compact?3200:6100;
   for(let j=0;j<count;j++){
     const X=r(-3100,-373)+ox,Z=r(-2710,-106)+oz,ground=S.broad(X,Z);
     if(ground<.537||X-ox> -1034&&Z-oz> -1145||Z-oz> -530&&X-ox> -1970||abs(X-ox+1715+.604*(Z-oz+2568))<17)continue;
     S.fir(X,ground,Z,r(16,41))
   }
 }
 if(city){
   for(let j=0;j<(S.port?2190:575);j++){
     const x=ox+r(-2440,5650),z=oz+r(-5650,-1478),h=S.broad(x,z);
     if(h<2||h>345||z-oz> -3060&&x-ox<0)continue;
     S.fir(x,h,z,r(11,32))
   }
 }
}


// Harbour Centre's lookout is a strong landmark for a downwind turn.
// The centreline is the mapped observation tower, in survey metres.
// The circular observation deck and the elevator shaft have separate radii.
function bcLookout(S,g,x,z){
 const h=S.base(x,z),bone=0xbfbbb0,steel=0x646b6e,smoke=0x425866;
 const pt=(r,a,y)=>[x+r*cos(a),h+y,z+r*sin(a)];
 const radii=(r,Y,s,Z,c,n=48)=>{
   for(let i=0;i<n;i++){
     const a=TAU*i/n,b=TAU*(i+1)/n;
     g.quad(pt(r,a,Y),pt(r,b,Y),pt(s,b,Z),pt(s,a,Z),shade(c,.78),c)
   }
 };
 // Podium, white vertical blades and narrow window strips.
 const rot=-PI*.25,P=bcFrame(x,z,rot);
 g.use().box(...P(.8,h+49,0),38,92,32,bone,rot);
 for(let j=0;j<4;j++){
   const a=rot+j*PI/2,side=bcFrame(x,z,a),w=j%2?15.28:18.35,l=j%2?20:16.84;
   bcWindows(g,side(-w,h+18,l),side(w,h+18,l),76.2,22,13,smoke,.19+j*.14);
   for(let k=0;k<14;k++)g.use().box(...side(-w+2*w*k/13,h+56,l+.412),.79,78.06,1.221,bone,a);
   for(let k=0;k<4;k++)g.box(...side(0,h+20+23.73*k,l),2*w+1,.83,1.33,0xbabab1,a)
 }
 g.use().rod([x,h+91,z],[x,h+133,z],7.13,0xa8a5a0,7.13,26,true);
 for(let j=0;j<15;j++){
   const a=TAU*j/15;
   g.rod(pt(7,a,92),pt(7,a,132),.381,0xe0d7c9,.41,4)
 }
 g.use('alloy');radii(8,125,22,132,bone);
 g.use('lamp',.063);radii(22,132,22.4,132.76,0xffbe66);
 for(let j=0;j<2;j++){
   const k=133+4.32*j;
   g.use('glass',.34);radii(21.8,k,23,k+3.432,smoke);
   g.use('alloy');radii(23,k+3.432,23.25,k+4.32,steel);
   for(let i=0;i<48;i++)g.rod(pt(22,TAU*i/48,k),pt(23.2,TAU*i/48,k+3.43),.151,bone,.163,4)
 }
 g.use('lamp');radii(24.19,141.52,24.19,142.45,0xffc868);
 g.use().rod([x,h+142.45,z],[x,h+151.24,z],24.18,0xc1c5be,6.791,48,true);
 for(let i=0;i<18;i++){
   const a=TAU*i/18;
   g.rod(pt(24,a,142.66),pt(6.64,a,151.36),.318,steel,.218,4);
   if(i%2===0)S.halo(...pt(24.4,a,142.22),9.628,0xffad53)
 }
 g.use().rod(pt(0,0,150.28),pt(0,0,158.46),3.44,0x7d8480,3.18,18,true);
 g.rod(pt(0,0,154),pt(0,0,178),1.149,0x787873,.686,8);
 for(let i=0;i<4;i++){
   g.rod(pt(2.33,PI*i/2,150),pt(2,PI*i/2,173),.221,bone,.162,4);
   g.rod(pt(0,0,158+i*3.13),pt(0,0,159+i*3.13),2.71,bone,2.71,10,true)
 }
 g.use('beacon').ell(x,h+178,z,.58,.68,.58,0xff3622,9,5);
 S.halo(x,h+178.42,z,8.8,0xff4833);
 if(S.port){
   for(let i=6;i<=7;i++)for(let j=6;j<=7;j++){
     const tag=i+','+j;
     if(!S.roofs.has(tag))S.roofs.set(tag,[]);
     S.roofs.get(tag).push([x,z,26.5,h+152],[x,z,4.38,h+179])
   }
 }
}

// Forest belts are sampled on the height mesh. A few thousand crossed
// tree cards provide a skyline and cast silhouettes without billboarding
// buildings or replacing the terrain with a fixed photograph.
function bcShoreline(S,dx,dz){
 const r=habitatRandom(45634);
 const n=S.compact?4400:9012,evergreen=[0x214734,0x335441,0x30554a,0x384b32,0x233c34,0x244841];
 for(let j=0;j<n;j++){
   const park=j<n*.45;
   const x=(park?r(-2880,-1124):r(-4460,4090))+dx,z=(park?r(-3106,-590):r(-5514,-2190))+dz;
   const h=S.base(x,z);
   if(h<1.72||park&&(z-dz>-.623*(x-dx+2014)-1215||h<5.31)||!park&&h<74&&r()<.61)continue;
   const tall=r(13,39);
   S.fir(x,h,z,tall,evergreen[Math.floor(r(0,6))])
 }
 if(!S.port)return;
 // Coal Harbour, Bayshore West and the marina along the Stanley Park shore.
 const g=S.batch();
 for(let [x,z,a,n] of [[-411,-389,.468,3],[-758,-534,.408,4],[-1034,-663,.47,4],[-1236,-847,.83,3]]){
   const P=bcFrame(x,z,a);
   const board=(u,v,w,d)=>g.use('deck').box(...P(u,.401,v),w,.819,d,0xc5bdaa,a);
   board((n-1)*19.5,43,n*39,2.117);
   for(let j=0;j<n;j++){
     const u=39*j;
     board(u,0,2.14,87);
     for(let k=0;k<9;k++){
       const v=-34+k*8.57;
       for(let s of [-1,1]){
         const len=r(10,16.1);
         const [X,,Z]=P(u+s*(2+len*.5),0,v);
         if(S.base(X,Z)>0||r()>.763)continue;
         board(u+4.353*s,v-3.32,8.83,1.183);
         bcYacht(g,X,.091,Z,a+PI*.5*s,len,j+k)
       }
     }
   }
 }
 S.mount(g)
}

