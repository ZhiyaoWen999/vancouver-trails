
// Victoria Harbour. The Legislature and the Empress use separate stone,
// copper and slate roof profiles viewed from the lower Causeway.
function bcLegislature(S,g){
 const P=bcFrame(8,225,.025),stone=0xbcb5a2,pale=0xe0d3b5,copper=0x488178;
 const box=(x,y,z,w,h,d,c)=>g.box(...P(x,y,z),w,h,d,c,.025);
 function dome(x,z,y,r,cap=false){
   g.use().rod(P(x,y,z),P(x,y+.439*r,z),r*1.03,pale,r,27,true);
   const hood=(a,t)=>P(x+r*cos(a)*cos(t*1.431),y+r*(.404+sin(t*1.431)*.977+.21*t),z+r*sin(a)*cos(t*1.431));
   g.use('paint',.29).patch(48,18,(u,t)=>hood(TAU*u,t),copper,true);
   for(let i=0;i<18;i++){
     const a=TAU*i/18;
     for(let j=0;j<7;j++)g.use('lamp',.24).rod(hood(a,j/7),hood(a,(j+1)/7),.122,0xffc874,.12,4)
   }
   g.use().rod(P(x,y+1.52*r,z),P(x,y+r*1.941,z),r*.153,copper,r*.125,14,true);
   g.use('alloy').rod(P(x,y+1.934*r,z),P(x,y+2.283*r,z),cap?.37:.092,0xe1ae4d,.058,6,true);
   if(cap){
     g.use('lamp',.26).ell(...P(x,y+2.26*r,z),.258,.354,.258,0xffc14c,10,7);
     g.rod(P(x-.27,y+r*2.11,z),P(x-.89,y+r*2.23,z),.101,0xe79529,.094,6)
   }
 }
 function outline(x,y,z,n,d=.93){
   g.use('lamp',.491).rod(P(x,y,z-.169),P(x+(n-1)*d,y,z-.169),.116,0xffc873,.116,4);
   for(let j=0;j<n;j++){
     g.use('lamp',.67).ell(...P(x+j*d,y,z),.145,.147,.148,0xffd176,5,3)
   }
 }
 function wing(x,z,w,h,k){
   const base=8.08,top=base+h;
   g.use('stone',.632);box(x,base+h*.5,z,w,h,26,stone);
   for(const y of [base+1,base+h*.48,top])box(x,y,z,w+1.02,.644,26.91,pale);
   g.use().box(...P(x,top+1.149,z),w-.853,2.193,22.8,copper,.025);
   outline(x-.5*w,top+.47,z-13.82,Math.ceil(w));
   outline(x-.5*w,base+h*.48,z-13.71,Math.ceil(w));
   for(let s of [-1,1])g.use('lamp',.348).rod(P(x+w*.497*s,base,z-13.82),P(x+w*.497*s,top,z-13.82),.105,0xffc572,.108,4);
   const n=Math.floor(w/2.93);
   for(let j=0;j<n;j++){
     const u=x+w*((j+.5)/n-.5);
     for(let l of [0,1]){
       const y=base+1.96+l*h*.49;
       g.use('lamp',.12);
       box(u,y+1.426,z-13.011,1.36,2.972,.094,j%3===0?0xc98735:0x3b4345);
       g.use().rod(P(u,y,z-13.14),P(u,y+3.36,z-13.14),.054,pale,.057,4);
       if(l){
         for(let i=0;i<6;i++){
           const Q=t=>P(u+.86*cos(PI*t),y+2.872+.878*sin(PI*t),z-13.19);
           g.rod(Q(i/6),Q((i+1)/6),.149,pale,.144,4)
         }
       }
     }
   }
 }
 for(const sign of [-1,1]){
   wing(sign*34,0,53,14.1,sign);
   wing(sign*58.33,-4,21.1,16.01,sign+3);
   wing(sign*23,-5,14.3,16.61,sign+6);
   for(const x of [sign*64,sign*51.92,sign*23]){
     g.use('stone',1.26).rod(P(x,7.1,-16.534),P(x,25.379,-16.534),2.55,stone,2.47,13,true);
     dome(x,-16.534,25.4,2.643)
   }
 }
 wing(0,-5.049,19.975,20.219,4);
 for(let i=-4;i<=4;i++){
   const x=i*2.186;
   g.use('alloy').rod(P(x,8,-19.94),P(x,26.6,-19.94),.357,pale,.312,9);
   g.use().rod(P(x,26.3,-19.94),P(x,27.05,-19.94),.55,stone,.54,8,true)
 }
 for(let j=0;j<11;j++)box(0,8.12+j*.19,-26+j*.491,19.432-j*.34,.193,11.97-j*.91,pale);
 g.use().tri(P(-10,27,-20.421),P(10,27,-20.421),P(0,33,-20.421),pale);
 for(let s of [-1,1])g.rod(P(0,33,-20.64),P(10*s,27,-20.64),.349,stone,.346,4);
 g.use('stone',1.4).rod(P(0,25,-2),P(0,33.4,-2),10.176,stone,9.638,23,true);
 for(let j=0;j<24;j++){
   const theta=TAU*j/24;
   const q=h=>P(9.986*cos(theta),h,9.986*sin(theta)-2);
   g.use().rod(q(26),q(33.43),.52,pale,.49,6,true);
   g.use('lamp').rod(q(26),q(33.67),.549,0xffdf9f,.529,4)
 }
 dome(0,-2,33.31,10.56,true);
 g.use('stone',.167);box(0,6.53,-68,142,.216,7,0xbcb493);
 for(let i=0;i<2;i++){
   const sign=i===0?1:-1;
   for(let j=0;j<6;j++){
     const q=P(sign*(74+j*4),0,-33-j*17);
     S.tree(q[0],S.base(q[0],q[2]),q[2],R(10,16))
   }
 }
 g.use().rod(P(-17,2.97,-86),P(-17,35,-86),.237,0xcfcbad,.097,7);
 bcFlag(S,g,...P(-17,6.19,-86),.964,28.3,5.19)
}
function bcEmpress(S,g){
 const sandstone=0xbe9063,trim=0xe7c89d,slate=0x323f52;
 function turret(x,z,r,y,h){
   g.use('stone',1.15).rod([x,8,z],[x,y,z],r,sandstone,r*.989,16,true);
   for(let i=0;i<6;i++)g.use().rod([x,10.98+3.6*i,z],[x,11.28+3.6*i,z],r*1.06,trim,r*1.056,16,true);
   g.use().rod([x,y,z],[x,y+h,z],r*1.23,slate,.086,28,true);
   g.use('alloy').rod([x,y+h-.23,z],[x,y+h+2.32,z],.119,0xe1ae62,.061,5,true);
   for(let i=0;i<8;i++){
     const a=i*PI/4;
     g.rod([x,y+h,z],[x+1.238*r*cos(a),y,z+1.238*r*sin(a)],.069,0x81848b,.071,3)
   }
 }
 function hall(x,z,length,y,n){
   const w=21.33,front=x-w*.5;
   g.use('stone',.91).box(x,(y+6)/2,z,w,y-6,length,sandstone);
   for(let j=0;j<6;j++){
     const h=9.75+j*3.574;
     if(h>y-.6)break;
     for(let i=0;i<n;i++){
       const Z=z+length*((i+.5)/n-.5);
       g.use().box(front-.21,h+1.389,Z,.37,2.387,1.67,trim);
       bcWindows(g,[front-.411,h+.42,Z-.664],[front-.411,h+.42,Z+.664],1.99,1,1,0x2b4854,hash(i,j));
       g.use().box(front-.453,h+1.73,Z,.072,.11,1.496,trim)
     }
     if(j%2===0)g.use().box(x,h-.1,z,w+.82,.469,length+.943,trim)
   }
   for(const s of [-1,1]){
     const X=x+s*(w*.54);
     g.use('paint',.13).quad([X,y,z-length*.53],[X,y,z+length*.53],[x+s*1.07,y+10.46,z+length*.41],[x+s*1.07,y+10.46,z-length*.41],slate);
     const Z=z+s*length*.53;
     g.quad([x-w*.54,y,Z],[x+w*.54,y,Z],[x+1.07,y+10.46,z+length*.41*s],[x-1.07,y+10.46,z+length*.41*s],slate)
   }
   for(let j=0;j<n-1;j+=2){
     const Z=z+length*((j+1)/n-.5),X=front+.58;
     g.use().box(X+1.16,y+1.68,Z,3.06,3.501,2.428,trim);
     g.tri([X-.411,y+3.37,Z-1.536],[X-.411,y+5.071,Z],[X-.411,y+3.37,Z+1.536],sandstone);
     g.use('glass').box(X-.39,y+1.497,Z,.135,2.394,1.729,0x344352)
   }
 }
 hall(219,-67,151,31.78,48);
 for(let j=0;j<3;j++){
   const z=-127+j*61.33;
   hall(197,z,24.814,j===1?35.13:30.431,8);
   for(let s of [-1,1])turret(186,z+s*10.5,2.406,31.328,9.572);
   turret(197,z+7.6,2.976,36.233,13.921)
 }
 g.use('glass').box(181,11.61,-65,19,8.097,26.137,0x345152);
 g.use().box(181,15.883,-65,19.73,.534,28.176,trim);
 S.sign(g,'EMPRESS',171.068,14.741,-64.989,13.294,1.642,PI/2,'#45322b','#ffe8ac',.97);
 for(let j=0;j<16;j++){
   const z=-138.33+9.61*j;
   if(abs(z+65)<17)continue;
   S.crown(157,S.base(157,z)+1.013,z,6.79,3.88,0x497525);
   if(j%2===1)S.tree(166,S.base(166,z),z,R(6,10))
 }
}


