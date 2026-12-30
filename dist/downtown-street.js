// Widths in metres. Narrow trolley lanes on Granville, wider cross streets,
// flush curb ramps, charcoal tactile edges and exposed aggregate pavers.
const downtownGround=streetGLSL+`
 uniform sampler2D puddles;
 uniform mat4 toMirror;
 uniform vec2 wetSize;
 uniform vec4 busBounds;
 float band(float q,float a,float b){
   float f=max(fwidth(q)*.6,.001);
   return smoothstep(a-f,a+f,q)*(1.-smoothstep(b-f,b+f,q));
 }
 float movingShadow(vec2 p,vec2 center){
   vec2 u=abs(p-center);
   return (1.-smoothstep(.75,1.72,u.x))*(1.-smoothstep(4.2,6.62,u.y));
 }
 vec3 wetRoad(vec3 color,vec2 p,float d,float road,float liquid,float surface){
    if(wetSize.x<1.)return color;
    vec4 hp=toMirror*vec4(wp,1.);
    if(hp.w<=0.)return color;
    vec2 uv=hp.xy/hp.w*.5+.5;
    float r=1.-sat(surface),flow=1.-smoothstep(12.,58.,d);
    float smear=.003+flow*(.008+r*.027);
    vec2 rip=vec2(N(p*vec2(12.,43.)+.06*timeWind),N(p.yx*vec2(36.,74.)))-.5;
    vec2 wave=texture2D(grain,(p*vec2(17.,62.)+.56*timeWind)/256.).rg-.5;
    uv+=(rip*vec2(.008,.029)+wave*smear)*(.9-.44*surface);
    float edge=1.-smoothstep(.43,.52,max(abs(uv.x-.5),abs(uv.y-.5)));
    vec3 reflected=texture2D(puddles,uv).rgb*.24;
    for(int j=1;j<=3;j++){
       vec2 dt=vec2(.082,float(j))*smear*.71;
       reflected+=(texture2D(puddles,uv+dt).rgb+texture2D(puddles,uv-dt).rgb)*(.19-.03167*float(j));
    }
    float grazing=.32+.68*pow(1.-sat((cameraPosition.y-wp.y)/max(.1,d)),2.);
    float spec=liquid*grazing*(.137+.55*surface)*(.67+.33*road);
    return mix(color,color*(1.-spec*.56)+reflected*spec*(1.+.28*night),edge);
 }
 void main(){
   vec2 p=wp.xz;
   float d=length(cameraPosition-wp);
   float u=p.x,z=p.y;
   float ax=abs(u),az=abs(z);
   float ga=abs(z+176.8),sm=abs(z-165.3);
   float along=ax-4.36;
   along=min(along,abs(u+101.6)-7.4);
   along=min(along,abs(u-102.3)-7.3);
   along=min(along,min(abs(u+202.)-6.2,abs(u+303.)-8.4));
   along=min(along,abs(u-198.5)-6.2);
   float across=min(az-5.6,min(ga-10.05,sm-6.5));
   across=min(across,min(abs(z+352.)-7.2,abs(z-329.8)-6.5));
   if(u< -111.&&u> -194.&&abs(z)<14.)across=6.;
   bool longWay=along<across;
   float rim=min(along,across),walk=max(along,across);
   float t=longWay?z:u;
   float a=min(1.,fwidth(rim)*.51+.001);
   float road=1.-smoothstep(-a,a,rim);
   float mineral=N(p*114.)-.5;
   float chips=N(p*361.)-.5;
   float grain2=N(p*21.)-.5;
   float weathered=.43*N(p*.34)+.23*N(p*1.515)+.34*N(p*5.3);
   float pooled=N(p*.62);
   float film=smoothstep(.255,.766,weathered+.41*(pooled-.5)+grain2*.088);
   float tire=band(abs(ax-2.06),.46,1.04)*(1.-smoothstep(5.,10.,ax));
   float tar=.104+.209*weathered+.125*mineral+.141*chips+.053*grain2-.016*tire;
   vec3 asphalt=vec3(.928,.979,1.052)*tar;
   // Bus lane centre stripe, crossing lines, stop bars and worn paint.
   float lane=min(abs(u-102.3),abs(u+101.6));
   float grade=step(.26,N(p*52.))*.223+.777;
   float crosswalk=max(band(walk,.86,1.03),band(walk,4.18,4.36))*(1.-smoothstep(-.34,-.06,rim));
   crosswalk*=step(0.,walk);
   float stop=band(walk,5.64,6.06)*step(.0,longWay?u*z*(abs(z)>92.?-1.:1.):u*z);
   float center=(lineAA(ax,.051)+lineAA(lane,.055)+lineAA(ga,.055)+lineAA(sm,.055))*smoothstep(4.2,5.2,walk);
   float gutter=band(-rim,.033,.376)*(.74+.26*strips(t*.692,.035));
   asphalt=mix(asphalt,vec3(.413,.414,.394),gutter);
   float worn=sat(grade*(.689+.229*pooled+mineral*.249));
   asphalt=mix(asphalt,vec3(.86,.77,.468),worn*center);
   asphalt=mix(asphalt,vec3(.872,.864,.821),worn*sat(crosswalk+stop));
   float laneDash=strips((u+43.)/6.4,.192)*strips((ga-.04)/3.28,.02)*band(ga,1.,9.73)*step(6.,walk);
   asphalt=mix(asphalt,vec3(.822,.84,.829),laneDash*worn);
   float seam=band(rim,.0,.362);
   float strip=band(rim,.42,1.674);
   float bevel=strips(t*.638,.006);
   vec2 tile=vec2(t,rim-.415)/vec2(1.222,.824);
   tile.x+=mod(floor(tile.y),2.)*.5;
   float local=randCell(floor(tile))-.5;
   float edge=max(strips(tile.x,.0037),strips(tile.y,.005));
   vec3 cement=vec3(.475,.468,.442)+vec3(.076*mineral+.17*chips+.09*grain2+.156*(weathered-.4)+.049*local);
   cement*=1.-.36*edge;
   vec2 brick=vec2(t*.5,rim-.367)/.198;
   brick.x+=.5*mod(floor(brick.y),2.);
   float joint=max(strips(brick.x,.01),strips(brick.y,.017));
   vec3 edging=vec3(.301,.305,.298)*(.695+.31*randCell(floor(brick))+.31*weathered+.337*chips-.385*joint);
   cement=mix(cement,edging,strip*.927);
   cement=mix(cement,vec3(.541,.534,.502)*(.977+mineral*.21-.313*bevel),seam);
   cement*=1.-.267*band(rim,.35,.419);
   vec3 surf=mix(cement,asphalt,road);
   // Accumulation in the gutter and the little windrows left beside
   // cleared wheel tracks. Keep markings legible and avoid flat white.
   float snow=(1.-smoothstep(.01,.083,abs(haze-.46)))*(1.-rain);
   if(snow>.01){
     float drift=weathered*.57+.359*pooled+grain2*.109+chips*.083;
     float plough=road*(.48+.44*tire)*(1.-band(-rim,0.,.71));
     float bank=smoothstep(.203,.666,drift+.22*strip-.51*plough-.088*road+.28*seam);
     surf=mix(surf,vec3(.818,.878,.916)+mineral*.036+.063*drift,bank*.933*snow);
   }
   float wet=damp();
   surf*=1.-(.13+.183*film)*wet;
   float sun=siteSun(wp+vec3(0.,.08,0.));
   vec3 lamps=lightAt(wp);
   vec3 color=streetLight(surf,vec3(0.,1.,0.),d,sun,lamps);
   vec3 ray=normalize(wp-cameraPosition);
   float sparkle=pow(sat(dot(reflect(ray,vec3(0.,1.,0.)),sunStreet())),38.);
   color+=vec3(.165,.135,.095)*sparkle*sun*(1.-night);
   color+=lamps*(.14+.24*film)*night;
   float shadow=max(movingShadow(p,busBounds.xy),movingShadow(p,busBounds.zw));
   float contact=siteAO(wp,d);
   color=wetRoad(color,p,d,road,wet,film);
   color*=contact*(1.-.612*shadow)*(1.-.36*band(-rim,.0,.12));
   color*=1.-.159*smoothstep(8.1,11.76,ax)*step(ax,12.9)*smoothstep(.39,6.,across);
   gl_FragColor=vec4(fogCity(color,d),1.);
 }
`;

