// Local +Z points to the nose. All dimensions (including the smaller
// alpine species) are in metres. These rigs use no images of animals.
function wildlifeFigure(kind,parent,U){
 const bird=kind==='jay'||kind==='heron',fibre=bird?13:Life.pelt;
 const m=new Life.Shape(),rng=habitatRandom(4741+kind.charCodeAt(0));
 const {spline,add,mul,sub,unit,bend,zero}=Life;
 function bone(){const i=m.bone();m.use(i);return i}
 function pose(i,anchor,angles,parent=null,origin=zero,scale){
   const mat=bend(m.set(i),anchor,angles,origin,scale);
   if(parent!==null)mat.premultiply(m.set(parent));
   return mat
 }
 const world=(j,p)=>transformJoint(p,m.set(j));
 // Interpolate the actual cross sections rather than ellipsoids. Blend
 // bibs, masks and flanks in the same space as the moving skeleton.
 function coat(rings,dye,tufts=0,length=.012,res=32,rows=26){
   const paint=typeof dye==='function'?dye:()=>dye;
   function sample(u,t){
     const [z,y,w,h]=spline(rings,t),a=u*TAU,x=cos(a),v=sin(a);
     const p=[w*x,y+h*v,z],c=paint(x,v,t,p);
     return {p,c:shade(c,.897+.079*v+.054*noise(21*p[2]+1.61*x,26*p[1])+.056*rng())}
   }
   m.grid(res,rows,sample,0,fibre);
   // Sparse tapered guard hairs break up the silhouette. The distant index
   // buffer contains just the connected skin, without any alpha sorting.
   for(let i=0;i<tufts;i++){
     const u=rng(),t=rng(.08,.968),a=u*TAU,{p,c}=sample(u,t);
     const n=[cos(a),sin(a),0],side=[-sin(a),cos(a),0],l=rng(.5,1.41)*length;
     const tip=add(add(p,mul(n,.415*l)),[rng(-.16,.16)*l,-.29*l,-l]);
     const b=add(p,mul(n,-.12*l)),w=l*rng(.042,.147);
     const j=m.vertex(add(b,mul(side,w)),c,fibre);
     m.vertex(sub(b,mul(side,w)),shade(c,.87),fibre);
     m.vertex(tip,shade(c,rng(.81,1.26)),fibre);
     m.indices.push(j,j+1,j+2)
   }
 }
 function eye(s,x,y,z,r,iris=0x623b20,edge=0x2a1d18,turn=.34){
   const center=[x*s,y,z],n=[s*cos(turn),0,sin(turn)],rotation=[0,-s*turn,0];
   function layer(d,w,h,l,color,mode){
     m.ell(add(center,mul(n,r*d)),[w*r,h*r,l*r],color,mode,17,11,rotation)
   }
   layer(-.24,.61,1.24,1.45,edge,fibre);
   layer(0,.617,1,1.112,0x191615,Life.rubber);
   layer(.273,.368,.829,.91,iris,Life.wet);
   layer(.445,.23,.624,.677,0x0e1011,Life.eye);
   m.ell(add(center,[s*r*.547*cos(turn),r*.344,r*(.28+.474*sin(turn))]),[r*.127,r*.152,r*.137],0xfff5cc,Life.eye,7,6)
 }
 function whiskers(s,x,y,z,length,tint,n=6){
   for(let i=0;i<n;i++){
     const a=i/n-.5,b=x*rng(.91,1.12),q=y+length*rng(-.06,.06),k=length*rng(.65,1.08);
     m.tube([[s*b,q,z],[s*(b+k*.42),q+a*k*.35,z+.087*k],[s*(b+k),q+a*k-.092*k,z-.43*k]],
       t=>max(.000028,k*.0077*(1-t)),shade(tint,rng(.77,1.12)),Life.matte,3,5)
   }
 }
 const spec={m,bone,pose,world,coat,eye,whiskers,rng,fibre};
 const rig=kind==='doe'?blackTail(spec):bird?campBird(spec,kind==='jay'):smallMammal(spec,kind);
 const mesh=m.build(parent,U,{wild:!bird,feathers:bird,distance:rig.far||14,minSize:rig.detail||.017,bounds:new T.Sphere(v(0,rig.height*.48,0),rig.radius)});
 mesh.name=kind;
 return rig
}

