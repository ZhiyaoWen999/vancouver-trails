// Golden Ears, North Beach. Local coordinates are metres east and south
// of the LidarBC tile centre stored in places.js. The park map informs the
// walk. Campsite furniture and activity positions are illustrative.
async function alouetteRange({decor,U,d,ground,waterY,firTree}){
 const terrain=new Batch(),r=habitatRandom(85127);
 const rings=await Promise.all(alouetteRings.map(async a=>{
   const data=await unpack(a.grid);
   function read(x,z){
     const u=(x+a.extent)/a.step,w=(z+a.extent)/a.step;
     const i=Math.floor(u),j=Math.floor(w),ii=Math.ceil(u),jj=Math.ceil(w);
     const value=(s,t)=>data[s+t*a.count]/8;
     return mix(mix(value(i,j),value(ii,j),u-i),mix(value(i,jj),value(ii,jj),u-i),w-j)
   }
   return {...a,read}
 }));
 // Interpolate each outermost edge onto its neighbour's coarser line.
 // The 1 m trail and all map elevations keep their original samples.
 for(const [index,ring] of rings.entries()){
   const {step,inside,extent,count,read}=ring;
   for(let j=0;j<count;j++)for(let i=0;i<count;i++){
     const x=i*step-extent,z=j*step-extent,edge=max(abs(x),abs(z));
     const source=edge===extent&&rings[index+1]?rings[index+1]:ring;
     const h=source.read(x,z),ii=terrain.point([x,h,z],0x283e30);
     if(!i||!j||max(abs(x-step*.5),abs(z-step*.5))<inside)continue;
     const a=ii-count-1;
     if(max(h,...[a,a+1,ii-1].map(q=>terrain.vertices[3*q+1]))>waterY-.5)
       terrain.ix.push(a,ii-1,a+1,ii-1,ii,a+1);
     if(h<=waterY+2.4||h>970||edge>2770)continue;
     // Expose the small treeline at the water. Do not grow full tall
     // conifers twice on the GLO-30 surface model.
     if(index===0&&r()<.32||index===1&&(h<740||edge<1441)){
       const height=(index===0?r(11,38):r(11,26))*(.81+.32*noise(.07*x,.07*z));
       const span=index===0?1:edge<1450?7:edge<2140?4:3;
       for(let k=0;k<span;k++){
         const u=x+r(-.48,.48)*step,w=z+r(-.48,.48)*step,m=max(abs(u),abs(w));
         if(m>extent||m<=inside)continue;
         const b=read(u,w),size=height*r(.67,1.31);
         if(b>waterY+2.4)firTree(u,b-(index===0?2.8:size*.42),w,size,'alouette')
       }
     }
   }
 }
 for(const side of [-1,1])for(const north of [false,true])for(let i=-200;i<200;i++){
   const point=(p,k)=>{
     const s=clamp(p,-k,k);
     const [x,z]=north?[s,k*side]:[k*side,s];
     return [x,k===199?ground(x,z):rings[0].read(x,z),z]
   };
   terrain.quad(point(i,199),point(i+1,199),point(i+1,200),point(i,200),0x32452f)
 }
 const mesh=terrain.bake(decor,rangeMaterial(U,d.id)),geo=mesh.geometry;
 geo.computeVertexNormals();
 const p=geo.attributes.position,relief=new Float32Array(2*p.count);
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),h=p.getY(i);
   let shadow=0,curvature=0;
   const ring=rings.find(a=>max(abs(x),abs(z))<=a.extent);
   for(let q of [1,3,8,17,34,61]){
     const g=q*ring.step,u=x+.87*g,w=z-.5*g,t=max(abs(u),abs(w));
     if(t<=ring.inside||t>=ring.extent)continue;
     const higher=(ring.read(u,w)-h)/g;
     if(q<=3)curvature+=higher*.12;
     shadow=max(shadow,higher);
   }
   relief[2*i]=1-ease(.55,1.01,shadow);
   relief[2*i+1]=clamp(.5+curvature)
 }
 geo.setAttribute('relief',new T.BufferAttribute(relief,2));
 mesh.userData.noBake=true;
 // Canoe travel is confined to the 1 m crop and the adjoining 5 m ring.
 // Continue across the same one metre seam used by the rendered mesh.
 return (x,z)=>{
   const edge=max(abs(x),abs(z));
   if(edge<=199)return ground(x,z);
   if(edge>=200)return rings[0].read(x,z);
   const line=k=>[clamp(x,-k,k),clamp(z,-k,k)];
   return mix(ground(...line(199)),rings[0].read(...line(200)),edge-199)
 }
}

