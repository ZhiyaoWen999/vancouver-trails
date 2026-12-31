// Optional inter-harbour flight. These are game waypoints for a scenic
// circuit. The endpoints and height/colour samples share UTM 10 N. This
// is not an aeronautical chart and is not suitable for real navigation.
const bcFlightEnds={coal:[491400.5,5459560.5],victoria:[472588.5,5363186.5]};
const bcSouthbound=[
 ['Stanley Park',489374,5460810,'stanley'],
 ['English Bay',487036,5459503,'bay'],
 ['Point Grey',481122,5457640,'kits'],
 ['Fraser River',483620,5447237],
 ['Steveston',486420,5441407,'steveston'],
 ['Roberts Bank',485631,5429713],
 ['Strait of Georgia',479788,5419771],
 ['Active Pass',476214,5411729],
 ['Pender Island',478887,5403643],
 ['Sidney',474366,5389114],
 ['Cordova Bay',476880,5375362]
];
function bcAirPath(from){
 const fix=(base,code,x,z,stop)=>[code,bcFlightEnds[base][0]+x,bcFlightEnds[base][1]-z,stop];
 const points=from==='coal'?[
    fix('coal','Burrard Inlet',-87,-1221),...bcSouthbound,
    ['Saanich',470449,5369063],fix('victoria','Esquimalt',-3800,-1931),
    fix('victoria','Victoria West',-3070,-692),fix('victoria','Victoria Harbour',-1046,-464)
 ]:[
    fix('victoria','Outer Harbour',-1490,-564),['Saanich',470449,5369063],...[...bcSouthbound].reverse(),
    fix('coal','Lions Gate Bridge',-1310,-3153,'stanley'),
    fix('coal','North Vancouver',427,-2651),fix('coal','Coal Harbour',372,-1124)
 ];
 const leg=(p,i)=>i?Math.hypot(p[1]-points[i-1][1],p[2]-points[i-1][2]):0;
 const remain=points.map(()=>0);
 for(let i=points.length-2;i>=0;i--)remain[i]=remain[i+1]+leg(points[i+1],i+1);
 return {points,remain}
}
const bcFlights={coal:bcAirPath('coal'),victoria:bcAirPath('victoria')};
function bcStartService(r,from){
 const to=from==='coal'?'victoria':'coal',path=bcFlights[from];
 const [e,n]=bcFlightEnds[from],p=path.points[0];
 const total=path.remain[0]+Math.hypot(e+r.x-p[1],n-r.z-p[2]);
 r.service={from,to,leg:0,total,remaining:total,assist:false,rate:1,rateNow:1,arrived:false};
 bcTrackService(r,from)
}
function bcTrackService(r,home){
 const f=r.service;if(!f)return;
 const [east,north]=bcFlightEnds[home];
 const X=east+r.x,N=north-r.z,route=bcFlights[f.from],path=route.points;
 const range=j=>Math.hypot(path[j][1]-X,path[j][2]-N);
 // Turn anticipation is proportional to speed. Pilots may skip a
 // waypoint by flying directly toward a later leg of the route.
 if(r.air){
   const lead=clamp(r.speed*8.62,140,485);
   while(f.leg<path.length-1&&range(f.leg)<lead)f.leg++;
   if(!f.assist)for(let j=f.leg+1;j<path.length;j++){
     if(range(j)<range(f.leg)-35)f.leg=j
   }
 }
 const [name,x,n,id]=path[f.leg];
 f.distance=range(f.leg);
 f.remaining=f.distance+route.remain[f.leg];
 f.label=name;f.course=atan2(x-X,n-N);
 f.bearing=(Math.round(f.course*180/PI)+360)%360;
 f.delta=atan2(sin(f.course-r.a),cos(f.course-r.a));
 f.arrival=f.leg===path.length-1;
 if(r.air&&f.distance<1322&&id)r.next=id;
 const mid=5411400;
 if(r.air&&home===f.from&&(home==='coal'?N<mid:N>mid))f.cross=f.to;
 if(r.landed&&home===f.to&&r.range<2306){
   f.arrived=true;f.assist=false;r.next=home==='coal'?'ship':'whales'
 }else if(r.landed)r.next=null;
 f.edge=X<449000||X>522500||N<5349700||N>5468560
}
// Feed the same throttle, pitch and bank inputs as manual flight. There is
// no curve animation or skipped cruise distance. Manual input takes over.
function bcFlightDirector(r){
 const f=r.service;
 const target=clamp(28.6+(f.remaining-601)*.0084,28.6,54.1);
 const steer=clamp(f.delta*3.22,-1,1);
 const height=clamp(.0715*f.remaining,0,863);
 const rate=height<861?-target*.0715:0;
 const desired=r.air?clamp((height-r.y)*.46+rate,-8.35,10.71):3.42;
 const trim=(r.power-.55)*1.65-abs(r.bank)*.36-(r.power<.18?1.14:0);
 const pitch=Math.asin(clamp((desired-trim)/max(24,r.speed),-.25,.26));
 const power=clamp((target/56)**2+1.132*pitch+.071*(target-r.speed),.154,1);
 const lift=r.air?clamp(pitch/(pitch>0?.262:.242),-1,1):1;
 return {gas:clamp((power-r.power)*5,-1,1),right:r.air?steer:0,lift,brake:false}
}

