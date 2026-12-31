// All distances are metres. Keep the decorative layer on its own random sequence.
function enrichSite({d,decor,U,pos,basePath,width,head,L,ground,waterY,spanStart,spanEnd,camp,roadDistance}){
 const saved=seed;seed=12833;for(const c of d.id)seed=31*seed+c.charCodeAt(0);
 const is=(...ids)=>ids.includes(d.id),alloy=new Batch(),cedar=new Batch(),herb=new Batch(),rock=new Batch(),chips=new Batch();
 const gray=0x536469,iron=0x27373a,cream=0xdcd3b6,steel=0x939d9b;
 const g=(x,z)=>{const k=d.coarse?2:1,i=Math.floor(x/k)*k,j=Math.floor(z/k)*k,u=(x-i)/k,t=(z-j)/k;
 const b=ground(i+k,j),c=ground(i,j+k);
 return u+t<=1?ground(i,j)*(1-u-t)+b*u+c*t:ground(i+k,j+k)*(u+t-1)+b*(1-t)+c*(1-u)};
 const delta=([x,y,z],u,v,w)=>[x+u,y+v,z+w];
 const pole=(p,a,b,r,c,n=9)=>alloy.rod(delta(p,0,a,0),delta(p,0,b,0),r,c,r,n,true);
 const circle=(batch,P,r,h,c,tube,n=24)=>{const pt=j=>P(cos(j*TAU/n)*r,h,sin(j*TAU/n)*r);for(let k=0;k<n;k++)batch.rod(pt(k),pt(k+1),tube,c,tube,6)};
 const bolts=(p,h=.012)=>pole(p,0,h,.016,steel,6);
 const board=is('lynn','market'),ridge=is('wedge','panorama','chief'),meadow=is('grouse','lake','joffre'),paved=is('bay','cypress');
 function sprig(x,y,z,h,tint,wild){
  const size=h*R(.63,1.21),tip=shade(tint,1.32),b=[x,y-.038,z];
  for(let k=0;k<7;k++){
   const a=k*2.399+x*.7,w=R(.022,.061)*h,u=cos(a),v=sin(a),r=size*R(.3,.91),up=size*R(.44,1.21);
   const Q=(s,j)=>[x+u*r*s*s+v*w*j,y-.035+up*s*(1.64-.81*s),z+v*r*s*s-u*w*j];
   herb.quad(Q(0,-1),Q(0,1),Q(.56,.79),Q(.56,-.79),shade(tint,.36),tint);
   herb.tri(Q(.56,-.79),Q(.56,.79),Q(1,0),tint,tint,tip);
  }
  if(wild){
   const top=[x+h*.07,y+h*1.29,z+h*.025],color=pick([0xffdc81,0xd2b4ed,0xfff6df,0xc6b0e5]);
   herb.rod(b,top,.004,0x617130,.002,3);
   for(let i=0;i<6;i++){let a=i*TAU/6;const p=(r,t)=>delta(top,r*cos(a+t),r*.35,r*sin(a+t));herb.tri(top,p(.046,-.4),p(.046,.4),0xf6be46,color,color)}
  }
 }
 function fern(x,y,z,h){
  for(let j=0;j<6;j++){
   let a=TAU*j/6+R(-.25,.25),u=cos(a),v=sin(a),r=h*R(.53,1.14),col=pick([0x65853b,0x628144,0x90a448,0x527843]);
   const f=(s,w=0)=>[x+u*s*r+w*v*r,y-.04+r*(1.55*s-1.09*s*s+.23*abs(w)),z+v*r*s-w*u*r];
   for(let i=0;i<10;i++){
    let s=i*.1;herb.quad(f(s,-.006),f(s,.006),f(s+.1,.005),f(s+.1,-.005),shade(col,.6+s*.7));
    if(i>0)for(let sign of [-1,1])herb.tri(f(s),f(s+.08),f(s+.13,.143*sign*pow(1-s,.55)),shade(col,.54+s*.48),col,shade(col,1.28));
   }
  }
 }
 function scatter(x,y,z,r,c){
   const h=r*R(.27,.73),a=R(0,TAU),p=[x,y+h,z],n=5;
   const q=(j,k)=>{let u=a+j*TAU/n;return [x+(k?.81:1)*r*cos(u),y+(k?h*.42:-h-.025),z+(k?.58:.8)*r*sin(u)]};
   for(let j=0;j<n;j++){chips.tri(p,q(j,1),q(j+1,1),shade(c,1.21),c,shade(c,.78));chips.quad(q(j,0),q(j+1,0),q(j+1,1),q(j,1),shade(c,.43),c)}
 }
 if(board){
   const dock=is('market');
   for(let s=.1;s<L-.66;s+=.5){
    for(let sign of [-1,1]){
     const w=width(s)-.18;
     for(let shift of [0,.285])bolts(pos(s+shift,sign*w,.001),.007);
    }
    if(dock)cedar.rod(pos(s,-2.18,.008),pos(s,2.18,.008),.005,0x64402e,.005,4);
   }
   if(!dock)for(let j=spanStart;j<spanEnd-.5;j+=1.6)for(let side of [-1,1]){
    const p=(s,h,o=0)=>pos(s,side*(.77+o),h),top=s=>1.27+3.4*pow(2*(s-spanStart)/(spanEnd-spanStart)-1,2);
    for(let k of [-.062,.062]){
     alloy.rod(p(j+k-.026,top(j+k-.026)),p(j+k+.026,top(j+k+.026)),.075,steel,.075,12,true);
     alloy.rod(p(j+k,top(j+k)),p(j+k,top(j+k)-.154),.022,gray,.021,8,true)
    }
    for(let h of [.15,.93]){pole(p(j,0),h,h+.072,.061,0x7f8a80);alloy.rod(p(j,h+.032,-.04),p(j,h+.032,-.078),.019,0xb5bfae,.019,6,true)}
   }
   if(dock)for(let s=5;s<L-2;s+=14){
    const P=(u,h,w)=>pos(s+w,1.85+u,h);
    pole(P(0,0,0),0,.49,.105,iron,12);pole(P(0,0,0),.46,.55,.149,gray,16);
    for(let i=0;i<4;i++)circle(cedar,P,.124,.082+i*.039,0xb29359,.021,14);
    for(let k=0;k<4;k++)circle(cedar,(u,h,w)=>P(u-.38,h,w+.45),.165+.034*k,.022,0xc4a371,.019,20);
    for(let k=0;k<10;k++)cedar.rod(P(-k*.038,.14*(1-k*.1)+.021,k*.023),P(-(k+1)*.038,.14*(.9-k*.1)+.021,(k+1)*.023),.02,0xaa8755,.02,6);
   }
 }else{
  for(let i=0;i<L*13;i++){
   const s=R(.7,L-.65),side=rand()<.5?1:-1,w=width(s),f=R(0,1);
   const off=side*(w+pow(f,1.6)*(ridge?5.6:3.5)+.025);
   let [x,,z]=pos(s,off),y=g(x,z);
   if(is('brandywine')&&z>1.1)continue;
   if(y<waterY+.09||!Number.isFinite(y)||roadDistance(x,z)<w*.94)continue;
   if(is('wedge')&&Math.hypot(x+44,z-205)<10)continue;
   const h=R(.18,.54)*(.44+.95*noise(x*.37,z*.38));
   if(ridge){
    let r=R(.052,.39)*(.65+.69*noise(z,x));
    if(i%7===0)granite(rock,x,y-r*.18,z,r,r*R(.36,.83),r*.79,pick([0x706b60,0x706962,0x8b8983,0x6a6962]),false);
    else scatter(x,y,z,r*.49,pick([0x7c766d,0x696760,0x908678]));
    if(i%11===0&&!is('wedge'))sprig(x,y,z,h*.55,0x9e913e,false);
   }else if(is('bay')){
    if(f>.58&&noise(x*.45,z*.45)>.57)sprig(x,y,z,h*.63,0xb4a468,false);
    if(i%5===0)scatter(x,y,z,R(.018,.067),0xb8a38b);
   }else if(i%13===0&&!meadow&&!paved)fern(x,y,z,h*1.44);
   else if(noise(x*.55,z*.55)>.37)sprig(x,y,z,h*(meadow?1:.83),pick([0x748337,0x628040,0x617939,0x7f893c,0x9c9a55]),meadow&&i%5===1);
   else if(i%3===0)scatter(x,y,z,R(.035,.144),pick([0x686258,0x736e68,0x8c8375]));
  }
  for(let i=0;i<L*11;i++){
    const s=R(1,L-1),u=rand()<.5?-1:1,a=R(0,TAU),r=R(.019,.077),w=u*width(s)*(.965-pow(rand(),3)*.38);
    let [x,y,z]=basePath(s,w,.005);
    if(!paved&&i%3!==1){scatter(x,y-.014,z,r*R(.36,1.34),pick([0x897967,0x917762,0x9f9276,0x645c52]));continue}
    if(ridge||is('bay')&&i%5)continue;
    let col=pick([0x996034,0xb48441,0x604321,0xe0a84d,0x765327]);
    let p=(k,t)=>basePath(s+r*(k*cos(a)+t*sin(a)),w+r*(k*sin(a)-t*cos(a)),.009+abs(k)*.005);
    for(let j of [-1,1])herb.quad(p(-1,0),p(0,.42*j),p(.83,0),p(0,0),shade(col,.58),col)
  }
 }
 // Close-up fittings particular to each landscape.
 if(is('cypress')){
  for(let s=0;s<L-1;s+=1.6){
   let P=(y,off=0)=>pos(s,-1.68+off,y);
   pole(P(0),.015,.165,.093,gray);pole(P(0),.82,.892,.084,0x9d8355);
   for(let h of [.09,.49,.86])alloy.rod(P(h,.045),P(h,.099),.017,steel,.018,6,true);
   for(let h of [.2,.35,.65,.77])alloy.rod(P(h),pos(min(L,s+1.6),-1.68,h),.006,steel,.006,5);
  }
 }
 if(is('grouse')){
  for(let side of [-1,1])for(let i=0;i<=50;i++)cedar.box(-12.5+i*.5,1097.9,2+side*8.021,.049,8.53,.044,0x623c2c);
  for(let s of [-1,1])for(let t of [-1,1]){const p=[12.62*s,1093.55,2+t*8.1];pole(p,-.2,8.86,.081,gray,10);for(let j=0;j<5;j++)pole(p,.64+j*1.73,.71+j*1.73,.096,steel)}
 }
 if(is('lake')){
  for(const [x,z] of [[-53,-9],[-71,-35],[-47,-31]])for(let sign of [-1,1])for(let side of [-1,1]){
   let u=x+sign*2.54,w=z+side*2.07,p=[u,g(u,w),w];
   pole(p,-.08,.16,.025,steel);alloy.rod(delta(p,0,.12,0),[x+sign*.73,g(x,z)+1.36,z+side*.74],.009,0xdbb15e,.009,4)
  }
 }
 if(is('light','cove','panorama','chief')){
  for(const f of (is('light')?[.25,.58,.78]:is('panorama')?[.3,.7]:[.42,.8])){
   let [x,,z]=pos(L*f,(is('cove','chief')?-1:1)*(width(L*f)+.5)),y=g(x,z);
   if(y<waterY+.24)continue;
   if(is('chief','panorama')){
     let r=.275;
     for(let k=0;k<5;k++){granite(rock,x+R(-.034,.034),y,z,r,r*.41,r*.74,pick([0x877864,0x847e73,0x746f62]));y+=r*.63;r*=.77}
   }else{
    cedar.rod([x,y-.22,z],[x,y+1.04,z],.07,0x764928,.067,8,true);
    pole([x,y,z],.88,.962,.071,is('light')?0xc4512b:0x218078);pole([x,y,z],.962,.978,.071,cream);
   }
  }
 }
 if(is('porteau','wedge')&&camp?.spot){
   const [x,z]=camp.spot;
   for(let j=0;j<11;j++){
    const a=TAU*j/11,xx=x+4.1+.39*cos(a),zz=z+2+.39*sin(a);
    let y=g(xx,zz);if(y>waterY)granite(rock,xx,y,zz,.14,.102,.12,0x746d62);
   }
   const px=x+3,pz=z+1.8,y=g(px,pz);
   for(let j=0;j<6;j++){
    let a=y+.113+Math.floor(j/3)*.173,b=pz+(j%3)*.207;
    cedar.rod([px-.43,a,b],[px+.43,a,b],.104,0x70492e,.097,9,true);
    for(let k of [-1,1])cedar.rod([px+.431*k,a,b],[px+.435*k,a,b],.079,0xc5915b,.081,9,true)
   }
 }
 if(is('wreck','joffre','bay','brandywine')){
  for(let i=0;i<17;i++){
   const s=R(2,L-1),w=pick([-1,1])*(width(s)+R(1.27,5.11)),p=pos(s,w),r=R(.047,.16),l=R(.62,1.89),end=pos(min(L,s+l),w+R(-.59,.59));
   if(is('brandywine')&&Math.max(p[2],end[2])>1)continue;
   p[1]=g(p[0],p[2])+r*.43;end[1]=g(end[0],end[2])+r*.41;
   if(min(p[1],end[1])<waterY+.1)continue;
   cedar.rod(p,end,r,is('bay','joffre')?0xa3876b:0x513d2c,r*.83,9,true);
   for(let k=0;k<3;k++){let m=R(.16,.82),q=p.map((n,i)=>mix(n,end[i],m));cedar.rod(q,delta(q,R(-.31,.34),r*R(1.4,2.73),R(-.14,.27)),r*.38,0x755641,r*.19,6,true)}
  }
 }
 alloy.bake(decor,mat(U,'HARDWARE',true));cedar.bake(decor,mat(U,'CEDAR',true));herb.bake(decor,mat(U,'BOTANIC',true));rock.bake(decor,mat(U,'STONE',true));chips.bake(decor,mat(U,'GRAVEL',true));seed=saved;
}


