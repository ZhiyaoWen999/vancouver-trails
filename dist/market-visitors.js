// Visitors share the facial topology and expression system of the fishers.
// They have regular walking clothes and separate gestures and gait cycles.
function marketHair(m,role,id){
 const {matte,canvas}=Life,r=habitatRandom(id*497+38);
 const tone=[0x583c2a,0x201b1a,0x716a5e,0x38271d,0x7c5c3f,0x1b1513,0x583526][id%7];
 const short=role!==1&&id!==14,high=role===1?.904:1;
 const line=(a,t,w=1)=>{
   const nape=ease(.69,-.81,cos(a)),bang=.046+.008*sin(a*4-.55);
   const lim=1.226+nape*1.14+.082*sin(4*a)+.052*cos(a*2)+.16*ease(.67,.36,cos(a));
   const q=lim*t,k=sin(q),room=1+.075*sin(PI*t);
   const x=.088*high*k*sin(a)*room*w-.008*(1-t);
   const y=.117*high*cos(q)+.009+bang*.13*sin(q*2);
   const z=(.111*high*k*cos(a)-.002)*w;
   return [x,y,z]
 };
 m.grid(48,16,(u,t)=>({p:line(u*TAU,t),c:shade(tone,.81+.059*sin(96*u)+.29*(1-t))}),tone,matte);
 for(let i=0;i<137;i++){
   const a=TAU*(i+r(.01,.92))/137,nape=ease(.29,-.86,cos(a));
   const h=r(.0016,.0032),q=line(a,.95,1.014),p=line(a,1.017);
   if(!short){p[1]-=nape*(id%2?.036:.141)*r(.81,1.19);p[2]-=nape*.048}else p[1]-=.017*nape*r(.57,1.29);
   m.tube([line(a-.59,.18,1.007),line(a-.274,.48,1.022),line(a-.092,.782,1.029),q,p],t=>h*(1.28-.94*t),shade(tone,r(.697,1.14)),matte,4,7)
 }
 if(!short&&id%2===1){
   m.ell([0,-.04,-.109],[.049,.044,.052],tone,matte,15,9);
   m.ell([0,-.056,-.112],[.043,.012,.05],0x363431,canvas);
   m.tube([[0,-.047,-.128],[-.018,-.098,-.151],[-.034,-.171,-.126],[-.008,-.206,-.112]],t=>.028*(1-.57*t),tone,matte,11,9);
   for(let i=0;i<24;i++){
     const dx=r(-.026,.026),dz=r(-.02,.02);
     m.tube([[dx,-.044,-.122+dz],[dx*.83-.019,-.094,-.149+dz],[dx*.72-.03,-.158,-.134+dz],[dx*.38-.002,-.22+r(-.021,.012),-.11+dz]],t=>.0035*(1.24-.83*t),shade(tone,r(.8,1.32)),matte,4,6)
   }
 }
}
// A common bind pose lets the trail player and local visitors share
// coat, hands and limb proportions without sharing animation state.
function visitorOutfit(id,role,style,coat,act,pack,bag,trail=false){
   const {Shape,canvas,knit,metal,matte,skin,rubber,spline}=Life,slim=role===1;
   const fabric=style%3===1?knit:canvas,active=act==='sport';
   const complexion=[0xbb866a,0xd89b7a,0xc39179,0x90533a][role];
   const jeans=[0x283848,0x202525,0x384856,0x55473b,0x31323a,0x655c45][id%6];
   const trim=shade(coat,.54);
   const m=new Shape(),torso=m.bone(),pelvis=m.bone();m.use(torso);
   const profile=[[.784,.167,.129],[.81,.189,.144],[.894,.196,.143],
     [1.012,slim?.154:.183,.132],[1.17,.181,.139],[1.305,.195,.129],[1.343,.206,.116],[1.414,.103,.087]];
   function cut(a,u,margin=0){
     const [y,w,d]=spline(profile,u);
     let fold=.0064*sin(a*9+.67*sin(31*u))+.0053*cos(68*u+3.74*sin(a*4));
     fold*=1-.44*u;
     return [(w+margin+fold)*sin(a),y+.011*sin(a*2)*(1-u),(d+margin+fold)*cos(a)+.017*u]
   }
   m.grid(26,21,(u,f)=>{
     let a=u*TAU,base=f<.056||f>.924?trim:coat;
     if(f>.69&&f<.714&&id%4===2)base=shade(coat,1.41);
     return {p:cut(a,f),c:shade(base,.77+.19*f+.098*cos(3*a))}
   },coat,fabric);
   m.tube([[0,1.336,.034],[0,1.457,.041],[0,1.56,.054]],t=>.078-.026*t,shade(complexion,.89),skin,17,8);
   m.grid(27,8,(u,t)=>{
     const a=u*TAU,h=1.372+.075*t-.035*cos(a)+.006*sin(5*a),r=.116-.025*t+.004*cos(4*a);
     return [sin(a)*r,h,.021+cos(a)*r]
   },shade(coat,.74),knit);
   m.tube(Array.from({length:29},(_,i)=>{const a=i*TAU/28;return [.091*sin(a),1.445-.035*cos(a)+.006*sin(5*a),.021+.091*cos(a)]}),.0067,trim,knit,5);
   if(slim&&style>8){
     for(let i=0;i<3;i++)m.tube(Array.from({length:26},(_,j)=>{let a=j*TAU/25;return [(.104+i*.008)*sin(a),1.395+.027*i-.021*cos(a)+.003*sin(6*a),.016+(.103+i*.008)*cos(a)]}),.021,id%2?0x374f50:0xbe9856,knit,7);
   }
   m.tube(Array.from({length:22},(_,i)=>cut(0,i/21,.004)),.0055,trim,canvas,4);
   m.ell(cut(0,.8,.013),[.007,.019,.006],0xbdc4bf,metal,6,4);
   if(!pack&&id%2){
     for(let i=0;i<3;i++)m.tube([[.084,1.427,-.038],[.124,1.37,-.124],[.084,1.294-i*.022,-.156],[0,1.26-i*.021,-.157],[-.084,1.294-i*.022,-.156],[-.124,1.37,-.124],[-.084,1.427,-.038]],.033,shade(coat,.84+.04*i),fabric,9,18)
   }
   if(trail)trailPack(m);
   else if(pack){
     const hue=[0x9b5e33,0x263438,0x566849,0x893529,0x253648][id%5];
     m.ell([0,1.127,-.164],[.165,.266,.101],shade(hue,.82),canvas,16,13);
     m.ell([0,1.008,-.235],[.138,.121,.064],hue,canvas,15,9);
     m.tube([[-.069,1.354,-.161],[0,1.421,-.17],[.069,1.354,-.161]],.009,0x3a3230,canvas,6,7);
     m.tube([[-.117,1.062,-.249],[0,1.105,-.279],[.117,1.062,-.249]],.0046,0x988873,canvas,5,9);
     m.ell([.062,1.339,-.22],[.024,.038,.009],0xc69b59,canvas,7,5)
   }
   m.use(pelvis);m.ell([0,.829,0],[.173,.112,.122],jeans,canvas,16,9);
   function section(joint,length,profile,c,k=canvas){
     m.use(joint);
     m.grid(13,14,(u,t)=>{
       const a=u*TAU,[f,r]=spline(profile,t);
       const w=r*(1+.046*sin(32*t+3*sin(3*a))+sin(6*a)*.037);
       return {p:[cos(a)*w,sin(a)*w*.966,f*length],c:shade(c,.88+.088*cos(6.28*u)+.048*sin(28*t+1.1*cos(8*a)))}
     },c,k);
   }
   const limbs=[];
   for(const s of [-1,1]){
     m.use(torso);
     if(pack)m.tube([[s*.146,.992,-.123],[s*.19,1.122,.037],[s*.132,1.312,.124],[s*.128,1.407,.036],[s*.123,1.382,-.14]],.021,0x343336,canvas,7,14);
     m.tube([cut(s*.91,.15,.004),cut(s*.88,.252,.009),cut(s*.72,.338,.006)],.006,trim,canvas,5,8);
     const thigh=m.bone(),shin=m.bone(),boot=m.bone(),upper=m.bone(),lower=m.bone(),hand=m.bone();
     section(thigh,.398,[[-.121,.068],[.034,.093],[.37,.091],[.787,.073],[1.03,.072],[1.11,.041]],jeans);
     if(active){
       section(shin,.379,[[-.131,.04],[0,.071],[.19,.064],[.55,.056],[.94,.048],[1,.047]],complexion,skin);
       m.use(thigh);m.ell([0,0,.364],[.076,.077,.093],complexion,skin,13,8);
       m.tube([[0,0,.249],[0,0,.283]],.094,shade(jeans,1.46),canvas,12,3);
     }else section(shin,.379,[[-.114,.035],[-.03,.071],[.29,.069],[.76,.057],[.939,.058],[1,.051]],jeans);
     m.use(boot);
     if(trail)trailBoot(m);
     else{
     m.ell([0,-.018,.051],[.063,.061,.147],id%3===1?0x84766a:0x352e29,matte,15,10);
     m.ell([0,-.059,.053],[.067,.023,.153],id%2?0xb7ab91:0x302d27,rubber,16,6);
     for(let j=0;j<4;j++)m.tube([[-.035,.022-j*.003,.057+j*.017],[.035,.026-j*.003,.057+j*.017]],.0036,0xd1cab8,canvas,4);
     }
     section(upper,.302,[[-.185,.021],[-.068,.068],[.23,.077],[.67,.068],[.99,.061],[1.11,.039]],coat,fabric);
     m.ell([0,0,.291],[.063,.061,.069],shade(coat,.89),fabric,12,7);
     if(active){
       section(lower,.26,[[-.1,.039],[.11,.056],[.51,.052],[1.04,.032]],complexion,skin);
       m.use(lower);m.tube([[0,0,.211],[0,0,.246]],.04,0xe8e2d5,knit,13,3)
     }else{
     section(lower,.26,[[-.13,.024],[.01,.062],[.31,.069],[.77,.053],[.91,.051],[1.019,.045]],coat,fabric);
     m.use(lower);m.tube([[0,0,.221],[0,0,.258]],.049,trim,knit,12,3);
     m.ell([0,0,.245],[.048,.048,.029],trim,knit,12,6);
     }
     m.use(hand);
     m.ell([0,-.032,.013],[.029,.065,.043],complexion,skin,13,9);
     m.tube([[0,.019,.01],[0,-.051,.017]],.028,complexion,skin,9,4);
     const grasp=s===1&&['phone','cone'].includes(act)||bag&&s===-1;
     for(let j=0;j<4;j++){
       let b=(j-1.5)*.016+.011;
       if(act==='ask'&&j===3&&s===1){
         m.tube([[0,-.055,b],[-.005,-.105,b+.011],[-.01,-.149,b+.018]],t=>.01-.003*t,complexion,skin,7,6);
         continue
       }
       m.tube([[0,-.069,b],[.002*s,-.108,b],[-s*(grasp?.036:.011),-.118+j*.003,b-.004],[-s*(grasp?.046:.025),grasp?-.09:-.109,b-.009]],t=>.0095-.0031*t,complexion,skin,5,6)
     }
     m.tube([[-s*.011,-.03,.042],[-s*.031,-.056,.054],[-s*.039,-.079,.036]],.0113,complexion,skin,6,7);
     limbs.push({s,thigh,shin,boot,upper,lower,hand})
   }
   return {m,torso,pelvis,limbs,profile,jeans,complexion}
}
   // Intersection of two circles in the limb's bending plane.