function downtownPaving(spec){
 const {decor,ground,axes,cross,batch,material}=spec;
 const road=spec.road=new T.Group();decor.add(road);
 // Keep every kerb edge on a shared grid. Split on those same vertices
 // so off-screen blocks can be culled without opening cracks between lots.
 const coords=(lines,cuts,a,b,main)=>{
   const anchors=[a,b,...cuts];
   for(let t=a;t<b;t+=abs(t)>main?8:4)anchors.push(t);
   for(const [x,w] of lines)for(const side of [-1,1])
     for(const r of [0,.018,.145,.19,1.92,3.61])anchors.push(x+side*(w+r));
   const grid=[...new Set(anchors)].sort((a,b)=>a-b);
   return cuts.slice(1).map((end,j)=>grid.filter(t=>t>=cuts[j]&&t<=end))
 };
 const rows=coords(axes,[-800,-219,-80,-18,18,110,800],-338,231,24);
 const cols=coords(cross,[-800,-277,-158,-52,52,156,260,800],-396,390,285);
 const mat=material(downtownGround);
 for(const left of rows)for(const front of cols){
   const b=new StreetBatch(),n=front.length;
   for(let i=0;i<left.length;i++)for(let j=0;j<n;j++){
     const x=left[i],z=front[j];
     const k=b.point([x,ground(x,z),z],0xffffff,0,0,[0,1,0]);
     if(i&&j)b.ix.push(k-n-1,k-n,k,k-n-1,k,k-1)
   }
   b.bake(road,mat)
 }
}

