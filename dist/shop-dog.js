// Billy, Nikaido’s smooth dachshund. Shop window and opposite profile:
// nikaidotea.com/cdn/shop/files/billy.jpg and instagram.com/p/B_iIru4hNXM/
// Both were visual references. All geometry and shading are procedural.
// Metres in the shop frame, +Z along the dog's muzzle in the bind pose.
// The path is parameterised by distance so a planted paw can stay put
// through the two turns, even when the animation frame rate changes.
function shopDogTrack(distance){
 const straight=.373,r=.202,arc=PI*r;
 const loop=straight*2+arc*2;
 const s=clamp(distance,0,loop),a=clamp((s-straight)/r,0,PI),b=clamp((s-2*straight-arc)/r,0,PI);
 const x=.148-min(straight,s)-r*sin(a)+clamp(s-straight-arc,0,straight)+r*sin(b);
 return {x,z:-1.931+r*(cos(a)-cos(b)),angle:-PI/2-a-b,loop}
}
function shopDogWalk(t){
 const wave=(a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
 const front=wave(.61,1.28,8.35,9.05),back=wave(.96,1.53,8.08,8.79);
 const travel=(lo,hi)=>{
   const q=clamp((t-lo)/(hi-lo)),edge=.177;
   if(q<edge)return q*q/(2*edge*(1-edge));
   if(q>1-edge)return 1-(1-q)*(1-q)/(2*edge*(1-edge));
   return (q-edge*.5)/(1-edge)
 };
 const approach=.522,loop=shopDogTrack(0).loop;
 const distance=approach*travel(1.42,2.98)+(loop-approach)*travel(4.64,7.97);
 const moving=wave(1.36,1.77,2.69,3.01)+wave(4.6,5.12,7.51,8.04);
 return {...shopDogTrack(distance),distance,front,back,moving,
    listen:wave(.05,.76,4.12,5.04),wag:wave(.11,.94,4.39,5.53)+.38*wave(6.21,7.14,8.14,8.88)}
}
function shopDachshund({decor,U,animations,village}){
 const {Shape,add,sub,mul,unit,cross,spline,bend,matte,wet,pelt,eye,metal}=Life;
 const dog=new Shape(),root=new T.Group(),coat=0x834629,russet=0xad673e;
 const roan=0x794024,dark=0x412519,rim=0x321d16,brass=0xd69b47;
 const pelvis=0,chest=dog.bone(),head=dog.bone(),neck=dog.bone(),disc=dog.bone();
 const pivot=[0,.281,.213],bust=[0,.175,.147],hip=[0,.165,-.161];
 const ears=[],eyes=[],tail=[],legs=[];
 const gauss=x=>exp(-x*x);
 root.name='Billy · Nikaido';decor.add(root);
 // One skin from tail base to nose. A cross section has an upper
 // contour, a lower contour, its two sides and a half width. Moving the
 // contours independently lets the spine turn up into the neck and
 // forward over the brow without cutting a seam across the nape.
 const profile=[
   // back Z/Y, belly Z/Y, flank Z/Y, width
   [-.254,.182,-.254,.174,-.254,.178,.002],
   [-.248,.211,-.248,.139,-.248,.175,.034],
   [-.222,.228,-.222,.097,-.222,.162,.062],
   [-.176,.241,-.176,.079,-.176,.16,.076],
   [-.136,.242,-.136,.091,-.136,.166,.072],
   [-.087,.241,-.087,.108,-.087,.171,.062],
   [-.04,.245,-.04,.101,-.04,.174,.066],
   [.023,.25,.028,.084,.025,.169,.072],
   [.047,.253,.097,.065,.084,.161,.08],
   [.059,.255,.154,.061,.121,.163,.082],
   [.067,.257,.204,.086,.148,.17,.082],
   [.077,.259,.232,.134,.161,.184,.076],
   [.087,.262,.25,.187,.172,.216,.068],
   [.099,.271,.256,.218,.178,.2445,.063],
   [.111,.289,.26,.232,.185,.264,.061],
   [.128,.316,.261,.237,.194,.281,.059],
   [.153,.338,.263,.24,.206,.292,.063],
   [.176,.354,.265,.241,.218,.296,.064],
   [.202,.363,.266,.241,.229,.297,.064],
   [.229,.364,.267,.241,.24,.297,.0635],
   [.252,.359,.269,.241,.256,.297,.06],
   [.272,.352,.272,.241,.272,.296,.055],
   [.287,.343,.287,.245,.287,.293,.049],
   [.308,.327,.308,.251,.308,.29,.042],
   [.323,.318,.323,.253,.323,.287,.037],
   [.344,.312,.344,.254,.344,.284,.031],
   [.362,.31,.362,.258,.362,.284,.027],
   [.375,.306,.375,.264,.375,.285,.021],
   [.382,.295,.382,.277,.382,.286,.008],
   [.383,.289,.383,.285,.383,.287,.001]
 ];
 const skin=(t,a)=>{
   const [zt,yt,zb,yb,zc,yc,r]=spline(profile,t/(profile.length-1));
   const k=sin(a);
   const side=(T,B,C)=>C+.5*k*(T-B)+k*k*(.5*(T+B)-C);
   return [side(zt,zb,zc),side(yt,yb,yc),r];
 };
 const bodyRows=(profile.length-1)*6;
 const surface=(u,t)=>{
   const j=t*(profile.length-1),a=u*TAU,sy=sin(a),sx=cos(a);
   const [z,yy,w]=skin(j,a);
   const orbital=gauss((z-.296)/.0153)*gauss((yy-.31)/.0123)*ease(.35,.68,abs(sx));
   const brow=gauss((z-.282)/.018)*gauss((sy-.57)/.201);
   const jowl=gauss((sy+.42)/.321)*ease(.272,.337,z);
   const muscle=gauss((j-10.4)/1.91)*gauss((sy+.18)/.64);
   const groove=gauss((sy+.8)/.163)*gauss((j-11.4)/1.52);
   const side=w*(1-.343*orbital+.061*brow+.103*jowl+.051*muscle-.071*groove);
   const cheek=gauss((z-.286)/.026)*gauss((sy+.16)/.29);
   let c=blend(0x88452a,0xb97045,.84*ease(-.53,.94,sy));
   c=blend(c,0xe69b61,.5*cheek);
   c=blend(c,0xe8b177,.55*brow+.331*jowl);
   c=blend(c,0x4c3026,ease(.323,.389,z)*(.68+.21*sy));
   c=blend(c,0x311e15,.83*orbital);
   const dorsal=ease(-.16,.971,sy);
   const body=blend(blend(coat,0x955536,ease(-.3,-1,sy)),0x5c301c,.76*dorsal);
   const neckPigment=blend(0x6e391f,0xbd7343,ease(.05,-.98,sy)*(.68+.23*cos(a*5)));
   const change=ease(10,13.9,j);
   c=blend(blend(body,neckPigment,change),c,ease(15,20,j));
   c=shade(c,(1-.124*ease(-.38,-1,sy))*(1-.209*gauss((j-13)/.8)));
   const bones=j<10?[pelvis,chest,ease(3.8,10,j)]:j<13?[chest,neck,ease(10,13,j)]:
          [neck,head,ease(13,17.6,j)];
   return {p:[side*sx,yy+.0035*brow-.0028*groove,z],c,bones,uv:[Math.acos(clamp(sy,-1,1))/PI,j]}
 };
 dog.grid(96,bodyRows,surface,coat,16);
 dog.use(head);
 // The jaw tapers into the leather of the nose.
 dog.grid(38,34,(u,t)=>{
   const a=TAU*u,r=pow(max(.00001,sin(PI*t)),.44);
   return [cos(a)*.024*r*(1.12-.2*t),.26+.012*t*t+.0114*r*sin(a),.283+.09*t]
 },0x5b3324,pelt);
 for(const s of [-1,1]){
   // Start the vibrissae on the loft itself. Even the longest curve
   // is embedded at the root rather than suspended below the jowl.
   for(let j=0;j<11;j++){
     const k=j%4,col=Math.floor(j/4);
     const t=(23.16+.701*k+.09*cos(j*3.6))/(profile.length-1);
     const a=.322+.063*k-.185*col+.051*sin(j*9.34+s);
     const [x,y,z]=surface((s<0?PI+a:TAU-a)/TAU,t).p;
     dog.ell([x-s*.00024,y,z],[.00105,.00084,.00104],0x563524,pelt,8,5);
     if(j%3===1||j===6||j===8){
       const dx=s*(.021+.005*sin(7*j+s)),dy=.006+.004*sin(5*j-s),dz=.012*cos(1.73*j);
       dog.tube([[x-s*.0018,y,z],[x+dx*.36,y+.0014,z+dz*.48],[x+dx*.76,y-.002,z+dz*.82],
         [x+dx,y-dy,z+dz]],t=>.000278*(1-.91*t),j%2?0x83634a:0x4d3225,matte,5,9)
     }
   }
 }
 // Rounded triangular nose, its nasal plane split by a central philtrum.
 dog.grid(74,41,(u,t)=>{
   const a=u*TAU,k=cos((t-.5)*PI),sy=sin((t-.5)*PI);
   const x=cos(a)*.0206*(1+.189*sy)*k,y=.2899+sy*.0147;
   const l=abs(x),h=y-.29;
   const depth=gauss((l-.0104)/.0054)*gauss((h-.0024)/.0034);
   const dent=ease(.08,.52,sin(a))*depth;
   const z=.376+sin(a)*.0142*k+.0024*sy-.0044*dent-.00155*gauss(l/.0018)*ease(.006,-.008,h);
   return {p:[x,y,z],c:blend(0x33292a,0x0b0b10,.92*dent)}
 },rim,17);
 dog.tube([[0,.289,.389],[0,.283,.387],[0,.276,.379],[0,.27,.372]],.00048,0x150f10,wet,5,10);
 for(const s of [-1,1]){
   dog.ell([s*.0105,.291,.386],[.0059,.00317,.00251],0x0e0b0c,matte,19,11,[.19,s*.553,.413*s]);
   dog.tube([[s*.0049,.293,.389],[s*.009,.296,.387],[s*.0133,.295,.3855],
      [s*.016,.292,.383],[s*.0184,.29,.38]],t=>.00048+.00106*sin(PI*t),0x382c2a,17,8,14);
   dog.tube([[s*.011,.2896,.387],[s*.016,.288,.382],[s*.0184,.289,.38],
      [s*.0198,.289,.375]],t=>.00082*(1-.64*t),0x120d11,matte,6,11)
 }
 // The outer canthus sits above the inner corner. The soft brown brow
 // overhangs the upper lid and shades the cornea from the shop lights.
 for(const side of [-1,1]){
   const lid=dog.bone(),C=[side*.0346,.3108,.2934],N=unit([side*.597,.134,.802]);
   const X=unit([side*.802,0,-.597]),Y=mul(cross(N,X),side);
   const orbit=(a,k,depth)=>{
     const x=cos(a)*k,h=sin(a)*k*(1-.193*abs(x));
     return add(C,add(mul(N,depth),add(mul(X,.0142*x),mul(Y,(h>0?.0091:.00775)*h+.00136*x))))
   };
   dog.use(head);
   // The recessed rim meets the orbital surface without a round black outline.
   dog.grid(42,9,(u,t)=>{
     const a=TAU*u,upper=sin(a)>0;
     const bump=sin(PI*t)*.0013;
     const k=1.+t*(upper?.778:.636);
     const p=orbit(a,k,.00255+bump-.0087*t*t);
     // The outside approaches the temple. Blend the last row under
     // the skull so the eyelid cannot end in a projecting polygon.
     const outer=max(0,cos(a)),fade=ease(.03,1,t);
     p[2]-=.013*fade*outer+.0041*fade;
     p[0]-=side*fade*(.011*outer+.0056);
     let c=blend(0x33201b,upper?0xb67543:0x985735,ease(.0,.845,t));
     if(upper)c=shade(c,1.-.23*gauss((t-.57)/.18));
     return {p,c,bones:[lid,head,ease(.01,.82,t)],uv:[cos(a),t]}
   },rim,19);
   dog.use(lid);
   dog.grid(56,20,(u,t)=>{
     const a=u*TAU;
     return {p:orbit(a,t,.00397*(1-t*t)+.00272),uv:[cos(a)*t,sin(a)*t]}
   },0x331c10,eye);
   for(const k of [-1,1]){
     const arc=Array.from({length:19},(_,j)=>orbit(k*j*PI/18,1,.00296));
     dog.tube(arc,t=>.00042+sin(PI*t)*(k>0?.001135:.000681),k>0?0x211817:0x4f342a,wet,7,26)
   }
   eyes.push({lid,C});dog.use(head)
 }
 // Thin leather-like pinnae with both surfaces, a rolled leading edge,
 // a darker fold and a rounded free tip. The bases follow the skull.
 for(const s of [-1,1]){
   const ear=dog.bone();ears.push({ear,s});
   const outline=[
     [.347,.035,.207,.006,.004],[.339,.052,.216,.022,.009],
     [.326,.062,.214,.033,.013],[.311,.067,.208,.039,.012],
     [.29,.075,.208,.045,.014],[.268,.083,.218,.047,.014],
     [.247,.082,.229,.043,.012],[.229,.079,.234,.034,.008],
     [.217,.075,.24,.019,.005],[.212,.072,.244,.002,.001]
   ];
   dog.grid(50,44,(u,t)=>{
     const [y,x,z,w,d]=spline(outline,t),a=TAU*u,k=cos(a),f=sin(a);
     const ridge=gauss((k-.773+.338*t)/.233);
     const fold=(.0037*sin(k*5.73-t*3)+.0115*ridge)*sin(PI*t);
     const full=x+d*f+fold+.0034*k*k;
     const crease=gauss((k+.772-1.33*t)/.196)*gauss((t-.45)/.23);
     let c=blend(0x522818,0x9d5835,.83*ease(-.6,.59,f)+.16*k);
     c=blend(c,0xd79973,.63*ease(.5,.86,t)+.11*ease(.73,1,k));
     c=blend(c,0x261914,.79*crease+.814*gauss((k-.719-.107*t)/.092)*gauss((t-.276)/.217));
     c=shade(c,.936+.09*cos(7*k-t*3)+.073*sin(k*12));
     return {p:[(full-.005*crease)*s,y-.0118*k*sin(t*PI)+s*.0024*t,z+w*k+s*.0014*t],c,uv:[k,t],bones:[head,ear,ease(.07,.844,t)]}
   },dark,18)
 }

 // Leather collar, rolled edges, punched holes, a brass D ring and a
 // suspended tag. The metal follows the neck, the tag swings separately.
 dog.use(neck);
 const strap=(a,y,pad=0)=>{
   const j=13+y/.031,[z,h,r]=skin(j,a);
   return [(r+.0021+pad)*cos(a),h+.0039*y/.01,z-sin(a)*(.0017+pad)]
 };
 dog.grid(48,5,(u,t)=>strap(u*TAU,(t-.5)*.0158,.0004*sin(t*PI)),0x38261f,20,false);
 for(const k of [-1,1])dog.tube(Array.from({length:37},(_,i)=>strap(TAU*i/36,.00735*k,.00036)),.00093,0x4a372c,matte,5,48);
 for(let i=0;i<8;i++)dog.ell(strap(-2.953+i*.415,0,.00075),[.00275,.00275,.00275],i%3===0?brass:0x0f1012,metal,8,5);
 const hook=[0,.213,.261];
 dog.tube(Array.from({length:15},(_,j)=>[.0125*cos(j*TAU/14),.208+.0125*sin(j*TAU/14),.265-.0031*sin(j*TAU/14)]),.0016,brass,metal,6,22);
 dog.ell([0,.218,.262],[.0048,.0069,.006],0x8e7441,metal,12,8);
 dog.use(disc);
 // A flat brass disk, rolled rim and a small swivel bail.
 dog.ell([0,.18,.269],[.014,.014,.00158],0xbc914c,21,30,13,[-.245,0,0]);
 dog.tube([[0,.202,.266],[0,.197,.269],[0,.192,.27]],.0014,brass,metal,8,9);
 dog.tube(Array.from({length:33},(_,j)=>[.01337*cos(j*PI/16),.18+.01337*sin(j*PI/16),
    .2693-.00331*sin(j*PI/16)]),.00065,0xe8be76,metal,6,36);
 // Engrave the name as fine strokes on the brass, at the same depth
 // as the face of the rotating disc (all sizes are in metres).
 const strokes=[
   [[0,0],[0,4],[1.72,4],[2.38,3.4],[2.38,2.6],[1.72,2],[0,2],[1.72,2],[2.57,1.41],[2.57,.57],[1.72,0],[0,0]],
   [[0,0],[0,4]],[[0,4],[0,0],[2,0]],[[0,4],[0,0],[2,0]],
   [[0,4],[1.25,2.07],[2.5,4],[1.25,2.07],[1.25,0]]
 ];
 for(const [j,path] of strokes.entries()){
   const x=[0,3.83,5.33,8.38,11.18][j];
   const pt=([u,v])=>[(x+u-6.77)*.00111,.18+(v-2)*.00113,.27065-(v-2)*.00028];
   for(let k=1;k<path.length;k++)dog.tube([pt(path[k-1]),pt(path[k])],.00017,0x654021,matte,4,1)
 }
 // The elbow folds back, the stifle folds forward. Shape the whole leg in
 // one surface, then attach short toes at the carpus and at the hock.
 for(const front of [true,false])for(const s of [-1,1]){
   const upper=dog.bone(),lower=dog.bone(),paw=dog.bone();
   const A=front?[s*.049,.17,.139]:[s*.049,.161,-.166];
   const B=front?[s*.058,.095,.108]:[s*.054,.097,-.107];
   const C=front?[s*.05,.028,.159]:[s*.053,.029,-.183];
   const D=front?chest:pelvis;
   const profile=front?[
     [.219,.034,.151,.019,.024],[.184,.04,.146,.029,.041],
     [.148,.046,.138,.031,.043],[.116,.052,.123,.029,.042],
     [.095,.056,.108,.028,.032],[.077,.056,.119,.024,.028],
     [.05,.053,.139,.021,.023],[.031,.05,.156,.019,.02],
     [.015,.05,.166,.016,.017],[.009,.05,.167,.009,.009]
   ]:[
     [.214,.032,-.166,.019,.028],[.177,.038,-.166,.031,.05],
     [.148,.043,-.16,.037,.059],[.116,.049,-.136,.037,.056],
     [.097,.054,-.111,.032,.044],[.078,.053,-.121,.027,.034],
     [.06,.054,-.153,.019,.029],[.047,.053,-.181,.017,.024],
     [.033,.053,-.186,.015,.019],[.016,.053,-.181,.014,.019],[.009,.053,-.178,.008,.008]
   ];
   const startIndex=dog.position.length/3;
   dog.grid(36,44,(u,t)=>{
     const [y,x,z,w,d]=spline(profile,t),a=u*TAU;
     const c=blend(coat,russet,.72*ease(.116,.022,y));
     const mixUpper=y>.117?[D,upper,ease(.18,.117,y)]:[upper,lower,ease(.117,.054,y)];
     return {p:[(x+w*cos(a))*s,y,z+d*sin(a)],c:shade(c,((.912+.088*cos(a))*(1-.18*ease(.077,.153,y)))*(.86+.14*ease(.009,.049,y))),
       bones:y>.054?mixUpper:[lower,paw,ease(.054,.014,y)]}
   },coat,pelt);
   const endIndex=dog.position.length/3;
   dog.use(paw);
   dog.ell([C[0],.015,C[2]+.012],[.0235,.0152,.032],0x834a2c,pelt,19,10);
   for(let j=0;j<4;j++){
     const x=C[0]+(j-1.5)*.0107,z=C[2]+(j===1||j===2?.036:.028);
     dog.ell([x,.0108,z],[.0079,.0111,.0149],0x78452a,pelt,13,9,[.154,0,.029*(j-1.5)]);
     dog.tube([[x,.013,z+.008],[x,.01,z+.014],[x,.0026,z+.0188]],t=>.00355-.00286*t,0x211e1d,wet,8,7)
   }
   legs.push({s,A,B,C,front,upper,lower,paw,startIndex,endIndex})
 }
 // A tapered tail with a travelling wave instead of a rigid hinge.
 const caudal=[[-.212,.198],[-.27,.201],[-.324,.197],[-.373,.211],[-.415,.24],[-.441,.259]];
 for(let j=0;j<caudal.length;j++)tail.push(dog.bone());
 dog.grid(17,32,(u,t)=>{
   const [z,y]=spline(caudal,t),r=.001+.0148*pow(1-t,.73),a=TAU*u;
   const k=t*(tail.length-1),j=min(tail.length-2,Math.floor(k));
   return {p:[cos(a)*r,y+sin(a)*r,z],c:blend(roan,0x985b36,.38+.36*sin(a)),
      bones:[tail[j],tail[j+1],k-j]}
 },coat,pelt);
 // A few millimetres of coat break the silhouette in the close view.
 // Scatter by triangle area, inheriting the attachment points of the
 // underlying skin. Omit these fine triangles entirely at the far LOD.
 const random=habitatRandom(9429),hairs=[],limit=dog.indices.length;
 const read=(a,i,n=3)=>a.slice(i*n,i*n+3);
 for(let i=0;i<limit;i+=3){
   const [ia,ib,ic]=dog.indices.slice(i,i+3),type=dog.paint[4*ia+3];
   if(type!==pelt&&type!==16&&type!==18)continue;
   const A=read(dog.position,ia),B=read(dog.position,ib),C=read(dog.position,ic);
   const normal=cross(sub(B,A),sub(C,A)),area=Math.hypot(...normal)*.5;
   const num=Math.floor(area*(type===18||type===16&&dog.tex[2*ia+1]>16?102000:28500)+random(0,1));
   if(!num)continue;
   let n=unit(normal);
   // Orient an outward normal even along the reversed loft of each leg.
   const side=type===18;
   const face=type===16&&dog.tex[ia*2+1]>15;
   const centre=face?[0,.308,.241]:side?[Math.sign(A[0])*.062,.26,.2]:
       A[1]<.104?[Math.sign(A[0])*.047,.088,A[2]]:[0,.165,clamp(A[2],-.176,.147)];
   const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
   if(dot(sub(A,centre),n)<0)n=mul(n,-1);
   const along=face?[0,-.24,-1]:side||A[1]<.113?[0,-1,-.132]:[0,-.36,-1];
   const across=unit(cross(n,along)),comb=unit(cross(across,n));
   for(let j=0;j<num;j++){
     const u=Math.sqrt(random(0,1)),k=random(0,1);
     const base=add(mul(A,1-u),add(mul(B,u*(1-k)),mul(C,k*u)));
     const width=mul(across,random(.000104,.000271));
     const lift=add(mul(n,random(.00033,.0014)),mul(across,random(-.00081,.00081)));
     const tip=add(base,add(lift,mul(comb,random(.00111,face?.00302:.00472))));
     const c=shade(read(dog.paint,ia,4),random(.86,1.23)),rig=read(dog.rig,ia);
     const uv=[0,1].map(m=>(1-u)*dog.tex[2*ia+m]+u*((1-k)*dog.tex[2*ib+m]+k*dog.tex[2*ic+m]));
     const a=dog.vertex(add(base,width),c,type,uv,rig);
     dog.vertex(sub(base,width),c,type,uv,rig);dog.vertex(tip,c,type,uv,rig);
     dog.indices.push(a,a+1,a+2);hairs.push(ia,a)
   }
 }
 const dogMesh=dog.build(root,U,{distance:5.7,minSize:.011,bounds:new T.Sphere(v(0,.176,0),.59)});
 // Continue the normals of the rib cage over the shoulders and thighs,
 // fading to the individual carpal and hock profiles below the joint.
 const geo=dogMesh.geometry.attributes;
 const norm=v(),torso=v();
 for(const {startIndex,endIndex,front} of legs)for(let i=startIndex;i<endIndex;i++){
   const x=geo.position.getX(i),y=geo.position.getY(i),z=geo.position.getZ(i);
   const factor=ease(front?.061:.081,front?.131:.129,y);
   if(!factor)continue;
   norm.fromBufferAttribute(geo.normal,i);
   const side=front?max(0,z-.16):min(0,z+.17);
   torso.set(x,(y-.165)*(front?.589:.84),side*.927).normalize();
   // The winding follows the mirrored leg throughout its range of motion.
   if(x<0)torso.negate();
   norm.lerp(torso,factor).normalize();
   geo.normal.setXYZ(i,norm.x,norm.y,norm.z)
 }
 for(let i=0;i<hairs.length;i+=2){
   norm.fromBufferAttribute(geo.normal,hairs[i]);
   for(let j=0;j<3;j++)geo.normal.setXYZ(hairs[i+1]+j,norm.x,norm.y,norm.z)
 }
 // Shop lighting is different from the outdoor waterfront materials.
 // Comb the short fur along the rest coordinates, following deformations.
 dogMesh.material.fragmentShader=GLSL+`
 varying vec3 worldP,worldN,localP;
 varying vec4 dye;
 varying vec2 uvLife;
 void main(){
   vec3 V=normalize(cameraPosition-worldP),n=normalize(worldN);
   if(dot(n,V)<0.)n=-n;
   int k=int(dye.a+.5);
   vec3 key=normalize(vec3(.48,.71,-.7)),fill=normalize(vec3(-.22,.68,.51));
   vec3 albedo=dye.rgb;
   vec3 p=localP;
   float edge=pow(1.-max(0.,dot(n,V)),3.);
   float win=(1.-.84*night)*(1.-.32*haze);
   float gleam=.039,power=31.;
   if(k==3||k==16||k==18){
     // Short combed hairs: the broad undertone persists below the pixel
     // limit while finer fibres taper out with projected footprint.
     // The loft coordinate wraps from the crown down to the chin.
     // Bend it over the shoulder and part the hair above each eye.
     vec2 strand=vec2(p.y*1637.+abs(p.x)*647.,p.z*414.-p.y*381.);
     if(k==16){
       float k0=uvLife.x,j=uvLife.y;
       float head=smoothstep(15.,21.,j);
       float curl=sin(16.*k0+.86*j)+.54*cos(7.9*k0+.62*j);
       float orbit=length((p.zy-vec2(.285,.311))*vec2(53.,78.));
       float shift=21.*exp(-orbit*orbit)*smoothstep(.29,.46,k0);
       float sweep=26.*smoothstep(3.,14.,j)*(1.-smoothstep(14.,21.,j));
       float temple=25.*head*smoothstep(18.,24.,j)*(1.-k0);
       float nap=4.*N(p.zy*41.+p.x*12.)+2.1*N(p.xy*86.+p.z*25.);
       strand=vec2(k0*461.+sweep+temple+shift+4.823*curl+nap,322.*p.z+3.81*j+p.x*212.);
     }else if(k==18){
       strand=vec2(uvLife.x*79.+uvLife.y*9.3-1.32*sin(uvLife.y*24.+p.x*26.)+2.61*N(p.zy*63.),uvLife.y*67.+p.x*126.);
     }else if(p.y<.115){
       strand=vec2(1920.*p.z+539.*abs(p.x)+144.*p.y,p.y*344.+p.z*56.);
     }
     strand+=.93*vec2(N(strand*.075),N(strand.yx*.051));
     float a=1.-smoothstep(.64,2.4,fwidth(strand.x));
     float s=textureLod(grain,(strand+.52*N(strand*.22))/256.,0.).r;
     float clump=N(strand*vec2(.462,.845)+.264*sin(strand.yx*.105));
     float coatFine=N(strand*vec2(1.7,1.41)+vec2(18.,72.));
     // Three different scales keep individual hairs legible while the
     // guard coat and undercoat read together from across the shop.
     vec3 hairP=p*vec3(2317.,2213.,1677.);
     vec2 shortHair=hairP.xy*.852+vec2(.24,.183)*hairP.z;
     float salt=textureLod(grain,shortHair/256.,0.).r;
     float broad=N(p.zy*157.+p.x*69.);
     float mottling=(N((p.xy+p.z*.76)*581.)+N((p.yz+p.x*.26)*917.))*.5;
     float fibre=a*.364*(s-.5)+.067*(broad-.5)+.112*(clump-.5)+.19*(mottling-.5)+.296*(coatFine-.5)
         +.141*(salt-.5)*smoothstep(.1,.91,a);
     albedo*=1.+fibre*(k==18?.68:.872);
     albedo+=vec3(.021,.019,.018)*a*(salt-.457);
     // Short pale hairs along the cheek, throat and forechest.
     if(k==16){
       float bib=length((p.yz-vec2(.223,.258))*vec2(10.5,20.));
       float v=exp(-bib*bib)*(1.-smoothstep(.014,.057,abs(p.x)));
       albedo+=vec3(.187,.135,.091)*v*(.5+.89*coatFine);
       // The breastbone and the tendons above each elbow catch the door light.
       float brisket=length((p.yz-vec2(.16,.229))*vec2(13.5,17.));
       float tendon=exp(-brisket*brisket)*exp(-pow(37.*abs(abs(p.x)-.04),2.));
       albedo+=vec3(.173,.129,.091)*tendon*(.62+.847*broad);
       float dewlap=length((p.yz-vec2(.202,.24))*vec2(57.,32.));
       albedo*=1.-.267*exp(-dewlap*dewlap)*smoothstep(.02,.052,abs(p.x));
       float tuck=length((p.yz-vec2(.162,.233))*vec2(11.2,17.3));
       albedo*=1.-.245*exp(-tuck*tuck)*smoothstep(.012,.038,abs(p.x));
     }
     if(k==18)albedo*=.957+.043*smoothstep(.032,.076,abs(p.x));
     if(k==16&&p.z>.249){
       // The lower lip follows the actual surface instead of a separate
       // outline. A tiny darker crescent contours each eye socket.
       float lip=.267-.0054*sin(clamp((p.z-.287)*33.6,0.,3.141))+.002*cos(p.z*172.);
       float cover=smoothstep(.282,.302,p.z)*(1.-smoothstep(.361,.369,p.z));
       albedo=mix(albedo,vec3(.068,.048,.038),.93*cover*(1.-smoothstep(.00105,.00257,abs(lip-p.y))));
       albedo*=.86+.14*smoothstep(.251,.269,p.y);
       float eyeLine=length((p.zy-vec2(.278,.289))*vec2(114.,63.));
       float tawny=length((p.zy-vec2(.295,.288))*vec2(54.,126.));
       albedo*=1.-.32*exp(-eyeLine*eyeLine)*smoothstep(.031,.046,abs(p.x));
       albedo+=vec3(.228,.183,.162)*exp(-tawny*tawny)*(.43+.752*broad);
       float brow=length((p.zy-vec2(.281,.313))*vec2(.765,1.12));
       albedo*=.765+.235*smoothstep(.008,.021,brow);
       float snout=smoothstep(.306,.344,p.z)*(1.-smoothstep(.365,.38,p.z));
       float fleck=smoothstep(.249,.271,p.y)*(1.-smoothstep(.269,.286,p.y));
       vec2 pore=vec2(p.z*232.+p.y*113.,p.y*269.);
       float spots=smoothstep(.69,.957,N(pore+vec2(.6,.4)));
       albedo+=snout*fleck*(vec3(.132,.108,.078)+vec3(.28)*a*(s-.38));
       albedo*=1.-snout*(.51*spots+.037)*(1.-smoothstep(.285,.297,p.y));
       // Very small pale guard hairs at the raised inner brow.
       float arch=length((vec2(abs(p.x),p.y)-vec2(.032,.329))*vec2(.74,1.2));
       albedo+=vec3(.16,.125,.086)*(1.-smoothstep(.002,.009,arch))*(.37+.73*s)*smoothstep(.274,.287,p.z);
     }
     albedo*=.857+.143*smoothstep(.006,.092,p.y);
     gleam=.062+.037*broad+.194*a*(s-.5)+.11*(clump-.5)+.118*(mottling-.5);
     gleam=max(0.,gleam);
     n=normalize(n+.092*vec3(mottling-.5,(s-.5)*a,clump-.5));
     power=23.+10.*clump;
   }
   if(k==1){
     gleam=.172;power=96.;
     albedo*=.824+.33*N(uvLife*vec2(133.,72.));
   }
   if(k==17){
      // Pebbled nose leather with tiny, irregular pits and a moist cap.
      vec2 q=vec2(p.x,p.y-.83*p.z)*1747.;
      float pep=N(q+1.7*vec2(N(q*.45),N(q.yx*.43)));
      float grainy=N(p.xy*1054.+p.z*662.);
      albedo*=.411+.491*pep+.407*grainy;
      gleam=.12+.24*pep;power=92.;
      n=normalize(n+vec3(.16*(pep-.5),.128*(grainy-.5),.029*(grainy-pep)));
   }
   if(k==6){gleam=.464;power=52.;}
   float wd=max(0.,dot(n,key)),fd=max(0.,dot(n,fill));
   vec3 room=vec3(.45,.44,.421)+vec3(.716,.722,.747)*win*wd+
      vec3(.349,.306,.258)*fd+vec3(.106,.105,.106)*n.y;
   float hi=pow(max(0.,dot(n,normalize(V+key))),power);
   if(k==16||k==3||k==18){
     float over=pow(max(0.,dot(n,normalize(vec3(.18,.808,-.657)))),3.);
     room+=vec3(.28,.247,.173)*win*over;
     float faceLight=exp(-dot((p.zy-vec2(.289,.307))*vec2(7.8,14.),
         (p.zy-vec2(.289,.307))*vec2(7.8,14.)));
     room+=vec3(.081,.09,.098)*faceLight*(.67+.33*win);
     room*=1.-.145*smoothstep(.305,.40,p.z);
     float occlusion=1.-smoothstep(.0,.034,length(vec2(p.y-.239,p.z-.206)));
     room*=1.-.29*occlusion;
   }
   float back=pow(max(0.,dot(n,normalize(V+fill))),power*.92);
   vec3 c=albedo*room+gleam*(win*hi*vec3(.95,.98,1.)+back*vec3(.89,.758,.508));
   c+=edge*(.023+wd*.079*win)*vec3(1.,.771,.561);
   if(k==3||k==16||k==18){
      // Broad window sheen and shading beneath the jaw, ears and belly.
      float rim=pow(max(0.,dot(normalize(V+normalize(vec3(-.12,.36,-.81))),n)),21.);
      float fuzz=N(vec2(p.x*417.+p.z*221.,p.y*549.-p.z*97.));
      c+=vec3(.068,.062,.058)*win*rim*(.26+1.24*fuzz);
      vec3 window=normalize(vec3(-.533,.32,-.85));
      float sheen=pow(max(0.,dot(n,normalize(V+window))),10.);
      c+=vec3(.081,.082,.091)*win*sheen*(.6+.71*fuzz);
      if(k==3||k==16){
        float cheek=length((p.yz-vec2(.246,.216))*vec2(.81,1.17));
        c*=1.-.424*(1.-smoothstep(.017,.072,cheek))*smoothstep(.014,.072,abs(p.x));
      }
      float throat=smoothstep(.207,.253,p.y)*(1.-smoothstep(.273,.307,p.y));
      c*=1.-.223*throat*smoothstep(.211,.274,p.z)*(1.-smoothstep(.264,.307,p.z));
      c*=.73+.27*smoothstep(-.86,.16,n.y);
   }
   if(k==17){
     vec3 R=reflect(-V,n);
     float sky=smoothstep(.03,.586,R.y);
     c+=vec3(.134,.139,.155)*sky*(.28+.72*win)*(.58+.75*N(p.xy*1824.));
     c+=vec3(.135,.155,.171)*smoothstep(.882,.991,dot(R,normalize(vec3(.24,.73,.57))));
   }
   if(k==19){
     float rough=N(p.zy*2318.+p.x*1141.);
     c*=.84+.253*rough;
     c+=smoothstep(.09,.71,uvLife.y)*vec3(.14,.098,.063)*rough;
   }
   if(k==20){
     float leather=N(uvLife*vec2(418.,28.));
     c*=.77+.47*leather;
     c+=vec3(.052,.047,.043)*pow(max(0.,dot(n,normalize(V+fill))),13.);
   }
   if(k==21){
     float brushing=N(p.xy*vec2(756.,2849.));
     vec3 R=reflect(-V,n);
     c=vec3(.714,.493,.235)*(.71+.17*R.y+.15*brushing+.109*win);
     float shine=smoothstep(.315,.93,R.y);
     c+=shine*vec3(.171,.167,.137);
   }
   if(k==6){
     // Brass picks up separate bands of floor, window and lintel.
     vec3 R=reflect(-V,n);
     float bar=smoothstep(.03,.169,R.y)*(1.-smoothstep(.487,.696,R.y));
     c*=.617+.471*bar;
     c+=vec3(.409,.358,.231)*bar*win;
   }
   if(k==4){
     // The eyelids crop one dark brown iris. The pupil, reflection of
     // the shop windows and wet lower rim share its corneal surface.
     vec2 e=uvLife;
     vec2 d=vec2((e.x+.113)*1.35,e.y-.049);
     float r=length(d);
     float fiber=N(vec2(atan(d.y,d.x)*34.,r*5.));
     float iris=smoothstep(.583,.728,r)*(1.-smoothstep(.923,1.136,r));
     vec3 irisCol=vec3(.348,.169,.079)*(.59+.58*fiber)*(.916-.54*e.y);
     c=mix(vec3(.042,.026,.023),irisCol,iris*.854);
     c*=1.-.71*smoothstep(.168,1.03,e.y);
     float upper=smoothstep(-.42,.494,d.y)*(1.-smoothstep(.921,1.13,length(e)));
     c+=vec3(.089,.108,.129)*upper*(.271+.66*win);
     vec2 g=vec2((d.x-.027)*sign(p.x),d.y);
     g.x+=.174*(g.y-.23);
     vec2 w=abs(g-vec2(.21,.273));
     float box=(1.-smoothstep(.243,.306,w.x))*(1.-smoothstep(.182,.244,w.y));
     float bars=smoothstep(.009,.062,abs(g.x-.24));
     float spark=1.-smoothstep(.056,.171,length(g-vec2(.033,.268)));
     float dot2=1.-smoothstep(.058,.128,length(g-vec2(-.42,.118)));
     float rim=1.-smoothstep(.025,.11,abs(length(e)-.935));
     c+=vec3(.86,.921,1.)*(.22+.78*win)*(.243*box*bars+.676*spark+.198*dot2);
     c+=vec3(.174,.14,.116)*rim*smoothstep(.38,.91,-e.y);
   }
   // Softer overhead light on the top of the crown.
   if(k==3||k==16||k==18){
     float l=dot(c,vec3(.239,.612,.149));
     c=mix(c,vec3(l),.16)+.022*l*vec3(1.33,1.06,.89);
     float highlight=smoothstep(.56,.906,c.r);
     c*=1.-.124*highlight;
     // Light bouncing off the wood and an attenuated sky reflection.
     float sky=pow(max(0.,dot(n,normalize(V+vec3(.37,.736,-.781)))),8.);
     c+=vec3(.054,.068,.081)*win*sky;
     if(k==16){
       float flank=1.-smoothstep(.051,.173,p.z);
       float tanLine=length((p.yz-vec2(.178,.022))*vec2(20.,9.1));
       c*=1.-.204*exp(-tanLine*tanLine)*smoothstep(.033,.067,abs(p.x));
       c*=1.-.102*flank;
     }
   }
   gl_FragColor=vec4(c,1.);
 }`;
 // Project the body and four feet onto the mat. Keep the contact patches
 // on the ground even as a paw lifts or the dog stretches.
 const spots=Array.from({length:4},()=>v());
 const shadePlane=new T.Mesh(new T.PlaneGeometry(.85,1.28),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{feet:uniform(spots),standing:uniform(0)},
   vertexShader:`varying vec2 P;void main(){
     P=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec2 P;uniform vec3 feet[4];uniform float standing;
     float oval(vec2 p,vec2 r){p/=r;return exp(-dot(p,p));}
     void main(){
       vec2 q=vec2(P.x,-P.y);
       float a=.325*oval(q,vec2(.131,.341))+.236*oval(q+vec2(.066,.022),vec2(.193,.292));
       a+=.117*oval(q-vec2(-.113,.236),vec2(.102,.196));
       a+=(1.-standing)*.617*oval(q,vec2(.089,.261));
       a+=.143*oval(q-vec2(0.,.229),vec2(.107,.154));
       for(int i=0;i<4;i++){
         vec2 k=q-feet[i].xz;
         float contact=1.-smoothstep(.0001,.023,feet[i].y);
         a+=(.443-8.*feet[i].y)*oval(k,vec2(.042,.057));
         a+=.784*contact*oval(k-vec2(0.,.01),vec2(.022,.03));
       }
       gl_FragColor=vec4(.042,.026,.017,min(.924,a));
     }`
 }));
 shadePlane.rotation.x=-PI/2;shadePlane.position.y=-.00036;shadePlane.renderOrder=1;
 shadePlane.userData.noBake=true;root.add(shadePlane);

 // The two-link solver bends the leg in its sagittal plane. Solve for
 // the paw first, so toes stay down during the stance phase of a step.
 const pose=(joint,point,angle,old)=>bend(dog.set(joint),point,angle,old);
 const flex=(id,a,b,p,q)=>{
   const y=b[1]-a[1],z=b[2]-a[2],dy=q[1]-p[1],dz=q[2]-p[2];
   pose(id,p,[atan2(y*dz-z*dy,y*dy+z*dz),0,0],a)
 };
 function step(leg,i,walk,dy){
   const {front,s,A,B,C,upper,lower,paw}=leg;
   const stride=.266,sw=walk.distance/stride+(s<0?.5:0)+(front?0:.211);
   const phase=sw-Math.floor(sw),swing=clamp((phase-.586)/.414);
   const lift=sin(PI*swing)*walk.moving;
   const planted=d=>{
     const q=shopDogTrack(d);
     const tx=q.x+cos(q.angle)*C[0]+sin(q.angle)*C[2]-walk.x;
     const tz=q.z-sin(q.angle)*C[0]+cos(q.angle)*C[2]-walk.z;
     return [cos(walk.angle)*tx-sin(walk.angle)*tz,sin(walk.angle)*tx+cos(walk.angle)*tz]
   };
   const d=walk.distance+(.293-phase)*stride;
   const a=planted(d),b=planted(d+stride);
   const stand=front?walk.front:walk.back,h=ease(0,1,swing);
   const dx=clamp(mix(a[0],b[0],h)-C[0],-.019,.019);
   const dz=clamp(mix(a[1],b[1],h)-C[2],-.071,.065);
   const p=add(A,[0,dy,0]);
   const r=[C[0]+walk.moving*dx+s*.008*(1-stand),C[1]+.031*lift+.00029,
        C[2]+walk.moving*dz+(front?.09:.026)*(1-stand)];
   const l1=Math.hypot(...sub(B,A)),l2=Math.hypot(...sub(C,B));
   const ny=r[1]-p[1],nz=r[2]-p[2],l=Math.hypot(ny,nz);
   const j=(l*l+l1*l1-l2*l2)/(2*l*l);
   const k=Math.sqrt(max(0,l1*l1/(l*l)-j*j))*(front?1:-1);
   const q=[B[0]+.55*(r[0]-C[0]),p[1]+ny*j-nz*k,p[2]+nz*j+ny*k];
   flex(upper,A,B,p,q);flex(lower,B,C,q,r);
   pose(paw,r,[.31*lift*cos(PI*swing),s*.115+walk.moving*dx*5,0],C);
   spots[i].set(r[0],lift*.031,r[2]+.018)
 }
 // No perpetual trot. Watch the window, respond to a greeting, walk
 // across the mat, sniff, then circle round and settle back down.
 let start=-100,last=-100,watch=0,extra=-100;
 const target=[0,.22,0],camera={pull:0,sniff:0,turn:0};
 const settle=()=>{start=extra=last=-100};
 const hello=t=>{
   if(t<start||t-start>=9.14)start=t;
   extra=t
 };
 function animate(t,st){
   const [x,z]=st.free?village.tea.local(st.free[0],st.free[2]):[0,12];
   root.visible=!st.special&&z<5.32&&abs(x)<4.4&&z>-10.1;
   if(!root.visible)return;
   if(t<start){extra=-100;start=-100}
   const cut=last<0||last>t||t-last>.66;
   const dt=clamp(t-last,0,.167);last=t;
   const w=shopDogWalk(t-start);
   const age=t-start;
   const active=ease(.02,1.55,age)*(1-ease(8.07,9.28,age));
   const portrait=st.dogView&&st.dogAngle===1;
   const close=st.dogView&&st.dogAngle===2;
   if(portrait||close)w.front=w.back=1;
   camera.pull=active;
   camera.sniff=ease(2.32,3.42,age)*(1-ease(4.16,5.32,age));
   camera.turn=ease(4.36,5.41,age)*(1-ease(6.06,7.22,age));
   const {angle,distance,front,back,moving,listen}=w;
   const attention=ease(0,.23,t-extra)*(1-ease(.44,1.856,t-extra));
   root.position.set(w.x,.0184,w.z);root.rotation.y=angle;
   const phase=distance/.266*TAU;
   const breath=sin(t*3.03+.32*sin(t*.31));
   const rise=(-.058*(1-front)+.0028*breath+.0043*moving*sin(phase*2));
   const sit=-.068*(1-back)+.00125*breath-.0041*moving*sin(phase*2-.18);
   pose(chest,add(bust,[0,rise,0]),[0,.022*sin(phase)*moving,.033*sin(phase)*moving],bust);
   pose(pelvis,add(hip,[0,sit,0]),[0,-.041*sin(phase)*moving,-.054*sin(phase)*moving],hip);
   shadePlane.material.uniforms.standing.value=front;
   for(let j=0;j<4;j++)step(legs[j],j,w,legs[j].front?rise:sit);
   // The dolly withdraws as he comes over. Look toward the lens.
   const facing=atan2(x-w.x-.469*active,z-w.z-.132*active)-angle;
   const visitor=clamp(atan2(sin(facing),cos(facing)),-.983,.983);
   const interest=(1-ease(1.09,2.97,Math.hypot(x-w.x,z-w.z)))*.44*(1-front);
   const approach=max(st.dogView?0:interest,listen,attention*.62);
   // Let the eye follow first. The neck follows on a slower time scale.
   const rest=close?-.878:portrait?-.838*(1-active):.253*(1-front);
   const look=mix(rest-.093*moving+.049*sin(t*1.11),visitor,approach);
   watch=cut?look:mix(watch,look,1-exp(-10.7*dt));
   const tilt=(.137*listen+.11*attention)*sin(t*2.73)+.045*sin(t*1.18);
   const sniff=ease(2.69,3.01,t-start)*(1-ease(3.35,3.83,t-start));
   const lean=.112*(1-front)+.051+(portrait?-.003*(1-active):close?.083:0)+.025*sin(t*1.72)+.027*sin(phase*2+.55)*moving-.11*approach+.189*sniff+.037*sniff*sin(t*21);
   const h=add(pivot,[.021*sin(watch),rise+.012+.01*front+(portrait?.039*(1-active):0)+.011*attention-.019*sniff,
      .011*(1-front)-.008*front+.014*sniff]);
   const hMat=pose(head,h,[lean,watch,tilt],pivot);
   const neckPoint=[0,.247,.19];
   const nMat=pose(neck,add(neckPoint,[h[0]*.37,rise+.008+.004*attention+(portrait?.006*(1-active):0),0]),[lean*.096,watch*.182,tilt*.53],neckPoint);
   pose(disc,hook,[.011+.133*sin(phase-.5)*moving,(portrait?.464:.072)+.182*sin(t*2.44+.08),.26*sin(t*4.4)*moving],hook).premultiply(nMat);
   const blinkAt=t=>pow(max(0,cos(t)),422);
   const open=1-.974*max(blinkAt(1.71*t+.71*sin(.574*t)+.699),blinkAt(1.019*t+1.33));
   for(const {lid,C} of eyes)bend(dog.set(lid),C,[0,0,0],C,[1,open,1]).premultiply(hMat);
   for(const {ear,s} of ears){
     const base=[s*.052,.329,.21],swing=.138*sin(phase*2+.38*s)*moving+.054*attention*sin(13*t);
     pose(ear,base,[-.73*lean+swing,-.213*watch-s*.048,-.59*tilt+s*(.011+.059*attention+.366*abs(swing))],base).premultiply(hMat)
   }
   // Accumulate rotations down the tail so the successive rings meet.
   const strength=max(w.wag,attention);
   let parent=dog.set(pelvis);
   for(let j=0;j<tail.length;j++){
     const anchor=[0,caudal[j][1],caudal[j][0]];
     const amp=(.016+.128*strength+.026*moving);
     const swing=amp*mix(sin(t*3.41-j*.61),sin(t*14.6-j*.61),ease(.0,.172,strength));
     const down=j===0?-.584+.367*strength+.084*front:j<3?.082:.119;
     parent=pose(tail[j],anchor,[down,swing+.049*(1-front),0],anchor).premultiply(parent)
   }
   const aim=close?.249:st.dogView?mix(.079,.064,active):.09;
   target[0]=w.x+sin(angle)*aim;
   target[1]=close?.309:mix(portrait?.213:.196,.172+.041*front,active)+.038*camera.sniff;
   target[2]=w.z+cos(angle)*aim-(close?.058:0)
 }
 animations.push(animate);
 return {hello,settle,target,root,camera}
}