async function northBeach(ctx){
 const {decor,U,ground,waterY,logs,pos,L,roadDistance}=ctx;
 const r=habitatRandom(190004);
 const pickOne=a=>a[Math.floor(r(0,a.length))];
 const rocks=new Batch(),scree=new Batch(),scans=await scannedRocks();
 const colors=[0x95948a,0x977e70,0x798387,0xb8b3a7,0x6d7371,0x676367,0x8c836f];
 function pebble(x,z,size,scan){
   const y=ground(x,z);
   if(y<=waterY-.35||!Number.isFinite(y))return;
   const color=pickOne(colors),height=size*r(.3,.77),width=size*r(.61,1.14);
   if(scan){
     rocks.addGeometry(scans[scan],x,y+height*.06,z,r(-3.13,3.13),size,height,width,color);
     return;
   }
   const a=r(0,6),b=[x-size*.07,y+height*.9,z];
   let prev;
   for(let i=0;i<=6;i++){
     const t=i*TAU/6+a,dx=size*cos(t),dz=width*sin(t),c=shade(color,.61+.24*cos(t)+r(.1,.27));
     const lower=[x+dx,y-height*.52,z+dz],upper=[x+dx*.77,y+height*(.31+.11*sin(t)),z+dz*.67];
     if(prev){
       scree.quad(prev[0],lower,upper,prev[1],shade(c,.47),c);
       scree.tri(prev[1],upper,b,c,c,shade(color,1.17))
     }
     prev=[lower,upper]
   }
 }
 for(let k=0;k<158;k++){
   const x=r(119,168),z=r(14,112),y=ground(x,z);
   if(y<waterY-.4||y>waterY+6.6||roadDistance(x,z)<1.54)continue;
   const w=r(.19,.52)*(r()<.18?2:1);
   pebble(x,z,w,pickOne([1,3,5,7,9,11,13,15,17]))
 }
 for(let i=0;i<4650;i++){
   const x=r(134,166),z=r(39,95);
   if(ground(x,z)>waterY+6.5)continue;
   pebble(x,z,r(.018,.048)+r()**4*(roadDistance(x,z)<1?.035:.127))
 }
 for(let i=0;i<220;i++){
   const a=r(0,TAU),d=r(.11,5);
   pebble(-63+cos(a)*d,-52+sin(a)*d,r(.008,.027))
 }
 for(let i=0;i<1420;i++){
   const s=r(15,L-25),off=(r()<.5?1:-1)*r(1.14,6),[x,,z]=pos(s,off);
   if(i%10===0&&abs(off)>2.12)pebble(x,z,r(.24,1.07),pickOne([1,3,5,7,9,11,15]));
   else pebble(x,z,r(.038,.19))
 }
 // Concentrate shingle at the wave line. A mix of gravel and larger
 // granite pieces follows the shoreline rather than a rectangular grid.
 const shoreStone=(x,z,w)=>{
   const y=ground(x,z);
   if(!Number.isFinite(y)||y<waterY-.33||roadDistance(x,z)<1.04)return;
   const a=w<.41?pickOne([1,3,5,7,9,11,13,15]):pickOne([0,2,4,6,8,12,14,16]);
   const c=pickOne([0xb0a597,0x8e8579,0x747578,0x838888,0xaaa8a2,0x99867c]);
   rocks.addGeometry(scans[a],x,y+w*.074,z,r(-3.1,3.1),w,w*r(.5,.78),w*r(.64,1),c)
 };
 for(const [x,z,w] of [[152.6,59.5,1.05],[153.2,58.1,.96],[154.5,53.4,1.49],
       [152.7,56.3,.79],[155.48,57.9,.64],[153.92,60.26,.47],[155.1,61.14,.52],
       [157.73,54.36,1.12],[156.2,52.1,1.68],[151.14,61,.57],
       [154.01,58.98,.821],[147.08,69.2,1.01],[151.1,71.7,.81]]){
   shoreStone(x,z,w);
   for(let i=0;i<9;i++){
     const dx=x+r(-1.05,1.04)*w,dz=z+r(-1.25,1.25)*w;
     shoreStone(dx,dz,w*r(.17,.455))
   }
 }
 for(let i=0;i<2560;i++){
   const x=r(149,159),z=r(49,68),a=ground(x,z);
   if(a>waterY+3.56||a<waterY-.26)continue;
   pebble(x,z,.021+pow(r(),2.81)*.083)
 }
 rocks.bake(decor,boulderSurface(U,true));
 scree.bake(decor,boulderSurface(U,true,false,true));
 // Sun-bleached cedar, end grain, broken branch stubs and root fans.
 for(let j=0;j<43;j++){
   const x=r(120,155),z=r(15,111),y=ground(x,z);
   if(y<waterY+.4||y>waterY+7.1||roadDistance(x,z)<4.5)continue;
   const dx=r(-2.3,1.4),dz=r(1.71,6.54),rad=r(.068,.205),tint=pickOne([0xc4ae90,0xb59e81,0xad9b88,0x8b7965]);
   const a=[x,y+rad*.4,z],b=[x+dx,ground(x+dx,z+dz)+rad*.52,z+dz];
   if(b[1]<waterY||abs(b[1]-y)>1.8)continue;
   logs.rod(a,b,rad,tint,rad*.71,9,true);
   for(let k=0;k<9;k++){
     const f=k<4?.028:r(.16,.89),len=k<4?r(.22,.67):r(.17,.42);
     const p=a.map((v,i)=>mix(v,b[i],f));
     logs.rod(p,[p[0]+len*cos(k*2.4),p[1]+len*r(.14,.8),p[2]-(k<4?len:.04)],rad*.45,shade(tint,.8),rad*.094,5,true)
   }
 }
 // Weather-checked log with dry sapwood, ribs of bark and exposed roots.
 const deadfall=new Life.Shape();
 function snag(x,z,dx,dz,size){
   const p=(f,j=0)=>[x+f*dx+.12*sin(f*3.1),mix(ground(x,z),ground(x+dx,z+dz),f)+size*(.62+.24*cos(f*5.13)+j),z+dz*f];
   const guide=Array.from({length:9},(_,j)=>p(j/8));
   const tint=[0xc9b495,0xd6c3a8,0x9a8268,0xbca483];
   deadfall.tube(guide,t=>size*(1-.47*t+.032*sin(11*t)),(u,t)=>shade(0xbaab93,.66+.35*noise(u*23,t*1.4)+.104*cos(u*39)),Life.matte,17,21);
   for(let k=0;k<12;k++){
      let a=TAU*k/12,f=r(.2,.92),p1=p(f),p2=Life.add(p1,[r(-.39,.39),r(.17,.45),r(-.22,.29)]);
      deadfall.tube([p1,p2],t=>size*(.28-.24*t),tint[k%4],Life.matte,8,4);
      const Q=t=>Life.add(p(.02-.12*t),[size*(.1+2.3*t)*cos(a),size*(.52+2.16*t)*sin(a),.35*t*t]);
      deadfall.tube([Q(0),Q(.45),Life.add(Q(.71),[.09,.128,0]),Q(1)],t=>size*(.39-.36*t),tint[k%4],Life.matte,7,8)
   }
   for(let j of [0,1]){
     const a=p(j),b=p(j?1.01:-.01);
     deadfall.ell(a,[size*(j?.54:1),size*(j?.54:1),size*.42],j?0xd3b894:0x907457);
     deadfall.ell(b,[size*(j?.26:.6),size*(j?.26:.6),size*.39],0x967a5e)
   }
 }
 snag(153.41,57.17,2.41,-5.79,.234);
 snag(156.88,51.31,2.98,-7.02,.17);
 snag(149.26,74.92,-4.35,5.78,.194);
 deadfall.build(decor,U);
 const canoe=lakeNavigation(ctx.lakeFloor,waterY);
 const launchBoat=lakeCanoes(ctx,canoe);
 campingSeat(ctx);
 const signs=beachWayfinding(ctx),camp=goldenCamp(ctx);
 return {...camp,canoe,launchBoat,lakeFloor:ctx.lakeFloor,dispose(){camp.dispose();signs()}}
}

