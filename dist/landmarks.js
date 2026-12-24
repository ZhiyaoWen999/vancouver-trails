// Site-specific architectural details. Metric positions refer to the local
// illustrative models in visit.js, not to a measured building inventory.
function siteDetails({d,decor,U,ground,roadDistance,pos,width,waterY,L,has,one,forest,glacier,town,alpine,solids,logs,animations,moving,beacon,hold,capsule,towers=[],lodges=[],sailboats=[]}){
 const steel=0x303d44, bronze=0x746146, cream=0xede1bd, warm=0xffbe65;
 const lit=new Batch(), glass=new Batch(), cloth=new Batch();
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
 function mount(b,parent){
   const m=b.bake(parent,mat(U,'OBJECT',true));m.userData.noBake=true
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
   for(const {x,z,h,b,scale,y0,color} of towers){
     const variant=hash(x,z),top=y0+h,dx=b*.5+.16*scale,dz=b*.4+.16*scale;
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
      glass+=vec3(.096,.14,.17)*smoothstep(-.12,.3,normalize(wp-cameraPosition).y);
      vec3 concrete=mix(hue,vec3(.88,.86,.8),.41)*(.84+.16*border);
      vec3 col=mix(hue*.87,mix(concrete,glass,pane.x*pane.y),lod);
      col=grade(col,distanceToEye,wp.y);
      vec3 lamp=mix(vec3(1.,.7,.39),vec3(.82,.95,1.),smoothstep(.89,.97,room));
      float lit=smoothstep(.66,.81,room)*(.45+.34*row);
      col+=lamp*max(night,.25*lightMix)*mix(.044,lit*pane.x*pane.y,lod)*exp(-.0018*haze*distanceToEye);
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
   b.rod(deck(-2.47),deck(-2.3),.022,steel,.021,6,true);
   mount(b,moving)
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
   mount(b,moving);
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
     hold(141,29.51,z,16.68,1.91,10.89,0x85857b);
     for(const side of [-1,1]){
       const x=141+side*10.66;
       hold(x,33.65,z,.87,1.41,72,0xa7a59a);
       hold(x,34.875,z,.11,.112,72,steel);
       hold(x,30.3,z,.77,.72,72,0x384c4b);
       solids.rod([141+side*3.97,23,z],[141+side*8.1,30.25,z],1.58,0x797c76,1.81,4);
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
 if(has('grouse')){
   // Sheave banks and triangular braces fitted to the existing support
   // arms. Keep the nominal cable path and cabin travel unchanged.
   for(const t of [0,.62,1]){
     const x=-19-108*t,h=1106-60*t+5*sin(PI*t)-2*sin(PI*t*2),z=5+109*t;
     for(const side of [-1,1]){
       solids.rod([x+side*.5,h-3.5,z],[x+side*2.54,h-.14,z],.118,steel,.118,6);
       for(const k of [-1,1]){
         const mid=x+side*.87-k*.44;
         solids.rod([mid-.14,h-.23-k*.16,z+k*.44],[mid+.14,h-.23-k*.16,z+k*.44],.271,0x545d5a,.271,10,true)
       }
     }
   }
 }
 if(has('cypress')){
   for(let s=10;s<L;s+=22){
     const [x,y,z]=pos(s,-1.05);
     capsule(solids,x,y-.033,z,.225,.109,steel,10);
     for(const h of [.145,.89,1.195])capsule(solids,x,y+h,z,.124,.062,0x838784,10);
     for(const side of [-1,1]){
       const pt=(k,r)=>[x+side*.121,y+1.275-.22*k+r,z+k];
       solids.rod(pt(-.086,0),pt(.101,0),.026,steel,.026,6);
       solids.rod(pt(-.086,0),pt(-.086,.093),.019,steel,.019,6);
       solids.rod(pt(.101,0),pt(.101,.093),.019,steel,.019,6);
     }
     solids.rod([x,y+1.29,z+.279],[x,y+1.278,z+.328],.177,steel,.177,12,true);
     solids.rod([x,y+1.276,z+.326],[x,y+1.271,z+.347],.137,0x273b43,.133,12,true)
   }
 }
 if(has('light')){
   const x=-3.6,z=.2,y=ground(x,z);
   for(const [h,r,r2,col] of [[-.17,3.54,3.41,0x706960],[.34,3.42,3.12,0xc3b8a7],[12.12,2.345,2.83,0xd7cfc0]]){
     solids.rod([x,y+h,z],[x,y+h+.56,z],r,col,r2,10,true);
   }
   // Recesses, sills and lintels register with the existing slit windows
   // on the west face of the tapered lantern tower.
   for(const h of [3.6,7.5,10.2]){
     const X=x-2.85+(h-4)*.069-.164;
     for(const side of [-1,1]){
       hold(X,y+h,z+side*.428,.24,1.39,.091,0xd0caba);
       hold(X,y+h+side*.729,z,.46,.127,1.068,0x908779)
     }
     hold(X,y+h,z,.107,1.38,.048,cream);
     hold(X,y+h,z,.107,.048,.81,cream)
   }
   for(let j=0;j<16;j++){
     const a=TAU*j/16;
     solids.rod([x+2.24*cos(a),y+12.03,z+2.24*sin(a)],[x+3.061*cos(a),y+12.79,z+3.061*sin(a)],.087,steel,.105,5);
     solids.rod([x+2.485*cos(a),y+15.83,z+2.485*sin(a)],[x+.163*cos(a),y+17.618,z+.163*sin(a)],.033,0x6d2e27,.026,5)
   }
   ring(solids,x,y+15.82,z,2.48,.074,0x682922,16)
 }
 if(has('grouse')){
   const b=new Batch(),e=new Batch(),slate=0x253c49,ivory=0xd8d5bd;
   b.box(0,-5.42,0,3.35,.16,4.65,0x313b39);
   for(const [y,h,c] of [[-5.21,.088,steel],[-4.76,.085,ivory],[-4.53,.1,steel],[-2.54,.11,steel],[-2.11,.066,0xb83128]])b.box(0,y,0,3.67,h,4.95,c);
   b.box(0,-2.04,0,2.17,.18,2.78,0x853126);
   for(let j=-3;j<=3;j++)b.box(0,-1.929,j*.29,1.77,.062,.11,0x5c6361);
   for(const side of [-1,1]){
     const x=side*1.766;
     for(const z of [-2.31,-1.68,0,1.68,2.31]){
       b.box(x,-3.5,z,.049,2.02,.091,steel);
       b.box(x*1.02,-3.5,z,.026,2.02,.041,ivory);
     }
     for(const mid of [-1.993,-1.245,-.42,.42,1.245,1.993]){
       const w=abs(mid)>1.7?.507:.759;
       glass.quad([x,-4.44,mid-w*.5],[x,-4.44,mid+w*.5],[x,-2.58,mid+w*.5],[x,-2.58,mid-w*.5],slate);
     }
     b.box(x,-3.01,0,.08,.045,4.68,0x738587);
     for(const z of [-.84,.84]){
       b.box(x,-3.51,z,.074,2.03,.073,steel);
       b.box(x,-4.91,z,.084,.68,.025,0x7c2827)
     }
     b.box(x,-4.87,0,.099,.038,.4,ivory);
     b.box(x,-4.91,0,.09,.58,.024,steel);
     const z=side*2.368;
     for(const i of [-1,1]){
       const c=i*.84;
       glass.quad([c-.772,-4.44,z],[c+.772,-4.44,z],[c+.772,-2.58,z],[c-.772,-2.58,z],slate);
       b.box(i*1.69,-3.53,z,.08,1.97,.1,steel);
       b.box(i*1.39,-4.99,z*1.029,.23,.1,.055,cream);
       bulb(e,i*1.39,-4.99,z*1.044,.64,side===1?0xfe9e53:0xffeed4)
     }
     b.box(0,-3.53,z,.093,1.97,.09,steel);
     b.rod([0,-1.47,0],[side*1.22,-.24,0],.079,steel,.072,6);
     b.box(side*1.22,-.21,0,.23,.19,1.01,0x455257);
     for(let k of [-.32,.32])b.rod([side*1.04,.12-k*.31,k],[side*1.4,.12-k*.31,k],.19,steel,.19,12,true)
   }
   b.box(0,-.2,0,2.72,.17,.22,steel);
   mount(b,moving);windows(glass,moving);lights(e,moving,.09)
 }
 if(has('market')){
   // Market pier: bell shades, festoon bulbs, mooring line and caps.
   for(let j=0;j<=8;j++){
     const s=j*(L-.8)/8+.38;
     for(const side of [-1,1]){
       const [x,y,z]=pos(s,side*2.13);
       capsule(logs,x,y-.28,z,.119,1.16,0x78563b);
       capsule(solids,x,y+.81,z,.134,.102,steel);
       if(j<8){
         const next=(j+1)*(L-.8)/8+.38;
         const a=u=>pos(mix(s,next,u),side*2.13,.72-.39*sin(PI*u));
         for(let k=0;k<8;k++)solids.rod(a(k/8),a((k+1)/8),.023,0xb89661,.023,4)
       }
       if(j%2&&side<0||j%2===0&&side>0)continue;
       capsule(solids,x,y+.83,z,.054,2.38,steel);
       solids.rod([x,y+3.04,z],[x,y+3.24,z],.285,0x285552,.09,12,true);
       capsule(solids,x,y+2.82,z,.108,.23,0xf9d38e);
       bulb(lit,x,y+2.91,z,.92,warm,1.21);
       if(j<7){
         const stop=s+2*(L-.8)/8;
         const line=u=>pos(mix(s,stop,u),side*2.13,3.13-.68*sin(PI*u));
         for(let i=0;i<18;i++){
           const a=line(i/18),b=line((i+1)/18);
           solids.rod(a,b,.013,steel,.013,3);
           if(i%2===0)continue;
           capsule(solids,a[0],a[1]-.095,a[2],.042,.092,cream,6);
           bulb(lit,a[0],a[1]-.096,a[2],.57,0xffc87d)
         }
       }
     }
   }
   // A timber wharf and workshop landings on the opposite bank.
   for(let j=-5;j<=5;j++){
     let x=j*19;
     hold(x,1.56,-157.1,18.98,.42,4.11,0x695346);
     hold(x,1.93,-155.03,18.99,.24,.18,0x8b7254);
     for(let k=-2;k<=2;k++){
       const X=x+3.64*k;
       capsule(logs,X,-.44,-155,.225,2.69,0x765945);
       capsule(solids,X,2.17,-155,.245,.17,steel)
     }
     for(let k=-1;k<=1;k+=2){
       const X=x+k*6.11;
       capsule(solids,X,1.71,-156.13,.09,3.61,steel);
       capsule(solids,X,5.21,-156.13,.25,.64,cream);
       bulb(lit,X,5.49,-156.13,4.3,0xffb96b);
     }
   }
   for(let j=0;j<4;j++){
     let x=-80+j*22,z=-26.8+j*1.5;
     for(let k=-2;k<=2;k++)hold(x+k*4.32,7.43,z,.17,7.86,.19,0xe9d8b8);
     hold(x,9.83,z-.12,19.98,.19,1.03,0x4a544c);
   }
   const boat=new Batch(),bl=new Batch();
   for(let side of [-1,1]){
     const x=side*1.286;
     for(let i=-3;i<3;i++){
       glass.quad([x,1.18,i+.083],[x,1.18,i+.917],[x,2.55,i+.917],[x,2.55,i+.083],0x184354);
     }
     boat.box(x,.973,0,.143,.088,6.67,cream);
     for(let j of [-2.7,-1.45,1.5,2.72]){
       boat.rod([x*1.115,.18,j],[x*1.115,.9,j],.097,steel,.097,6,true)
     }
     const z=3.35*side;
     boat.box(0,1.19,z,2.26,.12,.15,steel);
     boat.box(0,1.94,z,.091,1.58,.11,cream);
     for(const X of [-.57,.57])glass.quad([X-.48,1.31,z],[X+.48,1.31,z],[X+.48,2.54,z],[X-.48,2.54,z],0x284852);
     boat.box(x,2.89,0,.19,.16,.28,side>0?0x34855e:0xce4e34);
     bulb(bl,x,3.04,0,.75,side>0?0x66e5a3:0xff6433)
   }
   boat.rod([0,2.75,1.08],[0,3.95,1.08],.044,steel,.024,6);
   boat.box(0,3.83,1.08,.36,.102,.139,cream);
   boat.box(0,2.91,-1.3,1.26,.18,1.88,0x507172);
   mount(boat,moving);windows(glass,moving);lights(bl,moving,.1)
 }
 if(has('cypress')){
   const landforms=new Batch();
   // Extend the hand-modelled foreshore beyond the local survey extent.
   // Coastline points use the existing causeway coordinates.
   for(const [j,z] of [[0,1410],[1,2080]]){
     const baseZ=z-170;
     const outer=(x,k)=>{
       const sway=(noise(x*.002,17*j)-.5)*167+36*sin(x*.007+j*10)+13*cos(.014*x);
       const east=max(0,x-(j?1320:721)),bend=east*(j?.34:.407);
       const zz=baseZ+bend+sway*.55;
       const fall=1.-ease(2380,2880,abs(x));
       return [x,[-2,6,14+noise(x*.0025,z)*24,8,-3][k]-46*(1-fall),zz+[-98,-54,16,282,401][k]]
     };
     for(let x=-3000;x<2890;x+=35){
       for(let k=0;k<4;k++){
         const A=outer(x,k),B=outer(x+35,k),C=outer(x+35,k+1),D=outer(x,k+1);
         const c=blend(0x243e37,0x637052,.11+.73*noise(x*.006,z+k));
         landforms.quad(A,B,C,D,shade(c,k==0?.67:.99),shade(c,1.14))
       }
       const [X,Y,Z]=outer(x,2);
       for(let i=0;i<8;i++){
          let u=X+i*4.9,w=5+hash(x,i)*6,h=10+hash(i,x)*21,c=blend(0x153934,0x4b6747,hash(i,27+x));
          landforms.tri([u-w,Y-14,Z],[u+w,Y-14,Z],[u,Y+h,Z],shade(c,.6),shade(c,.7),c);
       }
       if(abs(x)<2060&&(x<700||j)){
         let H=Y-2;
         for(let i=0;i<3;i++){
           let u=X+i*11.63,y=H+hash(x,i)*4+5;
           bulb(lit,u,y,Z-1.2,7+9*hash(i,13+x),hash(i,X)<.74?0xffbb68:0xfff7d5,.77)
         }
       }
     }
   }
   // Far coastal ridges seen beyond the city. Keep the forms broad at this range.
   for(let j=0;j<2;j++){
     const peak=x=>{
       const a=x/3500,r=3380+j*660+86*cos(a*13.8);
       return [r*sin(a),76+j*174+109*noise(x*.002,j*29)+182*noise(x*.00032,j*12)+25*sin(.012*x)+9*cos(.035*x),r*cos(a)]
     };
     for(let x=-11000;x<11000;x+=44){
       let a=peak(x),b=peak(x+44);
       const col=j?0x526b85:0x354f5c;
       landforms.quad([a[0],-50,a[2]],[b[0],-50,b[2]],b,a,shade(col,.69),shade(col,.97+.09*noise(x*.01,j)))
     }
   }
   // Keep the unbuilt hills out of the city-window rendering path.
   mount(landforms,decor);
   // Deck lighting follows the same curved span as the lookout model.
   const track=u=>[u*1940-870,112-76*sin(u*PI),1740+240*u];
   for(let i=0;i<4;i++){
     const line=k=>{
       let P=track((i+k)/4);P[1]+=71-66*4*k*(1-k);return P
     };
     for(let j=0;j<16;j++){
       const a=line(j/16),b=line((j+1)/16),base=track((i+j/16)/4);
       solids.rod(a,b,1.74,0x4e766b,1.74,4);
       if(j%2===0)solids.rod(a,base,.97,0x516958,.97,4);
       bulb(lit,base[0],base[1]+8,base[2]-5.5,12.3,0xffc47a,1.02);
       if(j===0)bulb(lit,a[0],a[1]+6,a[2],18,0xf3452a,.84)
     }
   }
   const [x,y,z]=track(1);solids.rod([x,0,z],[x,y+74,z],8,0x55786e,8,6);
   for(let i=0;i<125;i++){
     let x=-1270+i*20,z=1208+16*sin(.007*x);
     if(x>780)continue;
     bulb(lit,x,15+6*hash(i,37),z,9.1,hash(92,i)>.25?0xffaf58:0xb7e3fe,.85);
   }
   for(let s=0;s<L;s+=6.4){
     const [x,y,z]=pos(s,-1.68,.932);
     capsule(solids,x,y-.057,z,.088,.106,0x5a7068,8);
     capsule(solids,x,y+.044,z,.081,.066,0xd7cdac,8);
     bulb(lit,x,y+.112,z,.49,0xffbd73,.85)
   }
 }
 if(has('light')){
   const x=-3.6,z=.2,y=ground(x,z);
   for(let h of [13.45,14.17])ring(solids,x,y+h,z,2.971,.036,steel);
   for(let j=0;j<14;j++){
     const a=j*TAU/14;
     capsule(solids,x+2.034*cos(a),y+13.86,z+2.034*sin(a),.053,1.82,0x472e26,5)
   }
   for(let h of [13.91,15.48])ring(solids,x,y+h,z,2.052,.07,0x6c2924,14);
   capsule(solids,x,y+17.42,z,.096,1.13,steel,6);
   solids.box(x,y+18.4,z,.59,.09,.083,bronze);
   // Diffuse amber bloom just outside the balcony.
   for(let j=0;j<8;j++){
     const a=j*TAU/8;
     bulb(lit,x+2.1*cos(a),y+14.68,z+2.1*sin(a),4.3,0xffac4f,.71)
   }
   bulb(lit,x-2.76,y+14.69,z,6.2,0xffd775,1.32);
   for(const [X,Z,W,D,H] of [[11,-12,9,15,5],[-13,-11,6,9,4]]){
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
     const a=[x-1.72,h+1.884,z],b=[x+1.72,h+1.884,z];
     solids.rod(a,b,.024,steel,.024,4);
     for(let k of [-1,1]){
       let p=[x-1.712,h,z+1.53*k],q=[x+1.712,h,z+1.53*k];
       cloth.quad(p,q,b,a,0xff912b,0xf5a940);
       solids.rod(p,a,.034,0x4e443c,.034,6);solids.rod(q,b,.034,0x4e443c,.034,6);
       solids.rod(p,q,.029,steel,.029,6);
       for(let j of [-1,1]){
          const X=x+2.38*j,Z=z+1.77*k;
          if(roadDistance(X,Z)<1.11)continue;
          solids.rod([x+1.65*j,h+1.36,z+.4*k],[X,ground(X,Z)+.04,Z],.012,0x947d60,.012,4)
       }
     }
     const X=x+1.95,Z=z+1.2;
     const base=ground(X,Z);
     capsule(solids,X,base-.06,Z,.166,h+.124-base,steel,8);
     capsule(solids,X,h+.503,Z,.17,.08,steel,8);
     bulb(lit,X,h+.32,Z,2.25,0xffb242,1.74);
     bulb(lit,x,h+.73,z+1.13,3.9,0xff8523,.54);
   }
 }
 lights(lit,decor,has('light')?.15:.018);
 illuminated(cloth);
 return ()=>{}
}