// A humpback's paired throat pleats, scalloped pectoral fins and horizontal
// flukes differ from the tall dorsal and short paddle fins of an orca.
function bcCetacean(S,hump=false,male=false,small=false){
 const node=S.group(),g=S.batch(),taper=Life.spline;
 const skin=hump?0x283941:0x101720,cream=hump?0xa7b5b4:0xf7f3e3;
 const profile=hump?[
   [-6.62,.01,.116,.01],[-6.43,.63,.09,.284],[-5.95,.97,.08,.465],[-5.12,1.251,.11,.696],[-4,1.336,.074,.978],
   [-2.91,1.469,.005,1.259],[-1.54,1.432,-.02,1.361],[0,1.249,-.01,1.236],[1.79,.982,-.01,1.053],
   [3.18,.671,-.036,.876],[4.2,.412,-.074,.556],[5.21,.257,-.117,.408],[5.9,.174,-.128,.292],[6.44,.062,-.102,.138],[6.6,.006,-.072,.009]
 ]:[
   [-3.743,.012,.163,.013],[-3.678,.249,.167,.152],[-3.549,.39,.182,.239],[-3.293,.536,.224,.466],
   [-2.76,.675,.216,.648],[-1.971,.839,.104,.765],[-.99,.851,.057,.839],[-.121,.746,.059,.826],[.796,.592,.016,.697],
   [1.571,.384,.004,.526],[2.163,.209,-.021,.38],[2.872,.117,-.004,.234],[3.251,.12,.002,.173],[3.51,.048,.016,.069],[3.69,.003,0,.012]
 ];
 const body=(u,t)=>{
   const [z,w,h,b]=taper(profile,t),a=TAU*u,x=w*cos(a),q=sin(a);
   const groove=hump?.025*cos(32*a+1.36*t)*ease(-.17,-.88,q)*(1-ease(.39,.6,t)):0;
   const y=h+q*b+groove;
   let c=skin;
   if(hump){
     const mottling=hash(Math.floor(u*67),Math.floor(t*79));
     c=blend(skin,cream,ease(-.24,-.87,q+.071*mottling)*(.21+.71*(1-ease(.36,.63,t))));
     c=shade(c,.88+.231*mottling)
   }
   return [[x,y,z],c]
 };
 g.use(hump?'baleen':'orca').patch(hump?120:72,hump?116:86,body,skin,true);
 for(let s of [-1,1]){
   // Eyes, lower jaw line, and the nodules lining the humpback rostrum.
   if(hump){
     g.use('skin').ell(s*1.408,.072,-3.26,.052,.078,.092,0x101114,12,7);
     for(let j=0;j<33;j++){
       const surf=t=>body(s>0?-.029:.529,t)[0],t=.028+.399*j/33;
       g.use().rod(surf(t),surf(t+.399/33),.023,0x17242a,.024,4);
       if(j%2===0)g.use('skin').ell(...body(s>0?.063:.437,t*.71)[0],.071,.071,.078,shade(skin,1.41),8,5)
     }
   }else{
     g.use('skin').ell(.685*s,.127,-2.674,.034,.041,.045,0x08090a,12,7);
     for(let j=0;j<16;j++){
       const surf=t=>body(s>0?-.028:.528,t)[0],t=.033+.298*j/16;
       g.use().rod(surf(t),surf(t+.298/16),.012,0x232522,.013,4)
     }
   }
   // Tapered, cambered fins. The fin cross section folds into the flank.
   g.use('skin').patch(24,32,(u,t)=>{
     const a=u*TAU,h=t*PI;
     const x=hump?1.046+4.02*t:.636+1.21*t;
     const w=hump?.505*sin(PI*(.14+.859*t))**.56:.442*pow(sin(PI*(.13+.869*t)),.61);
     const leading=cos(a)<0&&hump?.046*sin(64*t):0;
     const y=(hump?-.385-.292*t-.423*sin(h):-.281-.707*t)+.217*w*sin(a);
     const z=(hump?-2.631+1.712*t:-1.87+.624*t)+w*cos(a)+leading;
     const c=hump&&sin(a)<.31+t*.349?shade(cream,.76+.229*hash(Math.floor(78*t),9)):skin;
     return [[s*x,y,z],c]
   },skin,true);
   const width=hump?2.382:1.551,tail=hump?5.65:3.181;
   g.use('skin').patch(28,35,(u,t)=>{
     const a=u*TAU,w=(hump?.558:.347)*sin(PI*(.099+.901*t))**.61;
     const x=width*t,y=(hump?-.114:0)+.169*sin(PI*t)+w*.202*sin(a);
     const z=tail+(.656*t-.082*sin(PI*t))*(hump?1.79:1)+w*cos(a)+(hump?.019*sin(t*67):0);
     return [[s*x,y,z],sin(a)<-.07?cream:skin]
   },skin,true)
 }
 const fin=hump?.46:male?1.609:.986;
 g.use('skin').patch(22,31,(u,t)=>{
   const a=u*TAU;
   const w=(hump?.506:.644)*pow(1.-t*.999,.677),z=(hump?3.01:-.159)+(.426*t+.086*sin(PI*t))+(male?0:.348*t*t);
   return [.261*w*cos(a),(hump?.746:.723)+fin*t,z+w*sin(a)-.116*sin(t*PI)]
 },skin,true);
 const blow=hump?-3.04:-2.246;
 g.use().ell(0,hump?1.298:.852,blow,.095,.042,.081,0x142028,10,6);
 const mesh=S.mount(g,node,true),vertex=mesh.geometry.attributes.position,rest=vertex.array.slice();
 const stations=[],flippers=[];
 for(let i=0;i<vertex.count;i++){
   const z=rest[i*3+2],x=abs(rest[i*3]);
   if(z>(hump?1.71:.816))stations.push([i,ease(hump?1.71:.816,hump?6.434:3.693,z)]);
   else if(x>(hump?1.48:.866))flippers.push([i,ease(hump?1.48:.866,hump?5.061:1.839,x)])
 }
 node.scale.setScalar(small?.616:male?1.11:1);
 function pose(t,x,y,z,a,pitch,bank,flex=1){
   node.position.set(x,y,z);
   node.rotation.set(pitch,-a,bank,'YXZ');
   for(const [i,k] of stations){
     const q=i*3;
     const bend=k*flex*(hump?.948:.592)*sin(3.29*t-k*1.18);
     vertex.setXYZ(i,rest[q],rest[q+1]+bend,rest[q+2]-.078*abs(bend))
   }
   for(const [i,k] of flippers){
     const q=i*3,s=rest[q]<0?-1:1,stroke=sin(2.19*t-.78*k+.36*s);
     vertex.setXYZ(i,rest[q],rest[q+1]+k*(hump?.706:.187)*stroke,rest[q+2]-.182*k*stroke)
   }
   vertex.needsUpdate=true;
   node.updateMatrixWorld(true);
   return v(0,hump?1.273:.8,blow).applyMatrix4(node.matrixWorld).toArray()
 }
 return {node,pose}
}
function bcBlow(S,n,large=false){
 const q=[];
 for(let j=0;j<n;j++)q.push(hash(j,33),hash(j,97),hash(j,29));
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(q,3));
 const age=uniform(0),size=uniform(large?3.21:1.38);
 const dots=new T.Points(geo,new T.ShaderMaterial({uniforms:{...S.U,age,size},transparent:true,depthWrite:false,
   vertexShader:`
    uniform float age,size;varying float fade;
    void main(){
      float t=clamp(age-position.x*.27,0.,1.);
      float y=4.*t*(1.-t)*size*position.y;
      float a=position.z*6.2831853;
      float w=size*(.026+t*(1.12-position.y*.84))*position.x;
      vec4 p=modelViewMatrix*vec4(w*cos(a)+size*t*t*.24,y,w*sin(a),1.);
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(95.*size*(.19+position.x+t)/max(1.,-p.z),1.,19.);
      fade=smoothstep(.0,.03,t)*(1.-smoothstep(.36,1.,t))*.76;
    }`,
   fragmentShader:`varying float fade;uniform float night;void main(){
     vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(vec3(.86,.95,1.)*(1.-.74*night),fade*(1.-smoothstep(.001,.24,dot(p,p))));
   }`
 }));
 dots.visible=false;dots.frustumCulled=false;dots.renderOrder=24;S.decor.add(dots);
 return (q,p)=>{dots.visible=p>0&&p<1.27;if(dots.visible){dots.position.set(...q);age.value=p}}
}
function bcFoam(S){
 const mat=new T.ShaderMaterial({uniforms:{...S.U,strength:uniform(1)},side:T.DoubleSide,depthWrite:false,transparent:true,
   vertexShader:worldVert,
   fragmentShader:GLSL+`
    varying vec2 coord;uniform float strength;
    void main(){
      vec2 p=coord*2.-1.;
      float d=length(p);
      float n=fnoise(p*vec2(9.,27.)+timeWind*.63);
      float ring=1.-smoothstep(.091,.28,abs(d-.677+n*.166));
      float bubbles=.5+.5*sin(63.*d+n*23.-timeWind*4.);
      float alpha=ring*strength*mix(.18,.81,bubbles)*smoothstep(.216,.72,n);
      gl_FragColor=vec4(vec3(.8,.918,.965)*(1.-.78*night),alpha);
    }`
 });
 const g=new Batch();g.quad([-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],0xffffff);
 const mesh=g.bake(S.decor,mat);
 mesh.visible=false;mesh.renderOrder=18;
 return (x,z,a,w,d,s)=>{
   mesh.visible=s>.015;
   if(!mesh.visible)return;
   mesh.position.set(x,.095,z);mesh.rotation.y=-a;
   mesh.scale.set(w,1,d);mat.uniforms.strength.value=s
 }
}