function goldenCamp({decor,ground,U,animations}){
 const tent=new T.Group();
 decor.add(tent);
 tent.position.set(-64.97,ground(-64.97,-53.4)+.018,-53.4);
 tent.rotation.y=-.227;tunnelTent(tent,U);
 const wood=new Batch(),post=new Batch(),matte=mat(U,'PLACE',true);
 const x=-61.83,z=-51.80,y=ground(x,z),gray=0x626762,wire=0x29332e,enamel=0xede0c3;
 const P=(a,b,c)=>[x+a,y+b,z+c];
 const box=(a,b,c,w,h,l,col)=>wood.box(...P(a,b,c),w,h,l,col);
 const rod=(a,b,r,col,h=r,n=8)=>post.rod(P(...a),P(...b),r,col,h,n,true);
 // Rough-sawn picnic table, splayed braces, coach bolts and split planks.
 for(let i=-2;i<=2;i++)box(0,.787,.163*i,2.12,.054,.157,i===1?0x91684a:0x9f7650);
 for(let side of [-1,1]){
   box(.718*side,.721,0,.106,.092,.737,0x6a4431);
   box(.718*side,.367,0,.094,.096,1.77,0x855d3e);
   for(let v of [-1,1]){
     box(0,.444,side*(.739+.076*v),2.12,.064,.145,0x986c47);
     const a=.718*side;
     const K=(q,t,f)=>P(a+f*.052,.721-.921*t,v*(.22+.469*t+q*.065));
     for(let i of [-1,1]){
       wood.quad(K(i,0,-1),K(i,1,-1),K(i,1,1),K(i,0,1),0x946744);
       wood.quad(K(-1,0,i),K(-1,1,i),K(1,1,i),K(1,0,i),0x80583d)
     }
     for(const s of [.36,.634])rod([a+side*.043,s,v*(.217+.49*(.731-s))],
        [a+side*.063,s,v*(.217+.49*(.731-s))],.017,gray);
     for(let j of [.161,.326,.675,.83])rod([a,j>.4?.473:.808,v*j],[a,j>.4?.48:.82,v*j],.009,gray)
   }
   rod([.71*side,.387,0],[.067*side,.746,0],.034,0x604537,.034,4);
 }
 // Enamel mugs, rim and a handle with a real opening.
 for(const [a,c,col] of [[-.67,.253,0x9e422c],[.49,.115,0x235563]]){
   rod([a,.816,c],[a,.921,c],.047,col,.055,16);
   rod([a,.92,c],[a,.928,c],.056,enamel,.056,16);
   rod([a,.928,c],[a,.93,c],.048,0x48321e,.048,16);
   const handle=t=>[a+.043+.046*sin(t),.873+.031*cos(t),c];
   for(let i=0;i<12;i++)rod(handle(PI*i/12),handle(PI*(i+1)/12),.0062,col)
 }
 // An insulated bottle with a steel lip and lid.
 rod([.767,.818,-.167],[.767,1.091,-.167],.055,0x1a3e39);
 rod([.767,1.091,-.167],[.767,1.135,-.167],.054,0x93a6a4,.04);
 rod([.767,1.135,-.167],[.767,1.184,-.167],.049,wire);
 // A battery lantern. The emitter is separate from the cage and metalwork.
 const lx=-.32,lz=.035,ly=1.052;
 const L=(a,b,c)=>[lx+a,b,lz+c];
 const pine=0x25423b,alum=0xc4bfaa;
 for(const [a,b,w,h,col] of [[.813,.846,.109,.117,wire],[.846,.914,.118,.111,pine],[.914,.946,.119,.083,gray],
      [.946,1.142,.072,.079,0xb7afa2],[1.142,1.163,.121,.127,pine],[1.163,1.221,.125,.065,pine],
      [1.221,1.24,.067,.061,wire],[1.24,1.26,.032,.032,alum]])
   rod(L(0,a,0),L(0,b,0),w,col,h,20);
 for(let i=0;i<6;i++){
   const a=TAU*i/6;
   rod(L(.093*cos(a),.92,.093*sin(a)),L(.104*cos(a),1.151,.104*sin(a)),.0047,wire)
 }
 const hoop=t=>L(.135*cos(t),1.19+.231*sin(t),0);
 for(let i=0;i<24;i++)rod(hoop(PI*i/24),hoop(PI*(i+1)/24),.005,gray);
 const lightAt=P(lx,ly,lz);
 const bulb=new T.Mesh(new T.CylinderGeometry(.082,.077,.201,20),new T.MeshBasicMaterial({color:0xffe1a4}));
 bulb.position.set(...lightAt);decor.add(bulb);
 const glow=campGlow(T,new T.Color(1,.55,.153),1.8);glow.position.copy(bulb.position);decor.add(glow);
 const canopy=campGlow(T,new T.Color(1,.452,.135),1.41);
 canopy.position.copy(tent.position).add(v(-.466,.64,1.24));decor.add(canopy);
 // A roll-top bag and latching food locker. Lid swings about its back
 // hinge and the handle cannot close until the bag has been stowed.
 const ax=-60.16,az=-53.55,ay=ground(ax,az),front=az+.379;
 const steel=0x37534c;
 post.box(ax,ay+.296,az,1.16,1.044,.719,steel);
 for(const k of [-1,1])post.box(ax+k*.535,ay+.45,front,.031,.737,.041,0x223531);
 post.box(ax,ay+.828,az,1.197,.073,.801,0x2f433e);
 post.box(ax,ay+.434,front,.948,.588,.024,0x466059);
 post.box(ax,ay+.551,front+.019,.44,.165,.016,0xeee4bb);
 const lid=new Batch(),bag=new Batch(),latch=new Batch();
 lid.box(0,0,.43,1.20,.065,.862,0x263a35);
 lid.box(0,.038,.4,1.09,.024,.738,0x365249);
 lid.box(0,-.094,.837,.164,.2,.047,gray);
 lid.box(0,-.131,.872,.097,.08,.041,wire);
 const cover=lid.bake(decor,matte);
 cover.position.set(ax,ay+.89,az-.421);cover.userData.noBake=true;
 bag.rod([0,0,0],[0,.254,0],.109,0x9e4227,.121,14,true);
 bag.rod([0,.254,0],[0,.32,0],.121,0xb55a2c,.068,12,true);
 bag.box(0,.33,0,.257,.054,.086,wire);
 for(const k of [-1,1])bag.box(.098*k,.16,.059,.031,.273,.031,wire);
 const sack=bag.bake(decor,matte);sack.userData.noBake=true;
 const lock=0xe2b855;
 latch.box(ax,ay+.686,front+.099,.093,.098,.044,lock);
 latch.rod([ax,ay+.671,front+.121],[ax,ay+.676,front+.129],.009,wire,.009,6,true);
 const clasp=latch.bake(decor,matte);clasp.userData.noBake=true;
 wood.bake(decor,mat(U,'BARK',true));
 post.bake(decor,matte);
 let stage=1,since=-10;
 function set(n,t=0){
   stage=n;since=t;
   tent.visible=n>=1;
   if(n!==1)tent.scale.set(1,1,1)
 }
 animations.push((t,st)=>{
   const dt=max(0,t-since);
   const visible=stage>0||!st.special;
   const raised=stage===1?ease(.03,1.35,dt):1;
   tent.visible=visible;
   tent.scale.set(.85+.15*raised,.035+.965*raised,.95+.05*raised);
   const lit=st.special?(stage===2?ease(0,.47,dt):stage===3?1:0):st.night;
   U.campLight.value.set(...lightAt,lit*(1.11+.017*sin(t*2.8)));
   bulb.visible=glow.visible=canopy.visible=lit>.03;
   glow.material.opacity=.58*lit;
   canopy.material.opacity=.204*lit;
   const packed=stage===3?ease(.08,1.07,dt):stage===4||!st.special?1:0;
   const locked=stage===3?ease(1.04,1.62,dt):packed;
   const dest=P(.151,.815,-.128);
   sack.position.set(mix(dest[0],ax,packed),mix(dest[1],ay+.32,packed)+1.113*sin(PI*packed),mix(dest[2],az,packed));
   sack.visible=packed<.996;clasp.visible=locked>.97;cover.rotation.x=-(1-locked)*1.08
 });
 function view(st,aspect=1){
   if(stage===4)return {eye:[150.52,126.84,66.4],at:[773,4,-504]};
   const pack=stage===3?ease(0,1.05,st.t-since):0;
   const arc=.29*sin(st.eventTime*.28);
   // Move back along the view axis to frame the fly on portrait phones.
   // During storage, slide right to separate the lid from the tabletop.
   const back=(1-ease(.445,.8,aspect))*(1-pack);
   return {eye:[-66.84+arc+4.64*pack-.97*back,164.01+.69*pack+.21*back,-46.51-.81*pack+1.64*back],
     at:[-63.42+2.35*pack,163.31-.23*pack,-52.28-.32*pack]}
 }
 return {spot:[-63,-52],stage:()=>stage,set,max:4,view,dispose(){
   glow.material.map.dispose();canopy.material.map.dispose()
 }}
}

