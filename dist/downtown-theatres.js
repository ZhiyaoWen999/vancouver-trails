// Granville's two-sided blade signs and old theatre marquee bulbs.
// Re-lettered locally so the clock, bulbs and edge lights can be animated
// independently of the wall, including from the opposite direction.
function bladeSign(spec,f,text,x,bottom,width,height,panel,outline,curved){
 const {atlas,pool}=spec;
 const depth=curved?3.19:2.35;
 const cy=bottom+height*.5;
 const [px,py,pz]=f.P(x,cy,depth);
 const w=curved?256:192,h=curved?1536:960;
 const rect=atlas.paint('blade-'+text,w,h,(g,W,H)=>{
    const radius=curved?W*.493:.05*W;
    const path=i=>{g.beginPath();g.roundRect(i,i,W-i*2,H-i*2,max(0,radius-i))};
    path(1);g.fillStyle=panel;g.fill();
    g.strokeStyle='#191b20';g.lineWidth=7;g.stroke();
    path(12);g.shadowBlur=16;g.shadowColor=outline;g.strokeStyle=outline;g.lineWidth=6;g.stroke();
    path(17);g.lineWidth=1.5;g.strokeStyle='#ffedca';g.stroke();
    g.shadowBlur=0;
    const end=curved?W*.328:W*.29,dy=(H-end*2)/text.length;
    for(let j=0;j<text.length;j++){
      const y=end+dy*(j+.5);
      const formal=text==='ORPHEUM'||text==='PEARL';
      const font=formal?'bold serif':'bold sans-serif';
      const ink=text==='ROXY'||text==='REC'?outline:'#fff0d4';
      const a=formal?W*.628:W*.67,b=dy*.649;
      g.shadowColor='#120d0b';g.shadowBlur=8;
      atlas.type(g,text[j],W*.505,y+3,a,b,'#0e0e12',font,0,8);
      g.shadowColor=ink;g.shadowBlur=14;
      atlas.type(g,text[j],W*.5,y,a,b,ink,font,0,3.5);
      g.shadowBlur=0;
      atlas.type(g,text[j],W*.5,y,a,b,formal?'#a78964':ink,font,0);
      if(formal)atlas.type(g,text[j],W*.5,y,a,b,'#fffbe9',font,0,2.9)
    }
    for(const a of [29,W-29])for(let y=W*.52;y<H-W*.49;y+=24){
      g.beginPath();g.arc(a,y,2.3,0,TAU);g.fillStyle='#ffdb97';g.fill()
    }
 });
 for(const side of [-1,1]){
    const g=f.sub(x+side*.258,cy,depth,-side*PI*.5);
    g.print(0,0,.027,width,height,rect,2.27)
 }
 const cap=curved?width*.5:.045;
 f.box(x,cy,depth,.517,height-2*cap,width-.039,curved?0x4a211e:0x252126);
 if(curved){
   for(let k of [-1,1]){
     const y=cy+k*(height*.5-cap);
     f.tube([x-.257,y,depth],[x+.257,y,depth],cap-.023,0x36232b);
     for(const side of [-1,1]){
       const at=i=>[x+side*.257,y+k*(cap-.041)*sin(i*PI/13),depth+(cap-.041)*cos(i*PI/13)];
       for(let j=0;j<13;j++)f.tube(at(j),at(j+1),.033,0x248cff,.033,0,2.18,4)
     }
   }
 }
 for(const side of [-1,1]){
    f.box(x+side*.21,cy,depth+width*.5,.027,height-cap*2,.041,curved?0x4485ff:0xf8b17a,0,0,1.86)
 }
 for(const h of [bottom+height*.14,bottom+height*.57,bottom+height*.81]){
    f.box(x,h,depth*.47,.166,.136,depth*.962,0x21272b,5);
    f.tube([x,h-1.2,.01],[x,h,depth*.69],.047,0x171b23)
 }
 if(curved)for(const j of [bottom+1.84,bottom+height-1.72])for(let i=0;i<4;i++)
    f.box(x,j+i*.117,depth-width*.5-.28,.34,.062,.68,0x347dff,0,0,2.47);
 pool(px,pz,curved?0x858dff:0xff6344,11,.332,13)
}