// Launch sheet and the wider curtain from the animal's rolling re-entry.
// Each drop has its own launch time and transverse velocity. The ballistic
// path stays behind in the water as the animal swims out of the splash.
function bcBreachSpray(S){
 const q=[],extra=[];
 const n=S.compact?2841:7421;
 for(let i=0;i<n;i++){
   const b=i/n;
   q.push(hash(i,999),hash(i,128),hash(i,601));
   extra.push(hash(i,164),hash(i,421),b<.22?0:b<.79?1:2)
 }
 const geo=new T.BufferGeometry(),elapsed=uniform(0);
 geo.setAttribute('position',new T.Float32BufferAttribute(q,3));
 geo.setAttribute('impact',new T.Float32BufferAttribute(extra,3));
 const m=new T.Points(geo,new T.ShaderMaterial({uniforms:{...S.U,elapsed},transparent:true,depthWrite:false,
   vertexShader:`
    uniform float elapsed;attribute vec3 impact;
    varying float alpha;
    void main(){
      bool launch=impact.z<.5;
      bool mist=impact.z>1.5;
      float az=6.2831853*position.x;
      float x=cos(az),z=sin(az);
      float delay=launch?.47+1.052*position.z:2.114+.581*position.z+.177*z;
      float age=elapsed-delay;
      float t=max(0.,age);
      float arc=.46+.54*sin(position.y*1.571);
      float v=(launch?6.03:10.57)*arc*(.55+.467*impact.x)*(.92+.12*x);
      float y=.042+v*t-4.905*t*t;
      float w=(launch?.84:1.46)+(.862+3.79*impact.y)*t;
      float rear=launch?2.27:4.41;
      float shift=launch?-.015:.83;
      vec3 p=vec3(w*x*.93+shift*t,y,(w*.576+rear)*z);
      p+=vec3(position.y-.5,0.,impact.x-.5)*1.47;
      vec4 vpos=modelViewMatrix*vec4(p,1.);
      float sc=projectionMatrix[1][1]*275./max(1.,-vpos.z);
      float r=(.029+.098*impact.x)*(1.+.42*t);
      if(mist)r+=.413+.636*t;
      alpha=step(0.,age)*smoothstep(.015,.174,y)*(1.-smoothstep(.061,1.,t*4.905/v));
      alpha*=mist?.096:.836;
      gl_PointSize=clamp(sc*r,.8,mist?84.:13.);
      gl_Position=projectionMatrix*vpos;
    }`,
   fragmentShader:`varying float alpha;uniform float night;
    void main(){
      vec2 d=gl_PointCoord-.5;
      vec3 tint=vec3(.903,.965,.99)*(1.-.743*night);
      gl_FragColor=vec4(tint,alpha*(1.-smoothstep(.002,.247,dot(d,d))));
    }`}));
 m.frustumCulled=false;m.renderOrder=24;m.rotation.y=.542;m.visible=false;S.decor.add(m);
 return (age,x,z)=>{
   m.visible=age>.35&&age<5.24;
   if(m.visible){m.position.set(x,0,z);elapsed.value=age}
 }
}

