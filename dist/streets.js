// Mapped street axes, footprints and commercial frontages. X is east and
// Z is south. The village streets meet the two gangways at the top deck.
function stevestonStreets({decor,U,village,b,sign,logs,boards,panel,animations,maps}){
 const shopfront=villageWindows({decor,U,maps,village});
 const {bay,street}=village,rand=habitatRandom(809),box=b.box.bind(b);
 const {hypot,round,ceil}=Math;
 const masonry=new Batch(),paving=new Batch(),leaves=new Batch(),fixtures=new Batch();
 const white=0xf4edda,stone=0xc5bca8,flax=0xd4b67c,asphalt=0x565657,slate=0x354248,iron=0x283032;
 const sashes=0x213940,cream=0xefe7d4,red=0x9e392c,blue=0x335967,cedar=0x8b5c3d;
 const walls=[0xbfa783,0x8c4937,0xe4d2b3,0x93a3a1,0xba895e,0x783a32,0xcab79c,0xded7c6,0xb49379,0x69928b];
 const trim=[0x314646,0x733d2b,0x385653,0x415361,0x71544a,0x86372f,0x946837];
 function section(x,z,u,w,d=.0){
   return [x+u,street(x+u,z+w)+d,z+w]
 }
 function area(x0,z0,x1,z1,color,above=0){
   paving.quad(section(x0,z0,0,0,above),section(x0,z1,0,0,above),section(x1,z1,0,0,above),section(x1,z0,0,0,above),color)
 }
 // Graded ribbons, with each edge sampled independently across the rise
 // to Bayview. Elevated dock planking is kept free of pavement.
 function ribbon(A,B,l,r,c,dy=0,step=2.28){
   const [x,z]=A,dx=B[0]-x,dz=B[1]-z,d=hypot(dx,dz),n=ceil(d/step);
   const edge=(j,u)=>section(x+dx*j/n,z+dz*j/n,-dz*u/d,dx*u/d,dy);
   for(let j=0;j<n;j++)paving.quad(edge(j,l),edge(j,r),edge(j+1,r),edge(j+1,l),c)
 }
 // Service yards and striped parking bays open onto Second Avenue. None
 // of the new surface meshes replaces a sample in the ground-height grid.
 for(const [l,r,start,end] of [[62.8,107,-109.86,-75.2],[62.72,76,-76,-33.16],
   [4.1,45.23,-91.45,-55.65],[64.1,104,-156.83,-141.01],[111,151,-141.88,-123.2]]){
   for(let x=l;x<r;x+=1.45)ribbon([x,start],[x,end],0,-min(1.46,r-x),asphalt,-.059)
 }
 for(let i=0;i<8;i++){
   const z=-107+i*3.307;
   ribbon([66.446,z],[71.65,z],-.058,.058,cream,-.041)
 }
 for(let i=0;i<7;i++){
   const z=-83.72+i*3.464;
   ribbon([37.731,z],[43.06,z],-.06,.06,cream,-.041)
 }
 for(let x=62;x<129;x+=1.42)ribbon([x,bay(x)+5],[x,bay(x)+17.08],-1.42,0,stone,-.069);
 const axes=[-56.51,54.04,165.29,276];
 function road(A,B,r,w,relief,except){
   const d=hypot(A[0]-B[0],A[1]-B[1]),pos=t=>A.map((x,i)=>mix(x,B[i],t/d));
   ribbon(A,B,-w,w,stone,-.046+relief);
   ribbon(A,B,-r,r,asphalt,-.029+relief);
   for(let u=0;u<d;u+=1.42){
     if(except(...pos(u+.71)))continue;
     let P=pos(u),Q=pos(min(u+1.407,d));
     for(let s of [-1,1]){
       ribbon(P,Q,r*s,w*s,shade(stone,rand(.93,1.07)),relief);
       ribbon(P,Q,(r-.18)*s,r*s,white,relief+.014);
       ribbon(P,Q,(r-.24)*s,(r-.18)*s,0x494545,relief-.017)
     }
     if(u%5.68<1.43)ribbon(P,Q,-.053,.053,0xf5c75c,relief-.016)
   }
 }
 for(let x of axes){
   const end=x<0?-41:bay(x);
   road([x,-257],[x,end],x<0?4.97:5.56,x<0?7.48:10,.002,(x,z)=>abs(z+132.36)<6.4||z>bay(x)-5.93);
 }
 road([-184,-132.36],[307,-132.36],5.49,10.26,.016,x=>axes.some(a=>abs(x-a)<6.38));
 road([-80,bay(-80)],[221,bay(221)],4.619,7.174,.025,x=>axes.some(a=>abs(x-a)<6.05));
 road([221,15.38],[311,15.38],4.619,7.32,.025,x=>abs(x-276)<6.08);
 for(let x of axes){
   for(let s of [-1,1]){
     for(let j=0;j<10;j++){
       let u=-4.53+j*.998;
       area(x+s*6-1.11,-132.36+u,x+s*6+1.11,-131.92+u,white,.046);
       area(x+u,-132.36+s*6-1.11,x+u+.439,-132.36+s*6+1.11,white,.046)
     }
     area(x+s*8-.096,-137.1,x+s*8+.096,-127.5,cream,.049)
   }
 }
 for(let j=0;j<10;j++){
   const x=49.68+j*.987,z=bay(x);
   ribbon([x,z-4.214],[x,z+4.214],-.223,.223,white,.052);
 }
 for(let i=0;i<7;i++){
   const x=48.844+i*1.65;
   ribbon([x,-15.96],[x,15.42],-.798,.798,i%2?0xb68864:0xc99f77,-.042)
 }
 // A broad paved landing stretches back to the cannery car park.
 for(let x=-118;x<10;x+=2){
   const far=village.wharf.world((x-28)/.978,3)[1];
   ribbon([x,-45.63],[x,far],-1,1,x<-48?0x716f68:0xab9f8c,-.07)
 }
 for(let x=-113;x<-60;x+=3.44)ribbon([x,-41.18],[x,-35.37],-.052,.052,cream,-.041);
 function wallFace(x,z,a,y0=street(x,z)){
   const cs=cos(a),sn=sin(a);
   const pt=(u,y,t)=>[x+u*cs+t*sn,y+y0,z-u*sn+t*cs];
   const part=(u,y,t,w,h,d,c,geo=b)=>geo.box(...pt(u,y,t),w,h,d,c,-a);
   const label=(u,y,t,w,h,title,sub,bg,ink)=>sign(...pt(u,y,t),w,h,title,sub,bg,ink,a);
   function bayWindow(u,y,w,h,k=white,depth=0){
     part(u,y,depth+.053,w+.155,h+.162,.113,k);
     part(u,y,depth+.124,w,h,.061,sashes);
     part(u,y+.006,depth+.163,.046,h,.036,k);
     part(u,y+h*.086,depth+.176,w+.036,.044,.032,k);
     part(u,y-h/2-.08,depth+.102,w+.281,.091,.273,k);
     part(u,y+h/2+.107,depth+.095,w+.205,.08,.236,shade(k,.812))
   }
   function facade(u,width,title,colour,sub='',bg='#164141',awn=true,offset=0){
     const q=offset;
     part(u,1.899,q,width,4.148,.232,colour);
     for(let s of [-1,1])part(u+s*(width*.5-.071),1.91,q+.156,.155,3.975,.211,white);
     part(u,.322,q+.118,width-.19,.68,.132,shade(colour,.723));
     const n=max(2,round((width-1.33)/1.243));
     const w=(width-.459)/n;
     for(let j=0;j<n;j++){
       const left=u-width*.5+.221+j*w,x=left+w*.5;
       const door=j===Math.floor(n*.5);
       part(x,1.612,q+.135,w-.033,2.461,.127,cream);
       part(x,door?1.355:1.653,q+.182,w-.129,door?2.553:2.094,.074,sashes);
       part(x,2.368,q+.264,w-.083,.073,.083,white);
       if(door){
         part(x,.337,q+.264,w-.097,.638,.073,colour);
         shopfront.entrance((u,v,t)=>pt(x+u,v,q+.321+t),a,w-.109,colour)
       }else{
         part(x,.566,q+.242,w-.026,.107,.226,white);
         shopfront.small(title,j,n,(u,v,t)=>pt(x+u,v,q+.223+t),a,w)
       }
     }
     part(u,3.36,q+.162,width-.213,.921,.116,shade(colour,.52));
     label(u,3.351,q+.229,width-.258,.854,title,sub,bg);
     part(u,3.931,q+.153,width+.066,.149,.451,white);
     if(awn){
       const wn=ceil(width/.442);
       for(let j=0;j<wn;j++){
         const v=u-width*.5+width*j/wn,e=v+width/wn;
         const col=j%2===0?colour:cream;
         b.quad(pt(v,2.967,q+.211),pt(e,2.967,q+.211),pt(e,2.458,q+1.271),pt(v,2.458,q+1.271),col);
         part((e+v)*.5,2.379,q+1.267,e-v,.165,.037,col)
       }
     }
   }
   return {pt,part,label,bayWindow,facade}
 }
 // A polygon shell is retained even behind most detailed frontages. A few
 // detached units replace the corresponding shop end of a footprint.
 const excluded=new Set([178063735,177915863,1300057952]);
 for(const [id,points] of stevestonMap.blocks){
   if(excluded.has(id))continue;
   const south=points.reduce((a,p)=>max(a,p[1]),-300);
   const cx=points.reduce((a,p)=>a+p[0],0)/points.length,cz=points.reduce((a,p)=>a+p[1],0)/points.length;
   const wharfBlock=id===1300057950||id===1300057951;
   const floating=id===177915864;
   const onPiles=south>10;
   const n=id%7===1||id%7===4?2:id%5===2&&cx>190?3:1;
   const base=floating?1.57:street(cx,cz),h=wharfBlock?8.034:base+4.4+(n-1)*3.06+rand(-.39,.49);
   const brick=id%4===1,geo=brick?masonry:b;
   const tone=brick?[0x884338,0xa55a43,0x883d32][id%3]:walls[id%walls.length];
   const poly=points.map(([x,z])=>new T.Vector2(x,z));
   for(const [i,j,k] of T.ShapeUtils.triangulateShape(poly,[])){
     const top=k=>[points[k][0],h-.164,points[k][1]];
     b.tri(top(i),top(j),top(k),0x535054);
     if(onPiles){
       const p=i=>[points[i][0],base-.181,points[i][1]];
       boards.tri(p(i),p(k),p(j),cedar)
     }
   }
   const ccw=T.ShapeUtils.area(poly)>0;
   for(let j=0;j<points.length;j++){
     let [x,z]=points[j],[X,Z]=points[(j+1)%points.length];
     if(ccw){[x,X]=[X,x];[z,Z]=[Z,z]}
     const angle=-atan2(Z-z,X-x),len=hypot(X-x,Z-z),u=(x+X)/2,v=(z+Z)/2;
     const f=wallFace(u,v,angle,0);
     const foot=onPiles?base-.066:.03;
     geo.quad([x,foot,z],[X,foot,Z],[X,h,Z],[x,h,z],shade(tone,.735),tone);
     if(onPiles){
       const deck=base-.009;
       f.part(0,deck-.175,.174,len+.253,.344,.994,0x674b36,boards);
       f.part(0,deck-.086,.56,len+.193,.096,.217,stone);
       const count=max(1,Math.ceil(len/3.97));
       for(let k=0;k<count;k++){
         const u=(k+.5)*len/count-.5*len;
         logs.rod(f.pt(u,.073,.264),f.pt(u,deck-.13,.264),.238,0x674c36,.209,7,true);
         f.part(u,deck-.553,.296,.568,.466,.517,0x423d31)
       }
     }
     if(len<1.25)continue;
     f.part(0,h-.074,0,len+.143,.152,.28,slate);
     f.part(0,h-.291,.047,len+.061,.18,.126,stone);
     if(len<3.1)continue;
     const waterfront=onPiles&&v>8.94&&(cos(angle)>.3||!wharfBlock);
     const facingStreet=abs(v+132.36)<21||axes.some(a=>abs(u-a)<15.7)||abs(v-bay(u))<17;
     const bays=min(17,max(1,Math.floor(len/3.05))),d=len/bays;
     const custom=(id===1328562358&&u<90.69)||[1300057951,178063721,178063736,178064167,1328562361,1300057950].includes(id);
     for(let i=0;i<bays;i++){
       const t=(i+.5)*d-len*.5;
       for(let k=1;k<n;k++)f.bayWindow(t,h-k*3.07+1.068,1.228,1.599,k%2?white:stone);
       if(waterfront){
         f.bayWindow(t,base+1.798,min(2.076,d*.78),1.539,stone);
         f.part(t,base+2.795,.39,d+.018,.17,.732,trim[id%7]);
         f.part(t-d*.46,base+1.83,.216,.146,3.694,.376,cedar)
       }else if(facingStreet&&!custom){
         f.part(t,base+1.856,.056,d-.377,2.377,.183,cream);
         f.part(t,base+1.856,.165,d-.61,2.102,.071,sashes);
         f.part(t,base+1.856,.216,.084,2.111,.062,white);
         f.part(t,base+2.43,.23,d-.553,.084,.044,white);
         if(i%3===0){
           f.part(t,base+1.143,.255,.944,2.282,.071,trim[id%7]);
           f.part(t,base+1.51,.298,.774,1.311,.048,0x1e383f)
         }
       }
     }
     if(facingStreet&&!custom&&!waterfront){
       f.part(0,base+3.565,.075,len,.718,.098,trim[id%7]);
       f.part(0,base+3.043,.423,len,.156,.934,shade(trim[id%7],1.195))
     }
   }
   if(south<-45&&id%3!==2){
     box(cx,h+.251,cz,1.708,.72,1.226,0x978b77);box(cx,h+.631,cz,1.772,.12,1.365,slate)
   }
 }
 // Photo reference from across Moncton shows recessed sash windows on the
 // red brick storey above the white Nikaido fascia. No wall crosses the door.
 const hep=wallFace(76.939,-122.361,PI),{part}=hep;
 part(0,6.754,-6.31,26.632,3.62,12.67,0x9e503b,masonry);
 for(const y of [5.032,8.252,8.482])part(0,y,.027,26.81,.119,.322,y<6?iron:0x864632);
 part(0,8.61,-6.31,26.996,.166,12.91,0x454546);
 for(let j=0;j<12;j++){
   const x=-12.112+j*2.21;
   hep.bayWindow(x,6.732,1.12,1.806);
   part(x,7.828,.056,1.47,.176,.272,0xb2644c,masonry)
 }
 // Adjacent unit boundaries follow Moncton, including the toy shop.
 part(4.542,2.314,-6.39,17.731,5.208,12.64,0xae5a42,masonry);
 hep.facade(9.244,7.84,'HEPWORTH  BLOCK',0x476560,'3580  MONCTON  ST','#334b50',false,.093);
 part(-4.396,2.226,-.038,1.73,5.032,.362,0xa45238,masonry);
 for(let x of [-5.23,-3.536,5.367])part(x,2.391,.158,.151,4.862,.321,cream);
 const stores=[
   [-12.22,-123.41,PI,10.47,'Dave’s Fish & Chips',red,'3460  MONCTON','#89332b'],
   [33.621,-123.641,PI,12.81,'Steveston Thrift Shop',0x375e63,'3560  MONCTON','#214448'],
   [100.36,-122.66,PI,7.54,'Moncton Pizzeria',red,'3680  MONCTON','#692f24'],
   [63.97,-59.05,-PI/2,3.327,'Outpost Mini Donuts',0x204a58,'','#234455'],
   [63.97,-55.958,-PI/2,2.851,'Sally’s',red,'ICE CREAM','#902c37'],
   [68.526,-50.65,-PI/2,8.528,'Vancouver Whale Watch',0x245f76,'12240  SECOND  AVENUE','#153455'],
   [70.987,-72.83,-PI/2,7.09,'B&P Ice Cream Coffee',0x3d7473,'12220  SECOND  AVENUE','#2c5655'],
   [70.987,-65.23,-PI/2,7.64,'Beauty Within',0x755363,'','#674556'],
   [67.428,-41.54,-PI/2,3.772,'Koji Mini Mart',0x205559,'','#244d48'],
   [67.428,-36.896,-PI/2,5.361,'Steve’s',0x99432b,'BOARD & APPAREL','#532f2a'],
   [93.22,-122.668,PI,5.617,'Floria',0x755542,'3580 MONCTON','#684238'],
   [84.04,-142.756,0,6.293,'Ora Sushi',0x543933,'3651 MONCTON','#362721'],
   [56.525,-5.938,-PI/2,7.774,'Lulu Island Designs',0xa15935,'','#71391f'],
   [56.525,.172,-PI/2,4.425,'Beau Monde',0x355052,'','#224449'],
   [56.525,4.863,-PI/2,4.85,'Marine Arts',0x2a5873,'','#265063'],
   [56.525,9.554,-PI/2,4.6,'Pierside Deli',0xc37147,'','#714331']
 ];
 for(let [x,z,a,w,title,k,line,bg] of stores)wallFace(x,z,a).facade(0,w,title,k,line,bg);
 // Low shop windows along the landward elevations. Every sill and trim
 // piece follows the face, including the oblique frontage on Bayview.
 for(const [x,z,angle,w,H] of [[43.551,-106.592,PI/2,32.339,1.812],[63.513,-116.153,-PI/2,11.86,1.964],
    [35.762,-17.379,PI-.219,8.471,1.613],[64.228,-12.148,PI-.219,13.93,1.633],
    [73.887,-10.351,PI-.219,4.554,1.651],[49.506,3.896,PI/2,6.77,1.581]]){
   const f=wallFace(x,z,angle),n=Math.ceil(w/2.9),span=w/n;
   for(let j=0;j<n;j++){
     const t=span*(j+.5)-w*.5;
     f.part(t,H,0,span-.073,3.34,.148,trim[(j+n)%7]);
     f.bayWindow(t,H,span-.412,1.913,cream,.146);
     f.part(t,H+1.237,.347,span+.019,.115,.931,0x294c4e)
   }
   f.part(0,H+1.88,.064,w+.397,.385,.29,cedar)
 }
 const history=wallFace(63.383,-116.127,-PI/2);
 history.label(0,3.759,.39,9.821,.68,'H E P W O R T H   B L O C K','STEVESTON   •   MONCTON STREET','#49291e');
 for(let s of [-1,1])history.part(5.703*s,2.227,.301,.186,4.544,.166,cream);
 const toys=wallFace(76,-123.135,PI);
 for(let k of [-1,1]){
   const x=k*2.43;
   for(let j=0;j<3;j++){
     const u=x+.824*(j-1);
     toys.part(u,.736,.046,.583,.176,.241,[red,flax,blue][j]);
     toys.part(u+.063,.887,.034,.291,.152,.198,cream);
     for(let v of [-1,1])b.rod(toys.pt(u+.187*v,.652,.141),toys.pt(u+.187*v,.652,.195),.086,iron,.086,11,true)
   }
 }
 // Canopy connecting both halves of the waterfront shops (not a building
 // across the lane). Keep 3.4 m of headroom below it.
 box(52.997,7.956,-9.36,7.927,.237,3.052,slate);
 for(let s of [-1,1]){
   box(52.99,7.668,-9.36+s*1.354,7.979,.417,.172,cedar);
   for(let x of [49.89,56.12])box(x,5.986,-9.36+s*1.351,.182,3.796,.198,cream)
 }
 sign(53.129,7.607,-10.887,5.761,.606,'FISHERMAN’S WHARF','','#1e4140',undefined,PI);
 for(let i=0;i<39;i++){
   const x=49.191+i*.199;
   boards.box(x,7.882,-9.411,.087,.132,3.336,shade(cedar,rand(.91,1.09)))
 }
 for(const unit of [...village.storefronts,{i:5,frame:village.seafood}]){
   for(const side of [-1,1])shopfront.bay(unit.frame,unit.i,-42+unit.i*9+side*2.46,side);
   const x=-42+unit.i*9,f=unit.frame;
   shopfront.entrance((u,v,t)=>{
     const [X,Z]=f.world(x+u,.426+t);
     return [X,street(f.x,f.z)+v,Z]
   },f.a,1.373,0x854429)
 }
 shopfront.bake();
 townDetails({decor,b,box,logs,leaves,fixtures,sign,rand,village,wallFace,animations,U});
 masonry.bake(decor,mat(U,'MASONRY',true));paving.bake(decor,mat(U,'FOOTWAY',true));
 if(leaves.ix.length)leaves.bake(decor,mat(U,'BOTANIC',true));
 if(fixtures.ix.length)fixtures.bake(decor,mat(U,'HARDWARE',true))
}