// Build sprays of little maple leaves, rather than treating an entire
// crown as one billboard. Each spray is placed on a branching 3-D stem.
function cityMaples(spec){
 const {decor,keep,ground,block,U,batch}=spec;
 const seed0=seed;seed=6409;
 const tex= document.createElement('canvas');tex.width=tex.height=768;
 const ctx=tex.getContext('2d');
 const leaf=(x,y,size,turn)=>{
   ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(size,size);
   ctx.beginPath();ctx.moveTo(0,0);
   const points=[[-.47,.02],[-.35,-.11],[-.66,-.44],[-.41,-.43],[-.5,-.71],[-.16,-.52],[-.29,-.85],[-.15,-.81],[0,-1.29]];
   for(const a of points)ctx.lineTo(...a);
   for(const [i,j] of points.reverse())ctx.lineTo(-i,j);
   ctx.closePath();
   ctx.fillStyle=pick(['#dddfaa','#edf2bb','#80a570','#628451','#aeca91','#bfd692','#90af68']);ctx.fill();
   ctx.strokeStyle='#34553582';ctx.lineWidth=.031;ctx.stroke();
   ctx.strokeStyle='#ffffff70';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-1.03);ctx.stroke();ctx.restore()
 };
 function stem(x,y,a,s,d){
   const u=x+s*sin(a),v=y-s*cos(a);
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
   ctx.strokeStyle=d>1?'#5d5335':'#84904a';ctx.lineWidth=1.23+d*.799;ctx.stroke();
   if(d<2)for(let i=0;i<5;i++){
      let t=R(.02,1.09);
      leaf(mix(x,u,t),mix(y,v,t),R(14,39),a+R(-1.56,1.56))
   }
   if(d>0){
     stem(u,v,a+R(-.3,.3),s*R(.53,.87),d-1);
     for(let i of [-1,1]){
       const t=R(.4,.92);
       stem(mix(x,u,t),mix(y,v,t),a+i*R(.49,1.08),s*R(.52,.87),d-1)
     }
   }
 }
 for(let j=0;j<6;j++)stem(375+R(-32,32),716+R(-22,16),R(-.76,.76),R(136,227),3);
 const atlas=keep(new T.CanvasTexture(tex));atlas.anisotropy=4;
 const uniforms={...U,forestAtlas:uniform(atlas)};
 const material=keep(new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:streetVert.replace('wp=(modelMatrix*vec4(position,1.)).xyz;',`
    wp=(modelMatrix*vec4(position,1.)).xyz;
    wp.x+=.035*uv.y*sin(2.73*wind+.35*position.z+.21*position.x);`).replace('attribute vec3 spec;','attribute vec3 spec;uniform float wind;'),fragmentShader:streetGLSL+`
   uniform sampler2D forestAtlas;
   void main(){
     vec4 leaf=texture2D(forestAtlas,coord);
     if(leaf.a<.36+.21*ice)discard;
     float d=length(cameraPosition-wp);
     vec3 green=hue*leaf.rgb*vec3(.91,1.02,.856);
     green=mix(green,vec3(.894,.385,.077)*leaf.rgb*finish.y,autumn*.967);
     green=mix(green,vec3(.357,.349,.275)*leaf.rgb,ice*.732);
     green=mix(green,vec3(.846,.597,.635)*leaf.rgb,bloom*step(.725,finish.y)*.812);
     float k=siteSun(wp+vec3(-.11,.41,.13));
     vec3 color=streetLight(green,vec3(-.136,.752,.36),d,.43+.57*k,lightAt(wp));
     color+=vec3(.071,.092,.024)*(1.-night)*leaf.r*leaf.g*k;
     gl_FragColor=vec4(fogCity(color,d),1.);
   }`}));
 uniforms.wind=U.timeWind;
 const trees=[
   [-5.78,-273],[-5.91,-235],[5.92,-242],[5.76,-218],
   [-13.9,-132.7],[-6.1,-103.21],[6.15,-85.01],[-5.97,-62.8],[5.94,-61.81],
   [-5.93,-36.17],[6.14,-32.47],[-6.1,27.2],[6.11,32.75],[-5.9,64.19],[5.86,58.67],
   [-5.88,93.63],[5.96,74.19],[6.02,186.3],[-5.86,194.8],[-5.88,220.06],[5.7,244.43],
   [-5.95,278],[5.84,270]
 ];
 for(let i=0;i<8;i++)for(let s of [-1,1])trees.push([s*(23+i*9.14),s*(7.13-.23*sin(i))]);
 for(let i=0;i<5;i++){
   trees.push([-112.27,-38.21-i*17.81],[-190.48,-36.821-i*18.42],[-79.4+i*12.854,-188.62]);
 }
 // One set of trees per block. Only the nearby trunks need fine branches.
 const groups=new Map();
 for(const [x,z] of trees){
   const key=[Math.floor(z/74),Math.floor(x/47)].join(',');
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push([x,z])
 }
 for(const group of groups.values()){
   const leaves=new StreetBatch();
   batch(b=>{
     for(const [x,z] of group){
       const y=ground(x,z);
       const size=R(.828,1.247)*(x< -94?1.57:1),dy=2.83*size;
       const bark=pick([0x594735,0x74624d,0x675442]);
       block(x,z,.516,.51);
       const foot=[x,y-.064,z],fork=[x+R(-.136,.15),y+dy,z+R(-.14,.14)];
       b.use().rod(foot,fork,.16*size,bark,.095*size,8);
       b.rod(foot,[x,y+.27,z],.212*size,shade(bark,.67),.162*size,7);
       b.box(x,y+.013,z,1.384,.054,1.413,0x242625);
       for(let j=-5;j<=5;j++){
         b.box(x+.11*j,y+.049,z,.056,.019,1.32,0x505355)
       }
       const tint=pick([0x84a352,0x6d983b,0x8da84e,0x91ac57,0x688642]);
       for(let j=0;j<11;j++){
         const a=j*2.4+R(-.25,.25),s=j/11;
         const r=size*mix(1.591,.534,s)*R(.72,1.03);
         const tip=[x+r*sin(a),y+dy+size*(.842+2.418*s),z+r*cos(a)];
         const elbow=[mix(fork[0],tip[0],.49),mix(fork[1],tip[1],.63),mix(fork[2],tip[2],.51)];
         b.use().rod(fork,elbow,.066*size,bark,.038*size,4);
         b.rod(elbow,tip,.04*size,bark,.014*size,4);
         for(let k=0;k<8;k++){
           const u=a+2.41*k,t=R(.171,1.44);
           const r=R(.111,1.286)*size,w=R(.918,1.65)*size;
           const i=tip[0]+r*sin(u),h=tip[1]+R(-.408,.742)*size,q=tip[2]+r*cos(u);
           const P=(dx,dy)=>[i+w*(cos(u)*dx+sin(u)*dy*cos(t)),h+w*dy*sin(t),q+w*(-sin(u)*dx+cos(u)*dy*cos(t))];
           if(k%3===0)b.rod(tip,P(0,0),.019,bark,.006,4);
           const l=(.699+.332*s)*R(.67,1.203);
           leaves.use(0,R(.49,1.116)).tile(P(-.59,.0),P(.59,.0),P(.59,1.),P(-.59,1.),shade(tint,l*.75),undefined,shade(tint,l*1.31))
         }
       }
     }
   });
   const m=leaves.bake(decor,material);m.userData.shadowLeaf=true
 }
 seed=seed0
}


