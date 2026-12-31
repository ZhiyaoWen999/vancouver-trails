// Working waterfront. Preserve the measured bare-earth tile and put quay
// walls, the raised rail bed and floating ferry berths on separate layers.
function bcQuayOutline(){
 const south=[[3001,685],[2400,703],[1745,448],[1417,521],[1179,594],[1062,573],[771,483],[571,392],[405,294]];
 const shore=[...bcDocks.edge,...south];
 function contains(p,x,z){
   let yes=false;
   for(let i=0,j=p.length-1;i<p.length;j=i++){
     const a=p[j],b=p[i];
     if((a[1]>z)!==(b[1]>z)&&x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))yes=!yes
   }
   return yes
 }
 const ground=(x,z)=>{
   let j=1;
   while(j<south.length-1&&x<south[j][0])j++;
   const [a,b]=south[j-1],[u,v]=south[j];
   if(z>mix(b,v,(x-a)/(u-a)))return null;
   return contains(shore,x,z)?4.05:-3.4
 };
 return {shore,contains,ground}
}
function bcShipping(S){
 const g=S.batch(),rng=habitatRandom(17458),{shore,contains}=S.quays;
 const H=4.43;
 const steel=0x869195,black=0x232d36,ivory=0xe8e9e2;
 const pink=0xbd5346,navy=0x234268;
 // The map polygon supplies the high-water boundary, not the colour texture.
 const earth=S.earth;
 S.earth=(x,z)=>x>398&&x<3001&&z<711&&z>-531&&S.quays.ground(x,z)!==null?-3.4:earth(x,z);
 bcPlatform(g.use('asphalt'),shore,-4,H,0x827e76,0x586364);
 bcPlatform(g.use('asphalt'),bcDocks.yard,H-.3,H+.19,0x554f45,0x515350);
 bcPlatform(g.use('stone'),bcDocks.apron,-2,H+.32,0x9b9b91,0x617172);
 for(const [id,outline] of bcDocks.piers){
   const high=id===598231691?2.56:id===41743014?4.46:2.076;
   bcPlatform(g.use('stone'),outline,-1.2,high,0xa4a49c,0x424d50)
 }
 const fleet=[0x933932,0x344859,0x71493b,0xced0c3,0x2c6f6c,0xb58d55,0x254778,0x425f67,0x637486,0xba6039];
 const cargo=()=>fleet[Math.floor(rng(0,fleet.length))];
 for(const [uid,coords] of bcDocks.tracks){
   const line=bcWalkLine(coords),level=H+.29;
   bcRibbon(g.use(),coords.map(([x,z])=>[x,level,z]),3.74,uid%3?0x655e53:0x776f62);
   for(let side of [-.732,.732]){
     bcRibbon(g.use('alloy'),line.distance.map(m=>{
       const [x,z]=line.at(m,side);return [x,level+.115,z]
     }),.17,0xaba69a)
   }
   const west=uid===689589199;
   if(!west&&![85213972,85213981,85214000,85214014,949249832].includes(uid))continue;
   const pitch=west?25.6:18.7,count=west?8:Math.floor(min(40,(line.length-54)/pitch));
   for(let k=0;k<count;k++){
     const m=west?line.length-19-pitch*k:(uid===949249832?182:22)+pitch*k;
     if(m+13>line.length)break;
     const [x,z]=line.at(m),[a,b]=line.at(m-7),[u,v]=line.at(m+7);
     const rot=atan2(v-b,u-a),P=bcFrame(x,z,rot),box=(x,y,z,w,h,d,c)=>g.use().box(...P(x,level+y,z),w,h,d,c,rot);
     box(0,.771,0,pitch-.45,.68,2.844,black);
     if(west){
       const head=k===count-1;
       box(0,1.476,0,24.93,1.468,2.961,navy);
       box(0,3.676,0,24.79,3.49,2.952,head?navy:ivory);
       box(0,2.314,0,24.81,.457,2.982,0xeaae37);
       box(0,5.469,0,24.66,.396,2.527,head?navy:0xb5bcbf);
       if(head){box(-10.716,3.77,0,3.329,2.565,2.968,0xe6b33d);box(-9.96,5.862,0,3.648,1.215,2.581,navy)}
       else for(let s of [-1,1]){
         for(let j=0;j<2;j++)bcWindows(g,P(-10.2,level+2.77+1.58*j,1.482*s),P(10.2,level+2.77+1.58*j,1.482*s),.81,1,13,0x162e49,.12);
         for(let w of [-9.46,9.46])box(w,2.541,s*1.511,1.29,2.94,.065,0x999e97)
       }
     }else if(uid===85213972){
       g.use('alloy').rod(P(-8.62,level+2.54,0),P(8.62,level+2.54,0),1.488,0x283238,1.488,6,true);
       box(0,4.135,0,2.48,.327,1.457,0x444b4d);
       for(let s of [-1,1])box(s*7.21,2.53,0,.328,2.998,2.998,0x664b32)
     }else{
       box(0,2.422,0,17.86,2.66,2.75,cargo());
       if(rng()>.499)box(0,5.122,0,17.86,2.648,2.75,cargo())
     }
   }
 }
 // Original covered footbridge from the station over the network of rails.
 const line=[[483,327],[533,259],[549,235],[613,200]];
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[X,Z]=line[i],dx=X-x,dz=Z-z;
   const a=atan2(dz,dx),b=bcFrame(x,z,a),w=Math.hypot(dx,dz);
   g.use().box(...b(w*.5,14.6,0),w+1.1,1.09,7.52,0x868f8e,a);
   g.box(...b(w*.5,20.1,0),w+1.1,.711,8.05,0xdadbd3,a);
   for(let s of [-1,1])bcWindows(g,b(0,15.1,s*3.714),b(w,15.1,s*3.714),4.89,1,Math.ceil(w/2.71),0x628a97);
   for(let j=0;j<w;j+=24.9)g.use().box(...b(j,8.617,0),1.321,11.7,4.75,0x7e8582,a)
 }
 const Yard=bcFrame(1252.7,-196.4,.401);
 // A long loading berth and gantry rails. The two rows are distinct from
 // the orange boom cranes; leave the operating apron clear on both sides.
 for(const [x,z,n,maxD,a] of [[1253,-196,54,226,.401],[1929,-86,28,312,.401]]){
   const P=bcFrame(x,z,a);
   for(let k of [8,31])g.use('alloy').box(...P(n*6.35,H+.502,k),n*12.71,.21,1.07,0x424e50,a);
   for(let j=0;j<n;j++)for(let b=0;b<maxD-69;b+=21.75){
     const u=10+j*12.61;
     if(j%14===10||j%14===11||rng()<.105)continue;
     for(let q=0;q<5;q++){
       const v=b+51+q*3.127,[xx,,zz]=P(u,0,v);
       if(!contains(bcDocks.apron,xx,zz))continue;
       const h=2.68*Math.floor(rng(1.07,5.35));
       g.use('paint',.067).box(xx,H+.39+h/2,zz,12.14,h,2.597,cargo(),a)
     }
   }
 }
 const lighthouse=0xf05c3b;
 function crane(u,raised){
   const a=.401,p=(s,h,z)=>Yard(u+s,h+H+.628,z),red=0xc14224;
   const box=(x,y,z,w,h,d,c)=>g.use().box(...p(x,y,z),w,h,d,c,a);
   const beam=(A,B,r,c=red)=>g.use().rod(p(...A),p(...B),r,c,r,4);
   for(const side of [-1,1]){
     const s=side*10.895;
     for(const z of [8,31]){
       box(s,2.426,z,11.63,4.68,3.74,black);
       beam([s,3.7,z],[s*.79,51,z],1.937);
       beam([s,3.7,z],[-s*.79,38,z],.56);
       box(s,7.033,z,6,3.265,3.11,red)
     }
     beam([s*.79,51,8],[s*.79,51,31],2.12);
     beam([s,13,8],[s*.82,42,31],.86);
     beam([s,13,31],[s*.82,42,8],.86);
     beam([s*.89,50,9],[s*.74,86,15],1.358);
     beam([s*.89,50,30],[s*.74,86,15],1.122);
     beam([s*.79,51,-3],[s*.79,51,62],1.973);
     beam([s*.74,86,15],[s*.79,52,61],.239,steel);
     const boom=t=>[s*.79,51+t*(raised?67:1.34),-3-t*(raised?35:72)];
     beam(boom(0),boom(1),1.5);
     for(const f of [.51,.98])beam([s*.74,86,15],boom(f),.233,steel);
     for(let i=0;i<8;i++){
       const f=i/8,y=boom(f);
       beam(y,[-y[0],y[1],y[2]],.66);
       beam([-y[0],y[1],y[2]],boom(f+1/8),.383)
     }
     if(!raised)beam(boom(.47),[side*2,26,-36.84],.121,black)
   }
   if(!raised)box(0,25.974,-36.84,12.44,2.23,3.22,0xffba34);
   box(0,87,15,17.59,1.996,3.34,red);
   box(0,54,41.2,18,7.271,16.97,0xd9d9cf);
   box(0,48,6.316,21.928,4.47,7.913,red);
   box(0,47,-1.24,4.551,4.1,5.98,ivory);
   box(0,47,-3.438,4.68,2.21,1.774,0x325368);
   g.use('beacon').box(...p(0,88.96,15),1.135,1.353,1.27,lighthouse,a);
   S.halo(...p(0,90,15),18,0xff4634)
 }
 for(const [u,b] of [[50,true],[181,false],[252,false],[351,false],[434,true],[523,true],[604,true]])crane(u,b);
 bcMerchandise(g,Yard(272,0,-27),.401,280,0x1f4a66,cargo);
 for(const x of [2327,2376,2725]){
   const P=bcFrame(x,0,.002);
   let z=x>2510?272:410;
   if(S.base(x,z)<=0)continue;
   for(let j=0;j<4;j++)for(let m=0;m<7;m++){
     const [X,,Z]=P(j*9.74,0,z+m*9.79);
     g.use().rod([X,3,Z],[X,43,Z],4.79,0xc8c4b3,4.79,8,true)
   }
   g.box(x+18,47,z+32,13.7,8.221,55.96,0xcbc6b7)
 }
 // CRAB Park, between the heliport and the container terminal.
 const grass=[[844,268],[894,286],[966,303],[1015,314],[1045,303],[1093,297],[1087,379],[1053,405],[969,381],[886,343]];
 bcPlatform(g.use('meadow'),grass,H-.06,H+.33,0x657d41);
 for(let j=0;j<108;j++){
   const x=rng(833,1096),z=rng(277,405);
   if(!contains(grass,x,z))continue;
   const h=rng(8,18.5);
   S.crown(x,H+h*.53,z,h*1.05,h,0x48673c)
 }
 for(let j=0;j<24;j++){
   const x=477+j*29.7,z=245+(x-489)*.419;
   g.use().rod([x,H,z],[x,24,z],.239,steel,.169,4);
   g.use('lamp').box(x,24.05,z,3.834,.57,1.163,0xfeeca7,.41);
   S.halo(x,24.96,z,9.94,0xffb65b)
 }
 S.mount(g);
 bcBurrardFerry(S);bcHeliport(S);
 S.quayHeight=(x,z)=>{
   if(x<388||x>3002||z< -352||z>707)return -3;
   const u=(x-1252.7)*.921+(z+196.4)*.39,b=(z+196.4)*.921-(x-1252.7)*.39;
   if(u>0&&u<706&&b<62&&b>-63){
     if([50,181,252,351,434,523,604].some(s=>abs(s-u)<12))return 97;
     if(u>133&&u<415&&b>-47&&b<-5)return 35
   }
   if(contains(bcDocks.apron,x,z))return 17;
   if(x>829&&x<941&&z>166&&z<251)return 10;
   if(x<716&&contains(bcDocks.piers.find(q=>q[0]===598231691)[1],x,z))return 14;
   return -3
 }
}


