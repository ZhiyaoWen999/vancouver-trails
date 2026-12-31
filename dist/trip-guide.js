// Shared itinerary, touch controls and accessible readout for the Pacific stops.
// Place IDs double as deep links. Nothing about the user's trip is sent away.
const tripPlans={
 coal:{rides:['flight','ship'],links:['canada','stanley','downtown','victoria','highway','science','market','kits','bay','grouse','cove','light','steveston'],at:[['centre','Convention Centre','会展中心',.622,14],['dusk','Dusk at the pier','码头黄昏',.815,18.13]]},
 canada:{rides:['ship','flight'],links:['coal','downtown','science','victoria'],at:[['sails','Five Sails','五帆',.0041,14],['lights','Sails of Light','夜间灯光',.0044,21.4]]},
 science:{rides:['taxi','lab'],links:['market','downtown','queen','canada'],at:[['blue','Blue hour','蓝调时刻',0,19.57],['cycle','Night cycle','夜骑海堤',.21,19.52,'bike']]},
 kits:{rides:['volley','swim','rest'],links:['market','bay','queen'],at:[['sunset','Sunset picnic','日落野餐',.16,18.2],['pool','Pool walk','泳池边',.966,14]]},
 queen:{rides:['dome','fountain'],links:['kits','science','downtown'],at:[['blossoms','Cherry blossoms','樱花小路',0,15.9],['overlook','City overlook','城市观景台',.956,17.6]]},
 victoria:{rides:['whales','flight'],links:['coal','canada','steveston'],at:[['lights','Harbour lights','内港灯光',.237,19.87]]},
 highway:{rides:['drive','rv'],links:['porteau','chief','brandywine','whistler','stanley'],at:[['lookout','Howe Sound overlook','豪湾观景',.465,17.67]]},
 whistler:{rides:['gondola','crossing','ski','bikepark'],links:['wreck','wedge','brandywine','highway','lake','panorama','joffre'],at:[['lights','Village lights','度假村灯光',.187,19.94],['summer','Summer square','夏日广场',.183,15.3,'summer']]},
 stanley:{links:['coal','bay','highway','grouse','cypress'],at:[['cycle','Seawall by bike','海堤骑行',0,15.2,'bike']]},
 bay:{links:['kits','stanley','market'],at:[['fireworks','Fireworks on the beach','海滩烟花',.514,22.8,'summer']]},
 market:{links:['science','kits','bay']},downtown:{links:['canada','coal','science']},
 porteau:{links:['highway','chief','whistler','cypress']},chief:{links:['porteau','brandywine','whistler']},
 brandywine:{links:['chief','wreck','whistler']},wreck:{links:['whistler','brandywine','wedge']},
 wedge:{links:['whistler','wreck','joffre']},steveston:{links:['victoria','whiterock','kits']},
 whiterock:{links:['steveston','victoria','golden']},lynn:{links:['grouse','cove','coal']},grouse:{links:['lynn','cypress','coal','stanley']},
 cove:{links:['lynn','golden','coal']},golden:{links:['cove','whiterock']},cypress:{links:['highway','light','stanley','grouse']},
 light:{links:['highway','cypress','coal']},lake:{links:['panorama','whistler']},panorama:{links:['lake','whistler']},
 joffre:{links:['whistler','wedge']}
};
// A named stop uses the very same distance, light and travel mode as Trips.
function tripAddress(name){
 const [key,slug,extra]=name.split('-');
 if(!slug||extra!==undefined||!Object.hasOwn(tripPlans,key))return;
 const p=tripPlans[key];
 const view=p.at?.find(([id])=>id===slug);
 if(view)return {key,view};
 if(slug==='visit'&&!p.rides&&key!=='downtown')return {key,walk:true};
 if(name==='golden-canoe')return {key,canoe:true};
 if(p.rides?.includes(slug))return {key,ride:slug};
 if(p.rides?.includes('flight')){
   if(name==='coal-victoria'||name==='victoria-coal')return {key,ride:'flight',action:'IslandFlight'};
   if(slug==='cockpit'||slug==='landing')return {key,ride:'flight',action:slug==='landing'?'KeyL':'KeyC'}
 }
 if(p.rides?.includes('ship')&&slug==='lounge')return {key,ride:'ship',action:'Space'};
 if(name==='science-inbound')return {key,ride:'taxi',action:'ReturnFerry'};
 if(name==='highway-road'||name==='highway-camper')return {key,ride:slug==='camper'?'rv':'drive',action:'RoadTrip'}
}
const tripNames={
 flight:['Fly the seaplane','驾驶水上飞机'],ship:['Cruise deck','登上邮轮'],taxi:['False Creek water taxi','福溪水上巴士'],
 lab:['Hands-on gallery','互动展馆'],volley:['Beach volleyball','沙滩排球'],swim:['Saltwater swim','海水泳池'],
 rest:['Sunbathe on the sand','沙滩日光浴'],dome:['Bloedel Conservatory','布洛德尔温室'],fountain:['Dancing Waters','律动喷泉'],whales:['Whale watching','出海观鲸'],drive:['Drive Highway 99','驾驶 99 号公路'],
 rv:['Camper van','自驾房车'],crossing:['Peak 2 Peak gondola','跨山缆车'],gondola:['Village gondola','村口缆车'],ski:['Ski Lower Olympic','滑雪下山'],bikepark:['Downhill mountain bike','山地车下坡']
};
// The first leg enters an activity directly. The neighbouring places still
// open on foot. Arrival never silently starts a second ride.
const tripTransfers={
 stanley:['coal-flight','highway-drive'],lynn:['cove-visit','coal-flight'],
 cove:['coal-flight','golden-canoe'],grouse:['coal-flight','cypress-visit'],
 cypress:['highway-drive','whistler-ski'],light:['coal-flight','highway-rv'],
 bay:['kits-swim','science-cycle'],market:['science-inbound','kits-volley'],
 joffre:['whistler-crossing','wedge-wildlife'],lake:['whistler-gondola','panorama-visit'],
 panorama:['whistler-crossing','lake-visit'],porteau:['highway-rv','whistler-gondola'],
 brandywine:['whistler-bikepark','highway-drive'],chief:['highway-drive','whistler-crossing'],
 wedge:['whistler-ski','joffre-visit'],wreck:['whistler-bikepark','highway-rv'],
 steveston:['victoria-whales','whiterock-visit'],whiterock:['victoria-whales','steveston-shop'],
 golden:['cove-visit','highway-rv'],downtown:['coal-flight','canada-ship','science-cycle'],
 coal:['downtown-ride','cove-visit'],canada:['downtown-ride','science-taxi'],
 science:['downtown-ride','kits-volley'],kits:['bay-visit','market-visit'],
 queen:['science-cycle','downtown-ride'],victoria:['steveston-shop','whiterock-visit'],
 highway:['porteau-visit','whistler-gondola'],whistler:['wedge-wildlife','highway-rv']
};
const tripSymbols={flight:'compass',ship:'walk',taxi:'canoe',lab:'bins',volley:'sun',swim:'paddle',rest:'sunset',dome:'paw',fountain:'sun',
 whales:'scope',drive:'compass',rv:'home',crossing:'peak',gondola:'peak',ski:'peak',bikepark:'bike',
 ride:'trolley',cycle:'bike',shop:'store',wildlife:'paw',canoe:'canoe',inbound:'canoe',visit:'view'};
