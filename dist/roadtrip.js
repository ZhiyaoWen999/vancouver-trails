// An optional through route on Highway 99. The default Lions Bay drive
// still starts at the original lookout and has its own short-course score.
const travelSpeeds=[1,3,8,20];
function northboundCruise(map,van){
 const finish=map.length-20;
 const lane=s=>roadLanes(s).park?3.622:roadLanes(s).twin?5.688:2.249;
 const safe=s=>{
   const a=map.pose(s+16)[3]-map.pose(s-16)[3];
   const turn=abs(atan2(sin(a),cos(a)));
   return min(roadLimit(s),van?24.27:27.78,Math.sqrt(32*2.884/max(.004,turn)))
 };
 function nearby(r){
   let before=0;
   for(const [m,id] of roadStops){
     if(!m)continue;
     if(abs(m-r.s)<=roadExitRadius)r.next=id;
     if(r.s<=m+26){r.goal=m;return}
     before=m
   }
   r.goal=before;r.next='whistler'
 }
 function begin(r,s=0){
   const start=clamp(s||16,16,finish);
   Object.assign(r,{tour:true,from:start,finish,rate:1,assist:false,s:start,view:0,next:null,
     speed:0,warning:0,steer:0,lane:lane(start),out:false,stops:[],timeRoad:0});
   nearby(r)
 }
 function rejoin(r,st){
   r.out=false;r.view=0;r.steer=0;r.lane=lane(r.s);st.yaw=0;st.pitch=.041
 }
 function park(r,st,m){
   const dest=roadStops.find(d=>d[0]===m);
   r.s=m;r.speed=0;r.assist=false;r.rate=1;r.out=true;
   r.steer=0;r.lane=roadLanes(m).width+3.929;r.view=2;
   st.yaw=0;st.pitch=.041;
   if(!r.stops.includes(dest[1]))r.stops.push(dest[1]);
   r.goal=m;r.next=dest[1]
 }
 function press(r,k,st){
   if(k==='KeyG'){
     if(r.out)rejoin(r,st);
     r.assist=!r.assist;
     if(!r.assist)r.rate=1
   }else if(k==='KeyJ'){
     if(r.out)rejoin(r,st);
     r.rate=travelSpeeds[(travelSpeeds.indexOf(r.rate)+1)%travelSpeeds.length];r.assist=true
   }else if(k==='Space'){
     const dest=roadStops.find(([m])=>m>r.s+2);
     if(dest)park(r,st,dest[0]);
     else if(r.s<finish)park(r,st,roadStops.at(-1)[0])
   }
 }
 function step(r,dt,u,st){
   if(r.out){
     if(!(u.gas>0))return;
     rejoin(r,st)
   }
   if(u.brake||u.gas||u.right){r.assist=false;r.rate=1}
   if(r.s>=finish){r.assist=false;r.speed=0;r.rate=1;r.next='whistler';return}
   const q=dt*r.rate;
   if(r.assist){
     const speed=min(safe(r.s),safe(r.s+17)+1.81,safe(r.s+38)+4.9,safe(r.s+71)+8.44);
     r.speed+=clamp(speed-r.speed,-q*5.86,q*(van?2.81:3.977));
     r.lane=mix(r.lane,lane(r.s),1-exp(-q*1.12))
   }else{
     const want=u.brake||u.gas<0?-8.76:u.gas>0?(van?3.24:4.861):-.648;
     r.speed=clamp(r.speed+q*want,0,van?27:34.6)
   }
   r.s=min(finish,r.s+q*r.speed);r.timeRoad+=q;
   r.steer=mix(r.steer,u.right,1-exp(-6.77*q));
   const {width,edge,park:causeway}=roadLanes(r.s);
   const low=causeway?2.483:1.429,high=edge-(van?1.394:1.258);
   const goal=r.lane+r.steer*q*min(4.851,r.speed*.54);
   r.lane=clamp(goal,low,high);r.warning=max(0,r.warning-dt);
   if(!r.assist&&abs(goal-r.lane)>.002&&u.right){r.speed*=exp(-2.47*dt);r.warning=.877}
   if(!u.right&&!r.assist&&edge===width)r.lane=mix(r.lane,clamp(r.lane,low+.441,high-.521),1-exp(-2.17*q));
   if(r.s>=finish){r.assist=false;r.speed=0;r.rate=1}
   r.next=null;nearby(r);
   if(r.next&&r.lane>width+1.41&&r.speed<.44&&abs(r.goal-r.s)<30)park(r,st,r.goal)
 }
 function hud(r,tr){
   const d=roadStops.find(p=>p[0]===r.goal)||roadStops.at(-1),name=tr(d[3],d[2]);
   const desc=r.out?name:r.warning?tr('注意路肩','Watch the shoulder'):r.s>=finish?tr('到达惠斯勒','Welcome to Whistler'):
    r.s<2050?tr('煤港 · 市中心','Coal Harbour · Downtown'):r.s<3920?tr('史丹利公园','Stanley Park'):
    r.s<5520?tr('狮门大桥','Lions Gate Bridge'):r.s<20600?tr('西温哥华','West Vancouver'):
    r.s<61500?tr('豪湾','Howe Sound'):r.s<68500?tr('斯阔米什','Squamish'):r.s<115000?tr('奇卡穆斯峡谷','Cheakamus Valley'):tr('惠斯勒','Whistler');
   const speed=Math.round(r.speed*3.6)+' km/h',progress=(r.s*.001).toFixed(1)+' / '+(finish/1000).toFixed(1)+' km';
   const note=r.out?tr('T 前往景点 · W 回到公路 · 空格下一站','T visit · W back to the road · Space next stop'):
    r.s>=finish?tr('T 进入惠斯勒村','T to enter the village'):
    r.assist?tr('定速巡航 ','Cruise ')+r.rate+tr('× · 操作方向键接管 · 空格停靠','× · Steer to take control · Space next stop'):
    tr('W 油门 · S 刹车 · A / D 转向 · 空格停靠','W gas · S brake · A / D steer · Space next stop');
   return [desc,speed+'  ·  '+progress,note]
 }
 return {begin,press,step,hud}
}

