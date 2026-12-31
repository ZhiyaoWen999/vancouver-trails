// Drive north from Coal Harbour. Distances in this file are progress
// along the mapped line, not highway kilometre markers or a road guide.
export const roadStops=[
 [0,'coal','Coal Harbour','煤港'],
 [2756,'stanley','Stanley Park','史丹利公园'],
 [11272,'cypress','Cypress','柏树山'],
 [16732,'light','Lighthouse Park','灯塔公园'],
 [31796,'highway','Lions Bay','狮子湾'],
 [43432,'porteau','Porteau Cove','波尔图湾'],
 [60600,'chief','Stawamus Chief','酋长岩'],
 [103556,'brandywine','Brandywine Falls','白兰地瀑布'],
 [112776,'wreck','Train Wreck','列车遗址'],
 [120796,'whistler','Whistler Village','惠斯勒村']
];
const roadExitRadius=178;
function roadBay(s){
 for(const [m] of roadStops){
   if(m&&abs(s-m)<103)return 1-ease(32,103,abs(s-m))
 }
 return 0
}
function roadLanes(s){
 const park=s>2070&&s<5712,city=s<2050||s>=119470;
 const twin=!park&&(s<72200||city);
 const width=twin?8.319:4.843;
 const r=park?5.912:width;
 return {park,city,twin,width:r,edge:r+roadBay(s)*6.811}
}
function roadLimit(s){
 if(s<2080||s>119460)return 13.86;
 if(s<7272||s>60662&&s<67076||s>115635)return 18.98;
 if(s>21132&&s<24312||s>50176&&s<53808)return 20.85;
 return s>72341?25.62:27.77
}

function roadSigns(S,root,map){
 const g=S.batch(),at=map.at;
 const panels=[
   [128,'WEST   HASTINGS','STANLEY   PARK    ↑'],[1136,'WEST   GEORGIA','LIONS   GATE   BRIDGE    ↑'],
   [2371,'STANLEY   PARK','SCENIC   STOP     ↗'],[3562,'LIONS   GATE   BRIDGE','NORTH   SHORE    ↑'],
   [5788,'WEST   VANCOUVER','WHISTLER       115 km'],[8073,'UPPER   LEVELS','HORSESHOE   BAY    ↑'],
   [10888,'CYPRESS','MOUNTAIN   ACCESS     ↗'],[16348,'LIGHTHOUSE   PARK','WEST   VANCOUVER    ↗'],
   [20717,'SEA   TO   SKY','SQUAMISH    •    WHISTLER'],
   [31412,'LIONS   BAY','VIEWPOINT     ↗'],[43048,'PORTEAU   COVE','PROVINCIAL   PARK     ↗'],
   [50814,'BRITANNIA   BEACH','SQUAMISH     ↑'],[60216,'STAWAMUS   CHIEF','TRAILHEAD     ↗'],
   [62462,'SQUAMISH','WHISTLER       58 km'],[71496,'GARIBALDI','WHISTLER       49 km'],
   [84837,'CHEAKAMUS','WHISTLER       36 km'],[96383,'WHISTLER       24 km','BRANDYWINE   FALLS    ↑'],
   [103172,'BRANDYWINE   FALLS','PROVINCIAL   PARK     ↗'],
   [112392,'TRAIN   WRECK','CHEAKAMUS     ↗'],[118660,'WHISTLER','VILLAGE   GATE    ↑'],
   [120449,'WHISTLER   VILLAGE','GONDOLA     ↗']
 ];
 for(const [s,name,note] of panels){
   const {edge}=roadLanes(s),[x,y,z,a]=map.pose(s,edge+3.619),P=bcFrame(x,z,a);
   const park=note.includes('↗'),bg=park?'#714b31':'#13533f';
   for(const b of [-1,1]){
     g.use('alloy').rod(P(b*2.506,y-3,0),P(b*2.506,y+5.298,0),.093,0x879696,.088,6);
     g.use('stone').box(...P(b*2.506,y+.1,0),.39,.61,.41,0xa6a298,a)
   }
   g.use().box(x,y+4.191,z,7.162,2.788,.199,0xebe9ce,a);
   S.sign(g,name,...P(0,y+4.84,.112),6.976,1.326,a,bg,'#fff8d9',.39);
   S.sign(g,note,...P(0,y+3.531,.112),6.976,1.291,a,bg,'#fff8d9',.39);
   if(park){
     g.use().box(...P(0,y+6.32,0),1.534,1.541,.144,0xe5e2c5,a);
     S.sign(g,'P',...P(0,y+6.32,.096),1.374,1.396,a,'#175684','#fff9ef',.49)
   }
 }
 // A simple game route plate; it belongs to the scenic route overlay.
 for(let s=2560;s<map.length;s+=3427){
   if(s<5850)continue;
   const {edge}=roadLanes(s),[x,y,z,a]=map.pose(s,edge+1.37),P=bcFrame(x,z,a);
   g.use('alloy').rod([x,y-4,z],[x,y+3.56,z],.064,0x8b9196,.057,4);
   g.use().box(x,y+2.586,z,1.441,2.084,.126,0xf8f5dd,a);
   S.sign(g,'B.C.',...P(0,y+3.241,.074),1.292,.564,a,'#194468','#fffcea',.35);
   S.sign(g,'99',...P(0,y+2.244,.074),1.292,1.349,a,'#f8f5de','#122331',.21)
 }
 S.mount(g,root,true)
}