async function bcPassage(S){
 const {west,north,width:W,height:H,cell,dem}=bcStraitData;
 const h=await unpack(dem);
 const left=west-S.origin[0],top=S.origin[1]-north;
 const edge=pacificSurveys[S.region].axis.at(-1),join=edge-193;
 S.flightHeight=(x,z)=>{
   if(max(abs(x),abs(z))<edge)return S.base(x,z);
   const u=clamp((x-left)/cell,0,W-1.0001),t=clamp((z-top)/cell,0,H-1.0001);
   const i=Math.floor(u),j=Math.floor(t),k=i+j*W;
   return mix(mix(h[k],h[k+1],u-i),mix(h[k+W],h[k+W+1],u-i),t-j)
 };
 // Every tile has a fixed geographic position. Only build this additional
 // landscape after the player starts the island flight. Do not load it on a
 // sightseeing flight, the Canadian Trail, a deck walk or the whale boat.
 let mesh,updateCanopy;
 function extend(){
   const root=S.group();
   const mat=S.keep(new T.ShaderMaterial({
     uniforms:{...S.U,border:uniform(join)},side:T.DoubleSide,
     vertexShader:`varying vec3 pos,n;varying vec2 st;
       void main(){pos=position;n=normal;st=uv;
         gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
     fragmentShader:GLSL+`
       uniform sampler2D chart;uniform float border;
       varying vec3 pos,n;varying vec2 st;
       void main(){
         float d=distance(cameraPosition,pos);
         if(max(abs(pos.x),abs(pos.z))<border||pos.y<-.08||d>26900.)discard;
         vec3 col=texture2D(chart,st).rgb;
         vec3 normal=normalize(n);
         float w=dot(normal,normalize(vec3(-.49,.69,.66)));
         float a=fnoise(pos.xz*.038),b=N(pos.xz*.129);
         float forest=smoothstep(.016,.107,col.g-col.r+.022);
         float tree=smoothstep(.122,.73,b*.39+.816*a)*forest;
         float band=1.-smoothstep(2.,18.,pos.y);
         vec3 cover=pow(max(col,vec3(.013)),vec3(1.17))*1.35;
         vec2 q=pos.xz+pos.y*vec2(.16,.19);
         float crowns=smoothstep(.22,.67,fnoise(q*.075)+.16*N(q*.42));
         vec3 spruce=mix(vec3(.032,.117,.087),vec3(.164,.272,.092),crowns);
         cover=mix(cover,spruce,.614*tree);
         cover*=.851+.226*crowns+.086*N(q*.211);
         cover*=.78+.27*a+.173*b;
         cover=mix(cover,vec3(.329,.284,.199)*(.51+a),band*.46);
         cover=mix(cover,vec3(.823,.91,.96),smoothstep(1025.,1215.,pos.y+351.*ice+123.*a));
         float valley=smoothstep(0.,.98,w);
         cover*=.57+.771*valley;
         vec3 c=grade(cover,d*.241,pos.y);
         vec3 hazeCol=mix(vec3(.609,.74,.843),vec3(.874,.613,.467),lightMix);
         c=mix(c,mix(hazeCol,vec3(.066,.113,.172),night),(1.-exp(-d*.000071))*.78);
         gl_FragColor=vec4(c,1.);
       }`
   }));
   const dim=48;
   for(let z0=0;z0<H-1;z0+=dim)for(let x0=0;x0<W-1;x0+=dim){
     const m=min(W-x0,dim+1),k=min(H-z0,dim+1);
     const far=(x,z)=>max(abs(x),abs(z));
     const x=left+x0*cell,z=top+z0*cell;
     if(max(abs(x),abs(x+(m-1)*cell),abs(z),abs(z+(k-1)*cell))<join)continue;
     let land=false;
     for(let j=0;j<k&&!land;j++)for(let i=0;i<m&&!land;i++)land=h[x0+i+(z0+j)*W]>0;
     if(!land)continue;
     const point=new Float32Array(m*k*3),normal=new Float32Array(m*k*3),uv=new Float32Array(m*k*2),ids=[];
     for(let j=0;j<k;j++)for(let i=0;i<m;i++){
       const idx=j*m+i,u=x0+i,v=z0+j,Y=v*W+u;
       const X=x+cell*i,Z=z+cell*j;
       const val=far(X,Z)>edge+347?h[Y]:mix(S.broad(X,Z),h[Y],ease(join,edge+347,far(X,Z)));
       point.set([X,val,Z],idx*3);
       const dx=h[Y-(u?1:0)]-h[Y+(u<W-1?1:0)],dz=h[Y-(v?W:0)]-h[Y+(v<H-1?W:0)];
       const scale=1/Math.hypot(dx,2*cell,dz);
       normal.set([dx*scale,2*cell*scale,dz*scale],idx*3);
       uv.set([u/(W-1),1-v/(H-1)],idx*2);
       if(i&&j&&max(val,point[3*(idx-1)+1],point[3*(idx-m)+1],point[3*(idx-m-1)+1])>-.33)
          ids.push(idx-m-1,idx-1,idx,idx-m-1,idx,idx-m)
     }
     if(!ids.length)continue;
     const geo=new T.BufferGeometry();geo.setIndex(ids);
     geo.setAttribute('position',new T.BufferAttribute(point,3));
     geo.setAttribute('normal',new T.BufferAttribute(normal,3));
     geo.setAttribute('uv',new T.BufferAttribute(uv,2));
     root.add(new T.Mesh(geo,mat))
   }
   S.airportBorder.value=join;
   return root
 }
 S.animations.push((t,st)=>{
   const service=st.ride?.service;
   if(!updateCanopy&&st.ride?.id==='flight')updateCanopy=bcIslandCanopy(S,join,left,top,cell*(W-1),cell*(H-1));
   updateCanopy?.(st.ride);
   if(!mesh&&service)mesh=extend();
   if(mesh){
     mesh.visible=!!service;S.airportBorder.value=service?join:1e6
   }
 })
}


// Rebuild the tree canopy below an aircraft in bounded sectors. The
// two imagery sources use different map extents. Sample the same source
// as the terrain at a given coordinate. This classifies land cover and
// controls density only; it does not purport to locate individual trees.
function bcIslandCanopy(S,join,left,top,spanX,spanZ){
 const survey=pacificSurveys[S.region],coast=S.region==='vancouver';
 function sample(texture,offsetX,offsetZ,width,height){
   const photo=texture.image,canvas=document.createElement('canvas');
   const W=canvas.width=photo.width,H=canvas.height=photo.height;
   const c=canvas.getContext('2d');c.drawImage(photo,0,0);
   const data=c.getImageData(0,0,W,H).data;
   canvas.width=canvas.height=1;
   return (x,z)=>{
     const i=Math.floor((x-offsetX)*W/width),j=Math.floor((z-offsetZ)*H/height);
     if(i<0||i>=W||j<0||j>=H)return 0;
     const k=4*(i+j*W),r=data[k],g=data[k+1],b=data[k+2];
     if(b>g+2||g<22||g<r+2)return 0;
     return clamp((g-r-2)*.051+(g-b)*.014)
   }
 }
 const extent=survey.extent,half=extent*.5;
 const near=sample(S.U.cover.value,-half,-half,extent,extent);
 const far=sample(S.U.chart.value,left,top,spanX,spanZ);
 const treeField=(x,z)=>{
   const a=max(abs(x),abs(z));
   if(a<half*.963)return near(x,z);
   return far(x,z)
 };
 const blocks=new Map(),side=768;
 const root=S.group();
 function make(i,j){
   const tile=S.group(0,0,0,0,root);
   const layer={...S,decor:tile,mount:b=>S.mount(b,tile,true)};
   bcWoodland(layer);
   const saved=seed;seed=328344+i*31769+j*935943;
   try{
     const count=S.compact?479:1193;
     for(let k=0;k<count;k++){
       const x=(i+rand())*side,z=(j+rand())*side;
       if(coast&&x> -2006&&x<2760&&z> -2950&&z<1524)continue;
       if(!coast&&abs(x)<220&&abs(z)<548)continue;
       const mask=treeField(x,z);
       if(mask<.079||rand()>mask*1.476)continue;
       const h=S.flightHeight(x,z);if(h<2.241||h>1346)continue;
       const urban=coast?abs(x)<6942&&abs(z)<15620:abs(x)<6200&&abs(z)<7880;
       const height=R(9,urban?19.2:33.7);
       if(urban&&k%4!==0){
         layer.crown(x,h+height*.391,z,height*.947,height,pick([0x406338,0x567336,0x577143,0x3b5a37,0x486635]))
       }else layer.fir(x,h-.143*height,z,height,pick([0x213c34,0x243d30,0x355039,0x273c24,0x263f36]))
     }
     layer.flushLeaves();S.canopyMaterial=layer.canopyMaterial||S.canopyMaterial
   }finally{seed=saved}
   return tile
 }
 let firstX,firstZ;
 return r=>{
   root.visible=r?.id==='flight';
   if(!root.visible)return;
   const u=Math.floor(r.x/side),v=Math.floor(r.z/side);
   if(firstX===u&&firstZ===v)return;
   firstX=u;firstZ=v;
   for(const [key,[tile,i,j]] of blocks)if(max(abs(i-u),abs(j-v))>3){
     tile.traverse(m=>m.geometry?.dispose());root.remove(tile);blocks.delete(key)
   }
   for(let j=v-2;j<=v+2;j++)for(let i=u-2;i<=u+2;i++){
     const key=i+10000*j;
     if(!blocks.has(key))blocks.set(key,[make(i,j),i,j])
   }
 }
}
