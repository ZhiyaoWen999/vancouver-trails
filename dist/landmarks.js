// Site-specific architectural details. Metric positions refer to the local
// illustrative models in visit.js, not to a measured building inventory.
function siteDetails({d,decor,U,ground,roadDistance,pos,width,waterY,L,has,one,forest,glacier,town,alpine,solids,logs,animations,moving,beacon,hold,capsule,towers=[],lodges=[],sailboats=[]}){
 const steel=0x303d44, bronze=0x746146, cream=0xede1bd, warm=0xffbe65;
 const lit=new Batch(), cloth=new Batch();
 // Camera-facing radial lights share one draw call per parent. Radius is
 // specified in metres. Opaque objects still occlude bulbs in the mirror.
 function bulb(b,x,y,z,r,c=warm,power=1){
   const i=b.point([x,y,z],shade(c,power),-r,-r);
   for(const [a,k] of [[1,-1],[1,1],[-1,1]])b.point([x,y,z],shade(c,power),r*a,r*k);
   b.ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 function lights(b,parent,dim=.025){
   if(!b.ix.length)return;
   const m=b.bake(parent,new T.ShaderMaterial({uniforms:{...U,minimum:{value:dim}},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`attribute vec3 tint; varying vec3 hue; varying vec2 q; varying float distanceToLamp;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);distanceToLamp=length(p.xyz);
      hue=tint;q=uv/max(.00001,abs(uv.x));p.xy+=uv;
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`uniform float lightMix,night,haze,minimum;
    varying vec3 hue;varying vec2 q;varying float distanceToLamp;
    void main(){
      float r2=dot(q,q);if(r2>=1.)discard;
      float halo=exp(-5.75*r2)*.17+exp(-46.*r2)*.56+exp(-268.*r2)*.98;
      float power=max(minimum,max(night,.83*smoothstep(.63,.996,lightMix)));
      gl_FragColor=vec4(hue,power*halo*exp(-.0018*haze*distanceToLamp));
    }`
   }));
   m.renderOrder=39;m.userData.noBake=true
 }
 function mount(b,parent,noBake=false){
   const m=b.bake(parent,mat(U,'OBJECT',true));if(noBake&&m)m.userData.noBake=true
 }
 function windows(b,parent){
   if(!b.ix.length)return;
   const m=b.bake(parent,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:worldVert,
    fragmentShader:GLSL+`
    varying vec3 wp,hue; varying vec2 coord;
    uniform sampler2D horizon;
    void main(){
      vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
      vec3 V=normalize(cameraPosition-wp),R=reflect(-V,n);
      float u=atan(R.x,-R.z)/6.283185+.105;
      float y=.113+asin(clamp(R.y,-1.,1.))/.785;
      vec3 sky=texture2D(horizon,vec2(1.-abs(fract(u)*2.-1.),clamp(y,.014,.99))).rgb;
      vec3 base=mix(hue,sky*vec3(.63,.81,.89),.46+.47*pow(1.-clamp(dot(V,n),0.,1.),3.));
      float edge=min(min(coord.x,1.-coord.x),min(coord.y,1.-coord.y));
      base*=.62+.38*smoothstep(.001,.056,edge);
      base+=vec3(.075,.093,.105)*smoothstep(.1,.74,coord.y);
      base=grade(base,length(wp-cameraPosition),wp.y);
      base+=max(night,lightMix*.39)*vec3(.56,.326,.123)*(.52+.32*coord.y);
      gl_FragColor=vec4(base,1.);
    }`
   }));
   m.userData.noBake=true
 }
 function ring(batch,x,y,z,r,w,c,n=20){
   const pt=i=>[x+r*cos(i*TAU/n),y,z+r*sin(i*TAU/n)];
   for(let j=0;j<n;j++)batch.rod(pt(j),pt(j+1),w,c,w,5)
 }
 // Apply thin emissive layers directly to tent or window surfaces.
 function illuminated(batch){
   if(!batch.ix.length)return;
   const mesh=batch.bake(decor,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
    transparent:true,forceSinglePass:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:worldVert, fragmentShader:GLSL+`
      varying vec2 coord; varying vec3 hue,wp;
      void main(){
        float dist=length(wp-cameraPosition);
        vec2 p=(coord-.5)*vec2(1.,.73);
        float area=.2+.69*exp(-6.*dot(p,p));
        float grain=.83+.17*N(wp.xz*16.+wp.y);
        float power=max(night,.47*lightMix);
        gl_FragColor=vec4(hue,area*grain*power*exp(-haze*.002*dist));
      }`
   }));
   mesh.userData.noBake=true;mesh.renderOrder=36
 }
 // Window grids are encoded in the UVs so that even the largest skyline
 // needs only one additional draw and eight triangles per tower. Fade
 // mullions and individual interior lights before they become subpixel.
 if(towers.length){
   const wall=new Batch();
   for(const tw of towers){
     const {x,z,h,b,scale,y0,color,poly,w,d:td,rot}=tw;
     const variant=hash(x,z),top=y0+h;
     if(poly&&poly.length>=3){
       let area2=0;
       for(let i=0;i<poly.length;i++){
         const A=poly[i],B=poly[(i+1)%poly.length];
         area2+=A[0]*B[1]-B[0]*A[1];
       }
       const sign=area2>0?-1:1;
       const floors=Math.max(2,Math.round(h/(3.15+variant*.65)));
       for(let i=0;i<poly.length;i++){
         const A=poly[i],B=poly[(i+1)%poly.length];
         const dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz);
         if(len<2.4)continue;
         const nx=sign*dz/len,nz=-sign*dx/len,off=.06;
         const a0=A[0]+nx*off,a1=A[1]+nz*off,b0=B[0]+nx*off,b1=B[1]+nz*off;
         const cols=Math.max(1,Math.round(len/(2.3+variant*.8)));
         const c=shade(color,.86+.16*abs(nx)),nvec=[nx,0,nz];
         const start=wall.point([a0,y0,a1],c,0,0,nvec);
         wall.point([b0,y0,b1],c,cols,0,nvec);wall.point([b0,top,b1],c,cols,floors,nvec);wall.point([a0,top,a1],c,0,floors,nvec);
         wall.ix.push(start,start+1,start+2,start,start+2,start+3);
       }
       if(variant>.44&&h>42){
         const rise=2.0+variant*2.8;
         hold(x,top+rise*.5,z,(w||b)*.42,rise,(td||b*.8)*.38,shade(color,.84),rot||0);
       }
       continue;
     }
     const dx=b*.5+.16*scale,dz=b*.4+.16*scale;
     const floors=Math.max(3,Math.round(h/(scale*(3.1+variant*.93))));
     for(let axis=0;axis<2;axis++)for(const side of [-1,1]){
       const radius=axis?dz:dx,cols=Math.round(radius*2/(scale*(1.74+variant)));
       const P=(u,v)=>axis?[x+side*dx,y0+v*h,z+u*dz]:[x+u*dx,y0+v*h,z+side*dz];
       const c=shade(color,(axis?.83:1.02)*(side>0?1.:.93));
       const start=wall.point(P(-1,0),c,0,0);
       wall.point(P(1,0),c,cols,0);wall.point(P(1,1),c,cols,floors);wall.point(P(-1,1),c,0,floors);
       wall.ix.push(start,start+1,start+2,start,start+2,start+3);
     }
     // The mechanical penthouse affects the silhouette even at long range.
     if(variant>.41&&h>38*scale){
       const rise=(1.8+variant*2.7)*scale;
       hold(x+(.65-variant)*b*.4,top+rise*.5,z,b*.51,rise,b*.39,shade(color,.84))
     }
     if(x*x+z*z<790**2){
       hold(x,top,z,b+.63*scale,.46*scale,b*.8+.63*scale,0xabb1ac);
       if(variant>.83)capsule(solids,x,top,z,.079*scale,10.8*scale,steel,4)
     }
   }
   const m=wall.bake(decor,new T.ShaderMaterial({uniforms:U,vertexShader:worldVert,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    fragmentShader:GLSL+`
    varying vec3 wp,hue;varying vec2 coord;
    void main(){
      float distanceToEye=length(cameraPosition-wp);
      vec2 pix=fwidth(coord),edge=abs(fract(coord)-.5);
      float lod=1.-smoothstep(.34,1.05,max(pix.x,pix.y));
      float style=fract(dot(hue,vec3(27.36,65.52,13.03)));
      vec2 id=floor(coord)+floor(hue.rg*103.);
      float room=N(id+.5),row=N(vec2(id.y+.5,33.5));
      vec2 frame=vec2(.415-.12*style,.362+.075*style);
      vec2 aa=clamp(.5*pix,.007,.23);
      vec2 pane=1.-smoothstep(frame-aa,frame+aa,edge);
      float border=(1.-smoothstep(.384-aa.y,.44+aa.y,edge.y));
      vec3 glass=hue*vec3(.65,.82,.94)*(.69+.41*room+.14*row);
      glass+=vec3(.13,.19,.24)*smoothstep(-.08,.38,reflect(-normalize(cameraPosition-wp),vec3(0.,0.,1.)).y);
      float spandrel=smoothstep(.41,.48,edge.y);
      vec3 concrete=mix(hue,vec3(.88,.86,.8),.41)*(.82+.18*border-.14*spandrel);
      vec3 col=mix(hue*.87,mix(concrete,glass,pane.x*pane.y),lod);
      col=grade(col,distanceToEye,wp.y);
      vec3 lamp=mix(vec3(1.,.7,.39),vec3(.82,.95,1.),smoothstep(.89,.97,room));
      float lit=smoothstep(.66,.81,room)*(.45+.34*row);
      col+=lamp*max(night*1.28,.44*lightMix)*mix(.05,lit*pane.x*pane.y,lod)*exp(-.0016*haze*distanceToEye);
      gl_FragColor=vec4(col,1.);
    }`
   }));
   m.userData.noBake=true;
 }
 // Shared eaves, ridge caps, recessed panes and gable joinery. Skip small
 // fittings on the distant cottages across the inlet.
 if(lodges.length){
   const panes=new Batch();
   for(const {x,z,w,l,h,e} of lodges){
     if(x*x+z*z>245**2)continue;
     const near=x*x+z*z<130**2,roof=e+w*.24,edge=w*.5+.6;
     const trim=has('light')?0xe6decc:has('grouse')?0x563e31:0x988772;
     const rim=has('light')?0x873a32:0x334b4b;
     hold(x,roof+.018,z,.28,.146,l*1.105,rim);
     hold(x,e-h+.02,z,w+.25,1.08,l+.25,0x5e5d57);
     for(const side of [-1,1]){
       const Z=z+side*l*.5,X=x+side*edge;
       hold(X,e-.37,z,.19,.29,l*1.113,rim);
       // Gable framing under the eaves, with a separate fascia along the cut ends.
       for(const sign of [-1,1]){
         const outer=z+side*l*.55;
         solids.rod([x,roof,outer],[x+sign*edge,e-.32,outer],.133,trim,.133,4);
         solids.rod([x,e+.04,Z],[x+sign*w*.24,e+w*.114,Z],.11,trim,.11,4);
         hold(x+sign*w*.48,e-h*.48,Z,.22,h*.96,.31,trim);
       }
       hold(x,e+w*.115,Z,.22,w*.23,.27,trim);
       hold(x,e-.37,Z,w+.26,.19,.37,rim);
       if(near){
         const seams=Math.ceil(l*1.1/.78);
         for(let i=1;i<seams;i++){
           const p=z+l*1.1*(i/seams-.5);
           solids.rod([x,roof+.022,p],[X,e-.282,p],.026,rim,.026,4);
         }
         const wall=x+side*(w*.5+.13);
         capsule(solids,wall,e-h,z+l*.47,.069,h-.26,rim,6);
         solids.rod([wall,e-.69,z+l*.47],[X,e-.38,z+l*.47],.071,rim,.071,6)
       }
       for(const across of [true,false]){
         if(!across&&has('light'))continue;
         const count=across?4:5,spacing=across?w*.22:l*.18;
         const wide=across?w*.17:l*.13,tall=h*(across?.5:.53);
         const P=(u,v,r)=>across?[x+u,e-h*.44+v,Z+side*r]:[x+side*(w*.5+r),e-h*.44+v,z+u];
         for(let j=0;j<count;j++){
           const mid=(j-(count-1)*.5)*spacing,a=wide*.47,b=tall*.475;
           const piece=(u,v,w,h,r,c)=>hold(...P(u,v,.172),across?w:r,h,across?r:w,c);
           panes.quad(P(mid-a,-b,.124),P(mid+a,-b,.124),P(mid+a,b,.124),P(mid-a,b,.124),shade(0x264156,.75+.42*hash(j+x,z)));
           piece(mid,0,.085,tall,.1,rim);
           piece(mid,-b,wide+.21,.126,.31,trim);
           if(!near)continue;
           piece(mid,tall*.195,wide,.087,.112,rim);
           for(const k of [-1,1])piece(mid+k*a,0,.12,tall,.183,trim)
         }
       }
     }
   }
   windows(panes,decor);
 }
 if(sailboats.length){
   // All hulls share one set of bow panels, deck fittings and standing rigging.
   const b=new Batch();
   b.box(0,1.168,.16,1.29,.33,2.4,0x3c5459);
   b.box(0,1.362,.16,1.38,.106,2.49,cream);
   b.rod([0,1.53,0],[0,1.53,3.42],.046,steel);
   b.rod([0,10.91,0],[0,1.04,-4.78],.018,steel,.018,3);
   b.rod([0,10.91,0],[0,1.04,3.69],.016,steel,.016,3);
   for(const side of [-1,1]){
     const x=side*1.075;
     b.quad([x,.101,-3.8],[0,.19,-4.53],[0,1.13,-4.91],[x,1.,-3.8],0xb9c0ba,0xede6d0);
     b.tri([0,1.13,-4.91],[x,1.,-3.8],[0,1.,-3.8],cream);
     b.rod([x,.997,-3.8],[0,1.121,-4.91],.045,steel,.037,4);
     b.rod([x,.997,-3.8],[x,.997,3.8],.045,steel,.037,4);
     b.rod([0,9.55,0],[side*.96,1.03,.15],.017,steel,.017,3)
   }
   const mesh=b.bake(sailboats[0],mat(U,'OBJECT',true));mesh.userData.noBake=true;
   for(const boat of sailboats.slice(1))boat.add(mesh.clone());
 }
 if(has('cove')){
   const b=new Batch();
   // Fit the crossed shock cord to the tapered bow. Locations are in
   // kayak-local metres, so the rig remains attached as the hull turns.
   const deck=(z,u=0,lift=0)=>{
     const f=(2.55+z)/2.47,r=.03+.35*f;
     return [r*u,.01+.02*f+r*Math.sqrt(1.-u*u)+lift,z]
   };
   for(const side of [-1,1]){
     b.rod(deck(-2.48,side),deck(-.1,side),.012,steel,.018,5);
     b.rod(deck(-2.3,.76*side),deck(-.75,.76*side),.007,0x483a2e,.008,5);
     for(let i=0;i<3;i++){
       const z=-2.07+.269*i;
       const p=deck(z,.63*side);
       capsule(b,p[0],p[1]-.024,p[2],.018,.044,steel,7);
       if(i===2)break;
       const cord=t=>deck(z+.269*t,side*.63*(1-2*t),.007);
       for(let k=0;k<5;k++)b.rod(cord(k/5),cord((k+1)/5),.006,0x303832,.006,5);
     }
   }
   const hatch=(i,r)=>deck(-1.11+.23*r*sin(i*TAU/24),.58*r*cos(i*TAU/24),.018);
   for(let i=0;i<24;i++){
     const p=hatch(i,1),q=hatch(i+1,1);
     b.rod(p,q,.018,0x242c2d,.018,5);
     b.tri(p,q,hatch(i,0),0x414948,0x394345,0x575f59);
     b.quad(p,q,deck(q[2],.6*cos((i+1)*TAU/24),-.047),deck(p[2],.6*cos(i*TAU/24),-.047),steel)
   }
   b.rod(deck(-1.16,0,.029),deck(-1.05,0,.029),.019,steel,.019,6,true);
   for(let k=0;k<14;k++){const a=TAU*k/14;let pt=deck(-1.11+.221*sin(a),.54*cos(a),.037);b.rod(pt,[pt[0],pt[1]+.008,pt[2]],.009,0xb8b6a4,.008,6,true)}
   for(let side of [-1,1])for(let j=0;j<8;j++)b.rod(deck(-2.1+j*.17,.85*side,.012),deck(-1.93+j*.17,.85*side,.012),.009,0xb1552b,.009,5);
   b.rod(deck(-2.47),deck(-2.3),.022,steel,.021,6,true);
   mount(b,moving,true)
 }
 if(has('bay')){
   const b=new Batch(),prop=new Batch();
   for(const side of [-1,1]){
     const x=side*1.17;
     b.rod([x,-1.53,-3.65],[x,-1.27,-4.36],.27,0xcfcfc5,.06,8,true);
     b.rod([x,-1.53,2.44],[x,-1.43,2.99],.26,0xb2b4ae,.061,8,true);
     b.rod([x,-1.51,1.68],[side*.42,-.2,.75],.055,steel);
     b.rod([side*.63,-.42,-.61],[side*4.19,.76,-.27],.048,steel);
     b.rod([side*.63,-.42,-.61],[side*4.19,.76,.54],.038,steel);
     b.box(side*6.18,.787,0,.29,.22,1.71,0xb52b29);
     b.box(side*.84,.165,-1.82,.04,.75,.062,cream);
     b.box(side*.84,.165,-.82,.04,.75,.062,cream);
     b.rod([side*.81,-.264,-2.85],[side*.233,.11,3.08],.066,0xb6402e,.059,5);
     prop.rod([0,.11*side,0],[0,side*1.41,0],.101,steel,.049,5);
     prop.rod([0,1.41*side,0],[0,side*1.57,0],.052,cream,.051,5)
   }
   b.rod([0,0,-3.49],[0,0,-3.96],.614,0xe39e31,.34,12,true);
   b.rod([0,0,-3.94],[0,0,-4.36],.267,steel,.057,10,true);
   mount(b,moving,true);
   const rotor=prop.bake(moving,mat(U,'OBJECT',true));rotor.userData.noBake=true;
   rotor.position.z=-4.057;animations.push(t=>rotor.rotation.z=t*21.)
 }
 if(has('lynn')){
   const span=Math.hypot(...d.points[1].map((n,i)=>n-d.points[0][i]));
   const end=span+Math.hypot(...d.points[2].map((n,i)=>n-d.points[1][i]));
   for(const side of [-1,1]){
     for(const s of [span,end]){
       const [x,y,z]=pos(s,side*.92);
       for(const [h,r] of [[.18,.184],[1.17,.175],[4.28,.167],[4.79,.169]])capsule(solids,x,y+h,z,r,.099,steel,8);
       solids.rod(pos(s,side*.71,4.53),pos(s,side*1.166,4.53),.062,bronze,.062,8,true);
       const anchor=s===span?.42:L-.4;
       const bend=t=>pos(mix(s,anchor,t),side*mix(.87,1.33,t),4.66*(1.-t)+.19*t);
       for(let j=0;j<10;j++)solids.rod(bend(j/10),bend((j+1)/10),.039,steel,.039,5);
       solids.rod(bend(.69),bend(.78),.062,0x7d8481,.062,6,true);
       capsule(solids,...pos(anchor,side*1.33,-.35),.14,.64,steel,8);
     }
     for(let s=span;s<end-.01;s+=1.6){
       const h=1.27+3.4*(2*(s-span)/(end-span)-1)**2;
       const p=(u,k)=>pos(u,side*.77,k);
       // Cast cable clamp and dark shoe at the foot of each hanger.
       const lo=max(span,s-.086),hi=min(end,s+.086);
       const cable=t=>p(t,1.27+3.4*(2*(t-span)/(end-span)-1)**2);
       solids.rod(cable(lo),cable(hi),.078,0x252d2f,.078,6,true);
       solids.rod(p(s,h-.026),p(s,h-.115),.034,0x6f7776,.032,5);
       capsule(solids,...p(s,-.023),.073,.129,steel,6);
       capsule(solids,...p(s,1.01),.052,.096,0x7c796b,6)
     }
   }
 }
 if(has('market')){
   for(let j=0;j<7;j++){
     const z=-206+72*j;
     if(j!==1&&j!==2)hold(141,29.51,z,16.68,1.91,10.89,0x85857b);
     for(const side of [-1,1]){
       const x=141+side*10.66;
       hold(x,33.65,z,.87,1.41,72,0xa7a59a);
       hold(x,34.875,z,.11,.112,72,steel);
       hold(x,30.3,z,.77,.72,72,0x384c4b);
       if(j!==1&&j!==2)solids.rod([141+side*3.97,23,z],[141+side*8.1,30.25,z],1.58,0x797c76,1.81,4);
       for(let k=-5;k<=5;k++)hold(x,34.52,z+k*6.55,.106,.82,.119,steel);
       for(const k of [-1,1]){
         const p=z+k*18.;
         capsule(solids,x,34.1,p,.103,7.6,steel,5);
         solids.rod([x,41.7,p],[x-2.4*side,42.41,p],.095,steel,.082,5);
         hold(x-2.4*side,42.35,p,1.02,.235,.38,0xcbc5af);
         bulb(lit,x-2.4*side,42.21,p,3.65,0xffc77a,.81)
       }
     }
   }
   for(let j=0;j<8;j++){
     const [x,y,z]=pos((j+.5)*L/8,2.16);
     capsule(solids,x,y-.048,z,.174,.097,steel);
     capsule(solids,x,y+.033,z,.084,.236,0x3a4544);
     capsule(solids,x,y+.24,z,.127,.054,0x4e5452)
   }
 }
 if(has('market')){
   // Leave an opening in both the ropes and the light strings for
   // the market entrance. The two end posts follow the boardwalk.
   for(const side of [-1,1]){
     const apron=side>0;
     const stops=apron?[0,1,2,2.18,3.48,4,5,6,7,8]:[0,1,2,3,4,5,6,7,8];
     const lamps=apron?[1,2.18,3.48,5,7]:[0,2,4,6,8];
     const pier=(j,h=0)=>pos(j*(L-.8)/8+.38,side*2.13,h);
     for(const [n,j] of stops.entries()){
       const [x,y,z]=pier(j);
       capsule(logs,x,y-.28,z,.119,1.16,0x78563b);
       capsule(solids,x,y+.81,z,.134,.102,steel);
       const next=stops[n+1],gap=apron&&j===2.18;
       if(next!=null&&!gap){
         const a=u=>pier(mix(j,next,u),.72-.39*min(1,next-j)*sin(PI*u));
         for(let k=0;k<8;k++)solids.rod(a(k/8),a((k+1)/8),.023,0xb89661,.023,4)
       }
       if(!lamps.includes(j))continue;
       capsule(solids,x,y+.83,z,.054,2.38,steel);
       solids.rod([x,y+3.04,z],[x,y+3.24,z],.285,0x285552,.09,12,true);
       capsule(solids,x,y+2.82,z,.108,.23,0xf9d38e);
       bulb(lit,x,y+2.91,z,.92,warm,1.21);
       const end=lamps[lamps.indexOf(j)+1];
       if(end==null||gap)continue;
       const line=u=>pier(mix(j,end,u),3.13-.34*(end-j)*sin(PI*u));
       const steps=2*Math.round(4.5*(end-j));
       for(let i=0;i<steps;i++){
         const a=line(i/steps),b=line((i+1)/steps);
         solids.rod(a,b,.013,steel,.013,3);
         if(i%2===0)continue;
         capsule(solids,a[0],a[1]-.095,a[2],.042,.092,cream,6);
         bulb(lit,a[0],a[1]-.096,a[2],.57,0xffc87d)
       }
     }
   }
   for(const x of [-61,-58,-55])bulb(lit,x,7.67,-29.58,2.45,0xffc174,.78);
   // Restored opposite-bank timber wharf + diagonal pile cross-bracing.
   for(let j=-5;j<=5;j++){
     let x=j*19;
     hold(x,1.56,-157.1,18.98,.42,4.11,0x695346);
     hold(x,1.93,-155.03,18.99,.24,.18,0x8b7254);
     for(let k=-2;k<=2;k++){
       const X=x+3.64*k;
       capsule(logs,X,-.44,-155,.225,2.69,0x765945);
       capsule(solids,X,2.17,-155,.245,.17,steel);
       if(k<2){
         solids.rod([X,.05,-155],[X+3.64,1.38,-155],.065,0x523e31,.065,5);
         solids.rod([X,1.38,-155],[X+3.64,.05,-155],.065,0x523e31,.065,5);
       }
     }
     for(let k=-1;k<=1;k+=2){
       const X=x+k*6.11;
       capsule(solids,X,1.71,-156.13,.09,3.61,steel);
       capsule(solids,X,5.21,-156.13,.25,.64,cream);
       bulb(lit,X,5.49,-156.13,4.3,0xffb96b);
     }
   }
   // Restored 4 market colonnade porch frames + clerestory reflective panes + warm canopy bulbs.
   const mPanes=new Batch();
   for(let j=0;j<4;j++){
     let x=-80+j*22,z=-26.8+j*1.5,hz=-14+j*1.5,hridge=11.35+19*.24;
     for(let k=-2;k<=2;k++)if(j!==1||k!==0)hold(x+k*4.32,7.43,z,.17,7.86,.19,0xe9d8b8);
     hold(x,9.83,z-.12,19.98,.19,1.03,0x4a544c);
     for(const s of [-1,1]){
       const gx=x+s*2.14;
       mPanes.quad([gx,hridge+.04,hz-8.4],[gx,hridge+.04,hz+8.4],[gx,hridge+.84,hz+8.4],[gx,hridge+.84,hz-8.4],0x335568);
     }
     bulb(lit,x,7.6,z-1.2,4.2,0xffc982,.85);
     bulb(lit,x,hridge+.45,hz-9.0,3.2,0xffd088,.55);
   }
   // False Creek. Set the upper floors back from the seawall and
   // keep the glazing in the same daylight and night pass as the halls.
   for(const [j,floors,brick] of [[-4,4,0xb49d82],[-1,3,0x85503d],[0,2,0xd4c3a5],[2,4,0xb36d4d],[5,3,0x727f74]]){
     const x=j*19,z=-160.16-1.48*hash(j,9),tall=3.61;
     const width=17.84,iron=0x364949;
     hold(x,.98,z-10.5,width,2.13,21,0x64645d);
     for(let f=0;f<floors;f++){
       const y=1.87+tall*f,Z=z-.66*f-1.61*Math.max(0,f-1);
       const tint=f===floors-1&&f>1?0x687b79:brick;
       hold(x,y+1.805,Z-8.14,width,tall,16.28,tint);
       hold(x,y+.089,Z-6.128,width+.28,.196,16.2,0xd4c8ae);
       hold(x,y+tall,Z-7.93,width+.34,.22,16.95,0x485851);
       for(let k=-3;k<=3;k++){
         const a=x+2.419*k,b=1.082-(k%3===1?.152:0),lo=y+(f===0?.22:.61),hi=y+3.24;
         mPanes.quad([a-b,lo,Z+.1],[a+b,lo,Z+.1],[a+b,hi,Z+.1],[a-b,hi,Z+.1],shade(0x28434c,.53+.84*hash(f+k,j+21)));
         hold(a,lo+(hi-lo)*.5,Z+.16,.065,hi-lo,.115,iron);
         hold(a,hi-.39,Z+.156,b*2,.079,.1,iron);
         if(k%3===0)hold(a-1.183,y+1.77,Z+.15,.25,3.42,.52,shade(brick,.88));
         if(f>0&&k%3!==1){
           hold(a,y+.589,Z+1.375,2.412,.822,.085,0x667d7d);
           hold(a,y+1.056,Z+1.374,2.44,.088,.19,0xbfc2b7);
           for(const sign of [-1,1])hold(a+1.16*sign,y+.544,Z+1.355,.08,1.06,.1,iron);
           if(hash(j+f,k)>.45){
             hold(a,y+.31,Z+1.087,1.31,.595,.39,0xb59d79);
             hold(a,y+.865,Z+1.087,1.48,.71,.49,0x446134)
           }
         }
       }
     }
     const y=1.87+tall*floors;
     hold(x-2.73,y+.683,z-10.2,5.38,1.37,3.87,0x737370);
     for(let k=-3;k<=3;k++)hold(x-2.73+k*.714,y+.86,z-8.214,.473,.7,.18,0x434d4b);
     for(const k of [-1,1]){
       const a=x+k*4.26,col=j===-1?0x953f31:j===0?0x356461:0xb79a62;
       solids.quad([a-4,4.98,z+.11],[a+4,4.98,z+.11],[a+4,4.56,z+2.41],[a-4,4.56,z+2.41],col);
       hold(a,4.438,z+2.42,8,.253,.075,shade(col,.78));
       for(const s of [-1,1]){
         const X=a+3.76*s;
         solids.rod([X,4.6,z+2.345],[X,5.328,z],.033,iron,.035,4);
         hold(X,3.246,z+1.96,.103,2.594,.103,iron);
         bulb(lit,a+s*2.38,4.393,z+1.91,3.42,0xffdfac,.88)
       }
     }
   }
   // Low tables and fabric parasols sit on the public side of the quay.
   for(const j of [-4,-1,0,2,4])for(const k of [-1,1]){
     const x=j*19+k*3.98,z=-157.238,y=1.775,c=j===-1||j===4?0xad4f35:0xddd0aa;
     capsule(solids,x,y,z,.055,2.963,steel,6);
     capsule(solids,x,y+.724,z,.716,.119,0xb58a5a,9);
     const edge=a=>[x+1.694*cos(a*PI/4),y+2.349,z+1.694*sin(a*PI/4)];
     for(let i=0;i<8;i++)solids.tri([x,y+2.959,z],edge(i),edge(i+1),c,shade(c,.91),shade(c,.82));
     for(const s of [-1,1]){
       hold(x+s*.99,y+.456,z,.479,.076,.452,0x895e40);
       hold(x+s*.99,y+.228,z,.216,.456,.228,0x354642);
       hold(x+s*1.208,y+.622,z,.092,.493,.48,0x634631)
     }
   }
   windows(mPanes,decor);
   const bl=new Batch();
   for(let side of [-1,1]){
     bulb(bl,side*1.18,2.45,.2,.68,side>0?0x66e5a3:0xff6433);
   }
   bulb(bl,0,1.65,0,1.4,0xffd28a,.55);
   lights(bl,moving,.12)
 }
 if(has('cypress')){
   // The backdrop and bridge run in harbourCity. These bulbs belong to the local rail.
   for(let s=0;s<L;s+=6.4){
     const [x,y,z]=pos(s,-1.68,.932);
     capsule(solids,x,y-.057,z,.088,.106,0x5a7068,8);
     capsule(solids,x,y+.044,z,.081,.066,0xd7cdac,8);
     bulb(lit,x,y+.112,z,.49,0xffbd73,.85)
   }
 }
 if(has('light')){
   const x=-3.6,z=.2,y=ground(x,z);
   // Diffuse amber bloom around the Point Atkinson glazing.
   for(let j=0;j<8;j++){
     const a=j*TAU/8;
     bulb(lit,x+1.27*cos(a),y+15.05,z+1.27*sin(a),4.3,0xffac4f,.71)
   }
   bulb(lit,x-1.31,y+15.05,z,6.2,0xffd775,1.32);
   for(const [X,Z,W,D,H] of [[11,-12,9,15,5]]){
     let top=ground(X,Z)+H;
     for(const side of [-1,1]){
       const x=X+side*(W*.5+.115);
       for(let j=-2;j<=2;j++){
         const z=Z+j*D*.18,w=.061*D;
         const a=top-.686*H,b=top-.19*H;
         if(j!==1)cloth.quad([x,a,z-w],[x,a,z+w],[x,b,z+w],[x,b,z-w],0xffbc5e);
         hold(x,top-H*.44,z,.18,.068,2*w,cream);
         hold(x,top-H*.44,z,.18,b-a,.064,cream);
         hold(x,top-H*.705,z,.21,.116,2*w+.16,0x76382d)
       }
       hold(x,top-.13,Z,.165,.15,D+.44,0x913830)
     }
     hold(X+W*.24,top+W*.12,Z+1.72,.58,2.75,.73,0xa7715d);
     hold(X+W*.24,top+W*.12+1.38,Z+1.72,.82,.21,.93,steel)
   }
 }
 if(has('lake')){
   for(const [x,z] of [[-53,-9],[-71,-35],[-47,-31]]){
     const h=ground(x,z)+.17;
     const X=x+1.95,Z=z+1.2;
     const base=ground(X,Z);
     capsule(solids,X,base-.06,Z,.166,h+.124-base,steel,8);
     capsule(solids,X,h+.503,Z,.17,.08,steel,8);
     bulb(lit,X,h+.32,Z,2.25,0xffb242,1.74);
     bulb(lit,x,h+.73,z+1.13,3.9,0xff8523,.54);
     bulb(lit,x+1.82,h+.68,z,2.9,0xff9e3c,1.15);
     bulb(lit,x,h+1.05,z+1.62,4.2,0xffa644,.95);
   }
 }
 lights(lit,decor,has('light')?.15:.018);
 illuminated(cloth);
 return ()=>{}
}