// Small scale cues along the walk from Moncton to the wharf.
function townDetails({decor,b,box,logs,fixtures,sign,rand,village,wallFace,U}){
 const {street}=village;
 const iron=0x252c2b,cream=0xf3e8cd,wood=0x735134,brass=0xbc9752;
 const wire=(a,c,r=.016,k=iron)=>fixtures.rod(a,c,r,k,r,4);
 const sphere=new T.SphereGeometry(1,10,7);
 for(const [x,z] of village.trees){
   const y=street(x,z);
   box(x,y+.003,z,1.021,.073,1.056,0x534538);
   for(let s of [-1,1]){
     box(x,y+.076,z+s*.548,1.19,.103,.099,0x938674);
     box(x+s*.543,y+.073,z,.111,.101,1.023,0x938674)
   }
 }
 for(const [x,z] of [[-62.45,-127.18],[48.034,-138.56],[60.394,-126.09],[159.211,-139.34],[172.81,-125.53],[269.81,-139.475],[60.03,-28.226]]){
   const y=street(x,z);
   village.obstacle(x,z,.218);
   fixtures.rod([x,y,z],[x,y+3.828,z],.062,iron,.048,14,true);
   const ave=x<0?'Third Ave':x<107?'Second Ave':x<220?'First Ave':'No. 1 Rd';
   for(let [a,title,h] of [[0,z<-117?'Moncton St':'Bayview St',3.014],[PI/2,ave,3.399]]){
     const p=wallFace(x,z,a);
     p.part(0,h,0,1.864,.338,.139,iron);
     for(let j of [0,PI])sign(...p.pt(0,h,cos(j)*.079),1.85,.321,title,'','#1e5545',undefined,a+j)
   }
 }
 // Painted standards, frosted lanterns, power lines and the hanging flower
 // baskets characteristic of the old retail blocks.
 const bulbs=new Batch();
 for(let [x,z] of [[-24.536,-126.039],[8.932,-126.16],[39.49,-126.233],[70.671,-125.496],[105.59,-126.252],[144.503,-126.068],
   [48.005,-86.62],[48.014,-49.681],[59.877,-69.016],[160.052,-211.04],[270.159,-77.647],[51.182,10.917]]){
   const y=street(x,z);
   village.obstacle(x,z,.392);
   const post=(lo,hi,r,k,end=r)=>fixtures.rod([x,y+lo,z],[x,y+hi,z],r,k,end,14,true);
   post(0,.369,.164,iron,.131);post(.36,3.632,.079,iron,.053);
   for(let a of [.327,.582,2.98,3.444])post(a,a+.058,.109,brass);
   post(3.526,3.774,.133,iron,.284);
   bulbs.addGeometry(sphere,x,y+3.906,z,0,.217,.313,.217,0xfff3d4);
   post(4.083,4.325,.324,iron,.046);post(4.334,4.418,.041,brass,.012);
   wire([x-.598,y+3.136,z],[x+.594,y+3.136,z],.025);
   for(let s of [-1,1]){
     const a=x+.512*s;
     for(let k of [-1,1])wire([a,y+3.124,z],[a+k*.212,y+2.696,z],.008);
     fixtures.rod([a,y+2.488,z],[a,y+2.651,z],.117,iron,.251,12,true);
     for(let j=0;j<33;j++){
       const d=rand(.021,.249),t=j*2.4,c=[0x57713a,0x43722f,0xda4e62,0xd13950,0xf8b24a,0x62344d][j%6];
       const v=a+d*cos(t),h=y+rand(2.601,2.797)-max(0,d-.176)*1.46;
       b.addGeometry(sphere,v,h,z+d*sin(t),0,.064,.075,.061,c)
     }
   }
 }
 let prev;
 for(const x of [-81,-41,-3,39,74,107,145,181,218,255,295]){
   const z=-139.265,y=street(x,z)+8.31;
   village.obstacle(x,z,.36);
   logs.rod([x,1.42,z],[x,y+.559,z],.156,wood,.097,10,true);
   box(x,y+.014,z,.112,.144,2.23,wood);
   for(let k of [-1,0,1]){
     const w=z+k*.97;
     fixtures.rod([x,y+.035,w],[x,y+.233,w],.061,0xb8c0af,.081,8,true);
     if(prev)for(let i=0;i<9;i++){
       const A=j=>[mix(prev,x,j/9),y+.24-.481*sin(PI*j/9),w];
       wire(A(i),A(i+1),.014)
     }
   }
   prev=x
 }
 for(let a of [0,1]){
   let z=-145;
   for(let j=0;j<4;j++){
     const v=z+32.741,x=47.012+a*1.061;
     const P=(w,k)=>[x,street(x,w)+7.831-.46*sin(k*PI),w];
     if(!a)logs.rod([x,1.392,v],[x,street(x,v)+8.184,v],.142,wood,.102,12,true);
     for(let i=0;i<9;i++)wire(P(z+32.741*i/9,i/9),P(z+32.741*(i+1)/9,(i+1)/9),.018);
     if(!a)box(x+.552,street(x,v)+7.717,v,1.733,.147,.131,wood);
     z=v
   }
 }
 // Parked cars and vans sit behind the curb line, clear of the guided path.
 function car(x,z,angle,c,van=false){
   const f=wallFace(x,z,angle,street(x,z)-.037),{part,pt}=f;
   const section=(u,l,h,w,t,s,k)=>{
     const p=[[u,l,-w],[u,l,w],[u+s,h,t],[u+s,h,-t]];
     return p.map(v=>pt(...v))
   };
   const side=van?.996:.87,d=van?2.419:2.171;
   if(x>45.2&&x<62.72||z<-121&&z>-144)village.obstacle(x,z,angle===PI/2?side*2:2*d,angle===PI/2?2*d:side*2);
   part(0,.291,0,2*d-.237,.137,side*1.944,iron);
   part(0,.54,0,2*d,.482,side*2,c);
   const parts=[section(-d,.744,.852,side,side-.066,.061,c),section(-1.427,.774,van?1.754:1.344,side,.733,van?.03:.418,c),
     section(.995,.785,van?1.754:1.344,side,.744,-.373,c),section(1.67,.787,.887,side,.757,-.111,c),section(d,.767,.821,side,.716,-.036,c)];
   for(let i=1;i<parts.length;i++)for(let j=0;j<4;j++){
     const k=(j+1)%4,p=parts[i-1],q=parts[i];
     b.quad(p[j],p[k],q[k],q[j],j===2&&i===2||i===4||j===0?c:0x1b323c)
   }
   for(let a of [-1,1]){
     const t=van?1.762:1.381;
     part(-.207,t,0,van?2.197:1.685,.074,1.479,c);
     for(let u of [-1.39,1.388]){
       const mid=pt(u,.333,a*side);
       fixtures.rod(pt(u,.333,a*(side-.16)),pt(u,.333,a*(side+.08)),.324,iron,.324,16,true);
       fixtures.rod(pt(u,.333,a*(side+.084)),pt(u,.333,a*(side+.099)),.211,0xa7a294,.216,14,true);
       fixtures.rod(mid,pt(u,.333,a*(side+.111)),.097,0x5b6061,.084,16,true);
       part(u*.36,.681,a*(side+.046),.152,.045,.018,0xaea793)
     }
     part(d,.56,a*.592,.052,.203,.372,cream);
     part(-d,.573,a*.641,.057,.189,.331,0xad2e23);
     part(.94,.886,a*(side+.078),.216,.125,.211,c);
     part(a*d,.397,0,.098,.132,1.706,slateGrey);
     for(let u of [-1.438,-.313,.94]){
       const end=u<-.9?van?u:u+.394:u<0?u:u-.311;
       wire(pt(u,.752,a*side),pt(end,t,a*.741),.041,c)
     }
   }
   part(d,.591,0,.066,.208,.621,iron);part(-d,.491,0,.137,.146,.37,cream)
 }
 const slateGrey=0x45484a;
 const paint=[0xad3d34,0x293d4e,0xede9db,0xbcbbb3,0x3b4444,0x3b6374,0xa39e8f];
 for(const [i,x] of [-99,-85,-29,-11,4,31,113,137,116,123,147,192,218].entries())
   car(x,i%3?-136.801:-128.647,i%3?PI:0,paint[i%7],i%5===2);
 for(const [i,z] of [-225,-194,-185,-154,-102,-93,-62,-51,-38].entries())
   car(i%2?50.06:57.762,z,PI/2,paint[(i+2)%7],i===3);
 for(const [i,x] of [-109,-95,-84,-77,-64].entries())car(x,-38.214,PI/2,paint[(i+3)%7],i===1);
 for(let j of [0,2,3,5,7])car(69.135,-105.369+j*3.307,j%2?0:PI,paint[(3+j)%7],j===5);
 for(let j of [0,1,3,4,5])car(40.311,-81.97+j*3.464,j%2?0:PI,paint[(6+j)%7],j===1);
 // Lacquered benches on the land side of the pavement.
 for(const [x,z,a] of [[112,-125.51,0],[46.72,-108.3,PI/2],[46.84,-41.11,PI/2],[160.01,-195.57,PI/2]]){
   const f=wallFace(x,z,a);
   for(let j=0;j<6;j++){
     f.part(0,.448,-.222+j*.089,1.899,.052,.078,wood,logs);
     f.part(0,.569+j*.082,-.249,1.894,.066,.054,wood,logs)
   }
   for(let s of [-1,1]){
     f.part(s*.729,.25,0,.061,.522,.459,iron);
     f.part(s*.767,.721,-.244,.043,.623,.045,iron)
   }
 }
 const lamps=bulbs.bake(decor,new T.MeshBasicMaterial({color:0xfff1c6}));
 lamps.userData.noBake=true;
 sphere.dispose()
}