// Paired trolley wires run above each lane. Droppers follow the street
// grade and use the same horizontal offsets as the moving trolley poles.
function granvilleLights(spec){
 const {batch,ground,street,block,pool,atlas}=spec;
 const dark=0x202a2b,metal=0x504e4b,silver=0xb1b3ac;
 const spans=[-365,-331,-296,-264,-231,-198,-155,-122,-86,-51,-15,18,52,86,121,150,184,218,252,286,316,355,390];
 const banners=['GRANVILLE','DOWNTOWN','VANCOUVER'].map((name,i)=>atlas.paint('pennant'+i,192,448,(g,w,h)=>{
   g.fillStyle=['#213b52','#a4382f','#146979'][i];g.fillRect(0,0,w,h);
   for(let s=0;s<6;s++){
     g.beginPath();g.moveTo(-4,156+s*18);g.lineTo(78,18+s*18);g.lineTo(130,83+s*18);g.lineTo(w+6,23+s*18);
     g.lineWidth=8;g.strokeStyle=['#e7b24b','#ffebbd','#ce6d46','#265458','#aed2c0','#599ba0'][s];g.stroke()
   }
   g.save();g.translate(113,299);g.rotate(-PI/2);atlas.type(g,name,0,0,255,41,'#ffeac2','bold sans-serif',5);g.restore()
 }));
 const flowers=atlas.paint('flowers',256,224,(g,W,H)=>{
   const r=habitatRandom(479);
   for(let i=0;i<580;i++){
     const t=TAU*r(),rad=Math.sqrt(r()),x=W*.5+W*.436*rad*cos(t),y=89+H*.312*rad*sin(t);
     g.save();g.translate(x,y);g.rotate(2.57*i);
     g.fillStyle=['#253712','#497329','#88ab41','#768832','#4d7328'][i%5];
     g.beginPath();g.ellipse(0,0,3+4*r(),8+11*r(),0,0,TAU);g.fill();g.restore()
   }
   for(let i=0;i<160;i++){
     const t=TAU*r(),rad=Math.sqrt(r()),x=128+106*rad*cos(t),y=87+69*rad*sin(t);
     g.fillStyle=['#913837','#eb8849','#d04757','#fae49b','#ff617a','#f5e8ce','#bc2553'][i%7];
     g.beginPath();g.arc(x,y,1+r()*6,0,TAU);g.fill()
   }
   for(let i=0;i<18;i++){
     const a=r()*192+26;
     for(let j=0;j<r()*16;j++){
       g.fillStyle=['#416837','#284322','#e69668','#628238'][j%4];
       g.beginPath();g.ellipse(a+sin(j)*7,129+j*4,3,6,.3,0,TAU);g.fill()
     }
   }
 });
 function post(f,x,z,y,h,j,side,flower){
   const {tube,box}=f;
   block(x,z,.22,.22);
   const tall=h>8;
   tube([0,0,0],[0,h,0],.138,dark,.079,5);
   tube([0,0,0],[0,.236,0],.211,dark,.202,5);
   tube([0,.211,0],[0,1.19,0],.184,metal,.151,5);
   for(let h of [.18,1.098,1.192,2.71,2.81])tube([0,h,0],[0,h+.042,0],h>2?.138:.193,silver,h>2?.138:.193,5);
   if(tall){
     // Vertical white light bars are a characteristic detail of Granville Mall.
     for(const r of [0,1]){
       const a=4.118+r*2.54;
       tube([0,a,.107],[0,a+2.326,.107],.083,0xf6edcd,.082,0,1.79);
       box(.044,a+1.173,.162,.042,2.305,.037,0xffedcf,0,0,2.06)
     }
     box(0,h-.147,0,.207,.197,.224,metal);
     box(0,h+.037,0,.127,.22,.133,dark)
   }
   const k=tall?7.63:h-.29;
   tube([0,k-.106,0],[0,k+.265,1.04],.048,metal,.047,5);
   box(0,k+.281,1.278,.334,.147,.873,dark,5);
   box(0,k+.203,1.257,.261,.042,.669,0xffdf9d,0,0,1.87);
   pool(...[f.P(0,0,1.71)[0],f.P(0,0,1.71)[2]],j%3===0?0xffcb8c:0xffdeb6,10.75,.535,14.6);
   if(j%4===1||j%4===2){
     const u=f.sub(0,0,-.64,PI*.5);
     for(const h of [3.59,5.54])u.box(0,h,0,1.388,.039,.086,metal);
     for(const s of [1,-1])u.sub(0,4.567,.015*s,s<0?PI:0).print(0,0,0,.923,1.881,banners[j%3],.13)
   }
   if(flower){
     tube([0,3.199,.056],[0,3.47,.635],.032,dark,.027,0,0,4);
     tube([0,3.47,.635],[0,3.467,1.028],.029,dark,.029,0,0,4);
     for(const side of [-1,1]){
        tube([0,3.487,.831],[.287*side,2.95,.831],.009,metal,.009,5,0,4)
     }
     tube([0,2.64,.831],[0,2.865,.831],.165,0x3a2920,.377,0);
     for(let i=0;i<4;i++)f.sub(0,2.941,.832,i*PI/4).print(0,0,.056,1.189,.877,flowers,.06)
   }
 }
 for(let start=0;start<spans.length;start+=3)batch(b=>{
    for(let j=start;j<min(start+3,spans.length);j++){
      const z=spans[j],H=street(0,z)+6.24;
      for(const s of [-1,1]){
         const x=s*5.246,y=ground(x,z),f=streetFrame(b,x,y,z,s*PI*.5);
         post(f,x,z,y,9.371,j+(s>0?1:0),s,j%3!==1&&abs(z)<292);
         for(let k=0;k<2;k++){
           const u=s*(k===0?1.87:2.48);
           b.use().rod([u,H-.37,z],[u,H+.143,z],.014,metal,.014,4);
           b.box(u,H-.346,z,.064,.084,.267,dark);
           if(!spans[j+1])continue;
           const p=spans[j+1];
           const at=t=>[u,mix(H,street(0,p)+6.24,t)-.36-.084*sin(t*PI),mix(z,p,t)];
           for(let n=0;n<3;n++)b.rod(at(n/3),at((n+1)/3),.014,0x323331,.014,4);
         }
         b.rod([x,H+.245,z],[0,H-.057,z],.014,0x2b2d2d,.014,4);
         for(const r of [.36,.67,.91])b.rod([x*r,H+.211*r,z],[x*r+.189,H+.211*r,z],.038,metal,.036,4)
      }
    }
 });
 for(let s of [-1,1])batch(b=>{
   for(let j=0;j<5;j++){
      const x=s*(30.82+j*14.217),z=s*7.84;
      const y=ground(x,z),f=streetFrame(b,x,y,z,s===1?PI:0);
      post(f,x,z,y,6.92,j,s,j%2)
   }
 });
 // Local wiring for Robson and Georgia trolley routes.
 batch(b=>{
   for(const line of [-176.8,0]){
     for(const s of [-1,1])for(const u of [.0,.606]){
       const z=line+s*(1.85+u);
       for(let j=-7;j<6;j++){
         const p=x=>[x*31,street(x*31,z)+5.788,z];
         b.rod(p(j),p(j+1),.013,0x3e4543,.013,4)
       }
     }
   }
 })
}