function roadNarrows(S,root,map){
 const g=S.batch(),anchor=4236,W=472;
 const green=0x2b655c,trim=0x679285,black=0x173a34,stone=0xbfc1b3;
 const point=(s,h,k)=>{const [x,,z]=map.at(s,k);return [x,h,z]};
 const steel=(a,b,w,c,faces=5)=>g.use('paint',.16).rod(a,b,w,c,w,faces);
 const y=s=>map.pose(s)[1]+.37;
 // High tower cross-braces leave the drivable opening clear.
 for(const m of [anchor,anchor+W]){
   const angle=map.pose(m)[3];
   for(const side of [-1,1]){
     const a=point(m,3.142,side*12.17);
     g.use('stone').box(...a,11.849,15.313,17.721,stone,angle);
     const frame=(u,h)=>point(m+u,h,side*(12.638-.029*h));
     for(const u of [-2.63,2.63]){
       steel(frame(u,10),frame(u,111),1.038,green,4);
       for(let k=0;k<13;k++){
         const h=10.8+k*7.61;
         steel(frame(u,h),frame(-u,h+7.61),.32,trim,4);
         if(u>0)steel(frame(u,h),frame(-u,h),.519,black,4)
       }
       for(let k of [15,33,79,95]){
         const h=k<60?15:13;
         const pt=(x,y)=>point(m+u,y,x*(11.86-.023*y));
         steel(pt(1,k),pt(-1,k),.957,green,4);
         for(const j of [-1,1])steel(pt(j,k),pt(-j,k+h),.68,green,4)
       }
     }
     g.use('alloy').box(...frame(0,110.179),4.42,3.236,7.86,trim,angle);
     g.use('lamp',.563).ell(...frame(0,112.113),.485,.717,.465,0xe3442d,10,6)
   }
   for(const h of [53.73,77.66,95.19,109.376]){
     g.use('paint',.12).box(...point(m,h,0),21.54,2.2,6.867,green,angle);
     for(const f of [-1,1])g.box(...point(m+f*3.42,h+.491,0),22.35,.363,.396,trim,angle)
   }
 }
 const cable=m=>{
   const q=m-anchor;
   if(q<0)return 111+.39*q+.00089*q*q;
   if(q>W)return max(y(m)+.69,111-.378*(q-W)+.00062*(q-W)*(q-W));
   return 66.41+44.59*((q-236)/236)**2
 };
 for(let s=4044;s<5004;s+=8){
   const x=s+8;
   for(let b of [-1,1]){
     const k=b*8.027;
     steel(point(s,cable(s),k),point(x,cable(x),k),.363,green,9);
     if(s%16===12)steel(point(s,y(s)-1,k),point(s,cable(s),k),.094,green,6);
     steel(point(s,y(s)-3.45,k),point(x,y(x)-.21,k),.23,black,4);
     steel(point(s,y(s)-.21,k),point(x,y(x)-3.45,k),.23,green,4);
     steel(point(s,y(s)-3.45,k),point(x,y(x)-3.45,k),.416,black,4);
     if(s%32===12)g.use('lamp').ell(...point(s,cable(s)+.47,k),.202,.17,.202,0xffdda7,8,5)
   }
 }
 for(let s=3924;s<5516;s+=8){
   for(const side of [-1,1]){
     const k=side*6.089;
     const along=(m,l,h)=>map.at(m,l,h);
     g.use('stone').quad(along(s,k,.506),along(s+8,k,.506),along(s+8,8.2*side,.506),along(s,8.2*side,.506),0xb1b1a4);
     bcFence(g,map.at(s,side*8.1,.511),map.at(s+8,side*8.1,.511),1.62,2.05,green,5);
     if(s%40===4){
       const [x,h,z,a]=map.pose(s,k,.51),P=bcFrame(x,z,a);
       steel(P(0,h,0),P(0,h+7.98,0),.099,green);
       steel(P(0,h+7.96,0),P(-side*1.8,h+8.36,0),.072,green);
       g.use('lamp',.074).box(...P(-side*1.81,h+8.331,0),1.03,.205,.426,0xffe5b7,a)
     }
   }
   if(s>=5010&&s%48===36){
     const h=y(s);
     for(const k of [-1,1])g.use('stone').rod(point(s,-2,5*k),point(s,h-2,5*k),1.4,stone,1.47,8);
     g.use('stone').box(...point(s,h-1.84,0),16.12,2.8,4.73,stone,map.pose(s)[3])
   }
 }
 S.mount(g,root,true)
}


