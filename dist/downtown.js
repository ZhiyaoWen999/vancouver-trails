// The street scene is in an orthonormal frame aligned to Granville Street.
// Orthophoto north and all survey lookups stay on the original UTM grid.
function downtownLayout(d,at){
 const c=cos(.782),s=sin(.782),world=(x,z)=>[c*x-s*z,s*x+c*z];
 const dem=(x,z)=>at(...world(x,z));
 const local=([e,n])=>[c*e-s*n,-s*e-c*n];
 const start=local(d.points[0]),end=local(d.points.at(-1));
 const along=(m,side=0)=>[mix(start[0],end[0],m/d.len)-side,mix(start[1],end[1],m/d.len)];
 const axes=[[-303,8.4],[-202,6.2],[-101.6,7.4],[0,4.36],[102.3,7.3],[198.5,6.2]];
 const cross=[[-352,7.2],[-176.8,10.05],[0,5.6],[165.3,6.5],[329.8,6.5]];
 // A low-pass on road centreline returns removes car-sized bumps and short
 // gaps. This is only the grade of the model. The map uses unmodified returns.
 function profile(a,b,fn){
   const tape=[];
   for(let i=a;i<=b;i+=4){
    let total=0,w=0;
    for(let j=-3;j<=3;j+=1.5)for(let k=-3;k<=3;k+=1.5){
      const q=fn(i+j,k);
      if(Number.isFinite(q)){total+=q;w++}
    }
    tape.push(w>0?total/w:NaN)
   }
   for(let i=0;i<tape.length;i++)if(!Number.isFinite(tape[i])){
     let k=i;while(k<tape.length&&!Number.isFinite(tape[k]))k++;
     if(i===0)tape[i]=tape[k]??30;
     else tape[i]=k<tape.length?mix(tape[i-1],tape[k],1/(k-i+1)):tape[i-1]
   }
   const smooth=tape.map((h,j)=>.5*h+.25*(tape[j-1]??h)+.25*(tape[j+1]??h));
   return x=>lerpAt(smooth,(x-a)/4)
 }
 const main=profile(-460,480,(z,x)=>dem(x,z));
 const roads=cross.map(([z])=>profile(-316,220,(x,o)=>dem(x,z+o)));
 const west=profile(-320,300,(z,x)=>dem(x-101.6,z));
 const section=(x,z)=>{
    let i=0;while(i+1<cross.length&&z>(cross[i][0]+cross[i+1][0])*.5)i++;
    let j=0;while(j+1<axes.length&&x>(axes[j][0]+axes[j+1][0])*.5)j++;
    const [a,b]=axes[j],[e,f]=cross[i];
    const dx=abs(x-a)-b,dz=e===0&&x< -111&&x> -194?6:abs(z-e)-f;
    return {a,b,e,f,dx,dz,i,j}
 };
 const street=(x,z)=>{
    const h=main(z);
    if(abs(x)<7)return h;
    let k=0;while(k<roads.length-2&&z>cross[k+1][0])k++;
    const rz=i=>roads[i](x)-roads[i](0);
    const t=ease(cross[k][0]+12,cross[k+1][0]-12,z);
    const base=h+mix(rz(k),rz(k+1),t)*ease(7,22,abs(x));
    const w=ease(35,3,abs(x+101.6))*ease(14,62,min(abs(z-cross[k][0]),abs(z-cross[k+1][0])));
    return mix(base,west(z),w)
 };
 const ground=(x,z)=>{
    const {dx,dz}=section(x,z);
    return street(x,z)+.142*ease(0,.19,min(dx,dz))*mix(.15,1,ease(.6,3.6,max(dx,dz)))
 };
 const obstacles=[];
 const block=(x,z,w,b)=>obstacles.push([x,z,w*.5+.23,b*.5+.23]);
 function allows(x,z){
    if(!(x>=-11.51&&x<=10.15&&z>=-278&&z<=281||
         x>=-203&&x<=87&&abs(z)<8.01||
         x>=-226&&x<=89&&abs(z+176.8)<12.78||
         x>=-42&&x<=0&&z>=-166&&z<=-123||
         x>=-91&&x<=89&&abs(z-165.3)<9.45||
         abs(x+101.6)<9&&z>=-177&&z<=0||
         x>=-200&&x<=-108&&z>=-166&&z<8&&
          !(x>-185&&x<-118&&z<-20&&z>-118)))return false;
    for(const [a,b,w,h] of obstacles)if(abs(x-a)<w&&abs(z-b)<h)return false;
    return true
 }
 return {ground,street,axes,cross,section,world,dem,local,along,block,allows}
}