function blackTail({m,bone,pose,world,coat,eye,whiskers,rng,fibre}){
 const {spline,add,span,X,zero,matte}=Life;
 const fawn=0xa56e48,rust=0xad7553,buff=0xd3ac80,pale=0xf2e5ca,smoke=0x493929,dark=0x251e1c;
 const body=bone();
 coat([[-.529,.779,.001,.02],[-.484,.803,.132,.116],[-.375,.792,.189,.18],
   [-.261,.768,.193,.196],[-.123,.756,.174,.183],[.037,.733,.187,.201],
   [.177,.75,.163,.208],[.269,.768,.157,.194],[.354,.753,.114,.146],[.403,.751,.004,.027]],
 (x,h,t,p)=>{
   let c=blend(fawn,0x714734,.64*ease(.4,1,h));
   c=blend(c,buff,.54*ease(-.2,-.89,h));
   c=blend(c,pale,ease(-.772,-.976,h)*(1-ease(.15,.25,p[2])));
   return blend(c,0xe0c198,ease(-.407,-.501,p[2])*(1-ease(.034,.092,p[1]-.799)))
 },1798,.014,41,43);
 const scut=bone();
 coat([[-.21,0,.001,.001],[-.184,.002,.024,.018],[-.123,0,.044,.03],[-.05,0,.038,.037],[.019,0,.017,.011]],(x,h)=>h>-.36?0x332822:pale,346,.015);
 const neck=bone(),base=[0,.802,.264];
 coat([[-.078,-.033,.079,.066],[.015,-.025,.147,.165],[.139,-.018,.114,.15],[.311,-.004,.081,.1],[.453,.006,.067,.077],[.535,0,.065,.073],[.58,0,.018,.042]],
   (x,h,t)=>blend(blend(rust,smoke,.41*ease(.68,1,h)),pale,ease(-.59,-.974,h)*ease(.36,.66,t)),736,.013);
 const face=bone();
 coat([[-.085,0,.004,.008],[-.057,-.013,.061,.069],[.009,-.012,.084,.099],[.062,-.024,.078,.091],
  [.111,-.037,.07,.081],[.152,-.055,.059,.057],[.205,-.074,.044,.042],[.247,-.08,.046,.039],[.272,-.082,.035,.031],[.282,-.081,.002,.015]],
   (x,h,t,p)=>{
     let col=blend(rust,smoke,.62*ease(.43,.96,h));
     col=blend(col,pale,ease(-.557,-.931,h)*.91);
     col=blend(col,buff,ease(.156,.21,p[2]));
     return blend(col,pale,ease(.219,.26,p[2])*(1-ease(.04,.73,h)))
   },648,.006,38,33);
 const ears=[];
 for(const s of [-1,1]){
   m.ell([s*.067,.008,.077],[.017,.035,.042],0xc99b70,fibre,21,14,[0,-.28*s,.04]);
   m.ell([s*.072,.006,.085],[.014,.022,.033],smoke,fibre,20,13);
   eye(s,.077,.009,.087,.0158,0x533323,0x342720,.46);
   m.tube([[s*.072,.029,.071],[s*.078,.03,.082],[s*.073,.025,.104],[s*.059,.014,.132]],.0041,buff,fibre,7,9);
   m.tube([[s*.079,-.009,.092],[s*.077,-.018,.099],[s*.067,-.027,.118]],.0032,buff,fibre,6,8);
   m.tube([[s*.052,-.104,.178],[s*.042,-.102,.211],[s*.039,-.102,.258],[s*.021,-.112,.272]],.0027,dark,matte,5,8);
   whiskers(s,.039,-.089,.242,.047,buff);
   m.ell([s*.024,-.070,.268],[.017,.018,.013],0x171615,Life.rubber,16,10)
 }
 m.ell([0,-.065,.265],[.041,.023,.024],0x2e2826,Life.rubber,24,14);
 for(const s of [-1,1]){
   m.ell([s*.024,-.069,.282],[.01,.009,.006],0x111010,matte,12,9,[0,.65*s,0]);
   const joint=bone();ears.push({s,joint});
   // Concave pinna, dark outer margin, small tuft at the base.
   const profile=[[0,.019,.013],[.034,.039,.023],[.079,.054,.021],[.123,.049,.019],[.171,.026,.009],[.207,.002,.001]];
   m.grid(26,20,(u,t)=>{
     const [y,w,d]=spline(profile,t),h=cos(u*TAU),k=sin(u*TAU);
     const color=h<-.13?rust:h<.25||t>.916?smoke:h<.686||t<.33?pale:0xb99180;
     return {p:[w*k,y,d*h+.025*k*k*sin(PI*t)],c:shade(color,rng(.88,1.066))}
   },buff,fibre);
   for(let j=0;j<23;j++){
     const x=rng(-.03,.03);
     m.tube([[x,.046,.019],[x*.923,.057,.031],[x*.719,.083+rng(-.009,.021),.031]],t=>.0023*(1.01-t),pale,fibre,3,4)
   }
   m.use(face)
 }
 const jaw=bone();
 m.ell([0,-.105,.197],[.046,.028,.085],pale,fibre,21,13,[.057,0,0]);
 const legs=[];
 for(const side of [-1,1])for(const rear of [true,false]){
   const hip=[side*(rear?.096:.076),rear?.816:.787,rear?-.324:.25];
   const a=bone(),b=bone(),c=bone();
   const upper=rear?
    [[-.12,.011,.007],[-.052,.086,.057],[.047,.119,.091],[.148,.101,.083],[.22,.073,.062]]:
    [[-.103,.012,.009],[-.03,.075,.051],[.05,.073,.052],[.155,.054,.051],[.219,.041,.036]];
   const profile=[...upper,[.269,.041,.034],[.298,.038,.032],[.372,.041,.034],[.468,.024,.021],
     [.51,.029,.022],[.54,.021,.019],[.611,.018,.016],[.722,.017,.014],[.753,.023,.018],[.787,.002,.002]];
   m.grid(20,44,(u,t)=>{
     const [z,w,r]=spline(profile,t),k=cos(u*TAU);
     const dye=blend(blend(fawn,0x8f6243,ease(.09,.3,z)),0xc5996e,ease(.4,.613,z));
     const tint=blend(dye,0xe1d0ae,.61*ease(.46,.62,z)*ease(.7,-.42,k));
     return {p:[k*w,sin(u*TAU)*r,z],c:shade(tint,rng(.891,1.027)),
       bones:z<.401?[a,b,ease(.252,.317,z)]:[b,c,ease(.477,.546,z)]}
   },rust,fibre);
   const hoof=bone();
   m.tube([[0,.003,0],[0,-.042,.015]],.018,0x97694c,fibre,10,4);
   for(const h of [-1,1])m.ell([h*.011,-.049,.021],[.012,.023,.039],0x3d3330,matte,12,7,[.314,h*.109,0]);
   legs.push({hip,side,rear,a,b,c,hoof})
 }
 return {height:1.49,radius:1.43,far:23,frame({t,act,alert,run,stride,step,turn,level}){
   const graze=act*(1-alert),nod=sin(3.68*t),look=sin(t*.76);
   pose(body,[0,.006*sin(1.94*t)+.038*run*abs(sin(stride)),0],[.013*sin(t),0,.015*step*cos(stride)]);
   pose(scut,[0,.888,-.483],[-1.204+.49*alert+pow(max(0,sin(t*2.4)),24)*.72,.117*look,.26*look],body);
   pose(neck,base,[-.955+2.116*graze+.022*nod-.116*alert,.149*look+.158*turn,0],body);
   const poll=world(neck,[0,0,.532]);
   pose(face,poll,[.208+.896*graze+.038*nod-.126*alert,.249*look+.746*turn,.06*look]);
   for(const {s,joint} of ears){
     const twitch=pow(max(0,cos(3.1*t+s)),24);
     pose(joint,[s*.049,.05,-.012],[-.457-.205*graze+.176*alert+.309*twitch,s*(.64-.33*alert+.167*look),-s*(.859-.385*alert+.16*look)],face)
   }
   pose(jaw,[0,-.085,.124],[.064*graze*(1+sin(9.1*t)),0,0],face,[0,-.085,.124]);
   for(const {hip,side,rear,a,b,c,hoof} of legs){
     const A=world(body,hip),j=stride+(side>0?0:PI)+(rear?1.93:0),swing=step*sin(j);
     const x=side*(rear?.126:.12),z=hip[2]+side*.047+.218*swing+(rear?-.052:.032)+.068*graze*side;
     const D=[x,.072+clamp(level(x,z),-.14,.14)+.089*step*max(0,cos(j))**2,z];
     const C=add(D,[0,.232,(rear?-.073:.009)-swing*.061]);
     const B=limbJoint(A,C,.278,.264,[side*.15,0,rear?1:-1]);
     span(m.set(a),A,B,.286,X);
     span(m.set(b),B,C,.224,X).multiply(new T.Matrix4().makeTranslation(0,0,-.286));
     span(m.set(c),C,D,.244,X).multiply(new T.Matrix4().makeTranslation(0,0,-.51));
     pose(hoof,D,[swing*.22,.047*side,0])
   }
   return world(face,[0,-.02,.087])
 }}
}


