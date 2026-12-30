// A daylight hiker. The body uses the visitor skeleton. The player is
// assembled lazily, once per viewer, and moves between active scenes.
function trailPack(m){
 const {spline,canvas,metal,knit,rubber}=Life;
 const pine=0x175356,sea=0x27807d,web=0x223337,gold=0xe3af61,leather=0x996344;
 const side=x=>Math.sign(x)*pow(abs(x),.59);
 function pod(x,y,z,width,height,depth,tint){
   const path=[[0,.04],[.038,.81],[.11,1],[.44,.98],[.71,1.04],[.937,.94],[1,.55],[1.005,0]];
   m.grid(34,23,(u,t)=>{
     const a=u*TAU,[h,k]=spline(path,t),wrinkle=.0029*sin(a*5+12*h)+.0018*cos(a*12+h*5)+.0024*sin(30*h+a*4);
     return {p:[x+side(sin(a))*(width*k+wrinkle),y+h*height,z+side(cos(a))*(depth*k+wrinkle)],c:shade(tint,.74+.24*h+.095*cos(4*a+2*t))}
   },tint,canvas)
 }
 pod(0,.852,-.213,.184,.541,.119,pine);
 pod(0,.937,-.298,.151,.273,.076,sea);
 pod(0,1.236,-.226,.193,.176,.151,sea);
 const line=(p,r,c,k=canvas,n=8)=>m.tube(p,r,c,k,n,max(6,(p.length-1)*3));
 line([[-.046,1.385,-.173],[-.037,1.455,-.17],[.036,1.455,-.17],[.046,1.388,-.173]],.0095,web);
 line([[-.173,1.28,-.345],[0,1.265,-.38],[.173,1.28,-.345]],.008,web);
 line([[-.13,1.139,-.352],[0,1.163,-.375],[.13,1.139,-.352]],.005,web);
 line([[.015,1.163,-.379],[.015,1.141,-.39],[.024,1.123,-.383]],.004,gold);
 // Tiny embroidered snow-line patch and lash tabs on the top flap.
 m.ell([0,1.332,-.38],[.047,.037,.006],0xecc583,canvas,28,12);
 line([[-.032,1.322,-.387],[-.012,1.343,-.387],[0,1.331,-.388],[.012,1.346,-.387],[.031,1.322,-.387]],.0038,pine);
 for(const s of [-1,1]){
   const x=.108*s;
   line([[x,1.372,-.366],[x,1.313,-.38],[x,1.24,-.37],[x,1.208,-.355],[x,1.135,-.37]],t=>[.012,.005],web,knit);
   m.ell([x,1.226,-.365],[.021,.025,.01],0x141c1c,rubber,8,5);
   line([[x-.015,1.231,-.375],[x+.015,1.231,-.375]],.0035,0x929493,metal);
   line([[x,1.21,-.37],[x-.008,1.168,-.38]],.005,leather);
   line([[s*.135,.936,-.26],[s*.19,.957,-.085],[s*.173,.935,.077],[s*.081,.926,.151],[0,.926,.155]],.018,web);
   line([[s*.13,1.376,-.173],[s*.132,1.42,-.011],[s*.126,1.356,.121],[s*.106,1.257,.146],[s*.166,1.116,.096]],.022,pine);
   line([[0,1.248,.176],[s*.102,1.25,.146]],.008,web);
   pod(s*.187,.916,-.211,.052,.163,.078,web);
   if(s>0){
     line([[.189,1.028,-.214],[.191,1.195,-.214]],.045,0x839a9a,metal,16);
     line([[.191,1.192,-.214],[.191,1.22,-.214]],.038,web,rubber,14);
     line([[.191,1.215,-.21],[.194,1.25,-.213],[.196,1.213,-.251]],.006,web)
   }else for(let j=0;j<2;j++){
     const z=-.211+j*.05;
     line([[-.182,1.025,z],[-.204,1.19,z],[-.218,1.264,z-.026]],.009,0xb2bcbc,metal);
     line([[-.203,1.189,z],[-.219,1.272,z-.03]],.016,leather)
   }
   line([[.099*s,1.11,-.362],[.104*s,1.082,-.368],[-.101*s,1.023,-.376],[-.105*s,.995,-.363]],.0037,gold)
 }
 // Rolled sit pad with two compression straps and spirals on cut ends.
 line([[-.212,.888,-.275],[.212,.888,-.275]],.069,leather,knit,26);
 for(const s of [-1,1]){
   m.ell([s*.212,.888,-.275],[.003,.068,.068],gold,canvas,18,16);
   line(Array.from({length:46},(_,i)=>[s*.215,.888+.00134*i*cos(i*.46),-.275+.00134*i*sin(i*.46)]),.0025,leather,knit,4);
   line([[s*.127,.888,-.275],[s*.099,.888,-.275]],.072,web);
   line([[s*.112,.935,-.324],[s*.112,.981,-.36]],.009,web)
 }
}
function trailBoot(m){
 const {matte,canvas,rubber,knit,metal}=Life;
 m.ell([0,-.011,.04],[.066,.076,.137],0x77513a,matte,18,11);
 m.ell([0,.036,.003],[.064,.044,.078],0x362c25,knit,16,9);
 m.ell([0,-.024,.125],[.068,.047,.073],0x4c392c,rubber,17,9);
 m.ell([0,-.047,.057],[.073,.021,.157],0xc5aa84,rubber,20,7);
 m.ell([0,-.062,.055],[.074,.019,.16],0x201f20,rubber,21,7);
 for(let i=0;i<5;i++){
   const z=.063+.015*i;
   m.tube([[-.039,.048-i*.008,z],[0,.057-i*.008,z+.01],[.039,.048-i*.008,z]],.0032,0xe0b052,canvas,5,5);
   for(const s of [-1,1])m.ell([.041*s,.046-i*.008,z],[.005,.006,.006],0xb69761,metal,7,5)
 }
 for(let j=0;j<6;j++)m.ell([0,-.077,-.037+j*.037],[.056,.006,.014],0x282626,rubber,10,6)
}