async function visitDowntown({d,gl,U,at,bare,top,scene,decor,animations}){
 const layout=downtownLayout(d,at),{ground,street,along,allows}=layout;
 const disposables=new Set(),keep=o=>{disposables.add(o);return o};
 const compact=navigator.deviceMemory<=4||matchMedia('(pointer: coarse) and (max-width: 1024px)').matches;
 const spec={...layout,d,gl,U,scene,decor,animations,keep,compact};
 // Start static reflections from the same daylight, even after a rainy visit.
 for(const key of ['haze','night','rain','lightMix','phase'])U[key].value=0;
 U.siteId=uniform(d.id);U.sunAlt=uniform(.85);
 scene.add(sky(U,false));
 const saved=seed;seed=309208;
 try{
   await downtownModel(spec);
 }finally{seed=saved}
 const pos=(m,side=0,lift=0)=>{
   const [x,z]=along(m,side);
   return [x,ground(x,z)+lift,z]
 };
 const height=m=>pos(m)[1];
 const gaze=m=>PI-.24-.23*(1-ease(26,85,m))-.33*ease(222,301,m)*(1-ease(301,327,m));
 const lookUp=m=>d.pitch+.232*(1-ease(9,42,m));
 function camera(st,aspect=1){
   if(st.special&&spec.trolley)return spec.trolley(st,1-ease(.42,.88,aspect));
   const base=st.free||pos(st.s,st.side);
   const eye=v(...base);eye.y+=1.67+st.pace;
   const a=(st.free?st.face:gaze(st.s))+st.yaw;
   // Allow room for the tower and the trolley under the portrait HUD.
   const portrait=1-ease(.464,.801,aspect);
   const tilt=(st.free?.04:lookUp(st.s))+st.pitch-.041;
   return [eye,a,clamp(tilt-(st.free?.052:.016)*portrait,-1.39,1.43),1-.223*portrait]
 }
 function move(st,f,r){
   if(!st.free){st.free=pos(st.s,st.side);st.face=gaze(st.s);st.pitch+=lookUp(st.s)-.04}
   const a=st.face+st.yaw,steps=max(1,Math.ceil(Math.hypot(f,r)/.22));
   const dx=(sin(a)*f+cos(a)*r)/steps,dz=(-cos(a)*f+sin(a)*r)/steps;
   for(let i=0;i<steps;i++){
     let [x,y,z]=st.free;
     if(allows(x+dx,z))x+=dx;
     if(allows(x,z+dz))z+=dz;
     if(x===st.free[0]&&z===st.free[2])break;
     st.free=[x,ground(x,z),z]
   }
 }
 let survey;
 function transit(st){
   const [, ,z]=st.free||pos(st.s);
   const x=st.free?.[0]??-8.14;
   const buses=[0,1].map(i=>cityBusPosition(st.t,i));
   const k=!st.special&&abs(buses[1].z-z)<abs(buses[0].z-z)?1:0;
   const q=buses[k],speed=abs(q.z-cityBusPosition(st.t-.125,k).z)*8;
   return {z:q.z,speed,door:q.doors,near:st.special?1:1/(1+Math.hypot(x-q.x,z-q.z)**2/139),
     pan:st.special?-.16:sin(atan2(q.x-x,z-q.z)-(st.free?st.face:gaze(st.s))-st.yaw)}
 }
 return {d,U,scene,at,pos,height,move,camera,layout,transit,
   camp:()=>null,lakeWater:{visible:false},waterY:0,
   animate(st){for(const fn of animations)fn(st.t,st)},
   streetPass(gl,cam,st,clip){return spec.render?.(gl,cam,st,clip)},
   renderMap(gl,st,ratio){
     survey??=downtownSurvey({d,layout,bare,top,pos});
     survey.render(gl,st,ratio)
   },
   dispose(){
     for(const root of [scene,survey?.scene])root?.traverse(o=>{
       if(o.geometry)disposables.add(o.geometry);
       if(o.material)disposables.add(o.material)
     });
     for(const resource of disposables)resource.dispose()
   }
 }
}