async function bcRoadTrip(S,bank,stone,cars,fleet){
 const map=await decodeRoadSurvey(),root=S.group(0,0,0,0,S.scene);
 root.visible=false;root.userData.noBake=true;
 const blocks=new Map(),updateLand=roadGround(S,root,map);
 const city=S.group(0,0,0,0,root),bridge=S.group(0,0,0,0,root);
 const corridor=[];
 for(let m=0;m<2360;m+=10)corridor.push(map.at(m));
 await harbourCity({id:'coal',decor:city,U:S.U,animations:[],origin:[491400.5,5459560.5],
  context:{base:map.baseHeight,clearRoad(x,z,w,d){
    const r=(.51*Math.hypot(w,d)+13.956)**2;
    return corridor.some(([X,,Z])=>(x-X)**2+(z-Z)**2<r)
  }}});
 await roadBackdrop(S,city,map);
 const village=S.group(0,0,0,0,root);
 await roadVillage(S,map,village,fleet);
 roadNarrows(S,bridge,map);roadSigns(S,root,map);
 const traffic=Array.from({length:10},(_,j)=>{
   const vehicle=fleet[j%fleet.length].clone();root.add(vehicle);return vehicle
 });
 const sunlight=roadLight(S,blocks,bridge);
 // The short and long drives share both the high detail vehicle models
 // and their textures. Reparent them only at the transition between drives.
 S.animations.push((t,st)=>{
   const travel=!!st.ride?.tour;
   if(root.visible===travel)return;
   root.visible=travel;S.decor.visible=!travel;
   if(!travel)sunlight.restore();
   for(const car of cars)(travel?root:S.decor).add(car.node)
 });
 let active=-1;
 function updateWorld(s,x,z){
   updateLand(x,z);bridge.visible=s<16000;city.visible=s<14200;village.visible=s>111000;
   const j=Math.floor(s/roadSpan);
   if(active===j)return;
   active=j;
   const before=S.compact?1:2,after=S.compact?2:3;
   for(const [i,block] of blocks)if(i<j-before||i>j+after){
     root.remove(block);block.traverse(o=>o.geometry?.dispose());blocks.delete(i)
   }
   for(let i=max(0,j-before);i<=j+after&&i*roadSpan<map.length;i++){
     if(!blocks.has(i))blocks.set(i,roadSegment(S,root,map,i,bank,stone))
   }
 }
 for(const [j,id] of ['drive','rv'].entries()){
   const old=S.actions[id],car=cars[j],drive=northboundCruise(map,!!j);
   S.actions[id]={
     ...old,
     locate:r=>r.tour?bcAtlasTrack([491400.5,5459560.5],map.at,map.length,r.s,r.lane):old.locate(r),
     press(r,code,st){
       if(code==='RoadTrip'){drive.begin(r,r.startRoad);return}
       (r.tour?drive:old).press(r,code,st)
     },
     step(r,dt,u,st){(r.tour?drive:old).step(r,dt,u,st)},
     hud(r,tr){return (r.tour?drive:old).hud(r,tr)},
     visual(r,st){
       if(!r.tour)return old.visual(r,st);
       const [x,y,z,a,p]=map.pose(r.s,r.lane,.363);
       updateWorld(r.s,x,z);sunlight.refresh(x,y,z,r.s);
       car.node.position.set(x,y,z);car.node.rotation.set(p,-a-r.steer*.087,-r.steer*.014,'YXZ');
       car.body.position.y=.009*sin(r.s*.418);
       car.wheels.forEach(h=>{h.rotation.x=-r.s/(j?.418:.391)});
       car.cab.view(r,map,car);
       for(let i=0;i<traffic.length;i++){
         const v=traffic[i];
         const distance=(i*107.58+Math.floor(i/2)*41.58+42.96+r.timeRoad*(17.94)+r.s)%1320;
         const s=r.s+873-distance;
         v.visible=s>8&&s<map.length-8;
         if(!v.visible)continue;
         const k=roadLanes(s);
         const [X,Y,Z,A,H]=map.pose(s,k.park?-3.52:k.twin&&i%2?-5.983:-2.271,.369);
         v.position.set(X,Y,Z);v.rotation.set(-H,-A-PI,0,'YXZ')
       }
     },
     camera(r,st,portrait){
       if(!r.tour)return old.camera(r,st,portrait);
       const s=r.s,k=r.lane,[x,h,z,a,p]=map.pose(s,k),P=bcFrame(x,z,a);
       if(r.view===1)return car.cab.camera();
       if(r.view===2&&r.out)return bcLook(P(-15.23,h+9.247,10.231),P(-26.63,h+4.123,-33.171),1.166);
       if(r.view===2)return bcLook(P(-4.534,h+3.417,7.27),P(3.156,h+1.342,-2.293),1.15);
       if(r.view===3)return bcLook(P(-10.813,h+7.631,-14.235),P(1.881,h+2.091,2.982),1.28);
       const low=1-ease(22,63,abs(s-6227));
       return bcLook(map.at(s-(j?12.879:10.637),k-.51,mix(j?5.14:4.316,3.722,low)),map.at(s+12.436,k-.742,1.36),1.129)
     }
   }
 }
}