function granvilleJunctions(spec){
 const {batch,ground,street,block,pool,atlas}=spec;
 const black=0x192124,rim=0x101314,steel=0x5c645f;
 const signals=[[-352,7.2,'Dunsmuir',0],[-176.8,10.05,'W Georgia',19],[0,5.6,'Robson',20],[165.3,6.5,'Smithe',0],[329.8,6.5,'Nelson',18]];
 const plate=street=>atlas.paint('street-'+street,512,112,(g,w,h)=>{
    g.fillStyle='#144b53';g.fillRect(0,0,w,h);
    g.lineWidth=4;g.strokeStyle='#e5e9d6';g.strokeRect(4,4,w-8,h-8);
    atlas.type(g,street,207,56,379,59,'#f7f6e8','bold sans-serif',1.5);
    atlas.type(g,'St',449,53,63,37,'#f2f4dd','bold sans-serif',1)
 });
 function lenses(f,u,h,depth,start){
   f.box(u,h,depth,.581,1.278,.088,black);
   f.box(u,h,depth+.063,.379,1.073,.14,rim);
   for(let j=0;j<3;j++){
     const y=h+.354-j*.354,q=.144;
     const c=[0xff3126,0xffab24,0x38f6aa][j];
     const P=(i,d)=>[u+cos(i*.125*PI)*q,y+sin(i*.125*PI)*q,depth+d];
     const at=(i,d)=>f.P(...P(i,d));
     for(let i=0;i<16;i++){
       f.b.use(8,start,j).tri(f.P(u,y,depth+.151),at(i,.149),at(i+1,.149),c);
       if(i<8)f.b.use().quad(at(i,.148),at(i+1,.148),at(i+1,.32),at(i,.32),black)
     }
   }
 }
 for(const [z,w,name,phase] of signals)batch(b=>{
    for(const s of [-1,1])for(const t of [-1,1]){
      const x=s*5.51,q=z+t*(w+1.45);
      const y=ground(x,q),f=streetFrame(b,x,y,q,t<0?0:PI);
      block(x,q,.273,.273);
      f.tube([0,0,0],[0,6.41,0],.111,black,.079,5);
      f.tube([0,0,0],[0,.224,0],.197,steel,.191,5);
      const a=t*s;
      // The signal arms extend over their respective travel lanes.
      // f points along Granville, g looks across it.
      f.box(0,1.132,0,.276,.353,.296,0x384242,5);
      f.box(a*.145,1.182,0,.057,.093,.092,0xffda37,5);
      f.box(a*.323,2.582,.066,.537,.549,.221,black);
      const xy=(i,j)=>[a*.323+i,j+2.58,.181];
      const pt=(i,j,u,v)=>b.use(8,phase,2).rod(f.P(...xy(i,j)),f.P(...xy(u,v)),.021,0xf4eac2,.019,4);
      pt(-.06,-.167,.014,-.05);pt(.014,-.05,.062,-.161);pt(.014,-.05,-.009,.073);
      pt(-.009,.067,-.086,-.043);pt(-.009,.062,.095,.002);pt(.011,.113,.009,.145);
      for(let j=-2;j<=2;j++){
         const y=.136-.016*abs(j);
         b.use(8,phase,0).rod(f.P(...xy(j*.032,-.065)),f.P(...xy(j*.032,y)),.019,0xff652a,.018,5)
      }
      b.use(8,phase,0).rod(f.P(...xy(-.103,.006)),f.P(...xy(-.064,-.072)),.022,0xff652a,.024,5);
      f.box(-a*1.104,3.959,.028,2.256,.49,.074,0xd0d1bd);
      for(const k of [-1,1]){
         const sign=f.sub(-a*1.104,3.959,k*.054,k===-1?PI:0);
         sign.print(0,0,0,2.23,.46,plate(name),.351)
      }
      const g=f.sub(0,0,0,a*PI*.5);
      g.box(-a*1.153,4.49,0,2.341,.473,.064,0xc9cabb);
      for(const k of [-1,1])g.sub(-a*1.153,4.49,k*.044,k<0?PI:0).print(0,0,0,2.32,.463,plate('Granville'),.36);
      if(a===1){
         f.tube([0,6.191,0],[3.992,6.243,0],.061,black,.045,5);
         f.tube([0,5.6,0],[2.627,6.235,0],.043,black,.03,5);
         lenses(f,3.375,5.604,.116,phase);
         lenses(f,.47,5.258,.113,phase)
      }else{
         g.tube([0,6.307,0],[-w*.603,6.25,0],.064,black,.044,5);
         g.tube([0,5.654,0],[-w*.424,6.271,0],.045,black,.029,5);
         lenses(g,-w*.546,5.64,.15,(phase+18)%36);
         lenses(g,-.39,5.293,.106,(phase+18)%36)
      }
      pool(x,q,0xffdaa3,6.26,.231)
    }
 });
}


