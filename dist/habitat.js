// The atlas is generated once per viewer. Its four rows are branch sprays,
// full distant crowns, understory silhouettes and flowering stems respectively.
// The terrain and canopy samples constrain placement; each plant is illustrative.
const habitatAtlases=new WeakMap();
function habitatRandom(seed){
  return (a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function habitatSheet(key){
  if(habitatAtlases.has(key))return habitatAtlases.get(key);
  const r=habitatRandom(556099);
  const atlas=tex(2048,c=>{
    c.scale(2,2);
    c.lineCap='round';
    const gray=n=>'rgb('+[n,n,n].map(v=>Math.floor(v)).join(',')+')';
    function stroke(x,y,X,Y,w,l){
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=gray(l);c.lineWidth=w;c.stroke();
    }
    function leaf(x,y,X,Y,w,l){
      const a=atan2(Y-y,X-x),u=sin(a)*w,v=-cos(a)*w;
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+u,y+v,X+u,Y+v,X,Y);
      c.bezierCurveTo(X-u,Y-v,x-u,y-v,x,y);
      c.fillStyle=gray(l);c.fill();
      if(w>4)stroke(x,y,x+.84*(X-x),y+.84*(Y-y),max(.6,w*.064),l*1.27);
    }
    for(let i=0;i<16;i++){
      c.save();c.translate((i%4)*256+128,1019-Math.floor(i/4)*256);c.scale(1,-1);
      c.beginPath();c.rect(-124,-1,248,247);c.clip();
      if(i<2){
        function spray(x,y,len,a,n,tone){
          const X=x+len*cos(a),Y=y+len*sin(a),count=[8,6,14][n];
          stroke(x,y,X,Y,[1.28,2.35,3.05][n],tone*.77);
          for(let j=1;j<=count;j++)for(const s of [-1,1]){
            const k=(j-r(0,.5))/count,b=a+s*r(.45,1.19),l=tone*r(.74,1.23);
            const xo=mix(x,X,k),yo=mix(y,Y,k);
            if(n===0){
              const L=r(4,10);
              stroke(xo,yo,xo+L*cos(b),yo+L*sin(b),i?2.29:1.62,l*(1+k*.35))
            }else if(!i||r()>.096)spray(xo,yo,len*r(.28,.54)*(1-k*.81),b,n-1,l)
          }
        }
        spray(0,0,231,PI*.5,2,181);
      }else if(i<4||i===8){
        const fern=i===2,n=fern?24:i===8?9:6;
        stroke(0,0,0,225,3,150);
        for(let j=0;j<n;j++)for(let s of [-1,1]){
          const k=j/n,y=k*186+19,X=s*r(72,109)*(1-k*.56);
          leaf(0,y,X,y+r(19,49),fern?6.4*(1-.44*k):r(15,31),r(106,248))
        }
        leaf(0,195,0,239,fern?7:19,215)
      }else if(i<8){
        // Distant fir, cedar and spruce crowns. Trunk and sprays share a cutout.
        stroke(0,0,0,234,3,99);
        for(let j=0;j<82;j++){
          const s=j%2?1:-1,t=j/82,x=sin(t*7)*4,y=28+t*203;
          const L=(1-t)**.77*r(63,119)*(i===7?.72:1),rise=(t-.48)*.52+r(-.14,.27);
          stroke(x,y,x+s*L,y+L*rise,2.6,96);
          for(let q=0;q<30;q++){
            const k=r(),a=x+k*L*s,b=y+k*L*rise;
            const w=r(.035,.194)*L;
            stroke(a,b,a+s*w,b+w*(r(-.8,.92)+rise),r(2.1,6.3),r(71,226)+k*23);
          }
        }
      }else if(i===9||i===14){
        // A compound, broad-leaf spray.
        for(let j=0;j<11;j++){
          const x=r(-89,89),y=r(93,212);
          stroke(0,0,x,y,2.5,99);
          for(let q=0;q<26;q++){
            const a=x+r(-27,27),b=y+r(-24,21);
            leaf(a,b,a+r(-16,16),b+r(-7,18),r(4,11),r(80,250))
          }
        }
      }else if(i<12){
        for(let j=0;j<52;j++){
          const x=r(-71,71),y=r(57,228)*(1-abs(x)*.004);
          leaf(x,0,x+r(-46,46),y,r(1.35,i===10?4.7:9.2),r(94,237))
        }
      }else{
        for(let j=0;j<16;j++){
          const k=j/16,x=r(-91,91),y=r(94,223);
          stroke(x*.66,1,x,y,2,118);
          for(let q=0;q<7;q++){
            const u=q/7;
            leaf(x*.66+x*u*.34,y*u,x*.66+x*u*.34+(q%2?1:-1)*r(8,31),y*u+r(7,27),r(3.5,8),r(100,225))
          }
          c.beginPath();c.ellipse(x,y,r(3,5),i===12?14:6,r(-.4,.4),0,TAU);c.fillStyle=gray(252);c.fill();
        }
      }
      c.restore();
    }
  });
  atlas.anisotropy=8;
  habitatAtlases.set(key,atlas);
  return atlas
}

function plantHabitat({d,decor,U,ground,at,top,village,roadDistance,treeOK,pos,width,waterY,L,has,one,forest,glacier,town,alpine,outlierTrees=[]}){
  const atlas=habitatSheet(U.grain.value);
  const wood=new Batch(),leaves=new Batch(),petals=new Batch();
  const r=habitatRandom(3197+d.id.charCodeAt(1)*17+d.id.length),choose=a=>a[Math.floor(r(0,a.length))];
  const cold=glacier||has('grouse');
  const palette=has('golden')?[0x273b2a,0x1e3c36,0x345234,0x4b6336,0x264839,0x253f24]:has('cove')?[0x163e33,0x254c3f,0x355535,0x3e5e3d,0x486540,0x2c5246]:cold?[0x335649,0x274b44,0x3d634c,0x284937,0x395438]:
    has('lynn')?[0x284b36,0x264535,0x42603a,0x3c5e42,0x2d5336]:
      [0x486537,0x3d673e,0x234e41,0x365939,0x43582c];

  // Normalized UVs are atlas coordinates in both the shadow and color passes.
  function strip(tile,steps,color,point,foot=.56,tip=1.25){
    const u0=(tile%4)*.25+.0035,v0=Math.floor(tile/4)*.25+.004;
    let q;
    for(let i=0;i<=steps;i++){
      const f=i/steps,k=shade(color,mix(foot,tip,f));
      const j=leaves.point(point(f,-1),k,u0,v0+f*.242);
      leaves.point(point(f,1),k,u0+.243,v0+f*.242);
      if(i)leaves.ix.push(q,q+1,j,q+1,j+1,j);
      q=j
    }
  }
  function conifer(x,y,z,h,quality,margin){
    const base=choose(palette),a=r(0,TAU),pine=r()<(cold?.81:.58);
    const R=min(cold?5.5:7,h*r(cold?.145:.17,cold?.219:.265));
    const xTilt=r(-.036,.037)*h,zTilt=r(-.028,.024)*h;
    const at=f=>[x+f*xTilt,y+f*h,z+f*zTilt];
    if(has('lynn')&&Math.hypot(x+5,z+8)>79){
      // Staggered branches instead of a single flat crown at the skyline.
      const radius=Math.min(R,h*.177),distance=Math.hypot(x+5,z+8);
      const step=distance>158?3:distance>107?2:1;
      wood.rod([x,y-1,z],at(.91),Math.min(.41,h*.015),0x453c32,.07,3);
      for(let i=0;i<23;i++){
        const f=.13+.86*i/23,b=a+i*2.4,u=cos(b),v=sin(b);
        const radiusAt=radius*(1.-f)**.78*r(.86,1.45);
        const col=shade(base,r(.64,1.1)*(.82+.28*f));
        if(i%step!==0)continue;
        strip(pine?0:1,1,col,(j,k)=>{
          const [px,py,pz]=at(f);
          return [px+radiusAt*(u*j-v*k*(.55+.115*(step-1))),py+h*((.086+.024*(step-1))*k-.038*j),pz+radiusAt*(v*j+u*k*(.55+.115*(step-1)))]
        });
      }
      return;
    }
    if(!quality){
      const tile=choose(cold?[4,6,7]:[4,5,6]);
      for(let i=0;i<2;i++){
        const b=a+i*PI/2;
        strip(tile,1,shade(base,i?1.17:1.31),(f,s)=>[x+f*xTilt+s*cos(b)*R,y-.62+f*(h+.62),z+f*zTilt+s*sin(b)*R],.61,1.19)
      }
      return
    }
    // Short, overlapping tiers fill the crown around the lead shoot.
    if(has('cove')){
      for(let j=0;j<33;j++){
        const f=.24+.75*j/33,b=a+2.4*j,u=cos(b),v=sin(b);
        const span=Math.min(margin-1.2,R*(1-f)**.69*r(.85,1.31)+.11);
        const [X,Y,Z]=at(f);
        const tint=shade(base,r(.65,.94)+.22*f);
        strip(pine?0:1,2,tint,(t,s)=>[
          X+span*(u*t-v*s*.57),Y+span*(s*.44-t*.22),Z+span*(v*t+u*s*.57)
        ]);
      }
    }
    const detail=quality===2,trunk=choose([0x685040,0x624f3f,0x5d493b,0x604d40]),rad=min(.68,h*r(.011,.019));
    const n=detail?10:6;
    let last;
    for(const f of detail?[-.064,0,.048,.4,.98]:[-.056,.16,.98]){
      const [X,Y,Z]=at(f),q=wood.vertices.length/3;
      for(let j=0;j<n;j++){
        const b=a+j*TAU/n,w=rad*(1-.92*f)*(.97+.09*cos(3*b)+max(0,1-f*22)*(.27+.12*cos(5*b)));
        wood.point([X+w*cos(b),Y,Z+w*sin(b)],shade(trunk,(.93+.19*cos(b+.27))*(f<=0?.66:1)));
        if(last!==undefined){const k=(j+1)%n;wood.ix.push(last+j,last+k,q+j,last+k,q+k,q+j)}
      }
      last=q
    }
    if(detail&&h>7){
      for(let j=0;j<6;j++){
        const b=a+j*2.4,l=rad*r(2.4,4.4),X=x+l*cos(b),Z=z+l*sin(b),Y=ground(X,Z);
        if(abs(Y-y)<1.6)wood.rod([x,y+rad*1.67,z],[X,Y-.08,Z],rad*.46,shade(trunk,.7),.042,4)
      }
    }
    const tall=has('golden')&&h>14&&margin<39;
    const start=tall?r(.38,.61):r(cold?.083:.127,cold?.19:.28),count=tall?56:detail?(h>7?87:44):38;
    for(let i=0;i<count;i++){
      const f=start+(1-start)*(i+r(0,.85))/count;
      const [X,Y,Z]=at(f),b=a+i*2.39996+r(-.35,.35),dx=cos(b),dz=sin(b);
      const distance=min(margin-(Y-y<4?1.84:.24),R*r(.72,1.22)*(1-f)**.72+.135);
      if(distance<.18)continue;
      const w=distance*r(.32,.55),sag=r(.03,pine?.29:.47),rise=f*.33+r(-.19,.19);
      const twist=r(-.53,.57),bend=r(-.17,.18);
      const tint=shade(base,(.77+.33*f+.2*cos(b+.49))*r(.82,1.16));
      const along=(u,v=0,k=0)=>{
        const l=distance*u,side=w*v+l*bend*u;
        return [X+l*dx-side*dz,Y+l*(rise-sag*(2-u))+w*k,Z+l*dz+side*dx];
      };
      strip(pine?0:1,detail?3:1,tint,(u,s)=>along(u,s,s*(twist+u*.2)));
      strip(pine?0:1,detail?2:1,shade(tint,.85),(u,s)=>along(u,s*.27,s*.78-(pine?.03:.19)));
      if(detail&&i%4===0&&f<.73)wood.rod([X,Y,Z],along(.67),min(.066,rad*.18),trunk,.01,4)
    }
  }
  function maple(x,y,z,h){
    const col=choose([0x5a752f,0x708338,0x50753c,0x829648]),base=[x,y+h*.37,z];
    wood.rod([x,y-.24,z],base,h*.021,0x604939,h*.017,8);
    for(let j=0;j<10;j++){
      const b=j*2.4+r(-.27,.27),l=h*r(.21,.34)*(1-j*.075);
      const X=x+l*cos(b),Z=z+l*sin(b),Y=y+h*(.54+.037*j+r(-.052,.051));
      const limb=[X,Y,Z];
      wood.rod(base,limb,h*.0097,0x665040,.041,5);
      for(let i=0;i<15;i++){
        const a=i*2.4+r(-.48,.48),w=h*r(.075,.152),t=h*r(.09,.22),up=r(-.5,1.18);
        strip(9,2,shade(col,r(.76,1.24)),(u,s)=>[X+t*u*cos(a)-s*w*sin(a),Y+t*u*up+w*s*.46,Z+t*u*sin(a)+s*w*cos(a)])
      }
    }
  }
  // Select a stable set of close trees first. Far crowns use crossed, cut-out
  // silhouettes and don't pay for the individual branches below the horizon.
  if(forest){
    const candidates=[];
    const limit=has('golden')?3280:has('lynn')?4200:has('cypress')?3850:3300;
    for(let i=0;i<limit;i++){
      const x=r(-195,195),z=r(-195,195),y=ground(x,z);
      if(!treeOK(x,z,y))continue;
      const margin=roadDistance(x,z),cap=top?at(x,z,top)-y:NaN;
      if(has('golden')&&top&&!(cap>3.35))continue;
      if(top&&!(cap>4.3)&&r()>(has('lynn')?.29:.17))continue;
      if(has('cypress')&&z<0&&z>-35&&x>-107&&x<135)continue;
      const h=cap>4.3?min(44,cap*r(.86,1.04)):r(8,cold?18:26);
      candidates.push([x,y-.07,z,h,margin]);
    }
    candidates.sort((a,b)=>a[4]-b[4]);
    candidates.forEach(([x,y,z,h,m],i)=>{
      const quality=i<84&&m<28?2:i<225&&m<(has('lynn')?68:53)?1:0;
      if(has('golden')&&(m<10||Math.hypot(x+63,z+52)<48)){
        conifer(x,y-.24,z,h,m<7.1?2:1,Math.min(m,29));
        return
      }
      if(has('lynn')&&Math.hypot(x+5,z+8)<146){
        const steep=Math.hypot(ground(x+1,z)-ground(x-1,z),ground(x,z+1)-ground(x,z-1))*.5;
        if(steep>3.45||y<109) return;
        const size=h*(.41+.59*ease(115,142,y))*(1-.57*ease(.68,2.9,steep));
        conifer(x,y-.37,z,size,Math.max(quality,1),m)
      }else if(has('lynn')){
        if(y>91)conifer(x,y-.42,z,Math.min(h,r(10,28)),1,m)
      }else conifer(x,y,z,h,quality,m)
    });
    if(has('lynn')){
      for(let i=0;i<360;i++){
        const x=r(46,181),z=r(42,178),y=ground(x,z);
        if(y>91&&y<125)conifer(x,y-.62,z,r(5,23),1,58);
      }
      // Varied young hemlocks and salal on shelves, away from the channel.
      for(let i=0;i<1250;i++){
        const x=r(-77,103),z=r(-66,86),y=ground(x,z),gap=roadDistance(x,z);
        if(y<103||y>159||gap<4.8)continue;
        const slope=Math.hypot(ground(x+1,z)-ground(x-1,z),ground(x,z+1)-ground(x,z-1))*.5;
        if(slope>3.1||slope<.38)continue;
        if(i%3===0&&y>110)conifer(x,y-.54,z,r(2.7,11.6),1,gap);
        else{
          fern(x,y-.14,z,r(.85,2.52));
          tuft(x,y-.14,z,r(.95,2.16),11)
        }
      }
    }
    if(has('golden')){
      // A cathedral of straight trunks. Older red cedars and firs have
      // a high open understory around the gravel pitches at North Beach.
      for(const [x,z,h] of [[-72,-54,33],[-69,-56,30],[-71,-44,37],
          [-67,-59,38],[-63,-58,31],[-57,-57,36],[-58,-49.9,32],
          [-56,-54,34],[-64,-44,33],[-55,-45,36],[-53,-58,29],[-58,-43,32],
          [129,48,30],[129,57,27],[138,36,28],[146,23,30],[142,30,33],
          [135,73,29],[120,77,26]]){
         const y=ground(x,z);
         conifer(x,y-.24,z,h,2,max(5,roadDistance(x,z)));
         for(let q=0;q<8;q++){
           const a=q*2.4,dx=x+cos(a)*r(.74,2.12),dz=z+sin(a)*r(.74,2.12);
           if(roadDistance(dx,dz)>2.1)fern(dx,ground(dx,dz)-.072,dz,r(.37,1.25))
         }
      }
    }
    if(has('golden')){
      const off=habitatRandom(22234);
      for(let j=0;j<1420;j++){
        const s=off(.3,L-38),m=off(1.78,16.4);
        const [x,,z]=pos(s,m*(j%2?1:-1)),y=ground(x,z);
        if(roadDistance(x,z)<1.43||Math.hypot(x+63,z+52)<6.58||y<waterY+6.9)continue;
        if(j%54===0&&m>4.36){
          const a=off(-3,3),h=off(1.5,4.21),u=x+h*cos(a),w=z+h*sin(a);
          if(roadDistance(u,w)<1.93)continue;
          const end=ground(u,w);
          if(abs(end-y)<1.3)wood.rod([x,y+.06,z],[u,end+.021,w],.167,0x503c2f,.104,7,true)
        }else if(j%3===0)tuft(x,y-.067,z,off(.25,.64),11);
        else if(noise(x*.32,z*.39)>.366)fern(x,y-.094,z,off(.39,1.34))
      }
    }
    if(has('cove')){
      // A low, uneven line of hemlock crowns below the rock lip. The
      // heights taper away from the documented gap over Indian Arm.
      for(const [x,z,topY] of [[-14,15,106.2],[-11,15,103.2],[-8.8,18,107.07],
        [-7.3,14,101.1],[-5.2,17,99.65],[-3.1,20,97.3],[.6,19,102.18],
        [3.2,16,102.8],[5.2,14.5,109.86],[6.9,15,104.2],[10,19,108.9],
        [12,18,103.21],[9.6,12,102.8],[-17,24,106.74]]){
        const y=ground(x,z)-.45;
        if(y>waterY&&y<topY-2.5)conifer(x,y,z,topY-y,2,15)
      }
      // Bedrock remains open at the lookout. Saplings and ferns gather
      // on the soil pockets bordering the approach to Quarry Rock.
      for(let j=0;j<570;j++){
        const s=r(0,L*.66),side=j%2?1:-1;
        const [x,,z]=pos(s,side*r(2.2,19)),y=ground(x,z),gap=roadDistance(x,z);
        if(y<waterY+3||gap<2.35||noise(x*.22,z*.22)<.38)continue;
        if(j%13===0&&gap>5.4&&z< -29)conifer(x,y-.31,z,r(2.9,7.6),1,gap);
        else if(j%3===0)fern(x,y-.12,z,r(.46,1.35));
        else tuft(x,y-.14,z,r(.42,1.31),11);
      }
    }
    if(glacier){
      const rawBase=typeof location!=='undefined'&&location.search.includes('base=1');
      if(has('panorama')){
        if(!rawBase){
          for(let j=0;j<2800;j++){
            const x=r(-3400,1400),z=r(250,5600),y=ground(x,z);
            if(!Number.isFinite(y)||y<=waterY+2||y>1790)continue;
            conifer(x,y-2.5,z,r(18,36),0,60)
          }
          for(let j=0;j<1700;j++){
            const x=r(-1400,1200),z=r(250,1600),y=ground(x,z);
            if(!Number.isFinite(y)||y<=waterY+2||y>1785)continue;
            conifer(x,y-2.2,z,r(16,32),0,55)
          }
        }
      }else if(!rawBase&&one('joffre','lake')){
        // Dense, uneven bands of hemlock and subalpine fir. A separate
        // stream keeps the original foreground herbs and timber unchanged.
        const random=habitatRandom(32721);
        const deep=has('joffre');
        for(let j=0;j<(deep?39500:31300);j++){
          const around=j%3===0;
          const x=deep?random(-804,855):random(-430,995);
          const z=around?random(-825,785):deep?random(38,735):random(-708,714);
          const stand=noise(x*.019,z*.016),cover=noise(x*.008,z*.006);
          if(max(abs(x),abs(z))<131+61*stand)continue;
          const y=ground(x,z);
          if(!Number.isFinite(y)||y<waterY+2.26||y>1822)continue;
          const upper=1.-ease(1577,1756,y+88*(stand-.47)-74*(cover-.5));
          if(random()>.74*upper+.26*stand||cover+.51*stand<.36)continue;
          const h=random(12,30)*(.72+.54*stand)*(.49+.53*upper);
          const col=shade([0x234337,0x264732,0x3b512f,0x30503a][j%4],(.45+.85*cover)*(.71+.59*stand));
          const width=h*random(.166,.286);
          const angle=Math.atan2(-x,-z)+random(-.51,.51);
          for(let side=0;side<(j%4===0?2:1);side++){
            const aim=angle+side*PI/2;
            strip(4+(j+side)%4,1,col,(f,k)=>[x+width*k*cos(aim),y-.178*h+h*f,z-width*k*sin(aim)],.41,1.08);
          }
        }
      }else if(!has('wedge'))for(let j=0;j<7600;j++){
        const x=r(-656,656),z=r(-658,658),y=ground(x,z);
        if(max(abs(x),abs(z))<192||!treeOK(x,z,y)||y>waterY+238+32*noise(x*.02,z*.016))continue;
        if(noise(x*.029,z*.029)<.24)continue;
        conifer(x,y-1.86,z,r(8,19),0,14)
      }
    }
    if(has('cypress')){
      // Frame the lookout from the uphill side without blocking the skyline.
      for(let i=0;i<47;i++){
        const s=r(0,L),[x,,z]=pos(s,r(8,19)),y=ground(x,z);
        if(y>370&&y<480&&roadDistance(x,z)>6.5&&z>0)conifer(x,y-.13,z,r(6,15),i<21?2:1,7)
      }
    }
  }
  // Short hemlocks on the moraine and pockets of cedars on the rim. The
  // needle sprays grow along whorls, with a shorter, sunlit upper crown.
  function slopeFir(x,y,z,h,radius,exposure){
    const lean=r(-.052,.051)*h,dir=r(0,TAU),twig=choose([0,0,1]);
    const col=shade(choose([0x244132,0x1f392e,0x314829,0x45592e,0x27462d,0x2e4d42]),exposure);
    const top=f=>[x+f*lean,y+h*f,z+.33*lean*f];
    wood.rod(top(-.078),top(.978),h*.011,0x544b3e,h*.0017,4);
    const n=h<4?58:h>17?84:71,skirt=r(.055,.21);
    for(let i=0;i<n;i++){
      let f=skirt+(1-skirt)*(i+.45)/n;
      let b=dir+2.3999*i+r(-.37,.37),dx=cos(b),dz=sin(b),lit=.92+.26*dx-.14*dz;
      let l=radius*(.09+pow(1-f,.77))*r(.55,1.37),spread=r(.31,.66);
      let v=h*(.057+.041*(1-f)),droop=l*r(.13,.46)*(1.15-f);
      const c=shade(col,r(.66,1.07)*lit*(.84+.39*f));
      strip(twig,2,c,(u,s)=>{
        const [X,Y,Z]=top(f);
        let a=u*l,w=s*l*spread;
        return [X+dx*a-dz*w,Y+v*s-droop*u*(1.89-u)+.06*l*u*u,Z+dz*a+dx*w]
      },.47,1.27)
    }
    for(let i=0;i<3;i++)strip(0,1,shade(col,1.12),(f,s)=>{
      const [X,Y,Z]=top(.87+f*.14);
      return [X+.085*h*s*sin(i),Y,Z+.085*h*s*cos(i)]
    });
  }
  if(has('wedge')){
    for(const [x,z,h] of [[-53.4,208.1,2.3],[-54.3,209.8,1.89],[-55,207,2.12],[-53.5,206.5,1.6],
       [-42.3,212.3,1.26],[-43.8,211.4,2.25],[-42.8,212.4,1.57],[-41.39,211,1.12],[-36,210,1.48],
       [-49.7,204.37,1.04],[-47.8,204.88,1.47],[-51.1,205.2,1.6],[-52.4,206.1,1.7]]){
      slopeFir(x,ground(x,z)-.087,z,h,h*r(.24,.45),.89);
      for(let i=0;i<4;i++){
        const xx=x+r(-.73,.73),zz=z+r(-.73,.73);
        fern(xx,ground(xx,zz)-.08,zz,r(.37,.94))
      }
    }
  }
  // Aerial views still need actual treetops to interrupt the even DEM
  // edge at the head of Howe Sound and on the slopes below the lookout.
  if(one('chief','porteau')){
    const count=has('chief')?9400:5200;
    for(let i=0;i<count;i++){
      const x=r(-2360,340),z=r(-1920,1950),y=ground(x,z);
      if(y<waterY+.95||y>1014||Math.hypot(x,z)<176)continue;
      if(noise(x*.006,z*.009)<.286||noise(x*.032,z*.023)<.166)continue;
      const h=r(13,36),tone=shade(choose([0x1d372f,0x294533,0x253d2c,0x263f2d]),.57+.51*noise(x*.007,z*.019));
      const a=r(0,TAU),radius=h*r(.18,.29);
      for(let j=0;j<2;j++){
        const b=a+j*PI/2;
        strip(4+(i+j)%4,1,tone,(f,s)=>[x+radius*s*cos(b),y-h*.24+f*h,z+radius*s*sin(b)],.61,1.13)
      }
    }
  }
  const crowns=new Batch();
  for(const [x,y,z,h,kind] of outlierTrees){
    if(kind==='alouette'){
      const dist=Math.hypot(x-148,z-54);
      if(dist<122)slopeFir(x,y,z,h,h*r(.165,.239),r(.76,.95));
      else{
        const a=atan2(x-150,z-58),dx=cos(a),dz=sin(a);
        const w=h*r(.217,.314),tile=choose([4,5,6]);
        const tone=shade(choose(palette),r(.55,1.09)*(.86+.35*noise(.032*x,.046*z)));
        strip(tile,1,tone,(t,s)=>[x+dx*w*s,y-.83+h*t,z-dz*w*s],.58,1.22);
        if(dist<640)strip(tile,1,shade(tone,1.14),(t,s)=>[x+dz*w*s,y-.84+h*t,z+dx*w*s],.63,1.16)
      }
      continue
    }
    if(kind==='rim'){slopeFir(x,y,z,h,h*r(.114,.224),r(.81,1.09));continue}
    if(has('bay'))maple(x,y,z,h*.81);
    else{
      if(has('cove')||kind==='inlet'){
        // Indian Arm is viewed from above. Give the sunward shoulder of
        // each crown real depth, keeping the cutout for the fine tips.
        const group=noise(x*.031,z*.043),ridge=noise(x*.008,z*.014);
        const height=kind==='inlet'?h:h*(.55+.46*group+.27*ridge);
        const radius=height*(.156+.101*hash(x,z));
        const tone=blend(0x122c26,0x849441,.11+.46*group+.23*hash(z,x));
        const light=.61+.72*ridge+.24*noise(x*.13,z*.09);
        const tile=4+Math.floor(hash(x+7,z+5)*3);
        const a=Math.atan2(-x,-z),dx=cos(a),dz=sin(a);
        strip(tile,1,shade(tone,light),(t,k)=>[x+dx*k*radius*1.26,y-1.2+height*t,z-dz*k*radius*1.26],.52,1.37);
        if(kind==='inlet'&&Math.hypot(x,z)>1390)continue;
        const crown=(u,k)=>[x+u*dx+k*dz,z-u*dz+k*dx];
        for(let level=0;level<2;level++){
          const w=radius*(level?.63:1),top=[x,y+height*(level?.91:.71),z];
          const edge=i=>{
            const t=i*TAU/6+hash(x,z),r=w*(.81+.32*hash(i%6+x,z));
            const [X,Z]=crown(cos(t)*r,sin(t)*r);
            return [X,y+height*((level?.47:.18)+.13*hash(i%6+z,x)),Z];
          };
          for(let i=0;i<6;i++){
            const c=shade(tone,light*(.76+.35*cos(i*TAU/6+hash(x,z)-.64)));
            crowns.tri(edge(i),edge(i+1),top,shade(c,.52),shade(c,.73),shade(c,1.3));
          }
        }
        continue;
      }
      conifer(x,y-.25,z,h,0,8);

    }
  }
  function tuft(x,y,z,size,kind){
    const a=r(0,TAU),col=choose(kind===10?[0xb0a663,0xbdad78,0x9c9a51]:[0x799646,0x526f30,0x47672d,0x78943a]);
    for(let i=0;i<3;i++){
      const b=a+i*PI/3,w=size*r(.56,.86),sway=size*r(.06,.31);
      strip(kind,1,shade(col,r(.75,1.12)),(u,s)=>[x+w*cos(b)*s+sway*u,y+size*u,z+w*sin(b)*s],.54,1.21)
    }
  }
  function fern(x,y,z,k){
    const salal=r()<.38,col=choose(salal?[0x405b2e,0x406039,0x627932]:[0x849939,0x548037,0x779335,0x526b3c]);
    for(let j=0;j<9;j++){
      const b=j*2.4+r(-.25,.25),l=k*r(.54,1.12),w=l*(salal?.24:.13);
      const rise=r(1.1,1.61),droop=salal?.43:r(.53,.98),curl=r(-.46,.46);
      strip(salal?3:2,3,shade(col,r(.77,1.2)),(u,s)=>{
        const d=l*u*(salal?.65:1),v=s*w+curl*d*u;
        return [x+d*cos(b)-v*sin(b),y+l*u*(rise-u*droop)+w*s*curl,z+d*sin(b)+v*cos(b)]
      })
    }
  }
  function bloom(x,y,z,h,col){
    const X=x+h*r(-.34,.34),Z=z+h*r(-.34,.34);
    petals.rod([x,y,z],[X,y+h,Z],.006,0x49612f,.003,3);
    for(let j=0;j<9;j++){
      const b=j*2.4,w=.015+.0018*j,f=1-.021*j;
      const u=mix(x,X,f)+w*.65*cos(b),v=y+h*f,q=mix(z,Z,f)+w*.65*sin(b);
      petals.quad([u-w,v,q],[u,v-w,q+w],[u+w,v,q],[u,v+w,q-w],shade(col,.64),col)
    }
  }
  if(forest||has('bay')){
    const bay=has('bay'),view=has('cypress');
    for(let i=0;i<(bay?475:view?540:930);i++){
      const s=r(0,L),side=i%2?1:-1,dx=width(s)+(i%4===1||i%4===2?r(.12,1.8):r(1.84,7.83));
      const [x,,z]=pos(s,side*dx),y=ground(x,z);
      if(has('brandywine')&&z>1.05)continue;
      if(y<waterY+.27||roadDistance(x,z)<width(s)+.08)continue;
      if(has('lynn')&&y<119||has('light')&&y<4.2||has('grouse')&&abs(x)<13&&z>-7&&z<10)continue;
      if(bay&&(s>L*.73||r()<.55&&dx>3.5))continue;
      if(herbSparse(x,z))continue;
      const k=r(.36,1.04)*(.71+.48*noise(x*.8,z*.8));
      const rocky=has('light')||has('cove')&&z>-34;
      const grass=cold||view||bay||rocky||r()<.29;
      if(grass)tuft(x,y-.061,z,k*(bay?.62:view?.48:rocky?.5:.68),bay||rocky?10:11);
      else fern(x,y-.097,z,k);
      if(!bay&&dx<width(s)+3&&r()<(cold?.19:.091)){
        const col=choose(cold?[0x8b81d8,0xb1a8f3,0xe25242,0xf4efe0]:[0xe370ac,0xce5386,0xffefc6]);
        for(let j=0;j<4;j++)bloom(x+r(-.19,.19),y-.071,z+r(-.21,.21),k*r(.67,1.2),col)
      }
    }
  }
  function herbSparse(x,z){
    if(has('golden')&&(ground(x,z)<waterY+6.4||Math.hypot(x+63,z+52)<6.2||x>124&&z>20&&z<108))return true;
    if(has('bay'))return noise(x*.42,z*.35)<.52;
    if(has('light')||has('cove')&&z>-33)return noise(x*.51,z*.55)<.48;
    if(glacier&&ground(x,z)<waterY+1.1)return true;
    return noise(x*.38,z*.45)<.26
  }
  if(has('bay'))for(let i=0;i<9;i++){
    const s=i*8.25+1,[x,,z]=pos(s,-r(5.9,9.2));
    if(ground(x,z)>waterY+1)maple(x,ground(x,z),z,r(6.7,10.5))
  }
  if(village){
    for(const [x,z] of village.trees)maple(x,village.street(x,z),z,r(4.59,7.394));
    for(const [x,z] of village.planters){
      const y=village.street(x,z);
      wood.rod([x,y,z],[x,y+.605,z],.291,0x755043,.397,16,true);
      for(const k of [.161,.491])wood.rod([x,y+k,z],[x,y+k+.052,z],.307+k*.207,0x383631,.321+k*.206,16);
      for(let j=0;j<14;j++){
        const a=j*2.399,l=r(.049,.353),tx=x+l*cos(a),tz=z+l*sin(a);
        tuft(tx,y+.59,tz,r(.183,.443),10);
        bloom(tx,y+.53,tz,r(.354,.647),choose([0xc73e52,0xde3f71,0xffd968,0xfff2db]))
      }
    }
  }
  if(has('market')){
    for(let i=0;i<10;i++)maple(i*18-85,1.23,-157,r(8,14));
    for(let j=-28;j<38;j++){
      const x=j*8.9+r(-4.2,3.4);
      if(abs(x-141)<16)continue;
      maple(x,2.6,-201-r(1,25),r(8.7,19.6)+6*noise(x*.022,1));
    }
    for(const s of [4,21,35,49,63,77,89,95]){
      const [x,y,z]=pos(s,s===89?1.48:-1.48);
      wood.box(x,y+.26,z,.93,.58,1.16,0x755043);
      wood.box(x,y+.55,z,.99,.078,1.22,0x996a46);
      for(let j=0;j<8;j++){
        const tx=x+r(-.34,.34),tz=z+r(-.46,.46);
        tuft(tx,y+.53,tz,r(.37,.68),11);
        bloom(tx,y+.5,tz,r(.49,.82),choose([0xe75572,0xfbd15d,0xfff2db,0xfa7756]));
      }
    }
  }
  function foliageMaterial(kind){
    const vertexShader=kind==='HABITAT_SPRAY'?worldVert.replace('void main()', 'uniform float timeWind; void main()')
      .replace('hue=tint;', 'float tip=fract(uv.y*4.); wp.xz+=vec2(.032,.017)*tip*tip*sin(1.72*timeWind+wp.x*.74+wp.z*.52+wp.y*.28);hue=tint;'):worldVert;
    return new T.ShaderMaterial({
      side:T.DoubleSide,alphaToCoverage:kind==='HABITAT_SPRAY',uniforms:{...U,forestAtlas:{value:atlas}},defines:{[kind]:1,...(has('brandywine')?{FALLS_RIM:1}:{}),...(one('lake','joffre')?{LAKESIDE:1}:{})},vertexShader,
      fragmentShader:GLSL+siteLight+`
        varying vec3 wp,hue;
        varying vec2 coord;
        uniform sampler2D forestAtlas;
        uniform sampler2D sheet;
        void main(){
          vec3 c=hue;
          float coverage=1.;
          float d=length(wp-cameraPosition);
          #ifdef HABITAT_SPRAY
            vec4 cut=texture2D(forestAtlas,coord,-.39);
            float cutoff=mix(.33,.16,smoothstep(11.,100.,d));
            float edge=clamp(fwidth(cut.a)*.45,.025,.15);
            coverage=smoothstep(cutoff-edge,cutoff+edge,cut.a);
            if(coverage<.12)discard;
          #endif
          vec2 w=wp.xz+wp.y*vec2(-.94,.518);
          float g=N(w*.44)*.52+N(w*1.92)*.29+N(w*6.1)*.19;
          float openSky=d<110.?siteSun(wp):1.;
          float lit=mix(smoothstep(.42,.61,g),openSky,.61*(1.-smoothstep(41.,110.,d)))*(1.-.57*haze);
          vec3 ambient=mix(vec3(.58,.68,.78),vec3(1.34,1.22,1.04),lit);
          #ifdef HABITAT_SPRAY
            float tile=floor(coord.x*4.)+floor(coord.y*4.)*4.;
            float tip=fract(coord.y*4.);
            float fall=step(8.5,tile)+step(1.5,tile)*(1.-step(3.5,tile))*.47;
            c*=(.57+.74*cut.r)*ambient;
            c+=vec3(.122,.113,.031)*lit*tip*cut.r;
            c=mix(c,c*vec3(1.85,.84,.54),autumn*fall);
            c+=vec3(.046,.064,.025)*bloom*tip;
            c=mix(c,vec3(.79,.85,.86)*(.71+.33*cut.r),ice*.9*smoothstep(.28,.71,g));
          #endif
          #ifdef HABITAT_BARK
            vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
            vec2 axis=abs(n.xz);axis/=max(.01,axis.x+axis.y);
            vec2 st=vec2(dot(axis,wp.zx),wp.y);
            vec2 ux=.006+.488*abs(fract(wp.zy*vec2(.47,.24))*2.-1.);
            vec2 uz=.006+.488*abs(fract(wp.xy*vec2(.47,.24))*2.-1.);
            vec3 bark=mix(texture2D(sheet,uz).rgb,texture2D(sheet,ux).rgb,axis.x);
            float rib=N(st*vec2(23.,1.72)+N(wp.xz*5.8));
            c*=(.51+1.65*bark)*(.72+.53*rib)*ambient;
            c*=.77+.38*max(0.,dot(n,normalize(vec3(.78,.83,-.43))));
            float moss=smoothstep(.57,.78,N(wp.xz*2.6+.87*wp.y)*.67+rib*.33);
            c=mix(c,c*vec3(.81,1.11,.68),moss);
          #endif
          #ifdef HABITAT_FLOWER
            c*=ambient;
            c=mix(c,vec3(.66,.71,.62),ice*.86);
          #endif
          c=mix(c,c*vec3(.76,.777,.828),smoothstep(105.,420.,d));
          float leafY=dot(c,vec3(.225,.665,.11));
          #ifdef LAKESIDE
            float silva=smoothstep(151.,370.,d);
            c*=.90+.10*silva;
            c=mix(c,vec3(.39,.52,.66),.138*silva);
            c*=1.-.21*smoothstep(81.,137.,d)*(1.-silva);
          #endif
          #ifdef FALLS_RIM
            float veil=1.-exp(-max(0.,d-39.)*.002);
            c=mix(c,vec3(.57,.699,.751),veil*(1.-night));
          #endif
          c=mix(c,vec3(leafY)*vec3(1.05,1.,.965),.145)+vec3(.031,.024,.002)*openSky*(1.-night);
          gl_FragColor=vec4(grade(c,d,wp.y),coverage);
        }`
    })
  }
  if(crowns.ix.length)crowns.bake(decor,mat(U,'OBJECT',true));
  if(wood.ix.length)wood.bake(decor,foliageMaterial('HABITAT_BARK'));
  if(petals.ix.length)petals.bake(decor,foliageMaterial('HABITAT_FLOWER'));
  if(leaves.ix.length){
    const mesh=leaves.bake(decor,foliageMaterial('HABITAT_SPRAY'));
    mesh.userData.shadowLeaf=true;mesh.renderOrder=4
  }
  // Mesh resources are managed by visit.dispose(). Keep the single shared
  // atlas alive between sites because its lifetime matches the common grain.
  return {dispose(){}}
}
