// Region, route and activity life cycle. Coal Harbour and Canada Place
// are two stops on one continuous walk and use the very same Three.js world.
const pacificStops=['coal','canada','science','kits','queen','victoria','highway','whistler'];
function isPacific(id){return pacificStops.includes(id)}
function pacificRegion(id){return ['victoria','whistler','highway'].includes(id)?id:'vancouver'}
const bcHarbour=id=>id==='coal'||id==='canada';
async function visitPacific({d,gl,U,at,bare,top,scene,decor,animations}){
 const port=bcHarbour(d.id),region=pacificRegion(d.id);
 const origin=port?[491400.5,5459560.5]:[d.E,d.N];
 const ox=d.E-origin[0],oz=origin[1]-d.N,sea=d.water!==null;
 const resources=new Set(),keep=o=>{resources.add(o);return o};
 const compact=navigator.deviceMemory<=4||matchMedia('(pointer: coarse) and (max-width: 1024px)').matches;
 const routes={};
 for(const q of port?places.filter(q=>bcHarbour(q.id)):[d]){
   const route=bcWalkLine(q.points.map(([x,n])=>[x+q.E-origin[0],-n+origin[1]-q.N]));
   routes[q.id]={route,d:q,ox:q.E-origin[0],oz:origin[1]-q.N,terrain:null}
 }
 let active=routes[d.id];
 const S={d,U,at,gl,scene,decor,animations,port,sea,region,origin,ox,oz,compact,keep,routes,
   actions:{},points:[],walk:active.route,extra:[],willDraw:[],release:[],beats:[],labels:[]};
 const points=Object.values(routes).flatMap(o=>o.route.points);
 const reference=d.id==='queen'?113:d.id==='whistler'?680:d.id==='highway'?75:8;
 siteSetup(U,d,0,points,reference);
 if(port){U.siteSize.value.set(986,603);U.siteMid.value.set(314,15,-44)}
 U.siteBeam.value.set(...(d.id==='whistler'?[.64,.51]:d.id==='victoria'?[-.5,-.351]:[-.52,-.64]));
 U.density.value=region==='vancouver'?.00023:.000198;
 U.sunAlt.value=.167;
 for(const key of ['haze','night','rain','lightMix','phase'])U[key].value=0;
 const horizon=sky(U,false);horizon.frustumCulled=false;horizon.renderOrder=-100;scene.add(horizon);
 keep(U.cover.value);keep(U.rangeAtlas.value);if(U.chart)keep(U.chart.value);
 const saved=seed;seed=285316+pacificStops.indexOf(port?'coal':d.id)*351;
 let lakeWater,disposeSun;
 try{
   await pacificRelief(S);
   if(port||d.id==='victoria')await bcPassage(S);
   pacificPaint(S);
   bcWoodland(S);
   S.ground=(x,z)=>S.base(x,z)+.078;
   S.allows=(x,z)=>S.walk.project(x,z).d<3.9;
   S.gaze=(m,x,y,z)=>null;
   if(sea){
     lakeWater=createSiteWater(U,0,{d,ground:S.base});
     lakeWater.renderOrder=10;scene.add(lakeWater);
     S.lakeWater=lakeWater
   }else lakeWater={visible:false};
   if(region==='vancouver')await bcMetro(S);
   if(bcStreets[region])await bcDistrict(S);
   if(port)await buildWaterfront(S);
   else if(d.id==='victoria')await buildVictoria(S);
   else if(d.id==='highway'||d.id==='whistler')await buildMountains(S);
   else await buildCityPark(S);
   S.buildHills();
   if(S.people)await cityFootTraffic(S);
   S.flushLeaves?.();S.flushLights?.();
   disposeSun=siteBake(gl,scene,U,compact?1536:3072);
 }finally{seed=saved}
 function pos(m,side=0,lift=0){
   const [x,z]=active.route.at(m,side);
   return [x,S.ground(x,z)+lift,z]
 }
 function walkAim(m){
   const [x,h,z]=pos(m),a=S.gaze(m,x,h,z,active.d.id);
   return a||[bcFace(pos(m-3),pos(m+6)),active.d.pitch,1]
 }
 function camera(st,aspect=1){
   const portrait=1-ease(.51,.93,aspect);
   if(st.ride){
     const r=st.ride,a=S.actions[r.id];
     const [eye,yaw,pitch,k=1]=a.camera(r,st,portrait);
     return [eye,yaw+(r.lock?0:st.yaw),clamp(pitch+(r.lock?0:st.pitch-.041),-1.5,1.5),k*(1-.16*portrait)]
   }
   const [a,p,k=1]=walkAim(st.s),eye=v(...(st.free||pos(st.s,st.side)));
   eye.y+=1.676+st.pace;
   return [eye,(st.free?st.face:a)+st.yaw,clamp((st.free?0:p)+st.pitch-.041,-1.39,1.43),k*(1-.195*portrait)]
 }
 function move(st,f,r){
   if(!st.free){
     st.free=pos(st.s,st.side);const [a,p]=walkAim(st.s);st.face=a;st.pitch+=p
   }
   const a=st.face+st.yaw,n=max(1,Math.ceil(Math.hypot(f,r)/.21));
   for(let i=0;i<n;i++){
     let [x,y,z]=st.free;
     const X=x+(sin(a)*f+cos(a)*r)/n,Z=z+(-cos(a)*f+sin(a)*r)/n;
     if(S.allows(X,z)&&abs(S.ground(X,z)-y)<.76)x=X;
     if(S.allows(x,Z)&&abs(S.ground(x,Z)-y)<.76)z=Z;
     st.free=[x,S.ground(x,z),z]
   }
 }
 // A ride never advances from render(). Reflections, snapshots, time-of-day
 // changes and resizing the browser must not spend fuel or advance a score.
 const journey={
   actions:S.actions,
   locate(st){const r=st.ride;if(r)return S.actions[r.id].locate?.(r)},
   rebase(st){
     const r=st.ride,service=r.service,[ex,ny]=bcFlightEnds[service.from];
     const [e,n]=bcFlightEnds[service.to];
     r.x+=ex-e;r.z+=n-ny;
     service.cross=null;
     bcTrackService(r,service.to)
   },
   enter(id,st){
     const a=S.actions[id];
     if(!a)return false;
     const r={id,t:0,view:0,power:0,score:0};
     st.ride=r;st.special=true;a.enter?.(r,st);return true
   },
   step(st,dt,input){
     const r=st.ride;if(!r)return;
     const a=S.actions[r.id],n=Math.max(1,Math.ceil(dt*90-1e-8));
     for(let j=0;j<n;j++){r.t+=dt/n;a.step?.(r,dt/n,input,st)}
   },
   press(st,code){
     const r=st.ride;if(!r)return;
     const a=S.actions[r.id];
     if(code==='KeyC'&&a.views){r.view=(r.view+1)%a.views;st.yaw=0;st.pitch=.041;st.zoom=1}
     else a.press?.(r,code,st)
   },
   leave(st){
     const r=st.ride;
     if(r)S.actions[r.id].leave?.(r,st);
     st.ride=null
   }
 };
 function freeResources(root){
   root?.traverse(o=>{
     if(o.geometry)resources.add(o.geometry);
     if(o.material)resources.add(o.material)
   })
 }
 return {get d(){return active.d},U,scene,pos,height:s=>pos(s)[1],at,move,camera,journey,waterY:0,lakeWater,
   onFoot(st){const [x,,z]=st.free||pos(st.s,st.side);return S.onFoot?.(x,z,active.d.id)},
   layout:{ground:S.ground,allows:S.allows},footHeight:S.ground,camp:()=>null,
   near(st,p){return st.ride?.tour ? .259 : st.ride?.id==='flight'&&st.ride.view!==1?mix(.135,1.17,ease(42,221,p.y)):.089},
   roll:st=>st.ride?.cameraRoll||0,
   neighbour(id){if(!routes[id])return false;active=routes[id];S.walk=active.route;return true},
   animate(st){
     if(region==='vancouver'&&st.hr>12)U.solarDir.value.set(-.944,-.33);
     const r=st.ride;
     S.wake=null;
     for(const fn of animations)fn(st.t,st);
     if(r)S.actions[r.id].visual?.(r,st);
     if(sea)lakeWater.userData.animate(st,S.wake)
   },
   streetPass(gl,cam,st){S.crowd?.(cam,st.t);for(const fn of S.willDraw)fn(cam,st)},
   renderMap(gl,st,ratio){
     const {ox,oz}=active;
     active.terrain??=downtownSurvey({d:active.d,bare:active.raw[0],top:active.raw[1]||new Int16Array(active.raw[0].length).fill(-32768),
       layout:{world:(x,z)=>[x-ox,z-oz]},pos});
     active.terrain.render(gl,st,ratio)
   },
   async initSurvey(){
     for(const a of Object.values(routes))a.raw=a.d===d?[bare,top]:await Promise.all([unpack(a.d.dem),unpack(a.d.top)])
   },
   dispose(){
     for(const a of Object.values(routes))freeResources(a.terrain?.scene);
     freeResources(scene);disposeSun?.();lakeWater.userData?.dispose();
     for(const fn of S.release)fn();
     for(const o of resources)o.dispose()
   }
 }
}