const limbJoint=(a,b,first,second,pole)=>{
     const {add,mul,sub,unit}=Life;
     const dir=sub(b,a),d=max(.002,Math.hypot(...dir)),axis=unit(dir);
     const q=axis[0]*pole[0]+axis[1]*pole[1]+axis[2]*pole[2];
     const tangent=unit(sub(pole,mul(axis,q)));
     const f=(d*d+first*first-second*second)/(2*d);
     return add(a,add(mul(axis,f),mul(tangent,Math.sqrt(max(.0001,first*first-f*f)))))
   };
const transformJoint=(p,M)=>v(...p).applyMatrix4(M).toArray();

function marketVisitors({decor,U,animations,portraits,beach=null,beachSeats=[],ice=null,cafe=null,street=null,ensemble=null}){
 // Keep the middle of the float open and the gaps between boats clear.
 // x, z, heading, height factor, face, hair / hat, coat, action, accessories
 const people=beach?[
   [8.31,-31.04,-1.19,.963,1,13,0xb65742,'phone',''],
   [8.47,-30.03,-1.31,1.042,0,3,0x3e5366,'watch','pack'],
   [2.14,-20.43,-1.16,1.054,3,12,0x698278,'watch',''],
   [1.31,-21.36,-1.21,.988,1,7,0xcd8d44,'watch',''],
   [4.89,-12.47,-.94,1.035,2,0,0x33535a,'phone',''],
   [4.77,-11.41,-.98,.961,1,14,0xbf9852,'watch',''],
   [5.67,-10.54,-1.14,1.015,3,6,0x4d7487,'watch',''],
   [10.23,-46.26,-1.28,.966,0,0,0x993b38,'watch',''],
   [10.46,-45.34,-1.06,1.064,3,9,0xb6b183,'phone',''],
   ...beachSeats.map(({x,y,z,yaw},k)=>[x,z,yaw,[1.04,.96,.93,1.02,1][k],
      [2,1,1,3,0][k],[5,13,7,3,0][k],[0xb88b42,0x864039,0xcaa06c,0x335d67,0x8c443c][k],k===2?'phone':'sit','',y]),
 ]:[
   [15.99,42.32,-2.06,.963,1,13,0xad533c,'ask','tote'],
   [16.17,43.32,-2.13,1.018,0,3,0x3c5b6b,'look','pack'],
   [15.91,39.95,-1.19,1.035,2,4,0x646e46,'look','tote'],
   [16.12,46.86,-1.16,.957,1,0,0xd9b25c,'phone','pack'],
   [15.93,49.29,-2.04,1.034,3,10,0x3d7473,'ask','tote'],
   [16.62,49.97,-2.36,.964,0,8,0x674838,'look',''],
   [15.81,53.84,-1.23,1.017,2,6,0x3e4a66,'look','pack'],
   [16.06,56.27,-2.14,.972,1,12,0x8d3443,'ask','tote'],
   [16.73,56.92,-2.46,1.04,0,9,0xb49059,'phone',''],
   [20.11,43.32,1.23,1.014,3,4,0x46515d,'phone',''],
   [19.99,44.34,2.18,.962,1,14,0xb6a28c,'look','pack'],
   [20.01,51.89,-1.54,1.069,2,11,0x2a5664,'look','tote'],
   [19.15,40.56,.0,.968,1,5,0x396358,'walk','tote'],
   [18.91,56.7,0,1.048,0,12,0x984838,'walk','pack'],
   [7.16,3.23,-2.94,1.02,2,7,0x505973,'look','tote'],
   [8.24,3.47,-2.83,.946,1,9,0xc66b40,'cone',''],
   [15.77,3.31,-2.81,1.01,3,11,0x316464,'cone','pack'],
   [16.74,3.54,-2.07,.97,1,14,0x91493f,'look',''],
   [12.92,13.97,-1.46,1.02,0,6,0x464c5a,'phone','pack'],
   [26.75,67.98,.14,.986,1,13,0x416879,'ask','tote'],
   [27.61,67.49,-.39,1.06,3,6,0xa95536,'look','pack'],
   [29.92,67.88,-.326,1.004,2,11,0x7f874a,'look',''],
 ];
 // Evaluate a soft projected silhouette on the horizontal deck. It follows
 // each knee, hand and foot without rerendering the harbour's shadow map.
 const shadowPlane=beach?null:new T.PlaneGeometry(3.35,2.72);
 function deckShadow(parent,anchor){
   const body=Array.from({length:11},()=>new T.Vector2());
   const material=new T.ShaderMaterial({transparent:true,depthWrite:false,
     uniforms:{night:U.night,haze:U.haze,body:uniform(body)},vertexShader:`
       varying vec2 q;
       void main(){
         q=vec2(position.x,-position.y);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
     fragmentShader:`varying vec2 q;uniform float night,haze;
       uniform vec2 body[11];
       float castSegment(vec2 a,vec2 b,float width,float feather){
         vec2 d=b-a;
         float u=clamp(dot(q-a,d)/max(.00001,dot(d,d)),0.,1.);
         return 1.-smoothstep(width-feather,width+feather,length(q-a-u*d));
       }
       void main(){
         float ink=castSegment(body[0],body[1],.188,.067);
         ink=max(ink,castSegment(body[1],body[2],.1,.071));
         ink=max(ink,castSegment(body[2],body[2],.127,.082));
         float boot=0.;
         for(int j=3;j<=7;j+=4){
           ink=max(ink,castSegment(body[0],body[j],.087,.052));
           ink=max(ink,castSegment(body[j],body[j+1],.066,.041));
           ink=max(ink,castSegment(body[1],body[j+2],.077,.067));
           ink=max(ink,castSegment(body[j+2],body[j+3],.055,.065));
           boot=max(boot,castSegment(body[j+1],body[j+1],.125,.129));
         }
         float shade=max(boot*.577,ink*(1.-haze*.56)*.43);
         gl_FragColor=vec4(.041,.058,.109,shade*(1.-night*.67));
       }`});
   // The wharf is flat, but a horizontal polygon over sloping sand
   // disappears under the surface or floats above the visitors' boots.
   const receiver=shadowPlane||new T.PlaneGeometry(3.35,2.72,14,12);
   if(beach){
     const p=receiver.attributes.position;
     for(let i=0;i<p.count;i++){
       const h=beach(anchor.x-.49+p.getX(i),anchor.z+.32-p.getY(i));
       p.setZ(i,h-anchor.y+.006)
     }
   }
   const cover=new T.Mesh(receiver,material);
   cover.rotation.x=-PI/2;cover.userData.noBake=true;
   cover.renderOrder=5;parent.add(cover);
   return {cover,body}
 }
 if(ensemble)people.splice(0,people.length,...ensemble.profiles);
 else if(street){
   people.splice(0,people.length,
     [78.26,-124.74,2.976,.974,1,8,0x963f35,'look','tote'],
     [77.278,-124.636,-2.938,1.037,2,9,0x344750,'phone',''],
     [65.27,-125.63,-1.418,.957,0,4,0x3f6568,'look','tote'],
     [66.34,-125.925,-1.697,1.052,3,12,0xd1963e,'look','pack'],
     [46.84,-119.2,.111,1.015,2,0,0x3d6055,'walk','pack'],
     [59.887,-103.28,.13,.972,1,3,0x8c4f56,'walk','tote'],
     [59.711,-79.71,.263,1.04,0,12,0x374e61,'walk',''],
     [62.561,-58.33,1.396,.975,3,11,0xb56834,'phone',''],
     [62.434,-56.903,1.945,1.003,1,14,0x3f6876,'cone',''],
     [41.229,-19.128,2.955,.966,3,7,0x6f4536,'look','pack'],
     [43.631,-19.266,2.923,1.02,0,4,0x335061,'look','tote'],
     [55.219,7.761,1.798,.951,1,2,0xcc6541,'phone','tote'],
     [55.267,8.937,1.731,1.049,2,10,0x37574c,'look','']
   )
 }
 for(let i=0;i<people.length;i++)visitor(i,...people[i]);
 function visitor(id,x,z,yaw,scale,role,style,coat,act,extra,logTop){
   const {Shape,bend,span,canvas,knit,metal,matte,skin,rubber,zero,X,spline,add,sub,mul,unit}=Life;
   const node=new T.Group(),head=new T.Group();
   node.position.set(x,street?street(x,z)+.037:(beach?beach(x,z):wharfHeight(z))+.003,z);node.rotation.y=yaw;
   node.scale.set(.84+scale*.12+(role===1?-.076:.038),scale,scale);
   const parent=beach||street?decor:z>66?cafe:z<8?ice:decor;
   node.add(head);parent.add(node);
   const shadow=deckShadow(parent,node.position);
   function project(i,p){
     let s=sin(node.rotation.y),c=cos(node.rotation.y),x=p[0]*node.scale.x,z=p[2]*node.scale.z;
     const h=p[1]*scale;
     shadow.body[i].set(x*c+z*s-h*U.siteBeam.value.x+.49,z*c-x*s-h*U.siteBeam.value.y-.32);
   }
   const slim=role===1,walk=act==='walk',pack=extra==='pack',bag=extra==='tote';
   const seated=Number.isFinite(logTop),rest=seated?(logTop-node.position.y)/scale+.094:.831;
   head.scale.setScalar(slim?1.114:1.018);
   const expression=harbourPortrait(head,U,portraits,role,style);
   const {m,torso,pelvis,limbs,profile,jeans,complexion}=visitorOutfit(id,role,style,coat,act,pack,bag);
   const prop=m.bone();m.use(prop);
   if(bag){
     const col=id%2?0xc9b392:0x927657;
     for(let s of [-1,1]){
       m.tube([[s*.068,-.247,-.091],[s*.044,-.164,-.09],[s*.012,-.086,.013],[s*.044,-.161,.113],[s*.068,-.25,.115]],.009,shade(col,.74),knit,5,11)
     }
     m.grid(28,12,(u,t)=>{
       const a=u*TAU,v=t*.123+.89,box=f=>Math.sign(f)*abs(f)**.47;
       return [.089*v*box(sin(a))+.006*cos(7*a+t*2),-.57+.351*t+.009*sin(3*a),.158*box(cos(a))+.017]
     },col,canvas);
     m.ell([0,-.563,.013],[.09,.015,.163],shade(col,.66),canvas);
     m.ell([.007,-.228,.024],[.079,.014,.15],shade(col,.39),canvas);
     m.ell([-.089,-.349,.008],[.008,.051,.052],0x354747,canvas);
     for(let i=0;i<4;i++){
       m.tube([[-.09,-.437-i*.012,-.06],[-.09,-.437-i*.012,.078]],.0032,0x354747,canvas,4)
     }
   }
   if(act==='phone'){
     const point=(u,t,q)=>[(u-.5)*.072,(t-.5)*.146,q];
     for(let k of [-1,1])m.grid(2,2,(u,t)=>point(u,t,.006*k),k===1?0x21282a:0x447078,matte,false);
     const corners=[[0,0],[1,0],[1,1],[0,1],[0,0]];
     m.tube(corners.map(t=>point(...t,0)),.0068,0x24282b,rubber,6,4);
     for(let j=0;j<2;j++)m.ell([.021,.057-j*.019,.009],[.007,.007,.002],0x74756f,metal,8,5);
   }
   if(act==='cone'){
     m.tube([[0,-.153,0],[0,-.057,0],[0,.003,0]],t=>.005+.04*t,0xbf8743,matte,14,5);
     for(let j=0;j<3;j++)m.ell([0,.014+j*.032,0],[.049-j*.007,.038,.048-j*.007],[0xeecdb3,0xda8877,0xe6bf78][j],matte,13,9);
   }
   m.build(node,U,{cloth:true,distance:7.85,minSize:.026,bounds:new T.Sphere(v(0,.92,.058),1.31)});
   const joint=limbJoint,tx=transformJoint;
   function frame(t){
     const time=t+id*1.412,phase=time*(.75+.03*(id%4)),look=sin(phase),breath=sin(2.1*time);
     const wave=(time+.37*id)%6.55;
     const q=ease(.26,1.39,wave)*(1-ease(3.35,4.67,wave));
     let stride=0,gait=0,bob=0;
     if(walk&&ensemble){
       gait=TAU*(t*ensemble.speed(id)/1.15+id*.073);
       stride=.951;bob=.016*(cos(2*gait)-1)
     }else if(walk){
       const a=(t*.208+id*1.124)%TAU,radius=4.74;
       const X=x+.39*sin(a),Z=z+radius*(1-cos(a));
       node.position.set(X,street?street(X,Z)+.037:1.552,Z);
       node.rotation.y=atan2(.39*cos(a),radius*sin(a));
       const distance=radius*(a<PI?1-cos(a):3+cos(a));
       gait=TAU*(distance/1.15+.073*id);
       stride=.27+.73*abs(sin(a));
       bob=stride*(.016*cos(2*gait)-.016)
     }
     const turn=.064*look+(act==='ask'?.17*q:0);
     const lean=walk?.072:act==='phone'?.074:act==='look'?.038+.066*q:.039+.059*q;
     const hips=[.016*look,rest+bob+.002*breath,0];
     const pivot=[0,.831,0];
     const back=bend(m.set(torso),hips,[lean,turn+.095*stride*sin(gait),.016*breath],pivot);
     const seat=bend(m.set(pelvis),hips,[.018,-.086*stride*sin(gait),0],pivot);
     head.position.set(...tx([0,1.585+.004*breath,.043],back));
     const glance=beach?-.063-.208*U.night.value+.052*look:(act==='ask'?.44-.338*q:act==='phone'?.394-.147*q:act==='cone'?.18+.193*q:walk?.129:.283+.21*look);
     const pan=beach?.174*look:walk?-.36-.29*look:.284*look-.27*breath*(1-q);
     head.rotation.set(glance+.027*breath,pan+turn,.036*look,'YXZ');
     expression(time,.071+.22*q+.041*breath,.031*look);
     shadow.cover.position.set(node.position.x-.49,node.position.y+.007,node.position.z+.32);
     project(0,hips);project(1,tx([0,1.35,0],back));project(2,head.position.toArray());
     for(const {s,thigh,shin,boot,upper,lower,hand} of limbs){
       const angle=gait+(s===1?0:PI),swing=stride*sin(angle);
       const step=swing*.281,heel=stride*max(0,cos(angle))**2;
       const hip=tx([s*.094,.845,0],seat);
       const ankle=seated?[s*.142,.087,.431+s*.081]:[s*(walk?.096:.116),.082+.099*heel,walk?step:s*.075];
       if(beach){
         const dx=ankle[0]*node.scale.x,dz=ankle[2]*scale;
         const h=beach(x+dx*cos(yaw)+dz*sin(yaw),z+dz*cos(yaw)-dx*sin(yaw));
         ankle[1]+=(h-node.position.y)/scale;
       }
       const knee=joint(hip,ankle,.398,.379,[s*.11,0,1]);
       span(m.set(thigh),hip,knee,.398,X);span(m.set(shin),knee,ankle,.379,X);
       bend(m.set(boot),ankle,[heel*(.072-.46*swing),s*.099,0],zero);
       const shoulder=tx([s*.183,1.337,.017],back);
       let wrist=[s*(.247+.011*look),.829+bob-.011*breath,.114-.203*swing+s*.021*look],tilt=-.226-.45*swing;
       if(s===1&&!walk){
         if(act==='ask'){wrist=[.211-.061*q,.933+.154*q,.203+.29*q];tilt=-.52-.76*q}
         if(act==='phone'){wrist=[.079+.018*look,1.16+.19*q,.438+.127*q];tilt=-1.263}
         if(act==='cone'){wrist=[.176-.116*q,1.084+.275*q,.326-.041*q];tilt=-1.56}
       }
       if(s===-1&&act==='phone'){
         wrist=[-.087,1.161+.183*q,.437+.109*q];tilt=-1.24
       }
       if(beach&&act==='phone'){
         wrist[1]+=.356*U.night.value;
         wrist[2]-=.089*U.night.value;
       }
       if(seated){
         if(act==='phone')wrist[1]+=rest-.831;
         else{
           wrist=add(knee,[s*.021,.077+.013*breath,-.077]);
           tilt=-1.09;
         }
       }
       const elbow=joint(shoulder,wrist,.302,.261,[s*.42,-1,-.72]);
       const j=s===1?3:7;
       project(j,knee);project(j+1,ankle);project(j+2,elbow);project(j+3,wrist);
       span(m.set(upper),shoulder,elbow,.302,X);span(m.set(lower),elbow,wrist,.26,X);
       bend(m.set(hand),wrist,[tilt,0,.043*s],zero);
       if(s===-1&&bag)bend(m.set(prop),add(wrist,[-.038,0,.006]),[.18*swing+.046*look,.11*breath,-.056],zero);
       if(s===1&&act==='phone')bend(m.set(prop),add(wrist,[-.069,.037,.096]),[(beach?-.43:-.26)+.1*q,.05*look,.04*breath],zero);
       if(s===1&&act==='cone')bend(m.set(prop),add(wrist,[-.026,.047,.089]),[-.082-.23*q,.0,.068*look],zero)
     }
   }
   frame(0);
   if(ensemble)ensemble.register(id,node,head,shadow.cover,frame,{
     joints:m.joints,torso,pelvis,limbs,prop,profile,jeans,complexion,coat,bag,pack,slim,style
   });
   else animations.push(frame)
 }
}