// Additional scene data is decoded once per visit. Distances are in horizontal metres.
// East is +X, north is -Z. The vertical coordinate in this module is the source height.
const unpack=async b64=>{
 if(!b64)return null;
 const a=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
 const stream=new Blob([a]).stream().pipeThrough(new DecompressionStream("deflate"));
 return new Int16Array(await new Response(stream).arrayBuffer())
};
async function visit(d,U,gl){
 const [bare,top]=await Promise.all([unpack(d.dem),unpack(d.top)]);
 const {sz,sx,sy,ux,uy,len:L,coarse,id}=d;
 const has=k=>id===k,one=(...k)=>k.includes(id);
 const village=has('steveston')?stevestonLayout():null;
 const waterY=d.water??(has('lynn')?87:0);
 const forest=one('golden','lynn','cove','light','joffre','lake','grouse','cypress','porteau','brandywine','chief','wreck');
 const glacier=one('lake','joffre','panorama','wedge');
 const town=one('bay','market','steveston','whiterock'), alpine=one('grouse','cypress');
 const texName=has('market')?'TOWN':'PATH';
 const scene=new T.Scene(), animations=[],decor=new T.Group();scene.add(decor);
 const solids=new Batch(),stone=new Batch(),logs=new Batch(),leaves=new Batch(),fronds=new Batch(),trail=new Batch();
 const toVert=(x,y,z)=>[x,y,z];
 let camp=null,boardHeight=null;
 function at(x,z,source=bare){
  if(!source)return NaN;
  let a=x/sx+ux,b=z/sy+uy,i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j;
  if(i<0||j<0||i>=sz-1||j>=sz-1)return NaN;
  let sum=0,w=0;
  for(let row=0;row<=1;row++)for(let col=0;col<=1;col++){
    let k=source[(j+row)*sz+i+col],m=(row?g:1-g)*(col?f:1-f);
    if(k!==-32768){sum+=m*k;w+=m}
  }
  return w>.025?d.offset+sum/(d.quant*w):NaN
 }
 if(isPacific(id))return visitPacific({d,gl,U,at,bare,top,scene,decor,animations});
 if(id==='downtown')return visitDowntown({d,gl,U,at,bare,top,scene,decor,animations});
 // Grade the two lanes on a common longitudinal profile. Only the display
 // mesh changes here. Raw survey samples remain available via at().
 const avenue=has('bay')?Array.from({length:89},(_,i)=>{
   const z=i*3-192;
   const level=q=>{const h=at(50,q);return Number.isFinite(h)?h:waterY;};
   return (level(z-4)+2*level(z)+level(z+4))*.25-.13;
 }):null;
 const ground=(x,z)=>{
  const h=at(x,z);
  if(Number.isFinite(h)){
    if(avenue&&x>41&&x<60&&z>-186&&z<64){
      const t=(z+192)/3,j=Math.floor(t),y=mix(avenue[j],avenue[j+1],t-j);
      const blend=ease(41,45,x)*(1-ease(56,60,x))*ease(-186,-171,z)*(1-ease(49,64,z));
      return mix(h,y,blend);
    }
    if(has('wedge')){
     const distToPad=Math.hypot((x+45)/1.42,z-206);
     if(distToPad<11)return mix(at(-45,206),h,ease(5.38,11,distToPad));
    }
    return h;
   }
  if(has('market')&&z> -38&&x>-123&&x<45)return 3.66;
  return waterY-2
 };
 const knots=d.points.map(([x,n])=>[x,-n]),dist=[0];
 for(let i=1;i<knots.length;i++)dist.push(dist[i-1]+Math.hypot(knots[i][0]-knots[i-1][0],knots[i][1]-knots[i-1][1]));
 const plan=s=>{
   s=clamp(s,0,L);let k=1;while(k<dist.length-1&&dist[k]<s)k++;
   const u=clamp((s-dist[k-1])/(dist[k]-dist[k-1]));
   return [mix(knots[k-1][0],knots[k][0],u),mix(knots[k-1][1],knots[k][1],u)]
 };
 const head=(s,w=5)=>{let a=plan(s-w),b=plan(s+w);return atan2(b[0]-a[0],a[1]-b[1])};
 const spanStart=dist[1],spanEnd=dist[2],sag=a=>mix(151.95,143.67,a)-4.25*sin(PI*a);
 function height(s){
   if(has('lynn')){
    if(s>=spanStart&&s<=spanEnd)return sag((s-spanStart)/(spanEnd-spanStart));
    if(s<spanStart)return mix(151.67,151.95,s/spanStart);
    return mix(143.67,145.51,(s-spanEnd)/(L-spanEnd));
   }
   if(has('whiterock'))return pierHeight(plan(s)[1]);
   if(village)return village.level(...plan(s));
   if(has('market'))return 4.13;
   const [x,z]=plan(s);return ground(x,z)+.09
 }
 function pos(s,off=0,extra=0){
    const [x,z]=plan(s),h=head(s,2);return [x+off*cos(h),height(s)+extra,z+sin(h)*off]
 }
 function width(s){
   if(has('lynn'))return s<spanStart||s>spanEnd?1.18:.8;
   return has('panorama')?.74:has('market')?2.3:has('bay')?1.8:has('cypress')?1.44:has('cove')?.72:.93
 }
 function roadDistance(x,z){
  let best=1e7;
  for(let i=1;i<knots.length;i++){
    let a=knots[i-1],b=knots[i],dx=b[0]-a[0],dz=b[1]-a[1];
    let s=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));
    best=min(best,(x-a[0]-dx*s)**2+(z-a[1]-dz*s)**2)
  }
  return Math.sqrt(best)
 }
 const viewCenter=pos(L*.5);
 siteSetup(U,d,waterY,knots,viewCenter[1]);
 if(has('golden'))U.trailPrint=uniform(forestPath(pos,L));
 const landscape=new Batch(),boards=new Batch();
 const rawBase=typeof location!=='undefined'&&location.search.includes('base=1');
 // Only the display mesh receives the small surface roughness. Sample
 // this same mesh to seat the boulders, right down to water level.
 const rocky=!rawBase&&one('panorama','chief','wedge'),moraine=rocky&&has('wedge');
 const surfaceVertex=(x,z)=>{
   const y=ground(x,z);
   if(!rocky)return y;
   let mr=ease(1.2,4.5,roadDistance(x,z));
   if(moraine){
     mr*=ease(5.4,9.2,Math.hypot((x+45)/1.42,z-206));
     if(y<waterY+1)mr*=1.63*ease(-.79,-.36,y-waterY);
   }
   return y+mr*((noise(x*.22,z*.22)-.5)*.38+(noise(x*.67+5,z*.67)-.5)*.14)
 };
 function surfaceAt(x,z){
   const i=Math.floor(x*.5)*2,j=Math.floor(z*.5)*2,u=(x-i)*.5,v=(z-j)*.5;
   const b=surfaceVertex(i+2,j),c=surfaceVertex(i,j+2);
   return u+v<1?surfaceVertex(i,j)*(1-u-v)+b*u+c*v:surfaceVertex(i+2,j+2)*(u+v-1)+b*(1-v)+c*(1-u)
 }
 const append=(x,z,y,far)=>{
   const h=ground(x+.95,z)-ground(x-.95,z),k=ground(x,z+.95)-ground(x,z-.95);
   const slope=1/Math.sqrt(1+.25*(h*h+k*k));
   let shadeN=clamp(.84+slope*.19+.19*(k-h*.74)*slope,.44,1.36)*(.88+.22*noise(x*.11,z*.11));
   let color=blend(0x425b33,0x859652,noise(x*.032,z*.032));
   if(has('golden'))color=y<waterY+6.8?0x887f6f:blend(0x3e4629,0x707548,noise(x*.094,z*.077));
   if(has('cove')&&x<15&&x>-34&&z>-39&&z<42)color=blend(0x746a5d,0xac9b77,noise(x*.08,z*.08));
   if(has('light')&&y<20)color=blend(0x72736a,0xaf976f,noise(x*.09,z*.09));
   if(town)color=has('bay')?(x<42&&z<62?blend(0xae9470,0xe7c993,noise(x*.051,z*.041)):0x849353):0xae9a7b;
   if(has('cypress')&&y>=423&&y<=431&&z>-26&&z<68&&roadDistance(x,z)<6.5)color=0x78776c;
   if(glacier&&y-waterY<2.8)color=0x968772;
   if(has('lynn')&&y<113)color=0x57645b;
   if(has('panorama')&&!rawBase){
     const n=noise(x*.065,z*.065),n2=noise(x*.019+3,z*.021),hollow=noise(x*.014+7,z*.014),r=Math.hypot(x,z);
     if(far){
       if(y<waterY+8)color=0x8d836f;
       else if(y<1765)color=blend(0x0c1b12,0x16291d,n2);
       else if(r<1400){
         color=blend(0x7d644b,0xaa8b66,n2);
         if(slope<.82)color=blend(color,0x433a31,clamp((.85-slope)*4.));
         if(hollow>.62&&slope>.88)color=blend(color,0x44522d,clamp((hollow-.62)*3.5));
         if(y<1870)color=blend(color,0x14261a,ease(1870,1765,y));
       }else{
         const crag=blend(0x161f2b,0x2a3644,n2);
         const screeCol=blend(0x433f3b,0x5e554b,n2);
         color=blend(screeCol,crag,clamp((.88-slope)*3.2+.35));
         const snowLine=y+(slope-.52)*300+n2*160+(z>2000?90:0);
         const snowK=ease(1940,2110,snowLine);
         color=blend(color,blend(0xb8d2e6,0xf2f7fc,ease(2010,2210,snowLine)),snowK);
         color=blend(color,0x56708c,clamp((r-7500)/18000,0,.28));
       }
     }else{
       color=blend(0x7d644b,0xa88a64,n);
       if(slope<.83)color=blend(color,0x433a31,clamp((.85-slope)*4.4));
       if(hollow>.62&&slope>.88)color=blend(color,0x44522d,clamp((hollow-.62)*3.8));
       if(noise(x*.023+11,z*.021)>.78&&k>0)color=blend(color,0xeef4f8,clamp((noise(x*.023+11,z*.021)-.78)*11));
       if(y<1895)color=blend(color,0x203425,ease(1895,1790,y));
     }
   }
   if(has('porteau')&&!rawBase){
     const n=noise(x*.06,z*.06);
     if(far)color=y<10?blend(0x706c64,0x8a8376,n):y<520?blend(0x162b1f,0x274030,n):blend(0x404850,0x64707c,n);
     else color=y<4?blend(0x6e6a62,0x948d80,n):blend(0x3a492e,0x58663f,n);
   }
   if(has('brandywine')&&!rawBase){
     const n=noise(x*.06,z*.06),r=Math.hypot(x,z);
     if(far)color=y<435?blend(0x1a1e22,0x30363c,n):y<1450?blend(0x182b1e,0x273d2b,n):blend(0x3d4752,0xe6eff5,ease(1650,2050,y));
     else color=slope<.78?blend(0x23262a,0x3d4147,n):blend(0x2d3f26,0x495b35,n);
   }
   if(has('chief')&&!rawBase){
     const n=noise(x*.05,z*.05),r=Math.hypot(x,z);
     if(far)color=y<12?blend(0x6b7f76,0x8e9d8d,n):y<680?blend(0x1b2e23,0x2b4031,n):blend(0x3a4652,0x738496,clamp((r-5000)/16000,0,.45));
     else color=blend(0x7e8388,0xb4b8ba,clamp(slope*.9+.1*n));
   }
   if(has('wedge')&&!rawBase){
     const n=noise(x*.06,z*.06),r=Math.hypot(x,z);
     if(far){
       if(y<waterY+6)color=0x5c5b59;
       else{
         const rock=blend(0x1c232d,0x3d444d,n);
         const snowL=y+(slope-.56)*280+n*170;
         color=blend(rock,blend(0xb9d3e6,0xf2f7fc,ease(2140,2420,snowL)),ease(2020,2240,snowL));
         color=blend(color,0x546a82,clamp((r-5500)/15000,0,.28));
       }
     }else color=y<waterY+3?blend(0x6b6a67,0x8e8b85,n):blend(0x555654,0x7c7a74,n);
   }
   if(has('wreck')&&!rawBase){
     const n=noise(x*.07,z*.07);
     color=y<waterY+2?blend(0x4b4840,0x6d695e,n):blend(0x1d331d,0x374c28,n);
   }
   if(slope<.72)color=blend(color,0x716d61,clamp((.77-slope)*2.6));
   if(far&&coarse&&(rawBase||!one('panorama','wedge','chief','porteau'))){
     const a=glacier?1570:1330;
     color=blend(0x274b42,0x6d837d,ease(a-270,a+260,y));
     color=blend(color,0x73777a,ease(a,a+280,y));
     color=blend(color,0xeffaff,ease(a+290,a+520,y+(slope-.6)*235+noise(x*.01,z*.01)*94))
   }
   return landscape.point([x,y,z],shade(color,shadeN))
 };
 const glacialLake=!rawBase&&one('lake','joffre');
 const range=has("wedge")?240:glacialLake?180:coarse?184:199,step=coarse?2:1;
 const ridgeGrid=glacialLake?await unpack(lakePeaks[id]):null;
 function rimHeight(x,z){
   const {size,step,quant}=lakePeaks;
   const k=(size-1)/2;
   const q=(i,j)=>ridgeGrid[(k+j)*size+k+i]/quant;
   const a=x/step,b=z/step;
   if(Number.isInteger(a))return mix(q(a,Math.floor(b)),q(a,Math.ceil(b)),b-Math.floor(b));
   return mix(q(Math.floor(a),b),q(Math.ceil(a),b),a-Math.floor(a))
 }
 let rowLen=range*2/step+1;
 function addGrid(x0,x1,z0,z1,k,far){
   const stride=Math.floor((x1-x0)/k)+1;
   for(let j=z0;j<=z1;j+=k)for(let i=x0;i<=x1;i+=k){
    let y=far?ground(i,j):surfaceVertex(i,j);
    if(glacialLake){
      // Join the 2, 30 and 90 m meshes on shared boundaries. The colour
      // reference and far ridges leave the local DEM samples intact.
      if(far&&(abs(i)===2700||abs(j)===3870))y=rimHeight(i,j);
      if(!far){
        if(abs(i)===range){
          const z=Math.floor(j/30)*30;y=mix(ground(i,z),ground(i,z+30),(j-z)/30)
        }else if(abs(j)===range){
          const x=Math.floor(i/30)*30;y=mix(ground(x,j),ground(x+30,j),(i-x)/30)
        }
      }
    }
    if(!far&&moraine){
      // Stitch the dense shoreline to the 32 m ring. Its old overlap
      // filled parts of the lake with large triangles at the splice.
      if(i===x0||i===x1){
        const z=Math.floor(j/32)*32;y=mix(ground(i,z),ground(i,z+32),(j-z)/32)
      }else if(j===z0||j===z1){
        const x=Math.floor(i/32)*32;y=mix(ground(x,j),ground(x+32,j),(i-x)/32)
      }
    }
    const ii=append(i,j,y,far);
    if(i===x0||j===z0)continue;
    if(far&&(moraine?abs(i-k/2)<352&&j-k/2> -96&&j-k/2<512:
       abs(i-k/2)<(has('wedge')?224:168)&&abs(j-k/2)<(has('wedge')?224:168)))continue;
    const a=ii-stride-1,b=a+1,c=ii-1;
    if(has('lynn')||max(y,landscape.vertices[a*3+1],landscape.vertices[b*3+1],landscape.vertices[c*3+1])>=waterY-.48)
      landscape.ix.push(a,c,b,c,ii,b)
   }
 }
 seed=19871+d.zh.length*307;
 if(moraine)addGrid(-352,352,-96,512,2,false);
 else if(village)addGrid(-204,310,-281,216,1,false);
 else addGrid(-range,range,-range,range,step,false);
 let farRelief=null;
 if(coarse){
   if(has('panorama')){
     addGrid(-4224,4224,-6400,6400,32,true);
     const hz=await loadPanoramaHorizon();
     const hs=hz.sz,hst=hz.step,hh=(hs-1)/2,baseI=landscape.vertices.length/3;
     farRelief={...hz,baseI};
     const sampleH=(px,pz)=>{
       const fx=clamp(px/hst+hh,0,hs-1.001),fz=clamp(pz/hst+hh,0,hs-1.001);
       const ix=Math.floor(fx),iz=Math.floor(fz),dx=fx-ix,dz=fz-iz,z=hz.z;
       const v=(1-dx)*(1-dz)*z[iz*hs+ix]+dx*(1-dz)*z[iz*hs+ix+1]+(1-dx)*dz*z[(iz+1)*hs+ix]+dx*dz*z[(iz+1)*hs+ix+1];
       return hz.offset+v/hz.quant;
     };
     for(let j=0;j<hs;j++)for(let i=0;i<hs;i++){
       const px=(i-hh)*hst,pz=(j-hh)*hst;
       const inner=abs(px)<4350&&abs(pz)<6550;
       const yy=hz.offset+hz.z[j*hs+i]/hz.quant-(inner?24:0);
       const gx=(sampleH(px+hst,pz)-sampleH(px-hst,pz))/(2*hst),gz=(sampleH(px,pz+hst)-sampleH(px,pz-hst))/(2*hst);
       const sl=1/Math.sqrt(1+gx*gx+gz*gz),n2=noise(px*.003+3,pz*.003),r=Math.hypot(px,pz);
       let c=blend(0x274b42,0x6d837d,ease(1300,1830,yy));
       if(rawBase){c=blend(c,0x73777a,ease(1570,1850,yy));c=blend(c,0xeffaff,ease(1860,2090,yy+(sl-.6)*235+n2*94));}
       else if(yy<1765)c=blend(0x0c1b12,0x16291d,n2);
       else{
         c=blend(blend(0x3a3836,0x524c44,n2),blend(0x151e2a,0x293545,n2),clamp((.90-sl)*3.5+.42));
         const snowL=yy+(sl-.52)*340+n2*210+(pz>2000?110:0);
         c=blend(c,blend(0xb5d0e4,0xf2f7fc,ease(2000,2210,snowL)),ease(1880,2060,snowL));
         c=blend(c,0x56708c,clamp((r-7500)/18000,0,.30));
       }
       landscape.point([px,yy,pz],shade(c,clamp(.78+sl*.22+.18*(gz-gx*.6)*sl,.48,1.28)));
       if(!i||!j)continue;
       if(abs(px-hst*.5)<4040&&abs(pz-hst*.5)<6240)continue;
       const ii=baseI+j*hs+i,a=ii-hs-1,b=a+1,cc=ii-1;
       landscape.ix.push(a,cc,b,cc,ii,b);
     }
   }else if(one('porteau','brandywine','chief','wedge')){
     const hz=await loadNewHorizon(id);
     const midR=2464;
     addGrid(-midR,midR,-midR,midR,32,true);
     if(hz){
       const hs=hz.sz,hst=hz.step,hh=(hs-1)/2,baseI=landscape.vertices.length/3;
       farRelief={...hz,baseI};
       for(let j=0;j<hs;j++)for(let i=0;i<hs;i++){
         const px=(i-hh)*hst,pz=(j-hh)*hst;
         const inner=abs(px)<midR+190&&abs(pz)<midR+190;
         const yy=hz.offset+hz.z[j*hs+i]/hz.quant-(inner?24:0);
         const n2=noise(px*.003+5,pz*.003),r=Math.hypot(px,pz);
         let c=blend(0x274b42,0x6d837d,ease(400,1500,yy));
         if(!rawBase){
           if(has('porteau')||has('chief'))c=yy<650?blend(0x13261b,0x223828,n2):blend(blend(0x2d3845,0x4d5966,n2),0xebf2f7,ease(1550,1880,yy));
           else if(has('wedge'))c=blend(blend(0x1c242e,0x343f4c,n2),0xf1f6fb,ease(2020,2320,yy+n2*160));
           else c=yy<1450?blend(0x14261a,0x253b29,n2):blend(blend(0x3a424b,0x58626b,n2),0xecf3f8,ease(1750,2100,yy+n2*140));
           c=blend(c,0x5b738c,clamp((r-6000)/16000,0,.32));
         }
         landscape.point([px,yy,pz],shade(c,clamp(.82+.18*n2,.55,1.22)));
         if(!i||!j||abs(px-hst*.5)<midR-220&&abs(pz-hst*.5)<midR-220)continue;
         const ii=baseI+j*hs+i,a=ii-hs-1,b=a+1,cc=ii-1;
         landscape.ix.push(a,cc,b,cc,ii,b);
       }
     }
   }else if(glacialLake){
     addGrid(-2700,2700,-3870,3870,30,true);
     const {size,step,quant}=lakePeaks,k=(size-1)/2;
     farRelief={baseI:landscape.vertices.length/3,sz:size,z:ridgeGrid,offset:0,step,quant};
     for(let j=0;j<size;j++)for(let i=0;i<size;i++){
       const x=(i-k)*step,z=(j-k)*step;
       const h=ridgeGrid[j*size+i]/quant;
       const ii=landscape.point([x,h,z],0x454d54);
       if(!i||!j||(abs(x-step*.5)<2700&&abs(z-step*.5)<3870))continue;
       const a=ii-size-1,b=a+1,c=ii-1;
       landscape.ix.push(a,c,b,c,ii,b)
     }
   }else addGrid(-2700,2700,-3900,3900,30,true);
 }
 const mountain=!rawBase&&mountainSites.includes(id);
 const geom=landscape.bake(scene,mountain?rangeMaterial(U,id):mat(U,'EARTH',true));
 geom.geometry.computeVertexNormals();
 if(mountain)mountainLighting(geom.geometry,d,at,farRelief);
 const groundMat=geom.material;
 const skybox=sky(U,!glacialLake&&!one('golden','cove','whiterock','steveston','lynn','cypress','panorama','porteau','brandywine','chief','wedge'));skybox.frustumCulled=false;skybox.renderOrder=-100;scene.add(skybox);
 const beachSeats=[];
 if(has('bay')){
   U.bayGlow=uniform(Array.from({length:6},()=>new T.Vector4()));
   U.bayLamps=uniform([[28.36,-36.07],[22.18,-25.64],[17.65,-21.16],[24.33,-42.77]].map(([x,z])=>v(x,surfaceAt(x,z)+.197,z)));
 }
 const lakeWater=createSiteWater(U,waterY,{d,ground});lakeWater.renderOrder=10;scene.add(lakeWater);
 if(has('lynn'))lakeWater.visible=false;
 const trailColor=has('golden')?0x927959:has('panorama')?0x958a78:has('cypress')?0xada899:has('bay')?0xbfb299:has('cove')?0xab9070:0xc09e72;
 const board=one('market','lynn');
 // Place the visible path just above the measured mesh. The map continues to use the original surface.
 const pathPoints=[];
 for(let s=0;s<L+.49;s+=.5)pathPoints.push(pos(min(L,s)));
 const basePath=(s,w,dy=0)=>{
   let p=pos(s,w,dy);
   if(!board)p[1]=max(p[1],ground(p[0],p[2])+.055+dy);
   return p
 };
 if(!one('steveston','whiterock','golden'))for(let s=0;s<L;s+=.5){
   let q=min(L,s+.5),w=width(s),w2=width(q);
   if(board){
    let a=pos(s),b=pos(q),c=shade(has('market')?0xaa7950:0x796652,R(.83,1.22));
    const g=(s,w,y=0)=>pos(s,w,y),k=q-.009;
    boards.quad(g(s,-w),g(s,w),g(k,w2),g(k,-w2),c,shade(c,.92));
    solids.quad(g(s,-w),g(s,w),g(s,w,-.13),g(s,-w,-.13),0x4b3224);
    for(let r of [-1,1])solids.quad(g(s,r*w),g(q,r*w2),g(q,r*w2,-.17),g(s,r*w,-.17),0x5f4735);
    if(has('market')&&s%3===0)for(const r of [-1,1])logs.rod(g(s,r*(w-.16),-4.2),g(s,r*(w-.16),.12),.19,0x564637,.17,7,true);
   }else{
    for(let k=-2;k<2;k++){
      let a=k*.5,b=(k+1)*.5;
      let color=shade(trailColor,.967+.053*noise(s*.24,a));
      const fx=(s,x,w)=>basePath(s,x*w*(one('bay','cypress')?1:.887+.213*noise(s*.92,x*2)));
      const i=trail.point(fx(s,a,w),color,a,s);
      trail.point(fx(s,b,w),color,b,s);trail.point(fx(q,b,w2),color,b,q);trail.point(fx(q,a,w2),color,a,q);
      trail.ix.push(i,i+1,i+2,i,i+2,i+3);
      if(!one('bay','cypress')&&(k===-2||k===1)){
        const edge=k===-2?-1:1,P=fx(s,edge,w),Q=fx(q,edge,w2);
        const foot=(s,w)=>{let r=pos(s,w*edge*1.17);r[1]=min(r[1]-.12,ground(r[0],r[2])-.11);return r};
        const n=trail.point(P,color,edge,s);trail.point(Q,color,edge,q);
        trail.point(foot(q,w2),shade(color,.53),edge,q);trail.point(foot(s,w),shade(color,.53),edge,s);
        trail.ix.push(n,n+1,n+2,n,n+2,n+3)
      }
    }
    if(has('bay')||has('cypress'))for(let r of [-1,1])solids.quad(basePath(s,r*w,.02),basePath(q,r*w2,.02),basePath(q,r*(w2-.08),.02),basePath(s,r*(w-.08),.02),0xe9d7ba)
   }
 }
 const rail=(a,b,side,w,high,bridge=false)=>{
  const p=(s,h)=>pos(s,w*side,h);
  for(let s=a;s<b-.01;s+=1.6){
    let q=min(b,s+1.6),color=bridge?0x334349:0x715139;
    logs.rod(p(s,-.1),p(s,high),bridge?.029:.072,color,bridge?.027:.074,6);
    if(!bridge)logs.rod(p(s,high),p(q,high),.073,0x946d43);
    if(bridge){
     let cable=t=>high+.12+3.4*(2*(t-a)/(b-a)-1)**2;
     solids.rod(p(s,cable(s)),p(q,cable(q)),.032,0x414a47);
     solids.rod(p(s,0),p(s,cable(s)),.011,0x404d50,.009,5);
     solids.rod(p(s,-.12),p(q,-.12),.084,0x26383a);
    }else logs.rod(p(s,.49),p(q,.49),.042,0x695139)
  }
 };

 
 const capsule=(g,x,y,z,r,h,color,n=10)=>g.rod([x,y,z],[x,y+h,z],r,color,r,n,true);
 const hold=(x,y,z,w,h,l,col,angle=0)=>solids.box(x,y,z,w,h,l,col,angle);
 const outlierTrees=[];
 function firTree(x,y,z,h,detail){outlierTrees.push([x,y,z,h,detail])}
 const treeOK=(x,z,y)=>{
  if(town||!Number.isFinite(y)||y<=waterY+1.35||roadDistance(x,z)<3.9)return false;
  if(has('golden')&&(Math.hypot(x+63,z+52)<8||y<waterY+6.61||x>123&&z>21&&z<104))return false;
  if(has('lynn')&&(y<110||roadDistance(x,z)<6.1))return false;
  if(has('cove')&&(roadDistance(x,z)<5.4||(z> -34&&abs(x)<18)||(z>12&&abs(x)<38)))return false;
  if(has('light')&&(y<9||z> -47&&x<14||z> -21))return false;
  if(has('grouse')&&(skyrideCorridor(x,z)||Math.hypot(x,z)<31))return false;
  if(has('cypress')&&z>Math.max(-10,x*.6+10)&&x>-94&&x<97)return false;
  if(glacier&&y<waterY+2.35)return false;
  if(has('joffre')&&z< -100&&x<45&&x> -90)return false;
  if(has('lake')&&x> -87&&z<48&&z> -66)return false;
  if(has('panorama')&&y>1880)return false;
  if(has('porteau')&&(roadDistance(x,z)<11||x<14&&z> -40&&z<30))return false;
  if(has('brandywine')&&z>2&&z<155&&Math.hypot(x-5,Math.max(0,z-64))<84)return false;
  if(has('chief')&&(x<10&&Math.abs(z)<30||y<450))return false;
  if(has('wedge')&&(y>1910||Math.hypot(x+44,z-205)<24))return false;
  if(has('wreck')&&(roadDistance(x,z)<7.5))return false;
  return true
 };
 if(!rocky&&!one('steveston','whiterock','golden'))siteRocks({stone,d,ground,pos,roadDistance,width,waterY,L,glacier,has,one});
 const towers=[],lodges=[],sailboats=[];
 function hut(x,z,w,l,h,tile=0x763d31,wall=0xb28a61,base=null){
  const y=base??ground(x,z),e=y+h;lodges.push({x,z,w,l,h,e});
  hold(x,y+(h-1)*.5,z,w,h+1,l,wall);
  for(let a of [-1,1]){
    solids.quad([x+a*(w*.5+.6),e-.3,z-l*.55],[x+a*(w*.5+.6),e-.3,z+l*.55],[x,e+w*.24,z+l*.55],[x,e+w*.24,z-l*.55],shade(tile,a>0?1.21:.78));
    solids.tri([x-w*.5,e,z+a*l*.5],[x+w*.5,e,z+a*l*.5],[x,e+w*.24,z+a*l*.5],wall)
    for(let j=0;j<4;j++)hold(x+(j-1.5)*w*.22,e-h*.44,z+a*(l*.5+.04),w*.17,h*.5,.12,0x264557)
    for(let j=0;j<5;j++)hold(x+a*(w*.5+.04),e-h*.44,z+(j-2)*l*.18,.12,h*.53,l*.13,0x385668)
  }
  hold(x,e-.22,z,w+.5,.33,l+.5,0xe1dbc4);
 }
 function skyline(cx,cz,w,scale,y0=1){
  for(let i=0;i<187;i++){
   const x=cx+R(-w,w),z=cz+R(-.38,.38)*w;
   const rawHeight=R(11,85)*scale,b=R(8,26)*scale,color=pick([0x6e8899,0x536d78,0x7c9289,0xb1afa4,0x94aab0,0x788388]);
   if(one('cypress','bay','market'))continue;
   const h=rawHeight;
   towers.push({x,z,h,b,scale,y0,color});hold(x,y0+h*.5,z,b,h,b*.8,color);
   for(let a=2;a<h/scale;a+=5)hold(x,y0+a*scale,z,b+.15*scale,scale*.94,b*.8+.1*scale,0xbcd4d2)
  }
 }
 function beacon(x,y,z,size,color){
   const mesh=new T.Mesh(new T.SphereGeometry(size,12,8),new T.MeshBasicMaterial({color}));
   mesh.position.set(x,y,z);decor.add(mesh);return mesh
 }
 const atWater=has('cove')?172:0;
 let moving=null;
 const getSeed=()=>seed,setSeed=s=>{seed=s},setMoving=m=>{moving=m};
 if(has('lynn')){
  for(let side of [-1,1]){
    rail(spanStart,spanEnd,side,.77,1.15,true);
    rail(0,spanStart,side,1.12,1.02);rail(spanEnd,L,side,1.12,1.02)
  }
  await upgradeLynn({decor,U,ground,pos,head,rail,spanStart,spanEnd,L,solids,logs,canyonRiver,T,mat,Batch,getSeed,setSeed,mix,sin,PI});
  const path=[[-110,-89,109],[-95,-52,105],[-47,-25,100],[-20,-22,99.6],[-11,-16,95.7],[-5,-7,91.8],[1,0,91.75],[5,17,91.55],[18,30,90.36],[38,36,89.97],[68,51,88.71],[78,77,88.5],[91,88,88.2],[102,105,86.7],[109,116,86.5],[123,132,86.1],[131,150,84],[132,171,83.5],[130,191,81.7]];
   lynnWalls({U,geom,decor,ground,roadDistance,Batch,T});
   lynnWire({spanStart,spanEnd,pos,decor,U,T,Batch});
  decor.add(canyonRiver(U,path,ground));
 }
 if(has('light')){
  upgradeLight({decor,U,ground,solids,stone,leaves,firTree,animations,beacon,hut,hold,capsule,T,mat,Batch,getSeed,setSeed,R});
 }
 function mount(batch){
   return batch.bake(decor,mat(U,'OBJECT',true))
 }
 function ferry(){
   const b=new Batch();
   b.rod([0,0,-3.6],[0,0,3.6],.85,0x203952,.85,8,true);
   b.box(0,.42,0,2.65,.66,6.95,0xc62121);b.box(0,.93,0,2.56,.38,6.62,0xf3cf72);
   b.box(0,1.85,0,2.46,1.6,6.25,0x214e61);
   for(let j=-3;j<=3;j++)b.box(0,1.85,j,2.51,1.7,.135,0xecc06b)
   b.box(0,2.71,0,2.77,.25,6.98,0x166575);
   for(let j=0;j<6;j++)b.box(0,.63,(j-2.5)*1.16,2.68,.48,1.15,[0x1065a0,0x3ea198,0xeac149,0xec772a,0xc23328,0x724577][j]);
   return mount(b)
 }
 function sail(x,z,r){
    const b=new Batch();b.box(0,.55,0,2.15,.91,7.6,0xf2f2df);b.box(0,.8,0,2.23,.14,7.7,0x733e36);
    b.rod([0,0,0],[0,11,0],.055,0x564e41);
    b.tri([0,10.92,.2],[0,1.66,.2],[0,1.57,3.3],0xfff4da,0xd1d4c3,0xfff6e8);b.tri([0,9.31,-.12],[0,1.3,-.24],[0,.98,-3.46],0xffffff,0xd1d4c3,0xdbd9cb);
    b.tri([0,8.31,-.1],[0,7.1,-1.02],[0,7.1,-.12],0xcc5840);
    const a=mount(b);sailboats.push(a);a.position.set(x,waterY,z);a.rotation.y=r;animations.push(t=>a.rotation.z=.05*sin(t+r))
 }
 if(has('market')){
   const mdl=await loadMarketModels(T);
   // Preserve the random sequence for the market stalls and skyline.
   const hallRoofCols=[];
   for(let j=0;j<4;j++){
     const rc=pick([0x516e63,0x2a655a,0x3c6762]);
     hallRoofCols.push(rc);
     hut(-80+j*22,-14+j*1.5,19,25,7.75,rc,0xa14d34,3.6);
   }
   for(let j=0;j<7;j++){
     let x=-83+j*10,z=-29;
     const c=pick([0xde663c,0xe2a633,0xdae0d3,0x31856d]);
     if(j===2||j===3){
       // Detailed produce stands at the entrance are built with the gable.
       // Consume the old scatter samples to keep the ferry and trees fixed.
       for(let k=0;k<30;k++){R(-2,2);R(-.51,.5);R(0,1)}
       continue;
     }
     hold(x,4.8,z,5,1.5,1.5,0x875439);
     for(let k=-1;k<=1;k+=2)capsule(logs,x+k*2.24,4,z,.08,3.1,0x755138);
     for(let k=0;k<12;k++)hold(x-2.7+k*.49,7.1,z,.5,.21,3.6,k%2?c:0xf7e7be);
     for(let k=0;k<30;k++)hold(x+R(-2,2),5.74,z+R(-.51,.5),.26,.27,.26,pick([0xdd5628,0xc9d34c,0xf1b02a]));
   }
   for(let j=-5;j<6;j++){
     const x=j*19,z=-175+4*sin(j*4),i=j+5;
     const h=R(8,15);
     if(j===-2||j===3)continue;
     // Alternate the remaining gables with terraced podiums built
     // in the opposite-bank detail pass, preserving the surveyed towers.
     if(![-4,-1,0,2,5].includes(j))hut(x,z,15+2*cos(j*3),22+4*sin(j*2),h,
       [0x405651,0x754237,0x5e656b][i%3],[0xc6b399,0x935443,0xdcd4be,0x889394][i%4],1.47);
     for(const side of [-1,1]){
       hold(x+side*5,waterY,-160,1.1,2.7,1.1,0x433c32);
       hold(x+side*5,waterY+1.42,-160,1.16,.2,1.16,0xeee4cb);
     }
   }
   skyline(-20,-410,390,1.43);
   const sailZ=[];
   for(let j=0;j<7;j++)sailZ.push(-116+R(-6,6));

   // 2) Save PRNG seed so extra in-place architectural & Blender 3.6 details never shift plantHabitat!
   const savedSeed=seed;
   const archBatch=new Batch();

   // Enrich the 4 Public Market brick halls in-place (clerestory skylight monitors, stone plinths,
   // brick pilasters, north waterfront steel-and-glass canopy awnings)
   for(let j=0;j<4;j++){
     const hx=-80+j*22,hz=-14+j*1.5,hy=3.6,hw=19,hl=25,hh=7.75,he=hy+hh,hridge=he+hw*.24;
     const rc=hallRoofCols[j];
     hold(hx,hridge+.38,hz,4.2,1.15,17.4,0x8f432c);
     for(const a of [-1,1]){
       solids.quad([hx+a*2.45,hridge+.88,hz-9.1],[hx+a*2.45,hridge+.88,hz+9.1],[hx,hridge+1.52,hz+9.1],[hx,hridge+1.52,hz-9.1],shade(rc,a>0?1.18:.80));
       solids.tri([hx-2.1,hridge+.95,hz+a*8.7],[hx+2.1,hridge+.95,hz+a*8.7],[hx,hridge+1.52,hz+a*8.7],0x8f432c);
     }
     hold(hx,hy+.32,hz,hw+.36,.64,hl+.36,0x6d685f);
     for(let k=-2;k<=2;k++)for(const s of [-1,1])hold(hx+s*(hw*.5+.09),hy+hh*.48,hz+k*4.8,.22,hh*.94,.38,0x873b26);
     const nz=hz-hl*.5;
     hold(hx,hy+2.15,nz-.08,3.6,4.1,.22,0x2a4542);
     hold(hx,hy+4.42,nz-1.45,8.6,.18,2.75,0x2f4d49);
     hold(hx,hy+4.53,nz-1.45,8.3,.07,2.55,0x5f828a);
     for(const kx of [-3.6,0,3.6])solids.rod([hx+kx,hy+4.5,nz-2.65],[hx+kx,hy+6.15,nz-.05],.048,0x2b363a,.048,6);
   }
   // Blender 3.6 yellow wharf lattice crane & 3-pile timber mooring dolphins along boardwalk edge
   archBatch.addGeometry(mdl.wharf_crane,-46,4.13,-32.2,.28,.78,.78,.78);
   for(const [dx,dz] of [[-93,-25.5],[-69,-35.6],[-43,-39.2],[-17,-44.2],[-4,-55.5]])
     archBatch.addGeometry(mdl.dolphin_piles,dx,waterY,dz,R(0,TAU),.92,.92,.92);

   // Granville Bridge at EXACT x = 141 corridor: Blender 3.6 120m underslung steel arch-truss
   archBatch.addGeometry(mdl.granville_arch,141,33.52-1.57*.94,-96,0,22.2/25.7,.94,1.0);
   for(let j=0;j<7;j++){
     const bz=-206+72*j;
     if(j===1||j===2)continue;
     for(const sx of [-6.4,6.4])hold(141+sx,14.8,bz,3.2,30.4,4.2,0x8c8b80);
     hold(141,18.0,bz,16.0,2.2,3.6,0x7e7d73);
     hold(141,29.4,bz,19.8,2.2,4.8,0x8a897e);
     const z0=j===0?-242:j===3?-35.6:bz-36,z1=j===0?-156.4:bz+36;
     const spanLen=z1-z0,spanMid=(z0+z1)*.5;
     hold(141,32.25,spanMid,22,2.75,spanLen,0x59635f);
     for(const sx of [-8.2,0,8.2])hold(141+sx,30.35,spanMid,.85,1.35,spanLen,0x374b48);
   }

   // Continue Granville Bridge across the opposite seawall to the north landing.
   for(let i=0;i<8;i++){
     const z=-242-43*i,y=32.25-3.36*i;
     for(const side of [-1,1]){
       const x=141+side*10.98;
       solids.quad([x,y+1.375,z],[x,y-1.375,z],[x,y-4.735,z-43],[x,y-1.985,z-43],0x52645e);
       hold(141+side*6.4,y*.5-1.2,z-40,2.8,y-3,3.5,0x858681);
       solids.rod([x,y+2.49,z],[x,y-.87,z-43],.19,0x778580,.19,4);
       for(let k=0;k<6;k++)solids.rod([x,y+1.3-.56*k,z-k*43/6],[x,y+2.49-.56*k,z-k*43/6],.113,0x5e665f,.113,4)
     }
     solids.quad([130,y+1.375,z],[152,y+1.375,z],[152,y-1.985,z-43],[130,y-1.985,z-43],0x69716a);
     hold(141,y-5.2,z-39,19,1.52,4.2,0x636d69)
   }

   // Floating cedar marina dock + finger slips behind the 7 moored sailboats + mooring dolphins
   hold(82,waterY+.26,-123.5,44,.34,2.1,0x7a6048);
   for(let j=0;j<8;j++)hold(64.5+j*5,waterY+.24,-119.8,1.1,.30,5.6,0x6e553f);
   for(const dx of [60,82,104])archBatch.addGeometry(mdl.dolphin_piles,dx,waterY,-123.8,R(0,TAU),.85,.85,.85);

   archBatch.bake(decor,mat(U,'OBJECT',true));

   // Blender 3.6 beveled Aquabus on exact original path + 7 cambered-sail sailboats at exact sailZ
   const boatMat=mat(U,'OBJECT',true);
   moving=new T.Mesh(mdl.aquabus,boatMat);moving.userData.noBake=true;decor.add(moving);
   animations.push((t,s)=>{moving.position.set(-6+48*sin(t*.084),waterY+.07*sin(2*t),-88-12*cos(t*.084));moving.rotation.y=PI/2-.18*sin(t*.084)});
   for(let j=0;j<7;j++){
     const sb=new T.Mesh(mdl.sailboat,boatMat);sb.userData.noBake=true;
     const sx=66+j*5,sz=-116+.14*(sailZ[j]+116),sr=.08*sin(j*4);
     // Most boats in the marina are tied up with sails furled.
     if(j!==1&&j!==5){
       const hull=[0x2b4959,0xeadfcb,0x983e32][j%3];
       hold(sx,waterY+.28,sz,2.85,.82,9,hull);
       hold(sx,waterY+.77,sz,2.97,.19,9.2,0xece3d2);
       hold(sx,waterY+1.12,sz,2.24,.6,4,0xcac7b9);
       hold(sx,waterY+1.24,sz+2,1.94,.26,.1,0x253a41);
       const top=[sx,waterY+11+2*cos(j),sz];
       solids.rod([sx,waterY,sz],top,.068,0x989da0,.037,4);
       for(const k of [-4,4])solids.rod(top,[sx,waterY+.84,sz+k],.023,0x333833,.023,3);
       continue;
     }
     sb.position.set(sx,waterY+.04,sz);sb.rotation.y=sr;decor.add(sb);
     animations.push(t=>sb.rotation.z=.05*sin(t+sr));
   }
   seed=savedSeed;
   if(typeof upgradeUrbanMarket==='function')await upgradeUrbanMarket({decor,U,ground,pos,L,waterY,solids,animations,T,mat,Batch,getSeed:()=>seed,setSeed:v=>{seed=v}});
 }
 if(has('bay')){
   skyline(315,-131,228,1.59,4);skyline(195,400,255,.86,1);
   await upgradeBay({decor,U,beachSeats,ground:surfaceAt,waterY,solids,stone,logs,animations,setMoving,R,pick,T,mat,Batch,firTree,getSeed,setSeed});
   if(typeof upgradeUrbanBay==='function')await upgradeUrbanBay({decor,U,ground,pos,L,waterY,solids,animations,T,mat,Batch,getSeed:()=>seed,setSeed:v=>{seed=v}});
 }
 if(has('cove')){
   const buildHills=()=>indianArmShore({decor,U,ground,waterY,firTree});
   await upgradeCove({decor,U,ground,waterY,solids,logs,animations,setMoving,R,pick,T,mat,Batch,firTree,hut,hold,shade,blend,noise,ease,exp,max,min,abs,rand,hash,atan2,getSeed,setSeed,buildHills});
 }
 if(has('grouse')){
   // Keep the moving cabin's corridor open through the firs.
   const groveSeed=seed;
   for(let i=0;i<108;i++){
     const x=R(-154,-39),z=R(-8,122),gap=abs(x+z+14);
     if(!skyrideCorridor(x,z)&&gap>16&&roadDistance(x,z)>6)firTree(x,ground(x,z)-.82,z,R(5,17));
     else if(gap>7&&roadDistance(x,z)>6)rock(stone,x,ground(x,z)-.22,z,1.2,.86,1,0x797771,true);
   }
   seed=groveSeed;
   await upgradeGrouse({decor,U,ground,solids,logs,animations,setMoving,hut,skyline,hold,T,mat,Batch,getSeed,setSeed,R,PI,sin,max});
 }
 if(has('cypress')){
   await upgradeCypress({decor,U,ground,pos,rail,roadDistance,L,solids,hold,capsule,skyline,T,mat,Batch,getSeed,setSeed,R,pick,PI,sin});
 }
 if(glacier){
   if(has('joffre')){
     boardHeight=await upgradeJoffre({waterY,decor,U,ground,solids,logs,leaves,T,mat,Batch,getSeed,setSeed,R,TAU});
   }else if(has('lake')){
     await upgradeLake({decor,U,ground,solids,logs,beacon,T,mat,Batch,getSeed,setSeed,R,TAU});
   }
 }
 if(has('golden')){
   const lakeFloor=await alouetteRange({decor,U,d,ground,waterY,firTree});
   camp=await northBeach({decor,U,ground,lakeFloor,waterY,solids,logs,animations,pos,L,roadDistance,setMoving});
   // The lake is fully behind higher ground from the inland campsite.
   animations.push((t,st)=>{lakeWater.visible=!!st.canoe||(!st.special||camp.stage()===4)&&!!(st.free||st.s>15)})
 }
 if(one('panorama','porteau','wedge'))camp=await upgradeCamp({d,decor,U,ground,pos,L,solids,logs,animations,T,mat,Batch,firTree,getSeed,setSeed,R,TAU,has});
 if(has('brandywine'))camp=await upgradeBrandywine({d,decor,U,ground,pos,L,waterY,solids,stone,logs,lakeWater,animations,T,mat,Batch,firTree,getSeed,setSeed,R,TAU});
 if(has('chief'))camp=await upgradeChief({d,decor,U,ground,pos,L,waterY,solids,logs,animations,T,mat,Batch,firTree,getSeed,setSeed,R,TAU});
 if(has('wreck'))camp=await upgradeWreck({d,decor,U,ground,pos,L,waterY,solids,stone,logs,animations,T,mat,Batch,firTree,getSeed,setSeed,R,TAU});


 if(has('steveston')){
   const grove=habitatRandom(319);
   // Street trees are planted on the mapped pavements, clear of doors.
   for(let j=0;j<224;j++)firTree(grove(-172,297),1,grove(-279,-261),grove(8,17),false);
   // A continuous, low riparian silhouette beyond the public floats.
   // Stagger the bank and tree crowns so the forest has no straight edge.
   const bank=x=>170+5*sin(x*.044)+2.2*cos(x*.161)+.038*x;
   for(let x=-351;x<430;x+=3){
     const edge=(u,k)=>[u,k?1.48+.24*cos(u*.15):.29,bank(u)+(k?6.3:0)];
     solids.quad(edge(x,0),edge(x,1),edge(x+3,1),edge(x+3,0),0x625c35,0x47492c)
   }
   for(let j=0;j<1880;j++){
     const x=grove(-347,426),z=bank(x)+grove(5,31);
     firTree(x,1.19,z,grove(5,15)+2.7*sin(x*.13)+1.6*cos(z*.24),false)
   }
 }
 const heather=rocky?await mountainLayer({U,id,decor,ground:surfaceAt,pos,L,waterY,roadDistance}):[];
 if(glacialLake)await alpineShore({id,U,decor,ground:surfaceAt,waterY,pos,L,roadDistance,firTree,heather,logs});
 const habitat=plantHabitat({d,decor,heather,U,ground,at,top,village,roadDistance,treeOK,pos,width,waterY,L,has,one,forest,glacier,town,alpine,outlierTrees});
 if(one("cypress","bay","market"))await harbourCity({id,decor,U,animations});
 const releaseDetails=siteDetails({towers,lodges,sailboats,d,decor,U,ground,roadDistance,pos,width,waterY,L,has,one,forest,glacier,town,alpine,solids,logs,animations,moving,beacon,hold,capsule});
 const portraits=one('whiterock','steveston','bay')?await loadHarbourPortraits([0,1,2,3]):null;
 if(has('bay'))marketVisitors({decor,U,animations,portraits,beach:surfaceAt,beachSeats});
 const pier=has('whiterock')?buildWhiteRock({decor,U,portraits,boards,logs,animations,waterY}):null;
 const wharf=pier||(has('steveston')?buildSteveston({decor,U,portraits,animations,waterY,village,gl}):null);
 if(!wharf&&!has('golden'))enrichSite({d,decor,U,pos,basePath,width,head,L,ground,waterY,spanStart,spanEnd,camp,roadDistance});
 const wild=camp?.max===4?campWildlife({id,ground:rocky?surfaceAt:ground,U,decor,waterY,animations,pos,logs,solids,stone,scans:has('wedge')?await scannedRocks():null}):null;
 boards.bake(decor,mat(U,'PLANKS',true));
 solids.bake(decor,mat(U,'PLACE',true));stone.bake(decor,mat(U,'STONE',true));logs.bake(decor,mat(U,'BARK',true));
 leaves.bake(decor,mat(U,'LEAVES',true));fronds.bake(decor,mat(U,'FOLIAGE',true));trail.bake(decor,mat(U,texName,true));
 if(moving)moving.userData.noBake=true;
 const releaseMaps=siteBake(gl,scene,U);
 let basicMap=null;
 const mkmap=()=>{
  const mscene=new T.Scene(),mc=new T.OrthographicCamera(-145,145,95,-95,.1,3800);msceno();
  function msceno(){mscene.background=new T.Color(0x113644)}
  const center=v(...viewCenter);
  const vert=geom.geometry.getAttribute('position'),range=glacier?80:has('golden')?85:has('lynn')?78:has('cove')?120:has('grouse')?140:has('cypress')?105:has('light')?32:20;
  const mGround=new T.Mesh(geom.geometry,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{zmin:{value:has('lynn')?81:alpine?center.y-92:waterY},amp:{value:range}},
    vertexShader:'varying vec3 w; varying vec3 n; void main(){w=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}',
    fragmentShader:`uniform float zmin;uniform float amp;varying vec3 w;varying vec3 n;
    void main(){
     float k=clamp((w.y-zmin)/amp,0.,1.);
     vec3 c=mix(vec3(.87,.82,.62),vec3(.36,.65,.48),smoothstep(.01,.4,k));
     c=mix(c,vec3(.08,.30,.31),smoothstep(.35,1.,k));
     float g=dot(normalize(n),normalize(vec3(.35,.72,-.55)));
     c*=.84+.39*g;
     float stepH=5.;
     float fw=max(.01,fwidth(w.y));
     float band=(1.-smoothstep(.01,.91*fw,abs(fract(w.y/stepH+.5)-.5)*stepH))*(1.-smoothstep(.68,2.8,fw));
     gl_FragColor=vec4(mix(c,vec3(.93,.96,.79),band*.52),1.);
    }`}));
  mscene.add(mGround);
  if(!has('lynn')){
    const W=new T.Mesh(new T.PlaneGeometry(2700,2700),new T.MeshBasicMaterial({color:0x105262}));W.rotation.x=-PI/2;W.position.y=waterY;mscene.add(W)
  }
  function dot(o,color,i){
    const a=new T.Mesh(o,new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false}));a.renderOrder=i;mscene.add(a);return a
  }
  const curve=new T.CatmullRomCurve3(pathPoints.map(p=>v(...p)));
  dot(new T.TubeGeometry(curve,176,1.19,6,false),0x112f2a,2);dot(new T.TubeGeometry(curve,176,.74,6,false),0xffcc59,3);
  for(let t of [0,L])dot(new T.SphereGeometry(1.73,12,8),0xfff7ec,4).position.set(...pos(t));
  let marker=[dot(new T.SphereGeometry(2.5,16,12),0xffffff,5),dot(new T.SphereGeometry(1.82,16,12),0xf26727,6)];
  let cloud;
  if(top){
    let xyz=[],rgb=[];
    for(let i=0;i<top.length;i++){
      if(top[i]===-32768)continue;
      let h=bare[i]===-32768?5:(top[i]-bare[i])*.01;
      if(h<2.8)continue;
      xyz.push(i%sz-ux,top[i]*.01+d.offset,Math.floor(i/sz)-uy);rgb.push(...blend(town?0xecd49c:0x0e3929,town?0xcc583a:0x9bce6e,clamp(h/37)))
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    cloud=new T.Points(g,new T.PointsMaterial({size:2.1,vertexColors:true,sizeAttenuation:false}));mscene.add(cloud)
  }
  return {mscene,render(gl,state,ratio){
   const w=(village?max(263,ratio*232):has('golden')?max(290,ratio*198):max(181,ratio*118))/state.scale;
   mc.left=-w*.5;mc.right=w*.5;mc.top=w*.5/ratio;mc.bottom=-mc.top;
   const pt=state.free?v(...state.free):v(...pos(state.s)),look=center.clone().lerp(pt,.95*ease(1,2.55,state.scale));
   const el=state.tilt,ang=.15+state.orbit;
   mc.position.copy(look).add(v(sin(ang)*cos(el),sin(el),cos(ang)*cos(el)).multiplyScalar(1200));mc.lookAt(look);mc.updateProjectionMatrix();
   if(cloud)cloud.visible=state.tops;
   for(let m of marker){m.position.copy(pt);m.scale.setScalar(max(.55,w/240))}
   gl.setScissorTest(false);gl.render(mscene,mc)
  }}
 };
 function orient(s){
  let a=head(s,9),u=s/L;
  const steer=(b,k)=>{a+=atan2(sin(b-a),cos(b-a))*k};
  if(has('golden')){
    steer(1.028,.92*(1-ease(1,11,s)));
    steer(.879,.98*ease(.815,.993,u));
  }
  if(has('lynn'))steer(head(L*.5),.83*(1-ease(.87,1,u)));
  if(has('cove')){
    steer(-2.83,.45+.54*ease(.39,.96,u));
    steer(3.39,.98*ease(.44,.97,u));
  }
  if(has('grouse'))steer(-2.06,.44+.41*ease(.67,.97,u));
  if(has('cypress'))steer(PI,.69+.27*ease(.62,1,u));
  if(has('light')){let q=pos(s);steer(atan2(-3.6-q[0],q[2]-.2),.32+.68*ease(.35,.86,u))}
  if(has('bay'))steer(-2.03,.68*(1-ease(.59,.92,u)));
  if(has('market'))steer(.34,.45+.51*ease(.57,1,u));
  if(has('lake'))steer(1.65,.71+.29*ease(.45,1,u));
  if(has('joffre'))steer(2.98,.49+.49*ease(.42,.97,u));
  if(has('panorama'))steer(-2.46,.42+.56*ease(.25,.92,u));
  if(has('porteau'))steer(-1.57,.3+.6*ease(.55,1,u));
  if(has('brandywine'))steer(3.22,.35+.65*ease(.35,.95,u));
  if(has('chief'))steer(-2.1,.4+.58*ease(.3,.95,u));
  if(has('wedge'))steer(2.77,.12+.82*ease(.57,.98,u));
  if(has('whiterock'))return PI-.39*ease(.84,1,u);
  if(has('wreck'))steer(1.1,.25+.4*ease(.2,.8,u));
  if(has('steveston')){
    // Look over the Hepworth shop windows, turn down Second Avenue,
    // glance at the gelato counter, then look along the market float.
    const [x,z]=plan(s);
    const face=(X,Z)=>{const heading=atan2(X-x,z-Z);return heading<0?heading+TAU:heading};
    a=mix(face(86.475,-121.861),4.21,ease(1,6.4,s));
    if(s>=6.4)a=4.21;
    a=mix(a,PI,ease(18.9,28.6,s));
    a-=.71*ease(58,67,s)*(1-ease(84,101,s));
    a+=.32*ease(101,109,s)+.83*ease(129,142,s)-1.15*ease(146,157,s);
    a+=.442*ease(155,160,s)-.233*ease(163,171,s);
    a+=.854*ease(191,203,s)+.453*ease(208,215,s);
  }
  return a
 }
 function camera(st,aspect=1){
  if(st.watch&&wild)return wild.view(st,aspect);
  if(st.canoe&&has('golden')){
   const b=st.canoe,t=st.t,portrait=1-ease(.43,.91,aspect);
   if(b.chase){
     const heading=b.a+st.yaw,orbit=clamp(.365-st.pitch+.041,.092,1.22);
     const dist=6.25+.67*portrait;
     const x=b.x-dist*cos(orbit)*sin(heading),z=b.z+dist*cos(orbit)*cos(heading);
     const h=max(waterY+dist*sin(orbit)+.45,camp.lakeFloor(x,z)+.85);
     const pitch=atan2(waterY+.46-h,dist*cos(orbit))+.078+.036*portrait;
     return [v(x,h,z),heading,pitch,1]
   }
   const lift=.012*sin(t*1.67)+.009*cos(t*1.19),reach=.062*b.force;
   const rise=.015*b.force+.008*sin(t*2.21);
   const aft=1.121-reach+portrait*.16,offset=.026*b.side*b.force;
   const eye=v(b.x+offset*cos(b.a)-aft*sin(b.a),waterY+1.08+lift+rise,b.z+offset*sin(b.a)+aft*cos(b.a));
   const pitch=-.254+.005*sin(t*1.28)-portrait*.014;
   return [eye,b.a+st.yaw,clamp(pitch+st.pitch-.041,-1.41,1.36),.858-.023*portrait]
  }
  const s=st.s,u=s/L,t=st.eventTime;
  const [x,y,z]=st.free||pos(s,st.side);
  let eye=v(x,y+1.67+st.pace,z),yaw=st.free?st.face:orient(s);
  let pitch=d.pitch+(has('cove')?-.073*ease(.61,1,u):0)+(has('lynn')?-.14*(1-ease(.1,.4,u))+.13*ease(.28,.82,u):0);
  if(has('golden')&&!st.free){
    const slope=atan2(height(min(L,s+7))-height(max(0,s-1)),8);
    pitch+=-.086+.61*slope*(1-ease(.891,.993,u))+.055*ease(.912,.997,u);
  }
  if(village&&!st.free)pitch+=.184*(1-ease(2,8,s))+.093*ease(13,24,s)-.161*ease(156,177,s)-.105*ease(181,196,s)+.079*ease(209,220,s);
  if(village&&st.free)pitch+=.055;
  if(has('wedge'))pitch-=.21*ease(.25,.77,u);if(has('light'))pitch+=.22*ease(.3,.94,u);
  if(has('bay'))pitch+=.138*ease(.69,.99,u);
  if(has('grouse'))pitch-=.14*ease(.7,1,u);
  if(has('lynn')&&s>spanStart&&s<spanEnd)eye.x+=.046*sin(st.t*2.18);
  if(has('brandywine')&&!st.free){const approach=ease(.88,1,u);eye.z+=2.93*approach;eye.y+=.28*approach;pitch-=.297*approach}
  const look=(a,b,c)=>{let dx=a-eye.x,dz=c-eye.z;yaw=atan2(dx,-dz);pitch=atan2(b-eye.y,Math.hypot(dx,dz))};
  if(village&&st.free&&st.dogView){
    const {target,camera}=wharf.shop.dog,[x0,y0,z0]=target;
    const [a,c]=village.tea.world(x0,z0);
    const side=st.dogAngle===1,close=st.dogAngle===2;
    eye.x+=.469*camera.pull;eye.z+=.132*camera.pull;
    eye.y=y+(side?.618:close?.476:.42)+.033*camera.pull;
    const narrow=1-ease(.57,1.44,aspect);
    look(a,y+y0-narrow*(side?.111:close?.063:.106),c);
  }
  if(st.special){
   if(has('lynn')){eye.set(...pos(L*.5,-1.03,1.93));look(-20,96,-22);pitch+=.068+.086*sin(t*.4)}
   if(has('cove')){eye.copy(moving.position).add(v(0,1.06,0));yaw=-moving.rotation.y;pitch=-.25}
   if(has('grouse')){
     // Follow one side of the lines. A slow change of elevation reveals
     // the floor emblem on the steeper part of the ride.
     const p=moving.position;
     const a=mix(1.19,.793-.524*sin(.308*t+.63),ease(.04,.265,1-cos(t*.27)));
     const radius=13.65+1.65*(1-ease(.48,.93,aspect));
     eye.copy(p).add(v(radius*cos(a),-1.45-7.53*(.5-.5*cos(t*.353)),radius*sin(a)));
     eye.y=max(eye.y,ground(eye.x,eye.z)+1.87);
     look(p.x,p.y-3.56,p.z)
   }
   if(has('cypress')){eye.set(...pos(L*.76,-1.4,3));look(-28,167,2240)}
   if(has('light')){eye.set(...pos(L,0,1.73));look(-3,28,0)}
   if(has('bay')){eye.set(...pos(L*.71,0,1.68));look(...moving.position.toArray())}
   if(pier){const frame=pier.view(t);eye.set(...frame.eye);look(...frame.target)}
   else if(wharf){eye.set(6+3*sin(.14*t),17,34);look(37,1.8,51)}
   if(has('market')){eye.copy(moving.position).add(v(0,3.9,1.4));look(5,10,-6)}
   if(has('joffre')){const a=.46+.31*sin(t*.14);eye.set(68*Math.sin(a),1233+4*sin(t*.15),-82*cos(a));look(-20,1212,53)}
   if(has('lake')){eye.set(...pos(L*.745,0,1.47));yaw=-.92;pitch=.235}
   if(camp?.view){const c=has('golden')?camp.view(st,aspect):camp.view(st);if(c){eye.set(...c.eye);look(...c.at)}}
  }
   // Ease toward the rail only when the walker turns to look down.
   if(has('lynn')&&!st.free&&!st.special){
     const turn=sin(st.yaw),span=ease(spanStart,spanStart+4,s)*(1-ease(spanEnd-4,spanEnd,s));
     let lean=ease(.43,.92,abs(turn))*ease(.07,.48,-pitch-st.pitch+.041)*span;
     const offset=(Math.sign(turn)*.571-st.side)*lean;
     const reach=.275*lean;
     eye.x+=offset*cos(yaw)+reach*sin(yaw);eye.z+=offset*sin(yaw)-reach*cos(yaw);
   }
  let lens=st.special?(has('bay')?2.05:has('cypress')?2.65:has('light')?1.3:1):1;
  if(village&&st.dogView){
    // Preserve the horizontal field for each pose, including the tail
    // on the way back. A fixed vertical zoom crops narrow phone screens.
    const fov=aspect<.8?69:60,zoom=village.dogAngles[st.dogAngle||0].zoom;
    const radius=st.dogAngle===2?.129:st.dogAngle===1?.324:.391;
    const degrees=max(60/zoom,360/PI*atan2(radius,aspect));
    const fit=fov/(zoom*degrees);
    const {pull,sniff,turn}=wharf.shop.dog.camera;
    lens*=max(fov/(st.zoom*99),fit*(1-.094*pull+.188*sniff-.185*turn))
  }
  if(village&&st.free&&st.shopEntry&&!st.special){
    // Look left as we step through the doorway. Walking down the central
    // aisle still follows the door axis, including on a narrow phone.
    const portrait=1-ease(.464,1.445,aspect);
    const opening=1-ease(.036,1.529,Math.hypot(x-village.door.x,z-village.door.z));
    yaw-=(.212+.467*portrait)*opening;
    pitch-=.137*portrait*opening;
    lens*=1-(.121+.047*portrait)*opening
  }
  if(village&&!st.free&&!st.special)lens*=1-(.112+.134*(1-ease(.46,.9,aspect)))*(1-ease(3,10,s));
  if(has('golden')&&!st.free&&aspect<.8){
    // Centre the tent and picnic table together in a tall viewport. At
    // dawn include both the sun and the canoe, preserving the trail heights.
    const portrait=1-ease(.445,.8,aspect);
    const campView=st.special?Number(camp.stage()!==4):1-ease(.5,9,s);
    const beach=ease(.935,.995,u);
    yaw+=portrait*(beach*.143-campView*(st.special?.022:.176));
    lens*=1-portrait*(campView*(st.special?.174:.163)+beach*.091);
  }
  const a=yaw+st.yaw;
  return [eye,a,clamp(pitch+st.pitch-.041,-1.4,1.36),lens]
 }
 function move(st,forward,right){
   if(!st.free){st.free=pos(st.s,st.side);st.face=orient(st.s)}
   let h=st.face+st.yaw;
   const dist=Math.hypot(forward,right),steps=Math.max(1,Math.ceil(dist/.36));
   for(let i=0;i<steps;i++){
    let [x,y,z]=st.free;
    let X=x+(sin(h)*forward+cos(h)*right)/steps,Z=z+(-cos(h)*forward+sin(h)*right)/steps;
    if(wharf&&!wharf.contains(X,Z)){
      // Slide along display edges and the opening in the jamb. A diagonal
      // step against a wall must not immobilise an otherwise clear aisle.
      if(!village)break;
      const slideX=abs(X-x)>1e-7&&wharf.contains(X,z);
      const slideZ=abs(Z-z)>1e-7&&wharf.contains(x,Z);
      if(slideX&&(!slideZ||abs(X-x)>=abs(Z-z)))Z=z;
      else if(slideZ)X=x;
      else break
    }
    if(camp?.landing&&!camp.landing.allows(x,z,X,Z))break;
    let H=pier?pierHeight(Z):wharf?village.level(X,Z):camp?.landing?.height(X,Z)??boardHeight?.(X,Z)??(ground(X,Z)+.09);
    if(has('market')){
      const apron=marketApron(X,Z);
      if(apron!=null){
        if(Z> -25.79||abs(abs(X+58)-4.317)<2.213&&abs(Z+29.13)<.933)break;
        H=apron+.037;
      }
    }
    if(has('lynn')||has('market')){
      let best=1e5,hh=H;
      for(let q=0;q<=L;q+=.5){
       let p=pos(q);let a=(p[0]-X)**2+(p[2]-Z)**2;
       if(a<best){best=a;hh=p[1]}
      }
      if(best<(has('lynn')?.76:2.27)**2)H=hh
    }
    if(H<waterY+.04||abs(H-y)>.94||max(abs(X),abs(Z))>(village?309:coarse?330:192))break;
    st.free=[X,H,Z]
   }
 }
 // Use walkable decking for foot placement and the display mesh on bare
 // rock. Elevations used by the survey and first person stay unchanged.
 function footHeight(x,z,st){
   if(village)return village.level(x,z)+.029;
   if(pier)return pierHeight(z);
   if(board){
     if(has('market'))return marketApron(x,z)??4.13;
     const [a,b]=plan(st.s),h=head(st.s,2);
     return height(st.s+(x-a)*sin(h)-(z-b)*cos(h))
   }
   const deck=camp?.landing?.height(x,z)??boardHeight?.(x,z);
   if(deck!=null)return deck;
   const level=(rocky?surfaceAt:ground)(x,z);
   if(st.free||has('golden'))return level+.017;
   const [a,b]=plan(st.s),h=head(st.s,2);
   return max(level+.043,height(clamp(st.s+(x-a)*sin(h)-(z-b)*cos(h),0,L)))
 }
 return {d,U,scene,at,height,pos,move,village,footHeight,wild,shop:wharf?.shop,animate(st){
   for(let f of animations)f(st.t,st);
   if(village){
     const inside=!!(st.free&&village.inside(st.free[0],st.free[2]));
     geom.visible=!inside;
     lakeWater.visible=!inside&&village.harbourInView(st);
     if(!lakeWater.visible)return
   }
   lakeWater.userData.animate(st,moving)
 },camera,camp:()=>camp,lakeWater,waterY,renderMap(gl,state,ratio){if(!basicMap)basicMap=mkmap();basicMap.render(gl,state,ratio)},dispose(){
   U.highlands?.value.dispose();U.trailPrint?.value.dispose();camp?.dispose?.();U.shorePrints?.value.dispose();wharf?.dispose();portraits?.dispose();releaseMaps();habitat.dispose();releaseDetails?.();lakeWater.userData.dispose();
   for(let g of [scene,basicMap?.mscene])g?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }}
}