function campBird({m,bone,pose,world,coat,eye,rng,fibre},jay){
 const {spline,span,bend,matte,rubber,X,zero}=Life;
 const ash=0x768993,slate=0x485a6d,ivory=0xe3dfd0,ink=0x151b25;
 const cobalt=0x2056a2,sky=0x3182c5,blue=0x142d56,gold=0xe8b555;
 const body=bone(),cy=jay?.102:.526;
 const base=jay?cobalt:ash;
 if(jay){
   coat([[-.103,-.027,.001,.001],[-.066,-.015,.026,.026],[-.018,-.006,.038,.041],[.014,.002,.041,.042],[.05,.015,.033,.04],[.073,.029,.015,.021],[.075,.032,.001,.001]],
   (x,h,t)=>blend(blend(0x449bd0,0x173b74,ease(-.98,.9,h)),ink,ease(.51,.91,t)),499,.0038);
 }else{
   coat([[-.33,.017,.001,.014],[-.217,.018,.084,.086],[-.041,.003,.126,.127],[.117,.003,.115,.121],[.224,-.007,.096,.109],[.254,.006,.064,.085],[.277,.03,.009,.01]],
   (x,h,t)=>blend(blend(0x303f54,ash,ease(-.98,.85,h)),0xb4b3a6,ease(.64,.986,t)),862,.018)
 }
 // Separate vanes, each with a curved leading edge and a dark rachis.
 function plume(points,width,color,ribs=false){
   m.tube(points,t=>{
     const w=width*(.21+.8*pow(max(.00001,sin(PI*t)),.614))*(1-.95*ease(.84,1,t));
     return [w,w*.288]
   },(u,t)=>shade(color,.9+.1*cos(TAU*u)+(ribs?.08*cos(68*t+1.72*cos(TAU*u)):0)),fibre,9,ribs?29:11)
 }
 const tail=bone();
 for(let k=-5;k<=5;k++){
   const a=k/5,len=1-a*a*.12;
   const path=jay?[[a*.009,0,0],[a*.017,-.019,-.078],[a*.026,-.039,-.168*len]]:[[.03*a,0,0],[.052*a,.014,-.089],[.071*a,.001,-.159*len]];
   plume(path,jay?.0077:.019,shade(jay?cobalt:slate,1.12-.23*abs(a)),jay)
 }
 const wings=[];
 for(const s of [-1,1]){
   const wing=bone();wings.push({s,wing});
   const k=jay?1:3.09;
   const P=(x,y,z)=>[s*x*k,y*k,z*k];
   m.ell(P(.026,.008,-.023),P(.018,.035,.073).map(Math.abs),base,fibre,22,18,[-.208,-s*.14,0]);
   // Primaries tuck below scalloped coverts.
   for(let j=0;j<12;j++){
     const u=j/11;
     plume([P(.028,.027-.018*u,.006),P(.04,.021-.031*u,-.044),P(.022+.007*u,-.008-.021*u,-.122+.053*u)],
        .0078*k,blend(jay?0x112445:slate,base,u*.85),jay)
   }
   for(let k0=0;k0<3;k0++)for(let j=0;j<9;j++){
     const f=j/8-.5,u=k0/3;
     const y=.012+f*.046,z=.018-.062*u;
     const w=.043-.048*f*f-.004*u;
     plume([P(w-.009,y+.013,z+.014),P(w+.002,y,z-.009),P(w+.001,y-.008,z-.036-.009*f)],
       .0067*k,shade(jay?blend(cobalt,sky,.71-u*.39):blend(slate,0x98a7ab,.74-u*.47),rng(.814,1.24)),jay)
   }
   if(!jay){
     m.ell(P(.029,.011,.046),[.021,.069,.072],0x923e29,fibre,15,11,[.25,-.43*s,0]);
     for(let j=0;j<8;j++)plume([P(.021,.028,.037),P(.032,.031,.016),P(.04,.018,-.012-j*.006)],.01,0x283846)
   }
 }
 // A continuous S-shaped neck follows a chain of local frames. The
 // horizontal hoops bend with the tangent during a fishing strike.
 const neck=[];
 if(!jay){
   for(let i=0;i<=28;i++)neck.push(bone());
   m.grid(28,28,(u,t)=>{
     const a=u*TAU,z=cos(a),x=sin(a);
     const r=.043+.035*(1-ease(.015,.49,t))+.008*ease(.82,.99,t);
     let c=blend(0xa99d92,ivory,ease(-.18,.94,z));
     c=blend(c,0x404553,ease(.53,.94,sin(t*74+abs(x)*11))*ease(.39,.89,z)*(1-ease(.47,.67,t)));
     return {p:[x*r,.56*t,z*r*1.117],c,bones:neck[Math.round(t*28)]}
   },ivory,fibre);
   m.use(body);
   for(let i=0;i<35;i++){
     const x=rng(-.044,.044);
     plume([[x,.059,.222],[x*1.2,-.021,.263],[x*1.34,rng(-.196,-.121),.211]],.012,i%4?ivory:0x48505a)
   }
 }
 const face=bone(),k=jay?1:1.864;
 const P=(x,y,z)=>[x*k,y*k,z*k];
 m.ell(P(0,0,0),P(.029,.029,.038),jay?ink:ivory,fibre,30,22,[.109,0,0]);
 if(jay){
   m.ell([0,-.018,-.004],[.029,.035,.032],ink,fibre,24,16);
   // Swept, stepped crest and quiet pale-blue forehead marks.
   for(let j=0;j<32;j++){
     const x=rng(-.019,.019),r=1-abs(x)*18;
     plume([[x,.002,rng(-.022,.012)],[x*.87,.038*r,-.017],[x*.707,rng(.054,.073)*r,rng(-.061,-.037)]],
       .009,rng()<.42?0x191f29:0x121821)
   }
 }
 for(const s of [-1,1]){
   if(!jay){
     m.tube([P(.023*s,.009,.022),P(.026*s,.011,-.002),P(.019*s,.014,-.031),P(.015*s,.006,-.058)],
       t=>.0113*(1-.7*pow(t,3)),0x273141,fibre,12,12);
     for(let j=0;j<4;j++)plume([P(.017*s,.009,-.016),P(.016*s,.011,-.045),P(.007*s,-.009-j*.006,-.124+.009*j)],.005,ink)
   }else{
     m.tube([P(.011*s,.022,.017),P(.014*s,.02,.021),P(.014*s,.014,.027)],t=>.0017*(1-t*.88),0x7aa5cb,fibre,6,6)
   }
   if(jay)eye(s,.0246,.003,.014,.00526,0x352c22,0x252329,.32);
   else{
     // Bare lore between the ochre iris and the upper mandible. Keep
     // the pupil visible just below the navy crown stripe, even in profile.
     m.ell(P(.0238*s,.001,.021),P(.0044,.0045,.011),0xab9858,matte,13,8,[0,-s*.6,0]);
     eye(s,.0274*k,.0024*k,.013*k,.00562*k,0xf9c956,0xac8b47,.29)
   }
 }
 function bill(lower){
   const len=jay?.065:.127;
   const c=jay?lower?0x27292f:0x17191c:lower?0xebba65:0xc98a37;
   const pts=[P(0,-.006,.021),P(0,lower?-.008:-.002,.036),P(0,lower?-.009:-.004,len*.714),P(0,-.009,len)];
   m.tube(pts,t=>[(.01-.00991*t)*k,(lower?.0046:.0064)*k*(1-.98*t)],c,rubber,14,12);
   if(!lower)for(const s of [-1,1])m.ell(P(s*.0064,.0005,.036),P(.0011,.0012,.0041),ink,matte,8,5)
 }
 bill(false);const jaw=bone();bill(true);
 const legs=[];
 for(const s of [-1,1]){
   const thigh=bone(),l=jay?.043:.223,tone=jay?0x342f2f:0x76704b;
   m.tube([[0,0,-.007],[0,0,l]],t=>(jay?.0033:.012)*(1.25-.51*t),tone,rubber,10);
   if(!jay)m.tube([[0,0,0],[0,0,.047],[0,0,.134]],t=>.038-.021*t,0x97614a,fibre,13,7);
   const shin=bone(),h=jay?.036:.245;
   m.ell([0,0,0],[.004,.0044,.005].map(v=>v*(jay?1:3.67)),tone,rubber);
   m.tube([[0,0,0],[0,0,h]],jay?.0025:.009,tone,rubber,10);
   const foot=bone();
   for(let j=-1;j<=2;j++){
     const r=j===2?-.78:1-.23*abs(j),x=j===2?0:j*.013;
     m.tube([[0,.007,0],[.44*x,.005,.017*r],[x,.001,.032*r],[x,-.004,.033*r]].map(p=>p.map(t=>t*(jay?1:3.7))),
        t=>(jay?.0023:.009)*(1.14-.97*t),j===2?ink:tone,rubber,6,8)
   }
   legs.push({s,thigh,shin,foot,l,h})
 }
 return {bill:()=>world(face,[0,-.009*k,.127*k]),height:jay?.22:1.095,radius:jay?.38:1.35,far:jay?10:22,detail:jay?.004:.014,frame({t,act,alert,run,stride,step,turn,level}){
   const twitch=sin(4.19*t),look=sin(1.41*t),reach=act*(1-alert);
   const hop=jay?.072*step*abs(sin(stride)):0;
   const bob=(jay?.002:.007)*sin(2.39*t)+hop;
   const tilt=jay?.048*twitch+.132*reach-.242*alert:.228*reach;
   pose(body,[0,cy+bob,0],[tilt,0,.011*look]);
   pose(tail,jay?[0,-.012,-.068]:[0,.019,-.222],[.051*look+(jay?.249*reach:.056)+.281*run,0,.051*twitch],body);
   for(const {s,wing} of wings){
     const flap=run*(.6-.49*cos(16*t))+(jay?.098:.057)*reach;
     pose(wing,[.017*s,0,0],[.031*twitch,-s*flap,s*.526*flap],body,[.017*s,0,0])
   }
   let center;
   if(jay)center=world(body,[0,.055,.053]);
   else{
     const idle=[[0,.546,.192],[0,.666,.282],[0,.769,.244],[0,.912,.134],[0,1.011,.161],[0,1.037,.216]];
     const aim=[[0,-.045,-.015],[0,-.174,.035],[0,-.299,.192],[0,-.527,.354],[0,-.747,.399],[0,-.857,.406]];
     const path=idle.map(p=>p.slice());
     for(let i=0;i<path.length;i++){
       const h=i/(path.length-1);
       path[i][0]=turn*.038*h;
       path[i][1]+=aim[i][1]*reach+.127*alert*h+bob;
       path[i][2]+=aim[i][2]*reach+.037*look*h
     }
     for(let i=0;i<neck.length;i++){
       const f=i/(neck.length-1),[x,y,z]=spline(path,f),[,a,b]=spline(path,f-.011),[,c,d]=spline(path,f+.011);
       pose(neck[i],[x,y,z],[atan2(d-b,c-a),0,0],null,[0,.56*f,0])
     }
     center=path.at(-1)
   }
   const scan=jay?.52*Math.tanh(sin(2.2*t)*4):.25*look*(1-reach);
   pose(face,center,[(jay?.095+.117*twitch-.31*reach:.073+.694*reach),scan*(1-alert)+turn*.714,.038*twitch+(jay?.243*alert:0)]);
   pose(jaw,P(0,-.006,.021),[(jay?.115:.026)*reach*(1+.63*sin(23*t)),0,0],face,P(0,-.006,.021));
   for(const {s,thigh,shin,foot,l,h} of legs){
     const x=s*(jay?.014:.049),sw=s*step*sin(stride);
     const A=world(body,[x,jay?-.03:-.087,0]);
     const z=s*(jay?.006:.067)+(jay?.027:.143)*sw;
     const D=[x,(jay?hop:.078*step*max(0,s*cos(stride))**2)+level(x,z),z];
     const B=limbJoint(A,D,l,h,[.07*s,0,-1]);
     span(m.set(thigh),A,B,l,X);span(m.set(shin),B,D,h,X);
     pose(foot,D,[.052*sw,.26*s,0])
   }
   return center
 }}
}