// Both the working ship at Centerm and the ships at anchor use the
// same flared bow and stern profile. Their hulls continue below water.
function bcMerchandise(g,[x,y,z],a,len,col,cargo=null){
 const P=bcFrame(x,z,a),v=len/266;
 const pt=(u,h,s)=>P(u*v,y+h*v,s*v);
 const box=(u,h,s,w,b,d,c)=>g.use().box(...pt(u,h,s),w*v,b*v,d*v,c,a);
 const w=(t,h)=>17.516*(1-.931*ease(.806,1,t)**1.62-.356*ease(.131,0,t))*(.821+.181*ease(-4,13,h));
 for(const [lo,hi,c] of [[-4,1.05,0xb23627],[1.05,14.33,col],[14.33,15.08,0xfbca67]]){
   const p=(t,b,k)=>pt(-133+t*266+(b+lo)*.548*ease(.883,1,t),b+lo+3.27*ease(.817,1,t)*ease(4,14,lo+b),k*w(t,b+lo));
   for(let r=0;r<16;r++){
     const i=r/16,j=(r+1)/16;
     for(let k of [-1,1])g.use().quad(p(i,0,k),p(j,0,k),p(j,hi-lo,k),p(i,hi-lo,k),shade(c,.78),c);
     if(hi>15)g.quad(p(i,hi-lo,-1),p(j,hi-lo,-1),p(j,hi-lo,1),p(i,hi-lo,1),shade(cargo?0x5c787d:0x9c6b50,.82))
   }
   for(let t of [0,1])g.quad(p(t,0,-1),p(t,0,1),p(t,hi-lo,1),p(t,hi-lo,-1),c)
 }
 box(-98,23.52,0,22,17,24.76,0xeceadf);
 box(-97,35,0,17,6,34,0xefeee5);
 box(-96.16,37,0,19,1.71,35.1,0x263d4e);
 box(-96.16,38.36,0,20.11,.9,35.5,0xd9d7d1);
 box(-112,29.88,0,11,29.25,13.34,0x913f30);
 box(-112,43.79,0,11.82,4.61,13.44,0x203449);
 for(let k of [-1,1]){
   for(let i=0;i<5;i++)box(-96.83,17.8+i*2.968,k*12.475,17.941,.976,.567,0x2d4753);
   g.use('beacon').box(...pt(-94.2,38,k*17.95),1.47*v,.92*v,.868*v,k<0?0xf45d36:0x20d6a4,a);
   g.use().rod(pt(-88,38,k*10),pt(-93,48,0),.419*v,0xd7dcd8,.227*v,4)
 }
 g.rod(pt(-93,38,0),pt(-93,51,0),.687*v,0xa7aea8,.387*v,4);
 box(-93,47,0,3.52,.83,9.768,0xe9e8e5);
 g.rod(pt(124,18,0),pt(124,29,0),.47*v,0xddd9ca,.269*v,4);
 if(cargo){
   for(let i=0;i<15;i++)for(let j=-5;j<=5;j++){
     if((i===14&&abs(j)>3)||(i===13&&abs(j)>4))continue;
     const count=2+((i+Math.floor(j/3)+4)%3)-(i===14?1:0);
     for(let k=0;k<count;k++){
       box(i*12.55-77,16.4+2.68*k,j*2.771,12.05,2.59,2.571,cargo())
     }
   }
 }else for(let j=0;j<5;j++){
   const u=-63+j*37;
   box(u,16.1,0,30.067,2.185,25.9,shade(col,1.35));
   if(j>3)continue;
   g.rod(pt(u+12,17,0),pt(u+13,33,0),1.374*v,0xe0bf7b,.904*v,4);
   g.rod(pt(u+13,33,0),pt(u+41,22,0),.927*v,0xd2ad66,.635*v,4)
 }
}

