// A pair of short, non-articulated electric trolleys. Vehicle, signal
// and crossing clocks are deterministic. They depict a simulated service.
const cityBusRuns=[
  [[0,-365],[18,-215],[24,-215],[30,-176.8],[47,-52],[54,-52],[62,0],[83,165],[104,330],[114,387],[119,387],[144,596]],
  [[0,504],[20,330],[40,165],[49,99],[55,99],[68,0],[87,-149.4],[94,-149.4],[99,-176.8],[117,-333],[122,-333],[144,-514]]
];
function cityBusPosition(t,way){
 const cycle=144,h=((t+88)%cycle+cycle)%cycle,run=cityBusRuns[way];
 let i=1;
 while(h>run[i][0])i++;
 const [a,start]=run[i-1],[b,end]=run[i],d=b-a,s=h-a;
 const accel=run[i-2]?.[1]===start?min(2.562,d*.47):0;
 const brake=run[i+1]?.[1]===end?min(2.855,d*.48):0;
 const scale=d-(accel+brake)*.5;
 let m=s-.5*accel;
 if(s<accel)m=.5*s*s/accel;
 else if(s>d-brake)m=scale-.5*(d-s)*(d-s)/brake;
 const z=mix(start,end,m/scale);
 const doors=start===end?ease(.26,1.19,s)*ease(.33,1.31,d-s):0;
 return {x:way?2.175:-2.175,z,sign:way?-1:1,doors,h}
}
function downtownTransit(spec){
 const {decor,batch,ground,street,atlas,U,keep,animations}=spec;
 const blue=0x16469b,slate=0x323535,tire=0x17191b,night=0x101819,chrome=0x9ca7a6;
 const silver=0xbfc2be,ochre=0xffbf25,white=0xe8e4d9,orange=0xff8737;
 const glazing=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,
   vertexShader:streetVert,fragmentShader:streetGLSL+`
   void main(){
     vec3 eye=normalize(cameraPosition-wp);
     vec3 ray=reflect(-eye,normalize(vNormal));
     float grazing=1.-abs(dot(eye,vNormal));
     float outside=step(.0,dot(eye,vNormal));
     vec3 col=skyTint(ray)*vec3(.52,.69,.721)+lightAt(wp)*.24*night;
     col+=vec3(.039,.149,.157);
     float mask=(.052+.197*outside+.373*grazing);
     if(rain>.5){
        vec2 drop=coord*vec2(82.,58.);
        float track=randCell(vec2(floor(drop.x),7.13));
        drop.y+=smoothstep(.72,.97,track)*timeWind*1.8;
        float bright=randCell(floor(drop));
        vec2 q=fract(drop)-.5;
        float droplet=step(.71,bright)*(1.-smoothstep(.015,.145,length(q)));
        float theta=atan(coord.y-.023,abs(coord.x-.5)-.139);
        float radius=length(vec2(abs(coord.x-.5)-.139,(coord.y-.023)*.53));
        float clear=step(.064,radius)*(1.-smoothstep(.345,.39,radius))*smoothstep(.21,.35,theta)*(1.-smoothstep(1.36,1.56,theta));
        mask+=droplet*.226*(1.-.923*clear);
        col+=vec3(.49,.664,.797)*droplet*(1.-clear)*bright;
     }
     gl_FragColor=vec4(col,mask);
   }`}));
 const line=(way,small=false)=>{
   const title=way?'10   DOWNTOWN':'10    GRANVILLE';
   return atlas.paint(title+(small?'-s':''),small?384:768,96,(g,W,H)=>{
     g.fillStyle='#0c1114';g.fillRect(0,0,W,H);
     g.shadowBlur=5;g.shadowColor='#ff7623';
     atlas.type(g,title,W*.5,49,W*.963,62,'#ffb24a','bold monospace',2);
     g.shadowBlur=0;g.fillStyle='#0d1c1e9b';
     for(let j=0;j<W;j+=5)g.fillRect(j,0,1.11,H);
     for(let j=0;j<H;j+=5)g.fillRect(0,j,W,1.172)
   })
 };

 function build(way){
   const root=new T.Group();root.visible=false;decor.add(root);
   const moving=[],doors=[],wipers=[];
   const number=way?'2214':'2289';
   const fleet=atlas.label(number,'#efefea','bold sans-serif',0,'',168,64);
   const striped=atlas.paint('swoosh',1024,128,(g,w,h)=>{
     g.fillStyle='#bfc1be';g.fillRect(0,0,w,h);
     g.fillStyle='#174590';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h);
     g.lineTo(704,h);g.bezierCurveTo(691,51,534,26,0,22);g.fill();
     g.fillStyle='#f4b327';g.fillRect(0,0,w,9)
   });
   batch((b,f)=>{
     f.box(0,.53,0,2.381,.491,11.885,blue);
     f.box(0,1.0,0,2.489,.302,11.858,slate);
     f.box(0,1.144,0,2.485,.033,11.824,0x44454a);
     f.box(0,.36,0,2.22,.179,11.981,0x293039);
     f.box(0,2.832,-.059,2.477,.359,11.802,slate);
     f.box(0,3.093,-.278,2.469,.224,11.452,silver,5);
     f.box(0,3.32,-1.092,2.024,.244,8.64,0xa3a8a8,5);
     f.box(0,3.422,-2.61,1.882,.177,3.174,0x777d7c,5);
     f.box(0,3.461,-4.571,1.337,.147,1.131,slate,5);
     // Rounded roof shoulders and the leading corners of the windshield.
     for(const s of [-1,1]){
       for(let j=0;j<6;j++){
         const P=(i,z)=>[s*(.911+.357*sin(i*PI/12)),2.967+.374*cos(i*PI/12),z];
         b.use(5).quad(P(j,-5.91),P(j+1,-5.91),P(j+1,5.856),P(j,5.856),silver)
       }
       f.tube([s*1.183,1.056,5.948],[s*1.17,2.851,5.873],.094,slate,.09,5);
       f.box(s*1.196,2.848,5.783,.124,.411,.269,silver,5);
       for(let j of [-1,1]){
         f.box(s*(.71+.22*j),3.004,5.84,.111,.062,.078,orange,0,0,.767)
       }
       f.box(s*1.249,1.334,-.051,.063,.317,11.744,0x1c2529);
       f.box(s*1.25,2.62,-.088,.061,.131,11.623,tire);
       f.box(s*1.279,2.425,-.048,.028,.034,11.694,tire);
       f.box(s*1.254,.339,.0,.086,.108,11.935,0x293546);
       f.box(s*1.266,.933,0,.047,.09,11.82,ochre,5);
       const g=f.sub(1.274*s,0,0,-s*PI*.5);
       g.print(0,.631,.029,s>0?11.721:-11.721,.641,striped,0);
       for(let j=0;j<=8;j++){
         const z=j*1.461-5.829;
         f.box(s*1.243,1.887,z,.074,1.794,.083,night);
         f.box(s*1.259,1.346,z,.104,.104,.118,silver,5);
         if(j%3===0)f.box(s*1.274,2.985,z,.075,.054,.154,orange,0,0,1.49);
         if(j<8)f.box(s*1.219,2.722,z+.72,.069,.131,1.425,silver,5)
       }
       for(let k=0;k<2;k++){
         const z=k===0?3.554:-3.101;
         const L=f.sub(s*1.293,.499,z,-s*PI*.5);
         L.box(0,.051,0,1.116,.705,.064,slate);
         // The rubber tyre, rim and inset lug bolts turn together.
         const wheel=new T.Group();root.add(wheel);
         wheel.position.set(s*1.31,.485,z);
         batch((b,F)=>{
           const g=F.sub(0,0,0,-s*PI*.5);
           const disk=(a,c,d,k)=>g.tube([0,0,c],[0,0,d],a,k,a,5,0,25);
           disk(.483,-.219,.027,tire);
           disk(.449,.024,.048,0x27282a);
           disk(.327,.047,.066,0x6b7273);
           disk(.291,.066,.072,0x323638);
           disk(.241,.071,.087,0x97928a);
           disk(.134,.086,.105,0x534f47);
           for(let j=0;j<8;j++){
             const a=cos(TAU*j/8),b=sin(TAU*j/8);
             g.box(.168*a,.168*b,.103,.041,.041,.037,tire,5)
           }
         },wheel);moving.push(wheel)
       }
       for(let i=0;i<6;i++){
          f.box(1.277*s,.744+i*.034,-5.147,.056,.017,1.016,0x333944,5)
       }
       g.print(-s*5.17,2.84,.049,.487,.14,fleet,.129);
       g.print(-s*3.46,2.209,.038,1.52,.258,line(way,true),1.51);
       // Mirror on a bent arm.
       f.tube([s*1.118,2.617,5.79],[s*1.583,2.628,6.276],.024,tire);
       f.tube([s*1.583,2.628,6.276],[s*1.564,2.16,6.298],.024,tire);
       f.box(s*1.535,2.053,6.285,.221,.367,.115,night);
       f.box(s*1.536,2.053,6.215,.19,.344,.021,chrome,5);
       // Trolley poles reach the contact pair, with collector shoes and cords.
       const poleX=.305*s;
       f.tube([poleX,3.44,-.805],[poleX,5.841,-6.872],.032,ochre,.024,5);
       f.tube([poleX,5.824,-6.662],[poleX,5.881,-7.168],.032,slate,.039,5);
       f.tube([poleX,5.862,-6.94],[.54*s,1.971,-6.144],.008,night,.008,0,0,4);
       f.box(poleX,3.435,-.976,.144,.147,.875,0x49453f,5)
     }
     f.box(0,2.832,5.908,2.318,.404,.152,night);
     f.print(0,2.819,5.992,2.172,.311,line(way),1.873);
     f.box(0,1.268,5.948,2.441,.401,.173,0x1c2427);
     f.box(0,1.943,5.918,.047,1.375,.088,slate,5);
     f.box(0,1.006,5.949,2.385,.167,.088,ochre,5);
     f.box(0,.761,5.971,2.398,.386,.104,blue);
     f.box(0,.413,5.919,2.455,.286,.232,0x252829);
     f.print(-.852,1.248,6.043,.396,.129,fleet,.195);
     for(let s of [-1,1]){
       // Mount the blades low enough to keep the passenger's view clear.
       const arm=new T.Group();
       arm.position.set(s*.325,1.418,6.073);
       root.add(arm);
       wipers.push([arm,s]);
       batch((_,w)=>{
         w.tube([0,0,0],[s*.479,.178,.019],.012,tire,.01,0,0,5);
         w.tube([s*.112,.121,.026],[s*.856,.242,.026],.017,tire,.015,0,0,5);
         w.tube([s*.381,.153,.025],[s*.594,.195,.025],.023,slate,.019,5)
       },arm);
       for(let k of [0,1]){
          const x=s*(.793+k*.241);
          f.tube([x,.736,6.018],[x,.736,6.097],.1,night,.087,5);
          f.tube([x,.736,6.094],[x,.736,6.114],.073,k?0xffb637:0xfffbd9,.071,0,k?.67:2.25)
       }
       f.box(s*.963,.433,6.048,.46,.088,.077,chrome,5);
       f.box(s*.416,1.027,6.206,.047,.647,.059,chrome,5);
       f.box(s*.707,.306,5.932,.313,.086,.193,night)
     }
     // Folded bicycle rack and bumper plate.
     for(const y of [.632,.871,1.109])f.box(0,y,6.181,1.563,.033,.065,chrome,5);
     f.box(0,.864,6.219,.713,.433,.045,0xf3b91a);
     f.print(0,.86,6.258,.603,.244,atlas.label('BIKES','#15242c','bold sans-serif',4,'',192,64));
     f.box(-.787,.411,6.053,.355,.141,.029,white);
     f.print(-.787,.411,6.077,.292,.072,atlas.label('BC  '+number,'#294b68','bold sans-serif',3,'',128,48));
     const rear=f.sub(0,0,-5.991,PI);
     rear.box(0,1.632,.061,2.49,2.381,.168,0xb9bfbb,5);
     rear.box(0,2.13,.177,2.276,1.241,.097,slate);
     rear.print(0,2.546,.244,.568,.274,atlas.label('10','#ffad41','bold monospace',3,'',184,96),2.193);
     rear.print(0,1.725,.244,.588,.201,fleet,.421);
     for(let i=0;i<9;i++)rear.box(0,.721+.054*i,.175,1.477,.021,.073,0x404749);
     for(const s of [-1,1])for(let i=0;i<3;i++)rear.tube([s*1.032,.777+i*.207,.14],[s*1.032,.777+i*.207,.221],.075,i===2?orange:0xf32119,.076,0,1.58)
   },root);

   // Use real transparent panes on the moving vehicle. A passenger can
   // look through them in both directions, including through the side doors.
   batch((b,f)=>{
     f.quad(0,2.014,5.949,2.348,1.246,0xffffff);
     for(const s of [-1,1])f.sub(s*1.236,1.981,-.02,-s*PI*.5).quad(0,0,0,11.708,1.315,0x75c9da)
   },root,glazing);
   for(const z of [5.058,-1.814])for(const s of [-1,1]){
     const door=new T.Group();
     root.add(door);door.position.set(-1.311,0,z+.321*s);
     batch((b,F)=>{
       const f=F.sub(0,0,0,PI*.5);
       f.box(0,.814,.019,.614,.761,.046,0x212a2f);
       for(let s of [-1,1])f.box(.297*s,1.569,.03,.041,2.32,.053,0x252d30);
       for(const y of [.388,1.27,2.641])f.box(0,y,.036,.63,.066,.051,0x151c20);
       f.box(-s*.225,1.394,-.055,.038,.774,.054,ochre,5);
     },door);
     doors.push([door,z,s])
   }
   // The accessible front platform, dashboard, reader and grab poles
   // remain in the same reference frame during the ride.
   batch((b,f)=>{
      f.box(0,2.662,0,2.314,.064,11.687,0xb0b4ae);
      f.box(0,1.188,0,2.299,.046,11.793,0x535453);
      for(let side of [-1,1]){
        f.box(.858*side,2.597,-.241,.269,.047,10.749,0xfff7dd,0,0,.793);
        for(let z of [-4.19,-2.68,.48,2.08,4.274]){
          f.tube([.703*side,1.179,z],[.703*side,2.628,z],.019,ochre,.019,5);
          f.box(.703*side,1.37,z,.053,.128,.054,night)
        }
        for(let z=-4.726;z<3.7;z+=.876){
          if(side<0&&z<-.95&&z>-2.788)continue;
          const x=side*.773;
          f.box(x,1.422,z,.55,.127,.461,0x32414b);
          f.box(x,1.718,z-.23,.554,.582,.078,0x1c506c);
          f.box(x,2.026,z-.229,.374,.049,.077,ochre,5)
        }
        f.tube([side*.609,2.489,-5.339],[side*.609,2.489,4.254],.022,ochre,.022,5)
      }
      f.box(0,1.321,5.688,2.324,.231,.473,0x252c2d);
      f.box(.661,1.457,5.417,.73,.13,.449,slate);
      f.tube([.118,.59,4.758],[.118,1.589,4.758],.035,0x34393a,.035,5);
      const fare=f.sub(.118,1.58,4.762,PI);
      fare.box(0,0,0,.238,.328,.136,0x182328);
      fare.box(0,.006,.057,.229,.314,.053,0x246890);
      fare.box(0,.054,.091,.179,.107,.021,0x101f1d);
      fare.print(0,.058,.11,.169,.062,atlas.label('TAP CARD','#deffce','monospace',2,'',192,64),.6);
      fare.tube([0,-.068,.08],[0,-.068,.101],.073,0x0f3442,.071,5);
      for(let j=0;j<13;j++)f.box(.35+j*.05,1.514,5.18,.018,.016,.015,j%3?0x469f6e:0xfda326,0,0,.71);
      f.box(0,2.539,5.533,2.277,.158,.381,0x141c1f);
      f.box(-.973,1.841,5.809,.034,1.756,.04,ochre,5);
      const hand=i=>[.659+.219*cos(i*TAU/24),1.481+.111*sin(i*TAU/24),5.251+.148*sin(i*TAU/24)];
      for(let i=0;i<24;i++)f.tube(hand(i),hand(i+1),.014,0x111212,.014,0,0,4)
   },root);
   // Seated figures are for the silhouette behind the tinted side glass.
   batch((b,f)=>{
     const passenger=(x,z,driver=false)=>{
       const cloth=driver?0x183348:pick([0x584039,0x967249,0x744230,0x334259,0x2a4b4c]);
       f.tube([x,1.417,z],[x,1.887,z+.021],.147,cloth,.186);
       f.tube([x,1.9,z+.012],[x,2.035,z+.064],.062,0xb98763,.101);
       f.tube([x-.006,2.029,z+.062],[x-.006,2.111,z+.039],.105,0x332627,.078);
       for(const s of [-1,1]){
          f.tube([x+.152*s,1.838,z+.038],[x+.203*s,1.615,z+.15],.057,cloth,.054);
          f.tube([x+.203*s,1.615,z+.15],[x+.166*s,1.592,z+.41],.047,cloth,.039)
       }
     };
     passenger(.659,4.85,true);
     for(const [x,z] of [[-.741,3.16],[.711,1.413],[.702,-.257],[-.724,-3.672],[.798,-3.696],[.72,-4.517]])passenger(x,z)
   },root);
   animations.push(t=>{
     const q=cityBusPosition(t,way),{x,z,sign}=q;
     root.visible=true;root.position.set(x,street(x,z),z);
     root.rotation.set(-sign*atan2(street(x,z+4)-street(x,z-4),8),way?PI:0,0,'YXZ');
     for(const wheel of moving)wheel.rotation.x=sign*z/.485;
     const arc=(1-cos(TAU*min(1,(t%2.72)/1.893)))*.588*U.rain.value;
     for(const [w,s] of wipers)w.rotation.z=arc*s;
     for(const [door,stop,s] of doors){
        door.position.z=stop+s*(.321+q.doors*.493);
        door.position.x=-1.311-q.doors*.049
     }
     const bus=U.busBounds.value;
     if(way===0){bus.x=x;bus.y=z}else{bus.z=x;bus.w=z}
   });
   return root
 }
 const buses=[build(0),build(1)];
 spec.trolley=(st,portrait)=>{
   const bus=buses[0],q=cityBusPosition(st.t,0);
   bus.updateMatrixWorld(true);
   const eye=bus.localToWorld(v(-.513,1.907+.007*sin(st.t*6.74),4.983));
   return [eye,PI-.092+st.yaw,clamp(.077+st.pitch-.041,-1.18,1.24),.926-.041*portrait]
 }
}


