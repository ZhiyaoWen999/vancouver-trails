// Crown atlas drawn with a local seed. Deciduous trees have three levels
// of real woody branching at eye level, with individual spray cutouts at
// the tips. Distant firs use the same silhouette atlas as the trails.
const bcCrownSheets=new WeakMap();
function bcCrownSheet(key){
 if(bcCrownSheets.has(key))return bcCrownSheets.get(key);
 const r=habitatRandom(191818);
 const sheet=tex(1536,(c,n)=>{
   const gray=value=>'rgb('+Array(3).fill(Math.round(value)).join(',')+')';
   c.lineCap='round';
   for(let row=0;row<3;row++)for(let j=0;j<3;j++){
     c.save();c.translate(512*j+256,n-512*row-256);c.scale(1,-1);c.beginPath();c.rect(-249,-249,498,498);c.clip();
     const twig=(x,y,X,Y,w,g)=>{
       c.strokeStyle=gray(g);c.lineWidth=w;
       c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
     };
     const light=r(-.5,.37);
     // Islets of highlights punctuate the canopy, keeping air between sprays.
     const knots=[];
     for(let i=0;i<54;i++){
       const a=r(0,TAU),rad=188*pow(r(),.62);
       const x=rad*cos(a),y=rad*sin(a);
       knots.push([x,y])
     }
     knots.sort((a,b)=>a[1]-b[1]);
     for(const [x,y] of knots){
       const base=clamp(131+y*.263+x*light*.46+r(-31,29),76,193);
       if(row===0)twig(0,-14,x,y,2.9,87);
       for(let l=0;l<11;l++){
         let s=r(0,TAU),f=r(11,60),u=x+f*cos(s),v=y+f*sin(s);
         const k=r(.68,1.28);
         if(row===0)twig(x,y,u,v,1.38,93);
         for(let t=0;t<15;t++){
           const px=u+r(-16,16),py=v+r(-16,16),w=r(3,8),a=r(0,TAU);
           c.fillStyle=gray(clamp(k*(base+(py-y)*.55+r(-29,42)),43,255));
           if(row===2){
             for(let p=0;p<5;p++){
               c.beginPath();c.arc(px+cos(a+p*1.256)*w*.55,py+sin(a+p*1.256)*w*.55,w*.47,0,TAU);c.fill()
             }
           }else{
             c.beginPath();c.ellipse(px,py,w,w*r(.45,.88),a,0,TAU);c.fill()
           }
         }
       }
     }
     c.restore()
   }
 });
 sheet.anisotropy=6;bcCrownSheets.set(key,sheet);return sheet
}
function bcWoodland(S){
 const {U,decor}=S,wood=S.batch(),tiles=new Map();
 const branch=(x,y,z,w,h,a,k,tint,top,mix=0)=>{
   const key=Math.floor(x/840)+':'+Math.floor(z/840);
   if(!tiles.has(key))tiles.set(key,new Batch());
   const g=tiles.get(key);
   const dx=w*.5*cos(a),dz=w*.5*sin(a);
   const n=[mix,0,k],i=g.point([x-dx,y,z-dz],tint,0,0,n);
   g.point([x+dx,y,z+dz],tint,1,0,n);
   g.point([x+dx,y+h,z+dz],top,1,1,n);
   g.point([x-dx,y+h,z-dz],top,0,1,n);
   g.ix.push(i,i+1,i+2,i,i+2,i+3)
 };
 function fir(x,y,z,h,tint=pick([0x315438,0x243e32,0x224639,0x2a4235,0x3e552b]),near=false){
   const a=R(0,PI),k=Math.floor(rand()*4),w=R(.371,.589)*h;
   const base=shade(tint,.63),top=shade(tint,1.87);
   for(let j=0;j<(near?3:2);j++){
     branch(x,y-.08*h,z,w,h*1.13,a+PI*j/(near?3:2),-1-(k+j)%4,base,top,1)
   }
   if(near){
     wood.use('cedar').rod([x,y-.35,z],[x,y+h*.83,z],h*.014,0x654430,h*.003,6,true);
     for(let j=0;j<26;j++){
       const f=.195+j/34,a1=a+j*2.4,r=R(.116,.224)*h*(1-f);
       const X=x+r*cos(a1),Z=z+r*sin(a1),Y=y+h*f-r*.24;
       wood.rod([x,y+h*f,z],[X,Y,Z],h*.0025,0x51422d,.012,4);
       branch(X,Y-r*.3,Z,r*.97,r*.76,a1+1.46,0,shade(tint,.73),shade(tint,1.21),1)
     }
   }
 }
 function crown(x,y,z,w,h,color,flower=false,deep=0){
   const a=R(0,PI);
   for(let j=0;j<(deep?3:2);j++){
     const k=(flower?6:deep?3:0)+Math.floor(rand()*3);
     branch(x,y-h*.5,z,w,h,a+PI*j/(deep?3:2),k,shade(color,flower?.893:.6),shade(color,flower?1.47:1.83))
   }
 }
 function tree(x,y,z,h=R(5,9.1),flower=false,leaf=null){
   const pink=flower?pick([0xf5a6be,0xf6bbc8,0xf5b9d8,0xffccd4]):0;
   const bark=flower?0x4b3b37:0x56483a;
   const tc=leaf||pink||pick([0x488449,0x597c32,0x8a9536,0x6b9341,0x5b822c,0x416436]);
   const a=R(0,PI),cx=x+h*.033*cos(a),cz=z+h*.033*sin(a),cy=y+h*.264;
   const g=wood.use('cedar');
   g.rod([x,y-.31,z],[cx,cy,cz],h*.031,bark,h*.021,6);
   g.rod([x,y-.26,z],[x,y+.39,z],h*.048,bark,h*.029,8);
   for(let i=0;i<7;i++){
     const b=a+i*2.4,r=h*R(.105,.29),height=R(.46,.85)*h;
     const m=[cx+r*cos(b)*.61,cy+height*.23,cz+r*sin(b)*.61];
     g.rod([cx,cy-h*.018,cz],m,h*.018,bark,h*.011,6);
     for(let j=0;j<3;j++){
       const u=b+.75*(j-1),X=m[0]+r*.79*cos(u),Z=m[2]+r*.79*sin(u),Y=cy+height*R(.49,.773);
       const end=[X,Y,Z];
       g.rod(m,end,h*.011,bark,.018,4);
       const w=h*R(.332,.486);
       crown(X,Y,Z,w,w*R(.62,1.07),shade(tc,R(.83,1.12)),flower,true)
     }
   }
 }
 // Small shrubs or a whole planted border can share the leaf batch.
 S.fir=fir;S.crown=crown;S.tree=tree;
 S.flushLeaves=()=>{
   if(!tiles.size)return;
   S.mount(wood);
   const vs=worldVert.replace('void main(){','varying vec2 family; void main(){family=normal.xz;');
   const shader=S.canopyMaterial??=S.keep(new T.ShaderMaterial({
     uniforms:{...U,needles:uniform(habitatSheet(U.grain.value)),crowns:uniform(bcCrownSheet(U.grain.value))},
     userData:{localBounds:true},side:T.DoubleSide,vertexShader:vs,
     fragmentShader:GLSL+siteLight+`
       uniform sampler2D needles,crowns;
       varying vec2 coord,family;varying vec3 wp,hue;
       void main(){
         float k=floor(family.y+.5);
         vec4 t;
         if(k<0.)t=texture2D(needles,vec2(.25*(-k-1.),.25)+.003+coord*.244);
         else t=texture2D(crowns,vec2(mod(k,3.),floor(k/3.))/3.+.003+coord*.327);
         float distanceToLeaf=distance(cameraPosition,wp);
         if(t.a<mix(.363,.095,smoothstep(66.,950.,distanceToLeaf)))discard;
         float elm=k>5.5?1.:0.;
         vec3 c=hue;
         if(elm>.5){
           c=mix(vec3(.254,.419,.137)*(.54+.67*coord.y),c,bloom);
         }
         c=mix(c,c*vec3(1.73,.752,.258),autumn*(1.-family.x));
         c*=(.317+.97*t.r)*(.93+.085*coord.y);
         c=mix(c,vec3(.903,.954,.965)*(.43+t.r*.79),ice*smoothstep(.43,.78,t.r+.124*coord.y));
         if(distanceToLeaf<195.)c*=.61+.39*siteSun(wp);
         c*=.98-.23*haze;
         gl_FragColor=vec4(grade(c,distanceToLeaf,wp.y),1.);
       }`
   }));
   for(const [key,g] of tiles){
     const mesh=g.bake(decor,shader);
     if(mesh)mesh.userData.noBake=true
   }
 }
}