function downtownStops(spec){
 const {batch,ground,pool,block,atlas}=spec;
 const black=0x182023,silver=0x898e87,wood=0xa3734e,blue=0x133f73;
 const busPoster=atlas.paint('transit-map',384,704,(g,W,H)=>{
    g.fillStyle='#e4e6da';g.fillRect(0,0,W,H);g.fillStyle='#123652';g.fillRect(0,0,W,81);
    atlas.type(g,'DOWNTOWN',.5*W,41,315,30,'#f1efde','bold sans-serif',5);
    g.fillStyle='#88bfd2';g.beginPath();g.moveTo(0,83);g.lineTo(107,83);g.lineTo(0,312);g.fill();
    g.fillStyle='#aac69e';g.fillRect(136,191,61,92);g.fillRect(315,350,80,82);
    g.save();g.beginPath();g.rect(0,82,W,421);g.clip();g.translate(W/2,H/2);g.rotate(.78);
    for(let i=-11;i<=11;i++){
      g.fillStyle='#fbfcf2';g.fillRect(i*43,-414,5,841);g.fillRect(-411,i*31,841,5)
    }
    for(let j=-3;j<=3;j++){
      g.strokeStyle=['#266e87','#ab8329','#7d4481','#1e78a2','#ed7f22','#219764','#5c6879'][j+3];
      g.lineWidth=5;g.beginPath();g.moveTo(43*j,-318);g.lineTo(43*j,31*j);g.lineTo(43*j+86,31*j);g.lineTo(43*j+86,301);g.stroke()
    }
    g.restore();g.fillStyle='#fff';g.fillRect(13,504,W-26,182);
    for(let i=0;i<5;i++){
      g.fillStyle='#245d86';g.fillRect(24,520+i*33,41,23);
      atlas.type(g,['4','7','10','14','16'][i],44,532+i*33,32,15,'#ffffff','bold sans-serif',0);
      atlas.type(g,['Powell','Nanaimo','Downtown','Hastings','Arbutus'][i],138,531+i*33,126,14,'#183753','bold sans-serif',0);
      g.fillStyle='#9aabaf';g.fillRect(206,529+i*33,143,3)
    }
 });
 const poster=atlas.paint('coast-poster',448,768,(g,W,H)=>{
    const sky=g.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#1c4c68');sky.addColorStop(.49,'#f8c46f');sky.addColorStop(.495,'#608f9d');sky.addColorStop(1,'#113342');
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    g.beginPath();g.arc(304,291,71,0,TAU);g.fillStyle='#f8db93';g.fill();
    for(let i=0;i<3;i++){
      g.beginPath();g.moveTo(-1,378+i*22);
      for(let k=0;k<=W;k+=2)g.lineTo(k,311+i*42+38*sin(k/69+i*3)+14*sin(.054*k+i)+4*sin(.41*k));
      g.lineTo(W,409+i*24);g.lineTo(0,397+i*24);g.fillStyle=['#827273','#3a5963','#1a414c'][i];g.fill()
    }
    for(let i=1;i<=69;i++){
      g.fillStyle='rgba(249,205,118,.52)';g.fillRect(299+sin(i*53)*49-i*.44,434+i*2.38,3+i*.31,2)
    }
    atlas.type(g,'PACIFIC',224,98,348,57,'#f5ebcd','bold serif',6);
    atlas.type(g,'NORTHWEST',224,160,352,37,'#f5ebcd','bold sans-serif',6);
    atlas.type(g,'Vancouver Trails',224,685,361,37,'#fff5d9','italic serif',1)
 });
 function bench(f,w=2.082){
   for(let s of [-1,1]){
      const x=w*.389*s;
      f.box(x,.214,.034,.071,.475,.446,black,5);
      f.box(x,.044,.028,.228,.092,.555,black);
      f.box(x,.64,-.186,.074,.682,.058,black,5);
      f.box(x,.663,.024,.056,.061,.464,black,5);
      f.box(x,.539,.234,.054,.267,.052,black)
   }
   for(let j=0;j<6;j++)f.box(0,.462,-.134+.079*j,w,.049,.071,shade(wood,.83+j*.053),3);
   for(let j=0;j<5;j++)f.box(0,.582+j*.09,-.189,w,.079,.044,shade(wood,.85+j*.046),3)
 }
 for(const [side,z,id,title] of [[-1,-209.7,60980,'W Georgia St'],[1,-154.5,61293,'W Georgia St'],[-1,-47.2,61292,'Robson St'],[1,93.8,58144,'Smithe St']]){
    const x=side*5.377,y=ground(x,z);
    block(x,z,.16,.161);
    batch(b=>{
       const f=streetFrame(b,x,y,z,side*PI*.5);
       f.tube([0,-.05,0],[0,3.882,0],.047,black,.048,5);
       const marker=f.sub(0,3.275,0,PI*.5);
       marker.box(0,0,0,.774,1.306,.088,blue);
       const rect=atlas.paint('stop'+id,256,448,(g,W,H)=>{
          g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
          g.fillStyle='#153868';g.fillRect(0,0,W,132);
          atlas.type(g,'T',55,65,75,79,'#fffdf4','bold sans-serif',0);
          atlas.type(g,'BUS STOP',173,65,135,24,'#fffdf4','bold sans-serif',1);
          g.fillStyle='#ecc64a';g.fillRect(0,133,W,66);
          atlas.type(g,String(id),W*.5,166,201,39,'#102734','bold sans-serif',4);
          atlas.type(g,title,W*.5,258,212,33,'#243340','bold sans-serif',0);
          atlas.type(g,'4   7   10',W*.5,327,201,43,'#132e45','bold sans-serif',3);
          atlas.type(g,'14    16',W*.5,391,197,42,'#132e45','bold sans-serif',3)
       });
       for(let k of [-1,1])marker.sub(0,0,k*.05,k<0?PI:0).print(0,0,0,.753,1.278,rect,.437);
       const shelter=f.sub(4.835,0,-.244);
       const a=shelter.P(0,0,-.038);
       block(a[0],a[2],1.357,5.867);
       for(let j of [-1,0,1]){
         const u=2.787*j;
         shelter.box(u,1.423,-.708,.083,2.933,.115,black,5);
         shelter.box(u,2.817,.09,.094,.097,1.932,black,5);
         shelter.box(u,2.668,.059,.154,.074,1.533,0xf3e5c9,0,0,1.018)
       }
       shelter.box(0,2.874,.041,5.898,.073,1.917,0x506364,5);
       for(const s of [-1,1]){
         shelter.box(0,2.823,.059+s*.92,5.94,.19,.136,black,5);
         shelter.box(1.354*s,.107,-.7,2.78,.142,.19,silver,5);
         shelter.box(1.354*s,1.032,-.7,2.78,.062,.092,black,5);
         shelter.pane(1.357*s,1.442,-.697,2.758,2.513,0x334754,2,1,4)
       }
       const sign=shelter.sub(2.753,1.413,.002,-PI*.5);
       sign.box(0,0,0,1.317,2.386,.192,black,5);
       for(let j of [-1,1]){
         sign.sub(0,0,j*.116,j<0?PI:0).print(0,0,0,1.177,2.194,j>0?poster:busPoster,.583)
       }
       bench(shelter.sub(-.09,0,-.136),2.992);
       pool(a[0],a[2],0xadd3ff,5.621,.47,6.83)
    })
 }
 batch(b=>{
   for(const [x,z] of [[-5.716,-141.98],[5.79,-112.953],[5.912,-10.603],[-5.871,42.165],[5.91,104.13],[-5.991,117.37],[5.929,197.2],[-5.857,255.73],[-12.467,-154.77]]){
     const f=streetFrame(b,x,ground(x,z),z,x>0?-PI*.5:PI*.5);
     f.tube([0,-.04,0],[0,1.034,0],.341,0x263331,.324,5);
     for(let k=0;k<18;k++){
       const r=TAU*k/18;
       f.sub(.332*sin(r),0,.332*cos(r),-r).box(0,.45,.004,.049,.806,.066,0x505754,5)
     }
     f.tube([0,.912,0],[0,1.013,0],.366,0x797c70,.357,5);
     f.tube([0,1.02,0],[0,1.031,0],.246,0x101414);
     block(x,z,.77,.77)
   }
   for(const [x,z] of [[-5.967,-93.8],[5.97,-71.3],[-6.1,104.81],[5.84,47.492],[-5.918,237.36],[5.713,264.01]]){
      bench(streetFrame(b,x,ground(x,z),z,x>0?-PI*.5:PI*.5));
      block(x,z,.556,2.101)
   }
 })
}


