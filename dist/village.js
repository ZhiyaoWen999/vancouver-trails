// Working in the same east / south metre coordinates as steveston-map.js
// lets the camera, shop doors, float heights and pedestrian limits agree.
// Buildings use world-space footprints. The older boats and detailed food
// counters have their own local frames, with no scaling of the shoreline.
function wharfHeight(z){return 4.18-2.63*Math.max(0,Math.min(1,(z-20)/18))}
function stevestonLayout(){
 const {sin,cos,abs,min,max,PI,hypot}=Math,shop=stevestonMap.shops;
 const frame=(x,z,a=0,X=0,Z=0)=>{
   const c=cos(a),s=sin(a);
   const world=(u,w)=>[x+c*(u-X)+s*(w-Z),z-s*(u-X)+c*(w-Z)];
   const local=(u,w)=>[X+c*(u-x)-s*(w-z),Z+s*(u-x)+c*(w-z)];
   return {x,z,a,world,local}
 };
 // Walk from the north-facing Hepworth Block down the east side of Second
 // Avenue to the passage through the Bayview shops, and out to the float.
 const wharf=frame(46.24,26.06,-.209,18,17);
 const piers=new Map(stevestonMap.piers.map(([id,p])=>[id,p.map(q=>wharf.local(...q))]));
 const slip=piers.get(1290120679);
 const middle=(i,j)=>slip[i].map((n,k)=>(n+slip[j][k])*.5);
 const extension={far:middle(0,1),start:78.79,bend:87.5};
 const cafe=frame(shop.pajo[0],shop.pajo[1],-PI/2-.209,30.8,66.25);
 const [rampX,rampZ]=wharf.local(...cafe.world(7,76.4));
 const rampStart=7+(10.5-rampZ);
 const rampLevel=u=>4.18-2.63*min(1,max(0,(u-rampStart)/(21-rampStart)));
 const tea=frame(shop.nikaido[0]-.39,-122.36,PI);
 const ice=frame(49.57,shop.timothy[1]+1.46,PI/2,12,0);
 const seafood=frame(shop.fish[0]-.31,-15.26,PI-.219,3,0);
 const storefronts=[
   ['splash',2,shop.splash[0]+.37,-122.41,PI,11.74],
   ['juvelisto',4,shop.juvelisto[0],-122.71,PI,9.45],
   ['village',1,154.93,shop.village[1],PI/2,9.7],
   ['sinfully',3,266.8,shop.sinfully[1],PI/2,9.7]
 ].map(([key,i,x,z,a,w])=>({key,i,frame:frame(x,z,a,-42+i*9,0),w}));
 const bay=x=>min(15.5,-33.46+.221*x);
 function street(x,z){
   const k=max(0,min(1,(z-bay(x)+46)/42));
   return 1.86+2.32*k*k*(3-2*k)
 }
 function level(x,z){
   if(x< -78&&z> -22){
     const [u,w]=cafe.local(x,z);
     if(u>=rampStart&&u<35.6&&(u<21?abs(w-76.4)<1.41:w>=52&&w<80))return rampLevel(u)
   }
   if(z>25&&x>9&&x<61){
     const [u,w]=wharf.local(x,z);
     if(abs(u-18)<10&&w>19.9)return wharfHeight(w)
   }
   return street(x,z)
 }
 const near=(a,c,w)=>abs(a-c)<w;
 const monctonZ=-132.36,monctonHalfWidth=8.6;
 // From the low north side of the village the raised Bayview grade
 // and continuous shop fronts occlude the sales float and river.
 const harbourInView=st=>st.special||(st.free?st.free[2]>-78:st.s>74);
 const inside=(x,z)=>{
   const [u,w]=tea.local(x,z);
   return abs(u)<3.92&&w<0&&w> -12.53
 };
 const furniture=[];
 function obstacle(x,z,w,d=w){
   furniture.push([x,z,w/2+.124,d/2+.124])
 }
 const wall=(x,z,w,d)=>({x,z,w,d});
 // Full widths and depths of the shop fittings, shared with the model.
 // Local -X is the visitor's left walking in from Moncton (-Z).
 // The register and pen case share one run. The glass cabinets face
 // that counter across the entrance, with a cross-aisle at the back.
 const fittings={
   checkout:wall(-1.88,-2.424,1.18,1.79),
   pens:wall(-1.88,-4.724,1.18,2.72),
   vitrines:wall(2.102,-2.866,.538,2.148),
   cards:wall(1.93,-5.288,1.16,2.39),
   tools:wall(1.93,-7.203,1.109,1.298),
   tea:wall(-2.078,-7.412,1.19,2.26),
   ceramics:wall(1.838,-9.69,1.24,2.21)
 };
 const tables=Object.values(fittings);
 // Plan view, pointer targets and close-up lenses share these names.
 const sectionFor={checkout:'till',pens:'nibs',vitrines:'glass',cards:'cards',tools:'stationery',tea:'leaf',ceramics:'pots'};
 const {pens,tools}=fittings;
 const notebook=[pens.x+.264,pens.z-.571],stamps=[tools.x-.177,tools.z+.397];
 function shopWalk(u,w){
   if(w>=.34)return true;
   if(w> -1.33)return near(u,-.425,.448);
   if(abs(u)>3.12||w< -11.23)return false;
   // Leave room for the dog to come out from its mat and turn back.
   if(u>.116&&u<1.67&&w> -2.18)return false;
   if(u>-.245&&u<.659&&w> -2.156&&w< -1.63)return false;
   return !tables.some(t=>near(u,t.x,.24+t.w/2)&&near(w,t.z,.24+t.d/2))
 }
 // No snapping a visitor across the water. Pajo's has its own gangway
 // and seating deck west of the central fishermen's landing.
 function contains(x,z){
   const [u,w]=tea.local(x,z);
   if(abs(u)<4.08&&w<1.91&&w>=-13)return shopWalk(u,w);
   if(z<14&&furniture.some(([u,v,W,D])=>abs(x-u)<W&&abs(z-v)<D))return false;
   if(z> -22&&x< -78){
     const [a,b]=cafe.local(x,z);
     if(a>=rampStart-.76&&a<21.7&&near(b,76.4,1.11))return true;
     if(a>=21.38&&a<=34.47&&b>=53.49&&b<=78.46){
       if(b>68.45&&b<75.03&&a>23&&a<33)return false;
       return b>67.55||![24.3,31.7].some(k=>near(a,k,1.56))||![56,61.1,66].some(k=>near(b,k,1.34))
     }
   }
   const [a,b]=wharf.local(x,z);
   if(a>=-145.4&&a<69&&b>4.18&&b<=9.94)return true;
   if(a>9.54&&a<26.46&&b>=9.9&&b<20){
     return b<12||abs(a-18)<max(1.7,4.2-(b-12)*.46)
   }
   if(b>=20&&b<38&&near(a,18,1.65))return true;
   if(b>=38&&b<78.5&&a>(b<58?15.75:16.59)&&a<20.55)return true;
   if(b>=78.5&&b<extension.far[1]-.8){
     const {start,bend,far}=extension,k=min(1,max(0,(b-start)/(bend-start)));
     return near(a,18+(far[0]-18)*k,1.44)
   }
   // The passage flanked by Timothy's, the gift shops and the deli.
   if(z>=-18&&z<17.4&&x>51.56&&x<56.09)return true;
   if(x>=-53&&x<273&&near(z,monctonZ,monctonHalfWidth))return true;
   if(x>=-114&&x<=-53&&near(z,-132.65,7.06))return true;
   if(z>=-240&&z<bay(x)+4){
     if(near(x,54.04,8.55)||near(x,165.29,8.06)||near(x,276,8.02))return true;
     if(z>-138&&near(x,-56.5,6.72))return true;
   }
   if(x> -57&&x<276&&near(z,bay(x),6.88))return true;
   if(x>=-118&&x< -47&&z>=-44&&b<=8.15&&z<=-4)return true;
   if(x>-52&&x<8.9&&z>bay(x)-5&&b<9)return true;
   return false
 }
 const stop=(id,en,zh,address,x,z,heading,pitch=.04)=>({id,en,zh,address,x,z,heading,pitch});
 const stops=[
   stop('nikaido','Nikaido','Nikaido 文具与茶','150–3580 Moncton St',86.48,-128.984,PI,.12),
   stop('splash','Splash Toy Shop','Splash 玩具店','140–3580 Moncton St',76.01,-128.178,PI,.063),
   stop('juvelisto','Juvelisto','Juvelisto 珠宝工作室','120–3500 Moncton St',18.31,-129.21,PI,.066),
   stop('village','Village Books & Coffee','Village 书店与咖啡','130–12031 First Ave',161.29,-224.19,-PI/2,.084),
   stop('sinfully','Sinfully the Best','手工巧克力店','110–12251 No. 1 Rd',273.27,-67.17,-PI/2,.082),
   stop('fish','Steveston Fish','Steveston 鱼店','Bayview St',45.77,-21.8,-PI+.219,.08),
   stop('timothy','Timothy’s','Timothy’s 冰淇淋','3800 Bayview St',55.21,-3.4,-PI/2,.034),
   stop('wharf','Fisherman’s Wharf','渔船市集','Fisherman’s Wharf',...wharf.world(18.56,38.83),-2.354+.209,-.109),
   stop('pajo','Pajo’s Fish & Chips','Pajo’s 炸鱼薯条','Bayview St · Third Ave',...cafe.world(28,61.5),-PI/2+.209,.128),
   stop('dave','Dave’s Fish & Chips','Dave’s 炸鱼薯条','3460 Moncton St',-12.27,-130.09,PI,.069),
   stop('thrift','Steveston Thrift Shop','Steveston 二手店','3560 Moncton St',33.66,-130.36,PI,.071),
   stop('pizza','Moncton Pizzeria','Moncton 披萨店','3680 Moncton St',100.47,-128.58,PI,.051),
   stop('donuts','Outpost Mini Donuts','Outpost 迷你甜甜圈','12240 Second Ave',59.86,-59.08,PI/2,.066),
   stop('sally','Sally’s Homemade Ice Cream','Sally’s 手工冰淇淋','12240 Second Ave',59.86,-55.96,PI/2,.06),
   stop('whale','Vancouver Whale Watch','Vancouver 赏鲸','12240 Second Ave',61.35,-50.87,PI/2,.038),
   stop('lulu','Lulu Island Designs','Lulu Island 设计店','Bayview St',52.24,-5.874,PI/2,.051),
   stop('beau','Beau Monde','Beau Monde','Bayview St',52.12,.037,PI/2,.053),
   stop('marine','Marine Arts','Marine Arts 艺术品店','Bayview St',52.32,4.87,PI/2,.056),
   stop('deli','Pierside Deli','Pierside 熟食店','Bayview St',52.22,9.55,PI/2,.046)
 ];
 const exhibit=(id,en,zh,x,z,angle,pitch,zoom)=>({...stop(id,en,zh,'Nikaido',...tea.world(x,z),PI+angle,pitch),zoom});
 const infusers=exhibit('infusers','Infuser pots','滤茶壶陈列架',2.793,-9.561,1.024,-.261,1.139);
 const displayCase=exhibit('glass','Glass cabinets','玻璃陈列柜',.046,fittings.vitrines.z+.491,1.833,-.289,1.103);
 const exhibits=[
   exhibit('nibs','Fountain pens','钢笔与墨水',-.339,pens.z+.902,-1.184,-.438,1.33),
   exhibit('paper','Ink testing','试写本',-.904,notebook[1],-PI/2,-.796,1.982),
   exhibit('cards','Cards & journals','贺卡与手账',.164,fittings.cards.z,PI/2,-.294,1.19),
   exhibit('stationery','Drawing & crafts','绘画与手作',.516,tools.z,PI/2,-.556,1.35),
   exhibit('pencils','Pencils & graphite','彩铅与石墨铅笔',1.058,tools.z-.374,PI/2,-.954,1.972),
   exhibit('tape','Washi tape','和纸胶带',.906,tools.z+.325,PI/2+.035,-.421,2.497),
   exhibit('tools','Cutting tools','直尺、剪刀与文具夹',1.031,tools.z+.007,PI/2,-.911,1.893),
   exhibit('stamps','Stamps & ink pads','橡皮章与印台',1.022,tools.z+.376,PI/2,-.865,1.832),
   exhibit('leaf','Loose leaf tea','散茶与茶罐',-.098,fittings.tea.z,-PI/2,-.315,1.246),
   exhibit('pots','Teapots & cups','茶壶与茶杯',.182,fittings.ceramics.z+.248,1.69,-.356,1.29),
   exhibit('till','Checkout & pens','收银台和钢笔柜',.073,-3.449,-2.001,-.277,1.233),
   exhibit('archive','Tea drawers','木制抽屉柜',-1.924,-9.649,-.187,-.13,1.258)
 ];
 const dog=exhibit('dog','Billy · At the door','Billy · 看门口',-.235,-3.162,2.94,-.189,2.259);
 const dogAngles=[dog,
   exhibit('dog','Billy · On the mat','Billy · 站在地垫上',-.742,-1.374,.975,-.392,2.058),
   exhibit('dog','Billy · Portrait','Billy · 近照',-.734,-2.971,2.713,-.256,4.064)
 ];
 const sample=exhibit('sample','Tea samples','试茶抽屉',-2.069,-10.844,-.112,-.498,2.08);
 const trees=[[-32,-139],[24.4,-125.97],[68.06,-139.37],[97.11,-126.05],[131,-139.33],[155.73,-126.08],[183,-139.1],[214,-126.12],[250.3,-139.31],
   [47.401,-196.32],[47.474,-113.667],[59.862,-89.413],[47.507,-72.778],[59.871,-47.633],[47.346,-36.523],
   [159.06,-238.46],[171.65,-187.24],[159.04,-159.199],[171.622,-93.344],[270.01,-86.787],[269.821,-56.147]];
 const planters=[[81.819,-123.466],[90.489,-123.361],[67.529,-123.358],[27.178,-124.045],[62.585,-111.519],[62.265,-68.151],
   [62.327,-36.34],[50.912,-12.511],[55.869,-7.146],[55.935,2.319],[51.12,6.46],[156.099,-219.956],[268.21,-71.335]];
 for(const [x,z] of trees)obstacle(x,z,.78);
 for(const [x,z] of planters)obstacle(x,z,.699);
 const door=stop('inside','Nikaido','Nikaido 文具与茶','150–3580 Moncton St',86.485,-121.17,PI,-.194);
 // Include the opposite sidewalk, without advertising Nikaido at the next shop.
 const atShopFront=(x,z)=>near(x,door.x,9.9)&&z<=tea.z&&z>=monctonZ-monctonHalfWidth;
 return {map:stevestonMap,piers,middle,extension,rampX,rampStart,rampLevel,exhibits,sample,dog,dogAngles,wharf,cafe,tea,ice,seafood,frame,storefronts,level,street,bay,inside,atShopFront,harbourInView,contains,tables,fittings,sectionFor,displayCase,infusers,notebook,stamps,stops,door,trees,planters,obstacle}
}
