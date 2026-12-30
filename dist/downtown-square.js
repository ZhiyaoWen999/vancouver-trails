// The former provincial courthouse faces šxʷƛ̓ənəq Xwtl’e7énḵ Square.
// A local landscape study in the arch takes the place of changing exhibits.
function gallerySquare(spec,custom){
 const {ground,block,batch,atlas,pool}=spec;
 for(const [id,y,h,part,q] of downtownBlocks){
    const X=q.filter((_,i)=>!(i%2)),Z=q.filter((_,i)=>i%2);
    if(min(...X)>-188&&max(...X)<-116&&min(...Z)>-116&&max(...Z)<-22)custom.add(id);
    if(min(...X)>-294&&max(...X)<-207&&min(...Z)<-103&&max(...Z)>-163)custom.add(id)
 }
 const sandstone=0xb5a48e,light=0xd4c3a6,base=0x61594d,copper=0x529184,bronze=0x405150;
 const poster=atlas.paint('harbour-sketch',768,512,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#f2d5aa');sky.addColorStop(.53,'#ef864d');sky.addColorStop(.54,'#557b83');sky.addColorStop(1,'#234d57');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='#fff1c3';g.beginPath();g.arc(541,125,79,0,TAU);g.fill();
    for(let j=0;j<4;j++){
      g.fillStyle=['#b75839','#693c42','#263d4c','#182f35'][j];
      g.beginPath();g.moveTo(0,307);
      for(let k=0;k<=w;k+=3)g.lineTo(k,134+32*j+63*sin(k/173+j*.632)+27*sin(k/39+j*3)+7.74*sin(k*.16+j)+2.3*cos(k));
      g.lineTo(w,299+j*6);g.lineTo(0,344+j*13);g.fill()
    }
    for(let i=0;i<63;i++){
      g.fillStyle=i%2?'#f4aa6840':'#e5c58b77';
      g.fillRect(566+94*sin(i*14.535)-.329*i,314+i*2.687,22+.49*i,3)
    }
    atlas.type(g,'VANCOUVER ART GALLERY',w*.5,45,690,37,'#273538','bold sans-serif',7);
    atlas.type(g,'COASTAL LIGHT',w*.436,423,586,74,'#fff0d6','bold serif',0);
    atlas.type(g,'A    L A N D S C A P E    S T U D Y',w*.309,484,414,18,'#f6cf93','sans-serif',2)
 });
 const y=ground(-151.55,-117);
 const plaza=-151.55;
 block(plaza,-118,19,6.921);
 batch(b=>{
    const F=streetFrame(b,plaza,y,-110.39,PI);
    F.box(0,8.446,-17.866,62.12,19.483,29.437,sandstone,2);
    F.box(0,8.953,-20.392,18.37,22.19,39.028,light,2);
    F.box(0,8.226,-58.3,54.918,19.408,54.2,sandstone,2);
    function cornice(q,w,h){
      for(const [offset,depth,thick,c] of [[-.879,.561,.237,base],[-.494,.72,.362,sandstone],[-.218,.802,.181,light],[.109,1.021,.27,light],[.342,1.12,.119,bronze]]){
         q.box(0,h+offset,depth*.45,w+depth*.8,thick,depth,c,2)
      }
    }
    function wing(g,W,bays){
       g.box(0,1.857,-.295,W,6.249,.942,base,2);
       for(let i=0;i<bays;i++){
          const u=(i+.5-bays*.5)*W/bays,width=W/bays;
          g.pane(u,1.868,.191,width*.519,1.82,0x191d1e,2,1,4);
          g.box(u,3.007,.25,width*.69,.203,.57,sandstone,2);
          g.pane(u,10.132,.19,width*.683,9.45,0x382f2e,2,2,1);
          for(let v of [5.01,9.761,14.971,16.33])g.box(u,v,.316,width,.286,.546,sandstone,2);
          for(let s of [-1,1]){
             const x=u+width*.413*s;
             g.box(x,10.171,.256,width*.197,10.822,.533,light,2);
             g.box(x,15.67,.362,width*.286,.615,.712,light,2)
          }
       }
       cornice(g,W,17.92);
       for(let i=0;i<bays*4;i++)g.box((i+.5-bays*2)*W/(bays*4),16.632,.49,.265,.352,.414,light,2)
    }
    for(const side of [-1,1]){
      wing(F.sub(side*19.598,0,-3.028),22.817,6);
      wing(F.sub(side*31.162,0,-18.737,-side*PI*.5),28.06,8);
      wing(F.sub(side*27.57,0,-58.927,-side*PI*.5),51.26,13);
      wing(F.sub(side*17.418,0,-85.486,PI),20.067,5);
      F.box(side*24.528,17.868,-18.367,10.064,.684,26.431,bronze,5)
    }
    const portico=(g,south=false)=>{
      g.box(0,9.007,-.261,18.319,19.977,.901,sandstone,2);
      for(let i=0;i<18;i++){
        const t=18-i;
        g.box(0,.105+i*.213,t*.383,16.727,.253,.417,shade(sandstone,.817+.067*(i%3)),2)
      }
      for(let i=-2;i<=2;i++){
        g.pane(i*1.75,5.855,.356,1.69,3.866,0x493b2f,2,1,4);
        g.box(i*1.75,7.355,.487,1.69,.244,.328,bronze,5)
      }
      for(const x of [-7.66,-5.23,5.23,7.66]){
        g.box(x,2.048,2,1.97,4.327,4.432,base,2);
        g.box(x,4.32,2.888,1.973,.512,2.347,light,2);
        g.tube([x,4.58,2.76],[x,16.427,2.76],.807,sandstone,.663,2,0,18);
        for(let a of [4.711,5.12,15.87,16.384])g.tube([x,a,2.76],[x,a+.214,2.76],.934,light,.923,2,0,16);
        g.box(x,16.839,2.757,1.793,.496,1.887,light,2)
      }
      g.box(0,17.932,1.536,18.339,2.017,4.799,sandstone,2);
      cornice(g.sub(0,0,3.74),18.48,18.975);
      const pediment=(z,h,k,c)=>{
        for(const s of [-1,1]){
          b.use(2).tri(g.P(0,h,z),g.P(s*k,h,z),g.P(0,h+k*.352,z),c)
        }
      };
      pediment(4.039,19.258,9.585,light);
      pediment(4.053,19.638,7.316,0x8c7c67);
      pediment(4.091,19.913,5.529,sandstone);
      for(const s of [-1,1]){
        g.tube([0,22.699,4.114],[s*9.766,19.274,4.114],.323,light,.323,2,0,4);
        g.tube([0,22.906,4.317],[s*9.92,19.408,4.317],.097,bronze,.089,5,0,4)
      }
      if(!south){
        g.print(0,12.293,3.688,11.927,8.023,poster,.29);
        g.print(0,17.812,4.007,13.775,.698,atlas.label('VANCOUVER ART GALLERY','#312923','bold serif',4,'',768,96),0)
      }
    };
    portico(F);portico(F.sub(0,0,-85.571,PI),true);
    const roof=F.sub(0,0,-17.172);
    for(const [r,a,R,H,c] of [[8.495,17.34,7.638,20.67,bronze],[7.252,20.67,6.608,23.52,sandstone],
          [6.916,23.527,6.785,23.829,bronze],[6.77,23.8,5.747,25.121,0x364d4d],[5.75,25.121,4.37,26.12,bronze],
          [4.37,26.12,2.31,26.86,bronze],[2.31,26.86,.263,27.293,bronze]]){
       roof.tube([0,a,0],[0,H,0],r,c,R,5,0,40)
    }
    for(let i=0;i<26;i++){
       const a=TAU*i/26;
       roof.tube([6.717*sin(a),23.78,6.717*cos(a)],[2.774*sin(a),26.701,2.774*cos(a)],.065,0x434e46,.052,5,0,4)
    }
    pool(plaza,-112,0xffcb87,18,.818,18)
 });

 // Hotel Vancouver: rusticated stone podium, stepped side wings,
 // a steep oxidised copper roof, dormers and paired chimneys.
 batch(b=>{
   const g=streetFrame(b,-250.54,29.12,-134.41,PI);
   const buff=0xd1c4a9;
   const block=(x,z,w,d,bottom,top,n,m)=>{
     const h=top-bottom,u=(top+bottom)*.5;
     g.box(x,u,z,w-.08,h,d-.08,buff,2);
     for(let j=0;j<4;j++){
        const a=j*PI*.5,q=g.sub(x,0,z,a).sub(0,0,.5*(j%2?w:d));
        const W=j%2?d:w;
        const bays=j%2?Math.round(d/2.78):n;
        q.pane(0,u,.117,W,h,0xdfd3bb,bays,m,6);
        for(let i=0;i<bays;i++){
          const px=W*((i+.5)/bays-.5);
          if(bottom<0){
            q.box(px,3.219,.174,W/bays*.743,5.011,.294,0x42372e,5);
            q.pane(px,3.203,.329,W/bays*.68,4.771,0x49443a,2,2,4);
            q.box(px,5.912,.364,W/bays*.93,.334,.61,light,2);
            q.box(px,.786,.183,W/bays*.91,.228,.635,light,2)
          }else if(bottom>42||W<24){
            if(i%3===0)q.box(px-W/bays/2,u,.161,.321,h,.467,buff,2);
            q.box(px,top-.805,.179,W/bays*.424,.695,.491,sandstone,2)
          }
        }
        if(bottom<0){
           q.box(0,6.316,.179,W+.11,.173,.848,buff,2);
           q.box(0,7.04,.164,W+.116,.247,.667,light,2);
        }
        for(let i=0;i<3;i++)q.box(0,top-.358+i*.368,.08,W+.273,.197,.781,light,2);
        for(const s of [-1,1])q.box(s*(W*.5-.264),u,.162,.726,h,.599,sandstone,2)
     }
   };
   block(0,0,78.2,56.5,-1.44,11.3,27,2);
   const canopy=g.sub(0,0,28.88);
   canopy.box(0,4.376,2.173,18.056,.767,5.382,0x2e3732,5);
   canopy.box(0,4.804,2.183,18.465,.154,5.463,0x806942,5);
   canopy.print(0,4.42,4.902,10.362,.462,atlas.label('HOTEL  VANCOUVER','#f9da89','bold serif',12),.87);
   for(const i of [-7,-3.5,3.5,7]){
     canopy.tube([i,.076,3.559],[i,4.077,3.559],.125,bronze,.108,5);
     canopy.tube([i,3.74,3.559],[i,4.052,3.559],.173,0xb88d47,.397,5);
     canopy.box(i,3.951,3.073,.767,.136,.793,0xffd993,0,0,1.6)
   }
   pool(-250,-164,0xfed8a1,14,.71,9);
   block(0,0,73.6,47.1,11.3,42.43,29,9);
   for(const side of [-1,1]){
     block(side*29.49,.557,19.5,55.8,11.3,28.54,6,5);
     block(side*29.49,.557,16.1,51.1,28.547,55.7,6,8);
     g.box(side*29.49,56.33,.523,15.74,1.247,50.97,copper,5);
     // Projecting end bay, corner fins and a lower copper parapet.
     const end=g.sub(side*37.626,0,0,-side*PI/2);
     end.box(0,41.419,.969,25.493,26.081,1.887,buff,2);
     end.pane(0,41.53,1.921,25.5,26.4,0xe7dcc5,9,8,6);
     for(let i=-3;i<=3;i+=2)end.box(i*4.244,41.633,1.93,.492,26.509,.757,buff,2);
     for(const t of [28.515,49.38,53.581,54.487])end.box(0,t,2.154,26.177,.462,.787,light,2);
     for(const i of [-1,1]){
       const pier=end.sub(i*21.931,0,0);
       for(const u of [-2.813,2.813]){
         pier.box(u,42.235,.41,.462,27.2,.935,light,2);
         pier.tube([u,55.83,.41],[u,57.72,.41],.389,buff,.241,2);
         pier.tube([u,57.72,.41],[u,61.32,.41],.279,copper,.012,5);
       }
     }
   }
   block(0,0,53.85,24.4,42.4,63.67,17,6);
   block(0,0,49.72,23.91,63.715,70.07,19,2);
   function hip(x,y,z,w,d,h,r){
      const base=(s,t)=>g.P(x+s*w*.5,y,z+t*d*.5);
      const top=s=>g.P(x+s*r*.5,y+h,z);
      for(const s of [-1,1]){
        b.use(5).quad(base(-1,s),base(1,s),top(1),top(-1),shade(copper,s>0?1.144:.91));
        b.use(5).tri(base(s,1),base(s,-1),top(s),shade(copper,.917));
        g.tube([x+s*w*.5,y,z+d*.5],[x+s*r*.5,y+h,z],.139,bronze,.122,5,0,4)
      }
   }
   hip(0,70.461,0,51.721,25.412,20.558,31.394);
   for(let i=-3;i<=3;i++){
     for(const side of [-1,1]){
       const x=i*5.472;
       g.box(x,71.751,side*11.888,2.018,4.087,1.772,buff,2);
       g.box(x,72.014,side*12.792,1.375,2.739,.05,0x243033);
       hip(x,73.59,side*11.897,2.449,2.579,2.13,.11)
     }
   }
   for(const s of [-1,1]){
     // Dormers on the two end slopes above the side wings.
     const end=g.sub(s*25.637,0,0,-s*PI/2);
     for(let level=0;level<3;level++){
       const h=71.837+level*5.119,N=3-level;
       for(let i=-N;i<=N;i++){
         const z=-level*2.483;
         end.box(i*2.123,h,z,1.161,2.092,1.857,buff,2);
         end.box(i*2.123,h,z+.973,.8,1.479,.1,0x272c2d);
         end.tube([i*2.123,h+.916,z],[i*2.123,h+2.442,z],1.16,copper,.061,5,0,4)
       }
     }
     g.box(s*15.824,87.235,0,2.745,12.616,3.93,base,1);
     g.box(s*15.824,92.934,0,3.381,.49,4.406,sandstone,2);
     hip(s*23.62,69,0,8.642,8.949,9.847,.165);
     for(const u of [21.7,24.67])for(const k of [-1,1])g.box(s*u,69.436,k*4.41,1.37,6.661,2.03,light,2)
   }
 });
 // Granite plaza furniture, accessible paths and café tables.
 batch(b=>{
   const charcoal=0x484b49;
   const stand=(x,z)=>{
     const f=streetFrame(b,x,ground(x,z),z);
     f.box(0,.159,0,3.13,.319,1.41,0x807a70,2);
     f.box(0,.356,0,3.217,.101,1.493,0xa9a297,2);
     for(let i=-3;i<=3;i++)f.box(0,.448,.16*i,3.12,.084,.145,0x875b41,3);
     block(x,z,3.217,1.513)
   };
   for(let h of [-158.723,-142.58,-128.19])for(let x of [-181.436,-122.238])stand(x,h);
   for(let side of [-1,1]){
     for(let j=0;j<4;j++){
        const x=plaza+side*31.152,z=-151.22+j*10.8;
        const f=streetFrame(b,x,ground(x,z),z);
        f.tube([0,0,0],[0,6.9,0],.109,bronze,.063,5);
        f.box(0,6.921,0,.732,.117,.469,charcoal);
        f.box(0,6.811,0,.568,.041,.443,0xffdd9c,0,0,1.834);
        pool(x,z,0xffbf71,11,.366);block(x,z,.23,.23)
     }
   }
   for(let j=0;j<7;j++){
     const x=-123.66-j*10.051,z=-3.59+(j%2)*6.152;
     const f=streetFrame(b,x,ground(x,z),z);
     f.tube([0,0,0],[0,.765,0],.044,bronze);
     f.tube([0,.726,0],[0,.789,0],.423,0x668552);
     for(let side of [-1,1]){
       const g=f.sub(side*.647,0,0,side*PI*.5);
       for(let r of [-1,1]){
          g.tube([r*.19,0,.21],[r*.19,.44,-.13],.014,0x72913e);
          g.tube([r*.19,0,-.182],[r*.19,.849,-.172],.015,0x72913e);
       }
       for(let j=-2;j<=2;j++)g.box(0,.455,j*.086,.45,.023,.071,0x849f39,5);
       g.box(0,.776,-.207,.446,.135,.033,0x8aa647,5)
     }
     block(x,z,1.93,.715)
   }
 });
 // Glass roof of the subterranean rink at Robson Square.
 batch(b=>{
   for(const x of [-170.33,-133.37]){
     const z=15.011;
     const f=streetFrame(b,x,ground(x,z),z);
     const point=(u,t)=>f.P(cos(u)*8.718*cos(t),.419+3.607*sin(t),sin(u)*8.718*cos(t));
     for(let j=0;j<24;j++){
       const at=(i,k)=>point((j+i)*TAU/24,k*PI/14);
       for(let k=0;k<7;k++){
         b.use(5).quad(at(0,k),at(1,k),at(1,k+1),at(0,k+1),0x53818d);
         b.use().rod(at(0,k),at(0,k+1),.067,bronze,.061,4);
         b.rod(at(0,k),at(1,k),.059,bronze,.056,4)
       }
     }
     f.tube([0,-.29,0],[0,.436,0],8.8,base,8.816,2,0,32);
     block(x,z,17.6,17.6)
   }
 })
}