// Spread a carriageway, cut slopes, planting and settlement over one
// bounded stretch. Re-entering a stretch regenerates the same features.
const roadSpan=384;
function roadSegment(S,root,map,index,bank,stone){
 const begin=index*roadSpan,end=min(map.length,begin+roadSpan);
 const g=S.batch(),rocks=new Batch(),block=S.group(0,0,0,0,root),{pose,at,baseHeight}=map;
 const layer={...S,decor:block,mount:(b,parent=block)=>S.mount(b,parent,true)};
 bcWoodland(layer);
 const random=habitatRandom(513571+index*89),choose=L=>L[Math.floor(random()*L.length)];
 const saved=seed;seed=1324+index*109;
 const guard=0xb1afa4,grey=0x697777;
 const bridge=s=>s>=3924&&s<5516||s>=5852&&s<5896;
 const up=(p,d)=>[p[0],p[1]+d,p[2]];
 const edge=(m,b)=>{const l=roadLanes(m);return b<0?-l.width:l.edge};
 function span(a,b,k0,k1,c,y=.394){
   const q=(s,j)=>at(s,typeof j==='function'?j(s):j,y);
   g.quad(q(a,k0),q(a,k1),q(b,k1),q(b,k0),c)
 }
 function lamp(s,b,x0){
   const [x,y,z,a]=pose(s,b*x0,.338),P=bcFrame(x,z,a);
   const green=s<5720?0x214638:0x657675;
   g.use('alloy').rod(P(0,y-.33,0),P(0,y+8.69,0),.123,green,.074,6);
   g.rod(P(0,y+7.49,0),P(-b*.86,y+8.851,0),.061,green,.06,5);
   g.rod(P(0,y+8.69,0),P(-b*2.24,y+8.92,0),.079,green,.067,5);
   g.use().box(...P(-b*2.38,y+8.934,0),1.142,.227,.564,green,a);
   g.use('lamp',.677).box(...P(-b*2.38,y+8.806,0),.971,.074,.471,0xffdc9c,a)
 }
 function signal(s){
   const [x,y,z,a]=pose(s,9.68,.47),P=bcFrame(x,z,a);
   g.use('alloy').rod(P(0,y-.17,0),P(0,y+6.91,0),.143,grey,.097,8);
   g.rod(P(0,y+6.82,0),P(-8.04,y+6.82,0),.109,grey,.077,8);
   g.rod(P(0,y+5.792,0),P(-3.34,y+6.82,0),.074,grey,.054,5);
   for(const k of [-7.541,-3.839]){
     g.use().box(...P(k,y+6.339,0),.667,1.414,.327,0x282b28,a);
     g.box(...P(k,y+6.339,.16),.571,1.303,.067,0xf1ba32,a);
     for(let j=0;j<3;j++){
       const h=y+6.753-.418*j;
       g.use().rod(P(k,h,.174),P(k,h,.431),.194,0x20211c,.184,9,true);
       g.use(j===2?'lamp':'glass',.73).rod(P(k,h,.429),P(k,h,.454),.139,[0x432421,0x463c1b,0x41ff88][j],.14,10,true)
     }
   }
   for(let i=-7;i<=7;i++)span(s-5.78,s-2.28,i-.304,i+.304,0xdddccf,.412)
 }
 function house(m,b,offset,width,depth,urban){
   const [x,Y,z,a]=pose(m,b*offset),P=bcFrame(x,z,a);
   const bed=baseHeight(x,z);if(bed<.47||abs(bed-Y)>19)return;
   const H=urban?Y+.55:bed-.12,n=urban?choose([2,3,4,5]):choose([1,2,2,3]),h=n*3.346;
   const front=-b*width*.5;
   const fac=choose([0x94978e,0x9a684e,0xc6ac8c,0x827a6f,0xb9c4bd,0x638388]);
   g.use(urban?'block':'cedar').box(x,H+h*.5-3.2,z,width,h+6.4,depth,fac,a);
   g.use('stone').box(x,H+h-.162,z,width+.421,.372,depth+.429,0x515658,a);
   const pane=choose([0x225067,0x356474,0x254355,0x395464]);
   for(let j=0;j<n;j++){
     const level=H+j*3.346;
     if(urban&&j===0){
       g.use('glass').box(...P(front*1.002,level+1.566,0),.264,2.895,depth-.77,pane,a);
       const awning=choose([0x294a4e,0x732e20,0x2d4355,0x446536,0x76563d]);
       g.use().box(...P(front-b*.77,level+3.088,0),1.778,.314,depth-.44,awning,a);
       g.use('lamp',.15).box(...P(front-b*1.667,level+3.146,0),.055,.074,depth-.462,0xfdf0c1,a)
     }
     for(let t=-depth/2+1.91;t<depth/2-1;t+=3.047){
       if(!urban||j)g.use('glass').box(...P(front,level+1.791,t),.23,1.989,2.134,pane,a);
       g.use('stone').box(...P(front-.115*b,level+1.67,t-1.341),.196,3.32,.106,0xcfccba,a)
     }
     g.use('stone').box(...P(front-.112*b,level+.093,0),.288,.167,depth+.11,0xd5d2bb,a)
   }
   if(!urban){
     const tile=choose([0x3c5054,0x50342a,0x2d3540,0x614741]);
     for(let k of [-1,1]){
       const w=(width*.5+.825)*k,d=depth*.5+.86;
       g.use('cedar').quad(P(w,H+h,-d),P(w,H+h,d),P(0,H+h+2.93,d),P(0,H+h+2.93,-d),tile);
       g.tri(P(-width*.5,H+h,k*depth*.5),P(width*.5,H+h,k*depth*.5),P(0,H+h+2.91,k*depth*.5),fac)
     }
   }else g.use('alloy').box(...P(-1,H+h+.826,1.48),width*.53,1.726,depth*.4,0x65777c,a)
 }
 const asphalt=0x54565a,ivory=0xe5e2d6,yellow=0xebb42e;
 try{
  for(let s=begin;s<end;s+=4){
   const m=s+4,{twin,city,park,width,edge:right}=roadLanes(s),over=bridge(s);
   g.use('asphalt').quad(at(s,-width,.344),at(s,right,.344),at(m,edge(m,1),.344),at(m,edge(m,-1),.344),asphalt);
   g.use();
   if(park){
     for(const k of [-1.859,1.859])span(s,m,k-.069,k+.069,k<0?yellow:ivory)
   }else{
     for(const k of [-.176,.176])span(s,m,k-.064,k+.064,yellow)
   }
   if(twin&&s%12===0)for(const k of [-4.004,4.004])span(s,s+3.47,k-.073,k+.073,ivory);
   if(twin&&!city&&s>8090&&s<60848)bcJersey(g.use('stone'),at(s,0,.348),at(m,0,.348),.772,guard);
   for(const b of [-1,1]){
     const e=edge(s,b),next=edge(m,b);
     const E=at(s,e,.339),N=at(m,next,.339);
     const line=width-(park?.375:.643);
     if(b<0||roadBay(s)<.051||s%8===0)span(s,m,b*(line-.067),b*(line+.067),ivory);
     const r=city?4.49:.467;
     const A=at(s,e+b*r,.343),B=at(m,next+b*r,.343);
     const H=over?E[1]-.776:min(baseHeight(A[0],A[2])-2,E[1]-.86);
     const I=over?N[1]-.776:min(baseHeight(B[0],B[2])-2,N[1]-.86);
     const top=city?.172:0;
     g.use('stone').quad(up(E,top),up(N,top),up(B,top),up(A,top),city?0xc7c2b0:0x91897c);
     g.quad(up(A,top),up(B,top),[B[0],I,B[2]],[A[0],H,A[2]],over?0x345e51:0x999588,over?0x1f3831:0x585650);
     if(city){
       g.quad(E,N,up(N,.178),up(E,.178),guard);
       if(!roadBay(s)&&s%32===0)lamp(s,b,abs(e)+.841);
       if(!roadBay(s)&&s%24===0){
         const [x,y,z]=at(s,e+b*1.96,.471);
         layer.tree(x,y,z,random(6.6,11.3))
       }
       if(b>0&&s%136===108&&!roadBay(s))signal(s)
     }else{
       if(over||b===-1&&s<69920||roadBay(s)>.56){
         bcJersey(g.use('stone'),E,N,over?.53:.806,guard)
       }else if(!park||s%112<88){
         g.use('alloy').rod(up(A,.723),up(B,.723),.132,0xb0b3ab,.143,4);
         g.rod(A,up(A,.799),.085,grey,.084,4);
         if(s%16===0)g.use('lamp',.128).box(...up(A,.972),.119,.187,.104,b>0?0xf4efe0:0xfdd137)
       }
       if(!over&&(s<7680||s>115200||roadBay(s))&&s%40===0)lamp(s,b,abs(e)+.746)
     }
   }
   if(over){
     g.use('stone').quad(at(s,-width,-.396),at(m,edge(m,-1),-.396),at(m,edge(m,1),-.396),at(s,right,-.396),0x5f6360);
     if(s===5852||s===5892){
       const [x,h,z,a]=pose(s);
       g.box(x,h-3.4,z,19.641,6.24,2.47,0x838581,a)
     }
     continue
   }
   if(city&&s%24===12&&!roadBay(s)){
     for(let b of [-1,1])if(random()<.868)house(s,b,18.62,11.1,random(18,23.64),true)
   }
   if(!city&&s%16===4){
     const settlement=(s>8100&&s<19400||s>61240&&s<67350||s>115100||abs(s-31796)<680);
     if(settlement)for(let b of [-1,1])if(random()<.531)house(s,b,random(38,96),random(7,13),random(10,14),false);
     // Granite ledges above the road cut. Never put rock on an overpass.
     for(let b of [-1,1]){
       const k=edge(s,b)+b*random(5.876,9.615),[x,h,z,a]=pose(s,k);
       const bed=baseHeight(x,z),rise=bed-h;
       if(rise<.394||s<8080)continue;
       const ht=clamp(1.672*rise+random(2.2,7.641),3,34);
       rocks.addGeometry(bank[17],x,bed+.074*ht,z,-a+random(-.085,.088),random(4.607,7.452),ht,random(13.17,21.93),
        choose([0x837e77,0x565553,0x777471,0x67655c]))
     }
   }
  }
  const count=S.compact?1060:2004;
  for(let i=0;i<count;i++){
    const s=random(begin,end);
    if(bridge(s))continue;
    const k=roadLanes(s),b=i%2===0?1:-1;
    const n=i%4<2?random(1.61,22):random(20,295);
    const d=edge(s,b)+b*(k.city?random(24,178):n);
    const [x,h,z]=at(s,d),y=baseHeight(x,z);
    if(y<1.431||abs(s-6218)<20||k.city&&i%5||y<h-10&&n<6)continue;
    // Avoid the cut doubling back directly into the forest at tight ramps.
    if(s>5750&&s<8280||s>18200&&s<25400||s<2060||s>119180){
      let close=false;
      for(let u=max(0,s-437);u<min(map.length,s+437);u+=12){
        const [X,,Z]=at(u);
        if((x-X)**2+(z-Z)**2<15.751**2){close=true;break}
      }
      if(close)continue
    }
    if(n<9&&i%3!==0){
      const wide=random(1.1,5.16);
      layer.crown(x,y+.658,z,wide,wide*random(.61,1.36),choose([0x4c6d31,0x5f783b,0x476136,0x476632]),false,1)
    }else if(k.city||n<22&&i%9===2){
      if(k.city)layer.crown(x,y+7,z,9.6,11.9,0x556e33);
      else layer.tree(x,y-.12,z,random(4.92,9.7))
    }else{
      if(b<0&&s>20840&&s<61080&&(roadBay(s)||s%880<495)&&n<110)continue;
      const size=min(n*2.979+4.873,random(9.49,32.371))*clamp(.893+.24*sin(.007*s)+.16*cos(x*.03),.72,1.1);
      layer.fir(x,y-.093*size,z,size,undefined,n<12&&i%5===1&&!k.city)
    }
  }
  layer.flushLeaves();S.canopyMaterial=layer.canopyMaterial||S.canopyMaterial;
  S.mount(g,block,true);
  if(rocks.ix.length)rocks.bake(block,stone);
  return block
 }finally{seed=saved}
}