// A clothed walker covers 20–45 pixels at the far side of an intersection.
// Keep the original gait, offsets, accessories and colours but skin a single
// coarse suit to the same joint matrices instead of drawing fingers and faces.
function distantWalker(node,rig,U){
 const {joints,torso,pelvis,limbs,prop,profile,jeans,complexion,coat,bag,pack,slim,style}=rig;
 const {Shape,canvas,matte,skin}=Life,m=new Shape();
 m.joints=joints;
 const hair=[0x583c2a,0x201b1a,0x716a5e,0x38271d,0x7c5c3f,0x1b1513,0x583526][style%7];
 m.use(torso);
 m.grid(9,5,(u,t)=>{
    const [y,w,d]=profile[[0,1,3,4,6,7][Math.round(5*t)]];
    return {p:[w*sin(u*TAU),y,d*cos(u*TAU)+.017*t],c:shade(coat,.76+.18*t)}
 },coat,canvas);
 m.ell([0,1.546,.045],[.097,.177,.105],complexion,skin,7,5);
 m.ell([0,1.657,.024],[.103,.085,.111],hair,matte,7,4);
 if(slim)m.ell([0,1.543,-.054],[.108,.17,.067],hair,matte,6,3);
 if(pack)m.ell([0,1.165,-.162],[.151,.227,.119],0x3d4147,canvas,6,4);
 m.use(pelvis);m.ell([0,.827,0],[.182,.116,.125],jeans,canvas,7,3);
 const limb=(joint,len,r0,r1,tint)=>{
   m.use(joint);
   m.grid(5,2,(u,t)=>{
      const r=mix(r0,r1,t)*(t===.5?1.042:.962);
      return [r*sin(TAU*u),r*cos(TAU*u),(len+.079)*t-.049]
   },tint,canvas)
 };
 for(const {thigh,shin,boot,upper,lower,hand} of limbs){
    limb(thigh,.402,.096,.07,jeans);limb(shin,.36,.072,.055,jeans);
    m.use(boot);m.ell([0,-.024,.047],[.064,.066,.147],0x322e29,matte,6,3);
    limb(upper,.309,.078,.061,coat);limb(lower,.236,.067,.047,coat);
    m.use(hand);m.ell([0,-.052,.011],[.042,.077,.042],complexion,skin,5,3)
 }
 if(bag){
   m.use(prop);m.ell([0,-.386,0],[.119,.223,.194],0xc19f76,canvas,6,4)
 }
 const clone=m.build(node.parent,U,{cloth:true,bounds:new T.Sphere(v(0,.92,.058),1.31)});
 clone.scale.copy(node.scale);
 return clone
}

