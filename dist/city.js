// Survey-derived roof envelopes for the West End and False Creek.
// Local ground and walking coordinates stay in the original survey. Distant
// districts have a separate scale at the Cypress and English Bay viewpoints.
async function harbourCity({id,decor,U,animations,origin,context}){
 const roofs=await unpack(cityRoofSurvey),far=id==='cypress',west=id==='bay';
 const random=habitatRandom(207199),r=(a=0,b=1)=>random(a,b),pick=a=>a[Math.floor(r()*a.length)];
 const blocks=new Batch(),walls=new Batch(),bands=new Batch(),points=new Batch();
 const info=[];
 const material=(vs,fs,options={})=>new T.ShaderMaterial({
    uniforms:U,side:T.DoubleSide,vertexShader:vs,fragmentShader:GLSL+fs,...options
 });
 function mount(batch,mat){
   const m=batch.bake(decor,mat);
   if(m)m.userData.noBake=true;
   return m
 }
 function lamp(x,y,z,radius,color,k=1,target=points){
   const c=shade(color,k),i=target.point([x,y,z],c,-radius,-radius);
   target.point([x,y,z],c,radius,-radius);
   target.point([x,y,z],c,radius,radius);
   target.point([x,y,z],c,-radius,radius);
   target.ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 // White guide lamps and warmer residential lights share a soft HDR core.
 function emit(batch){
   if(!batch.ix.length)return;
   const m=mount(batch,material(`
    attribute vec3 tint;varying vec3 rgbLamp; varying vec2 plane; varying float depth;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);depth=length(p.xyz);
     plane=sign(uv);
     p.xy+=plane*max(abs(uv.x),.0021*abs(p.z)/projectionMatrix[1][1]);
     gl_Position=projectionMatrix*p;rgbLamp=tint;
    }`,`
    varying vec3 rgbLamp; varying vec2 plane; varying float depth;
    void main(){
     float r=dot(plane,plane);
     float amp=max(smoothstep(.036,.67,night),.42*smoothstep(.65,.995,lightMix));
     float a=exp(-4.65*r)*.09+exp(-24.*r)*.39+exp(-105.*r)*1.6;
     gl_FragColor=vec4(rgbLamp*(a*amp*exp(-.00085*haze*depth)),1.);
    }`,{depthWrite:false,transparent:true,forceSinglePass:true,blending:T.AdditiveBlending}));
   m.renderOrder=34;
   return m
 }
 const concrete=[0x849896,0xc9bfb0,0x86a7a3,0x627d84,0xa48471,0xb4afa3,0x7d989b];
 // Clipped corners, setbacks, wing walls, poured slabs and balcony glass
 // have real silhouettes even seen obliquely from the moving ferry.
 function tower(x,z,y,w,d,h,a,kind,seed){
   const cs=cos(a),sn=sin(a),P=(u,q,v)=>[x+u*cs-v*sn,q,z+u*sn+v*cs];
   const box=(u,q,v,l,t,e,c)=>blocks.box(...P(u,q,v),l,t,e,c,a);
   const head=y+h,cream=shade(concrete[kind],.9+seed*.21);
   const isOffice=kind===0||kind===3,depth=Math.hypot(x,z);
   const close=!far&&depth<(west?595:855),lod=close||far&&h>48;
   const step=isOffice?3.78:3.07,split=kind===5?2.26:isOffice?1.92:2.66;
   const sections=kind===4||kind===2||kind===6?2:1;
   const floors=Math.max(3,Math.round(h/step)),unit=h/floors;
   const setback=sections===2?Math.max(2,Math.round(floors*(.09+seed*.16))):0;

   const tier=(W,D,lo,rows,delta,style,sky)=>{
     const l=W*.5,b=D*.5;
     const e=style===6?min(l,b)*.54:style===2?min(l,b)*.275:0;
     const p=e?[[-l+e,-b],[l-e,-b],[l,-b+e],[l,b-e],[l-e,b],[-l+e,b],[-l,b-e],[-l,-b+e]]:[[-l,-b],[l,-b],[l,b],[-l,b]];
     const high=lo+rows*unit;
     for(let k=0;k<p.length;k++){
       const [x0,z0]=p[k],[x1,z1]=p[(k+1)%p.length],len=Math.hypot(x1-x0,z1-z0);
       const normal=[(z1-z0)*cs/len+(x1-x0)*sn/len,0,(z1-z0)*sn/len-(x1-x0)*cs/len];
       const cols=Math.max(2,Math.round(len/split));
       const L=P(delta+x0,lo,z0),R=P(delta+x1,lo,z1),A=P(delta+x0,high,z0),B=P(delta+x1,high,z1);
       const base=walls.point(L,cream,0,0,normal);
       walls.point(R,cream,cols,0,normal);walls.point(B,cream,cols,rows,normal);walls.point(A,cream,0,rows,normal);
       walls.ix.push(base,base+1,base+2,base,base+2,base+3);
       for(let i=0;i<4;i++)info.push(seed+k*.37,style,cols,rows);
       blocks.tri(P(delta,high,0),A,B,shade(cream,.73));
       if(!lod)continue;
       if(style===0||style===4||style===1){
        box(x0+delta,(high+lo)/2,z0,style===0?.54:1.17,high-lo,1.18,style===4?0x934f38:cream)
       }
       const dx=(x1-x0)/len,dz=(z1-z0)/len;
       const line=(u,v,q)=>P(delta+x0+u*dx+v*dz,q,z0+u*dz-v*dx);
       if(close&&len>6){
         const faceDir=normal[0]*x+normal[2]*z;
         if(faceDir>depth*.37)continue;
         if(style===0||style===3||style===4){
           const parts=style===0?4:style===3?3:2;
           for(let j=1;j<parts;j++){
             const u=j*len/parts,bnd=style===4?.74:.24;
             bands.quad(line(u-bnd,.23,lo),line(u+bnd,.23,lo),line(u+bnd,.23,high),line(u-bnd,.23,high),shade(cream,style===3?.63:1.11));
           }
         }
       }
       if(!close||!sky||isOffice||len<9.1||normal[0]*x+normal[2]*z>depth*.52)continue;
       // Float a thin glass balustrade in front of a dark recessed opening.
       const cant=style===1?1.82:1.39,nb=len>=22&&style!==6?2:1;
       for(let j=0;j<nb;j++){
         const wid=Math.min(len*.46,5.7+seed*3.42);
         const u0=nb===1?(len-wid)*(.27+seed*.46):j===0?.32:len-.32-wid,u1=u0+wid;
         for(let row=1;row<=rows;row++){
           const alt=lo+row*unit;
           const a=line(u0,cant,alt),b=line(u1,cant,alt);
           const light=r(.84,1.075);
           bands.quad(line(u0,0,alt),line(u1,0,alt),b,a,0x54524f,0x93958e);
           bands.quad(a,b,line(u1,cant,alt+.24),line(u0,cant,alt+.24),0xa8aa9e,0xe4ddcc);
           if(row===rows)continue;
           bands.quad(line(u0,cant,alt+.24),line(u1,cant,alt+.24),line(u1,cant,alt+1.19),line(u0,cant,alt+1.19),shade(0x405355,light),shade(style===1?0x789596:0x88acb3,light));
           bands.quad(line(u0,cant,alt+1.19),line(u1,cant,alt+1.19),line(u1,cant,alt+1.29),line(u0,cant,alt+1.29),0x354749);
           for(const u of [u0,u1])bands.quad(line(u,0,alt+.16),line(u,cant,alt+.16),line(u,cant,alt+1.23),line(u,0,alt+1.23),0x334451,0x6d8a91);
         }
       }
     }
   };
   const capW=sections===1?w:w*.72,capD=sections===1?d:d*.78;
   const shift=sections===1?0:w*(seed>.5?.103:-.103);
   tier(w,d,y,floors-setback,0,kind,true);
   if(setback)tier(capW,capD,head-setback*unit,setback,shift,kind===4?3:kind,true);
   if(y>1.1)box(0,(y-3)*.5,0,w*.991,y+3,d*.99,shade(cream,.48));
   if(lod){
     if(kind!==2&&kind!==6)box(shift,head+.22,0,capW+.68,.56,capD+.68,shade(cream,1.1));
     const motor=1.5+seed*3.7;
     box(shift,head+motor*.48,0,capW*(.31+seed*.32),motor,capD*.47,shade(cream,.73));
     if(h>35){
       box(shift+capW*.236,head+.96,-capD*.2,capW*.192,1.82,capD*.22,0x687479);
       if(seed>.62)box(shift,head+motor+.33,0,capW*.51,.78,capD*.5,0xc2c8bb);
     }
     if(h>78&&seed>.64){
       box(shift,head+motor+3,0,.34,7,.34,0x43505b);
       lamp(...P(shift,head+motor+6.7,0),far?6.8:1.28,0xff3619,1.32)
     }
     if(close&&h>28&&kind!==6&&kind!==2){
       const podium=min(h*.27,seed*6.4+7.8);
       box(0,y+podium/2,0,w*1.042,podium,d*1.07,shade(cream,.61));
       for(let j=1;j<=3;j++)box(0,y+j*podium/3,0,w*1.055,.42,d*1.08,0xbeb9a8)
     }
   }
 }
 for(let i=0;i<roofs.length;i+=7){
   const [east,south,base,W,D,H,angle]=roofs.subarray(i,i+7);
   const seed=hash(east,south);
   const kind=H>103&&seed>.48?0:H<24?5:[0,1,1,2,2,3,4,6][Math.floor(hash(east+49,south)*8)];
   if(origin){
     const x=east+490000-origin[0],z=south+origin[1]-5458000;
     // Keep UTM metres for flight. The custom hotel and terminal have their own silhouettes.
     if(east>1650&&east<1960&&south< -1410||east>1260&&east<1670&&south< -1560)continue;
     if((H<25&&x*x+z*z>2200000)||(H<44&&x*x+z*z>12000000))continue;
     if(context.clearRoad?.(x,z,W,D))continue;
     const bed=context.base(x,z);
     if(bed<.28)continue;
     const start=min(base,bed),rise=H+max(0,base-start);
     tower(x,z,start,W,D,rise,angle*.001,kind,seed);
     if(context.port){
       const r=.51*Math.hypot(W,D)+3.3;
       for(let u=Math.floor((x-r)/64);u<=Math.floor((x+r)/64);u++){
         for(let v=Math.floor((z-r)/64);v<=Math.floor((z+r)/64);v++){
           const key=u+','+v;
           if(!context.roofs.has(key))context.roofs.set(key,[]);
           context.roofs.get(key).push([x,z,r,start+rise+5])
         }
       }
     }
   }else if(far){
     if(H<23||south>65||east< -475||east>2210)continue;
     const x=(east-870)*.81+(south+1030)*.21-335;
     const z=2925+south*.305-east*.027;
     tower(x,z,max(5,base*.57),W*.72,D*.71,H*.89,angle*.001-.21,kind,seed);
   }else if(west){
     const x=east+453,z=south+1072;
     if(x>147&&x<1280&&z> -570&&z<632&&H>20)tower(x,z,max(3,base*.9),W,D,H,angle*.001,kind,seed);
   }else{
     const x=east-162,z=south-229;
     if(abs(x)>1540||z< -1525||z> -245||H<19)continue;
     tower(x,z,max(2.5,base*.79),W*.96,D*.96,H*.988,angle*.001,kind,seed);
   }
 }
 if(!origin&&!far){
   // The foreshore is low and wooded. The sea wall sits in front of the
   // nearest tower podiums. Leave a clear berth for the foot ferry.
   if(west){
     for(let j=0;j<40;j++){
       const x=-96+r(-8,9)+j*16.9;
       tower(x,513+r(-20,78),r(2,6),r(14,25),r(11,26),r(17,59),r(-.23,.34),pick([1,2,3,4,6]),r());
     }
   }else{
     for(let i=-16;i<=18;i++){
       const x=i*34,z=-244-abs(x)*.18+5*sin(i*2.4);
       tower(x,z,2.3,32,27,r(10,22),-.02,pick([3,4,5]),r());
     }
   }
 }
 if(far)cypressInlet({U,decor,r,blocks,bands,lamp,emit,mount,material,animations});
 if(west)festivalCoast({U,decor,r,blocks,bands,lamp,emit,mount,material});
 const matWall=material(worldVert.replace('void main(){','attribute vec4 district;varying vec4 tag;void main(){tag=district;'),cityCladding,
   {defines:far?{DOWNTOWN:1}:{}});
 const apartment=mount(walls,matWall);
 if(apartment)apartment.geometry.setAttribute('district',new T.Float32BufferAttribute(info,4));
 const solid=material(worldVert,citySolid);
 mount(blocks,solid);mount(bands,solid);
 emit(points);
}
const citySolid=`
 varying vec3 wp,hue;
 void main(){
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   float d=length(cameraPosition-wp);
   vec3 c=hue*(.77+.22*n.y+.35*max(0.,dot(n,normalize(vec3(-.42,.77,.32)))));
   vec3 day=grade(c,d,wp.y);
   float dark=smoothstep(.05,.68,night);
   gl_FragColor=vec4(mix(day,c*vec3(.074,.109,.155)+vec3(.006,.012,.024)+.06*haze,dark),1.);
 }`;
const cityCladding=`
 varying vec3 wp,hue,vNormal;varying vec2 coord; varying vec4 tag;
 uniform sampler2D cloudDeck;
 float roomHash(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
   p3+=dot(p3,p3.yzx+19.19);
   return fract((p3.x+p3.y)*p3.z);
 }
 void main(){
  vec3 n=normalize(vNormal),eye=normalize(cameraPosition-wp);
  float dist=length(cameraPosition-wp),seed=tag.x,kind=tag.y;
  bool office=kind<.5||abs(kind-3.)<.25;
  vec2 cell=floor(coord),uv=fract(coord);
  vec2 du=fwidth(coord);
  vec2 pixel=clamp(.48*du,.008,.34);
  float lod=1.-smoothstep(.54,1.42,max(du.x,du.y));
  float mass=roomHash(vec2(seed,10.5));
  float floorID=roomHash(vec2(cell.y+23.,seed*71.));
  float suite=roomHash(vec2(floor(cell.x*.5)+seed*27.,cell.y));
  float curtain=roomHash(cell+seed*57.);
  vec2 frame=office?vec2(.458,.402):vec2(.383+.06*mass,.301+mass*.082);
  vec2 leaf=1.-smoothstep(frame-pixel,frame+pixel,abs(uv-.5));
  float pane=leaf.x*leaf.y;
  float stripe=abs(fract(coord.x*.333)-.5);
  float pier=kind==4.?smoothstep(.356,.46,stripe):0.;
  float mullion=1.-smoothstep(.004,.035+pixel.x,abs(uv.x-.5));
  float sill=1.-smoothstep(.02,.14+pixel.y,abs(uv.y-.19));
  float occlusion=1.-.36*smoothstep(.57,.98,uv.y);
  float light=max(0.,dot(n,normalize(vec3(.87,.25,.32))));
  float fres=pow(1.-clamp(dot(n,eye),0.,1.),3.);
  vec3 R=reflect(-eye,n);
  float viewU=atan(R.x,-R.z)*.159155;
  vec3 sky=texture2D(cloudDeck,vec2(viewU+.34,clamp(.165+R.y*.57+.023*(curtain-.5),.009,.9))).rgb;
  float skyline=N(vec2(floor(viewU*222.),44.))*.176;
  float reflection=smoothstep(-.05,.097,R.y+.074-skyline+.014*floorID);
  vec3 mirror=mix(vec3(.075,.144,.167)+.2*hue,sky*vec3(.75,.964,1.05),reflection);
  vec3 glass=mix(vec3(.048,.121,.176),mirror,.29+mass*.163+fres*.22+light*.077);
  glass*=.754+.255*curtain+.163*floorID;
  float blinds=step(uv.y,.072+suite*.86)*step(.62,curtain);
  glass=mix(glass,mix(vec3(.43,.456,.44),vec3(.71,.67,.604),suite),.53*blinds);
  vec3 stone=hue*(.65+.46*light+.082*mass)*(.87+.14*uv.y);
  if(abs(kind-4.)<.05)stone=mix(stone,vec3(.481,.257,.168),pier*.75);
  vec3 panel=glass*occlusion;
  panel=mix(panel,stone*.69,mullion*.68);
  vec3 wall=mix(stone, panel,pane);
  if(kind>3.5&&kind<4.5)wall*=vec3(1.11,.91,.825);
  if(kind>1.5&&kind<2.5)wall*=vec3(.902,1.053,.972);
  if(kind>5.5)wall*=vec3(.82,.98,1.02);
  wall+=stone*(sill*.13+smoothstep(.93,1.,uv.y)*.083);
  wall=mix(mix(stone,glass,.65),wall,lod);
  wall*=.81+.19*smoothstep(4.,41.,wp.y);
  vec3 day=grade(wall,dist,wp.y);
  float occupancy=mix(suite,curtain,.37)+.13*floorID+.16*mass;
  if(office)occupancy=mix(occupancy,floorID+.31*curtain,.44);
  float lit=smoothstep(.697,.768,occupancy);
  float corner=min(coord.x,tag.z-coord.x);
  float stair=(1.-smoothstep(.18,1.1,abs(corner-1.4)))*step(.7,mass);
  vec3 warm=mix(vec3(1.,.48,.147),vec3(1.,.861,.596),curtain);
  vec3 lamp=office?mix(vec3(.543,.839,1.),vec3(1.,.923,.714),suite):mix(warm,vec3(.59,.883,1.),step(.875,suite));
  float power=lit*(.24+1.18*pow(curtain,2.4))+.21*stair;
  float windowShape=mix(.49,pane*(.72+.28*uv.y)*(1.-mullion*.46),lod);
  vec3 nightCity=mix(vec3(.013,.019,.042),glass*vec3(.14,.227,.33),.62);
  nightCity+=vec3(.034,.036,.032)*light*(1.-pane);
  vec3 lights=lamp*windowShape*power;
  #ifdef DOWNTOWN
    // Glass and concrete remain visible between the lit offices. Steeper
    // haze near the ground gives the river of lights a lower boundary.
    lights*=1.33;
    float hazeBand=exp(-max(0.,wp.y-5.)*.013);
    nightCity+=vec3(.031,.067,.111)*(.46+.79*reflection)*(.46+.61*mass);
    nightCity+=vec3(.073,.043,.033)*hazeBand;
    nightCity+=vec3(.033,.028,.031)*smoothstep(52.,163.,wp.y);
    lights*=mix(vec3(1.,.889,.731),vec3(.83,.984,1.),suite);
    lights+=vec3(.97,.727,.367)*.125*pow(1.-smoothstep(2.,62.,wp.y),3.);
  #endif
  float dusk=max(.69*smoothstep(.64,.99,lightMix),smoothstep(.015,.61,night));
  vec3 c=mix(day,nightCity,smoothstep(.01,.684,night));
  c+=lights*dusk*exp(-haze*.00143*dist);
  c=mix(c,vec3(.104,.127,.16),haze*night*.48);
  gl_FragColor=vec4(c,1.);
 }`;


// First Narrows from the Cypress Road lookout. The two suspension towers,
// south peninsula and north abutment are visible at quite different depths.
// Reference: Commons, LionsGateBridgeFromCypressViewpointWinterNight2012.JPG.
function cypressInlet({U,decor,r,blocks,bands,lamp,emit,mount,material,animations}){
 const land=new Batch(),hazeHills=new Batch(),street=new Batch();
 const amber=0xffb358,pale=0xffdea1,ice=0xe0f1ff;
 const streetColor=()=>r()<.61?amber:r()<.68?pale:ice;
 // Point Grey and the rolling lights of the Lower Mainland recede into haze.
 for(let layer=0;layer<4;layer++){
   const radius=7150+layer*1640;
   function pt(i,v){
     const a=i*.0033,k=layer*1237;
     const spurs=pow(noise(i*.018,k+13),2)*noise(i*.006,7+k);
     const high=29+layer*61+147*noise(i*.006,10+k)+111*noise(i*.019,k+2)
        +31*noise(i*.088,k)+13*noise(i*.49,k)+(126+39*layer)*spurs;
     return [(radius-650+v*650)*sin(a),mix(-15,high,v),(radius-650+v*650)*cos(a)];
   }
   for(let j=-540;j<540;j++){
     const c=shade([0x324637,0x385053,0x466274,0x6e879d][layer],.67+.44*noise(j*.047,24));
     hazeHills.quad(pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1),shade(c,.64),c);
   }
 }
 mount(hazeHills,material(worldVert,`
  varying vec3 wp,hue;
  uniform float deepNight;
  void main(){
    float d=length(cameraPosition-wp);
    float top=smoothstep(.0,1.,wp.y/470.);
    float bankTexture=fnoise(wp.xy*vec2(.004,.018)+wp.z*.003);
    vec3 base=hue*(.78+.39*bankTexture);
    vec3 day=mix(grade(base,d,wp.y),base, .39*(1.-haze));
    float cityGlow=exp(-max(0.,wp.y)*.0083);
    float far=smoothstep(5670.,12410.,d);
    float folds=fnoise(vec2(wp.x*.009+wp.y*.007,wp.y*.0022+wp.z*.005));
    float mist=clamp(.81*far+.14*folds+.12*bankTexture+.18*haze,0.,1.);
    vec3 c=mix(vec3(.034,.062,.119),vec3(.218,.255,.405),mist);
    c*=.78+.28*bankTexture+.16*folds;
    c+=vec3(.38,.157,.043)*(.35+.89*bankTexture)*cityGlow;
    c+=vec3(.138,.063,.052)*far*(1.-.82*top);
    c*=mix(vec3(1.),vec3(.5,.58,.67),deepNight);
    gl_FragColor=vec4(mix(day,c,smoothstep(.06,.65,night)),1.);
  }`));
 const coast=x=>2104+85*sin(.004*x)+68*noise(.016*x,11)+43*noise(.027*x,3);
 // City shoreline, extending inland behind the roofs. Tint coordinates
 // control the intensity of the scattered street grid, not the DEM.
 for(let i=-130;i<130;i++){
   const P=(j,f)=>{const x=j*32,z=mix(coast(x),5100,f);return [x,3+f*(52+111*noise(x*.002,z*.00091))+3*noise(x*.009,z*.008),z]};
   for(let j=0;j<33;j++){
     const c=shade(0x424e47,r(.75,1.14));
     street.quad(P(i,j/33),P(i+1,j/33),P(i+1,(j+1)/33),P(i,(j+1)/33),c)
   }
   const a=P(i,0),b=P(i+1,0);
   land.quad(a,b,[b[0],-4,b[2]],[a[0],-4,a[2]],0x414949);
   for(let j=0;j<5;j++){
     const x=i*32+6.4*j,z=coast(x)-2;
     lamp(x,r(6,13),z,r(6,14),streetColor(),r(.47,1.57));
     if(r()<.2)lamp(x,14,z+5,r(18,40),amber,r(.073,.19))
   }
 }
 const district=material(worldVert,`
   varying vec3 wp,hue;
   void main(){
     float d=length(wp-cameraPosition);
     vec2 p=wp.xz;
     float dist=smoothstep(2300.,5100.,wp.z);
     float breaks=fnoise(p*.003);
     vec2 s=p+48.*vec2(N(p*.003),N(p*.0022+11.));
     vec2 blocks=vec2(s.x+.32*s.y,s.y-.32*s.x);
     vec2 avenue=abs(fract(blocks*vec2(.009,.014))-.5);
     float road=1.-smoothstep(.018,.086,min(avenue.x,avenue.y));
     float fill=N(floor(p*.342)+.5);
     float mask=N(floor(p*.136)+.5);
     float occupied=.33+.67*smoothstep(.29,.65,mask);
     road*=smoothstep(.56,.89,mask);
     float light=smoothstep(.42,.78,fill+.13*road)*smoothstep(.28,.6,breaks)*occupied;
     vec3 c=mix(vec3(.025,.039,.066),vec3(.354,.217,.086),smoothstep(.24,.84,breaks));
     c+=mix(vec3(1.,.565,.162),vec3(1.,.946,.754),smoothstep(.63,.92,fill))*light*(.19+.41*pow(fill,2.)+road*.29);
     c+=vec3(.988,.724,.383)*(.27+.82*fill)*road*occupied;
     c*=vec3(1.,.989,.965)*(1.-.29*dist)*exp(-haze*.00057*d);
     c+=vec3(.07,.067,.088)*dist;
     c*=mix(vec3(.92,.946,1.14),vec3(1.,.95,.94),road);
     c=mix(c,vec3(.129,.119,.133),smoothstep(3920.,5060.,wp.z)*.98);
     // At midday the same street layout reads as dark boulevards,
     // groups of roof planes and trees. Filter at the pixel footprint
     // instead of retaining the very small night-light grid.
     vec3 day=vec3(0.);
     if(night<.67){
       vec2 parcels=blocks*vec2(.055,.075);
       float lot=N(floor(parcels)+.5);
       float footprint=length(fwidth(parcels));
       float treeCover=fnoise(p*.037)*.41+.59*breaks;
       float shape=1.-smoothstep(.23,.38+min(.31,footprint*.32),length(fract(parcels)-.5));
       float settled=smoothstep(.283,.693,treeCover);
       float densityDay=mix(shape,.38,smoothstep(.37,1.16,footprint))*settled;
       vec3 leaves=mix(vec3(.069,.164,.143),vec3(.279,.359,.19),mask)*(.62+.69*fill);
       vec3 rooftops=mix(vec3(.226,.229,.199),vec3(.855,.785,.68),lot);
       vec3 suburban=mix(leaves,rooftops,densityDay);
       suburban=mix(suburban,vec3(.427,.418,.383),.47*road);
       day=grade(suburban,d,wp.y);
       day=mix(day,vec3(.599,.707,.852),.13*dist);
     }
     gl_FragColor=vec4(mix(day,c,smoothstep(.07,.67,night)),1.);
   }`);
 mount(street,district);
 for(let k=0;k<3500;k++){
   const x=r(-2390,2670),z=r(2330,4640),f=(z-coast(x))/(5100-coast(x));
   const y=4+f*(52+111*noise(x*.002,z*.00091));
   const w=r(7,19),h=r(4,14),lit=noise(x*.0042,z*.008);
   if(k%7===0&&lit>.41){
     const depth=r(12,32);
     blocks.box(x,y-5,z,w,2*h,depth,r()<.32?0x607581:0x89867f);
     blocks.box(x,y+h-5,z,w*.7,2,depth*.67,0x657378);
   }
   if(lit>.29)lamp(x,y+max(5,h-3),z,r(4,12),streetColor(),r(.41,1.47)*(.48+.76*lit)*(1.-.51*f))
 }
 // Skewed arterials, side streets and a warmer waterfront frontage.
 // Arc-length spacing keeps the lights in streets even on the long lens.
 function avenue(x,z,tx,tz,n,seed,arterial){
   for(let k=0;k<n;k++){
     const u=k/n;
     const X=x+tx*u+36*sin(u*9.21+seed)+r(-2.4,2.4);
     const Z=z+tz*u+25*sin(4.7*u+seed)+r(-1.8,1.8);
     const density=noise(X*.004,Z*.003);
     if(Z<coast(X)+40||Z>4670||density<.148||r()<(arterial?.093:.49))continue;
     const along=(Z-coast(X))/(5100-coast(X)),level=7+along*(52+111*noise(X*.002,Z*.00091))+3*noise(X*.009,Z*.008);
     const glow=(.59+.54*density)*(1-.64*along);
     lamp(X,level+3,Z,arterial?r(7,13):r(3,8),k%6===2?pale:amber,glow*(arterial?1.56:.87));
     if(arterial&&k%13===1)lamp(X,level+4,Z,28,amber,.14*glow);
   }
 }
 for(let j=0;j<46;j++)avenue(57*j-1450,2230,-574,2310,136,j*.7,j%6===1);
 for(let j=0;j<28;j++)avenue(-2250,2190+76*j,4470,422,278,j*.07,j%5===0);
 // Forested Stanley Park tip nearest the south tower, across from Ambleside.
 const peninsula=x=>1790+79*sin(.005*x)+63*noise(.0067*x,12)+375*ease(-591,-243,x);
 const near=x=>1154+113*sin(.007*x)+122*noise(.008*x,92)+76*noise(.019*x,32)+279*ease(-43,291,x);
 for(let j=0;j<2;j++){
   const line=j?peninsula:near;
   const pt=(x,u)=>{
     const z=line(x)+(j?1:-1)*u*640;
     const env=ease(0,.078,u)*(1-.46*ease(.47,1,u));
     return [x,-2+env*(7+16*noise(x*.015,z*.017)+13*noise(x*.032,z*.048)+(j?14:u*165)),z]
   };
   for(let i=-164;i<=164;i++){
     const x=i*12;
     for(let z=0;z<20;z++){
       const a=pt(x,z/20),b=pt(x+12,z/20),c=pt(x+12,(z+1)/20),d=pt(x,(z+1)/20);
       const col=blend(0x0d2823,0x46673c,.85*noise(x*.01,z*.34));
       land.quad(a,b,c,d,col,shade(col,.94));
       if(z<1||z>12)continue;
       if(!j&&z>4&&r()<.36&&noise(x*.013,z*.21)>.43){
         const h=r(5.8,10.4);
         const w=r(8,13);
         blocks.box(a[0],a[1]-1.5,a[2],w,h*1.64,9,0x5a534a);
         blocks.box(a[0],a[1]+h*.83-1.65,a[2],w+1.4,1.28,10.4,0x343333);
         lamp(a[0],a[1]+h*.72-1,a[2]-4.61,r(4,7),streetColor(),r(.74,1.74))
       }
       if(z<10){
         for(let k=0;k<4;k++){
           const u=a[0]+k*3,w=r(2.8,6.2),h=r(9,17)+noise(u*.015,z*.27)*11;
           land.tri([u-w,a[1]-3,a[2]],[u+w,a[1]-3,a[2]],[u,a[1]+h,a[2]],shade(col,.65),shade(col,.79),shade(col,1.17))
         }
       }
     }
     if(j||r()<.25)continue;
     const u=x+3;
     lamp(u,9,line(u)-20,r(3.1,5.6),streetColor(),r(.55,1.42))
   }
 }
 mount(land,material(worldVert,`
  varying vec3 wp,hue;
  void main(){
   float d=length(wp-cameraPosition);
   float canopy=fnoise(wp.xz*.17+wp.y*.23);
   vec3 day=grade(hue*(.43+canopy),d,wp.y);
   float edge=smoothstep(1420.,2250.,d)*(.68+.32*canopy);
   vec3 dim=hue*vec3(.141,.163,.184)*(.44+.93*canopy)+vec3(.008,.017,.035)+.09*haze;
   dim+=vec3(.014,.031,.044)*edge;
   gl_FragColor=vec4(mix(day,dim,smoothstep(.033,.644,night)),1.);
  }`));
 // An oblique 473 m main span. Two portal frames, deck beams, twin
 // catenaries, vertical hangers, marker lights and moving headlights.
 const centre=u=>[356-937*u,29+26*sin(PI*u),1214+874*u];
 const pt=(u,y=0,side=0)=>{
    const p=centre(u);return [p[0]+.682*side,p[1]+y,p[2]+.731*side]
 };
 // Beacons outline the busy side of the inlet without filling the
 // unlit forest or turning the bridge cables into solid lines.
 for(let j=0;j<22;j++){
   const x=r(-1230,1400),z=near(x)+r(89,278);
   if(abs(x)<610||z+25>peninsula(x))continue;
   const len=r(13,49),a=r(-.55,.64);
   blocks.box(x,1.53,z,len,4.6,8.1,0x485059,a);
   blocks.box(x+len*.25*cos(a),5.5,z+len*.25*sin(a),len*.31,4.46,6.8,0xa8aba5,a);
   lamp(x,8.7,z,8,ice,1.19);
   lamp(x+cos(a)*len*.5,5.05,z+sin(a)*len*.5,6.9,0xe06c4c,1.6)
 }
 const green=0x2e6258,beam=0x58877a,t0=.302,t1=.682;
 const deck=(u,k=0)=>pt(u,k,0);
 for(const u of [t0,t1]){
   for(const s of [-1,1]){
     let top=pt(u,79,11*s),bottom=pt(u,0,14*s);bottom[1]=1;
     blocks.rod(bottom,top,3.2,green,2.1,4);
     blocks.rod(bottom,[bottom[0],14,bottom[2]],6.8,0x978f80,5.8,4);
     lamp(...pt(u,78,11*s),8.1,ice,1.44);
     lamp(...pt(u,81,11*s),5.7,0xff2913,1.13);
     lamp(...pt(u,-18,16*s),17.8,0x83cefa,.85);
     lamp(...pt(u,9,13*s),11,ice,1.45)
   }
   for(let h=-26;h<78;h+=22){
     if(h<=0&&h+22>0)continue;
     for(const s of [-1,1])blocks.rod(pt(u,h,-s*11.6),pt(u,h+22,s*11.6),.96,beam,.96,4);
     blocks.rod(pt(u,h+22,-12),pt(u,h+22,12),1.72,beam,1.72,4)
   }
   for(let j=0;j<3;j++){
     const q=centre(u);
     lamp(q[0]+j,4.5,q[2]-12,18+j*7,0xedffff,1.5-.43*j);
   }
 }
 for(let i=0;i<175;i++){
   const u=i/175,u1=(i+1)/175;
   blocks.quad(pt(u,0,-12),pt(u,0,12),pt(u1,0,12),pt(u1,0,-12),0x485657);
   for(const side of [-11.7,11.7]){
     blocks.quad(pt(u,-5,side),pt(u,1,side),pt(u1,1,side),pt(u1,-5,side),0x3d675f);
     if(i%3===0)lamp(...pt(u,3,side),4.7,0xffc582,.94)
   }
   if((u<t0-.03||u>t1+.04)&&i%12===1){
     const p=deck(u);
     blocks.rod([p[0],0,p[2]],p,3.1,green,3.1,4)
   }
 }
 for(const [a,b,lo,hi,sag,n] of [[.043,t0,2,79,17,36],[t0,t1,79,79,66,57],[t1,.955,79,2,17,36]]){
   const line=(k,off)=>pt(mix(a,b,k),mix(lo,hi,k)-sag*4*k*(1-k),off);
   for(let j=0;j<n;j++){
     const t=j/n,u=mix(a,b,t);
     for(const side of [-10.9,10.9]){
       const here=line(t,side);
       blocks.rod(here,line((j+1)/n,side),.84,0x6c8d89,.84,4);
       if(j%2===0&&here[1]>centre(u)[1])blocks.rod(here,pt(u,0,side),.33,0x718a86,.33,4);
       lamp(here[0],here[1]+1.15,here[2],side<0?7.1:5.3,0xcde5ff,side<0?1.47:.98)
     }
   }
 }
 const cars=new Batch(),routes=[];
 for(let i=0;i<39;i++){
   const s=i%2===0?1:-1,u=r();
   routes.push([s,u,r(.012,.017)]);
   lamp(...pt(u,1.81,4*s),4.95,s>0?0xff4720:0xfff8cc,1.65,cars)
 }
 const traffic=emit(cars);traffic.frustumCulled=false;
 const position=traffic.geometry.attributes.position;
 animations.push(t=>{
   for(let j=0;j<routes.length;j++){
     const [dir,init,pace]=routes[j],p=pt((1+init+dir*(pace*t%1))%1,1.94,4*dir);
     for(let k=0;k<4;k++)position.setXYZ(j*4+k,...p)
   }
   position.needsUpdate=true
 });
}