// Across the First Narrows the Capilano river mouth, low-rise West
// Vancouver, residential towers and the eastern industrial waterfront read
// as one panorama. Keep them visible beyond the active road sectors.
async function roadBackdrop(S,root,map){
 const layer={...S,decor:root,ground:map.baseHeight,mount:(b,p=root)=>S.mount(b,p,true)};
 bcWoodland(layer);
 const r=habitatRandom(651012),buildings=S.batch(),P=S.batch(),harbour=S.batch();
 const points=[];
 for(let m=0;m<19400;m+=14){
   const [x,h,z]=map.at(m);
   points.push([x,z,h,m])
 }
 const cells=new Map();
 for(const row of points){
   const [x,z]=row,key=Math.floor(x/128)+','+Math.floor(z/128);
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(row)
 }
 function blocked(x,z,d){
   const a=Math.floor(x/128),b=Math.floor(z/128);
   for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){
     const group=cells.get(i+','+j);
     if(group&&group.some(([X,Z])=>(X-x)**2+(Z-z)**2<d*d))return true
   }
   return false
 }
 for(let i=0;i<(S.compact?11700:20962);i++){
   const near=i%3===0;
   const x=near?r(-2755,1628):r(-5400,4190),z=near?r(-4830,-3412):r(-6961,-2243);
   const h=map.baseHeight(x,z);
   if(h<1.51||blocked(x,z,84)||z> -3520&&x> -1051)continue;
   if(z< -3450&&z> -5300&&h<54&&r()>.62)continue;
   layer.fir(x,h-2.31,z,r(11,34.4))
 }
 for(let i=0;i<811;i++){
   const x=r(-5809,4271),z=r(-5788,-3256),y=map.baseHeight(x,z);
   if(y<1.693||y>140||blocked(x,z,52))continue;
   const high=i%7===2&&x< -1638&&y<65;
   const h=high?r(41,104):r(6.7,30.6),w=r(15,39),d=r(18,41),a=r(-.41,.3);
   const pt=bcFrame(x,z,a),tint=pick([0xc5bdab,0x889898,0xddd5c5,0x9a9c95,0x8fa7b3]);
   buildings.use().box(x,y+h*.33,z,w,h*1.297,d,tint,a);
   buildings.use('block',r());
   for(let b of [-1,1]){
     const k=b*(d*.5+.061),uv=[0,0,Math.floor(w/3.38),Math.ceil(h/3.11)];
     buildings.tile(pt(-w*.49,y,k),pt(w*.49,y,k),pt(w*.49,y+h,k),pt(-w*.49,y+h,k),tint,uv)
   }
   if(high){
     for(let j=1;j<h/3.34;j++)buildings.use().box(x,y+3.34*j,z,w+.78,.441,d+1.174,tint,a);
     buildings.box(x,y+h+1.171,z,w*.68,3.86,d*.58,0x717c7f,a)
   }
 }
 // Open storage sheds and grain silos just east of the bridge.
 for(let i=0;i<6;i++){
   const x=-402+i*137,z=-3538-r(-66,154),y=map.baseHeight(x,z);
   if(y<0||y>39)continue;
   P.use('alloy').box(x,y+4.45,z,80,15,53,0x8d9f9c,-.31);
   P.box(x,y+12.31,z,81,1.71,54,0xd4d8d0,-.31);
   for(let j=0;j<5;j++){
     const a=x+33-j*14.27,b=z+48-j*3.4;
     P.use('stone').rod([a,y-8,b],[a,y+25.38,b],7.07,0xc7c7c0,7.1,10,true);
     P.use().box(a,y+26.57,b,8.63,2.92,6.55,0x8b8381,-.3)
   }
 }
 for(let i=0;i<18;i++){
   const x=r(-5157,1783),z=r(-3373,-2403),size=i%5===2?35:16;
   if(map.baseHeight(x,z)>-.5||blocked(x,z,58))continue;
   bcYacht(harbour,x,.14,z,r(0,TAU),size,i)
 }
 layer.mount(buildings);layer.mount(P);layer.mount(harbour);
 layer.flushLeaves();S.canopyMaterial=layer.canopyMaterial;
 layer.people=(add,still,speed)=>{
   const count=S.compact?41:87;
   for(let i=0;i<count;i++){
     const p=(i*5+3)%8,b=i%2?1:-1;
     const anchor=r(61,1619),k=b*r(10.77,12.06),v=speed(p),phase=r(0,92);
     add(p,t=>{
       const q=(v*t+phase)%92;
       const [x,h,z,a]=map.pose(anchor+abs(q-46),k);
       return [x,z,(q<46?0:PI)-a,h+.515]
     })
   }
 };
 await cityFootTraffic(layer);
 S.willDraw.push((cam,st)=>{if(st.ride?.tour&&st.ride.s<2290)layer.crowd(cam,st.t)})
}