// A freestanding two-person tent with an extended vestibule. The fabric
// sags slightly between bows and is pulled taut at the four stake-outs.
function tunnelTent(group,U){
 const cloth=new Batch(),trim=new Batch(),items=new Batch();
 const dark=0x1f302e,rust=0xb85527,fly=0xd68036,top=0xf0a64a,inner=0xc6955e;
 const point=(u,s,offset=0)=>{
   const a=u*PI/2;
   const pull=sin(PI*s*2)**2,fold=.011*sin(14.3*u+s*7)*pull+.004*cos(u*35);
   const strength=1-.07*s-.045*pull;
   return [(1.344*strength+offset+fold)*sin(a),.044+(1.67*strength+offset+fold)*cos(a),
     1.59-3*s+.16*cos(a)*(1-s)-.09*abs(u)*(1-s)]
 };
 const rod=(a,b,r,c)=>trim.rod(a,b,r,c,r,5,true);
 const steps=40;
 for(let k=0;k<steps;k++){
   const a=2*k/steps-1,b=a+2/steps;
   for(let j=0;j<28;j++){
     let s=j/28,t=(j+1)/28;
     const c=abs(a+.025)>.89?0x273a37:j<2?rust:j<14?fly:top;
     const col=shade(c,1-.46*abs(a)**2+.028*sin(a*25+j*.48));
     cloth.quad(point(a,s),point(b,s),point(b,t),point(a,t),col);
   }
   for(const s of [0,.5,1]){
     const p=point(a,s,.015),q=point(b,s,.015);
     rod(p,q,.014,0x282b27);
     if(k%4===0)rod(point(a,s,.012),point(b,s,.012),.022,0x8c3c25)
   }
 }
 // Front and back inner panels. Cut the door through the front face to
 // expose the sleeping mat, quilt and pillow when looking down into it.
 for(const front of [false,true]){
   const z=front?1.103:-1.31;
   const arc=x=>.049+1.53*Math.sqrt(max(0,1-(x/1.209)**2));
   const door=x=>front?.137+1.096*Math.sqrt(max(0,1-((x+.147)/.681)**2)):.063;
   const panel=(x,h)=>[x,h,z+.022*cos(h*3.4+x)];
   for(let j=0;j<70;j++){
     const x=2.416*(j/70-.5),X=x+2.416/70;
     const lo=min(arc(x),door(x)),hi=min(arc(X),door(X));
     cloth.quad(panel(x,lo),panel(X,hi),panel(X,arc(X)),panel(x,arc(x)),front?inner:0x554537);
     if(front&&max(lo,hi)>.14)rod(panel(x,lo),panel(X,hi),.014,0x303d36);
     if(front&&x>.59&&arc(X)>.31){
       cloth.quad(panel(x,.305),panel(X,.305),panel(X,arc(X)*.65+.11),panel(x,arc(x)*.65+.11),0x555443);
     }
   }
   items.box(0,.07,z,2.39,.138,.044,0x1d302f)
 }
 items.box(0,.035,-.02,2.38,.072,2.46,dark);
 items.box(.071,.103,-.04,1.94,.125,1.98,0x695835);
 for(let i=0;i<11;i++){
   const q=.122+.038*sin(i*.63);
   items.rod([-.798,q,-.89+i*.146],[.787,q,-.89+i*.146],.13,0x3a605e,.127,10,true)
 }
 items.rod([-.54,.219,-.784],[.46,.219,-.784],.182,0xc7ad7b,.189,12,true);
 rod([-.835,.165,1.148],[-.835,1.08,1.134],.07,0xcb9f63);
 for(let side of [-1,1]){
   for(let j=0;j<2;j++){
     const v=point(side,j),p=[v[0]+.31*side,-.009,v[2]-.03];
     rod(v,p,.014,0x372f25);rod(p,[p[0]-.046*side,.121,p[2]],.009,0xaba397)
   }
   for(let j of [.07,.81]){
     const a=point(.536*side,j,.008),b=[1.89*side,-.024,a[2]+(j<.5?.33:-.43)];
     rod(a,b,.0037,0xe6be6d);
     rod(b,[b[0]-.04*side,.097,b[2]],.008,0xa9a697)
   }
   for(let j=0;j<19;j++)rod(point(.34*side,j/19,.006),point(.34*side,(j+1)/19,.006),.0057,0x803e27)
 }
 const tentMaterial=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:worldVert,
  fragmentShader:GLSL+siteLight+`
   uniform vec4 campLight;
   varying vec3 wp,hue,vNormal;
   void main(){
     vec3 n=normalize(vNormal);
     if(n.y<0.)n=-n;
     vec3 q=wp-vec3(-64.97,162.86,-53.4);
     float dist=length(cameraPosition-wp);
     float fibre=.95+.07*N(wp.xz*146.+wp.y*61.);
     float pressed=abs(sin(dot(q,vec3(18.3,9.,7.21))+.55*sin(q.y*13.)));
     float sunlit=max(0.,dot(n,normalize(vec3(.52,.86,-.72))));
     vec3 c=hue*(.74+sunlit*.324+pressed*.056)*fibre;
     c=grade(siteShade(wp,dist,c),dist,wp.y);
     float warm=campLight.w*(.777+.081*pressed+.114*fnoise(wp.xz*5.65))*exp(-.44*dot(q,q));
     c+=hue*vec3(1.31,.78,.329)*warm;
     gl_FragColor=vec4(c,1.);
   }`});
 cloth.bake(group,tentMaterial);
 trim.bake(group,mat(U,'PLACE',true));
 items.bake(group,mat(U,'PLACE',true));
 group.traverse(o=>o.userData.noBake=true)
}