function theatreFront(spec,F,w,h,name){
 const {atlas,pool}=spec,cream=0xe7ce9f,iron=0x241e1b,gold=0xaf7542,bulb=0xffd087;
 const isOrpheum=name==='Orpheum',isCommodore=name==='Commodore';
 const arch=(f,x,y,base,r,col)=>{
   const {P,b}=f;
   const arc=(j,dr=0,d=.08)=>P(x+(r+dr)*cos(PI*j/20),y+(r+dr)*sin(PI*j/20),d);
   const mid=P(x,y,.077);
   f.pane(x,(y+base)*.5,.072,r*2,y-base,0x322423,2,1,4);
   for(let j=0;j<20;j++){
     b.use().tri(mid,arc(j),arc(j+1),0x20303d);
     b.use(2).quad(arc(j,.01),arc(j,.203),arc(j+1,.203),arc(j+1,.01),shade(col,j%2?.922:1.017));
     if(j%4===2)b.use().rod(P(x,y,.128),arc(j,0,.128),.034,0x6b3122,.036,4);
   }
   f.box(x,y,.15,2*r,.11,.147,0x47211f);
   f.box(x,(base+y)*.5,.139,.091,y-base,.15,0x49231b);
   for(let side of [-1,1])f.box(x+side*(r+.074),(base+y)*.5,.14,.132,y-base,.109,col,2);
   f.box(x,base-.095,.134,2*r+.46,.21,.29,cream,2)
 };
 const lobby=(f,W,sign,col)=>{
    f.box(0,1.71,-.268,W,4.78,.411,0x4d221e);
    f.box(0,.12,.126,W,.266,.49,0x323334);
    f.pane(0,1.73,-.036,W-.22,3.14,0x3b2e29,6,1,4);
    const doors=6,dx=(W-1.13)/doors;
    for(let k=0;k<=doors;k++){
      const u=(k-doors*.5)*dx;
      f.box(u,1.58,.095,.101,3.117,.218,col,5);
      if(k===doors)break;
      f.box(u+dx*.5,.42,.083,dx-.074,.41,.149,col,5);
      f.box(u+dx*.5,1.228,.214,dx-.2,.048,.098,0xdda764,5);
      f.box(u+dx*.5,2.63,.101,dx,.102,.149,col,5);
      f.box(u+dx*.5,2.877,.114,dx-.13,.186,.054,0xffb961,0,0,.88);
    }
    for(let i of [-1,1])f.box(i*(W*.5-.262),1.81,.163,.431,4.39,.529,0xdfbc8c,2);
    f.box(0,3.5,.328,W-.15,.812,.52,iron);
    f.print(0,3.5,.603,W*.852,.492,atlas.label(sign,'#ffdb9d','bold serif',8),1.61)
 };
 const marquee=(f,W,d,H,metal,title=null)=>{
    f.box(0,H,d*.48,W,.863,d,metal,5);
    f.box(0,H-.445,d*.485,W-.15,.075,d-.12,0x4d3020);
    for(const y of [H-.314,H+.34])f.box(0,y,d*.51,W+.215,.12,d+.036,gold,5);
    const sign=title?atlas.paint(title,768,96,(g,a,c)=>{
       g.fillStyle='#f9deac';g.fillRect(0,0,a,c);
       atlas.type(g,title,a*.5,c*.5,a*.92,c*.55,'#241e1b','bold sans-serif',7)
    }):null;
    if(title)f.print(0,H,d+.03,W-.42,.54,sign,.81);
    for(let side of [-1,1]){
       const g=f.sub(side*W*.5,H,d*.49,-side*PI*.5);
       g.box(0,0,.006,d*.96,.932,.116,metal);
       if(title)g.print(0,0,.073,d*.95,.59,sign,.728);
       for(const y of [-.373,.379]){
         g.box(0,y,.085,d,.047,.041,gold,5);
         for(let j=0;j<13;j++)g.box(d*(j/13-.46),y,.119,.063,.066,.065,bulb,0,0,2.94)
       }
       f.tube([side*(W*.5-.47),H+.4,d-.62],[side*(W*.5-.47),H+3.15,.3],.035,iron)
    }
    const n=Math.floor(W/.27);
    for(let j=0;j<n;j++){
      const u=W*((j+.5)/n-.5);
      for(const y of [-.35,.355])f.box(u,H+y,d+.088,.069,.067,.074,bulb,0,0,3.13);
      if(!(j%2))for(let k=0;k<6;k++)f.box(u,H-.524,.522+k*(d-.79)/6,.119,.068,.119,bulb,0,0,2.76)
    }
    const [x,,z]=f.P(0,0,d-.74);
    pool(x,z,0xff9a41,10,.76,W)
 };
 if(isOrpheum){
    F.box(0,h*.5,-.198,w,h,.411,0xca996c,2);
    lobby(F,w,'ORPHEUM',0x7d2820);
    for(let side of [-1,1]){
       F.box(side*3.687,8.96,.19,.861,10.93,.497,cream,2);
       F.box(side*3.684,13.81,.29,1.187,.432,.762,0x9f7449,2);
       F.box(side*3.68,14.26,.331,1.344,.3,.83,cream,2)
    }
    arch(F,0,10.07,5.78,2.761,0x994732);
    F.box(0,h-.08,.309,w,.34,.721,cream,2);
    marquee(F,w-.265,4.31,4.604,0x4b201a);
    bladeSign(spec,F,'ORPHEUM',0,5.381,2.235,13.6,'#200e1a','#4165ff',true)
 }else if(isCommodore){
    F.box(0,h*.5,-.168,w,h+.27,.377,0x935137,1);
    for(let k=0;k<5;k++){
      const a=(k-2)*w/5;
      const f=F.sub(a,spec.ground(F.P(a,0,0)[0],F.P(a,0,0)[2])-F.P(0,0,0)[1],0);
      if(k<4)shopWindow(spec,f,w/5,['COMMODORE LANES','RICARDO’S','GRANVILLE SPORTS','GOLDEN AGE'][k],k+1);
      else{
        lobby(f,w/5,'COMMODORE',0x753124);
        marquee(f,8.98,3.857,4.481,0x63271f,'COMMODORE   BALLROOM');
        for(let t=-4;t<=4;t++){
           const a=(t+4)*PI/8;
           f.box(t*.95,4.965+.642*sin(a),3.924,1.04,.211,.086,0xc34a37,0,0,1.21)
        }
      }
      for(const side of [-1,1])arch(F,a+side*1.691,8.921,5.99,1.108,0x8b402d);
      for(const side of [-1,1]){
         const x=a+side*w*.098;
         F.box(x,8.359,.147,.151,8.457,.231,0xd6c1ac,2);
         F.box(x,h+.22,.128,.46,.621,.494,cream,2)
      }
      F.box(a,h+.093,.049,w/5,.24,.29,cream,2);
      F.box(a,h+.274,.029,w*.103,.37,.24,0xc8ac91,2);
      F.box(a,5.553,.156,w/5,.202,.328,cream)
    }
 }else{
    // Streamline Moderne façade, curved tower cap and parallel neon strips.
    F.box(0,6.21,-.099,w,12.522,.377,0xc89a6e,1);
    F.box(0,14.015,.064,9.173,6.8,.55,0xb67249,1);
    F.box(0,12.091,.369,6.166,15.92,1.056,0xa66449,1);
    for(const side of [-1,1]){
       const g=F.sub(side*8.09,0,.24);
       shopWindow(spec,g,8.01,side>0?'VOGUE   /   BOX OFFICE':'THEATRE   •   1941',0,false);
       for(let k=0;k<5;k++){
         F.box(side*(3.14+k*1.253),8.167,.196,.238,6.816,.261,0x98513a,1)
       }
       F.box(side*3.093,12.88,.979,.39,14.654,.576,0xf0d0a0,2);
       F.box(side*3.084,12.893,1.298,.072,14.271,.063,0xfa4231,0,0,2.162)
    }
    lobby(F,8.04,'VOGUE',0x7b372e);
    marquee(F,10.109,3.98,4.526,0x5a271e,'VOGUE   THEATRE');
    // VOGUE is legible both from along Granville and from across the road.
    F.box(0,12.039,1.23,5.463,14.351,.632,0x8f5831,5);
    const sign=atlas.paint('VOGUE',384,1408,(g,a,c)=>{
      for(let i=0;i<5;i++){
        atlas.type(g,'VOGUE'[i],a*.5,138+i*279,246,203,'#ffebc9','bold sans-serif',0,4)
      }
    });
    F.print(0,12.171,1.588,4.406,13.152,sign,2.96);
    for(let i of [-1,1])for(let j=0;j<3;j++)
      F.box(i*(2.117+j*.211),12.203,1.574,.073,13.801,.174,0xffab4e,0,0,2.64);
    for(let k=0;k<3;k++)F.box(0,19.394+.239*k,1.116,6.19-k*.371,.178,1.12,0xe4ae72,5);
    F.box(0,20.261,1.23,3.675,.33,1.32,0xb07546,5);
    F.tube([0,20.38,1.21],[0,22.92,1.18],.065,0x46433d)
 }
}