// A small terrain-following patch. Feet and the diffuse shadow are projected
// in world space, so they remain on the slope as the mesh turns or crouches.
function contactPatch(parent,radius){
 const geo=new T.PlaneGeometry(radius*2,radius*2,8,8);
 geo.rotateX(-PI/2);
 const pos=geo.getAttribute('position'),axis=uniform(new T.Vector4(1,0,1,1));
 const sun=uniform(new T.Vector2()),foot=uniform(new T.Vector4()),amount=uniform(1);
 const mat=new T.ShaderMaterial({
   uniforms:{axis,sun,foot,amount},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1.5,polygonOffsetUnits:-2,
   vertexShader:`varying vec2 p;
     void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
   fragmentShader:`varying vec2 p;uniform vec4 axis,foot;uniform vec2 sun;uniform float amount;
     float shape(vec2 q,vec2 size){vec2 v=vec2(dot(q,axis.xy),dot(q,vec2(-axis.y,axis.x)))/size;return exp(-dot(v,v));}
     void main(){
       float diffuse=.29*shape(p-sun,axis.zw);
       float shade=.24*shape(p,axis.zw*.68);
       float heels=shape(p-foot.xy,axis.zw*vec2(.246,.34))+shape(p-foot.zw,axis.zw*vec2(.246,.34));
       gl_FragColor=vec4(.047,.036,.027,amount*min(.64,diffuse+shade+.32*heels));
     }`
 });
 const mesh=new T.Mesh(geo,mat);mesh.userData.noBake=true;mesh.renderOrder=2;parent.add(mesh);
 let prev=[Infinity,Infinity];
 return {mesh,update(x,y,z,a,floor,U,w,h,opacity=1,feet=null){
   const c=cos(a),s=sin(a);
   axis.value.set(c,-s,w,h);amount.value=opacity*(1-.37*U.haze.value);
   sun.value.copy(U.solarDir.value).multiplyScalar(-.37*h);
   const [l,r]=feet||[[-.33*w,0,.41*h],[.33*w,0,-.41*h]];
   foot.value.set(c*l[0]+s*l[2],c*l[2]-s*l[0],c*r[0]+s*r[2],c*r[2]-s*r[0]);
   if(x===prev[0]&&z===prev[1]&&y===prev[2])return;
   prev=[x,z,y];mesh.position.set(x,y+.014,z);
   for(let i=0;i<pos.count;i++){
     let surface=floor(x+pos.getX(i),z+pos.getZ(i));
     pos.setY(i,Number.isFinite(surface)?clamp(surface-y,-radius,radius):0)
   }
   pos.needsUpdate=true
 }}
}

async function makeTrailHiker(U){
 const {bend,span,X,zero}=Life,tx=transformJoint;
 const root=new T.Group(),body=new T.Group(),head=new T.Group();
 root.name='Trail hiker';root.add(body);body.add(head);
 const portraits=await loadHarbourPortraits([0]),expression=harbourPortrait(head,U,portraits,0,5);
 const {m,torso,pelvis,limbs}=visitorOutfit(4,0,5,0xe5662c,'walk',true,false,true);
 m.build(body,U,{cloth:true,bounds:new T.Sphere(v(0,.93,0),1.22)});
 const shadow=contactPatch(root,1.46);
 const forward=(x,z)=>atan2(x,-z),wrap=a=>atan2(sin(a),cos(a));
 let last=null,turn=0,phase=0,stride=0,kneel=0,pull=0;
 function frame(st,aspect,base,ground,canStand,anchor,watching=false){
   const [eye,a,nod]=base,[x,y,z]=anchor;
   const t=st.t,breath=sin(2.14*t),dt=last?clamp(t-last.t,0,.18):0;
   const dx=last?x-last.x:0,dz=last?z-last.z:0;
   const d=Math.hypot(dx,dz),jump=!last||t<last.t||d>.96||last.watch!==watching;
   const damp=h=>jump?1:1-exp(-dt*h);
   const gaze=watching?a:a-st.yaw;
   if(jump){turn=gaze;stride=phase=0}
   const walking=!jump&&d>.00005;
   if(walking){
     const heading=forward(dx,dz);
     // Back up with smaller steps when keeping a subject in view.
     const back=cos(a-heading)<-.68;
     phase+=(back?-1:1)*d*TAU/1.42;
     turn+=wrap((back?heading+PI:heading)-turn)*damp(12)
   }else if(watching)turn+=wrap(gaze-turn)*damp(10);
   stride=mix(stride,walking?min(1,d/max(.001,1.2*dt)):0,damp(16));
   kneel=mix(kneel,Number(!!st.watch?.crouch),damp(9));
   const yaw=PI-turn,c=cos(yaw),s=sin(yaw);
   const feet=limbs.map(({s:side})=>{
     const h=phase+(side===1?0:PI),swing=sin(h)*stride,lift=stride*max(0,cos(h))**2;
     const lx=side*(.114+.031*kneel),lz=mix(side*.073,.285*sin(h),stride)-side*.119*kneel;
     const level=clamp(ground(x+c*lx+s*lz,z+c*lz-s*lx)-y,-.215,.215);
     return {ankle:[lx,.084+.107*lift+level,lz],level,lift,swing}
   });
   const bob=.019*stride*(cos(phase*2)-1)+.002*breath;
   const lean=.056+.077*stride+.34*kneel,look=sin(.855*t);
   const hips=[.019*stride*cos(phase),.828+bob-.356*kneel+.53*min(...feet.map(f=>f.level)),-.138*kneel];
   const swing=.112*stride*sin(phase),pivot=[0,.831,0];
   const back=bend(m.set(torso),hips,[lean,swing,.014*breath+.019*stride*cos(phase)],pivot);
   const seat=bend(m.set(pelvis),hips,[.038,-swing,0],pivot);
   head.position.set(...tx([0,1.584+.003*breath,.044],back));
   head.rotation.set(.108+.071*kneel+.02*breath-.32*clamp(nod,-.7,.5),.082*look+clamp(wrap(turn-a),-.72,.72)*.69,.019*look,'YXZ');
   expression(t,.105+.04*breath,.03*look);
   limbs.forEach(({s,thigh,shin,boot,upper,lower,hand},j)=>{
     const {ankle,lift,swing}=feet[j];
     const hip=tx([s*.092,.844,0],seat);
     const knee=limbJoint(hip,ankle,.398,.379,[s*(.105+.18*kneel),0,1]);
     span(m.set(thigh),hip,knee,.398,X);span(m.set(shin),knee,ankle,.379,X);
     bend(m.set(boot),ankle,[lift*(.155-.51*swing),s*.112,0],zero);
     const shoulder=tx([s*.189,1.337,.014],back);
     const wrist=Life.lerp([s*(.249+.008*look),.831+bob+.06*abs(swing),.116-.233*swing+.011*breath],
       Life.add(knee,[s*.037,.074,-.046]),kneel);
     const elbow=limbJoint(shoulder,wrist,.302,.261,[s*.37,-1,-.67]);
     span(m.set(upper),shoulder,elbow,.302,X);span(m.set(lower),elbow,wrist,.26,X);
     bend(m.set(hand),wrist,[-.23+.33*swing-.85*kneel,0,.054*s],zero)
   });
   body.position.set(x,y,z);body.rotation.y=yaw;
   shadow.update(x,y,z,yaw,ground,U,.349,.54,.9,feet.map(f=>f.ankle));
   // Orbit the upper back. Pull in ahead of a wall and lift the camera
   // uphill. A snap inward prevents clipping, the return is damped.
   const tall=1-ease(.43,1.19,aspect),zoom=st.zoom;
   const orbit=clamp((watching?.163:.143)-clamp(nod,-.68,.57)*.624+.04*kneel,-.19,1.045);
   const reach=(watching?2.72:3.85)+.28*tall;
   const dist=reach/pow(zoom,.71),offset=(watching?.677:.52)*(1-.55*tall);
   const vx=-sin(a)*cos(orbit)*dist+cos(a)*offset,vz=cos(a)*cos(orbit)*dist+sin(a)*offset;
   const mid=y+1.13-.31*kneel;
   let limit=1;
   if(canStand)for(let i=1;i<=11;i++){
     const f=i/11;
     if(!canStand(x+vx*f,z+vz*f)){limit=max(0,f-.127);break}
   }
   pull=limit<pull?limit:mix(pull,limit,damp(8));
   last={x,z,t,watch:watching};
   if(pull<.285){root.visible=false;return base}
   eye.set(x+vx*pull,mid+dist*sin(orbit)*pull+.31,z+vz*pull);
   let raise=0;
   for(let i=2;i<=8;i++){
     const f=i/8;
     const h=ground(mix(x,eye.x,f),mix(z,eye.z,f));
     if(Number.isFinite(h))raise=max(raise,(h+.34-mix(mid,eye.y,f))/f)
   }
   eye.y+=min(raise,3);
   const target=mid+(watching?.079:-.222)+.036*stride;
   const pitch=atan2(target-eye.y,dist*cos(orbit)*pull);
   return [eye,a,pitch,(aspect<.8?69:60)/((watching?58:53)*zoom)]
 }
 return {root,frame,hide(){last=null;root.visible=false}}
}