// Convert projected metres back to the geographic axes used by the
// offline overview. Zone 10N, central meridian 123°W, k0 = .9996.
// The same inverse is used for the vehicle and all line samples.
function bcGeo(E,N){
 const a=6378137,e=.00669438,k=.9996,ep=e/(1-e),r=Math.sqrt(1-e),u=(1-r)/(1+r);
 const m=N/k/(a*(1-e/4-3*e*e/64-5*e**3/256));
 const phi=m+(1.5*u-27*u**3/32)*sin(2*m)+(21*u*u/16-55*u**4/32)*sin(4*m)
   +151*u**3/96*sin(6*m)+1097*u**4/512*sin(8*m);
 const f=cos(phi),t=Math.tan(phi),q=t*t,c=ep*f*f,w=1-e*sin(phi)**2;
 const d=(E-500000)*Math.sqrt(w)/(k*a);
 const lat=phi-w*t/(1-e)*(d*d/2-(5+3*q+10*c-4*c*c-9*ep)*d**4/24+(61+90*q+298*c+45*q*q-252*ep-3*c*c)*d**6/720);
 const lon=(d-(1+2*q+c)*d**3/6+(5-2*c+28*q-3*c*c+8*ep+24*q*q)*d**5/120)/f;
 return {lon:lon*180/PI-123,lat:lat*180/PI}
}
function bcAtlasTrack(origin,at,length,progress,lane=0){
 const point=(m,b=0)=>{
   const p=at(m,b);
   return bcGeo(origin[0]+p[0],origin[1]-p.at(-1))
 };
 const atVehicle=point(progress,lane),future=point(min(length,progress+7),lane),past=point(max(0,progress-7),lane);
 const a=atan2((future.lon-past.lon)*cos(atVehicle.lat*PI/180),future.lat-past.lat);
 const n=clamp(Math.ceil(length/12),66,1100),line=[];
 for(let i=0;i<=n;i++)line.push(point(length*i/n));
 return {...atVehicle,line,a,fraction:clamp(progress/length),length}
}
function bcAtlasFlight(S,r){
 const pos=bcGeo(S.origin[0]+r.x,S.origin[1]-r.z);
 if(!r.service)return {...pos,line:[],a:r.a,fraction:0,length:0};
 const f=r.service,s=bcFlightEnds[f.from],line=[bcGeo(...s)];
 for(const [,east,north] of bcFlights[f.from].points)line.push(bcGeo(east,north));
 return {...pos,line,a:r.a,segment:f.leg+1,fraction:clamp(1-f.remaining/f.total),length:f.total}
}