// Actors share articulated clothing, heads, accessories and gait palettes.
// Replicas live on different blocks. Only nearby actors enter the draw list.
async function cityFootTraffic(spec){
 const {decor,U,ground,keep}=spec;
 const portraits=keep(await loadHarbourPortraits([0,1,2,3]));
 const library=new T.Group(),models=[],actors=[];
 const profiles=[
    [.976,1,13,0xb35535,'walk','tote'],[1.032,2,4,0x294657,'walk','pack'],
    [1.017,0,11,0x43594b,'walk',''],[1.061,3,3,0xbc8437,'walk',''],
    [.969,1,10,0x8d4851,'walk','pack'],[1.026,2,14,0x333535,'walk',''],
    [.981,1,12,0xd4b88e,'walk',''],[1.086,0,6,0x305868,'walk','pack'],
    [.956,1,14,0xa55944,'phone','tote'],[1.051,0,12,0x204355,'look','pack'],
    [1.006,3,7,0x504244,'phone',''],[.965,1,9,0x878966,'ask','tote'],
    [1.073,2,0,0x455c69,'ask',''],[1.031,0,11,0x8c5738,'look','']
 ].map(p=>[0,0,0,...p]);
 const speed=i=>[1.106,1.291,1.098,1.145,1.169,1.342,1.087,1.189][i];
 // Generate the prototypes once. The parent-local origin is the shoe sole.
 marketVisitors({decor:library,U,portraits,street:()=>-.037,ensemble:{
   profiles,speed,register(i,node,head,cover,frame,rig){
      models.push({node,head,cover,frame,proxy:distantWalker(node,rig,U)})
   }
 }});
 function add(i,loc){
    const {node,head,cover,proxy}=models[i],group=new T.Group(),mesh=node.clone(),far=proxy.clone();
    group.add(mesh,cover.clone(),far);decor.add(group);
    group.scale.setScalar(R(.966,1.041));
    group.visible=false;
    actors.push({group,mesh,far,pivot:mesh.children[node.children.indexOf(head)],cover:group.children[1],loc,i})
 }
 const still=(i,x,z,a)=>add(i,()=>[x,z,a]);
 const waits=[
    [8,-16.09,-160.16,2.51],[10,-18.481,-162.36,.806],[9,-20.41,-162.94,.076],
    [12,-13.44,-150.151,1.63],[11,-12.147,-150.518,-1.248],[13,-32.315,-141.672,2.755],
    [10,5.964,-155.626,-1.826],[8,8.7,-152.936,-1.27],[12,7.184,-158.58,-2.013],
    [13,-5.603,-115.66,2.315],[9,9.115,-93.719,.535],[11,8.36,-95.26,.417],
    [8,-6.269,-46.102,1.824],[12,-6.327,-48.267,1.086],
    [11,-9.754,-14.707,-.328],[10,-10.104,-13.56,2.746],[9,6.575,-12.356,.331],
    [13,7.552,10.632,1.008],[11,8.822,11.362,-1.667],[8,-10.111,23.541,-1.178],
    [10,6.513,89.616,-1.353],[13,5.881,92.718,-1.117],
    [8,9.443,111.163,2.704],[9,9.921,110.672,.281],[12,8.647,107.337,-.356],
    [8,-9.78,126.228,-1.094],[11,9.092,134.52,1.371],[13,10.053,134.984,-2.012],
    [12,8.338,138.447,.482],[10,8.529,139.872,2.421],[8,5.763,154.271,-1.668],
    [12,-5.993,153.401,2.25],[11,-5.193,152.8,-1.39],[9,9.274,210.315,1.283],
    [10,8.959,216.334,2.216],[8,7.897,217.418,1.808],[12,9.873,230.632,1.552],
    [11,-83.778,6.748,.821],[9,-84.377,7.079,1.846],[8,-56.92,-6.94,1.06],
    [8,-154.312,-124.656,1.153],[13,-153.394,-124.461,-1.109],
    [9,-169.21,-146.118,.526],[11,-138.46,-143.665,-.503],[10,-134.52,-149.14,-2.039]
 ];
 if(!spec.people)for(const row of waits)still(...row);
 // Near one end of a walking loop, turn around on a semicircle so there
 // is no teleport, backward slide or abrupt heading change.
 function circuit(i,x,a,z,w,offset,rotate=false){
   const span=z-a,r=w*.5,circ=PI*r,cycle=2*(span+circ);
   add(i,t=>{
     const d=(offset+speed(i)*t)%cycle;
     let u,l,angle;
     if(d<span){u=-r;l=a+d;angle=0}
     else if(d<span+circ){
       angle=(d-span)/r;u=-r*cos(angle);l=z+r*sin(angle)
     }else if(d<span*2+circ){u=r;l=z-(d-span-circ);angle=PI}
     else{
       angle=PI+(d-span*2-circ)/r;
       u=-r*cos(angle);l=a+r*sin(angle)
     }
     return rotate?[l,x-u,angle+PI*.5]:[x+u,l,angle]
   })
 }
 if(spec.people)spec.people(add,still,speed);
 else{
 let n=0;
 for(const [a,z] of [[-321,-203],[-161,-13],[12,152],[180,310]]){
   for(const side of [-1,1]){
     const x=side>0?8.492:-8.14;
     for(let j=0;j<10;j++)circuit((n++*5+j%3)%8,x,a,z,side<0?2.4:1.996,2*(z-a)*(j+R(.13,.757))/10)
   }
 }
 for(let j=0;j<8;j++){
   circuit(j%8,j%2?7.161:-7.074,-98,-13,1.34,23*j,true);
   circuit((j+3)%8,-143,-181,-123,12,22*j);
   circuit((j+4)%8,-26.82,-144,-124,10,11*j,true)
 }
 }
 const clip=new T.Frustum(),matrix=new T.Matrix4(),bound=new T.Sphere(v(),1.72);
 spec.crowd=(cam,t)=>{
   clip.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const o of models)o.frame(t);
   for(const {group,mesh,far,pivot,cover,loc,i} of actors){
     const [x,z,a,level]=loc(t),distance=(x-cam.position.x)**2+(z-cam.position.z)**2;
     if(distance>141**2||distance<.49**2){group.visible=false;continue}
     const y=level??ground(x,z);
     bound.center.set(x,y+.918,z);
     group.visible=clip.intersectsSphere(bound);
     if(!group.visible)continue;
     group.position.set(x,y+.009,z);
     group.rotation.y=a;
     // Hysteresis avoids switching meshes twice during a short step.
     const limit=(spec.compact?18:26)+(mesh.visible?1.25:0);
     mesh.visible=distance<limit*limit;far.visible=!mesh.visible;
     if(mesh.visible){
       pivot.position.copy(models[i].head.position);pivot.quaternion.copy(models[i].head.quaternion)
     }
     cover.visible=distance<54*54;
     if(cover.visible){
       const tilt=level==null?(ground(x,z+.35)-ground(x,z-.35))/.7:0;
       cover.position.y=.019;
       cover.rotation.x=-PI*.5-tilt*cos(a);
       cover.rotation.y=tilt*sin(a)
     }
   }
 }
}