// Track the village approach to the bus loop and the pedestrian entrance.
// The surrounding footprint layer is the one used from the gondola.
async function roadVillage(S,map,root,fleet){
 const dx=503288.5-491400.5,dz=5459560.5-5551259.5;
 const local=S.group(dx,0,dz,0,root);
 const path=[];
 for(let s=119012;s<map.length;s+=8)path.push(map.at(s));
 const clear=(x,z,r=25)=>path.some(([u,,v])=>(x-u)**2+(z-v)**2<r*r);
 const [x,y,z,a]=map.pose(map.length-16),P=bcFrame(x,z,a);
 const withinPlaza=(u,v)=>{
   const U=u+dx-x,V=v+dz-z;
   return abs(U*cos(a)+V*sin(a))<75&&abs(V*cos(a)-U*sin(a))<69
 };
 const layer={...S,decor:local,mount:g=>S.mount(g,local,true),d:{id:'whistler'},region:'whistler',
   base:(x,z)=>map.baseHeight(x+dx,z+dz),
   clearRoute:(poly,x,z,size)=>size<0||poly.some(([X,Z])=>withinPlaza(X,Z)||clear(X+dx,Z+dz,23))||clear(x+dx,z+dz,39)};
 await bcDistrict(layer);
 const trees={...S,decor:root,mount:b=>S.mount(b,root,true)};
 bcWoodland(trees);
 const r=habitatRandom(849894),g=S.batch();
 const earth=0x777265,bevel=0xe6d2ac,wood=0x6b422a,steel=0x2a3835;
 const tile=(u,h,w,W,H,L,c,mat='cedar')=>g.use(mat).box(...P(u,y+h,w),W,H,L,c,a);
 tile(0,-.872,-32,78,2.288,37.8,0x777a7c,'asphalt');
 tile(0,-.93,-24,44,2.41,36,0x777a7c,'asphalt');
 for(let i=0;i<3275;i++){
   const X=dx+r(-960,981),Z=dz+r(-789,957),h=map.baseHeight(X,Z);
   if(h<99||clear(X,Z,63))continue;
   const outer=abs(X-dx)>382||abs(Z-dz)>347;
   if(outer||r()<.35)trees.fir(X,h-1.14,Z,outer?r(11,31):r(6,17))
 }
 // Wood, stone piers and a covered village entrance frame the hand-off
 // to the footpath. Lift towers and downhill rides are in the next area.
 for(const b of [-1,1]){
   tile(b*8.767,1.05,-14,2.06,2.3,2.39,earth,'stone');
   tile(b*8.767,2.14,-14,2.321,.29,2.437,0xc6b798,'stone');
   for(const w of [-14.623,-13.384]){
     tile(b*8.767,4.73,w,.631,5.72,.612,wood);
     g.use('cedar').rod(P(b*8.76,y+4.72,w),P(b*5.618,y+6.107,w),.307,wood,.301,6)
   }
   tile(b*8.763,6.029,-12.95,.411,.719,.218,0xffd078,'lamp');
   for(let i=0;i<4;i++){
     const [X,,Z]=P((12+i*6.6)*b,0,-14.17);
     trees.fir(X,y+.08,Z,r(10.49,17.75),0x214936,true);
     g.use('stone').box(X,y+.194,Z,4.417,.862,3.68,0x8d8678,a)
   }
 }
 tile(0,7.078,-14,20.48,1.97,1.43,wood);
 tile(0,8.324,-14,22.24,.583,3.271,steel,'alloy');
 tile(0,6.109,-14,20.64,.237,1.866,bevel);
 S.sign(g,'WHISTLER    VILLAGE',...P(0,y+7.132,-13.231),16.208,1.563,a,'#243e37','#fff6db',.456);
 for(let j=0;j<5;j++){
   tile(11.82,1.527,-4.4*j+4.82,.203,2.79,.209,wood);
   tile(11.82,2.711,-4.4*j+4.82,.583,.52,.627,0xffd497,'lamp')
 }
 for(let j=0;j<6;j++){
   const u=-18.83+j*7.959,d=-32.4;
   tile(u,1.16,d,.44,2.33,.479,0x28373d,'alloy');
   tile(u,2.2,d,.777,.08,.688,bevel)
 }
 for(let b of [-1,1])for(let i=0;i<8;i++){
   const u=b*(12.508+3.25*i);
   tile(u,.286,-28,.077,.027,6.17,0xe6dfd3,'paint');
   if(i===7||i%3===2)continue;
   const m=fleet[(i+(b>0?1:0))%fleet.length].clone();root.add(m);m.visible=true;
   m.position.set(...P(u+b*1.63,y+.289,-28.131));m.rotation.y=-a+(i%2?PI:0)
 }
 // Timber façades flank a small covered drop-off loop.
 for(let j=0;j<4;j++){
   const u=(j-1.5)*21.27,w=-46-r(0,6.55),height=r(14.72,21.26);
   const c=[0xa06042,0xe3cfae,0x8b5e49,0xc49170][j];
   tile(u,height*.5-3,w,20.81,height+6,15.997,c);
   for(let k of [-1,1]){
     const pt=(b,front)=>P(u+b*10.94*k,y+height+(1-b)*4.3,w+front*9.85);
     g.use('alloy').quad(pt(0,1),pt(1,1),pt(1,-1),pt(0,-1),steel);
     g.use('cedar').tri(P(u-10.4,y+height,w+8*k),P(u+10.4,y+height,w+8*k),P(u,y+height+4.28,w+8*k),c)
   }
   tile(u+6.71,height+1.36,w+.281,1.78,5.4,2.045,earth,'stone');
   for(let l=1.569;l<height-1.194;l+=3.429){
     for(let b=-2;b<=2;b++){
       tile(u+b*3.9,l,w+8.133,2.34,2.21,.315,0x214252,'glass');
       tile(u+b*3.9,l,w+8.31,.11,2.261,.067,bevel);
       tile(u+b*3.9,l+.532,w+8.31,2.386,.123,.067,bevel)
     }
     tile(u,l-1.19,w+8.574,20.94,.284,1.41,wood)
   }
 }
 await roadLodge(S,root,trees,g,P,a,y,r);
 trees.flushLeaves();S.mount(g,root,true)
}