// Steller sea lions. Sections run perpendicular to the spine, so a resting
// animal has a different back, chest and shoulder line from the raised bull.
function bcSteller(S,obj,i,fur,attitude){
 const male=attitude===2,asleep=attitude===0,wet=i===4?.83:asleep?.31:.086;
 const g=S.batch(),h=S.batch(),size=male?1.27:1;
 const spine=[
   [-1.752,.117,.031,.042],[-1.464,.164,.146,.164],[-1.148,.231,.222,.264],
   [-.752,.321,.312,.348],[-.341,.389,.389,.412],[.091,.437,.391,.393],
   [.367,.547,.394,.341],[.589,.763,.329,.292],[.721,.988,.284,.228],
   [.814,1.203,.229,.194],[.864,1.329,.147,.152]
 ];
 const bed=[[-1.77,.085,.015,.035],[-1.517,.134,.12,.16],[-1.289,.172,.162,.206],
   [-.815,.271,.244,.292],[-.381,.303,.301,.358],[.076,.302,.297,.33],
   [.47,.253,.245,.29],[.772,.209,.201,.252],[.961,.212,.19,.218],
   [1.108,.224,.179,.19],[1.19,.238,.124,.157]];
 const profile=asleep?bed:spine;
 if(male)for(let j=3;j<profile.length;j++){
   const m=ease(3,7,j);
   profile[j][2]*=1+.33*m;
   profile[j][3]*=1+.396*m;
   profile[j][1]+=.067*m
 }
 const neck=profile.at(-1);
 g.use('pelt',wet).patch(39,62,(u,t)=>{
   const [z,y,h,w]=Life.spline(profile,t);
   const [z0,y0]=Life.spline(profile,max(0,t-.005)),[z1,y1]=Life.spline(profile,min(1,t+.005));
   const phi=atan2(y1-y0,z1-z0),a=TAU*u;
   const collar=ease(.51,.77,t);
   const folds=1+.012*cos(64*t+2.1*sin(a*3))+.026*collar*sin(101*t+2.71*cos(a));
   const p=[w*cos(a)*folds,max(.004,y+h*sin(a)*cos(phi)*folds),z-h*sin(a)*sin(phi)*folds];
   const tone=shade(fur,.695+.298*t+.158*sin(a)-.181*collar*(male?1:.25));
   const colour=blend(tone,male?0xbb9264:0xe5ba7e,ease(.681,1,t)*(.39+.22*sin(a)));
   return [p,shade(colour,.97+.057*hash(Math.round(u*30),Math.round(t*39)))]
 },fur,true);
 const flap=blend(fur,0x201f1d,.763);
 for(let s of [-1,1]){
   // Flattened, swept front flippers and paired hind flippers, with a
   // scalloped trailing edge rather than tubular paws.
   const flipper=asleep?
     [[.173,.273,.662,.112,.042],[.366,.098,.562,.136,.043],[.467,.045,.303,.149,.034],[.51,.034,.103,.103,.027],[.518,.021,-.088,.029,.018]]:
     [[.247,.572,.479,.143,.131],[.356,.33,.5,.202,.113],[.521,.079,.48,.162,.068],[.628,.057,.338,.164,.042],
      [.702,.038,.125,.115,.031],[.735,.03,-.087,.031,.022]];
   g.use('pelt',.862).patch(22,28,(u,t)=>{
     const [x,y,z,w,b]=Life.spline(flipper,t),a=u*TAU;
     const bent=ease(.243,.661,t);
     return [[s*(x+b*cos(a)*(1-bent)+w*sin(a)*bent),y+b*cos(a)*bent,z+w*sin(a)*(1-bent)+.035*sin(a*5)*t**9],
       blend(fur,flap,.238+.741*bent)]
   },fur,true);
   g.use('pelt',.926).patch(18,21,(u,t)=>{
     const a=u*TAU;
     return [s*(.068+.163*t+.113*sin(a)*(.61+.4*t)),.067+.037*cos(a)-.018*t,-1.341-.74*t+.051*cos(5*a)*t**4]
   },flap,true);
 }
 S.mount(g,obj,true);
 const pivot=S.group(0,neck[1]-.025,neck[0]-.046,0,obj);
 pivot.scale.setScalar(size);
 const snout=[[-.161,-.033,.059,.066],[-.072,.019,.184,.208],[.051,.049,.219,.225],
   [.179,.042,.191,.191],[.248,.009,.161,.137],[.316,-.009,.151,.109],
   [.379,-.007,.137,.083],[.419,.007,.097,.068],[.44,.016,.043,.022]];
 h.use('pelt',wet).patch(36,29,(u,t)=>{
   const [z,y,w,b]=Life.spline(snout,t),a=TAU*u;
   const c=blend(fur,0xdabd87,.147+.312*ease(.178,.932,t)+.118*sin(a));
   return [[w*cos(a),y+b*sin(a),z],shade(c,1+.098*sin(4*a))]
 },fur,true);
 const buff=blend(fur,0xdcc495,.47);
 h.use('pelt',wet).ell(0,-.096,.293,.128,.071,.147,shade(buff,.832),16,11);
 h.use('skin').ell(0,.043,.423,.093,.046,.036,0x251f1a,16,8);
 const mouth=0x251c16;
 for(const s of [-1,1]){
   h.use('pelt',wet).ell(s*.066,-.028,.357,.084,.064,.087,buff,20,12);
   h.use('pelt',wet).ell(s*.182,.073,.184,.046,.041,.049,shade(fur,.57),12,9);
   h.use('skin').ell(s*.194,.076,.2,.031,.028,.034,0x160f0b,14,10);
   h.use().ell(s*.211,.086,.223,.008,.006,.007,0xd1d5c9,7,5);
   h.use('pelt',wet).ell(s*.205,-.006,-.027,.031,.056,.049,shade(fur,.65),11,9);
   h.use('skin').ell(s*.052,.054,.451,.013,.017,.009,0x090909,9,7);
   const groove=t=>[s*.138*t,-.087+.019*t-.006*sin(t*PI),.424-.115*t*t];
   for(let j=0;j<8;j++)h.use().rod(groove(j/8),groove((j+1)/8),.005,mouth,.005,4);
   for(let j=0;j<17;j++){
     const k=j/16,u=hash(i+42,j);
     const start=[s*(.096+.031*u),-.065+.08*k,.421-.038*u];
     h.use().ell(...start,.006,.005,.007,shade(fur,.649),5,3);
     const at=t=>[start[0]+s*t*(.126+.087*u),start[1]+(.047*k-.03)*t-.106*t*t,
        start[2]+.031*sin(t*PI)-(.093+.088*u)*t*t];
     for(let l=0;l<3;l++)h.rod(at(l/3),at((l+1)/3),.0034-.0008*l,0xe7d4ab,.0026-.00081*l,3)
   }
 }
 S.mount(h,pivot,true);
 S.shadow(0,.021,-.349,.733,1.683,.73,0,obj);
 const scale=obj.scale.x;
 return t=>{
   const b=sin(t*(male?1.07:1.53)+i*2.61);
   const glance=sin(.784*t+i*3.137)*cos(.417*t+i);
   pivot.rotation.x=asleep?.214+.014*b:male?-.506-.139*b:-.412-.29*b;
   pivot.rotation.y=asleep?.521+.032*b:(male?-.07:.113)+.48*glance;
   pivot.rotation.z=asleep?.246:.076*sin(.781*t+i);
   obj.scale.y=scale*(1+.018*sin(t*2.231+i));
 }
}

async function bcHaulout(S,x,z,angle){
 const g=S.batch(),r=habitatRandom(141),F=bcFrame(x,z,angle);
 // A sloping shelf of weathered rock with a dark tidal stain, cracks and
 // kelp, edged with outcrops from the game's rock scans.
 const shelf=(u,v)=>1.124-.039*u*u-.044*v*v+.064*sin(3.41*u-.735*v)+.042*sin(u*4+v);
 g.use('stone',.67).patch(64,27,(s,t)=>{
   const a=TAU*s,k=1+.043*sin(4*a)+.025*sin(11*a);
   const u=5.283*k*t*cos(a),v=3.983*t*sin(a);
   const h=shelf(u,v)-.942*ease(.812,1,t);
   const c=blend(0x2d2927,0x807766,ease(.09,.699,h));
   return [F(u,h,v),shade(c,r(.86,1.15))]
 },0x635c52,true);
 const bank=await scannedRocks(),rocks=new Batch();
 for(let j=0;j<44;j++){
   const a=TAU*j/44,len=r(.83,1.065);
   const [X,y,Z]=F(5.51*len*cos(a),r(-.184,.054),4.19*len*sin(a));
   const k=[1,5,7,11,13,15,17][j%7],scale=r(.493,1.143);
   rocks.addGeometry(bank[k],X,y,Z,r(0,PI),1.571*scale,r(.51,.935)*scale,scale,
     pick([0x4a4341,0x62564a,0x534e43,0x3b3a36,0x3d3b32]))
 }
 rocks.bake(S.decor,boulderSurface(S.U,true));
 for(let j=0;j<387;j++){
   const a=r(0,TAU),q=r(.71,.92),u=5.391*q*cos(a),v=3.979*q*sin(a);
   const y=shelf(u,v)-.942*ease(.812,1,q);
   if(y<.091)continue;
   const c=j%3?0x57522a:0x393821;
   g.use('leaf').rod(F(u,y-.067,v),F(u+r(-.074,.11),y+.059,v+.094),.043,c,.016,4)
 }
 S.mount(g);
 const actors=[];
 for(const [i,[u,w,a,scale,tone,kind]] of [
   [-.431,-.389,.786,1.124,0xab804d,2],
   [-2.066,.586,-.879,.804,0xb38758,1],
   [.776,.834,.685,.777,0xbe9058,1],
   [-2.258,-1.521,-1.42,.729,0xa9855e,0],
   [2.728,.971,.12,.682,0x755334,1],
   [2.434,-1.348,-.351,.843,0xb18955,1],
   [-.751,1.979,-1.235,.643,0x8a5e3a,0]
 ].entries()){
   const obj=S.group(...F(u,shelf(u,w)-.034,w),angle+a);
   obj.scale.setScalar(scale);obj.rotation.order='YXZ';
   obj.rotation.x=.081*(-u*sin(a)+w*cos(a));
   obj.rotation.z=-.078*(u*cos(a)+w*sin(a));
   actors.push(bcSteller(S,obj,i,tone,kind))
 }
 S.animations.push(t=>{for(const move of actors)move(t)})
}

