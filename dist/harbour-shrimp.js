// In this four-season simulation, Spring represents the short May–June
// spot prawn season. The alternative is the banded humpback shrimp.
function wharfShrimp(U,animations){
 const {Shape,wet,eye,spline,add}=Life,cuticle=12;
 function specimen(spot){
   const m=new Shape(),red=spot?0xb82d22:0x963121,pale=spot?0xffb373:0xeea362;
   const cream=0xffeed5,amber=spot?0xda5834:0xad4829;
   const profile=spot?
     [[-.015,.009,.01,.001],[-.009,.016,.017,.004],[.011,.018,.019,.005],[.036,.014,.014,.005],[.054,.009,.008,.007],[.066,.001,.002,.012]]:
     [[-.015,.008,.011,.003],[-.01,.014,.017,.006],[.012,.016,.018,.008],[.032,.013,.014,.006],[.048,.008,.008,.008],[.058,.001,.002,.012]];
   m.grid(22,21,(u,t)=>{
     const [x,w,h,y]=spline(profile,t),a=TAU*u,d=cos(a),k=sin(a);
     let c=blend(red,pale,.25+.49*abs(k)+.13*sin(17*t+3*d));
     const patches=exp(-(((x-.012)/.022)**2)-((d-.36)/.36)**2);
     c=blend(c,spot?0x6f402c:0x572e1f,patches*.72);
     const stripe=exp(-(((d+.054-.115*sin(PI*t))/.104)**2))*ease(.1,.41,t)*(1-ease(.72,.95,t));
     c=blend(c,cream,(spot?.94:.23)*stripe);
     return {p:[x,y+h*d,w*k],c:shade(c,.82+.19*t)}
   },amber,cuticle);
   const nose=spot?.099:.082;
   m.tube([[.026,.019,0],[.046,.018,0],[.065,.019,0],[nose,.028,0]],t=>.0026*(1-t)+.00013,pale,cuticle,7,12);
   for(let j=0;j<10;j++){
     const x=.018+j*.0058,h=.019+.004*abs(.5-j/10)*2;
     m.tube([[x,h-.0034,0],[x+.002,h+.002,0]],t=>.00094*(1-t)+.00005,red,wet,4)
   }
   for(let j=0;j<6;j++){
     const u=j/6,x=-.004-.013*j,y=.004+.004*sin(u*PI)+(!spot?.008:0)*sin(u*1.23*PI)-.005*u;
     const w=(spot?.0156:.0143)*(1-.42*u);
     const h=(spot?.0177:.0166)*(1-.49*u);
     m.grid(18,8,(a,t)=>{
       const b=TAU*a,n=cos(b),k=sin(b),fold=.856+.157*sin(t*PI);
       const hue=blend(amber,pale,.32+.31*n+.18*sin(5*b+2*j));
       const band=ease(.28,.55,t)*(1-ease(.72,.96,t));
       let col=blend(hue,red,(spot?.24:.64)*band);
       col=blend(col,0xffc38a,ease(.76,1,t)*.52);
       return {p:[x-t*.019-.004*n,y+n*h*fold+.003*cos(u*PI)*t,w*k*fold],c:shade(col,.72+.28*ease(0,.26,t))}
     },amber,cuticle);
     for(const s of [-1,1]){
       if(spot&&(j===0||j===4))m.ell([x-.009,y+.003,s*(w-.0005)],[.0033,.0035,.0016],cream,wet,11,7);
       if(!spot){
         for(let k=0;k<2;k++)m.ell([x-.006-.005*k,y+.003-.004*k,s*(w-.0004)],[.0025,.0014,.0008],0xeeb684,wet,6,4)
       }
       m.tube([[x-.004,y-h*.65,s*w*.61],[x-.009,y-h,s*w*.79],[x-.017,y-h-.002,s*w]],
         t=>.0018-.0016*t,pale,wet,4,4)
     }
   }
   // The fan is five overlapping blades surrounding the telson.
   for(let k=-2;k<=2;k++){
     const dz=k*.008;
     m.grid(8,6,(u,t)=>{
       const a=u*TAU,w=Math.pow(max(.002,sin(PI*t)),.51);
       return {p:[-.075-t*(.035-.004*abs(k)),-.002-.014*t+.0015*cos(a)*w,t*dz+.006*sin(a)*w],c:blend(red,pale,.21+.36*sin(3*a)+.16*t)}
     },red,cuticle);
   }
   for(const s of [-1,1]){
     const X=spot?.046:.04;
     m.tube([[X-.012,.011,s*.008],[X,.015,s*.012]],.0025,amber,cuticle,6);
     m.ell([X,.015,s*.012],[.00325,.00365,.0033],0x1f1813,eye,12,8);
     for(let j=0;j<5;j++){
       const x=.025-.0075*j,h=-.017-.003*j;
       const P=[[x,-.006,s*.009],[x+.011,-.013,s*.017],[x+.024-j*.011,h,s*(.029+.002*j)],[x+.045-j*.01,h-.001,s*(.039+.002*j)]];
       m.tube(P,t=>.00139-.00094*t,(_,t)=>blend(0xf7be83,red,ease(.14,.67,cos((t+.035*j)*21))),cuticle,5,9)
     }
     for(let j=0;j<2;j++){
       m.tube([[X,.005,s*.006],[X+.024,.008,s*.01],[X+.054,.017+j*.013,s*.018],[X+.095,.006+.003*j,s*(.024+.032*j)],[X+.142-.045*j,-.013,s*(.033+.046*j)]],t=>.00069-.00057*t,shade(amber,1+.25*j),wet,4,11)
     }
   }
   const staging=new T.Group();
   m.build(staging,U,{shellfish:true,distance:9,minSize:.009});
   return staging.children[0].levels
 }
 const stock=[specimen(false),specimen(true)],switches=[];
 function pair(regular,spring){
   switches.push([regular,spring]);spring.visible=false
 }
 let last=-1;
 animations.push((_,st)=>{
   const selected=st.season===0?1:0;
   if(selected===last)return;
   for(const items of switches)items.forEach((mesh,i)=>mesh.visible=i===selected);
   last=selected
 });
 function display(parent,inTray){
   const place=new T.Group();parent.add(place);
   if(!inTray)place.position.set(14.59,2.32,48);
   const batches=stock.map((lod,species)=>{
     const r=habitatRandom(138+species),count=inTray?(species?7:10):(species?54:70);
     const group=new T.LOD(),poses=[];
     for(let j=0;j<count;j++){
       const layer=species?27:35,tier=Math.floor(j/layer),i=j%layer,cols=species?9:7;
       const scale=r(.79,1.03)*(species?1:.79);
       let x,y,z,yaw;
       if(inTray){
         const row=Math.floor(j/2)%3;
         x=(j%2?.074:-.071)+r(-.028,.028);z=(row-1)*.058+r(-.018,.018);
         y=.015+.021*Math.floor(j/6)+r(-.003,.004);
         yaw=(r()>.49?PI:0)+r(-.75,.91)
       }else{
         x=(Math.floor(i/cols)-(species?1:2))*(species?.225:.139)+r(-.035,.035);
         z=(i%cols-(cols-1)/2)*(species?.156:.206)+r(-.046,.046);
         y=.124+.025*tier+r(-.008,.009);
         yaw=(j%3?0:PI)+r(-1.26,1.26)
       }
       const roll=(j%2?-1:1)*r(.79,1.59);
       const q=new T.Matrix4().makeRotationFromEuler(new T.Euler(roll,yaw,r(-.13,.12),'YXZ'));
       q.scale(v(scale,scale,scale)).setPosition(x,y,z);
       poses.push(q)
     }
     for(const {object,distance} of lod){
       const mesh=new T.InstancedMesh(object.geometry,object.material,poses.length);
       poses.forEach((mat,i)=>mesh.setMatrixAt(i,mat));
       mesh.userData.noBake=true;
       group.addLevel(mesh,distance,.13)
     }
     place.add(group);return group
   });
   pair(...batches);
   return place
 }
 return {pair,display}
}