function smallMammal({m,bone,pose,world,coat,eye,whiskers,rng,fibre},kind){
 const coon=kind==='raccoon',pika=kind==='pika';
 const {mul,add,sub,spline,span,X,matte,rubber}=Life;
 const k=coon?1:pika?.359:.853,J=(x,y,z)=>[x*k,y*k,z*k];
 const coatGrey=coon?0x796e62:pika?0x846a50:0x917f68;
 const dark=coon?0x221f21:0x453935,cream=coon?0xe4deca:0xdcbd93;
 const cocoa=coon?0x4b4035:pika?0x976b46:0x594438;
 const silver=coon?0xac9f8f:pika?0x998777:0xc6beb0;
 const scaleRings=rows=>rows.map(a=>a.map(t=>t*k));
 const body=bone(),hip=J(0,coon?.23:.158,-.138);
 coat(scaleRings([[-.273,.002,.003,.006],[-.239,.006,.094,.095],[-.176,.013,.129,.142],[-.047,0,.127,.141],[.072,-.009,.112,.127],[.142,pika?.016:0,.097,.107],[.196,.015,.074,.078],[.214,.019,.004,.004]]),
  (x,h,t,p)=>{
    let color=blend(coatGrey,silver,.16+.696*noise(p[1]*50/k,p[2]*70/k));
    if(!coon&&!pika)color=blend(color,dark,ease(.603,.838,t)*ease(-.437,.314,h));
    if(coon)color=blend(color,dark,.42*ease(.482,.997,h));
    return blend(color,coon?0x59504b:0xc5a074,ease(-.46,-.858,h))
  },pika?2571:3642,(coon?.023:pika?.012:.031)*k,48,42);
 const tail=[];
 if(!pika){
   for(let i=0;i<=24;i++)tail.push(bone());
   m.grid(24,48,(u,t)=>{
     const tip=Math.sqrt(max(0,1-pow(max(0,t-.823)/.177,2)));
     const r=k*(.039+.018*sin(PI*t))*(.042+.958*tip);
     const h=sin(u*TAU);
     let c=coon?blend(0xbba995,0x28262a,ease(-.26,.19,cos(t*TAU*5.23+.18*h))):0x655241;
     if(coon&&t>.914)c=dark;
     const q=t*24,j=Math.floor(q);
     return {p:[cos(u*TAU)*r,h*r,t*.35*k],c:shade(c,rng(.822,1.064)),bones:[tail[j],tail[min(24,j+1)],q-j]}
   },dark,fibre)
 }
 const face=bone(),fac=pika?1.121:1;
 const P=(x,y,z)=>J(x*fac,y*fac,z*fac);
 const cranium=[[-.105,-.01,.008,.015],[-.074,-.004,.077,.07],[-.022,.008,.093,.094],[.019,0,.102,.084],[.056,-.003,.081,.067],[.076,-.011,.057,.054],[.103,-.022,.045,.04],[.124,-.026,.031,.03],[.129,-.025,.012,.013]];
 if(pika)for(let p of cranium)p[0]*=.814;
 coat(cranium.map(a=>a.map(t=>t*k*fac)),
  (x,h,t,p)=>{
    const a=abs(p[0])/(k*fac),b=p[1]/(k*fac),z=p[2]/(k*fac);
    let c=blend(cocoa,coatGrey,ease(.002,.064,b));
    if(!coon&&!pika)c=blend(c,0xe1cfb1,.61*ease(.025,.048,b)*(1-ease(.063,.089,b)))
    if(coon){
      // The pale arches sit above a mask that extends down the cheeks.
      const line=.015-.686*(a-.045),stripe=1-ease(.027,.043,abs(b-line));
      c=blend(0x827767,silver,.47);
      c=blend(c,cream,ease(.017,-.009,b)*ease(-.069,-.005,z));
      c=blend(c,cream,stripe*ease(.02,.032,a)+.13*ease(.004,.058,b));
      const mask=ease(-.061,-.006,z)*ease(.103,.063,z)*ease(.039,.022,abs(b-.008+.61*(a-.054)));
      c=blend(c,0x1c1b1d,mask);
      c=blend(c,0x443833,(1-ease(.017,.028,a))*ease(.032,.081,z)*ease(.021,-.023,b));
      c=blend(c,cream,ease(.072,.096,z)*(1-ease(-.02,.008,b)))
    }else{
      c=blend(c,cream,ease(-.041,-.077,b)*.87);
      if(!pika)c=blend(c,0x39302d,.87*ease(.066,.131,z))
    }
    return c
  },1129,.0095*k,44,36);
 const ears=[];
 for(const s of [-1,1]){
   if(coon){
     m.ell(P(s*.06,.004,.054),P(.018,.026,.04),0x211f20,fibre,24,14,[.47,-s*.714,.15*s]);
     m.tube([P(s*.022,.041,.073),P(s*.042,.055,.051),P(s*.069,.042,.032),P(s*.094,.024,.007)],
       t=>.0081*k*(.14+.685*sin(PI*t)),cream,fibre,9,14)
   }
   if(pika)m.ell(P(s*.073,.021,.047),P(.013,.017,.019),0x775139,fibre,20,15,[0,-.628*s,0]);
   eye(s,(coon?.065:pika?.078:.068)*k*fac,(pika?.018:.013)*k*fac,(coon?.075:pika?.049:.059)*k*fac,
     (pika?.0142:coon?.0118:.0127)*k*fac,0x6a472a,coon?0x392822:0x392e29,coon?.89:pika?.52:.69);
   m.ell(P(s*.024,-.035,pika?.074:.102),P(.021,.019,.022),coon?cream:pika?0x9a6d46:0x574136,fibre,17,13);
   whiskers(s,.039*k*fac,-.029*k*fac,(pika?.071:.103)*k*fac,(pika?.104:.116)*k,coon?0xe4d9c7:0x463329,11);
   m.tube([P(s*.004,-.051,pika?.095:.123),P(s*.018,-.05,pika?.091:.116),P(s*.032,-.047,pika?.087:.11)],.0024*k,dark,matte,6,6)
 }
 const snout=pika?.098:.126;
 m.ell(P(0,-.024,snout),P(pika?.014:.023,.014,.015),0x242022,rubber,18,13);
 for(const s of [-1,1]){
   m.use(face);
   m.ell(P(s*.009,-.024,snout+.011),P(.006,.004,.004),0x0e0c0b,matte,10,8);
   const j=bone();
   ears.push({s,j});
   const w=coon?.034:pika?.039:.024,h=coon?.043:pika?.041:.023;
   m.ell(P(0,0,0),P(w,h,.014),pika?0xc4a17d:cream,fibre,21,18);
   m.ell(P(0,-.002,.006),P(w*.822,h*.843,.012),dark,fibre,22,17);
   m.ell(P(0,-.004,.012),P(w*.611,h*.677,.007),coon?0x625449:pika?0x87746a:0x6a5545,fibre,19,14);
   for(let i=0;i<13;i++){
     const c=rng(-.011,.011);
     m.tube([P(c,-.017,.017),P(c*.64,-.013,.019),P(c*.349,rng(-.002,.017),.021)],t=>k*.0016*(1.01-t),cream,fibre,3,4)
   }
 }
 const jaw=bone();
 m.ell(P(0,-.054,snout-.022),P(.028,.014,.028),coon?0xd4c6b2:0xaf8767,fibre,16,10);
 // A cut bundle of sedges, leaves and a small flower. It is picked up
 // from the stone and rotates with the pika's jaw, without a billboard.
 let hay;
 if(pika){
   hay=bone();
   for(let i=0;i<12;i++){
     const h=rng(.022,.066),z=rng(-.017,.012),g=rng(-.037,-.019);
     const c=[0x92a13f,0x536626,0xb19e49,0x748437][i%4];
     const points=[[g,-.012,z],[0,0,0],[h*.64,.008+.004*i*.165,z*.65],[h,rng(-.012,.02),z]];
     m.tube(points,t=>.00068-.000424*t,c,matte,5,9);
     m.tube(points.slice(2),t=>[.003*sin(t*PI)+.00013,.00032],shade(c,1.106),matte,6,8);
     if(i!==3)continue;
     const o=points.at(-1);
     for(let j=0;j<9;j++){
       const a=j*TAU/9;
       m.ell(add(o,[.0041*sin(a),.0041*cos(a),0]),[.002,.0041,.0015],0xffe2a3,matte,7,5,[0,0,-a])
     }
     m.ell(add(o,[0,0,.0016]),[.0024,.0024,.0018],0xe2a531,matte)
   }
 }
 const paws=[];
 for(const s of [-1,1])for(const rear of [true,false]){
   const upper=bone(),color=coon?0x302a25:pika?0xb79167:0x75634d;
   const lower=bone();
   const shape=rear?[[-.128,.008],[-.072,.061],[.004,.079],[.079,.063],[.13,.046],[.169,.036],[.239,.024],[.267,.013],[.28,.002]]:
     [[-.088,.003],[-.041,.036],[.014,.049],[.093,.043],[.136,.036],[.168,.033],[.228,.024],[.263,.016],[.277,.001]];
   // One unbroken coat from shoulder to paw. Both bones carry the
   // joint ring, even with the wrist folded back under the chest.
   m.grid(20,24,(u,t)=>{
     const [l,r]=spline(shape,t),a=TAU*u;
     const darken=ease(.045,.197,l),base=rear?coatGrey:blend(coatGrey,color,.32);
     return {p:J(cos(a)*r*1.11,sin(a)*r,l),c:shade(blend(base,color,darken),rng(.866,1.147)),bones:[upper,lower,ease(.103,.159,l)]}
   },color,fibre);
   const toe=bone();
   m.ell(J(0,.017,.016),J(.026,.016,.042),color,fibre,17,10);
   for(let j=-2;j<=2;j++){
     const x=j*.01,tip=.063-.006*abs(j);
     m.tube([J(x,.016,.031),J(1.132*x,.013,tip),J(1.224*x,.004,tip+.009)],
        t=>.0064*k*(1-.93*ease(.4,1,t)),coon?0x211a18:0x4f3b2d,rubber,6,5)
   }
   paws.push({s,rear,upper,lower,toe})
 }
 return {height:coon?.493:pika?.187:.529,radius:k*.891,far:coon?13:pika?7:12,detail:.011*k,frame({t,act,alert,run,stride,step,turn,level}){
   const rise=coon?0:pika?.099+.253*alert+.178*act:.101+.89*act+.461*alert;
   const lift=k*(.0037*sin(2.3*t)+run*.028*abs(sin(stride)));
   const climb=coon?.176*act-.181*alert:.006;
   pose(body,add(hip,[0,lift,0]),[climb-rise,0,.027*sin(t*1.734)],null,J(0,0,-.138));
   const gaze=turn*.684+.223*sin(t*1.86),sniff=sin(t*16.48);
   const chewing=sin(17.7*t);
   let pivot=world(body,J(0,pika?.047:.028,pika?.19:.211));
   pivot[1]+=k*(.017*alert+(pika?.002:.007)*sniff-.06*(coon?act:0));
   pose(face,pivot,[.103+.044*sniff-.27*alert+(coon?.68:pika?.112:-.15)*act,gaze,.072*sin(2.6*t)]);
   for(const {s,j} of ears){
     const flick=pow(max(0,cos(t*3.68+s)),19);
     pose(j,P(s*(pika?.081:coon?.064:.071),coon?.078:pika?.059:.064,pika?-.041:-.026),[-.218-.35*flick,s*(pika?.942:.529),-s*.466],face)
   }
   pose(jaw,P(0,-.048,snout-.039),[.046*(1+chewing)*act,0,0],face,P(0,-.048,snout-.039));
   if(pika){
     const collect=ease(.065,.42,act),mouth=world(jaw,P(0,-.044,.101));
     const bale=Life.lerp(J(.017,-.009,.372),mouth,collect);
     pose(hay,bale,[-.022,collect*gaze,.261*collect+.046*chewing])
   }else{
     const root=world(body,J(0,.022,-.231));
     const wag=.081*sin(t*2.06)+.083*run;
     const pts=[root,J(.018,.077,-.327),J(.079+wag*.42,.049,-.391),J(.188+wag,.043,-.429),J(.296+wag,.049+.072*run,-.504)];
     for(let i=0;i<tail.length;i++){
       const f=i/24,q=spline(pts,f),d=sub(spline(pts,f+.002),spline(pts,f-.002));
       q[1]+=level(q[0],q[2])*ease(.041,.39,f);
       span(m.set(tail[i]),q,add(q,d),Math.hypot(...d)).multiply(new T.Matrix4().makeTranslation(0,0,-f*.35*k))
     }
   }
   for(const {s,rear,upper,lower,toe} of paws){
     const A=world(body,J((rear?.062:.058)*s,-.017,rear?-.141:.116));
     const j=stride+s*PI/2+(rear?PI*.754:0),swing=step*sin(j);
     const z=(rear?-.147:.159)+.111*swing+.017*s,x=(rear?.074:.076)*s;
     const D=J(x,.063*step*max(0,cos(j))**2,z);D[1]+=level(D[0],D[2]);
     let lift=0;
     if(!rear){
       lift=coon?(s===1?1:.144)*act*pow(.58+.42*sin(7.18*t),2):ease(.222,.92,rise);
       const reach=coon?J(s*.043,.079,.247):world(body,J(s*.054,-.131,.131));
       D.splice(0,3,...Life.lerp(D,reach,lift))
     }
     const B=Life.lerp(A,D,.514);
     B[0]+=.018*s*k;B[1]+=k*(rear?.016:-.019);
     B[2]+=k*(rear?.052:-.041+.01*swing);
     span(m.set(upper),A,B,.131*k,X);
     span(m.set(lower),B,D,.13*k,X).multiply(new T.Matrix4().makeTranslation(0,0,-.131*k));
     pose(toe,D,[-.08*step+.77*lift,s*.101,.16*s*lift])
   }
   return pivot
 }}
}