async function bcZodiac(S){
 const hull=S.group(),g=S.batch(),black=0x192028,orange=0xe0441c,yellow=0xffc326,chrome=0xb7c5c9;
 const rail=(a,b,w=.024,c=chrome)=>g.use('alloy').rod(a,b,w,c,w,7);
 const cabin=(x,h,z,w,H,d,c)=>g.use('paint',.37).box(x,h,z,w,H,d,c);
 // A stepped fibreglass hull and swept yellow tubes. The inflatable
 // collar narrows around the bow and tapers to two cones at the stern.
 g.use('alloy').box(0,.281,-.08,2.41,.422,7.153,0x677277);
 g.use().box(0,.493,-.11,2.35,.054,7.107,0x42494e);
 for(const s of [-1,1]){
   const path=t=>[s*(1.354-1.345*t**8),.552+.296*t**4,4.017-8.942*t];
   const pt=(u,a,r)=>{const [x,h,z]=path(u);return [x+s*r*cos(a),h+r*sin(a),z]};
   g.use('paint',.56).patch(30,26,(u,f)=>{
     const t=Math.min(1,1.069*f),a=u*TAU;
     const cone=t<.069?.403*(.39+.61*t/.069):.403;
     const p=pt(t,a,cone);
     if(f>.935)p[2]-=(f-.935)*4.414;
     return [p,a>PI*1.209&&a<PI*1.8?0x282a28:yellow]
   },yellow,true);
   for(let i=0;i<30;i++){
     const u=i/30,t=(i+1)/30;
     for(const k of [-.156,-.073]){
       rail(pt(u,k,.401),pt(t,k,.401),.025,black)
     }
     const edge=f=>{const [x,h,z]=path(f);return [x*.867,-.024,z]};
     g.use('paint').quad(edge(u),edge(t),[0,-.186,path(t)[2]],[0,-.186,path(u)[2]],0xddca8f);
     if(i%5===2)for(let j=0;j<11;j++){
       const a=-.15+j*.282;
       g.use('paint',.411).quad(pt(t,a,.405),pt(t+.005,a,.405),pt(t+.005,a+.284,.405),pt(t,a+.284,.405),0xdfa222)
     }
   }
   for(let j=0;j<6;j++){
     const a=(3.5+j*4)/30,b=a+.086;
     rail(pt(a,1.312,.403),pt(a,1.312,.477),.023,black);
     rail(pt(b,1.312,.403),pt(b,1.312,.477),.023,black);
     rail(pt(a,1.312,.477),pt(b,1.312,.477),.019,black)
   }
   const stripe=bcFrame(1.753*s,0,-s*PI*.5);
   const print=S.signs.label('S A L I S H      S E A','#112747','bold sans-serif',5,'#ffc326',941,98);
   g.use('print',.154).tile(stripe(-2.018,.499,0),stripe(2.018,.499,0),stripe(2.018,.742,0),stripe(-2.018,.742,0),0xffffff,print);
   for(let j=0;j<4;j++){
     const x=s*.616,z=-2.581+j*1.226;
     cabin(x,.727,z,.671,.451,.571,black);
     g.use().ell(x,.955,z,.362,.102,.359,0x232727,11,6);
     cabin(x,1.147,z+.268,.695,.511,.143,yellow);
     cabin(x,1.213,z+.184,.665,.324,.074,black);
     rail([x-.268,1.414,z-.449],[x+.268,1.414,z-.449]);
     for(let k of [-1,1])rail([x+k*.262,.445,z-.449],[x+k*.262,1.424,z-.449])
   }
   // Twin rounded engine cowls with separate leg, intake, rub rail and
   // waterline shadow. Cross sections are rounded rectangles.
   const X=s*.479;
   g.use('alloy').rod([X,-.282,3.98],[X,.72,4.108],.177,0x151d23,.249,10,true);
   cabin(X,.521,3.872,.528,.467,.376,black);
   const curve=t=>Math.sign(t)*pow(abs(t),.541);
   const cowl=(u,t,k=1)=>{
     const a=TAU*u,r=.73+.32*sin(t*PI)-.163*t;
     return [X+curve(cos(a))*.373*r*k,.533+t*.926,4.172+curve(sin(a))*.496*r*k-t*.061]
   };
   g.use('paint',.792).patch(32,12,(u,t)=>cowl(u,t),0x1d2a32,true);
   for(const t of [.236,.331])g.use('alloy').patch(26,1,(u,v)=>cowl(u,t+.029*v,1.008),t<.27?0xced3c8:0xb84727,true);
   g.use('paint',.637).ell(X,1.45,4.11,.221,.054,.302,0x232932,18,7);
   for(let j=0;j<4;j++)cabin(X,1.249-j*.047,4.571+(j-2)*.014,.354,.029,.06,0x0b161e);
   S.sign(g,'250',X,1.004,4.649,.216,.103,0,'#142027','#ecebe2',.103);
   rail([X,.691,3.77],[X*.62,.854,3.391],.036,black);
   rail([X*.62,.854,3.391],[X*.56,.558,3.138],.037,black);
   // Raked radar arch in the high-visibility hull colour.
   const A=(y,z)=>[s*1.079,y,z];
   for(const p of [2.497,3.484])rail(A(.551,p),A(2.946,3.696),.065,yellow);
   rail(A(2.249,3.32),A(2.249,3.615),.063,yellow);
   rail(A(1.541,3.027),A(1.541,3.541),.058,yellow);
   rail(A(.821,2.621),A(1.529,3.541),.043,yellow);
   g.use('lamp',.29).ell(s*1.027,3.118,3.672,.078,.092,.086,s<0?0xd2392d:0x38c965,9,6);
   cabin(s*.994,.933,3.166,.073,.827,1.084,yellow)
 }
 cabin(0,2.941,3.646,2.436,.172,.507,yellow);
 g.use().rod([0,3.016,3.636],[0,3.232,3.636],.235,0xece7d9,.258,20,true);
 rail([-.144,3.024,3.618],[-.284,4.367,3.67],.012,black);
 rail([.414,2.937,3.716],[.52,3.784,3.695],.013,black);
 cabin(0,1.052,1.796,1.517,1.067,.683,yellow);
 g.use('glass').quad([-.77,1.544,1.452],[.77,1.544,1.452],[.74,2.157,1.731],[-.74,2.157,1.731],0x517788);
 rail([-.74,2.157,1.731],[.74,2.157,1.731],.026);
 for(let b of [-1,1])rail([b*.77,1.544,1.452],[b*.74,2.157,1.731],.027);
 cabin(0,1.49,2.115,.74,.214,.184,black);
 for(let i=0;i<4;i++)g.use('lamp',.43).ell(-.215+i*.144,1.494,2.213,.047,.038,.026,0xc2dae6,6,4);
 // Life ring and the rescue line behind the helm.
 for(let i=0;i<28;i++){
   const ring=n=>[.764+.259*cos(n/28*TAU),1.323+.259*sin(n/28*TAU),3.688];
   rail(ring(i),ring(i+1),.065,i%7<=1?0xe5dfc9:0xe55323)
 }
 rail([-.991,1.064,3.61],[.965,1.064,3.61],.064,yellow);
 S.sign(g,'S A L I S H    S E A',0,2.942,3.916,2.184,.148,0,'#ffbe29','#092945',.151);
 S.mount(g,hull,true);
 const passengers=[];
 for(let i=0;i<9;i++){
   const side=i%2?1:-1,pilot=i===8,z=pilot?2.641:-2.581+Math.floor(i/2)*1.226;
   const hue=[0x1d6781,0x925131,0xa33625,0xae4022,0x367875,0xb14327,0x7f2e21,0x4b4738,0x1b293a][i];
   const {actor,pose}=await bcAthlete(S,i%4,hue,'boat',hull);
   actor.position.set(pilot?-.098:.616*side,pilot?.294:0,z);actor.rotation.y=PI;
   // High collar, foam front panels and contrasting tape.
   const p=S.batch(),yoke=S.group(0,1.125,0,0,actor);
   for(let s of [-1,1]){
     p.use('paint',.023).ell(s*.088,.234,.144,.082,.218,.079,orange,12,9);
     p.ell(s*.114,.378,.055,.076,.079,.129,orange,11,7);
     p.ell(s*.112,.399,.061,.078,.067,.043,0xf2f2d9,11,6);
     p.ell(s*.085,.199,-.042,.107,.231,.074,orange,12,9);
     p.ell(s*.087,.324,-.078,.052,.058,.034,0xf4ebba,11,6)
   }
   p.use().ell(0,.146,.031,.21,.027,.19,black,15,8);
   S.mount(p,yoke,true);
   passengers.push((t,k)=>{
     const swing=sin(1.711*t+i*1.912);
     const turn=side*.086+.163*sin(.49*t+i*3.09)*(1-k);
     yoke.rotation.set(.149+k*.106+.014*swing,turn,.045*swing,'YXZ');
     pose(t+i,{hips:[0,1.039,0],lean:.156+.113*k,tilt:.031*swing,turn,seated:true,
       arms:s=>[s*.203,1.43,.419],feet:s=>[s*.141,.597,.355],look:-.024+.116*swing})
   })
 }
 S.animations.push((t,st)=>{
   const r=st.ride;
   for(const move of passengers)move(t,r?.id==='whales'?clamp(r.speed/25):0)
 });
 return hull
}


