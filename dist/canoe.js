// North Beach, Alouette Lake. Steering, hull clearance and paddle contacts
// use the same local metres as the terrain. Heading is clockwise from north.
// This simulation has no renderer dependencies and runs in small substeps.
function lakeNavigation(lakeFloor,waterY){
 const {sin,cos,hypot,abs,min,max,atan2,PI}=Math;
 const cap=(v,lo,hi)=>min(hi,max(lo,v)),angle=a=>atan2(sin(a),cos(a));
 const home=[159.76,63.1],limit=182,period=1.24,transfer=.56;
 const loop=[[177,66],[199,81],[224,82],[245,70],[256,51],[257,32],
             [270,25],[280,48],[273,78],[254,96],[221,108],[190,99],[170,84],[166,70]];
 const radius=h=>hypot(h.x-home[0],h.z-home[1]);
 // Include room for both stems even while pivoting in place. The near shore
 // is a 1 m DEM and a few partially submerged boulders and cedar trunks.
 const clearance=[[0,0]];
 for(let j=0;j<16;j++)clearance.push([2.62*sin(j*PI/8),2.62*cos(j*PI/8)]);
 function blocked(x,z){
   if(hypot(x-home[0],z-home[1])>=limit)return 'limit';
   if(x<165&&z<79&&z>38){
     if(hypot(x-157.7,z-54.4)<4||hypot(x-156.2,z-52.1)<4.3||
        hypot(x-158.8,z-47.2)<4.9||hypot(x-155.48,z-57.9)<3.16)return 'shore';
   }
   for(const [u,v] of clearance)if(!(lakeFloor(x+u,z+v)<waterY-.14))return 'shore';
   return ''
 }
 let hold=0;
 function neighbour(time){
   const beat=time-hold,a=beat*.047-.54;
   return {x:182+28*(1-cos(a)),z:43+28*sin(a),a,beat}
 }
 function launch(time){
   return {x:home[0],z:home[1],a:.957,speed:.28,turn:0,distance:0,range:0,
     auto:false,target:0,obstacle:'',notice:0,clock:time,traffic:1,
     side:1,stroke:0,phase:1,drive:0,swap:0,queued:0,steering:0,
     strokes:0,run:0,contacts:[],force:0,chase:false,immersed:false}
 }
 function pilot(b,on){
   b.auto=on;b.queued=b.steering=0;
   if(!on)return;
   if(b.range<12){b.target=0;return}
   let nearest=Infinity;
   loop.forEach(([x,z],i)=>{
     const d=hypot(x-b.x,z-b.z);
     if(d<nearest){nearest=d;b.target=i}
   })
 }
 // A press shorter than one animation frame still plants a full stroke.
 function push(b,forward,steer){
   if(b.auto)pilot(b,false);
   if(forward)b.queued=forward;
   if(steer)b.steering=steer*.24
 }
 function step(b,dt,forward,steer){
   if(b.auto&&(forward||steer))pilot(b,false);
   if(b.auto){
     let [x,z]=loop[b.target];
     if(hypot(x-b.x,z-b.z)<6.5){
       b.target=(b.target+1)%loop.length;
       [x,z]=loop[b.target]
     }
     const delta=angle(atan2(x-b.x,b.z-z)-b.a);
     steer=cap(delta*1.98,-1,1);
     forward=abs(delta)<1.12?1:0
   }else if(!steer&&b.steering)steer=Math.sign(b.steering);
   b.steering=Math.sign(b.steering)*max(0,abs(b.steering)-dt);
   b.clock+=dt;
   if(b.swap>0){
     b.swap=max(0,b.swap-dt/transfer);
     if(!b.swap){b.side*=-1;b.run=0}
   }
   if(b.phase===1&&!b.swap&&(b.queued||forward||steer)){
     const drive=b.queued||forward;
     // Sweep on the outside of a turn. Trade sides every few strokes on
     // straight reaches, with a recovery above the forward thwart.
     const side=abs(steer)>.39?-Math.sign(steer)*(drive||1):b.run>=4?-b.side:b.side;
     if(side!==b.side)b.swap=1;
     else{
       b.phase=0;b.drive=drive;b.stroke=drive||1;
       b.queued=0;b.run++
     }
   }
   let force=0;
   if(b.phase<1){
     b.phase=min(1,b.phase+dt/period);
     // Apply thrust only between the catch and the release. The blade
     // path below supplies the exact lake-space points for both eddies.
     if(b.phase>.112&&b.phase<.648)force=sin(PI*(b.phase-.112)/.536);
     const {grip:g,dir:d}=strokePose(b);
     const immersed=g[1]+d[1]*1.48<0;
     if(immersed!==b.immersed){
       b.immersed=immersed;
       if(immersed)b.strokes++;
       const water=min(1.48,-g[1]/d[1]),l=g[0]+water*d[0],s=g[2]+water*d[2];
       b.contacts.unshift({x:b.x+l*cos(b.a)-s*sin(b.a),z:b.z+l*sin(b.a)+s*cos(b.a),
          t:b.clock,side:b.side,catch:immersed});
       if(b.contacts.length>4)b.contacts.pop()
     }
   }
   b.force=force;
   const correction=steer||!b.drive?0:-.034*b.side*b.drive*force;
   const rudder=steer*(.72-.071*abs(b.speed))+correction;
   b.turn+=(rudder-b.turn)*(1-Math.exp(-dt*5.8));
   b.a=angle(b.a+b.turn*dt);
   const brake=forward&&forward*b.speed<0;
   const thrust=brake?0:b.drive*force*(b.drive>0?2.64:1.38);
   b.speed+=dt*(thrust-b.speed*(.158+.105*abs(b.speed)+.24*abs(b.turn)+(brake?2.8:0)));
   if(abs(b.speed)<.014&&!thrust)b.speed=0;
   const dx=b.speed*dt*sin(b.a),dz=-b.speed*dt*cos(b.a);
   const npc=neighbour(b.clock-dt),ahead=neighbour(b.clock+1.55);
   const gap=hypot(b.x-npc.x,b.z-npc.z);
   const yielding=hypot(b.x-ahead.x,b.z-ahead.z)<gap&&gap<9;
   b.traffic=cap(b.traffic+dt*(yielding?-1.4:.84),0,1);
   hold+=dt*(1-b.traffic);
   let stop=blocked(b.x+dx,b.z+dz);
   const near=hypot(b.x+dx-npc.x,b.z+dz-npc.z);
   if(near<5.5&&near<gap)stop='traffic';
   b.notice=max(0,b.notice-dt);
   if(stop&&b.speed){
     if(!b.notice){b.obstacle=stop;b.notice=2.7}
     b.speed=0;
     if(b.auto)pilot(b,false)
   }else{
     b.x+=dx;b.z+=dz;
     b.distance+=hypot(dx,dz);
     b.range=radius(b)
   }
 }
 function advance(b,seconds,f=0,steer=0){
   const count=Math.ceil(seconds*60);
   for(let i=0;i<count;i++)step(b,seconds/count,f,steer)
 }
 return {launch,pilot,push,advance,neighbour,blocked}
}

