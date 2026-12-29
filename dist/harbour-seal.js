// Rest pose faces local +Z. The profile describes one continuous surface
// from the hind flippers, through the neck, to the split muzzle.
function harbourSeal(decor,U,animations,level,x,z,phase){
 const {Shape,add,mul,cross,unit,spline,bend,pelt,wet,eye,matte}=Life;
 const animal=new Shape(),r=habitatRandom(3409+phase),head=animal.bone(),tail=animal.bone();
 const spine=[
   // Z, half breadth, centre height, half depth
   [-1.32,.036,-.37,.044],[-1.18,.112,-.285,.113],[-.98,.181,-.228,.169],
   [-.71,.226,-.198,.221],[-.48,.215,-.179,.203],[-.31,.178,-.113,.176],
   [-.215,.135,-.039,.141],[-.155,.117,.022,.121],[-.108,.114,.072,.112],
   [-.067,.123,.099,.111],[-.021,.125,.11,.107],[.024,.114,.11,.098],
   [.055,.103,.107,.089],[.078,.092,.103,.078],[.096,.078,.096,.065],
   [.115,.066,.091,.054],[.131,.061,.088,.048],[.15,.055,.087,.043],
   [.163,.044,.088,.037],[.171,.029,.094,.028],[.175,.011,.097,.012],
   [.176,.0001,.098,.0001]
 ];
 const slate=phase?0x554f49:0x504d47,throat=0x9f9583;
 const bell=(u,w)=>exp(-(u*u)/(w*w));
 const bones=(z)=>z<-.35?[0,tail,1-ease(-1.12,-.36,z)]:[0,head,ease(-.29,-.069,z)];
 animal.grid(112,172,(u,t)=>{
   const [zz,w,h,b]=spline(spine,t);
   const a=u*TAU,n=cos(a),c=sin(a);
   let X=w*n,Y=h+c*b,Z=zz;
   const cheek=bell(zz-.094,.052)*bell(c+.22,.49);
   const socket=bell(zz-.086,.03)*bell(c-.435,.245);
   X*=1+.088*cheek-.037*socket;
   const bridge=bell(zz-.111,.055)*bell(n,.43)*max(0,c);
   Y+=.013*bridge-.005*socket;
   const pads=bell(zz-.149,.035)*bell(c,.7);
   X*=1+.175*pads;
   Y+=.004*pads*n*n;
   Z+=.005*bell(zz-.164,.018)*abs(n)-.004*bell(X,.007)*pads;
   Y+=.004*sin(zz*122+.98*c)*bell(zz+.165,.072)*min(0,c);
   const crease=.083-.016*pow(clamp(abs(X)/.063),.71);
   Z-=.0022*bell(Y-crease,.0026)*ease(.115,.14,Z);
   const underside=clamp(.43-.62*c);
   let color=blend(slate,throat,underside*.83);
   color=blend(color,0x948875,.23*ease(-.21,.014,Z));
   color=blend(color,0xb4a690,.68*ease(.082,.156,Z));
   color=shade(color,1-.59*socket-.29*bridge-.28*bell(zz-.123,.018)*bell(n,.36));
   return {p:[X,Y,Z],c:color,bones:bones(zz)}
 },slate,pelt);
 const eyes=[],front=[],nostrils=[],whiskers=[];
 for(const s of [-1,1]){
   animal.use(head);
   // Deep-set eyes sit in slanted orbits, with a narrow wet lower lid.
   const axis=unit([s*.623,.39,.761]),across=unit(cross(Life.Y,axis)),vertical=cross(axis,across);
   const center=[s*.064,.138,.0883];
   const lens=(u,v,w)=>add(center,add(mul(across,u),add(mul(vertical,v),mul(axis,w))));
   const orbit=(a,d,h)=>lens(.0258*cos(a)*d,.0155*sin(a)*d+.0027*s*cos(a),h);
   animal.grid(48,6,(u,t)=>{
     const a=u*TAU;
     return {p:orbit(a,.94+t*.49,-.0006-.009*t*t),c:blend(0x382e27,0x75685a,t)}
   },0x443c35,pelt);
   const lid=animal.bone();animal.use(lid);eyes.push({id:lid,center,vertical});
   animal.grid(44,14,(u,t)=>{
     const a=u*TAU;
     return {p:orbit(a,t,.0089*sqrtOne(t)),c:blend(0x120f0e,0x322720,ease(.42,.75,t)*(1-ease(.77,.97,t)))}
   },0x1a1210,eye);
   for(const k of [-1,1]){
     const arc=Array.from({length:17},(_,j)=>orbit(k*PI*j/16,1,.0001));
     animal.tube(arc,k===1?.0025:.0019,k===1?0x271e1b:0x786357,wet,7,25)
   }
   animal.use(head);
   // The ear is a recessed opening, without an external pinna.
   animal.ell([s*.121,.128,-.053],[.0027,.006,.004],0x3b332d,matte,10,7);
   // The nostrils sit on a flattened, dark muzzle.
   animal.ell([s*.0092,.117,.166],[.0145,.018,.0095],0x514943,pelt,26,15,[.36,s*.22,-.4*s]);
   // A curved V, narrow at the bottom, opens briefly on a breath.
   const nose=animal.bone();animal.use(nose);nostrils.push([nose,s]);
   animal.grid(26,16,(u,t)=>{
     const a=u*TAU,rad=.0061*pow(max(.00001,sin(t*PI)),.55);
     return {p:[s*(.004+.012*t*t+rad*cos(a)),.105+t*.026+.0017*cos(a),.176-.008*t*t+rad*sin(a)],
       c:blend(0x161514,0x423833,.27+.27*sin(a))}
   },0x25221f,wet);
   const whisk=animal.bone();animal.use(whisk);whiskers.push([whisk,s]);
   for(let row=0;row<5;row++)for(let j=0;j<6;j++){
     const k=j/5,y=.087+.0058*row-.006*k,l=r(.057,.12)*(.84+.28*k);
     const root=[s*(.012+.008*j+.0016*(row%2)),y,.174-.016*k*k-.0021*abs(row-2)];
     const tip=[s*(.045+l),y-.096+.013*row+r(-.017,.014),.174+l*(.57-.58*k)+r(.0,.014)];
     animal.ell(root,[.00165,.00149,.00161],0x46362c,matte,6,4);
     const arc=[root,add(root,[s*l*.32,.005,.02]),[(root[0]+tip[0]*1.7)/2.7,.65*y+.35*tip[1]+.01,.45*root[2]+.55*tip[2]+.013],tip];
     animal.tube(arc,t=>.00078*(1-.91*t),row<1?0x8b7963:shade(0xd7cbb6,r(.64,1.04)),matte,4,11)
   }
   for(let j=0;j<3;j++)animal.tube([[s*.041,.173,.088],[s*.048,.201,.113],[s*(.052+j*.008),.218+.005*j,.122]],t=>.00062*(1-.89*t),0xa89d8a,matte,4,7);
   // Short foreflippers turn out to steer and retract along the torso.
   const joint=animal.bone();animal.use(joint);front.push([joint,s]);
   animal.grid(26,14,(u,t)=>{
     const a=u*TAU,fin=pow(max(.0001,sin(PI*t)),.39);
     return [s*(.14+.19*t+.035*fin*cos(a)),-.205+.035*sin(a)*fin-.075*t,-.32-.223*t+.057*cos(a)*fin]
   },0x4c463c,pelt);
   animal.use(tail);
   animal.grid(24,13,(u,t)=>{
     const w=pow(max(.001,sin(PI*t)),.48);
     return [s*(.027+.066*t+.067*w*cos(u*TAU)),-.359-.077*t+.026*w*sin(u*TAU),-1.255-.282*t]
   },0x433e35,pelt)
 }
 function sqrtOne(t){return Math.sqrt(max(0,1-t*t))}
 animal.use(head);
 animal.tube([[0,.111,.176],[0,.098,.176],[0,.088,.175]],.00145,0x413129,matte,5);
 const mesh=animal.build(decor,U,{pelt:true,level,bounds:new T.Sphere(v(0,-.25,-.54),1.5)});
 const wake=U.sealWake.value[phase?1:0],trail=U.sealTrack.value[phase?1:0];
 const pivot=[0,.081,-.076];
 animations.push(t=>{
   const u=t+phase,w=.513*u,cycle=(u+1.4)%12;
   const dip=ease(7.02,8.49,cycle)*(1-ease(10.11,11.84,cycle));
   const look=ease(.96,3.82,cycle)*(1-ease(5.55,7.14,cycle));
   const breathe=pow(max(0,sin(2.14*u+.64)),4);
   const yaw=1.52+.38*sin(w+.71)+.19*sin(.72*u);
   const elevation=-.089+.009*sin(2.24*u)+.007*cos(1.41*u)+.018*breathe+.047*look;
   const y=level+elevation-dip*.67;
   mesh.position.set(x+.424*sin(w)-.091*cos(1.09*u),y,z+.24*cos(w-.36));
   mesh.rotation.set(.51*dip-.038+.035*sin(1.6*u),yaw,.07*sin(1.84*u+.72),'YXZ');
   const turn=-.23*sin(w+.2)+.28*cos(1.45*u)+.18*sin(.94*u+1);
   bend(animal.set(head),pivot,[-.037-.544*look-.096*breathe+.28*dip,turn,.097*sin(1.92*u)]);
   const skull=animal.set(head);
   bend(animal.set(tail),[0,-.19,-.63],[.16*sin(2.6*u)-.42*dip,.21*sin(2.72*u-.96),0]);
   const close=1-.938*pow(max(0,cos(1.63*u-1.96)),119);
   for(const {id,center,vertical:n} of eyes){
     // Compress the aperture along the eyelid axis, not world Y.
     const m=animal.set(id),k=1-close;
     m.makeBasis(...[Life.X,Life.Y,Life.Z].map((a,j)=>v(...add(a,mul(n,-k*n[j])))));
     m.setPosition(v(...center).sub(v(...center).applyMatrix4(m))).premultiply(skull)
   }
   for(const [id,s] of nostrils)bend(animal.set(id),[s*.008,.113,.171],[0,.051*s*breathe,0],undefined,[.83+.22*breathe,1,1]).premultiply(skull);
   for(const [id,s] of whiskers)bend(animal.set(id),[s*.029,.098,.167],[.045*sin(3.18*u)+.12*dip,.073*s*cos(2.64*u),s*.053*sin(2.23*u)]).premultiply(skull);
   for(const [id,s] of front)bend(animal.set(id),[s*.148,-.161,-.32],[.39*sin(3*u+s),s*.17*sin(3*u),0]);
   const surface=1-ease(.12,.76,dip);
   // The Steveston floats follow the angle of the quay. Position and
   // velocity in the water material are always expressed in world metres.
   const a=decor.rotation.y,heading=yaw+a;
   const px=mesh.position.x,pz=mesh.position.z;
   const dx=cos(w)*.217+.10*sin(1.09*u),dz=-.123*sin(w-.36);
   wake.set(decor.position.x+px*cos(a)+pz*sin(a)-.047*sin(heading),
     decor.position.z-px*sin(a)+pz*cos(a)-.047*cos(heading),surface,.3+.7*look);
   trail.set(sin(heading),cos(heading),dx*cos(a)+dz*sin(a),-dx*sin(a)+dz*cos(a));
 });
}