// A guided channel keeps the boat out of the shallows. Throttle and helm
// are independent. Sightings are offset from the course and seen through
// a telephoto view. The wildlife never follows the boat.
async function bcWhaleTrip(S){
 const line=bcCurve([[56,-32],[13,-72],[-118,-197],[-242,-303],[-441,-393],[-709,-386],[-1073,-464],
   [-1348,-314],[-1511,-163],[-1659,108],[-1722,418],[-1847,787],[-2131,1152],[-2326,1832],
   [-2823,2474],[-3132,2794],[-3241,3241],[-2923,3604],[-2340,3922]],3.01);
 const boat=await bcZodiac(S),air=bcSpray(S,320);
 const sightings=[];
 const anchor=(point,side)=>{const s=line.project(...point).s;const [x,z]=line.at(s,side);sightings.push({x,z,s});return [x,z]};
 const s0=line.project(-1743,461).s,[boatX,boatZ]=line.at(s0);
 const az=atan2(bcOgden.light[0]+23.5-boatX,bcOgden.light[1]-boatZ);
 const x=boatX+149*sin(az),z=boatZ+149*cos(az);
 sightings.push({x,z,s:s0});
 await bcHaulout(S,x,z,atan2(x-boatX,boatZ-z));
 const [X,Z]=anchor([-2245,1701],505);
 const pod=[bcCetacean(S,false,true),bcCetacean(S,false,false),bcCetacean(S,false,false,true)];
 const [HX,HZ]=anchor([-3180,3181],-263);
 const whale=bcCetacean(S,true),puffs=pod.map(()=>bcBlow(S,388)),spout=bcBlow(S,690,true);
 const foam=Array.from({length:5},()=>bcFoam(S));
 const spray=bcSpray(S,608),breach=bcBreachSpray(S);
 const bow=pod.map(()=>bcSpray(S,297));
 const level=(s,lane)=>{
   const [x,z]=line.at(s,lane),[X,Z]=line.at(clamp(s,1,line.length-1)+1),[u,v]=line.at(clamp(s,1,line.length-1)-1);
   return [x,z,atan2(X-u,v-Z)]
 };
 const animate=(t,s=0,k=0,speed=0)=>{
   const [x,z,a]=level(s,k),j=ease(0,20,speed);
   boat.position.set(x,.108+.08*sin(t*2.21)+.14*j,z);
   boat.rotation.set(.034*cos(t*1.72)+.048*j,-a,.034*sin(t*2.53),'YXZ');
   S.wake={x,z,a,wake:clamp(speed/13),length:3.82,width:1.5};
   air(x,z,a,ease(1.6,15,speed)*.82,1.603,.54,11.62);
   const points=[[sightings[0].x,1.937,sightings[0].z]];
   for(let i=0;i<3;i++){
     const swim=t-i*1.45,c=(swim+48)%8,show=.5+.5*cos(c*TAU/8);
     // An oval track with a continuously changing tangent keeps the
     // dorsal fins from flipping when the pod changes direction.
     const turn=t*.052,arc=sin(turn),sweep=cos(turn);
     const q=X+11*arc+5.08*i+18*(1-sweep),R=Z-44.14*arc+7.211*i+3.71*(1-sweep)+sin(t*.178+i)*.963;
     const yaw=atan2(11*sweep+18*arc,44.14*sweep-3.71*arc);
     const y=(-1.5+show*1.762)*(i===2?.619:1),pitch=-.249*sin(c*TAU/8)+.086*cos(c*TAU/8);
     if(i===0)points.push([q,max(.52,y+.586),R+2.964]);
     const blow=pod[i].pose(swim,q,y,R,yaw,pitch,-.091+.135*sin(t*.31+i));
     puffs[i]([blow[0],max(.114,blow[1]),blow[2]],(swim+48+.725)%8);
     const emerged=ease(.206,.58,show);
     foam[i](q,R,yaw,i===2?1.341:2.012,5.3,emerged);
     bow[i](q,R,yaw,emerged*(.228+.128*sin(c*TAU/8)),.753,-4.24,8,.035,i===2?.53:.845)
   }
   // A breach, a roll, a surfacing breath and, finally, a fluke-up dive.
   const period=(t+13.496)%13.5;
   const launch=ease(0,1.81,period),fall=ease(1.81,3.24,period),emerge=ease(5,6.78,period),dip=ease(9,12,period);
   const Y=-4.18+5.264*launch-5.33*fall+3.966*emerge-3.921*dip;
   const angle=1.083*launch-.965*fall-1.18*ease(2.24,3.522,period)+1.11*ease(3.91,6.27,period)-1.171*ease(8.62,10.695,period);
   const u=HX+3.41-.93*period,w=HZ+11.641-1.969*period;
   const event=period<2.08?1.09:2.631;
   breach(period,HX+3.41-.93*event,HZ+11.641-1.969*event);
   const blow=whale.pose(t,u,Y,w,-.542,angle,-.39-1.706*fall+1.93*emerge,.71);
   spout([blow[0],max(.14,blow[1]),blow[2]],(period-6.56)*.77);
   const splash=ease(1.86,2.913,period)*(1-ease(3.043,4.799,period));
   const plume=ease(.32,1.227,period)*(1-ease(1.22,2.18,period));
   foam[3](u,w,-.542,3.73+splash*2.92,7.93,clamp(2*plume+3*splash+emerge*1.22-1.38*dip));
   foam[4](u,w,-.542,5+3.87*fall,8+3.66*fall,clamp(plume+2*splash));
   spray(u,w,-.542,clamp(splash*1.59+.794*plume),.82,-2,4,.04,1.86);
   points.push([u,max(.9,2.32+1.633*(launch-fall)),w]);
   return points
 };
 S.animations.push((t,st)=>{
   if(st.ride?.id==='whales')return;
   boat.position.set(56,.068+.04*cos(t*2),-32);boat.rotation.set(0,.773,.01*sin(2*t));
   for(const a of [...pod,whale])a.node.visible=false;
   air(0,0,0,0);spray(0,0,0,0);breach(-1);
   for(const f of bow)f(0,0,0,0);
   for(const f of foam)f(0,0,0,0,0,0);
   for(const f of [...puffs,spout])f([0,0,0],-1)
 });
 function nearby(r){
   let best=Infinity;
   for(const [i,p] of sightings.entries()){
     const delta=abs(p.s-r.s);
     if(delta<best){best=delta;r.nearest=i}
     if(delta<119&&!r.found.includes(i))r.found.push(i)
   }
   r.near=best<126;r.next=r.s>line.length-196?'coal':null
 }
 S.actions.whales={
   views:3,
   locate:r=>bcAtlasTrack(S.origin,line.at,line.length,r.s,r.lane),
   enter(r,st){
     Object.assign(r,{s:0,speed:0,lane:0,found:[],photos:[],focus:-1,clock:0,view:0});
     st.hr=14.75;nearby(r)
   },
   press(r,code,st){
     if(code==='Space'){
       r.focus=(r.focus+1)%3;
       const a=sightings[r.focus];
       r.s=a.s;r.lane=r.speed=0;r.view=1;st.zoom=1;st.pitch=.041;st.yaw=0;
       r.clock=[3.6,0,1.703][r.focus];nearby(r)
     }
   },
   step(r,h,u,st){
     if((u.gas||u.right)&&r.view===1){r.view=0;st.yaw=0;st.pitch=.041;st.zoom=1}
     const gap=abs(sightings[r.nearest].s-r.s);
     const maxSpeed=mix(2.48,27.22,ease(81,192,gap));
     r.speed=mix(r.speed,u.gas>0?maxSpeed:u.gas<0?-min(maxSpeed,7):0,1-exp(-1.28*h));
     r.s=clamp(r.s+h*r.speed,0,line.length);
     r.lane=clamp(r.lane+u.right*h*min(maxSpeed*.48,5.89),-30,30);
     if(!r.s||r.s===line.length)r.speed=0;
     r.clock+=h;nearby(r)
   },
   visual(r){
     for(const a of [...pod,whale])a.node.visible=true;
     r.points=animate(r.clock,r.s,r.lane,r.speed)
   },
   camera(r){
     const [x,z,a]=level(r.s,r.lane),P=bcFrame(x,z,a);
     if(r.view===1&&r.near){
       const aim=r.points[r.nearest],range=Math.hypot(x-aim[0],z-aim[2]);
       const width=[6.331,9.987,12.84][r.nearest];
       // A virtual telephoto rig shortens the optical path for subpixel
       // spray and water ripples. Physical separation to the boat is fixed.
       const lens=min(range,43);
       const eye=[aim[0]+(x-aim[0])*lens/range,r.nearest===0?2.695:3.93,aim[2]+(z-aim[2])*lens/range];
       return bcLook(eye,aim,clamp(lens/width,1.67,13))
     }
     if(r.view===2)return bcLook(P(.534,1.883,-2.934),P(.51,1.533,-11),1.049);
     if(r.view===1)return bcLook(P(14.16,4.86,-2.52),P(0,1.08,-.74),1.52);
     return bcLook(P(-4.617,5.767,12.762),P(.626,1.047,-3.172),1.161)
   },
   hud(r,tr){
     const names=tr(['斯特勒海狮','虎鲸群','座头鲸'],['Steller sea lions','Orca family','Humpback whale']);
     const title=r.near?names[r.nearest]:r.s<1642?tr('维多利亚内港','Victoria Harbour'):tr('萨利希海','Salish Sea');
     return [title,(r.s/1000).toFixed(2)+' km · '+r.found.length+'/3 '+tr('发现','found')+' · '+r.photos.length+'/3 '+tr('照片','photos'),
       r.near?tr('C 望远镜 · P 拍照 · 空格下一处 · W 继续航行','C telescope · P save a photo · Space next sighting · W sail on'):
       tr('W / S 控速 · A / D 操舵 · 空格前往观测点','W / S throttle · A / D steer · Space to a viewing station')]
   }
 }
}