// A distance field on the actual walking mesh avoids a second, floating
// strip of geometry on steep switchbacks. Positions are local metres.
function forestPath(pos,L){
 const width=1536,height=1056,data=new Uint8Array(width*height);
 for(let s=0;s<L-21;s+=.065){
   const [x,,z]=pos(s),u=(x+88)*6,w=(z+82)*6;
   const span=1.05+.37*(1-ease(5,25,s))+.21*noise(x*.42,z*.49);
   for(let j=Math.round(w)-10;j<=w+10;j++)for(let i=Math.round(u)-10;i<=u+10;i++){
     const coverage=1-ease(.28,span*1.24,Math.sqrt((i-u)**2+(j-w)**2)/6);
     data[j*width+i]=max(data[j*width+i],Math.round(coverage*255));
   }
 }
 const map=new T.DataTexture(data,width,height,T.RedFormat);
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;return map
}

// A cedar-strip hull lofted from the keel to the two gunwales. Local +Z
// is the bow. The boat sits in the water, with only the painter ashore.
function lakeCanoes({decor,U,ground,waterY,animations,setMoving},navigation){
 const {Shape,matte,canvas,skin,knit,wet,bend,span,add,mul,sub,unit}=Life;
 const silver=0xbaad89,wood=0xc48a4b,navy=0x173131;
 let spare;
 function hull(free){
   const root=new T.Group();decor.add(root);
   const boat=new Shape(),deck=new Batch();
   function shell(s,u,inside=false){
     const t=2*u-1,c=abs(t),width=.469*pow(max(0,1-t*t),.82);
     const y=-.132+.393*(1-cos(s*1.71))+.205*c**4;
     return [width*(sin(s*1.71)-.039*inside),y+.026*inside,2.351*t*(.957+.043*s)]
   }
   for(const side of [-1,1]){
     const at=(s,u,i=false)=>{let p=shell(s,u,i);p[0]*=side;return p};
     boat.grid(44,13,(u,s)=>({p:at(s,u),c:shade(free?0x86412c:0x9e3924,.68+s*.52+.06*sin(u*31))}),0x87311f,wet,false);
     boat.grid(56,24,(u,s)=>({p:at(s,u,true),c:shade(wood,.43+.46*s+.078*sin(55*s)+.055*sin(u*11))}),wood,free?matte:14,false);
     for(const s of [.84,.892,1]){
       const points=Array.from({length:33},(_,j)=>at(s,j/32));
       boat.tube(points,s===1?.025:.006,s===1?0x482e1e:silver,free?matte:14,10,48)
     }
     for(let j=1;j<14;j++){
       const u=j/14;
       boat.tube(Array.from({length:10},(_,k)=>at(k*.11,u,true)),.013,0x915024,matte,5,10)
     }
   }
   for(const sign of [-1,1]){
     deck.tri([0,.511,sign*2.349],[-.166,.387,sign*2.014],[.166,.387,sign*2.014],0xba7844);
     const z=sign*.927;
     for(const s of [-1,1])deck.box(0,.205,z+s*.162,.805,.038,.054,0x93593b);
     for(let j=-8;j<=8;j++)deck.box(j*.043,.215,z,.038,.024,.309,0xc89c62);
     for(let j=-6;j<=6;j++)deck.box(0,.229,z+.021*j,.72,.005,.01,0x694632);
   }
   deck.box(0,.247,0,.885,.052,.106,0xbd8046);
   if(!free){
     // A paddle resting across the seat and a strapped dry bag.
     const a=[-.285,.327,-1.02],b=[.267,.32,.655];
     const oar=new Shape();
     oar.tube([a,b],.019,wood,matte,10);
     oar.ell(a,[.057,.025,.029],0x995333);
     oar.ell([.189,.325,.417],[.089,.017,.28],0xc47a36,matte,10,12,[0,.32,0]);
     spare=oar.build(root,U);
     boat.tube([[.068,.083,-.68],[.064,.094,-.61],[.049,.074,-.26],[.066,.073,-.227]],
                t=>.127+.022*sin(PI*t),0xcc7b20,canvas,16,8);
     for(const z of [-.217,-.67])boat.ell([.067,.078,z],[.13,.126,.025],navy,canvas);
     for(const z of [-.57,-.316])boat.tube([[.06,.079,z-.014],[.06,.079,z+.014]],.157,navy)
   }
   boat.build(root,U,{cedar:!free,cloth:!free});
   deck.bake(root,mat(U,'PLACE',true));
   root.traverse(o=>o.userData.noBake=true);
   return root
 }
 const tied=hull(false),free=hull(true),line=new Shape();
 const paddler=outfitCanoe(tied,U);
 const pin=[152.34,ground(152.34,64.47),64.47];
 line.tube([[pin[0],pin[1]-.28,pin[2]],[pin[0]-.06,pin[1]+.293,pin[2]]],.036,0x5f4330);
 line.build(decor,U);
 const cord=new Shape();
 cord.tube([[pin[0]-.045,pin[1]+.22,pin[2]],[153.84,123.899,64.514],[155.52,124.14,64.274]],
   .009,0xd9c18e,canvas,6,19);
 const painter=cord.build(decor,U);
 setMoving(free);
 // Two opposite paddle strokes. Each oar stays rigid, both elbows solve
 // for the moving grips and the torso pivots about the seat.
 const crew=new Shape(),poses=[];
 for(const side of [-1,1]){
   const seat=[0,.24,side*.928],trunk=crew.bone(),coat=side>0?0x2b4f54:0x264263;
   const pfd=side>0?0xe5a12c:0xc74e25,face=side>0?0xbb8259:0xc48e73;
   crew.use(0);
   for(let k of [-1,1])crew.tube([add(seat,[k*.10,.088,0]),add(seat,[k*.121,.081,.343]),add(seat,[k*.14,-.22,.52])],t=>.091-.041*t,0x213837,canvas,8,8);
   crew.use(trunk);
   crew.tube([[0,.024,0],[0,.24,.019],[0,.482,.045],[0,.559,.046]],
     t=>[.106+.066*sin(PI*t),.146+.088*sin(PI*t)],pfd,canvas,16,12);
   crew.ell([0,.525,.032],[.23,.089,.138],coat,canvas);
   for(let j=0;j<2;j++)crew.ell([0,.198+.118*j,.018],[.222,.016,.171],navy,knit);
   crew.ell([0,.643,.051],[.092,.141,.099],face,skin);
   crew.ell([0,.702,.045],[.103,.093,.11],navy,knit);
   crew.ell([0,.701,.151],[.088,.015,.08],navy,knit);
   crew.ell([0,.642,.14],[.02,.025,.029],face,skin);
   const blade=crew.bone();
   crew.use(blade);crew.tube([[0,0,0],[0,0,1.46]],.017,wood,matte,8);
   crew.ell([0,0,1.214],[.008,.092,.25],wood,matte,10,12);
   crew.ell([0,0,0],[.055,.021,.019],wood);
   const arms=[-side,side].map(sign=>{
     const a=crew.bone(),b=crew.bone();
     crew.use(a);crew.tube([[0,0,0],[0,0,1]],t=>.076-.02*t,coat,canvas,8);
     crew.ell([0,0,0],[.069,.065,.07],coat);
     crew.use(b);crew.tube([[0,0,0],[0,0,1]],t=>.059-.022*t,coat,canvas,8);
     crew.ell([0,0,0],[.064,.064,.061],coat);crew.ell([0,0,1],[.047,.049,.069],face,skin);
     return {sign,a,b}
   });
   poses.push(t=>{
     const beat=2.58*t+side*.131,lift=max(0,-sin(beat));
     const sway=cos(beat),q=.046*sway;
     const origin=add(seat,[0,0,q*.28]);
     bend(crew.set(trunk),origin,[.12*sway,.11*sway*side,-.077*side],[0,0,0]);
     const handle=add(seat,[side*.16,.573+.074*lift,.357+.066*sway]);
     const dir=unit([side*(.51+.29*lift),-.988+.35*lift,.52*sway-.26]);
     span(crew.set(blade),handle,add(handle,dir),1,[1,0,0]);
     for(const {sign,a,b} of arms){
       const hand=sign===side?add(handle,mul(dir,.559)):handle;
       const shoulder=[sign*.17,.489,.041];
       const s=v(...shoulder).applyMatrix4(crew.set(trunk)).toArray();
       const delta=sub(hand,s),length=Math.hypot(...delta);
       const elbow=add(add(s,mul(delta,.49)),mul(unit([sign*.54,-.78,-.61]),Math.sqrt(max(.0004,.29**2-length**2*.25))));
       span(crew.set(a),s,elbow);span(crew.set(b),elbow,hand)
     }
   })
 }
 crew.build(free,U,{cloth:true});
 animations.push((t,st)=>{
   const b=st.canoe;
   spare.visible=painter.visible=!b;
   if(b){
     tied.position.set(b.x,waterY+.012*sin(t*1.67)+.009*cos(t*1.19),b.z);
     tied.rotation.set(.009*sin(1.58*t),-b.a,.013*sin(1.138*t)-.016*b.side*b.force+.015*b.turn,'YXZ')
   }else{
     tied.position.set(157.68,waterY+.015*sin(1.67*t),63.39);
     tied.rotation.set(0,1.952,.021*sin(1.138*t),'YXZ')
   }
   paddler(b);
   const {x,z,a,beat}=navigation.neighbour(t);
   free.position.set(x,waterY+.011*sin(t*1.91),z);
   free.rotation.set(.011*cos(t*1.73),a,.019*sin(2.58*t),'YXZ');
   for(const pose of poses)pose(beat)
 });
 return tied
}