// Distant low shore on the other side of English Bay. The Celebration of
// Light barge and its timed bursts remain in fireworks.js.
function festivalCoast({r,blocks,lamp,mount,material}){
 const land=new Batch(),port=new Batch();
 const shore=(i,k)=>{
   const a=i*.0051;
   const radius=994+104*sin(6*a)+61*noise(i*.035,31)+k*165;
   const y=k===0?-2:k===1?7+6*noise(i*.085,26):14+k*7+42*noise(i*.022,79)+11*noise(i*.24,k*.85)+27*cos(3*a+.51);
   return [-cos(a)*radius,y,sin(a)*radius]
 };
 for(let i=-345;i<328;i++){
   for(let k=0;k<4;k++){
     const c=blend(0x182e29,0x4a643e,noise(i*.024,4*k));
     land.quad(shore(i,k),shore(i+1,k),shore(i+1,k+1),shore(i,k+1),c,shade(c,.78));
   }
   const [x,y,z]=shore(i,1);
   if(i%3===0&&r()<.48){
     const h=r(4.5,16);
     port.box(x,y-1,z,r(12,28),h,r(15,24),r()<.37?0xadb1a8:0x758180)
   }
   if(i%7!==0&&noise(i*.039,113)<.34)continue;
   const col=r()<.55?0xffbf68:r()<.7?0xffe8ad:0xb6e5ff;
   const [u,,v]=shore(i,.18);
   lamp(u,r(3.71,7.49),v,r(5.2,12.4),col,r(.45,1.77));
   if(r()<.51)lamp(x,y+r(5,13),z,r(6.8,15.7),col,.79);
   if(r()<.26){
     const [u,v,w]=shore(i,3);
     lamp(u,v+1.75,w,r(7.7,14.8),col,r(.24,1.08))
   }
 }
 mount(land,material(worldVert,`
   varying vec3 wp,hue;
   void main(){
     float d=length(wp-cameraPosition);
     float shrubs=fnoise(wp.xy*.197+wp.z*.13);
     vec3 day=grade(hue*(.71+.56*shrubs),d,wp.y);
     vec3 dim=vec3(.026,.043,.085)+vec3(.024,.034,.047)*shrubs+.094*haze;
     gl_FragColor=vec4(mix(day,dim,smoothstep(.05,.73,night)),1.);
   }`));
 if(port.ix.length)mount(port,material(worldVert,citySolid));
 // Small anchored craft at varying bearings, with cabin and mast lights.
 for(let j=0;j<24;j++){
   const a=-.56+j*.086+r(-.032,.032),range=r(268,518);
   const x=-cos(a)*range,z=sin(a)*range;
   const len=r(7.6,17),angle=r(-1.6,1.6);
   blocks.box(x,1.22,z,len,1.8,2.86,0x213b4a,angle);
   blocks.box(x,2.38,z,len*.47,1.43,2.41,0xc3c5b5,angle);
   const col=r()<.68?0xffd798:0xe4f7ff;
   lamp(x,3.2,z,r(1.5,2.8),col,1.84);
   lamp(x+cos(angle)*len*.49,2.24,z+sin(angle)*len*.49,1.17,angle<0?0xff3731:0x69fdda,1.56);
   if(j%4===0){
     blocks.rod([x,3,z],[x,13,z],.087,0xafb5ae,.06,4);
     lamp(x,13,z,1.75,0xe6efe9,.93)
   }
 }
}