// Victoria's other waterfront. The Ogden Point light, walkway and floats
// share coordinates with the air and boat approaches. The houses and
// moored vessels are representative, not an inventory of private berths.
function bcOuterHarbour(S,g){
 const r=habitatRandom(1843),select=a=>a[Math.floor(r(0,a.length))];
 const wood=0x564a42,steel=0x9aa9a9,cream=0xf3f1de,red=0xc23828;
 const light=bcOgden.light,trail=bcOgden.wall,cap=4.92;
 const rod=(a,b,v,c,w=v,faces=6)=>g.use('alloy').rod(a,b,v,c,w,faces,true);
 const edge=(x,z,h=0)=>[x,h,z];
 // Stepped seaward granite courses under the concrete parapet.
 for(let j=1;j<trail.length;j++){
   const [x,z]=trail[j-1],[X,Z]=trail[j];
   const a=atan2(Z-z,X-x),P=bcFrame(x,z,a),len=Math.hypot(X-x,Z-z);
   g.use('stone',.54).box(...P(len*.5,1.576,0),len+.73,6.62,6.43,0x7a7a72,a);
   g.use('stone',.84).box(...P(len*.5,cap-.083,0),len+.39,.28,4.62,0xbdb6a3,a);
   for(let side of [-1,1]){
     bcFence(g,P(0,cap,side*1.947),P(len,cap,side*1.947),1.33,3.31,steel,4);
     const n=Math.ceil(len/4.817);
     for(let i=0;i<n;i++){
       const t=i*len/n;
       const c=select([0x716d65,0x857d72,0x918879,0x807d70]);
       for(let h=0;h<3;h++)g.use('stone',.93).box(...P(t+len/(2*n),3.052-1.42*h,(3.861+1.21*h)*side),
         len/n-.026,1.609,1.796,shade(c,1-.188*h),a);
       if(j>6&&side===-1)g.use('paint',.01).box(...P(t+len/(2*n),4.352,side*3.244),
         len/n,.656,.091,i%8<5?0x2d8190:0xe6b269,a)
     }
   }
 }
 const [x,z]=light,point=(h,l,a)=>[x+l*cos(a),h,z+l*sin(a)];
 rod([x,-1,z],[x,4.28,z],9.153,0x736f62,7.91,10);
 rod([x,4.28,z],[x,cap,z],7.69,0xc5bdb0,7.169,10);
 const b=cap+.056;
 g.use('stone').box(x,b,z,5.09,.427,5.09,0xd7cbc1);
 for(let j=0;j<4;j++){
   const p=(i,h,w)=>point(b+h,w*1.414,PI*.5*i+PI*.25);
   g.use('paint').quad(p(j,0,1.936),p(j+1,0,1.936),p(j+1,8.21,.964),p(j,8.21,.964),0xd3d4c6,cream);
   g.quad(p(j,8.21,.964),p(j+1,8.21,.964),p(j+1,9.04,1.55),p(j,9.04,1.55),cream);
   g.quad(p(j,9.04,1.55),p(j+1,9.04,1.55),p(j+1,9.36,1.55),p(j,9.36,1.55),red);
   bcFence(g,p(j,9.289,1.463),p(j+1,9.289,1.463),1.197,.73,red,3);
 }
 g.use().box(x-1.871,b+1.196,z,.137,2.23,1.14,0x715345);
 for(let h of [3.72,6.17])g.use('glass').box(x-1.953+.127*h,b+h,z,.154,.79,.612,0x304c52);
 rod([x,b+9.3,z],[x,b+10.14,z],.766,0xcecebd,.591,12);
 g.use('lamp',.63).ell(x,b+10.543,z,.479,.586,.476,0xffe5ab,15,8);
 rod([x,b+11.09,z],[x,b+11.16,z],.578,red,.39,10);
 rod([x+.813,b+9.32,z+.511],[x+.813,b+13.811,z+.511],.048,0xb4bccc,.029);
 S.halo(x,b+10.531,z,7.9,0xffeec7);
 // Outer terminal with two distinct berths, dolphins, gangways and a
 // berthed sister ship of the liner at Canada Place.
 for(let i=0;i<2;i++){
   const X=i?-1420:-1427,Z=i?679:521,a=-.081,P=bcFrame(X,Z,a);
   g.use('stone').box(X,1.267,Z,245,4.395,70.51,0x918b7f,a);
   for(let k of [-1,1]){
     g.use('stone').box(...P(0,3.572,35.37*k),245,.57,1.93,0xe1e1cc,a);
     for(let q=-118;q<=120;q+=9.377){
       g.use().box(...P(q,1.345,36.442*k),1.728,4.444,1.176,0x242725,a);
       if(r()<.258)rod(P(q,3.41,34*k),P(q,4.548,34*k),.452,0xcd9233,.436,6)
     }
   }
   const box=(u,h,w,len,b,d,c)=>g.use().box(...P(u,h,w),len,b,d,c,a);
   box(48,8.714,0,133,10.86,32.592,0xd4d2c6);
   box(48,14.251,0,136,.694,34,0x939795);
   for(let k of [-1,1])bcWindows(g,P(-16,6.118,k*16.385),P(111,6.118,k*16.385),6.836,2,27);
   for(let j=0;j<8;j++){
     const t=-112+31*j;
     rod(P(t,3.515,-21),P(t,18.09,-21),.174,steel,.107);
     box(t,18.28,-21,3.331,.448,.846,0xffedd3);
     S.halo(...P(t,18.26,-21),4.52)
   }
 }
 bcLiner(S,{x:-1435,z:459,a:PI-.081,scale:.918});
 const occupied=[];
 // The north shore slips mostly carry sailboats. Across the channel,
 // paint a small colourful float-home neighbourhood along the fingers.
 for(const [area,p] of bcOgden.piers){
   if(p.length<2)continue;
   if(area&&p.length>=3)bcPlatform(g.use('cedar'),p,-.33,.78,0xb29f80,0x51575a);
   else bcRibbon(g.use('cedar'),p.map(([x,z])=>[x,.797,z]),2.107,0xaa9677,.695);
   for(let i=1;i<p.length;i++){
     const [x,z]=p[i-1],[u,v]=p[i],a=atan2(v-z,u-x),l=Math.hypot(u-x,v-z);
     if(l<4.84)continue;
     const P=bcFrame(x,z,a);
     rod(P(0,-.7,0),P(0,3.446,0),.234,wood,.186);
     for(let j=4;j<l-2;j+=8.159){
       const s=r()<.5?1:-1;
       const [X,,Z]=P(j,0,s*7.693);
       if(S.base(X,Z)>.2||occupied.some(([u,v])=>(X-u)**2+(Z-v)**2<93))continue;
       occupied.push([X,Z]);
       if(Z< -495||X> -785||r()<.24){
         bcYacht(g,X,.026,Z,a+(s===1?PI:0),r(8.27,13.61),occupied.length);continue
       }
       const A=bcFrame(X,Z,a),w=r(2.386,3.514),d=r(3.882,5.553),h=r(5.09,7.811);
       const tint=select([0x355d80,0xdd945e,0xd7b744,0x39918c,0xce4b33,0xe5e1c5,0x8f5741]);
       g.use('cedar').box(X,.359,Z,2*w+1.25,1.207,2*d+1.531,wood,a);
       g.use('paint',.041).box(X,.99+h*.5,Z,2*w,h,2*d,tint,a);
       for(let k of [-1,1]){
         const Q=(u,y,v)=>A(u,y+1,v);
         g.use().quad(Q(k*(w+.41),h,-d-.51),Q(k*(w+.41),h,d+.51),Q(0,h+1.749,d+.51),Q(0,h+1.749,-d-.51),0x505863);
         g.tri(Q(-w,h,k*d),Q(w,h,k*d),Q(0,h+1.731,k*d),tint);
         bcWindows(g,Q(-w+.418,1,k*(d+.046)),Q(w-.418,1,k*(d+.046)),h-1.41,2,3,0x426679);
         bcWindows(g,Q(w*k+.067*k,1.194,-d+.517),Q(w*k+.067*k,1.194,d-.517),h-1.824,2,5,0x486573)
       }
     }
   }
 }
 // Sheltered water under the marine terminal, parallel to the runway.
 for(let j=0;j<9;j++){
   const x=-619-41.691*j,z=-569-13.36*j;
   if(S.base(x,z)>-.9)continue;
   const P=bcFrame(x,z,-.162);
   g.use('cedar').box(...P(0,.37,0),3,1.23,59,0xa3835b,-.162);
   for(let k of [-1,1])for(let n=0;n<4;n++){
     const [q,,w]=P(k*9.113,0,n*12.77-21);
     if(S.base(q,w)<-.46)bcYacht(g,q,.017,w,-.162+k*1.571,r(11.632,16.139),n+1)
   }
 }
}