// Hand-painted wayfinding, set back from the trail. The lettering is on
// an actual sign face so it stays readable when the player walks up to it.
function beachWayfinding({decor,solids,logs,ground,U}){
 const maps=[];
 function sign(x,z,yaw,title,sub,w){
   const y=ground(x,z),h=w*.382;
   const c=document.createElement('canvas');c.width=1024;c.height=392;
   const g=c.getContext('2d'),r=habitatRandom(14833);
   g.fillStyle='#4a3323';g.fillRect(0,0,1024,392);
   for(let i=0;i<570;i++){
     g.strokeStyle=i%3?'#25180d35':'#c1835037';g.lineWidth=r(.31,2.6);
     const a=r(0,392);
     g.beginPath();g.moveTo(0,a);g.bezierCurveTo(320,a+r(-16,15),650,a+r(-12,8),1024,a+r(-5,8));g.stroke()
   }
   g.strokeStyle='#efce8c';g.lineWidth=7;g.strokeRect(19,19,986,354);
   g.beginPath();g.moveTo(832,189);g.lineTo(933,189);g.moveTo(889,145);g.lineTo(933,189);g.lineTo(889,233);
   g.strokeStyle='#ffecca';g.lineWidth=17;g.stroke();
   g.textBaseline='middle';g.fillStyle='#fff2cf';
   g.font='bold 105px sans-serif';g.fillText(title,70,143,698);
   g.font='65px sans-serif';g.fillStyle='#fae4bc';g.fillText(sub,76,271,703);
   const map=new T.CanvasTexture(c);maps.push(map);map.anisotropy=8;
   const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({
    uniforms:{...U,paint:uniform(map)},vertexShader:`varying vec2 tc;varying vec3 pt;
    void main(){tc=uv;pt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}`,
    fragmentShader:GLSL+`varying vec2 tc;varying vec3 pt;uniform sampler2D paint;void main(){
     vec3 c=texture2D(paint,tc).rgb;
     gl_FragColor=vec4(grade(c*.94,length(pt-cameraPosition),pt.y),1.);}`
   }));
   const P=(a,b,d)=>[x+a*cos(yaw)+d*sin(yaw),y+b,z+d*cos(yaw)-a*sin(yaw)];
   board.position.set(...P(0,1.36,.049));board.rotation.y=yaw;board.userData.noBake=true;decor.add(board);
   logs.box(...P(0,1.36,0),w+.042,h+.044,.094,0x60432e,-yaw);
   for(const side of [-1,1]){
     logs.box(...P(side*w*.339,.605,-.112),.116,1.986,.121,0x654934,-yaw);
     for(const b of [-1,1])solids.rod(P(side*w*.472,1.36+h*.413*b,.044),P(side*w*.472,1.36+h*.413*b,.057),.0093,0x70604a,.009,6,true)
   }
 }
 sign(-59.92,-46.02,-1.742,'North Beach','Alouette Lake',1.428);
 sign(116.79,25.61,-1.892,'Alouette Lake','North Beach',1.226);
 return ()=>maps.forEach(m=>m.dispose())
}