// Keep the terrain display in east / south, independent of the street frame.
function downtownSurvey({d,layout,bare,top,pos}){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,2600);
 scene.background=new T.Color(0x123543);
 const xyz=new Float32Array(bare.length*3),idx=[],cloud=[],tones=[];
 const {ux,uy,sz,offset,quant}=d;
 for(let i=0;i<bare.length;i++){
   const x=i%sz-ux,z=Math.floor(i/sz)-uy,h=offset+bare[i]/quant;
   if(bare[i]!==-32768){
     xyz.set([x,h,z],3*i);
     if(i%sz&&i>=sz&&bare[i-1]!==-32768&&bare[i-sz]!==-32768&&bare[i-sz-1]!==-32768)
       idx.push(i-sz-1,i-1,i,i-sz-1,i,i-sz)
   }
   if(top[i]===-32768)continue;
   const y=offset+top[i]/quant;
   if(bare[i]!==-32768&&y-h<2.8)continue;
   cloud.push(x,y,z);
   tones.push(...blend(0xdec79f,0xb45334,ease(30,148,y)))
 }
 const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.BufferAttribute(xyz,3));mesh.setIndex(idx);mesh.computeVertexNormals();
 const floor=new T.Mesh(mesh,new T.ShaderMaterial({side:T.DoubleSide,
   vertexShader:`varying vec3 tint;
   void main(){
     tint=mix(vec3(.88,.795,.556),vec3(.095,.315,.306),smoothstep(17.,37.,position.y))*(.64+.42*dot(normal,normalize(vec3(.36,.82,-.44))));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}`
 }));
 scene.add(floor);
 const data=new T.BufferGeometry();
 data.setAttribute('position',new T.Float32BufferAttribute(cloud,3));data.setAttribute('color',new T.Float32BufferAttribute(tones,3));
 const roofs=new T.Points(data,new T.PointsMaterial({size:2,vertexColors:true,sizeAttenuation:false}));scene.add(roofs);
 function overlay(geometry,color,i){
    const item=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false}));
    item.renderOrder=i;scene.add(item);return item
 }
 const place=([u,h,w])=>{const [x,z]=layout.world(u,w);return v(x,h,z)};
 const road=new T.CatmullRomCurve3(Array.from({length:84},(_,i)=>place(pos(i/83*d.len))));
 overlay(new T.TubeGeometry(road,85,2.6,6),0x143230,2);
 overlay(new T.TubeGeometry(road,85,1.64,6),0xffc547,3);
 for(const s of [0,d.len])overlay(new T.SphereGeometry(4,12,8),0xfff8d3,4).position.copy(place(pos(s)));
 const pin=[overlay(new T.SphereGeometry(5.7,16,12),0xffffff,5),overlay(new T.SphereGeometry(4.2,16,12),0xf16626,6)];
 return {scene,render(gl,st,ratio){
   const size=max(420,ratio*369)/st.scale;
   const pt=place(st.free||pos(st.s));
   const look=place(pos(d.len*.5)).lerp(pt,ease(1,2.25,st.scale));
   cam.left=-size*.5;cam.right=size*.5;cam.top=size*.5/ratio;cam.bottom=-cam.top;
   const a=st.orbit+.23,t=st.tilt;
   cam.position.copy(look).add(v(sin(a)*cos(t),sin(t),cos(a)*cos(t)).multiplyScalar(1100));cam.lookAt(look);cam.updateProjectionMatrix();
   roofs.visible=st.tops;
   roofs.material.size=clamp(1.4*gl.domElement.width/size,1.4,5);
   for(const m of pin){m.position.copy(pt);m.scale.setScalar(size/530)}
   gl.setScissorTest(false);gl.render(scene,cam)
 }}
}