// Cross traffic stays off the Granville transit mall. All runs cross
// during the east-west phase of the same 36-second signal controller.
function downtownTraffic(spec){
 const {batch,street,U,keep,decor,animations,atlas}=spec;
 const carShadow=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;void main(){
      vec2 q=abs(p);
      float a=1.-smoothstep(.53,.98,max(q.x,q.y));
      gl_FragColor=vec4(.035,.048,.065,.79*a);
    }`}));
 const plane=new T.PlaneGeometry(2.7,5.88);
 const black=0x191f21,tire=0x131516,metal=0xa0a6a2;
 const fleet=[0x93322b,0xe6e3dc,0x213a58,0x43525a,0xd8a024,0x536a7b,0xa8b4be,0x243630,0x33322c];
 function car(color,van,cab){
   const root=new T.Group();
   const cast=new T.Mesh(plane,carShadow);cast.rotation.x=-PI*.5;cast.position.y=.032;
   root.add(cast);
   batch((b,f)=>{
     const color2=shade(color,.771);
     // The cross sections turn in at the grill, roof and rear deck.
     const top=van?1.676:1.455;
     const section=[[-2.217,.769,.683,.653,.931],[-2.063,.875,.805,.695,1.04],
       [van?-1.812:-1.344,.926,.862,.739,van?1.547:1.126],
       [-.901,.932,.906,.727,top-.058],[-.401,.918,.922,.727,top],
       [.396,.917,.899,.727,top-.055],[1.153,.909,.837,.81,1.031],
       [1.979,.846,.714,.777,.868],[2.251,.762,.638,.712,.727]];
     const V=(i,j,s)=>{
       const [z,w,y,r,t]=section[i];
       return [[s*w*.96,.198,z],[s*w,.337,z],[s*w,y,z],[s*(w-.029),y+.078,z],[s*r,t,z],[s*r*.66,t+.045,z],[0,t+.058,z]][j]
     };
     for(let s of [-1,1])for(let j=0;j<section.length-1;j++){
       for(let i=0;i<6;i++){
         const glass=j>=2&&j<6&&i===3||(j===5||j===2||j===1&&van)&&i>3;
         const dye=i===0?black:glass?0x194054:i===1?color2:color;
         b.use(glass?5:0).quad(V(j,i,s),V(j+1,i,s),V(j+1,i+1,s),V(j,i+1,s),dye);
       }
       if(j>=2&&j<=5){
          const k=j===4?.047:.031;
          b.use().rod(V(j,2,s),V(j,4,s),k,j===4?black:color,k,4);
          b.rod(V(j,2,s),V(j+1,2,s),.021,metal,.021,4)
       }
     }
     for(let s of [-1,1])for(let i of [0,8]){
       for(let j=1;j<6;j++)b.use().tri([0,.218,section[i][0]],V(i,j,s),V(i,j+1,s),shade(color,.887));
     }
     for(const s of [-1,1]){
       for(let a of [-1.393,1.413]){
          const x=s*.932;
          const side=f.sub(x,.337,a,-s*PI*.5);
          side.tube([0,0,-.189],[0,0,.041],.331,tire,.331,0,0,12);
          side.tube([0,0,.04],[0,0,.063],.218,metal,.212,5,0,12);
          side.tube([0,0,.063],[0,0,.075],.163,black,.163,5,0,12);
          for(let k=0;k<6;k++){
             const a=k*TAU/6;
             side.tube([0,0,.081],[cos(a)*.206,sin(a)*.206,.084],.022,metal,.014,5,0,4)
          }
          side.tube([0,0,.091],[0,0,.109],.076,metal,.073,5,0,8)
       }
       f.box(.972*s,.996,.789,.178,.121,.226,color,5);
       f.box(.973*s,1.007,.668,.146,.089,.032,metal,5);
       f.box(.616*s,.659,2.244,.282,.096,.083,0xfff3d5,0,0,1.64);
       f.box(.576*s,.654,-2.209,.336,.132,.073,0xf31206,0,0,1.88);
       f.box(.915*s,.737,-.26,.044,.037,.237,metal,5);
       f.box(.913*s,.726,-1.002,.044,.037,.21,metal,5)
     }
     f.box(0,.502,2.258,1.03,.262,.064,black);
     for(let k=0;k<3;k++)f.box(0,.461+.061*k,2.299,.966,.016,.033,metal,5);
     for(const k of [-1,1])f.box(0,.398,k>0?2.326:-2.246,.349,.138,.042,0xe9eada);
     if(cab){
       f.box(0,top+.132,-.192,.623,.171,.216,0xffcf4d,0,0,.45);
       f.print(0,top+.139,-.077,.554,.144,atlas.label('TAXI','#23241e','bold sans-serif',6,'#ffda76',192,64),.44);
       for(let s of [-1,1])f.box(.93*s,.826,-.17,.028,.071,2.717,0x252b2c)
     }
   },root);
   return root
 }
 const models=fleet.map((col,i)=>car(col,i===1||i===5||i===7,i===4));
 const runs=[];
 function add(z,phase,s,arrival,type,speed,lane=1){
   const root=models[type].clone();
   const line=z+s*(1.967+(lane-1)*3.276);
   root.rotation.order='YXZ';root.rotation.y=s*PI*.5;
   root.visible=false;decor.add(root);
   runs.push({root,line,phase,s,arrival,speed,z})
 }
 for(const [z,k] of [[0,20],[-176.8,19],[165.3,0],[329.8,18],[-352,0]]){
    for(const s of [-1,1]){
       const j=z===0?1:z>0?0:2;
       add(z,k,s,s===1?3.2:4.1,j+(s===1?0:2),9.45);
       add(z,k,s,s===1?12.93:10.37,(5+j+(s===1?4:0))%9,8.41)
    }
 }
 for(let s of [-1,1]){
   add(-176.8,19,s,7.27,4,10.27,2);
   add(-176.8,19,s,11.84,6,8.88,3);
   add(165.3,0,s,7.04,7,9.52,2)
 }
 animations.push(t=>{
    for(const {root,line,phase,s,arrival,speed,z} of runs){
      const dt=((t+88-phase-arrival+360)%36)-18;
      let x=s*speed*dt;
      if(z===0&&x< -88||z===-176.8&&abs(x)>146){root.visible=false;continue}
      root.visible=true;
      root.position.set(x,street(x,line),line);
      root.rotation.x=-s*atan2(street(x+2,line)-street(x-2,line),4)
    }
 })
}