// A low canvas camp chair with crossed tubular legs, stitched edges and a
// checked blanket over one side. Everything is placed on the gravel pad.
function campingSeat({decor,ground,U}){
 const b=new Batch(),x=-67.08,z=-51.57,y=ground(x,z),a=.57;
 const P=(u,v,w)=>[x+cos(a)*u+sin(a)*w,y+v,z+cos(a)*w-sin(a)*u];
 const frame=0x454845,cloth=0x2d5954;
 for(const sign of [-1,1]){
   for(const face of [-1,1]){
     b.rod(P(sign*.302,-.03,face*.223),P(-sign*.298,.441,face*.22),.014,frame,.014,6,true);
     b.rod(P(sign*.288,-.03,face*.234),P(sign*.284,.43,-face*.207),.015,frame,.015,6,true);
     b.rod(P(sign*.3,.017,face*.223),P(sign*.298,.059,face*.22),.026,0x242f31,.023,6,true)
   }
   b.rod(P(sign*.29,.061,.195),P(sign*.302,1.024,-.329),.013,0x7a8179,.013,7);
   b.rod(P(sign*.298,.378,.212),P(sign*.324,.633,.253),.011,frame,.012,6);
   b.rod(P(sign*.321,.633,.271),P(sign*.306,.648,-.21),.029,0x31514c,.027,6,true)
 }
 const seat=(u,t)=>P(.288*u,.426-.069*(1-u*u),-.222+.452*t);
 const back=(u,t)=>P(.292*u,.372+t*.644,-.165-.163*t-.074*(1-u*u));
 for(let i=0;i<16;i++){
   const p=i/8-1,q=p+.125;
   for(const piece of [seat,back])b.quad(piece(p,0),piece(q,0),piece(q,1),piece(p,1),shade(cloth,.66+.26*p*p),cloth)
 }
 for(let i=0;i<10;i++){
   const f=(t,u)=>P(u*.023+.013,1.045-.453*t,-.227+.164*t+.017*sin(u*2.33));
   for(let j=0;j<17;j++){
     const c=[[0xa44c30,0x643729],[0x472d26,0x272622]][(i>>1)%2][(j>>1)%2];
     b.quad(f(j/17,i),f(j/17,i+1),f((j+1)/17,i+1),f((j+1)/17,i),c)
   }
 }
 b.bake(decor,mat(U,'PLACE',true))
}
