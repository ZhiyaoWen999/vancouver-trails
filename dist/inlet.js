// Quarry Rock. Stitch the intact walking surface to six surrounding LiDAR
// tiles, then to a much coarser GLO-30 horizon. Coordinates are local metres.
async function indianArmShore({decor,U,ground,waterY,firTree}){
 const [outer,banks,tops]=await Promise.all(['relief','shore','canopy'].map(k=>unpack(indianArm[k])));
 const hills=new Batch(),homes=new Batch(),dock=new Batch(),r=habitatRandom(118413);
 const scans=await scannedRocks(),ledge=new Batch();
 for(const [x,z,k,w,h,d] of [[-1.59,5.1,18,2.81,1.38,2.41],[-3.3,5.9,8,2.1,1.61,1.35],
     [.57,5.7,0,2.15,1.79,1.58],[1.94,5.27,16,1.4,.8,1.97],[-3.1,4.38,12,.94,.57,.96]]){
   ledge.addGeometry(scans[k],x,ground(x,z)-.15,z,1.21+k*.51,w,h,d,0xa39b91)
 }
 ledge.bake(decor,boulderSurface(U,true,true));
 const grey=0x72808a,ivory=0xdfddd2,iron=0x414437;
 const sample=(x,z)=>{
    const i=x/90+118,j=z/90+118;
    const x0=Math.floor(i),x1=Math.ceil(i),z0=Math.floor(j)*237,z1=Math.ceil(j)*237;
    const y=mix(mix(outer[x0+z0],outer[x1+z0],i-x0),mix(outer[x0+z1],outer[x1+z1],i-x0),j-Math.floor(j))/8;
    return y<=.5?-3.7:y
 };
 const id=(x,z)=>(36+z/10)*505+x/10+252;
 function mid(x,z){
    const height=banks[id(x,z)]/8;
    const margin=min(2520-abs(x),z+360,2250-z);
    return margin>=90?height:mix(sample(x,z),height,ease(0,90,margin))
 }
 function emit(x,z,y,count,first,skip){
    const i=hills.point([x,y,z],0x3d5035);
    if(skip||first||y<0&&hills.vertices[(i-1)*3+1]<0&&hills.vertices[(i-count)*3+1]<0&&hills.vertices[(i-count-1)*3+1]<0)return;
    const a=i-count-1;
    hills.ix.push(a,i-1,a+1,i-1,i,a+1)
 }
 for(let j=0;j<237;j++)for(let i=0;i<237;i++){
   const x=(i-118)*90,z=(j-118)*90;
   emit(x,z,sample(x,z),237,!i||!j,abs(x-45)<2520&&z-45> -360&&z-45<2250)
 }
 for(let j=0;j<262;j++)for(let i=0;i<505;i++){
   const x=(i-252)*10,z=(j-36)*10,y=mid(x,z);
   emit(x,z,y,505,!i||!j,max(abs(x-5),abs(z-5))<200);
 }
 // Short strip on the 199 m boundary of the original one-metre grid.
 for(let side=0;side<4;side++){
   function rim(i,inner){
     const k=inner?199:200,amt=(side<2?1:-1)*k;
     const p=inner?clamp(i,-199,199):i;
     const [x,z]=side%2?[p,amt]:[amt,p];
     if(inner)return [x,ground(x,z),z];
     const q=Math.floor(p/10)*10;
     const y=side%2?mix(mid(q,z),mid(min(q+10,200),z),(p-q)/10):
       mix(mid(x,q),mid(x,min(q+10,200)),(p-q)/10);
     return [x,y,z]
   }
   for(let i=-200;i<200;i++){
     const a=rim(i,true),b=rim(i+1,true),c=rim(i+1,false),d=rim(i,false);
     if(max(a[1],b[1],c[1],d[1])<=0)continue;
     if(side===0||side===3)hills.quad(a,b,c,d,0x364734);
     else hills.quad(d,c,b,a,0x364734)
   }
 }
 const shore=hills.bake(decor,mat(U,'UPLAND',true));
 shore.geometry.computeVertexNormals();
 shore.userData.noBake=true;

 // Model small roof volumes only on the flatter, raised returns. Never
 // cover the 1 m walk, and keep these out of the close-up shadow pass.
 const occupied=new Set();
 const shoreHomes=[];
 for(let j=2;j<260;j++)for(let i=2;i<503;i++){
   const x=(i-252)*10,z=(j-36)*10,y=mid(x,z),k=j*505+i;
   if(max(abs(x),abs(z))<208||y<waterY+1.25||y>344)continue;
   const range=Math.hypot(x,z),h=tops[k];
   if(h>=4){
     if(r()<(range>1910?.23:range>1210?.47:.89)){
       firTree(x+r(-3,3),y-min(h*.22,3.4),z+r(-3,3),clamp(h,4.4,55),'inlet')
     }
   }else if(h< -3&&y<152&&range<1780&&r()<.66){
     if(occupied.has(k-1)||occupied.has(k-505))continue;
     occupied.add(k);
     const w=r(8.9,14.6),depth=r(8.8,13.6),e=clamp(-h*.86,3.6,8.45);
     const c=[0xb5a78d,0x899394,0xb2a499,0x8b5f49,0xddd5bd,0x847766][Math.floor(r(0,6))];
     const cap=[0x443932,0x726759,0x515455,0x404955][Math.floor(r(0,4))];
     homes.box(x,y+e/2-2,z,w,e+4,depth,c);
     homes.box(x,y+e,z,w+1.25,.61,depth+1.25,cap);
     for(const face of [-1,1]){
       homes.box(x,y+e-1.8,z+face*depth*.5,w*.72,1.3,.35,0x354150);
       homes.box(x+face*w*.5,y+e-1.8,z,.35,1.3,depth*.66,0x394952)
     }
     if(y<23&&range<1530)shoreHomes.push([x,z])
   }
 }
 for(const [x,z] of shoreHomes){
   if(r()<.61)continue;
   const a=Math.round(Math.atan2(-z,-x)*2/PI)*PI/2,dx=Math.round(cos(a)),dz=Math.round(sin(a));
   for(let j=10;j<=50;j+=10){
     const u=x+j*dx,v=z+j*dz;
     if(mid(u,v)>waterY)continue;
     if(mid(u+dx*10,v+dz*10)>waterY)break;
     const len=r(14,26),q=len/2-6;
     dock.box(u+q*dx,waterY+.51,v+q*dz,len,.54,1.81,0x87756a,a);
     dock.box(u+(len-6)*dx,waterY+.39,v+(len-6)*dz,3.1,.67,8.2,0x948981,a);
     for(let s=2;s<len-4;s+=4.73)dock.box(u+s*dx,waterY+.34,v+s*dz,.37,3,.37,iron);
     break
   }
 }
 // The LiDAR canopy layer ends before the GLO-30 foothills. Carry a
 // sparse tree line across that transition. Evaluate the actual triangles
 // of the 90 m mesh so even the saddle does not acquire floating trees.
 const line=habitatRandom(47892);
 for(let j=0;j<15400;j++){
   const x=line(-6110,3790),z=line(-2430,5730);
   if((Math.abs(x)<2600&&z> -448&&z<2340)||Math.hypot(x,z)>5500)continue;
   const X=90*Math.floor(x/90),Z=90*Math.floor(z/90),a=(x-X)/90,b=(z-Z)/90;
   const h=sample(X+90,Z),k=sample(X,Z+90);
   const y=a+b<=1?(1-a-b)*sample(X,Z)+a*h+b*k:
                      (a+b-1)*sample(X+90,Z+90)+(1-b)*h+(1-a)*k;
   const group=noise(x*.006,z*.006);
   if(y<13||y>1100+group*178||group<.28)continue;
   firTree(x,y-4,z,line(9,17)*(group+.58),'distantInlet')
 }
 // The western marina is seen from a distance. Finger floats, mastheads
 // and the cabin bands stay distinguishable when zooming in from the cliff.
 dock.box(-754,waterY+.49,570,340,.54,3.4,grey);
 for(let k=0;k<5;k++){
   const x=-790+k*47;
   dock.box(x,waterY+.53,570,2.4,.57,166,0x939189);
   for(let j=-7;j<8;j++){
     if(j===0||r()<.21)continue;
     const z=570+j*10+r(-1,1),p=x+(j%2?-9:9),beam=r(2.9,4.2),len=r(8.2,14.9);
     dock.box(p,waterY+.39,z,len,1.04,beam,ivory);
     dock.box(p,waterY+.93,z,len*.91,.32,beam+.05,j%3?0x2a4453:0xa75333);
     dock.box(p+.24,waterY+1.72,z,len*.44,1.31,beam*.84,ivory);
     dock.box(p+.24,waterY+1.84,z,len*.42,.58,beam*.85,grey);
     if(r()>.21)dock.box(p,waterY+7.11,z,.18,r(11,16),.18,0xadabaa)
   }
 }
 // Small craft at anchor outside the marina, widely spaced clear of
 // the route. Draw them together rather than repeating full rig geometry.
 for(let i=0;i<58;i++){
   const x=r(-559,190),z=r(315,827),y=waterY+.45;
   if(mid(Math.round(x/10)*10,Math.round(z/10)*10)>-.6)continue;
   const len=r(6.1,15),a=r(-1.36,.68),mast=r(8,15);
   const pt=(u,v,w)=>[x+len*(u*cos(a)-w*sin(a)),y+v,z+len*(w*cos(a)+u*sin(a))];
   for(const s of [-1,1]){
     dock.quad(pt(-.41,-.7,s*.11),pt(.32,-.6,s*.12),pt(.31,.54,s*.16),pt(-.45,.41,s*.15),ivory);
     dock.tri(pt(.32,-.6,s*.12),pt(.53,.69,0),pt(.31,.54,s*.16),0xf5efe1);
   }
   dock.box(x,y+.51,z,len*.69,.16,len*.29,ivory,a);
   dock.box(x,y+1.15,z,len*.38,1.23,len*.21,i%3?0x496274:0x8d4741,a);
   dock.box(x,y+1.75,z,len*.42,.21,len*.25,ivory,a);
   if(i%4===1)continue;
   dock.rod(pt(.09,.4,0),pt(.09,mast,0),.092,0xdbddd7,.067,4);
   dock.rod(pt(-.33,2.1,0),pt(.09,2.1,0),.124,i%5?0x1a374e:0xb64f32,.18,5);
   if(i%8===3)dock.tri(pt(.1,2.46,0),pt(.1,mast,0),pt(-.31,2.52,0),0xece6dc)
 }
 for(const batch of [homes,dock]){
   const item=batch.bake(decor,mat(U,'PLACE',true));
   if(item)item.userData.noBake=true
 }
}