// The paddle is a rigid 1.48 m beavertail. Its tip clears the gunwale as
// the blade feathers and swings around the bow during a hand change.
function strokePose(b){
 const {sin,cos,hypot,PI}=Math;
 const smooth=t=>t*t*(3-2*t),mix=(a,c,t)=>a+(c-a)*t;
 const p=b.phase,side=b.side;
 const sweep=b.swap?PI*smooth(1-b.swap):0;
 const wet=smooth(Math.max(0,Math.min(1,p/.214,(.838-p)/.235)));
 const r=smooth(Math.min(1,Math.max(0,(p-.122)/.56)));
 const reach=(1-2*r)*(b.stroke||1);
 const lift=sin(sweep);
 const grip=[side*mix(-.167*cos(sweep),.292-.02*reach,wet),
             .558+wet*(.235+.048*reach)+.128*lift,
             .516-wet*(.084+.045*reach)+.139*lift];
 const dx=side*mix(.898*cos(sweep),.495-.035*reach,wet);
 const dy=mix(-.214+.156*lift,-.916,wet);
 const dz=mix(-.48-.53*lift,-.056-.478*reach,wet);
 const l=hypot(dx,dy,dz);
 return {grip,dir:[dx/l,dy/l,dz/l],wet,transfer:lift}
}