const tripPads={
 flight:[['KeyA','Left','左转'],['KeyD','Right','右转'],['ArrowUp','Climb','抬头'],['ArrowDown','Descend','下降'],['KeyS','Power −','减油'],['KeyW','Power +','加油']],
 ship:[['KeyA','Port','左移'],['KeyD','Starboard','右移'],['KeyS','Back','后退'],['KeyW','Walk','前进'],['Space','Lounge','观景厅']],
 drive:[['KeyA','Left','左转'],['KeyD','Right','右转'],['KeyS','Brake','刹车'],['KeyW','Gas','油门'],['Space','Pull over','停车观景']],
 taxi:[['KeyA','Port','靠左'],['KeyD','Starboard','靠右'],['KeyS','Reverse','倒车'],['KeyW','Cruise','前进']],
 whales:[['KeyA','Left','左转'],['KeyD','Right','右转'],['KeyS','Slow','减速'],['KeyW','Throttle','加速'],['Space','Focus','寻找']],
 ski:[['KeyA','Left','左转'],['KeyD','Right','右转'],['KeyS','Brake','刹车'],['KeyW','Push','加速'],['Space','Jump','跳跃']],
 rest:[['KeyA','Earlier','早些'],['KeyD','Later','晚些']],
 swim:[['KeyA','Left','左移'],['KeyD','Right','右移'],['KeyS','Back','后退'],['KeyW','Swim','游泳']],
 fountain:[['KeyA','Left','左移'],['KeyD','Right','右移'],['KeyS','Out','拉远'],['KeyW','In','靠近'],['Space','Pattern','水舞']],
 dome:[['KeyS','Back','后退'],['KeyW','Walk','前进'],['Space','Find birds','寻找小鸟']],
 lab:[['KeyA','Less','减弱'],['KeyD','More','增强'],['Space','Pulse','启动']],
 volley:[['KeyA','Left','左移'],['KeyD','Right','右移'],['Space','Serve / hit','发球或击球']],
 gondola:[['KeyS','Down','下山'],['Space','Pause','暂停'],['KeyW','Up','上山']]
};
tripPads.bikepark=tripPads.ski;
tripPads.rv=tripPads.drive;
tripPads.crossing=tripPads.gondola;
function tripDesk(){
 const btn=$('#trips'),dash=$('#tripDash'),read=$('#tripRead'),steps=$('#tripButtons');
 const loc=()=>here().id,plan=()=>tripPlans[loc()],active=()=>st.ride;
 const label=k=>tr(tripNames[k][1],tripNames[k][0]);
 const keyName=k=>({ArrowUp:'↑',ArrowDown:'↓',Space:tr('空格','Space')})[k]||k.slice(-1);
 const iconHtml=k=>'<i>'+icon(k)+'</i>';
 const journal=new Set();
 function save(id){if(journal.has(id)||active()?.service?.to===id&&!active().service.arrived)return;journal.add(id);try{sessionStorage.setItem('vt-checkins',JSON.stringify([...journal]))}catch{}}
 try{for(const item of JSON.parse(sessionStorage.getItem('vt-checkins')||'[]'))journal.add(item)}catch{}
 function stop(){
   if(!st.ride)return;
   viewer.area?.journey?.leave(st);
   st.ride=null;keys.clear();
   if(!loading)sharePlace(loc())
 }
 // Keep the interaction at hand in sync with what is actually nearby.
 // The itinerary still lists the complete set at any point on the walk.
 function primary(){
   const rides=plan()?.rides;
   if(!rides)return;
   const near=viewer.area?.onFoot?.(st);
   return rides.includes(near)?near:rides[0]
 }
 function prompt(){
   if(st.special||!plan()?.rides||st.mode!=='b')return;
   const k=primary(),name=k===plan().rides[0]?placeAction(here()):label(k);
   const span=experience.querySelector('span');
   if(span.textContent!==name)span.textContent=name;
   if(experience.dataset.trip!==k){
     experience.dataset.trip=k;
     experience.querySelector('i').innerHTML=icon(tripSymbols[k])
   }
   if(experience.getAttribute('aria-label')!==name)experience.setAttribute('aria-label',name);
   const text=name+' · E';if(experience.title!==text)experience.title=text
 }
 // Departure markers belong to the projected centreline, not to the
 // coordinates in the park or city scenes a player may visit on the way.
 const roadMarker=id=>roadStops.find(q=>q[1]===id);
 const roadBook={};
 // A stopover pauses the aircraft. Keep only the simulation snapshot,
 // never a reference to an airport, a camera or its GPU resources.
 let flightHold=null;
 function detour(r){
   if(r?.id!=='flight'||!r.air||r.delay||r.service?.cross)return;
   const {t,hr,season,weather,yaw,pitch,zoom,eventTime,s,side}=st;
   flightHold={origin:loc(),ride:structuredClone(r),prior:{...st.prior},
     clock:{t,hr,season,weather,yaw,pitch,zoom,eventTime,s,side}}
 }
 async function resumeFlight(){
   const snapshot=flightHold;if(!snapshot||loading)return;
   panel.close();keys.clear();setWalking(false);
   const {origin,ride,prior,clock}=snapshot;
   if(loc()!==origin&&!swap(origin))await travel(places.findIndex(p=>p.id===origin),false,{deferView:true});
   if(loc()!==origin||flightHold!==snapshot)return;
   start('flight');
   // The player may have left the aircraft at 96×. Give them a chance to
   // look around and choose a new cruise rate before covering more ground.
   if(ride.service)ride.service.rate=ride.service.rateNow=1;
   Object.assign(st,clock,{ride,prior,free:null,clockSpeed:0});
   sharePlace(ride.service?ride.service.from+'-'+ride.service.to:origin+'-flight');
   timeStep(0);weather();updateMapUI();progress();sync();viewer.render(st);
   last=moment=performance.now();frames=0
 }
 function start(id,action,marker=0){
   if(!plan()?.rides?.includes(id)||!viewer.area?.journey?.actions[id])return;
   const returnTo=st.free?{free:[...st.free],face:st.face}:st.ride?.returnTo;
   setWalking(false);panel.close();keys.clear();
   leaveExtra();if(st.mode!=='b')setMode('b');
   st.prior={s:st.s,side:st.side,yaw:st.yaw,pitch:st.pitch,zoom:st.zoom,hr:st.hr,weather:st.weather,season:st.season,clockSpeed:st.clockSpeed};
   Object.assign(st,{eventTime:0,special:true,yaw:0,pitch:.041,pace:0,zoom:1,bike:false,clockSpeed:0});
   if(id==='flight')flightHold=null;
   viewer.area.journey.enter(id,st);
   if(returnTo)st.ride.returnTo=returnTo;
   if(action==='RoadTrip')st.ride.startRoad=marker;
   if(action)viewer.area.journey.press(st,action);
   const suffix=st.ride.tour?(id==='rv'?'camper':'road'):st.ride.service?.to||
     (st.ride.inbound?'inbound':st.ride.lounge?'lounge':action==='KeyL'?'landing':action==='KeyC'?'cockpit':id);
   save(loc());sharePlace(loc()+'-'+suffix);
   timeStep(0);weather();updateMapUI();progress();sync();toast.hidden=true;canvas.focus({preventScroll:true})
 }
 function walkTo(link){
   if(link?.key!==loc()||loading||testing)return;
   setWalking(false);panel.close();releaseControls();leaveExtra();
   if(st.mode!=='b')setMode('b');
   st.bike=false;
   if(link.canoe){launchCanoe();return}
   if(link.walk){
     experience.click();
     st.trailStop='visit'
   }else{
     const [slug,,,u,hr,opt]=link.view;
     Object.assign(st,pose(),{s:u*length,weather:0,hr,clockSpeed:0,bike:opt==='bike',
       season:opt==='summer'?1:here().season,trailStop:slug});
     if(slug==='fireworks')st.pitch=.172
   }
   timeStep(0);weather();progress();updateMapUI();canvas.focus({preventScroll:true});
   sharePlace(loc()+'-'+st.trailStop)
 }
 function swap(id,at=0,remain=false){
   const i=places.findIndex(d=>d.id===id);
   if(!viewer.area?.neighbour?.(id))return false;
   const before=walking;
   if(!remain){leaveExtra();Object.assign(st,pose());st.bike=false}
   site=i;length=here().len;st.s=clamp(at,0,length);report=null;
   path.max=String(length);$('.readout small').textContent=' / '+Math.round(length)+' m';
   progress();updateMapUI();sharePlace(id);setWalking(remain&&before);
   return true
 }
 async function onward(id,action=null){
   if(!plan()||loading||testing)return;
   const index=places.findIndex(d=>d.id===id);if(index<0)return;
   const old=loc();panel.close();setWalking(false);save(loc());
   const r=active();
   if(r?.tour&&id===r.next)roadBook[id]=r.id;
   if(action!=='service'&&action!=='flight')detour(r);
   const cruise=action==='road'||action==='camper'||action==='resume';
   const marker=action==='resume'||(old!=='highway'&&old!=='whistler')?roadMarker(old)?.[0]||0:0;
   if(id===old&&r&&!action)leaveExtra();
   if(['coal','canada'].includes(old)&&['coal','canada'].includes(id))swap(id);
   else if(id!==old)await travel(index,action==='shop');
   if(loc()!==id)return;
   save(id);
   if(action==='shop')return;
   if(cruise)start(action==='resume'?roadBook[old]||'drive':action==='road'?'drive':'rv','RoadTrip',marker);
   else if(action==='service')start('flight','IslandFlight');
   else if(action==='visit')walkTo({key:id,walk:true});
   else if(action==='ride')goCity('ride');
   else if(action==='wildlife')observer.start();
   else if(action==='canoe'||action==='cycle')walkTo(tripAddress(id+'-'+action));
   else if(action==='inbound')start('taxi','ReturnFerry');
   else if(action)start(action);
   else tell(placeLabel(here())+' · '+placePart(here()))
 }
 function guide(){
   if(!plan()||loading||testing)return;
   keys.clear();setWalking(false);save(loc());
   const {at=[],rides=[],links}=plan();
   const tag=(k,txt,prop,mark='',subtitle='')=>'<button class="tripItem" '+prop+'>'+iconHtml(k)+'<span>'+txt+(subtitle?'<small>'+subtitle+'</small>':'')+'</span>'+(mark?'<small>'+mark+'</small>':'')+iconHtml('next')+'</button>';
   const title=(a,b)=>'<h3>'+tr(a,b)+'</h3>';
   const tour=tripTransfers[loc()]||[],d=here();
   const transferNames={ride:tr('乘坐 10 路电车','Ride the Route 10 trolley'),
     shop:tr('逛文具店','Visit Nikaido'),canoe:tr('在北滩划独木舟','Canoe at North Beach'),
     wildlife:tr('观察野生动物','Wildlife spotting'),cycle:tr('沿海堤夜骑','Night ride on the seawall'),
     inbound:tr('乘船返回科学世界','Water taxi to Science World')};
   const travelCards=tour.map(pair=>{
     const [to,mode]=pair.split('-'),dest=places.find(d=>d.id===to);
     const activity=mode==='visit'?placeAction(dest):transferNames[mode]||label(mode);
     return tag(tripSymbols[mode],activity,'data-cross="'+pair+'"','',placeLabel(dest))
   }).join('');
   let hold='';
   if(flightHold){
     const {ride,origin}=flightHold,destination=ride.service?.to||origin;
     const name=placeLabel(places.find(p=>p.id===destination));
     const km=ride.service?Math.round(ride.service.remaining/1000)+' km':tr('近港飞行','Circuit');
     hold=tag('compass',tr('继续飞行','Resume flight'),'data-resume-flight',km,
       name+' · '+Math.round(ride.y/.3048)+' ft · '+tr('恢复原高度和航向，1 倍速','Same altitude and heading at 1×'))
   }
   let extra='';
   if(loc()==='coal'||loc()==='victoria'){
     const south=loc()==='coal';
     extra+=tag('compass',south?tr('飞往维多利亚内港','Fly to Victoria Harbour'):tr('飞往温哥华煤港','Fly to Coal Harbour'),'data-service',
       south?'116 km':'117 km',tr('手动驾驶或开启自动驾驶，巡航可加速','Fly by hand or use autopilot and speed up the cruise'))
   }
   if(rides.includes('ship'))extra+=tag('view',tr('邮轮观景厅','Observation lounge'),'data-lounge',tr('12 层','Deck 12'),
     tr('透过倾斜舷窗看白帆，或在咖啡吧小憩','Five Sails from the window and the ship’s coffee bar'));
   const stop=roadMarker(loc()),terminal=roadStops.at(-1);
   if(loc()==='highway'||loc()==='coal'||loc()==='canada'||loc()==='downtown'||stop&&stop!==terminal){
     const km=loc()==='highway'?0:stop?.[0]||0;
     const remaining=Math.round((terminal[0]-km)/1000)+' km';
     const via=tr('沿 99 号公路，自驾或打开定速巡航','Highway 99 · Drive or use cruise control');
     if(roadBook[loc()]&&!active()?.tour)extra+=tag('compass',tr('接着开往惠斯勒','Resume the Whistler drive'),'data-road="resume"',Math.round((terminal[0]-stop[0])/1000)+' km',tr('从刚才的停车点出发','Rejoin at your last stop'));
     extra+=tag('compass',tr('自驾到惠斯勒','Road trip to Whistler'),'data-road="road"',remaining,via);
     extra+=tag('home',tr('房车到惠斯勒','Camper to Whistler'),'data-road="camper"',remaining);
   }
   if(loc()==='coal')extra+=tag('scope',tr('练习水上降落','Practise a landing'),'data-landing','L');
   if(loc()==='victoria'||loc()==='coal')extra+=tag('compass',loc()==='coal'?tr('从维多利亚起飞','Fly from Victoria'):tr('从煤港起飞','Fly from Coal Harbour'),'data-charter',tr('转场','Transfer'));
   const list=links.map(id=>{
     const i=places.findIndex(d=>d.id===id),d=places[i];
     const mark=['coal','canada'].includes(id)&&['coal','canada'].includes(loc())?tr('步行直达','On foot'):Math.round(kmApart(here(),d)*10)/10+' km';
     return '<button class="tripItem tripStop" data-link="'+id+'"><img alt="" src="'+thumbs[i]+'"><span>'+placeLabel(d)+'</span>'+(journal.has(id)?iconHtml('journal'):'')+'<small>'+mark+'</small>'+iconHtml('next')+'</button>'
   }).join('');
   const text=loc()==='highway'?tr('可选狮子湾 4.46 公里短程或煤港至惠斯勒 121 公里长线。按空格停靠，T 进入景点，N 可继续行程。','Choose 4.46 km at Lions Bay or 121 km from Coal Harbour to Whistler. Space stops, T visits and N lets you resume.'):
    loc()==='coal'||loc()==='canada'?tr('步行往返煤港与加拿大广场，或在煤港驾驶水上飞机去维多利亚。下方地点可直接转场。','Walk between Coal Harbour and Canada Place or fly to Victoria from Coal Harbour. Choose a stop below for a direct transfer.'):
    tr('点击地点转场，距离为直线估算。','Choose a stop to transfer. Distances are straight-line estimates.');
   const hereTitle='<div class="tripHeader"><div><small>'+tr('第 ','STOP ')+String(site+1).padStart(2,'0')+' / '+places.length+'</small><h2>'+placeLabel(d)+'</h2></div>'+
     '<div class="tripCount">'+iconHtml('journal')+tr('到访 '+journal.size+' 处',journal.size+' visited')+'</div></div>';
   const local=rides.map(id=>tag(tripSymbols[id],label(id),'data-activity="'+id+'"',id===primary()?'E':'')).join('')+extra+
     at.map(([,en,zh],j)=>tag('view',tr(zh,en),'data-near="'+j+'"')).join('');
   show('<div class="tripPlan">'+hereTitle+'<div class="tripCols"><section>'+
      (hold||local?title('当地体验','Things to do')+hold+local:'')+
      (tour.length?title('跨景体验','Connect to an activity')+travelCards:'')+
      '</section><section>'+title('下一站','Next stops')+'<p>'+text+'</p>'+list+'</section></div>'+
      '<small class="tripCredit">© OpenStreetMap contributors · LidarBC · Copernicus</small></div>');
   all('[data-cross]').forEach(b=>b.onclick=()=>onward(...b.dataset.cross.split('-')));
   all('[data-activity]').forEach(b=>b.onclick=()=>start(b.dataset.activity));
   all('[data-link]').forEach(b=>b.onclick=()=>onward(b.dataset.link));
   all('[data-road]').forEach(b=>b.onclick=()=>onward('highway',b.dataset.road));
   const resume=$('[data-resume-flight]');if(resume)resume.onclick=resumeFlight;
   const lounge=$('[data-lounge]');if(lounge)lounge.onclick=()=>start('ship','Space');
   const land=$('[data-landing]');if(land)land.onclick=()=>start('flight','KeyL');
   const service=$('[data-service]');if(service)service.onclick=()=>start('flight','IslandFlight');
   const charter=$('[data-charter]');if(charter)charter.onclick=()=>onward(loc()==='coal'?'victoria':'coal','flight');
   all('[data-near]').forEach(b=>b.onclick=()=>walkTo({key:loc(),view:at[+b.dataset.near]}))
 }
 function fire(code){
   const r=active();if(!r)return;
   if(code==='Escape'){experience.click();return}
   if(code==='KeyR'){
     if(r.service)onward(r.service.from,'service');
     else if(r.tour)start(r.id,'RoadTrip',r.from);
     else start(r.id,r.inbound?'ReturnFerry':r.lounge?'Space':null);
     return
   }
   if(code==='KeyT'){if(!$('#tripNext').hidden)$('#tripNext').click();return}
   if(code==='KeyN'){guide();return}
   viewer.area.journey.press(st,code);
   if(code==='Space'&&r.id==='ship'){
     sharePlace(loc()+(r.lounge?'-lounge':'-ship'));weather()
   }
   refresh()
 }
 function sync(){
   const r=active(),inRide=!!r&&st.mode==='b';
   if(started&&plan())save(loc());
   $('#app').classList.toggle('travelling',inRide);
   btn.hidden=!plan()||st.mode!=='b'||!!st.watch||!!st.canoe||villageUI.indoor();
   btn.querySelector('span').textContent=tr('路线','Trips');
   btn.title=tr('体验和下一站','Activities and connections')+' · N';
   btn.setAttribute('aria-label',btn.title);
   if(!btn.hidden)$('#fieldTools').hidden=false;
   dash.hidden=read.hidden=$('#tripShot').hidden=!inRide;
   $('#tripShot').title=tr('拍照','Photo')+' · P';
   $('#tripShot').setAttribute('aria-label',$('#tripShot').title);
   if(!inRide){$('#tripNext').hidden=true;prompt();return}
   const controls=tripPads[r.id]||[];
   $('#tripName').textContent=label(r.id);
   const mk=([k,en,zh])=>'<button data-hold="'+k+'"><kbd>'+keyName(k)+'</kbd><span>'+tr(zh,en)+'</span></button>';
   steps.innerHTML=controls.map(mk).join('');
   steps.querySelectorAll('button').forEach(b=>{
     const k=b.dataset.hold;
     b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);if(k==='Space')fire(k)};
     b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(k);
     b.onclick=e=>{if(e.detail===0&&k==='Space')fire(k)}
   });
   const command=(id,text,k)=>{const b=$(id);b.innerHTML=iconHtml(k)+'<span>'+text+'</span>';b.title=text;b.setAttribute('aria-label',text)};
   command('#tripView',tr('视角','View')+' · C','view');
   $('#tripView').hidden=!viewer.area.journey.actions[r.id].views;
   command('#tripEnd',tr('离开','Exit'),'turn');
   command('#tripAgain',tr('重来','Restart'),'backwater');
   refresh()
 }
 function refresh(){
   const r=active();if(!r)return;
   const a=viewer.area?.journey?.actions[r.id];
   let headline='',data='',note='';
   const f=r.service;
   dash.classList.toggle('inCab',r.view===1&&['flight','drive','rv'].includes(r.id));
   $('#tripCourse').hidden=!f&&!r.tour;
   $('#tripFly').hidden=!r.tour&&(!f||f.arrived);
   const set=(e,text)=>{const el=$(e);if(el.textContent!==text)el.textContent=text};
   if(r.tour){
     const d=roadStops.find(([s])=>s===r.goal)||roadStops.at(-1);
     const remaining=(Math.max(0,d[0]-r.s)*.001).toFixed(1);
     set('#tripCourse span',tr(d[3],d[2])+' · '+(r.out?tr('已停靠','Parked'):remaining+' km'));
     $('#tripCourse b').style.width=clamp(r.s/r.finish)*100+'%';
     set('#tripPilot',(r.assist?tr('手动接管','Take controls'):tr('定速巡航','Cruise control'))+' · G');
     $('#tripPilot').setAttribute('aria-pressed',String(r.assist));
     set('#tripRate',tr('速度 ','Speed ')+r.rate+'× · J');
     $('#tripRate').setAttribute('aria-pressed',String(r.rate>1))
   }
   if(r.id==='flight'){
     const ft=Math.max(0,Math.round(r.y*3.28084)),speed=Math.round(r.speed*1.94384),power=Math.round(r.power*100);
     const heading=String(r.heading??0).padStart(3,'0')+'°';
     const left=r.returnAngle<0;
     const homing=r.range>65?'  ·  '+tr('返航','Home')+' '+(left?'↶':'↷')+' '+r.bearing+'°  '+(r.range/1000).toFixed(1)+' km':'';
     const warn={shore:tr('触及岸线，返回机坪','Shore contact · Resetting'),rough:tr('重着水，返回机坪','Hard landing · Resetting'),
       low:tr('地面接近，拉起','Terrain · Climb'),stall:tr('空速低，加大油门','Low airspeed · Power up'),limit:tr('接近边界，请返航','Turn back toward the harbour')};
     headline=warn[r.warning]||(r.landed?tr('平稳着水','Touchdown'):r.air?tr('飞行中','Airborne'):speed>=42?tr('可以抬头','Ready to lift'):tr('水面滑行','Taxi'));
     data=power+'%  ·  '+speed+' kt  ·  '+ft+' ft  ·  '+heading;
     note=r.air?(r.away<740?r.closest+'  ·  ':'')+tr('S 减油  ↓ 下降  ·  浅角度接水','S reduce power · ↓ descend · Level out over water')+homing:
       r.landed?tr('S 刹停或加油再次起飞','S to stop or power up for another takeoff'):tr('按住 W 加油，42 节时按 ↑ 抬头，A / D 转向','Hold W for power · At 42 kt hold ↑ to lift · A / D steer')
     if(f){
       const target=f.to==='victoria'?tr('维多利亚','Victoria'):tr('煤港','Coal Harbour');
       const dist=f.distance<1000?Math.round(f.distance)+' m':(f.distance/1000).toFixed(1)+' km';
       const angle=Math.abs(f.delta)*180/Math.PI;
       const turn=angle<4?'↑':f.delta<0?'↶':'↷';
       const remaining=(f.remaining/1000).toFixed(1)+' km';
       const arrival=f.arrived;
       const assisted=f.assist,fast=f.rate!==1;
       if(arrival)headline=target+tr(' · 平稳着水',' · Touchdown');
       else if(r.air&&!r.warning)headline=f.label+'  '+dist;
       set('#tripCourse span',arrival?tr('航程结束','Flight complete'):
           turn+' '+String(f.bearing).padStart(3,'0')+'°  ·  '+target+'  '+remaining);
       $('#tripCourse b').style.width=(arrival?100:clamp(1-f.remaining/f.total)*100)+'%';
       set('#tripPilot',(assisted?tr('手动接管','Take controls'):tr('自动驾驶','Autopilot'))+' · G');
       $('#tripPilot').setAttribute('aria-pressed',String(assisted));
       set('#tripRate',tr('巡航 ','Cruise ')+f.rate+'× · J');
       $('#tripRate').setAttribute('aria-pressed',String(fast));
       if(assisted){
         note=tr('自动驾驶 ','Autopilot ')+f.rateNow+'×  ·  '+
             (f.arrival?tr('最后进场 · 水面降落','Final approach · Water landing'):
                tr('J 切换巡航倍速，方向键随时接管','J changes cruise speed · Steer to take control'))
       }else if(arrival)note=tr('T 继续体验，Esc 返回码头','T to continue · Esc to step ashore');
       else if(r.air)note=tr('按航向提示飞行 · G 自动驾驶 · J 巡航倍速','Follow the bearing · G autopilot · J cruise speed')
     }
   }else if(a?.hud){[headline,data,note]=a.hud(r,tr)}
   else if(r.id==='ship'){
     const spot=r.lounge?tr('观景厅','Observation lounge'):tr('观景甲板','Promenade deck');
     headline=spot;
     data=tr('甲板 12','Deck 12')+' · '+(r.lounge?[tr('前厅','Forward'),tr('白帆','Five Sails'),tr('咖啡吧','Coffee bar'),tr('窗边','Port side')][r.view]:Math.round(r.s)+' m');
     note=r.lounge?tr('W / S 漫步 · C 看白帆或咖啡吧 · 空格回甲板','W / S walk · C for Five Sails or the coffee bar · Space for deck'):
       tr('W / S 漫步 · C 看泳池和白帆 · 空格进观景厅','W / S walk · C for pool and harbour · Space for lounge');
     const toggle=steps.querySelector('[data-hold="Space"] span');
     const text=r.lounge?tr('甲板','Deck'):tr('观景厅','Lounge');
     if(toggle&&toggle.textContent!==text)toggle.textContent=text
   }
   for(const [sel,v] of [['#tripState',headline],['#tripData',data],['#tripHint',note]]){
     const el=$(sel);if(el.textContent!==v)el.textContent=v
   }
   for(const b of steps.children)b.classList.toggle('pushed',keys.has(b.dataset.hold));
   const leg=plan()?.rides?.includes(r.next);
   const show=r.next&&(r.tour||leg||plan()?.links.includes(r.next)||(r.id==='flight'&&places.some(p=>p.id===r.next)));
   const next=$('#tripNext');next.hidden=!show;
   if(show){
     const d=places.find(p=>p.id===r.next),n=tr('下一站 · ','Next · ')+(leg?label(r.next):r.tour&&r.next==='highway'?tr('狮子湾','Lions Bay'):placeLabel(d));
     if(n!==next.textContent)next.textContent=n
   }
 }
 // Swap regional airports at the mid-channel crossing. Preserve the
 // aircraft's physical location, energy, camera and time of day. Both
 // relief meshes share the mid-channel grid down to the sample centres.
 async function crossChannel(r){
   const to=r.service?.cross;if(!to||loading)return;
   const i=places.findIndex(d=>d.id===to);
   loading=true;releaseControls();panel.close();
   const wait=$('#loading');
   wait.querySelector('span').textContent=tr('飞越海湾群岛，载入目的地…','Over the Gulf Islands · Loading the arrival harbour…');
   wait.hidden=false;
   try{
     await raf();await raf();
     await viewer.switchTo(i);
     site=i;length=here().len;report=null;
     path.max=String(length);$('.readout small').textContent=' / '+Math.round(length)+' m';
     viewer.area.journey.rebase(st);
     st.s=st.side=0;delete r.returnTo;
     st.prior={...pose(),weather:st.weather,season:here().season,clockSpeed:0,hr:st.hr};
     updateMapUI();progress();timeStep(0);weather();viewer.render(st);
     sharePlace(to+'-flight');last=moment=performance.now();frames=0
   }catch(error){
     console.error(error);
     r.service.assist=false;r.service.cross=null;
     tell(tr('目的地载入失败，请返回码头再试','Could not load the arrival harbour. Exit and try again.'))
   }finally{loading=false;wait.hidden=true}
 }
 function steer(dt){
   const down=k=>Number(keys.has(k));
   const r=active(),flight=r.id==='flight';
   const gas=down('KeyW')-down('KeyS')+(flight?0:down('ArrowUp')-down('ArrowDown'));
   viewer.area.journey.step(st,dt,{
     gas:clamp(gas,-1,1),
     right:clamp(down('KeyD')+down('ArrowRight')-down('KeyA')-down('ArrowLeft'),-1,1),
     lift:down('ArrowUp')||down('Space')?1:-down('ArrowDown'),
     brake:keys.has('ShiftLeft')||keys.has('ShiftRight'),action:keys.has('Space')
   });
   if(r.service?.cross)crossChannel(r);
   if(r.service?.arrived&&!journal.has(loc()))save(loc());
   refresh()
 }
 function key(e){
   if(st.mode!=='b'||st.canoe||st.watch||villageUI.indoor())return false;
   const k=e.code;
   if(k==='KeyN'&&plan()){if(!e.repeat)guide();return true}
   if(!active()){
     // Nikaido has its own context-sensitive door. Elsewhere the action
     // key and the visible primary button must do the same thing, including
     // when an older stop was entered in the middle of an experience.
     if(loc()==='steveston')return false;
     if(k==='KeyE'&&!experience.hidden){
       if(!e.repeat)experience.click();
       return true
     }
     if(k==='Escape'&&st.special&&loc()!=='downtown'){
       if(!e.repeat){leaveExtra();updateMapUI();progress()}
       return true
     }
     return false
   }
   if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight'].includes(k)){
     keys.add(k);if(!e.repeat&&k==='Space')fire(k);return true
   }
   if(['KeyC','Escape','KeyL','KeyR','KeyF','KeyB','KeyG','KeyX','KeyJ','KeyT'].includes(k)){
     if(!e.repeat)fire(k);return true
   }
   return false
 }
 $('#tripPilot').onclick=()=>fire('KeyG');$('#tripRate').onclick=()=>fire('KeyJ');
 $('#tripNext').title=tr('继续旅程','Continue')+' · T';
 $('#tripShot').onclick=()=>$('#shot').click();
 btn.onclick=guide;$('#tripView').onclick=()=>fire('KeyC');$('#tripEnd').onclick=()=>fire('Escape');
 $('#tripAgain').onclick=()=>fire('KeyR');$('#tripNext').onclick=()=>{
   const id=active()?.next;if(!id)return;
   if(plan()?.rides?.includes(id))start(id);else onward(id)
 };
 return {sync,key,steer,refresh,start,stop,guide,onward,swap,plan,prompt,primary,walkTo}
}
