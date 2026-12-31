// The longer drive uses the same projected coordinate frame as the
// Vancouver skyline. All coordinates below are metres, positive Z south.
// A delta-coded regional grid provides the mountains and low-resolution
// horizon. Only ground near the road is included in the finer tile set.
async function decodeRoadSurvey(){
 const d=roadSurvey,{span,step,unit,stride,nx,nz}=d;
 const [profile,horizon,local]=await Promise.all([d.profile,d.far,d.local].map(unpack));
 const x0=d.west-491400.5,z0=5459560.5-d.north;
 const n=profile.length/3+1,last=n-1,len=last*step;
 const values=new Float64Array(3*n);
 const base=[x0,0,z0];
 for(let k=0;k<3;k++){
   let v=d.start[k];values[k]=v*.01+base[k];
   for(let i=0;i<last;i++){
     v+=profile[i+k*last];values[3*(i+1)+k]=v*.01+base[k]
   }
 }
 function delta(a,width){
   for(let j=0;j<a.length;j+=width)for(let i=j+1;i<j+width;i++)a[i]+=a[i-1];
 }
 const W=nx*span/unit+1,H=nz*span/unit+1,dense=span/stride;
 delta(horizon,W);delta(local,dense);
 const denseBase=new Int32Array(nx*nz).fill(-1);
 for(let j=0;j<d.tiles.length;j++)denseBase[d.tiles[j]]=j*dense*dense;
 function broad(x,z){
   let a=clamp((x-x0)/unit,0,W-1.0001),b=clamp((z-z0)/unit,0,H-1.0001);
   const i=Math.floor(a),j=Math.floor(b),k=j*W+i;
   return .5*mix(mix(horizon[k],horizon[k+1],a-i),mix(horizon[k+W],horizon[k+W+1],a-i),b-j)
 }
 function heightAt(i,j){
   const u=Math.floor(i/dense),v=Math.floor(j/dense);
   const m=denseBase[u+v*nx];
   if(m>=0){
     const y=local[m+i-u*dense+(j-v*dense)*dense];
     if(y!==-16400)return y*.25
   }
   return broad(x0+i*stride,z0+j*stride)
 }
 function baseHeight(x,z){
   const a=(x-x0)/stride,b=(z-z0)/stride,i=Math.floor(a),j=Math.floor(b);
   return mix(mix(heightAt(i,j),heightAt(i+1,j),a-i),mix(heightAt(i,j+1),heightAt(i+1,j+1),a-i),b-j)
 }
 // Interpolate the road tangent separately from the vertex positions.
 // A camera following a bend should not snap at a survey sample.
 const heading=new Float64Array(n),incline=new Float64Array(n);
 for(let j=0;j<n;j++){
   const k=3*max(0,j-1),h=3*min(last,j+1);
   const x=values[h]-values[k],z=values[h+2]-values[k+2];
   heading[j]=atan2(x,-z);incline[j]=atan2(values[h+1]-values[k+1],Math.hypot(x,z))
 }
 function pose(s,side=0,y=0){
   const u=s/step,i=clamp(Math.floor(u),0,last-1),k=i*3,t=u-i;
   const a=bcAngle(heading[i],heading[i+1],clamp(t));
   return [mix(values[k],values[k+3],t)+side*cos(a),mix(values[k+1],values[k+4],t)+y,
     mix(values[k+2],values[k+5],t)+side*sin(a),a,mix(incline[i],incline[i+1],clamp(t))]
 }
 function at(s,side,y){const p=pose(s,side,y);return [p[0],p[1],p[2]]}
 return {pose,at,baseHeight,broad,heightAt,x0,z0,denseBase,stride,unit,span,nx,nz,length:len}
}