function bcBurrardFerry(S){
 const g=S.batch(),white=0xecefea,dark=0x21435c,blue=0x294a75;
 const a=-.491,P=bcFrame(617.5,209.3,a);
 const box=(u,y,v,w,h,d,c)=>g.use().box(...P(u,y,v),w,h,d,c,a);
 box(-7.92,6.24,0,17.451,7.46,82.12,0xc9d2d0);
 box(-7.92,10.49,0,19.62,2.23,82.8,0x63818b);
 for(let j=-1;j<=1;j++){
   const z=33.11*j;
   box(27,7.76,z,57.67,.76,8.13,0xd9dbcf);
   for(let i=0;i<5;i++){
     const u=3.157+i*12.31;
     box(u,4.56,z,1.404,6.38,3.16,white);
     box(u,8.24,z,.71,.75,7.28,0x719195)
   }
   for(const k of [-1,1])bcWindows(g,P(-1,4.84,z+k*3.713),P(54,4.84,z+k*3.713),2.75,1,19,0x47788c);
   S.halo(...P(51,7.534,z),4.96)
 }
 for(let j=-2;j<=2;j++)box(-9.34,11.795,13.927*j,6.11,.914,6.758,0x59717a);
 bcWindows(g,P(-6,7.54,-39),P(-6,7.54,38),2.46,1,28,0x294452);
 const northWalk=[[544,200],[543,174],[606,141],[648,119]];
 bcRibbon(g.use('deck'),northWalk.map(([x,z])=>[x,1.24,z]),4.38,0x81878a,.97);
 S.mount(g);
 for(let n=0;n<2;n++){
   const ferry=S.group(),boat=S.batch();
   // Two enclosed passenger decks sit between the twin hulls. The wheelhouse
   // is amidships, with equal fenders for running in both directions.
   for(const k of [-1,1]){
     boat.use().ell(0,.254,k*4.45,16.428,2.19,1.557,dark,18,6);
     boat.box(0,1.38,k*5.271,31.604,.56,1.639,0x141e2a);
     boat.box(0,2.041,k*5.039,31.334,.361,1.616,0xfec146);
     for(let j=-5;j<=5;j++)boat.box(j*2.825,2.04,k*5.88,.441,1.858,.416,0x2c4246);
     bcWindows(boat,[-14.13,3.33,k*5.564],[14.13,3.33,k*5.564],1.727,1,14,0x142f4a);
     for(let s of [-1,1])boat.box(k*15.953,3.443,s*3.68,.658,3.532,.848,dark);
     boat.box(k*15.613,4.251,0,.544,1.31,10.35,0x254963);
     boat.box(k*15.687,5.32,0,1.414,.508,11.94,white);
     boat.use('lamp').ell(k*15.838,6.065,0,.451,.486,.484,0xffedb5,8,5)
   }
   boat.use().box(0,3.697,0,30.939,3.274,11.04,white);
   boat.box(0,5.589,0,31.78,.547,11.604,0xc6d2d1);
   boat.box(0,6.713,0,7.6,2.52,10.59,white);
   boat.box(0,7.481,0,7.729,1.217,10.627,blue);
   boat.box(0,8.287,0,8.181,.513,10.852,white);
   boat.rod([0,8.212,0],[0,11.614,0],.126,white,.103,4);
   boat.box(0,10.421,0,1.144,.342,2.541,0xdfe5df);
   S.mount(boat,ferry,true);
   const path=bcCurve([[657,209],[764,152],[822,84],[856,-128],[968,-622],[1220,-1260],[1437,-2149],[1557,-2922]]);
   S.animations.push(t=>{
     const m=n?path.length*clamp(.501+.496*sin(t*.0066-.549)):0;
     const [x,z]=path.at(m),[X,Z]=path.at(m+.283);
     ferry.position.set(x,.12*sin(1.13*t+n),z);ferry.rotation.y=n?-atan2(Z-z,X-x): -a
   })
 }
}