async function buildVictoria(S){
 const g=S.batch(),route=S.walk;
 bcLegislature(S,g);bcEmpress(S,g);bcOuterHarbour(S,g);
 const road=route.points.map(([x,z])=>[x,3.241,z]);
 bcRibbon(g.use('stone',1.821),road,9.7,0xbc9376,5.34);
 for(let i=1;i<road.length;i++){
   const a=road[i-1],b=road[i],t=atan2(b[2]-a[2],b[0]-a[0]);
   const l=Math.hypot(a[0]-b[0],a[2]-b[2]),P=bcFrame(a[0],a[2],t);
   g.use('stone',.72).box(...P(l/2,3.56,-4.95),l+1.28,1.128,.77,0xc1b6a2,t);
   g.box(...P(l/2,3.33,4.36),l+.36,.483,.59,0xb5b3ab,t);
   for(let k=0;k<l;k+=5.61){
     g.use('cedar').rod(P(k,-1.61,4.79),P(k,3.7,4.79),.165,0x5e4b39,.178,6,true)
   }
   if(i%2)bcBench(S,g,...P(l*.62,3.24,-3.56),t);
   if(i!==1)bcPost(g,...P(l/3,3.23,3.19),4.17);
   if(i%3===0)bcFlag(S,g,...P(l*.64,3.241,-3.638),.878,7,1.412);
   const [u,y,w]=P(3,4.31,-4.47);
   g.use('alloy').box(u,y,w,2.506,.34,.573,0x254445,t);
   for(let j=-3;j<=3;j++){
     const p=P(3+j*.358,4.55,-4.46);
     S.crown(...p,.701,.532,pick([0xd7455b,0xb14c9b,0x7b2b54,0xd9884e]))
   }
 }
 // Terraces and clipped grass leading up from the harbour.
 g.use('stone',.55).box(124,3.479,-38,36,1.187,209,0xb1a89e);
 g.use('asphalt').box(133,4.873,-26,16.229,.321,262,0x666462);
 for(let x of [115,146])for(let i=0;i<12;i++){
   const z=-156+19.343*i;
   S.tree(x,S.base(x,z)-.061,z,R(5.04,8.519));
   bcPost(g,x,S.base(x,z),z,4.61)
 }
 for(let i=0;i<5;i++){
   const x=-17-i*14.1,z=-63.3-i*7.12;
   bcYacht(g,x,0,z,.076,9.13+hash(i,1)*5,jointStyle(i))
 }
 function jointStyle(i){return i%3+1}
 for(let j=0;j<11;j++){
   const x=62-j*13.82;
   g.use('cedar').rod([x,-.9,-63],[x,2.117,-63],.266,0x514839,.263,8,true);
   g.use('lamp').rod([x,2.11,-63],[x,2.61,-63],.234,0xffce76,.118,6,true)
 }
 g.use('cedar').box(6,.618,-63,131,.838,4.553,0x9e846a);
 bcRibbon(g.use('stone'),[[81,3.29,29],[69,1.061,-18],[69,1.061,-62]],3.86,0xb2a792,.469);
 for(let j=0;j<26;j++){
   const a=TAU*j/26,x=R(-768,-346),z=R(-497,-242);
   if(S.base(x,z)>0||z< -302&&z> -442)continue;
   bcYacht(g,x,0,z,a,R(10.13,21),j)
 }
 for(let j=0;j<762;j++){
   const x=R(-1330,1090),z=R(-927,1335);
   if(abs(x)<202&&abs(z)<242||S.base(x,z)<.63)continue;
   const h=R(7,19);S.crown(x,S.base(x,z)+h*.42,z,.761*h,h,pick([0x36522d,0x626831,0x48673a]))
 }
 S.mount(g);
 bcFlying(S,bcFloatplane(S),[-33,-265,-1.351],false);
 await bcWhaleTrip(S);
 S.ground=()=>3.273;
 S.allows=(x,z)=>route.project(x,z).d<3.192;
 S.gaze=(m,x,h,z)=>{
   const face=atan2(10-x,z-212),hotel=atan2(207-x,z+63);
   return [bcAngle(face,hotel,ease(130,258,m)),.071+.034*ease(193,308,m),mix(1.78,1.421,ease(73,177,m))]
 };
 S.people=bcPromenade(S,route,24,9,route.length-6,1.533);
 for(let j=0;j<5;j++)quaysideGull(S.decor,S.U,S.animations,[R(12,72),R(6.11,12),R(-101,-44)],R(-1,1.3),j,true)
}