function roadGround(S,root,map){
 const {span,nx,nz,x0,z0,denseBase,stride,unit,heightAt,broad}=map;
 const mat=S.keep(new T.ShaderMaterial({uniforms:{...S.U,originXY:uniform(new T.Vector2(x0,z0)),
   dimensions:uniform(new T.Vector2(nx*span,nz*span))},side:T.DoubleSide,
   vertexShader:`varying vec3 point,n;
   void main(){
     point=position;n=normal;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:GLSL+`
   varying vec3 point,n;uniform vec2 originXY,dimensions;
   uniform sampler2D chart;
   void main(){
     vec3 w=point;
     float dist=distance(cameraPosition,w);
     if(w.y<-.086||dist>25680.)discard;
     vec2 uv=(w.xz-originXY)/dimensions;
     vec3 photo=texture2D(chart,vec2(uv.x,1.-uv.y)).rgb;
     vec3 normal=normalize(n+vec3(.00001));
     if(normal.y<0.)normal=-normal;
     float slope=1.-normal.y;
     vec2 q=w.xz+vec2(.37,.51)*w.y;
     float rough=fnoise(q*.027),band=fnoise(q*.195);
     float detail=1.-smoothstep(32.,317.,dist);
     vec3 deep=vec3(.028,.113,.086),bracken=vec3(.318,.379,.146);
     vec3 grass=mix(deep,bracken,rough*.54+band*.37);
     float granule=N(q*27.91);
     grass*=.732+.289*N(q*2.8)+.186*granule;
     vec2 stoneUV=vec2(.719*w.x+.624*w.z,w.y-.19*w.x+.23*w.z);
     float joint=abs(fract(stoneUV.y*.267+.046*fnoise(stoneUV*.69))-.5);
     vec3 faces=mix(vec3(.142,.154,.146),vec3(.601,.527,.449),fnoise(stoneUV*.389));
     faces*=.73+.31*fnoise(stoneUV*2.32)+.23*granule;
     faces*=.66+.34*smoothstep(.006,.042,joint);
     float rock=smoothstep(.102,.421,slope+band*.117);
     vec3 under=mix(grass,faces,rock);
     vec3 distant=pow(max(photo,vec3(.012)),vec3(1.17))*1.48;
     float sun=max(0.,dot(normal,normalize(vec3(-.76,.611,-.374))));
     float tree=smoothstep(.026,.082,photo.g-photo.r+.017);
     vec3 ridge=mix(distant,mix(deep,bracken,.15+.34*rough),tree*.51);
     ridge=mix(ridge,faces,.538*rock);
     ridge*=.81+.39*rough;
     vec3 soil=mix(ridge,under,.871*detail);
     float snow=smoothstep(1493.,1847.,w.y+ice*592.+rough*294.-478.*slope-162.*normal.z);
     soil=mix(soil,vec3(.832,.901,.958)*(.832+.364*rough),snow*.934);
     soil*=.598+.678*sun;
     vec3 col=grade(soil,dist*.411,w.y);
     vec3 fog=mix(mix(vec3(.633,.771,.862),vec3(.972,.692,.53),lightMix),vec3(.038,.079,.137),night);
     col=mix(col,fog,(1.-exp(-dist*.000078))*.779);
     gl_FragColor=vec4(col,1.);
   }`}));
 // 6 x 6 tile blocks keep the number of horizon draw calls small. The
 // fine corridor tiles replace, rather than cover, the matching triangles.
 function patch(cx,cz,sx,sz,cell,coarse=false){
   const x=x0+cx*span,z=z0+cz*span;
   const w=sx*span/cell+1,h=sz*span/cell+1,faces=[];
   const q=new Float32Array(3*(w*h+(coarse?0:2*w+2*h)));
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const m=j*w+i,u=cx*span+i*cell,v=cz*span+j*cell;
     const y=coarse?broad(x+i*cell,z+j*cell):heightAt(u/stride,v/stride);
     q[3*m]=x+i*cell;q[3*m+1]=y;q[3*m+2]=z+j*cell;
     if(!i||!j)continue;
     if(coarse&&denseBase[Math.floor((v-1)/span)*nx+Math.floor((u-1)/span)]>=0)continue;
     if(max(y,q[3*(m-w)+1],q[3*(m-1)+1],q[3*(m-w-1)+1])<-.4)continue;
     faces.push(m-w-1,m-1,m,m-w-1,m,m-w)
   }
   if(!coarse){
     // Short vertical skirts under tile boundaries cover transitions from
     // the 8 m cut to the lower-resolution 32 m shoulder in distant tiles.
     let j=w*h;
     function seam(k,d,l){
       for(let i=0;i<l;i++,j++,k+=d){
         q[j*3]=q[k*3];q[j*3+1]=q[k*3+1]-39;q[j*3+2]=q[k*3+2];
         if(i)faces.push(k-d,k,j,k-d,j,j-1)
       }
     }
     seam(0,1,w);seam(w*(h-1),1,w);seam(0,w,h);seam(w-1,w,h)
   }
   if(!faces.length)return null;
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(q,3));
   geo.setIndex(faces);geo.computeVertexNormals();geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,mat);root.add(mesh);return mesh
 }
 const detail=new Map(),remote=new Map(),cover=new Map();
 function discard(m){if(m){root.remove(m);m.geometry.dispose()}}
 // The road can be driven continuously, or a rest stop can be selected
 // 70 km away. Reclaim geometry behind the player in both cases.
 let lx=Infinity,lz=Infinity;
 return (x,z)=>{
   if((lx-x)**2+(lz-z)**2<96**2)return;
   lx=x;lz=z;
   const u=(x-x0)/span,v=(z-z0)/span;
   for(const key of roadSurvey.tiles){
     const i=key%nx,j=Math.floor(key/nx);
     const d=(i+.5-u)**2+(j+.5-v)**2;
     if(d<5.14){
       if(!detail.has(key))detail.set(key,patch(i,j,1,1,stride));
     }else if(d>6.52&&detail.has(key)){
       discard(detail.get(key));detail.delete(key)
     }
     const medium=!detail.has(key)&&d<32*32;
     if(medium&&!remote.has(key))remote.set(key,patch(i,j,1,1,stride*4));
     if(remote.has(key)){
       if(d>35*35){discard(remote.get(key));remote.delete(key)}
       else if(remote.get(key))remote.get(key).visible=medium
     }
   }
   for(let j=0;j<nz;j+=6)for(let i=0;i<nx;i+=6){
     const d=(i+3-u)**2+(j+3-v)**2,key=j*nx+i;
     if(d<38*38&&!cover.has(key))cover.set(key,patch(i,j,min(6,nx-i),min(6,nz-j),unit,true));
     if(cover.has(key)&&d>41*41){discard(cover.get(key));cover.delete(key)}
   }
 }
}


// Unlike a walking trail, a 121 km course can't be covered by a fixed
// shadow texture. Project the nearest static sectors into a sliding window.
// Reuse both targets. The first stores opaque geometry, the second adds
// cutout foliage in sunlight, with the same UV mapping used on the trees.
function roadLight(S,blocks,bridge){
 const {U,gl}=S,res=S.compact?1024:1792,width=232;
 const target=()=>{
   const depthTexture=new T.DepthTexture(res,res,T.UnsignedIntType);
   return new T.WebGLRenderTarget(res,res,{depthTexture,format:T.RedFormat,generateMipmaps:false})
 };
 const depth=target(),contact=target();
 const proj=new T.OrthographicCamera(-width/2,width/2,width/2,-width/2,.1,300.1);
 proj.up.set(0,0,-1);
 const leaves=new T.Scene(),opaque=new T.Scene(),tilt=uniform(new T.Vector2());
 const uniforms={tilt,originY:uniform(0)};
 function shader(foliage){
   return S.keep(new T.ShaderMaterial({
     uniforms:{...uniforms,needles:uniform(null),crowns:uniform(null)},colorWrite:false,side:T.DoubleSide,
     vertexShader:`uniform vec2 tilt;uniform float originY;
     varying vec2 t;varying float type;
     void main(){
       vec3 p=position;p.xz-=(p.y-originY)*tilt;
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);t=uv;type=normal.z;
     }`,
     fragmentShader:foliage?`uniform sampler2D needles,crowns;
     varying vec2 t;varying float type;
     void main(){
       float k=floor(type+.5);
       float mask=k<0.?texture2D(needles,vec2(.25*(-k-1.),.25)+.003+t*.244).a:
        texture2D(crowns,vec2(mod(k,3.),floor(k/3.))/3.+.003+t*.327).a;
       if(mask<.36)discard;gl_FragColor=vec4(1.);
     }`:`void main(){gl_FragColor=vec4(1.);}`
   }))
 }
 const mat=shader(false),alpha=shader(true);
 let initial=null,lx=Infinity,lz=Infinity;
 S.release.push(()=>{depth.dispose();contact.dispose()});
 function restore(){
   if(!initial)return;
   U.siteDirect.value=initial.direct;U.siteContact.value=initial.contact;
   U.siteMid.value.copy(initial.c);U.siteSize.value.copy(initial.d);
   initial=null;lx=Infinity
 }
 function refresh(x,h,z,s){
   if((x-lx)**2+(z-lz)**2<61**2)return;
   lx=x;lz=z;
   initial??={direct:U.siteDirect.value,contact:U.siteContact.value,c:U.siteMid.value.clone(),d:U.siteSize.value.clone()};
   U.siteMid.value.set(x,h,z);U.siteSize.value.set(width,width);
   proj.position.set(x,h+150.1,z);proj.lookAt(x,h,z);proj.updateMatrixWorld();
   uniforms.originY.value=h;
   const include=m=>{
     if(!m.isMesh||!m.geometry?.attributes.tint)return;
     const leafy=m.material===S.canopyMaterial;
     const q=new T.Mesh(m.geometry,leafy?alpha:mat);
     q.frustumCulled=false;(leafy?leaves:opaque).add(q)
   };
   for(const [i,b] of blocks)if(abs(s-roadSpan*(i+.5))<roadSpan*.5+202)b.traverse(include);
   if(s>3700&&s<5780)bridge.traverse(include);
   if(S.canopyMaterial){
     alpha.uniforms.needles.value=S.canopyMaterial.uniforms.needles.value;
     alpha.uniforms.crowns.value=S.canopyMaterial.uniforms.crowns.value
   }
   const last=gl.getRenderTarget(),auto=gl.autoClear;
   try{
     gl.autoClear=false;tilt.value.copy(U.siteBeam.value);
     gl.setRenderTarget(depth);gl.clear();gl.render(opaque,proj);gl.render(leaves,proj);
     tilt.value.set(0,0);
     gl.setRenderTarget(contact);gl.clear();gl.render(opaque,proj);
     U.siteDirect.value=depth.depthTexture;
     U.siteContact.value=contact.depthTexture
   }finally{
     gl.setRenderTarget(last);gl.autoClear=auto;
     opaque.clear();leaves.clear()
   }
 }
 return {restore,refresh}
}
