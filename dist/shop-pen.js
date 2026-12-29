// A pen on a suede counter mat, modelled in millimetres. The close view
// reuses the trail renderer while the dialog is open. Nothing is drawn on
// a stationary frame and no second WebGL context is allocated.
function inspectFountainPen(gl,canvas){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-75,75,45,-45,.1,490);
 const table=new T.Group(),pen=new T.Group(),cap=new T.Group();
 cam.position.z=280;scene.add(table);table.add(pen,cap);
 cap.position.set(-25,-16,0);pen.position.y=5;
 const ctx=canvas.getContext('2d',{alpha:false}),resources=new Set();
 const target=new T.WebGLRenderTarget(4,4,{samples:4});
 const tint=uniform(new T.Vector3(.09,.21,.22));
 let roll=-.22,angle=.277,detail=false,last=null,queued=0,pixels,image;
 const vertexShader=`
 varying vec3 N,P;
 varying vec2 tex;
 void main(){
   P=position;tex=uv;N=normalMatrix*normal;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
 `;
 const noise=`
 float rnd(vec2 x){
    vec3 a=fract(vec3(x.xyx)*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
 }
 float grain(vec2 p){
    vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
    return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x),f.y);
 }
 `;
 function material(kind,decoration=null){
   const m=new T.ShaderMaterial({
     side:T.DoubleSide,uniforms:{tint,design:uniform(decoration)},vertexShader,
     defines:{[kind]:1},
     fragmentShader:`
       varying vec3 N,P;
       varying vec2 tex;
       uniform vec3 tint;
       uniform sampler2D design;
       ${noise}
       void main(){
        #ifdef SUEDE
          // Contact shadows are in the same rotating frame as the pen.
          vec2 p=P.xy;
          float h=length(vec2(p.x-clamp(p.x,-60.,39.),p.y-3.));
          float n=length(vec2(p.x-clamp(p.x,39.,62.),p.y-2.));
          float k=length(vec2(p.x-clamp(p.x,-51.,5.),p.y+18.));
          float d=min(h,min(k,n*1.58));
          float a=.78+.14*grain(p*7.)+.12*grain(p*2.7)+.21*rnd(p*6.);
          float l=.88+.16*cos(.021*p.x-.024*p.y)+p.y*.0043;
          vec3 c=vec3(.146,.217,.198)*a*l;
          c*=1.-.72*exp(-d*d*.021)-.15*exp(-d*d*.0038);
          gl_FragColor=vec4(c,1.);
        #else
          vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
          vec3 ray=reflect(vec3(0,0,-1),n);
          float sky=.5+.5*n.y;
          float edge=pow(1.-abs(n.z),3.);
          // Broad skylight and two narrow shop window reflections.
          float a=ray.y+.24*ray.x;
          float sash=1.-smoothstep(.059,.083,abs(a-.58));
          float low=1.-smoothstep(.082,.123,abs(a+.831));
          float line=1.-smoothstep(.008,.032,abs(a-.271));
          float window=(.74*sash+.19*line+.21*low)*smoothstep(-.47,.19,ray.z);
          float spot=pow(max(0.,dot(n,normalize(vec3(-.45,.65,.8)))),28.);
          float diffuse=.51+.42*sky+.28*max(0.,dot(n,normalize(vec3(-.47,.81,.66))));
          vec3 colour;
          #if defined(GILT) || defined(ENGRAVED) || defined(SILVER)
             float band=.41+.33*a+.18*sin(7.*a+.55)+.23*max(0.,ray.z)+.21*ray.x;
             float light=band+window*1.07+.46*edge+.24*spot+.038*grain(P.xy*51.);
             #ifdef SILVER
               colour=vec3(.88,.89,.9)*light+vec3(.096);
             #else
               colour=vec3(.953,.704,.318)*light+vec3(.19,.087,.013);
               colour+=vec3(.56,.7,.91)*max(0.,light-.794);
             #endif
             #ifdef ENGRAVED
               vec2 uv=vec2((P.x-38.)/25.,.5+P.y/14.);
               float mark=texture2D(design,uv).r;
               colour*=.24+.76*mark;
             #endif
          #elif defined(RESIN)
             vec2 p=vec2(P.y/7.,P.x*.86+P.z*.45);
             float swirl=grain(p+grain(p*.68)*1.84)+grain(p*3.)*.37;
             colour=tint*(.54+.71*swirl)*diffuse;
             colour+=vec3(.99,.95,.88)*(.041*sky+.21*edge+.64*window+.25*spot);
          #else
             colour=vec3(.057,.051,.046)*diffuse+vec3(.02*sky+.12*edge+.125*window+.09*spot);
          #endif
          gl_FragColor=vec4(colour,1.);
        #endif
       }
     `});
   resources.add(m);return m
 }
 const gold=material('GILT'),black=material('FEED'),resin=material('RESIN'),steel=material('SILVER');
 function mesh(parent,geometry,m){
   const o=new T.Mesh(geometry,m);parent.add(o);resources.add(geometry);return o
 }
 mesh(table,new T.PlaneGeometry(480,480),material('SUEDE')).position.z=-24;
 function turn(parent,m,profile){
   const geo=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),80);
   mesh(parent,geo,m).rotation.z=-PI/2
 }
 function band(parent,m,x,r,w){
   const a=x-w/2,b=x+w/2,rim=min(.126,w*.23);
   turn(parent,m,[[a,r-.31],[a,r-rim],[a+rim,r],[b-rim,r],[b,r-rim],[b,r-.31]])
 }
 function stud(parent,m,x,y,z,a,b,c){
   const k=mesh(parent,new T.SphereGeometry(1,32,16),m);
   k.position.set(x,y,z);k.scale.set(a,b,c)
 }
 function wire(parent,m,points,r){
   const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
   mesh(parent,new T.TubeGeometry(path,42,r,10,false),m)
 }
 // Barrel, piston knob, threaded section, finger rest and feed fins.
 turn(pen,resin,[[-65,0],[-64.86,1.37],[-64.2,2.74],[-62,4.19],[-58,5.17],[-53,5.66],
   [-43,6],[-27,6.27],[0,6.49],[12.64,6.42],[13.06,6.17],[13.08,0]]);
 band(pen,gold,-50,5.93,.84);band(pen,gold,-51.51,5.84,.44);
 band(pen,gold,11.22,6.579,1.86);band(pen,gold,8.96,6.568,.466);
 turn(pen,black,[[12.85,5.74],[18,5.81],[21.5,5.58],[27,5.2],[32,5.094],[35.96,5.52],
   [37.16,5.76],[38,5.67],[38.47,5.33],[38.47,0]]);
 for(let j=0;j<7;j++)band(pen,black,13.31+j*.706,6.035,.54);
 band(pen,gold,19,5.79,.611);band(pen,gold,36.94,5.892,1.169);
 turn(pen,black,[[38.41,0],[38.42,3.86],[44,3.79],[48.5,3.49],[54,2.38],[58,1.39],[61.5,.34],[61.6,0]]);
 for(let j=0;j<16;j++){
   const x=39+j*.918;
   band(pen,black,x,4.13-max(0,x-43)*.141,.512)
 }
 // Cap with a hollow lip, rounded finial and spring clip.
 turn(cap,resin,[[-30,0],[-29.91,1.91],[-29.66,3.31],[-28.81,4.72],[-27.13,5.79],[-23.32,6.62],
    [-17.18,6.96],[24,7.26],[28.08,7.21],[28.32,7.03],[28.32,6.62],[27.93,6.53],[-19,6.41],[-19,0]]);
 turn(cap,black,[[26,6.577],[19,6.602],[19,0]]);
 band(cap,gold,-21.45,6.982,1.13);band(cap,gold,22.76,7.44,3.11);
 band(cap,gold,19.51,7.386,.63);band(cap,gold,26.42,7.414,.76);
 wire(cap,gold,[[-21.23,0,6.1],[-21,0,8.23],[-18.4,0,9.116],[-4.56,0,9.141],[11.58,0,8.616],[12.71,0,8.316]],.65);
 stud(cap,gold,12.08,0,8.136,2.31,.936,.937);
 stud(cap,gold,-17.91,0,9.326,4.31,1.107,.645);
 // A rolled, split sheet over the feed. Each tine borders the circular
 // breather hole and tapers to a separate polished tip.
 const art=document.createElement('canvas');art.width=1100;art.height=616;
 const a=art.getContext('2d');a.fillStyle='white';a.fillRect(0,0,1100,616);
 a.lineWidth=6;a.strokeStyle=a.fillStyle='black';a.translate(0,308);
 for(let s of [-1,1]){
   a.save();a.scale(1,s);
   for(let r of [0,22]){
     a.beginPath();a.moveTo(8,132-r);a.bezierCurveTo(264,122-r,411,211-r,526,211-r);
     a.bezierCurveTo(661,154-r,684,87-r,893,54-r);a.stroke()
   }
   a.beginPath();a.moveTo(99,79);a.bezierCurveTo(278,66,205,31,327,29);a.stroke();a.restore()
 }
 a.beginPath();a.arc(454,0,112,0,TAU);a.stroke();
 a.beginPath();a.arc(454,0,96,0,TAU);a.stroke();
 a.beginPath();a.moveTo(601,0);a.lineTo(663,0);a.stroke();
 a.save();a.translate(454,0);a.rotate(PI/2);
 a.beginPath();a.moveTo(-66,-9);a.lineTo(-24,-47);a.lineTo(0,-24);a.lineTo(29,-62);a.lineTo(65,-9);a.stroke();
 a.font='bold 86px Georgia,serif';a.textAlign='center';a.fillText('F',0,71);
 a.restore();
 const stamp=new T.CanvasTexture(art);stamp.anisotropy=8;resources.add(stamp);
 const engraved=material('ENGRAVED',stamp);
 for(const s of [-1,1]){
   const pts=[],ix=[],geo=new T.BufferGeometry(),M=24,L=225;
   for(let j=0;j<=L;j++){
     const x=38+24.643*j/L,t=clamp((x-50.52)/12.14);
     const half=x<50.52?4.19+1.638*pow((x-38)/12.52,1.7):.419+5.41*pow(1-t,1.52);
     const pin=Math.sqrt(max(0,.73**2-(x-54.22)**2));
     const split=max(pin,x>=54.22?.058:0);
     for(let i=0;i<=M;i++){
       const w=mix(split,half,i/M),y=w*s,z=4.43-.028*(x-38)-3.21*t-.063*w*w;
       pts.push(x,y,z);
       if(j&&i){
         const h=j*(M+1)+i;
         if(s>0)ix.push(h-M-2,h-1,h,h-M-2,h,h-M-1);
         else ix.push(h-M-2,h,h-1,h-M-2,h-M-1,h)
       }
     }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(ix);geo.computeVertexNormals();
   mesh(pen,geo,engraved);
   stud(pen,steel,62.565,s*.232,.447,.628,.225,.361)
 }
 const pointerUp=e=>{if(e.pointerId===last?.id)last=null};
 function request(){if(!queued)queued=requestAnimationFrame(draw)}
 function draw(){
   queued=0;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h||!canvas.isConnected)return;
   const scale=min(2,max(1.5,devicePixelRatio),1120/w);
   const W=roundPixel(w*scale),H=roundPixel(h*scale);
   if(!pixels||target.width!==W||target.height!==H){
     target.setSize(W,H);canvas.width=W;canvas.height=H;
     image=ctx.createImageData(W,H);pixels=new Uint8Array(image.data.buffer)
   }
   table.rotation.z=angle;pen.rotation.x=roll;cap.rotation.x=.72*roll+.214;
   const c=cos(angle),s=sin(angle),k=detail?51:0,b=detail?5:-2.73;
   const r=detail?19.5:76,d=r*H/W;
   cam.position.set(c*k-s*b,s*k+c*b,280);
   cam.left=-r;cam.right=r;cam.top=d;cam.bottom=-d;
   cam.updateProjectionMatrix();
   const old=gl.getRenderTarget();
   try{
     gl.setRenderTarget(target);gl.render(scene,cam);
     gl.readRenderTargetPixels(target,0,0,W,H,pixels)
   }finally{gl.setRenderTarget(old)}
   ctx.putImageData(image,0,0)
 }
 const roundPixel=n=>max(2,Math.round(n));
 const observer=new ResizeObserver(request);observer.observe(canvas);
 canvas.onpointerdown=e=>{
   if(e.button!==0||last)return;
   last={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(last.id)
 };
 canvas.onpointermove=e=>{
   if(last?.id!==e.pointerId)return;
   roll+=(e.clientY-last.y)*TAU/canvas.clientHeight+(e.clientX-last.x)*.012;
   angle=clamp(angle+(e.clientX-last.x)*.002,-.215,.383);
   last.x=e.clientX;last.y=e.clientY;request()
 };
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=pointerUp;
 canvas.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
   e.preventDefault();
   if(e.key==='Home'){roll=-.22;angle=.277}
   else roll+=['ArrowLeft','ArrowDown'].includes(e.key)?-.23:.23;
   request()
 };
 return {
   look(hex,zoom){
     const c=parseInt(hex.slice(1),16);
     tint.value.set((c>>16)/255,(c>>8&255)/255,(c&255)/255);
     if(detail!==zoom){roll=-.093;angle=.277}
     detail=zoom;request()
   },
   dispose(){
     observer.disconnect();cancelAnimationFrame(queued);
     canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=canvas.onkeydown=null;
     target.dispose();for(const resource of resources)resource.dispose()
   }
 }
}