// Summer at the drop-off loop. The roadside lodge is a composite of the
// village's timber galleries and stone piers, with a sheltered shop arcade.
async function roadLodge(S,root,trees,g,P,a,y,r){
 const angle=a+PI/2;
 const wood=0x61341f,iron=0x283b3a,stone=0x857868,bevel=0xd0b689;
 const at=(u,h,w)=>P(u,y+h,w);
 const box=(u,h,w,U,H,W,c,m='cedar')=>g.use(m).box(...at(u,h,w),U,H,W,c,a);
 const roof=(u,h,w,depth,breadth,rise,base)=>{
   for(const b of [-1,1]){
     const top=(k,side)=>at(u+side*depth,h+rise*(1-k),w+b*k*breadth);
     g.use('alloy').quad(top(0,1),top(1,1),top(1,-1),top(0,-1),iron);
     const edge=top(1,-1),peak=top(0,-1);
     g.use('cedar').rod(edge,peak,.216,wood,.221,5);
     g.rod(edge,top(1,1),.19,wood,.19,5);
     for(let j=-depth+.4;j<depth;j+=.883)
       g.use('alloy').rod(at(u+j,h+.033,w+b*breadth),at(u+j,h+rise+.023,w),.042,0x344744,.043,5)
   }
   const face=u-depth+1.53;
   g.use('cedar').tri(at(face,h,w-breadth),at(face,h,w+breadth),at(face,h+rise,w),base);
   box(face-.122,h+.29,w,.147,.23,breadth*2,wood);
   box(face-.19,h+rise*.465,w,.24,rise*.968,.32,wood);
   for(let k=1;k<=5;k++)for(const b of [-1,1])
     box(face-.152,h+rise*(1-k/6)*.49,w+b*k*breadth/6,.233,rise*(1-k/6),.146,wood)
 };
 // The tangent changes through 90 degrees. Keep all objects outside
 // the widened shoulder at the scenic stop and ground them on the plaza.
 box(32,-1.17,21,26.51,2.761,85,0x9d9587,'stone');
 box(15.6,-1.861,45.7,53,3.715,31.7,0x637738,'stone');
 const names=['MOUNTAIN   SPORTS','LODGE','COFFEE','BIKE   SERVICE'];
 for(let j=0;j<4;j++){
   const tower=j===1||j===3,w=-6.75+j*17.15,u=tower?29:31.51,h=tower?15.79:12.64;
   const cream=[0xd2bc93,0xc19163,0xe1d3b5,0x99634b][j];
   box(u+8.9,h/2-1,w,17.8,h+2,17.13,cream,tower?'cedar':'stone');
   box(u+6.33,2.02,w,14.1,4.31,17.03,stone,'stone');
   box(u+.489,1.91,w,2.613,2.92,16.16,0x284455,'glass');
   const topY=h+.053;
   roof(u+8.94,topY,w,10.48,9.144,tower?5.54:3.91,cream);
   box(u+8,h+2.12,w+5,1.768,5.82,2.098,stone,'stone');
   box(u+8,h+5.133,w+5,1.967,.441,2.344,iron,'alloy');
   for(let b=-2;b<=2;b++){
     const v=w+3.417*b;
     box(u-2.89,1.277,v,.724,2.36,.751,stone,'stone');
     box(u-2.89,2.086,v,.478,3.627,.464,wood);
     box(u-.935,1.953,v,.338,3.533,.206,wood);
     for(const k of [-1,1]){
       g.use('cedar').rod(at(u-2.89,2.73,v),at(u-2.89,3.68,v+k*1.14),.139,wood,.144,5);
       box(u-.973,1.953,v+.85*k,.128,2.872,.083,bevel)
     }
     box(u-3.14,2.481,v,.27,.412,.277,0xffcd7e,'lamp')
   }
   box(u-1.646,3.94,w,3.49,.49,17.12,wood);
   g.use('alloy').quad(at(u-3.72,4.074,w-8.51),at(u+.32,4.979,w-8.51),
      at(u+.32,4.979,w+8.51),at(u-3.72,4.074,w+8.51),iron);
   S.sign(g,names[j],...at(u-3.801,3.803,w),j%3?5.26:9.51,1.137,angle,j===2?'#632e1e':'#1a3333','#ffe6b8',.459);
   const column=[-5.633,0,5.633];
   for(let k=0;k<(tower?3:2);k++){
     const level=5.27+k*3.48;
     for(const dw of column){
       const v=w+dw;
       box(u-.141,level+1.143,v,.316,2.376,3.73,wood);
       box(u-.337,level+1.143,v,.092,2.148,3.474,0x25485b,'glass');
       for(let sign of [-1,1])box(u-.421,level+1.143,v+sign*.693,.11,2.155,.09,bevel);
       box(u-.437,level+1.646,v,.109,.106,3.608,bevel);
       box(u-.788,level-.096,v,1.977,.245,4.484,wood);
       for(const sign of [-1,1]){
         box(u-.87,level+.922,v+sign*2.119,1.674,.139,.14,wood);
         box(u-1.662,level+.491,v+sign*2.119,.158,1.188,.136,wood)
       }
       box(u-1.712,level+.91,v,.134,.139,4.47,wood);
       for(let f=-6;f<=6;f++)box(u-1.649,level+.429,v+.319*f,.069,.918,.066,iron,'alloy');
       if(r()<.78){
         box(u-1.998,level+.661,v,.443,.394,1.863,wood);
         for(let b=-1;b<=1;b++){
           trees.crown(...at(u-2.03,level+.907,v+b*.672),1.265,.938,0x538238);
           trees.crown(...at(u-2.218,level+.952,v+b*.627),.872,.536,b===1?0xdf584b:0xe63c74,true)
         }
       }
     }
     box(u-.11,level-.191,w,.39,.51,17.12,wood)
   }
   for(let k=-1;k<=1;k+=2)box(u-.19,h*.632,w+8.387*k,.51,h*.724,.384,wood)
 }
 for(let j=0;j<6;j++){
   const w=-8.18+j*10.154,u=j<2?18.9:21.47;
   box(u,-1.592,w,3.047,4.519,4.49,stone,'stone');
   box(u,.743,w,3.447,.202,4.716,bevel,'stone');
   trees.tree(...at(u,.696,w),r(7.591,11.5));
   for(let i=0;i<8;i++){
     const X=u+r(-1.013,1.103),d=w+r(-1.783,1.74);
     trees.crown(...at(X,1.068,d),r(1.29,2.43),r(.72,1.486),0x466725);
     trees.crown(...at(X,1.498,d),r(.859,1.322),.683,i%2?0xd5517a:0xffc358,true)
   }
   if(j>1)bcBench(S,g,...at(u+.78,.204,w-3.312),a-PI/2)
 }
 for(let j=0;j<76;j++){
   const u=r(-19,45),w=r(38,72);
   if(u>19&&w<57)continue;
   const [x,,z]=at(u,0,w);
   trees.fir(x,y-2.43,z,r(11,28),j%3?0x234f46:0x445736)
 }
 const layer={...S,decor:root};
 layer.people=(add,still,speed)=>{
   for(let i=0;i<21;i++){
     const p=i%8,v=speed(p),phase=r(0,64),u=r(22.76,24.74);
     add(p,t=>{
       const q=(t*v+phase)%64;
       const [x,h,z]=at(u,.213,abs(q-32)-3);
       return [x,z,(q<32?0:PI)-a,h]
     })
   }
 };
 await cityFootTraffic(layer);
 S.willDraw.push((cam,st)=>{if(st.ride?.tour&&st.ride.s>120350)layer.crowd(cam,st.t)})
}