// Smaller street-level landmarks. Geometry and clearance are in metres.
// Leave the continuous walk on the west side of Granville unobstructed.
function downtownSidewalks({ground,batch,block,atlas,pool}){
 const iron=0x1c2828,steel=0x99a3a0,white=0xeee9d9,brass=0xbb8852;
 const charcoal=0x212021,wood=0x886035,green=0x164e3d;
 function bike(f,paint){
    const {tube,box}=f;
    const chain=[-.094,.324,0],seat=[-.197,.868,0],head=[.364,.806,0],rear=[-.536,.347,0],fork=[.539,.347,0];
    for(const x of [-.536,.539]){
      const hub=[x,.347,0],ring=(k,r,d=0)=>[x+cos(k*TAU/24)*r,.347+sin(k*TAU/24)*r,d];
      for(let k=0;k<24;k++){
        tube(ring(k,.322),ring(k+1,.322),.025,charcoal,.025,0,0,5);
        tube(ring(k,.298),ring(k+1,.298),.011,steel,.011,5,0,4);
        if(k%2===0)tube([x,.347,k%4?.031:-.031],ring(k,.296),.0034,steel,.0034,5,0,3)
      }
      tube([x,.347,-.067],[x,.347,.067],.031,steel,.031,5,0,6);
      tube(hub,[x===-.536?-.191:.367,.78,0],.017,paint)
    }
    tube(chain,seat,.026,paint);tube([-.182,.774,0],head,.023,paint);
    tube(chain,[.42,.676,0],.038,paint);
    tube(rear,chain,.016,paint);
    tube([.378,.736,0],[.317,1.037,0],.027,iron);
    tube([.307,1.035,-.287],[.307,1.035,.287],.018,steel,.018,5);
    box(-.225,.901,0,.261,.058,.14,charcoal);
    box(-.288,.909,0,.161,.057,.179,charcoal);
    box(-.311,.843,0,.032,.043,.081,0xe64227,0,0,.194);
    for(let s of [-1,1]){
       const p=[-.094+.148*s,.324+.051*s,.102*s];
       tube([-.094,.324,.107*s],p,.012,steel,.012,5);
       box(...p,.067,.028,.103,iron);
       tube([.301,1.032,s*.157],[.272,1.039,s*.281],.024,iron)
    }
    for(const [a,r] of [[rear,.037],[chain,.095]])tube([a[0],a[1],.061],[a[0],a[1],.081],r,steel,r,5,0,12);
    for(let s of [-1,1])tube([-.536,.347+.037*s,.081],[-.094,.324+.094*s,.081],.008,iron)
 }
 for(const [x,z,turn,n] of [[-15.1,-156.667,.948,4],[-10.341,-90.867,1.523,2],[-10.271,62.927,1.789,2]]){
    batch(b=>{
      for(let i=0;i<n;i++){
         const u=x+(n===4?.19:0)*i,q=z+i*1.104;
         const f=streetFrame(b,u,ground(u,q),q,turn);
         const p=t=>[.398*cos(t*PI/8),.396+.36*sin(t*PI/8),0];
         for(let s of [-1,1]){
            f.tube([s*.398,0,0],[s*.398,.396,0],.029,steel,.029,5);
            f.box(s*.398,.036,0,.153,.045,.143,iron)
         }
         for(let j=0;j<8;j++)f.tube(p(j),p(j+1),.029,steel,.029,5);
         if(i!==1)bike(f.sub(.03,0,.116,.012*i),i===0?0xbe3925:i===2?0x276c86:0xffbb3e);
         block(u,q,n===4?1.47:.748,1.679)
      }
    })
 }
 // Transit information kiosk directly beside the glass enclosure.
 const map=atlas.paint('line-diagram',288,448,(p,w,h)=>{
    p.fillStyle='#f3f0e8';p.fillRect(0,0,w,h);
    p.fillStyle='#142e51';p.fillRect(0,0,w,74);
    atlas.type(p,'Canada Line',w/2,38,238,31,'#fff','bold sans-serif',2);
    p.lineWidth=10;p.strokeStyle='#199acc';p.beginPath();p.moveTo(40,99);p.lineTo(40,411);p.stroke();
    for(const [i,t] of ['Waterfront','Vancouver City Centre','Yaletown–Roundhouse','Olympic Village','Broadway–City Hall','King Edward'].entries()){
       const y=108+i*58;
       p.fillStyle=i===1?'#e7ae47':'#f5f6eb';p.beginPath();p.arc(40,y,10,0,TAU);p.fill();p.lineWidth=3;p.stroke();
       atlas.type(p,t,171,y,207,14,'#152732',i===1?'bold sans-serif':'sans-serif',0)
    }
 });
 batch(b=>{
    const x=-16.779,z=-157.704;
    const f=streetFrame(b,x,ground(x,z),z,2.409);
    f.box(0,1.109,0,.876,2.189,.212,iron,5);
    for(const s of [-1,1])f.sub(0,0,0,s>0?0:PI).print(0,1.381,.118,.792,1.251,map,.58);
    f.box(0,2.109,0,.928,.115,.233,0x2668a0);
    f.box(0,.193,0,.938,.347,.313,0x6d7470,5);
    block(x,z,.89,.782)
 });
 // Robson frontage of the pub. Original chalkboard lettering and a low
 // wind break face the crossing, with room to walk round the corner.
 const food=atlas.paint('pub-menu',288,416,(p,w,h)=>{
   p.fillStyle='#17332d';p.fillRect(0,0,w,h);
   p.strokeStyle='#d4c987';p.lineWidth=2.4;p.strokeRect(11,11,w-22,h-22);
   for(const [ink,t,y,l] of [['#f3db91','Lennox',64,44],['#e6e5d4','P U B',115,21],['#e5dfa4','LUNCH',202,29],['#fff0e1','Fish & Chips',267,21],['#fff0e1','Local ales',307,23],['#d9b65d','ON TAP',365,16]])
     atlas.type(p,t,w*.5,y,w*.807,l,ink,'bold serif',4);
   p.fillStyle='#d2aa62';p.fillRect(53,155,w-106,3)
 });
 const z=7.562,centre=17.238,base=ground(centre,z);
 batch(b=>{
    const f=streetFrame(b,centre,base,z,PI);
    f.box(0,-.041,0,9.11,.23,2.206,wood,3);
    for(const d of [-4.46,4.46]){
      f.box(d,.524,0,.062,.981,2.18,green);
      f.box(d,1.016,0,.093,.097,2.21,brass,5)
    }
    f.box(0,.498,1.08,8.917,.824,.078,green);
    f.box(0,.99,1.08,9.076,.103,.116,brass,5);
    for(let j=-4;j<=4;j++){
       f.box(j*1.105,.554,1.115,.054,1.026,.078,iron,5);
       f.box(j*1.105,1.089,1.115,.092,.064,.094,brass,5)
    }
    for(const u of [-3.251,0,3.251]){
       const q=f.sub(u,0,0);
       q.tube([0,.07,0],[0,.799,0],.074,iron,.046,5);
       q.tube([0,.783,0],[0,.851,0],.477,wood,.477,3,0,15);
       for(const s of [-1,1]){
          q.box(s*.788,.526,0,.426,.061,.431,wood,3);
          q.box(s*.973,.795,0,.052,.49,.382,wood,3);
          for(const k of [-1,1])for(const a of [-1,1])
             q.tube([s*.788+k*.217,.065,a*.192],[s*.788+k*.168,.518,a*.142],.021,iron,.018,5,0,4);
          q.tube([s*.224,.847,s*.092],[s*.224,1.013,s*.092],.039,0xc57329,.05,5);
          q.tube([s*.224,1.01,s*.092],[s*.224,1.036,s*.092],.051,white,.05)
       }
       q.tube([0,.844,0],[0,3.328,0],.037,brass,.031,5);
       for(let j=0;j<8;j++){
          const at=(i,h)=>q.P(1.668*cos(i*PI/4),h,1.184*sin(i*PI/4));
          const tint=j%2?0x82302b:0xa2392e;
          b.use().tri(q.P(0,3.311,0),at(j,2.701),at(j+1,2.701),tint);
          b.use().quad(at(j,2.701),at(j+1,2.701),at(j+1,2.533),at(j,2.533),shade(tint,.912));
          b.use(5).rod(at(j,2.681),q.P(0,3.279,0),.015,iron,.014,4);
          b.rod(at(j,2.542),at(j+1,2.542),.016,0xfac990,.014,4)
       }
       q.tube([0,3.255,0],[0,3.371,0],.103,brass,.046,5)
    }
    const A=streetFrame(b,11.001,ground(11.001,7.276),7.276,2.324);
    for(const s of [-1,1]){
      A.tube([s*.348,0,-.211],[s*.348,1.228,0],.038,wood,.037,3,0,4);
      A.tube([s*.348,0,.225],[s*.348,1.228,0],.038,wood,.037,3,0,4)
    }
    A.box(0,.706,.109,.759,1.009,.094,wood,3);
    A.print(0,.706,.166,.666,.946,food,.332);
    block(11.001,7.276,.749,.71);
    block(centre,z,9.18,2.25);
    pool(centre,z,0xffb867,6.113,.78,3.59)
 })
}