// The heliport floats off the service apron immediately east of SeaBus.
// The deck outline comes from OSM. Pads and static aircraft are illustrative.
function bcHeliport(S){
 const a=.4127,P=bcFrame(884.45,210.14,a),g=S.batch(),cream=0xd7d2bb,ink=0x2b3738;
 const box=(x,y,z,w,h,d,c)=>g.use().box(...P(x,y,z),w,h,d,c,a);
 const line=(x,z,u,v,w,y,c)=>bcRibbon(g.use(),[P(x,y,z),P(u,y,v)],w,c);
 // Mooring piles, safety net and illuminated perimeter.
 for(const k of [-1,1]){
   for(let j=0;j<=19;j++){
     const x=-44+4.63*j;
     g.use('beacon').box(...P(x,4.641,17.42*k),.417,.136,.55,0x79d1a1,a);
     if(j%2)S.halo(...P(x,4.95,17.42*k),2.368,0x7dffcd);
     if(j%6===0)g.use('alloy').rod(P(x,-2,18.49*k),P(x,6.46,18.49*k),.32,ink,.31,6,true)
   }
   line(-44,16.25*k,44,16.25*k,.47,4.59,0xc78539);
   box(0,4.46,17.741*k,90,.174,.92,ink);
   box(0,4.31,k*18.23,90,.126,1.121,0x999386)
 }
 for(const x of [-31.2,-10.4,10.4,31.2]){
   g.use('asphalt').rod(P(x,4.47,0),P(x,4.562,0),9.74,0x575e60,9.74,32,true);
   const ring=[];
   for(let i=0;i<=40;i++)ring.push(P(x+8.72*sin(TAU*i/40),4.637,8.72*cos(TAU*i/40)));
   bcRibbon(g.use(),ring,.381,0xebce69);
   for(const sign of [-1,1])line(x+sign*2,-3.51,x+sign*2,3.51,.866,4.645,cream);
   line(x-2,0,x+2,0,.831,4.651,cream)
 }
 const helijet=(x,rot,red)=>{
   const [X,,Z]=P(x,0,.85),Q=bcFrame(X,Z,rot),navy=red?0xa83b32:0x265269;
   const M=(u,h,v)=>Q(u,4.72+h,v);
   const bx=(x,y,z,w,h,d,c)=>g.use().box(...M(x,y,z),w,h,d,c,rot);
   const beam=(p,q,w,c,r=w)=>g.use().rod(M(...p),M(...q),w,c,r,6,true);
   g.use('paint',.43).ell(...M(0,1.809,0),1.27,1.346,3.863,0xe7e8e2,22,12,rot);
   g.use().ell(...M(0,2.804,.343),1.09,.788,2.476,navy,15,9,rot);
   g.use('glass').ell(...M(0,2.049,-2.217),1.13,.979,1.753,0x132f45,18,9,rot);
   for(let k of [-1,1]){
     beam([0,2.98,-2.971],[0,1.85,-3.981],.057,cream);
     beam([k*1.168,.313,-1.71],[k*.726,1.507,-.748],.114,ink);
     beam([k*1.166,.291,1.166],[k*.69,1.671,.814],.128,ink);
     beam([k*1.222,.141,-2.142],[k*1.222,.141,2.46],.113,0x2c3434);
     bx(k*1.205,1.781,.203,.095,1.019,2.71,0xbec7c6);
     for(let j=-1;j<=1;j++)bx(k*1.243,2.116,.173+.905*j,.118,.702,.781,0x20384a);
     bx(k*1.131,1.336,.08,.241,.336,3.24,navy);
     beam([k*.61,3.133,1.411],[k*.61,3.01,2.63],.23,ink)
   }
   beam([0,1.964,2.591],[0,2.45,8.154],.538,navy,.143);
   beam([0,2.206,7.891],[0,4.221,8.766],.34,navy,.221);
   bx(0,2.672,6.963,3.28,.149,.61,cream);
   beam([0,3.204,.246],[0,4.133,.246],.126,ink);
   for(let j=0;j<2;j++){
     const azi=rot+j*PI/2+.56;
     g.use().box(...M(0,4.116+j*.044,.246),13.76,.08,.289,0x192123,azi);
     g.box(...M(.411,2.815,8.098),.149,.119,2.231,ink,rot);
     for(const side of [-1,1]){
       const hub=M(0,4.171+j*.044,.246);
       g.box(hub[0]+6.622*side*cos(azi),hub[1],hub[2]+6.622*side*sin(azi),.421,.092,.297,0xfed358,azi)
     }
   }
 };
 helijet(-31.2,a-.19,true);helijet(10.4,a+.24,false);
 bcRibbon(g.use('alloy'),[P(-3,4.53,17),P(-3,4.89,57.8)],5.691,0x8a9699,.42);
 for(let k of [-1,1])bcFence(g,P(-3+2.584*k,4.54,17),P(-3+2.584*k,4.92,57.8),1.19,4.187,0xffffff,2);
 box(8,9.53,69,46.66,10.214,17.74,0x99938a);
 box(8,14.995,69,48.44,.82,19.83,0x49555b);
 bcWindows(g,P(-14.63,7.535,59.814),P(29.36,7.535,59.814),6.15,2,23,0x477386);
 box(8,7.021,56.22,33.78,.471,6.914,0xd0d5cf);
 // Shuttle turnarounds and the public pick-up lane.
 const paint=[0xe1dfd3,0x726f63,0x26465d,0xbc5341,0x395353,0x45505b,0x273036];
 const rng=habitatRandom(95042);
 for(const [x,z,n] of [[716,291,38],[727,274,37],[727,318,46],[865,395,31],[1004,439,22]]){
   const L=bcFrame(x,z,.414);
   bcRibbon(g.use('asphalt'),[L(-3,4.907,0),L(n*2.958,4.907,0)],9.115,0x555d60);
   bcRibbon(g.use('asphalt'),[L(-4,4.876,6.232),L(n*2.958,4.876,6.232)],5.89,0x4d5458);
   for(let j=0;j<n;j++){
     const u=j*2.956;
     bcRibbon(g.use(),[L(u-1.43,5.006,-3.125),L(u-1.43,5.006,2.293)],.117,cream);
     if(rng()<.23)continue;
     const c=paint[Math.floor(rng(0,paint.length))];
     g.use().box(...L(u,5.467,0),1.86,1.053,4.554,c,.417);
     g.use('glass').box(...L(u,6.139,.118),1.713,.623,2.548,0x294b5e,.417);
     g.use().box(...L(u,6.49,.199),1.664,.177,2.23,c,.417)
   }
 }
 for(let k=0;k<25;k++){
   const x=715+11.207*k,z=273+(x-714)*.391,h=rng(6.85,11.73);
   if(!S.quays.contains(S.quays.shore,x,z))continue;
   S.crown(x,5.18+h*.58,z,h*.926,h,0x466236);
   g.use().rod([x,4,z],[x,8,z],.221,0x574947,.133,4)
 }
 S.mount(g)
}

