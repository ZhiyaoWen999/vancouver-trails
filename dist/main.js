import {wildlifeGuide} from './field-guide.js';
import {villageGuide} from './village-guide.js';
import {createSoundscape} from './soundscape.js';
import {makeViewer,places,clamp,surveyAt} from './scene.js';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icons={
layout:'<path d="M10 21H3V3h18v18h-7M3 10h5V3m13 10h-6v-3M3 15h5v2M15 3v3"/>',
bins:'<path d="m2 15 3-9 1-1h4v10m4 0V5h4l1 1 3 9M10 8h4m-4 5h4"/><circle cx="6" cy="15.5" r="4.4"/><circle cx="18" cy="15.5" r="4.4"/>',
scope:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',
crouch:'<circle cx="16.5" cy="5" r="2"/><path d="m4 20 10 .2-.5-6H7l4-6 2 1 2.2 3.7H20m-4 2.8 2 5h2"/>',
journal:'<path d="M3 5c3-1.5 6-1.5 9 .5 3-2 6-2 9-.5v14c-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5zM12 6v13M6 9h3m6 0h3"/>',
next:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
trolley:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 14h16M12 5v9M7 20v2m10-2v2M8 5l3-4m5 4 3-4"/><circle cx="8" cy="17" r=".7"/><circle cx="16" cy="17" r=".7"/>',
moon:'<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12ZM17 2v7m-3-3h6"/>',
view:'<path d="M2 12C6 4 18 4 22 12 18 20 6 20 2 12Z"/><circle cx="12" cy="12" r="3"/>',
canoe:'<path d="M2 10c5 2 15 2 20 0-1.1 3-3.2 5.5-6 6H8c-2.8-.5-5-3-6-6ZM3 20q2-1.6 4.5 0t4.5 0q2-1.6 4.5 0t4.5 0M7 3l8 8M5.6 4.4 8.4 1.6"/>',
paddle:'<path d="m3.5 20.5 2.4-6L10 12l2 2-2.5 4.1-6 2.4ZM11 13l8.5-8.5m-1.7-1.7 3.4 3.4M12 20h9"/>',
turn:'<path d="m9.2 4-6 6 6 6M4 10h10a6 6 0 0 1 6 6v4"/>',
backwater:'<path d="M12 3v12m-5-5 5 5 5-5M3 20q2-1.5 4.5 0t4.5 0q2-1.5 4.5 0t4.5 0"/>',
land:'<path d="M21 6H8.5a5 5 0 1 0 0 10H20M16 12l4 4-4 4"/>',
compass:'<path d="M12 2 20 21l-8-5-8 5L12 2Z" fill="currentColor"/>',
speaker:'<path d="M11 4v16l-6-5H2V9h3zM15 8a5 5 0 0 1 0 8M18.5 4.8a9.5 9.5 0 0 1 0 14.4"/>',
quiet:'<path d="M11 4v16l-6-5H2V9h3zM16 9l6 6M22 9l-6 6"/>',
layers:'<path d="m12 3 10 5-10 5L2 8 12 3ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
peak:'<path d="M1 19 9 5l5 9 3-5 6 10H1ZM6 11l3 1 2-2M11 19l3-5"/>',
photo:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="15.7" cy="9.1" r="1.7"/><path d="m3 17 5.5-6 5 5 2.5-2 5 4"/>',
chart:'<path d="M2 13h5l3-8 4.2 14 3.4-9 1.4 3h3"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.65 2.65 0 1 1 4.8 1.6c-.8 1-2.2 1.15-2.2 3M12 17h.02" stroke-width="2"/>',
full:'<path d="M8.5 4H4v4.5M15.5 4H20v4.5M4 15.5V20h4.5M15.5 20H20v-4.5"/>',
pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v2.7M12 20.3V23M1 12h2.7M20.3 12H23M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
sunset:'<path d="M2 17h20M5 21h14M5 14a7 7 0 0 1 14 0M12 1v2M3 5l2 2M21 5l-2 2"/>',
stamp:'<path d="M4 18v-2a3 3 0 0 1 3-3h2l1-3-1.2-3a3.4 3.4 0 1 1 6.4 0L14 10l1 3h2a3 3 0 0 1 3 3v2zM5 21h14M9 13h6"/>',
paw:'<ellipse cx="4.15" cy="10" rx="1.84" ry="2.65"/><ellipse cx="9.15" cy="5.8" rx="2.02" ry="2.9"/><ellipse cx="14.85" cy="5.8" rx="2.02" ry="2.9"/><ellipse cx="19.85" cy="10" rx="1.84" ry="2.65"/><path d="M5.4 17.8c0-2 1.2-2.5 2.9-4.8 1.4-2.4 2-2.5 3.7-2.5s2.3.1 3.7 2.5c1.7 2.3 2.9 2.8 2.9 4.8 0 3.8-3.7 3.3-6.6 2.2-2.9 1.1-6.6 1.6-6.6-2.2Z"/>',
drawer:'<path d="M3 4h18v16H3zM3 12h18M9 8h6M9 16h6"/>',
door:'<path d="M3 21h18M5 21V3h13v18M6 3l8 3v15M11 13v1"/>',
nib:'<path d="m3 21 4-13 9-4 4 4-4 9-13 4Zm0 0 7-7M15 5l4 4"/><circle cx="12" cy="12" r="2"/>',
store:'<path d="m2 9 2.4-5h15.2L22 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1-5 0ZM4 12v8h16v-8M9 20v-5h6v5"/>',
home:'<path d="M3 11a8.7 8.7 0 1 1 2.65 7M3 5v6h6"/>',
camera:'<path d="M3 7h4l1.6-3h6.8L17 7h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
play:'<path d="M6.4 4.7a.85.85 0 0 1 1.34-.75L20 11.22a.93.93 0 0 1 0 1.56L7.74 20.05a.85.85 0 0 1-1.34-.75Z"/>',
pause:'<rect x="5.3" y="4" width="4.1" height="16" rx="1"/><rect x="14.5" y="4" width="4.1" height="16" rx="1"/>',
walk:'<circle cx="14" cy="3.5" r="1.5"/><path d="m5 13 2-4 5-2 3.2 4L19 12M12 7l-1.6 7 4.1 3.1.8 4.4M10.4 14 8 19l-4 2"/>',
bike:'<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M5.5 17.5 9 10h6l3.5 7.5M9 10l3 7.5 4-6.5M14 8h3M8 7h3"/>',
up:'<path d="m6 15 6-6 6 6"/>',
walker:'<circle cx="12.5" cy="4" r="2"/><path d="m9 20-3 2m1-1 3-6 1-6 2.6 5 2.2 7 2.3-.4M6 14l1-5 4-1.7 4 2.8 4.4 2.2"/><path d="m17 10-.2-2.5L20 8l-1.5 7h-2"/>',
mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v8M5 10h14"/>',
wheel:'<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4" stroke-width="2.3"/>',
close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
all('i[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const canvas=$('#game'),panel=$('#panel'),body=$('#dialogBody'),path=$('#path'),rates=$('#rates'),play=$('#play'),speed=$('#speed'),toast=$('#toast');
const pose=()=>({s:0,side:0,yaw:0,pitch:.041,pace:0,zoom:1});
const terrainPose=()=>({orbit:0,tilt:.805,scale:1,tops:false});
const st={...terrainPose(),...pose(),mode:'b',t:0,sun:0};
let viewer,walking=false,rate=1,testing=false,stopTest=false,started=false,last=0,moment=0,frames=0,toastTimer=0,report=null,movetime=0;
const keys=new Set(),pointers=new Map(),tasks={};
const raf=()=>new Promise(ok=>requestAnimationFrame(ok));
function tell(s){clearTimeout(toastTimer);toast.textContent=s;toast.hidden=false;toastTimer=setTimeout(()=>toast.hidden=true,2250)}
const graphics=trailDisplay();
let lastTerrain='',liveFps=0;
function resizeView(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
 const px=trailScale(w,h,graphics.level,devicePixelRatio,navigator.deviceMemory<=4,viewer.gl.capabilities.maxTextureSize);
 viewer.resize(w,h,px,graphics.level)
}
function size(){
 resizeView();
 graphics.reset();lastTerrain='';report=null
}
let length=160,site=0,loading=false;
const here=()=>places[site];
const thumbs=window.VIEW_THUMBS||[];
Object.assign(st,{night:0,weather:0,season:1,hr:14,clockSpeed:0,free:null,special:false,eventTime:0,bike:false});
const selector=$('#travel'),experience=$('#experience'),roam=$('#free'),bikeBtn=$('#bike');
// A connected seawall tour. Each transfer keeps the time and weather.
const bikeChain={stanley:'bay',bay:'kits',kits:'market',market:'science',science:'stanley'};
const isBikeSite=()=>['stanley','bay','market','science','kits'].includes(here().id);
const ppt=$('#precip'),ctx=ppt.getContext('2d');
// Interface language is independent of all simulation and camera state.
// Each new page starts in English. The language toggle applies to this session.
let language='en';
const tr=(zh,en)=>language==='en'?en:zh;
const villageUI=villageGuide({$,all,icon,tr,st,view:()=>viewer,show,tell,
  shareRoom(inside){if(!loading)sharePlace(inside?'nikaido':'steveston')},
  refresh(){updateMapUI();progress();weather()},stop:()=>setWalking(false),leave:leaveExtra,release:releaseControls});
// Audio unlocks on a purposeful gesture. An explicit mute survives travel, restart
// and reload. The volume changes the application's output only.
const soundButton=$('#sound'),soundPanel=$('#volumeLevel'),volumeField=$('#volume');
let audioCtx=null,field=null,soundOn=false,soundPreference='auto',volume=.68;
let hideVolumeTimer=0,suspendTimer=0;
const soundKey='vancouver-trails.audio';
try{
 const saved=JSON.parse(localStorage.getItem(soundKey));
 if(saved&&['on','off'].includes(saved.state))soundPreference=saved.state;
 if(Number.isFinite(saved?.volume))volume=clamp(saved.volume,.01,1)
}catch{}
function rememberSound(){
 try{localStorage.setItem(soundKey,JSON.stringify({state:soundPreference,volume}))}catch{}
}
function soundLabel(){
 const label=soundOn?tr('静音','Mute sound'):tr('开启声音','Enable sound');
 soundButton.title=label+' · V';soundButton.setAttribute('aria-label',label);
 soundButton.setAttribute('aria-pressed',String(soundOn));
 soundButton.querySelector('i').innerHTML=icon(soundOn?'speaker':'quiet');
 volumeField.value=String(Math.round(volume*100));
 volumeField.setAttribute('aria-label',tr('音量','Volume'));
 soundPanel.querySelector('output').textContent=volumeField.value+'%'
}
function soundTick(motion=0){
 if(!field)return;
 const active=soundOn&&!document.hidden&&!testing&&started;
 const modal=panel.open;
 field.update({
   ...st,site,length,trolley:viewer?.area?.transit?.(st),indoors:villageUI.indoor(),drawer:!!viewer?.area?.shop?.drawer.open,volume:volume*(st.mode==='map'?.27:modal?.55:loading?.31:1),active,
   motion:modal||st.mode==='map'||loading?0:motion,pace:rate,
   inland:st.free&&!site?viewer.coastDistance(st.free):0
 },audioCtx.currentTime)
}
function syncAudio(){
 clearTimeout(suspendTimer);soundTick();
 if(!audioCtx)return;
 if(soundOn&&!document.hidden){
   if(audioCtx.state!=='running')audioCtx.resume().catch(audioFailure)
 }else{
   suspendTimer=setTimeout(()=>{if(!soundOn||document.hidden)audioCtx?.suspend().catch(()=>{})},160)
 }
}
function audioFailure(){
 soundOn=false;soundLabel();
 tell(tr('声音未能启动，点喇叭重试','Sound unavailable. Tap the speaker to retry.'))
}
function enableSound(enabled,manual=false){
 if(!manual&&(!enabled||soundPreference==='off'||soundOn&&audioCtx?.state==='running'))return;
 if(enabled){
  try{
   if(!audioCtx||audioCtx.state==='closed')audioCtx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
   if(!field)field=createSoundscape(audioCtx,audioCtx.destination)
  }catch{audioFailure();return}
 }
 soundOn=enabled;
 if(manual){soundPreference=enabled?'on':'off';rememberSound()}
 syncAudio();soundLabel();
}
function revealVolume(lifetime=0){
 clearTimeout(hideVolumeTimer);soundPanel.hidden=false;
 if(lifetime)hideVolumeTimer=setTimeout(()=>soundPanel.hidden=true,lifetime)
}
function hideVolume(){clearTimeout(hideVolumeTimer);soundPanel.hidden=true}
soundButton.onclick=()=>{enableSound(!soundOn,true);if(soundOn)revealVolume(2850);else hideVolume()};
const soundControl=soundButton.parentElement;
soundControl.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')revealVolume()});
soundControl.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!soundPanel.hidden)revealVolume(360)});
soundControl.addEventListener('focusin',e=>{if(e.target===volumeField||soundButton.matches(':focus-visible'))revealVolume()});
soundControl.addEventListener('focusout',e=>{if(!soundControl.contains(e.relatedTarget))hideVolume()});
volumeField.oninput=()=>{volume=Number(volumeField.value)/100;enableSound(true,true);revealVolume(2600)};
document.addEventListener('pointerdown',e=>{
 if(!soundControl.contains(e.target))hideVolume();
 if(started&&!loading&&!testing&&!panel.open&&e.target.closest('#game,#play,#experience,#tripDash,#steer button,#free,#wildlife,#observe button,#rustle'))enableSound(true)
},true);
document.addEventListener('keydown',e=>{
 if(!started||loading||testing||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 if(e.code==='Escape')hideVolume();
 if(e.code==='KeyV'){enableSound(!soundOn,true);hideVolume();return}
 if(!panel.open&&e.target!==volumeField&&['KeyW','KeyS','KeyD','KeyA','ArrowUp','ArrowDown','Space'].includes(e.code))enableSound(true)
},true);
document.addEventListener('visibilitychange',syncAudio);
window.addEventListener('pagehide',()=>{audioCtx?.suspend().catch(()=>{})});
window.addEventListener('pageshow',syncAudio);
const englishPlaces={
 stanley:['Seawall','Watch ships','Stanley Park'],
 lynn:['Suspension Bridge','Look down','North Vancouver'],
 cove:['Quarry Rock','Kayak','North Vancouver'],
 grouse:['Skyride Summit Station','Ride the gondola','North Vancouver'],
 cypress:['Barrett’s View','City lights','West Vancouver'],
 light:['Point Atkinson','Watch the beacon','West Vancouver'],
 bay:['Beach and Inukshuk','Spot a seaplane','Vancouver'],
 market:['Public Market docks','Ride the ferry','Vancouver'],
 joffre:['Lower Lake trail','Explore the shore','East of Pemberton'],
 lake:['Battleship Islands','Stargaze','Garibaldi Park'],
 panorama:['Ridge summit','Lake view','Garibaldi Park'],
 porteau:['Seaside campsite','Camp by the sea','Howe Sound'],
 brandywine:['Basalt gorge lookout','Watch the falls','South of Whistler'],
 chief:['First Peak granite summit','Look over Howe Sound','Squamish'],
 wedge:['Glacier alpine camp','Alpine camp','Garibaldi North'],
 whiterock:['Semiahmoo Bay','Lift crab trap','White Rock'],
 coal:['Flight Centre · Burrard Inlet','Fly seaplane','Vancouver'],
 canada:['The Canadian Trail · Five Sails','Board ship','Vancouver'],
 science:['False Creek · Olympic Village','Water taxi','Vancouver'],
 kits:['Saltwater pool · Sunset beach','Volleyball','Vancouver'],
 queen:['Quarry Garden · Bloedel','Conservatory','Vancouver'],
 victoria:['Inner Harbour · Salish Sea','Whale watch','Victoria'],
 highway:['Lions Bay · Highway 99','Drive north','Howe Sound'],
 whistler:['Mountain Square · Village Run','Gondola','Whistler'],
 downtown:['Granville Street · Theatre Row','City guide','Vancouver'],
 golden:['North Beach · Alouette Lake','Lakeside camp','Maple Ridge'],
 steveston:['Village & fish market','Harbour view','Richmond'],
 wreck:['Cheakamus forest boxcars','Explore the boxcars','Whistler']
};
const englishName=d=>d.id==='stanley'?'Lions Gate Bridge':d.en;
function placeLabel(d){return tr(d.zh,englishName(d))}
function placeArea(d){return tr(d.id==='stanley'?'斯坦利公园':d.area,englishPlaces[d.id][2])}
function placeAction(d){return tr(d.action,englishPlaces[d.id][1])}
function placePart(d){
 const local={cove:'采石岩观景台',cypress:'巴雷特观景台',light:'阿特金森岬',lake:'战舰群岛西岸'};
 return tr(local[d.id]||d.part,englishPlaces[d.id][0])
}
function placeResolution(d){return tr(d.res,d.coarse?'≈30 m':'1 m')}
let namesWeather,namesSeason;
function applyLanguage(){
 const en=language==='en';
 namesWeather=tr(['晴','雾','雨','雪'],['Clear','Fog','Rain','Snow']);
 namesSeason=tr(['春','夏','秋','冬'],['Spring','Summer','Fall','Winter']);
 document.documentElement.lang=tr('zh-CN','en');
 document.title=tr('温哥华徒步漫游','Vancouver Trails');
 $('.brand div').innerHTML=tr('温哥华<span>徒步漫游</span>','Vancouver<span>TRAILS</span>');
 $('#dialogLabel').textContent=tr(document.title,document.title.toUpperCase());
 $('#loading strong').textContent='Vancouver Trails';
 $('#loading span').textContent='Loading terrain…';
 $('#running span').textContent=tr('正在测试','Testing');
 $('#cancel').textContent=tr('取消','Cancel');
 $('#language').textContent=tr('EN','中文');
 const title=(sel,zh,eng,key='')=>{
   const el=$(sel),label=tr(zh,eng);el.title=label+key;el.setAttribute('aria-label',label)
 };
 title('#language','切换到英文','Switch to Chinese');soundLabel();
 title('#travel','切换地点','Choose a place',' · M');
 title('#tips','操作与场景说明','Controls and scene notes');
 title('#full','切换全屏','Toggle fullscreen');
 title('#sun','时间、天气与季节','Time, weather and season');
 title('#reset','回到起点','Return to start',' · R');
 title('#shot','拍照并保存','Save photo',' · P');
 title('#speed','行走速度','Walking speed');
 title('#close','关闭','Close');
 title('#path','移动至路线位置','Position on trail');
 $('.modes').setAttribute('aria-label',tr('场景与地形','Places and views'));
 $('#travel span').textContent=tr('地点','Places');
 for(const [mode,zh,eng,key] of [['b','漫步','Walk',2],['map','地形','Terrain',4]]){
  const button=$('[data-mode="'+mode+'"]');button.lastChild.textContent=tr(zh,eng);button.title=tr(zh,eng)+' · '+key
 }
 const hotkeys=tr(['切换地点','自由走','前进 / 后退','拖动环视','滚轮变焦','自动行走'],['Places','Free walk','Move','Drag to look','Scroll to zoom','Auto walk']);
 all('.hints span').forEach((s,i)=>s.lastChild.textContent=' '+hotkeys[i]);
 $('.hints span:last-child kbd').textContent=tr('空格','Space');
 $('.touchHints').textContent=tr('拖动环视　·　双指缩放　·　轻触播放自动行走','Drag to look · Pinch to zoom · Tap play to walk');
 all('[data-dir]').forEach((b,i)=>b.setAttribute('aria-label',tr(['向前','向左','向后','向右'],['Forward','Left','Back','Right'])[i]));
 toast.hidden=true;
 refreshPlayLabel();
 if(started)updateMapUI()
}
$('#language').onclick=()=>{
 if(loading||testing)return;
 language=tr('en','zh');
 applyLanguage()
};
function clockLabel(){
 const n=Math.floor(st.hr*60+1e-7)%1440;
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}
function timeStep(dt){
 if(st.clockSpeed)st.hr=(st.hr+dt*st.clockSpeed/3600)%24;
 const a=Math.abs(st.hr-12),smooth=(k,x)=>{const w=clamp(x);return w*w*(3-2*w)};
 st.night=smooth(0,(a-6.7)/1.53);st.sun=smooth(0,(a-3.32)/2.56)*(1-st.night);
 const value=namesWeather[st.weather]+' '+clockLabel();
 if($('#sun').title!==namesSeason[st.season]+tr('季 · ',' · ')+value)$('#sun').title=namesSeason[st.season]+tr('季 · ',' · ')+value;if($('#sun span').textContent!==value){$('#sun span').textContent=value;$('#sun i').innerHTML=icon(st.night>.2||st.sun>.55?'sunset':'sun')}
}
function weather(){
 if(ppt.width!==innerWidth||ppt.height!==innerHeight){ppt.width=innerWidth;ppt.height=innerHeight}
 if(st.weather<2||st.mode==='map'||villageUI.indoor()||st.ride?.lounge){
   if(ppt.style.display!=='none'){ctx.clearRect(0,0,ppt.width,ppt.height);ppt.style.display='none'}return
 }
 ppt.style.display='block';const w=ppt.width,h=ppt.height;ctx.clearRect(0,0,w,h);
 const snow=st.weather===3,t=st.t;ctx.fillStyle='rgba(255,255,255,.78)';ctx.strokeStyle='rgba(215,234,246,.4)';
 ctx.beginPath();
 for(let j=1;j<=Math.min(680,w*.49);j++){
  const r=.42+.72*((j*39.617)%1),x=((j*48.204+Math.sin(t*.82+j)*r*22+t*(snow?8:131))%(w+60))-30,y=(j*61.73+t*(snow?48:763)*r)%(h+30)-21;
  if(snow){ctx.moveTo(x+r*1.9,y);ctx.arc(x,y,r*1.9,0,Math.PI*2)}
  else{ctx.moveTo(x,y);ctx.lineTo(x+2*r,y+11*r)}
 }
 if(snow)ctx.fill();else ctx.stroke()
}
function campNext(){
 const id=here().id;if(!st.special||!['porteau','wedge','golden'].includes(id))return '';
 const c=viewer.area?.camp?.();if(!c||!c.max)return '';
 const n=c.stage()+1;if(n>c.max)return '';
 if(id==='golden')return [null,tr('搭帐篷','Pitch tent'),tr('点亮营灯','Light lantern'),tr('收好食物','Secure food'),tr('去湖边看日出','Dawn at the lake')][n]||'';
 if(id==='wedge')return [null,tr('搭高山帐篷','Pitch alpine tent'),tr('点高山炉','Light camp stove'),tr('存食物进木屋','Store food cache'),tr('睡到日照金山','Sleep till alpenglow')][n]||'';
 return [null,tr('搭帐篷','Pitch tent'),tr('生营火','Light campfire'),tr('挂熊袋','Hang food bag'),tr('睡到日出','Sleep till sunrise')][n]||''
}
function campStep(){
 const c=viewer.area?.camp?.();if(!c)return;
 const n=c.stage()+1;if(n>c.max)return;
 const wedge=here().id==='wedge';
 const m=here().id==='golden'?[null,
  [18.74,'帐篷搭好了，林间天色渐暗','Tent pitched under the firs'],
  [19.62,'营灯亮了，桌上还有一杯热茶','The lantern is lit. Tea is ready'],
  [20.62,'食物和有气味的物品已收好','Food and scented items secured'],
  [5.81,'天亮了，沿着小径来到阿卢埃特湖','First light on Alouette Lake']][n]:wedge
  ?[null,[19.7,'高山帐篷已扎稳，冰川风渐起','Alpine tent pitched against glacier wind'],[21.1,'高山炉点燃热茶；高山禁明火','Stove lit for tea—no open alpine fires'],[22.0,'食物已锁进木屋，防鼠防熊','Food cached safely inside the hut'],[5.65,'日照金山，楔山峰亮起来了','Alpenglow lights up Wedge Mountain']][n]
  :[null,[19.6,'帐篷搭好了，今晚有个温暖的小窝','Tent pitched. A cozy home tonight!'],[21.3,'营火点起来了，记得遵守 BC 省禁火令','Campfire lit. Always check BC fire bans'],[22.2,'食物挂高了，远离黑熊','Food hung high, away from bears'],[5.5,'一夜好眠，豪湾的日出来了','Good morning. Sunrise over Howe Sound']][n];
 if(here().id==='golden'&&n===4)st.s=length;
 st.hr=m[0];st.clockSpeed=n===4?300:0;c.set(n,st.t);tell(tr(m[1],m[2]))
}
// A second activity at Golden Ears. Keep the original campsite state and
// its pre-camp snapshot intact when launching from the sunrise view.
const launchBtn=$('#canoe'),helm=$('#helm'),autoBtn=$('#pilot'),holds=new Map();
const paddles=all('[data-stroke]');
const strokes={KeyW:[1,0],KeyS:[-1,0],KeyA:[0,-1],KeyD:[0,1]};
const paddleCode=code=>({ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'})[code]||code;
const nav=()=>viewer.area.camp().canoe;
let boarding=null;
function releaseControls(){
 keys.clear();holds.clear();
 for(const b of paddles)b.classList.remove('down')
}
function land(){
 releaseControls();st.canoe=null;
 if(boarding)Object.assign(st,boarding);
 boarding=null;
 if(!loading&&here().id==='golden')sharePlace('golden')
}
function board(){
 if(loading||testing||!started||launchBtn.hidden)return;
 if(st.canoe){
   const meters=Math.round(st.canoe.distance);
   land();updateMapUI();progress();
   tell(tr('已回到北滩 · 划行 '+meters+' 米','Back at North Beach · '+meters+' m paddled'));
   return
 }
 launchCanoe()
}
// An address can open after the terrain is ready, before animation starts.
function launchCanoe(){
 if(here().id!=='golden'||loading||testing)return;
 setWalking(false);rateList(false);releaseControls();
 boarding=st.special?{yaw:st.yaw,pitch:st.pitch,zoom:st.zoom,clockSpeed:st.clockSpeed}:null;
 Object.assign(st,pose(),{s:length,free:null,canoe:nav().launch(st.t)});
 if(st.special)st.clockSpeed=1;
 sharePlace('golden-canoe');updateMapUI();progress();
 tell(matchMedia('(pointer:coarse),(max-width:740px)').matches?
   tr('按住划桨前进 · 拖动环视','Hold Paddle to move · Drag to look'):
   tr('W 划桨 · A D 转向 · S 倒划 · 空格自动划','W paddle · A D steer · S reverse · Space for auto'))
}
launchBtn.onclick=board;
function syncPilot(){
 const on=!!st.canoe.auto;
 const label=on?tr('手动','Manual'):tr('自动划','Auto paddle');
 autoBtn.setAttribute('aria-pressed',String(on));
 autoBtn.title=(on?tr('切换手动划桨','Take control'):tr('自动环湖划行','Auto paddle'))+tr(' · 空格',' · Space');
 autoBtn.querySelector('span').textContent=label;
 autoBtn.querySelector('i').innerHTML=icon(on?'paddle':'play')
}
autoBtn.onclick=()=>{
 if(!st.canoe)return;
 releaseControls();nav().pilot(st.canoe,!st.canoe.auto);syncPilot();
 tell(st.canoe.auto?tr('自动划行 · 随时转向接管','Auto paddle · Steer to take over'):tr('已切换手动划桨','Manual paddling'))
};
function pressStroke(code){
 if(!st.canoe||panel.open||loading)return;
 const b=st.canoe,on=b.auto;
 nav().push(b,...strokes[code]);
 if(on)syncPilot()
}
for(const btn of paddles){
 const key=btn.dataset.stroke;
 btn.onpointerdown=e=>{
   if(!st.canoe||e.button!==0)return;
   e.preventDefault();btn.setPointerCapture(e.pointerId);
   holds.set(e.pointerId,key);btn.classList.add('down');pressStroke(key)
 };
 btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>{
   holds.delete(e.pointerId);
   if(![...holds.values()].includes(key))btn.classList.remove('down')
 };
 btn.onclick=e=>{if(!e.detail)pressStroke(key)};
 btn.oncontextmenu=e=>e.preventDefault()
}
const boatView=$('#boatView');
function viewLabel(){
 const label=st.canoe.chase?tr('船内视角','First person'):tr('跟随视角','Chase view');
 boatView.title=label+' · Q';
 boatView.setAttribute('aria-label',label);
 boatView.querySelector('span').textContent=label
}
boatView.onclick=()=>{
 if(!st.canoe)return;
 st.canoe.chase=!st.canoe.chase;
 Object.assign(st,{yaw:0,pitch:.041,zoom:1});viewLabel()
};
function canoeUI(){
 const sailing=!!st.canoe;
 $('#app').classList.toggle('afloat',sailing);
 $('#app').classList.toggle('northBeach',here().id==='golden');
 launchBtn.hidden=st.mode==='map'||here().id!=='golden'||!!(st.special&&campNext());
 const label=sailing?tr('返回岸边','Back to shore'):tr('独木舟','Canoe');
 launchBtn.title=label+' · C';launchBtn.querySelector('span').textContent=label;
 launchBtn.querySelector('i').innerHTML=icon(sailing?'land':'canoe');
 canvas.classList.remove('boardable');
 helm.hidden=boatView.hidden=!sailing;
 $('#transport').hidden=sailing;
 if(!sailing)return;
 $('#part').textContent=tr('阿卢埃特湖','Alouette Lake');
 $('#method').textContent=tr('独木舟','Canoe');
 canvas.setAttribute('aria-label',tr('划独木舟。W 前进，S 倒划，A D 转向，空格自动划，C 返回岸边','Canoe. W to paddle, S to reverse, A and D to steer, Space for auto, C to return to shore'));
 helm.setAttribute('aria-label',tr('独木舟操控','Canoe controls'));
 const names={KeyW:tr('划桨','Paddle'),KeyS:tr('倒划','Reverse'),KeyA:tr('左转','Left'),KeyD:tr('右转','Right')};
 for(const btn of paddles){
   const k=btn.dataset.stroke;
   btn.title=names[k]+' · '+k.slice(-1);
   btn.querySelector('span').textContent=names[k];
   btn.setAttribute('aria-label',names[k])
 }
 syncPilot();viewLabel()
}
function canoeInstruments(){
 const b=st.canoe,kmh=(Math.abs(b.speed)*3.6).toFixed(1);
 const deg=(b.a*180/Math.PI+360)%360;
 const compass=tr(['北','东北','东','东南','南','西南','西','西北'],['N','NE','E','SE','S','SW','W','NW'])[Math.round(deg/45)%8];
 const read=(el,s)=>{if(el.textContent!==s)el.textContent=s};
 read($('#high'),kmh+' km/h');
 read($('#inland'),tr('离起点 '+Math.round(b.range)+' m',Math.round(b.range)+' m from launch'));
 read($('#logbook b'),compass);
 read($('#logbook span'),Math.round(b.distance)+' m');
 $('#logbook i').style.transform='rotate('+deg.toFixed(1)+'deg)'
}
function steerCanoe(dt){
 const b=st.canoe,wasAuto=b.auto,notice=b.notice;
 const pressed=code=>keys.has(code)||[...holds.values()].includes(code);
 const f=Number(pressed('KeyW')||keys.has('ArrowUp'))-Number(pressed('KeyS')||keys.has('ArrowDown'));
 const r=Number(pressed('KeyD')||keys.has('ArrowRight'))-Number(pressed('KeyA')||keys.has('ArrowLeft'));
 nav().advance(b,dt,f,r);
 if(wasAuto!==b.auto)syncPilot();
 for(const btn of paddles){
   const [v,w]=strokes[btn.dataset.stroke];
   btn.classList.toggle('down',!!(v&&f===v||w&&r===w))
 }
 if(b.notice>notice)tell({
   shore:tr('前方浅滩 · 请转向或倒划','Shallows · Turn or reverse'),
   limit:tr('已到划行边界 · 请转向','Edge of paddling area · Turn back'),
   traffic:tr('请给另一艘船让行','Give the other canoe room')
 }[b.obstacle]);
 canoeInstruments()
}
const observer=wildlifeGuide({$,tr,st,keys,canvas,panel,icon,show,tell,clamp,
  view:()=>viewer,place:()=>({id:here().id,name:placeLabel(here())}),readTime:clockLabel,
  ready:()=>started&&!loading&&!testing&&!panel.open,stop:()=>setWalking(false),
  refresh(){updateMapUI();weather()},release:releaseControls,share:sharePlace,
  travel:id=>travel(places.findIndex(p=>p.id===id)),photo:photograph,
  sound:()=>soundOn&&audioCtx?.state==='running'?[audioCtx,volume]:null,
  hiker:()=>thirdView.click()
});
const trips=tripDesk();
function leaveExtra(){
 if(st.trailStop){
   st.trailStop=null;
   if(!loading)sharePlace(here().id)
 }
 if(st.ride)trips.stop();
 observer.close(true);
 if(st.cityStop){
   st.cityStop=null;
   if(here().id==='downtown'&&!loading)sharePlace('downtown')
 }
 villageUI.closeTour();
 if(st.canoe)land();
 if(st.special){
  if(st.prior){Object.assign(st,st.prior);st.prior=null}
  st.special=false;st.eventTime=0
 }
 if(st.free&&here().id==='downtown'){
   st.yaw=0;st.pitch=.041;st.zoom=1
 }
 st.free=null;
}
const thirdView=$('#thirdView');
function fieldTools(){
 observer.sync();
 const third=!!st.third;
 thirdView.hidden=!!(st.special||st.bike);
 $('#fieldTools').hidden=st.mode!=='b'||!!(st.canoe||st.watch)||thirdView.hidden&&$('#wildlife').hidden;
 thirdView.setAttribute('aria-pressed',String(third));
 thirdView.querySelector('span').textContent=third?tr('第一人称','First person'):tr('第三人称','Third person');
 thirdView.title=thirdView.querySelector('span').textContent+' · X';
 thirdView.setAttribute('aria-label',thirdView.title);
 trips.sync()
}
thirdView.onclick=async()=>{
 if(loading||testing||!started||thirdView.disabled)return;
 thirdView.disabled=true;
 try{
   if(!st.third)await viewer.prepareHiker();
   st.third=!st.third;
   fieldTools();
   tell(st.third?tr('第三人称 · 拖动环视，X 切换','Third person · Drag to orbit · X to switch'):tr('第一人称','First person'))
 }catch(error){console.error(error);tell(tr('人物加载失败，请重试','Could not load hiker. Try again.'))}
 finally{thirdView.disabled=false}
};
function syncActions(){
 const m=st.mode==='map',d=here(),back=tr('返回步道','Back to trail');
 canvas.setAttribute('aria-label',placeLabel(d)+tr('，拖动环视，W 和 S 移动，空格自动行走',', drag to look around, W and S to move, Space for auto walk'));
 $('#idx').textContent=String(site+1).padStart(2,'0')+' / '+places.length;
 experience.hidden=roam.hidden=m||!!st.canoe;
 bikeBtn.hidden=m||!isBikeSite();
 bikeBtn.setAttribute('aria-pressed',String(!!st.bike));
 bikeBtn.querySelector('span').textContent=st.bike?tr('下车步行','Walk'):tr('骑 Mobi','Ride Mobi');
 bikeBtn.title=bikeBtn.querySelector('span').textContent+' · B';
 bikeBtn.setAttribute('aria-label',bikeBtn.title);
 delete experience.dataset.trip;
 experience.removeAttribute('title');
 experience.querySelector('i').innerHTML=icon(d.id==='downtown'?(st.special?'turn':'compass'):'peak');
 experience.querySelector('span').textContent=st.special?(campNext()||back):placeAction(d);
 experience.setAttribute('aria-label',experience.querySelector('span').textContent);
 if(d.id!=='steveston')experience.title=experience.querySelector('span').textContent+' · E';
 roam.setAttribute('aria-pressed',String(!!st.free));
 roam.title=(st.free?back:tr('自由移动','Free walk'))+' · F';
 roam.setAttribute('aria-label',roam.title);
 roam.querySelector('span').textContent=st.free?back:tr('自由走','Free walk');
 $('#steer').hidden=!st.free||m;
 $('#part').textContent=placePart(d);$('#area').textContent=placeArea(d);
 $('#perf').title=tr('画质与性能','Graphics & performance');
 $('#perf').setAttribute('aria-label',$('#perf').title);
 $('#tops').hidden=!(m&&(!site||d.top));
 $('#sceneTitle').textContent=placeLabel(d);
 $('#method').textContent=d.src;
 canoeUI();villageUI.sync(true);fieldTools();
 const route=site?tr('示意路线','Trail'):tr('海堤路线','Seawall');
 const ticks=site?[tr('低处','Low'),tr('高处','High')]:['0 m','20','40','60+'];
 $('#legend').innerHTML='<div class="legendKey"><b></b>'+route+'　'+Math.round(length)+' m</div><div class="mapRamp"></div><div class="levels">'+ticks.map(t=>'<span>'+t+'</span>').join('')+'</div><div>'+tr('源网格 '+d.res+'　·　等高距 5 m',placeResolution(d)+' grid · 5 m contours')+'</div>';
 timeStep(0)
}
// Overview is a separate travel selector. Terrain mode stays local to one route.
const atlasSources = [
 {img:new Image(),url:localAssets.coast,west:-125,east:-121,south:48.24,north:51},
 {img:new Image(),url:localAssets.island,west:-124,east:-122,south:48.24,north:49.16},
 {img:new Image(),url:localAssets.region,west:-124,east:-122,south:49,north:51},
 {img:new Image(),url:localAssets.metro,west:-123.52,east:-122.68,south:49.135,north:49.55}
];
function kmApart(a,b){
 const r=Math.PI/180, y=Math.sin((b.lat-a.lat)*r/2),x=Math.sin((b.lon-a.lon)*r/2);
 return 12742*Math.asin(Math.min(1,Math.sqrt(y*y+Math.cos(a.lat*r)*Math.cos(b.lat*r)*x*x)))
}
let dismissAtlas=null;
function picker(saved){
 if(loading||testing)return;
 const oldLabel=$('#dialogLabel').textContent;
 const trace=viewer.area?.journey?.locate(st),position=trace||here();
 const id=i=>String(i+1).padStart(2,'0'),dist=i=>!trace&&i===site?tr('当前位置','You are here'):kmApart(position,places[i]).toFixed(1)+' km';
 const name=i=>placeLabel(places[i]);
 const hints=trace?(trace.length?Math.round(trace.fraction*100)+'% · '+(trace.length*.001).toFixed(1)+' km · ':'')+tr('箭头标出实际位置，◎ 居中','Arrow marks your position · ◎ to centre'):tr('点击标记前往 · 距离为直线距离','Choose a pin to travel · Straight-line distances');
 const btn=(key,label,title)=>'<button type="button" class="atlasKey" id="'+key+'" title="'+title+'" aria-label="'+title+'">'+label+'</button>';
 $('#dialogLabel').textContent=tr('探索地图','Explore the map');
 panel.classList.add('dest');
 const langBtn=document.createElement('button');langBtn.id='atlasLanguage';langBtn.textContent=tr('EN','中文');
 langBtn.setAttribute('aria-label',tr('切换到英文','Switch to Chinese'));
 $('#close').before(langBtn);
 const pinName=i=>({coal:tr('煤港','Coal Harbour'),queen:tr('女王公园','QE Park'),whistler:tr('惠斯勒','Whistler'),kits:tr('基斯兰奴','Kits'),victoria:tr('维多利亚','Victoria'),highway:tr('海天公路','Hwy 99')})[places[i].id]||(places[i].id==='downtown'?tr('市中心','Downtown'):places[i].id==='steveston'?tr('渔人码头','Steveston'):name(i));
 const pin=i=>'<button type="button" data-pin="'+i+'" aria-label="'+tr('前往','Travel to ')+name(i)+'" aria-current="'+(i===site&&!trace?'location':'false')+'"><b>'+id(i)+'</b><span>'+pinName(i)+'</span></button>';
 const row=(d,i)=>'<button type="button" class="choice" data-go="'+i+'" aria-current="'+(i===site&&!trace?'location':'false')+'"><span class="spot"><img src="'+thumbs[i]+'" alt=""><b>'+id(i)+'</b></span><span class="desc"><strong>'+name(i)+'</strong><em>'+Math.round(d.len)+' m · '+placeAction(d)+'</em></span><span class="apart">'+dist(i)+'</span></button>';
 show('<div class="atlasShell"><div id="mapCard" aria-label="'+tr('区域地形与地点','Regional relief and locations')+'"><canvas id="travelMap"></canvas><div id="pins">'+places.map((p,i)=>pin(i)).join('')+'</div><nav id="extent">'+[tr('全境','All'),tr('温哥华','Vancouver'),tr('湖区','Lakes')].map((name,i)=>'<button data-extent="'+i+'">'+name+'</button>').join('')+'</nav><div id="mapZoom">'+btn('plus','+',tr('放大','Zoom in'))+btn('minus','−',tr('缩小','Zoom out'))+btn('where','◎',tr('回到当前地点','Center on your location'))+'</div><div id="northRose" aria-hidden="true">N<svg viewBox="0 0 22 24"><path d="M11 0 21 23 11 18 1 23Z" fill="#153e3a"/><path d="M11 0V18L1 23Z" fill="#f1a754"/></svg></div><div id="mapFoot"><span id="mapScale"></span><span>Copernicus DEM · GLO-30</span></div></div><article id="directory"><div class="mapHeading"><b>'+tr('温哥华与周边','Vancouver & beyond')+'</b><small>'+hints+'</small></div><div class="choices">'+places.map(row).join('')+'</div></article></div>');
 const node=$('#mapCard'),cv=$('#travelMap'),g=cv.getContext('2d'),pins=all('[data-pin]'),rows=all('[data-go]'),controls=all('[data-extent]');
 const cosLat=Math.cos(49.78*Math.PI/180),C=111.2, kmLon=C*cosLat;
 const toX=lon=>(lon+125)*kmLon,toY=lat=>(51-lat)*C;
 const sizeX=kmLon*4,sizeY=C*2.76;
 let w=0,h=0,k=1,cx=0,cy=0,hi=-1,preset=trace?(trace.length<8000?3:4):0,fit=1,queued=0,disposed=false;
 const proj=(lon,lat)=>[(toX(lon)-cx)*k+w/2,(toY(lat)-cy)*k+h/2];
 const clampCenter=()=>{
  k=clamp(k,fit,Math.max(fit*14,Math.max(w,h)/6));
  cx=clamp(cx,w/(2*k),sizeX-w/(2*k));cy=clamp(cy,h/(2*k),sizeY-h/(2*k));
 };
 function goPreset(n){
   preset=n;
   const set=(lon,lat,zoom)=>{cx=toX(lon);cy=toY(lat);k=zoom};
   if(n===0)set(-123.104,49.401,Math.max(fit,Math.min(h/263,w/99)));
   if(n===1)set(-123.04,49.221,Math.min(w/48,h/52));
   if(n===2)set(-122.78,50.154,Math.min(w/68,h/78));
   if(n===3)set(position.lon,position.lat,Math.max(k,Math.min(w,h)/(trace&&trace.length<8000?6:13)));
   if(n===4&&trace?.line.length){
     const xs=trace.line.map(q=>toX(q.lon)),ys=trace.line.map(q=>toY(q.lat));
     xs.push(toX(position.lon));ys.push(toY(position.lat));
     const x=Math.min(...xs),y=Math.min(...ys),X=Math.max(...xs),Y=Math.max(...ys);
     k=Math.min((w-96)/Math.max(6,X-x),(h-125)/Math.max(6,Y-y));
     cx=(x+X)/2;cy=(y+Y)/2
   }
   clampCenter();draw()
 }
 function redraw(){if(!queued&&!disposed)queued=requestAnimationFrame(()=>{queued=0;draw()})}
 function resize(){
   if(disposed)return;
   const a=node.clientWidth,b=node.clientHeight;if(!a||!b||a===w&&b===h)return;
   w=a;h=b;const dpr=Math.min(2,devicePixelRatio||1);
   cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0);
   fit=Math.max(w/sizeX,h/sizeY)*1.00001;
   if(preset<0){clampCenter();draw()}else goPreset(preset)
 }
 const label=(lon,lat,txt,color='#27493e',sz=13)=>{
   const [x,y]=proj(lon,lat);if(y<32||y>h-28||x<22||x>w-22)return;
   g.save();g.font='bold '+sz+'px "Segoe UI","Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';
   if(x-g.measureText(txt).width/2<4||x+g.measureText(txt).width/2>w-4){g.restore();return}
   g.strokeStyle='rgba(255,255,245,.78)';g.lineWidth=3.2;g.lineJoin='round';g.strokeText(txt,x,y);g.fillStyle=color;g.fillText(txt,x,y);g.restore()
 };
 function line(x,y,X,Y,shade,width,halo=false){
   g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);
   if(halo){g.strokeStyle='rgba(251,254,245,.83)';g.lineWidth=width+2.0;g.stroke()}
   g.strokeStyle=shade;g.lineWidth=width;g.stroke()
 }
 function dot(x,y,r,ink){
   g.fillStyle=ink;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.lineWidth=1.6;g.strokeStyle='#fffdf5';g.stroke()
 }
 function draw(){
  if(disposed||!w)return;
  g.fillStyle='#b8d2c1';g.fillRect(0,0,w,h);
  for(const s of atlasSources){
    if(!s.img.naturalWidth||s===atlasSources[3]&&k<10)continue;
    const [x,y]=proj(s.west,s.north),[X,Y]=proj(s.east,s.south);
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(s.img,x,y,X-x,Y-y)
  }
  const points=places.map(d=>proj(d.lon,d.lat)),compact=w<438||h<423;
  const mark=hi<0&&!trace?site:hi;
  const labels=[[-123.122,49.7,'斯阔米什','Squamish'],[-122.96,50.116,'惠斯勒','Whistler'],[-122.807,50.319,'彭伯顿','Pemberton'],[-123.115,49.245,'温哥华','Vancouver'],[-123.315,49.384,'豪湾','Howe Sound'],[-123.023,49.454,'北岸山脉','North Shore Mountains'],[-123.256,49.281,'英吉利湾','English Bay'],[-122.966,49.235,'本拿比','Burnaby'],[-123.45,49.43,'鲍恩岛','Bowen Island']];
  for(let j=0;j<labels.length;j++){
   if(k<11&&j>=3||k>=11&&j===6)continue;
   const [lon,lat,zh,en]=labels[j];label(lon,lat,tr(zh,en),'#2e554a',compact?11:13)
  }
  if(k<8&&!compact)label(-123.536,49.91,tr('海岸山脉','Coast Mountains'),'#4d6860',13);
  const vehicle=trace?proj(trace.lon,trace.lat):points[site];
  if(trace?.line.length){
    const path=trace.line.map(({lon,lat})=>proj(lon,lat));
    const split=trace.segment??Math.ceil((path.length-1)*trace.fraction);
    const stroke=(list,ink,v)=>{
      if(!list.length)return;
      g.beginPath();g.moveTo(...list[0]);for(let j=1;j<list.length;j++)g.lineTo(...list[j]);
      g.strokeStyle=ink;g.lineWidth=v;g.stroke()
    };
    g.save();g.lineJoin='round';g.lineCap='round';
    const done=path.slice(0,split).concat([vehicle]),ahead=[vehicle,...path.slice(split)];
    for(const list of [done,ahead])stroke(list,'#f8f8eb',6.1);
    stroke(done,'#146457',3.7);stroke(ahead,'#bf5a26',3.4);g.restore();
  }
  if(hi>=0&&(trace||hi!==site)){
   g.save();g.setLineDash([5,6]);line(...vehicle,...points[hi],'#9a421a',2,true);g.restore()
  }
  // Keep the dense Vancouver cluster in fixed rows. Reserve its labels
  // and the actual toolbar bounds before placing the outlying destinations.
  // Hovering should highlight a pin without moving a target under the pointer.
  const left=[4,5,0,20,6,23,7,16],right=[3,1,2,21,19,22,24,17];
  const stack=k<Math.max(w/32,12),center=proj(-123.105,49.33);
  const numbered=h<445||w<330;
  const gap=numbered?31:compact?32:38;
  const first=clamp(center[1]-gap*3.45,52,Math.max(52,h-gap*8-24));
  const shift=Math.min(w*.29,Math.max(w*.11,10.7*k+6));
  const rect=node.getBoundingClientRect();
  const occupied=['#extent','#northRose','#mapZoom','#mapFoot'].map(selector=>{
   const r=$(selector).getBoundingClientRect();
   const inset=selector==='#mapFoot'?16:0;
   return [r.left-rect.left,r.top-rect.top+inset,r.width,r.height-inset]
  });
  if(trace)occupied.push([vehicle[0]-12,vehicle[1]-12,24,24]);
  const anchors=[];
  const cluster=stack?[...left,...right]:[];
  const order=cluster.concat(places.map((_,i)=>i).filter(i=>!cluster.includes(i))
   .sort((a,b)=>points[b][0]-points[a][0]));
  const intersects=([x,y,u,v],[a,b,c,d])=>x<a+c+4&&x+u+4>a&&y<b+d+4&&y+v+4>b;
  for(const i of order){
   const [x,y]=points[i],el=pins[i],lit=i===mark;
   const off=x< -3||y< -3||x>w+3||y>h+3;
   el.hidden=off;el.classList.toggle('hot',lit);rows[i].classList.toggle('hot',lit);
   if(off)continue;
   const row=cluster.includes(i),west=row?left.includes(i):x<w/2;
   el.classList.toggle('west',west);
   const place=tiny=>{
    el.classList.toggle('tiny',tiny);
    const pw=el.offsetWidth,ph=el.offsetHeight;
    const pos=(a,b)=>[clamp(a,7,w-pw-7),clamp(b,7,h-ph-7),pw,ph];
    let best=null,min=Infinity;
    const choose=(a,b,penalty=0)=>{
     const box=pos(a,b);
     if(occupied.some(r=>intersects(r,box)))return;
     const [u,v]=box;
     let score=penalty+Math.abs(u-a)*.1+Math.abs(v-b)*.1;
     for(const [mx,my] of points)if(mx>=u-3&&mx<=u+pw+3&&my>=v-3&&my<=v+ph+3)score+=60;
     if(score<min){min=score;best=box}
    };
    if(row){
     const a=center[0]+(west?-shift-pw:shift),b=first+(west?left:right).indexOf(i)*gap;
     for(let j=0;j<=76;j+=4)choose(a+(west?j:-j),b,j);
     if(best)return best
    }
    if(stack&&places[i].id==='golden')choose(w-pw-9,first-gap,12);
    if(stack&&places[i].id==='porteau')choose(w*.5-pw*.47,first-gap,12);
    for(const sign of [west?-1:1,west?1:-1]){
     for(let j=0;j<=6;j++){
      const dy=(j%2?1:-1)*Math.ceil(j/2)*(ph+6);
      choose(x+sign*12-(sign<0?pw:0),y-ph/2+dy,Math.abs(dy)+((sign<0)===west?0:9))
     }
    }
    if(!best&&!tiny){
     for(let dy=-3;dy<=3;dy++)for(let dx=-2;dx<=2;dx++){
      choose(x-pw/2+dx*25,y-ph/2+dy*(ph+6),Math.hypot(dx*25,dy*ph))
     }
    }
    if(!best&&tiny){
     for(let b=7;b<h-ph;b+=8)for(let a=7;a<w-pw;a+=8)choose(a,b,Math.hypot(a+pw/2-x,b+ph/2-y))
    }
    return best
   };
   const box=(!numbered&&place(false))||place(true)||[7,7,26,26];
   occupied.push(box);
   const [a,b,pw,ph]=box;
   el.style.left=a+'px';el.style.top=b+'px';el.style.zIndex=lit?3:1;
   line(x,y,clamp(x,a+10,a+pw-10),b+ph*.5,lit?'#9a4a1b':'#194841',lit?2:1.2,true);
   anchors.push([x,y,i])
  }
  for(let [x,y,i] of anchors.reverse()){
   if(i===site&&!trace)dot(x,y,9,'rgba(255,186,47,.45)');
   dot(x,y,i===mark?5:3.6,i===mark||i===site&&!trace?'#e49016':'#124e44')
  }
  if(trace){
    g.save();g.translate(...vehicle);g.rotate(trace.a);
    g.fillStyle='#ffce63';g.lineJoin='round';
    g.beginPath();g.moveTo(0,-13);g.lineTo(8.5,9.5);g.lineTo(0,5.6);g.lineTo(-8.5,9.5);g.closePath();
    g.lineWidth=5;g.strokeStyle='#fffaf1';g.stroke();g.lineWidth=2.4;g.strokeStyle='#123e3a';g.stroke();g.fill();g.restore()
  }
  controls.forEach((el,i)=>el.setAttribute('aria-pressed',String(preset===i)));
  const scale=$('#mapScale'),unit=[.05,.1,.2,.5,1,2,5,10,20,50,100].filter(m=>m*k<Math.min(94,w*.215)).pop()||.05;
  scale.style.width=(unit*k)+'px';scale.textContent=unit>=1?unit+' km':Math.round(unit*1000)+' m';
 }
 function zoom(scale,x=w/2,y=h/2){
   const before=k; k=clamp(k*scale,fit,Math.max(fit*14,Math.max(w,h)/6));
   if(k===before)return;
   cx+=(x-w/2)*(1/before-1/k);cy+=(y-h/2)*(1/before-1/k);preset=-1;
   clampCenter();redraw()
 }
 const hover=i=>{if(hi!==i){hi=i;redraw()}};
 for(const [j,e] of [...pins,...rows].entries()){
  const i=j%places.length;
  e.onclick=()=>{
    const id=places[i].id,r=st.ride;
    if(r?.id==='flight'&&r.air||r?.tour&&r.next===id&&roadStops.some(q=>q[1]===id))return trips.onward(id);
    return travel(i)
  };
  e.onpointerenter=ev=>{if(ev.pointerType!=='touch')hover(i)};e.onpointerleave=()=>hover(-1);
  e.onfocus=()=>hover(i);e.onblur=()=>hover(-1)
 }
 $('#plus').onclick=()=>zoom(1.6);$('#minus').onclick=()=>zoom(.625);$('#where').onclick=()=>goPreset(3);
 controls.forEach((e,i)=>e.onclick=()=>goPreset(i));
 let dragStart,dragged=false;
 const fingers=new Map(),delta=()=>{let [a,b]=[...fingers.values()];return b?Math.hypot(a[0]-b[0],a[1]-b[1]):0};
 cv.onpointerdown=e=>{dragStart=[e.offsetX,e.offsetY];dragged=fingers.size>0;cv.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.offsetX,e.offsetY])};
 cv.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    if(Math.hypot(e.offsetX-dragStart[0],e.offsetY-dragStart[1])>4)dragged=true;
    let d=delta(),[x,y]=fingers.get(e.pointerId);
    fingers.set(e.pointerId,[e.offsetX,e.offsetY]);
    if(d>1){const [a,b]=[...fingers.values()];zoom(delta()/d,(a[0]+b[0])/2,(a[1]+b[1])/2);return}
    cx-=(e.offsetX-x)/k;cy-=(e.offsetY-y)/k;preset=-1;clampCenter();redraw()
 };
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>fingers.delete(e.pointerId);
 cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0017),e.offsetX,e.offsetY)};
 cv.ondblclick=e=>zoom(1.85,e.offsetX,e.offsetY);
 cv.onclick=e=>{if(dragged||e.detail>1)return;let near=places.map((d,i)=>{const [x,y]=proj(d.lon,d.lat);return [Math.hypot(e.offsetX-x,e.offsetY-y),i]}).sort((a,b)=>a[0]-b[0])[0];if(near[0]<8)travel(near[1])};
 langBtn.onclick=()=>{
    const scroll=$('#directory .choices').scrollTop;
    dismissAtlas();$('#language').click();picker({cx,cy,k,preset,scroll});
 };
 const ro=new ResizeObserver(resize);ro.observe(node);
 for(const s of atlasSources){s.img.onload=redraw;if(!s.img.src)s.img.src=s.url}
 resize();
 if(saved&&saved.k){cx=saved.cx;cy=saved.cy;k=saved.k;preset=saved.preset;clampCenter();draw();$('#directory .choices').scrollTop=saved.scroll}
 dismissAtlas=()=>{langBtn.remove();disposed=true;cancelAnimationFrame(queued);ro.disconnect();for(const s of atlasSources)s.img.onload=null;$('#dialogLabel').textContent=oldLabel;panel.classList.remove('dest');dismissAtlas=null}
}
selector.onclick=()=>picker();
panel.addEventListener('close',()=>{if(dismissAtlas)dismissAtlas()});
// Nikaido shares Steveston's terrain. The address records the room, never the
// player's position, photos or writing. Switching doors keeps the same scene.
function sharePlace(id){
 if(!started||!/^https?:$/.test(location.protocol)||location.hash.slice(1)===id)return;
 try{history.replaceState(history.state,'',location.href.split('#')[0]+(id?'#'+id:''))}catch{}
}
// Direct links and the touch menu share the same street-level viewpoints.
// Position is local to the street grid. The distance control stays on Granville.
const cityStops=[
 ['station','Vancouver City Centre','温哥华市中心站','West Georgia St','西乔治亚街',-10.691,-166.37,3.973,.194],
 ['clock','Vancouver Block','温哥华钟楼','Clock tower','钟楼',-7.704,-38.12,.352,.411],
 ['robson','Robson & Granville','罗布森街口','Pacific Centre','太平洋中心',-7.82,-11.352,2.542,.176],
 ['gallery','Vancouver Art Gallery','温哥华美术馆','North plaza','北广场',-152,-157.218,3.136,.226],
 ['theatres','Orpheum & Commodore','奥芬剧院和舞厅','Theatre Row','剧院街',-4.669,158.204,.443,.246],
 ['vogue','Vogue Theatre','Vogue 剧院','South of Smithe','史密斯街以南',-7.848,199.418,2.296,.262]
];
const cityRoute=id=>id==='neon'||id==='ride'||cityStops.some(stop=>stop[0]===id);
function goCity(id){
 if(here().id!=='downtown'||!cityRoute(id))return;
 setWalking(false);releaseControls();panel.close();
 if(st.mode!=='b')setMode('b');
 leaveExtra();
 if(id==='ride'){
   st.prior={s:st.s,t:st.t,side:st.side,yaw:st.yaw,pitch:st.pitch,zoom:st.zoom,hr:st.hr,clockSpeed:st.clockSpeed,weather:st.weather};
   Object.assign(st,pose(),{special:true,t:83,eventTime:0,clockSpeed:0});
   tell(tr('10 路电车 · 拖动环视，点「返回步道」下车','Route 10 · Drag to look around, Back to trail to exit'))
 }else{
   const [,en,cn,,,x,z,face,pitch]=cityStops.find(([key])=>key===(id==='neon'?'theatres':id));
   Object.assign(st,pose(),{s:clamp(z+164,0,length),free:[x,viewer.area.layout.ground(x,z),z],face,pitch:pitch+.001});
   if(id==='neon')Object.assign(st,{hr:21.25,weather:2,clockSpeed:0});
   tell(tr(cn+' · 自由走',en+' · Free walk'))
 }
 st.cityStop=id;timeStep(0);updateMapUI();progress();weather();
 sharePlace('downtown-'+id)
}
function cityGuide(){
 const go=(id,img,heading,sub)=>`<button data-city="${id}" type="button"><i>${icon(img)}</i><span>${heading}<small>${sub}</small></span></button>`;
 const showDaylight=st.night>.65&&st.weather===2;
 const nightTrip=showDaylight?
   go('day','sun',tr('切回白天','Back to daylight'),tr('晴天的剧院街','Theatre Row in sun')):
   go('neon','moon',tr('霓虹雨夜','Neon at night'),tr('雨中的剧院街','Theatre Row in rain'));
 const row=([id,en,cn,detail,subtitle],i)=>`<button data-city="${id}" type="button"><i>${i+1}</i><span>${tr(cn,en)}</span><small>${tr(subtitle,detail)}</small></button>`;
 show(`<div class="cityGuide"><h2>${tr('市中心导览','Downtown guide')}</h2>
   <div class="cityTrips">${go('ride','trolley',tr('乘坐 10 路电车','Ride the trolley'),tr('前排视角 · 约一分钟','Front seat · 1 min'))}
   ${nightTrip}</div>
   <div class="cityWalks">${cityStops.map(row).join('')}</div>
   <small>${tr('选一处地标就能自由走动。用太阳按钮调回白天，拖动里程条返回主路线。','Choose a stop to explore on foot. Use the sun button for daylight or the distance slider to rejoin the walk.')}</small>
   <small class="cityCredit">© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · LidarBC 2025</small>
 </div>`);
 for(const b of all('[data-city]'))b.onclick=()=>{
   if(b.dataset.city==='day'){
     goCity('theatres');
     Object.assign(st,{hr:14,weather:0,clockSpeed:0});
     timeStep(0);weather()
   }else goCity(b.dataset.city)
 }
}


async function followAddress(){
 const name=location.hash.slice(1),shop=name==='nikaido';
 const link=tripAddress(name);
 if(link){
   if(loading||testing)return;
   if(here().id!==link.key)await travel(places.findIndex(p=>p.id===link.key),false,{deferView:true});
   if(here().id===link.key){
     if(link.ride)trips.start(link.ride,link.action);
     else trips.walkTo(link);
     viewer.render(st)
   }
   return
 }
 if((st.ride||st.canoe||st.trailStop)&&here().id===name){
   leaveExtra();updateMapUI();progress();return
 }
 const wild=/^(golden|porteau|wedge)-wildlife$/.exec(name);
 if(wild){
   if(loading||testing)return;
   if(here().id!==wild[1])await travel(places.findIndex(p=>p.id===wild[1]),false,{deferView:true});
   if(here().id!==wild[1])return;
   if(st.mode!=='b')setMode('b');
   if(st.canoe)land();
   observer.start();viewer.render(st);observer.tick();return
 }
 if(st.watch)observer.close();
 const stop=name.startsWith('downtown-')?name.slice(9):'';
 if(cityRoute(stop)){
   if(loading||testing)return;
   if(here().id!=='downtown')await travel(places.findIndex(p=>p.id==='downtown'),false,{deferView:true});
   goCity(stop);viewer.render(st);return
 }
 if(here().id==='downtown'&&name==='downtown'&&st.cityStop){$('#reset').click();return}
 const next=name?places.findIndex(p=>p.id===(shop?'steveston':name)):0;
 if(next<0||loading||testing)return;
 if(next!==site)return travel(next,shop);
 if(here().id==='steveston'&&shop!==villageUI.indoor()){
   if(st.mode!=='b')setMode('b');
   villageUI.toggle()
 }
}
window.addEventListener('hashchange',()=>{if(started)followAddress()});
let tripClimate;
// A direct activity sets up its own camera immediately after travel. Don't
// draw a full walking frame (including its reflections) underneath it.
async function travel(i,shop=false,{deferView=false}={}){
 if(loading||testing)return;
 loading=true;setWalking(false);keys.clear();panel.close();rateList(false);
 const p=places[i];$('#loading span').textContent='Traveling to '+englishName(p)+'…';$('#loading').hidden=false;
 try{
  await raf();await raf();if(st.ride)leaveExtra();
  await viewer.switchTo(i);
  leaveExtra();
  if(tripPlans[p.id]?.rides){
    tripClimate??={hr:st.hr,season:st.season,weather:st.weather,clockSpeed:st.clockSpeed};
    Object.assign(st,{hr:({science:19.57,kits:17.6,queen:15.1,whistler:15.1})[p.id]||14,season:p.season,weather:0,clockSpeed:0})
  }else if(tripClimate){Object.assign(st,tripClimate);tripClimate=null}
  site=i;length=p.len;st.bike=false;report=null;
  Object.assign(st,pose(),terrainPose(),{t:0,eventTime:0,mode:'b'});
  path.step='any';path.max=String(length);$('.readout small').textContent=' / '+Math.round(length)+' m';
  setMode('b');
  if(shop)villageUI.toggle();
  progress();weather();if(!deferView)viewer.render(st);
  sharePlace(shop?'nikaido':i?p.id:'')
  last=moment=performance.now();frames=0;
 }catch(e){console.error(e);tell(tr('地点加载失败，请检查浏览器是否支持 WebGL 2 和流式解压','Loading failed. Check WebGL 2 and decompression support.'))}
 finally{loading=false;$('#loading').hidden=true}
}
function environment(){
 const group=(key,a)=>'<div class="control">'+a.map(([num,label])=>'<button data-name="'+key+'" data-set="'+num+'" aria-pressed="'+(num===st[key])+'">'+label+'</button>').join('')+'</div>';
 const clockTitle=tr('模拟时刻','Local time');
 const label=s=>'<div class="clabel">'+s+'</div>';
 show('<h2>'+tr('时间和天气','Time and weather')+'</h2>'+label(clockTitle+' <span id="stamp">'+clockLabel()+'</span>')+
 '<input id="clock" aria-label="'+clockTitle+'" type="range" min="0" max="23.983" step="0.016667" value="'+st.hr+'">'+
 group('hr',[[6,tr('清晨','Dawn')],[12,tr('正午','Noon')],[18.4,tr('日落','Sunset')],[23,tr('星夜','Night')]])+
 label(tr('时间流速','Clock speed'))+group('clockSpeed',[[0,tr('固定','Fixed')],[1,'1×'],[60,'60×'],[600,'600×'],[3600,'3600×']])+
 label(tr('季节','Season'))+group('season',namesSeason.map((v,i)=>[i,v]))+
 label(tr('天气','Weather'))+group('weather',namesWeather.map((v,i)=>[i,v]))+
 '<small>'+tr('日照、植被颜色、雾和降水为视觉模拟。时间流速与行走倍速分别设置。','Lighting, foliage, fog and precipitation are simulated. Clock speed and walking speed are independent.')+'</small><button class="dialogAction" id="resume">'+tr('返回场景','Return to scene')+'</button>');
 const adjust=(key,n)=>{st[key]=n;timeStep(0);weather();viewer.render(st);$('#clock').value=st.hr;$('#stamp').textContent=clockLabel();all('[data-name="'+key+'"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.set===n)))};
 all('[data-set]').forEach(b=>b.onclick=()=>adjust(b.dataset.name,+b.dataset.set));
 $('#clock').oninput=e=>adjust('hr',+e.target.value);
 $('#resume').onclick=()=>panel.close()
}
bikeBtn.onclick=()=>{
 if(!isBikeSite()||st.mode==='map')return;
 if(st.special)leaveExtra();
 st.bike=!st.bike;updateMapUI();
 tell(st.bike?tr('已骑上 Mobi · 3.3× 骑行速度，B 切换','Mobi unlocked · 3.3× speed, press B to toggle'):tr('已停车步行','Parked bike — walking'))
};
roam.onclick=()=>{
 setWalking(false);const on=!!st.free;leaveExtra();
 if(!on){viewer.movePlayer(st,0,0);tell(matchMedia('(pointer:coarse),(max-width:740px)').matches?tr('自由走 · 拖动转向，按方向键移动','Drag to turn · Tap arrows to move'):tr('自由走 · 拖动转向，W A S D 移动','Drag to turn · W A S D to move'))}
 else tell(tr('已返回原里程','Back on the trail'));
 updateMapUI()
};
experience.onclick=()=>{
 setWalking(false);
 if(!st.special&&trips.plan()?.rides){trips.start(trips.primary());return}
 if(here().id==='downtown'&&!st.special){cityGuide();return}
 if(st.special&&campNext()){campStep();updateMapUI();progress();return}
 if(st.special){
   const previous=st.ride?.returnTo;
   leaveExtra();if(previous)Object.assign(st,previous);
   updateMapUI();progress();return
 }
 leaveExtra();st.prior={s:st.s,t:st.t,side:st.side,yaw:st.yaw,pitch:st.pitch,zoom:st.zoom,hr:st.hr,clockSpeed:st.clockSpeed,weather:st.weather};
 st.yaw=0;st.pitch=.041;st.zoom=1;st.side=0;st.special=true;st.eventTime=0;st.clockSpeed=0;
 if(site===0){st.s=26;st.yaw=.266;st.zoom=1.28;st.t=1}
 if(site===1)st.s=length*.5;
 if(site===3)st.s=length;
 if(site===8)st.s=length;
 if(site===4){st.s=length*.76;st.hr=19.69}
 if(site===5){st.hr=19.46;st.s=length}
 if(site===6){st.s=length*.71;st.hr=17.65}
 if(site===7)st.s=length;
 if(site===9){st.hr=23.5;st.weather=0;st.s=length*.83}
 if(here().id==='panorama'){st.s=length;st.hr=14.6;st.weather=0;tell(tr('全景岭 2,133 m · 脚下是加里波第湖','Panorama Ridge 2,133 m · Garibaldi Lake below'))}
 if(here().id==='golden'){
  st.s=0;st.hr=17.38;st.weather=0;
  viewer.area?.camp()?.set?.(0,st.t);
  tell(tr('北滩营地 · 在林间空地搭帐篷','North Beach · Pitch your tent in the clearing'))
 }
 if(here().id==='porteau'){st.s=length*.8;st.hr=19.4;st.weather=0;viewer.area?.camp()?.set?.(0,st.t);tell(tr('营地已到，太阳快落山了','You reached camp. Sunset is close'))}
 if(here().id==='brandywine'){st.s=length;st.hr=14.2;st.weather=0;tell(tr('白兰地瀑布 · 70 米玄武岩悬崖','Brandywine Falls · 70 m basalt gorge'))}
 if(here().id==='chief'){st.s=length;st.hr=15.1;st.weather=0;tell(tr('酋长岩第一峰 · 俯瞰斯阔米什与豪湾','Stawamus Chief First Peak · Howe Sound below'))}
 if(here().id==='wedge'){st.s=length*.82;st.hr=19.2;st.weather=0;viewer.area?.camp()?.set?.(0,st.t);tell(tr('楔山湖冰川营地 · 日落渐冷','Wedgemount Lake camp · Dusk is falling'))}
 if(here().id==='whiterock'){st.s=length-3;st.weather=0;tell(tr('珍宝蟹 · 模拟提笼后放回海中','Dungeness crab · Simulated catch and release'))}
 if(here().id==='steveston'){st.s=length*.74;st.hr=17;st.weather=0}
 if(here().id==='wreck'){st.s=length*.48;st.hr=13.8;st.weather=0;tell(tr('惠斯勒火车残骸 · 森林彩绘车厢','Whistler Train Wreck · Forest mural boxcars'))}
 updateMapUI();progress()
};
all('[data-dir]').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.dir)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.dir)
});
function moreInfo(){
 const d=here(),label=placeLabel(d),part=placePart(d),action=placeAction(d);
 const route=d.id==='downtown'?tr('从市中心站沿格兰维尔街走 410 米到剧院区。在「街区导览」里选地标、切换霓虹雨夜或搭乘 10 路电车。','Walk 410 m along Granville Street from City Centre to Theatre Row. Choose City guide to visit a landmark, see the neon in the rain or take a simulated trolley ride.')+'<br>© <a href="https://www.openstreetmap.org/copyright" rel="noopener" target="_blank">OpenStreetMap contributors</a> · ODbL 1.0':tr(part+'，约 '+Math.round(length)+' 米。点击「'+action+'」进入自动演示，可拖动环视，再次点击返回步道。',part+' · '+Math.round(length)+' m. Select “'+action+'” for a guided view. Drag to look around, then select “Back to trail” to return.');
 const keys=[
  [tr('切换第三人称','Toggle third person'),'X'],
  ...(['golden','porteau','wedge'].includes(d.id)?[
    [tr('观察野生动物','Watch wildlife'),'G'],[tr('蹲下或起立','Crouch or stand'),'Z'],
    [tr('望远镜','Binoculars'),'B'],[tr('查看动静','Investigate'),'E'],[tr('下一种动物','Next animal'),'Q'],
    [tr('拍摄并收进图鉴','Take journal photo'),'P'],[tr('下载高清照片','Download full photo'),'Shift + P'],
    [tr('野生动物图鉴','Wildlife journal'),'J']]:[]),
  ...(d.id==='downtown'?[[tr('街区导览','City guide'),'G'],[tr('结束乘车','Exit trolley'),'Esc']]:[]),
  ...(d.id==='steveston'?[
   [tr('商铺地图','Village directory'),'G'],
   [tr('进出文具店','Enter / exit Nikaido'),'E'],
   [tr('下一组陈列','Next display'),'Q'],[tr('店内布局','Shop layout'),'L'],
   [tr('钢笔试写','Try ink'),'I'],[tr('试盖章','Try stamps'),'J'],
   [tr('看 Billy 或打招呼','Meet or greet Billy'),'H'],
   [tr('茶壶柜或小狗视角','Teaware or Billy angles'),'N'],
   [tr('试茶抽屉','Tea sample drawer'),'T']
  ]:[]),
  ...(d.id==='golden'?[
   [tr('独木舟 / 返回岸边','Canoe / back to shore'),'C'],
   [tr('切换划船视角','Change canoe view'),'Q'],
   [tr('划桨 / 减速倒划','Paddle / brake and reverse'),'W / S'],
   [tr('转向 / 自动划行','Steer / auto paddle'),tr('A D / 空格','A D / Space')]
  ]:[]),
  [tr('地图与快速旅行','Map and fast travel'),tr('M 或地点按钮','M or Places')],
  [tr('声音开关 / 音量','Sound / volume'),tr('V 或喇叭按钮，拖动音量条','V or speaker, drag slider')],
  [tr('自动行走 / 暂停','Auto walk / pause'),tr('空格或播放按钮','Space or Play')],
  [tr('自由走 / 移动','Free walk / move'),'F / W A S D'],
  [tr('漫步 / 地形 / 拍照','Walk / terrain / photo'),'2 / 4 / P'],
  [tr('环视 / 缩放 / 回正','Look / zoom / center'),tr('拖动 / 滚轮 / 双击','Drag / scroll / double-click')],
  [tr('回到起点','Return to start'),'R']
 ];
 const instructions=tr('右上角 EN 可切换语言。拖动进度条可前往任意里程。点击太阳图标调整时间、天气和季节。地点之间可在地图上快速旅行。环境和动作音效由浏览器实时合成。','Use the language button at the top right to switch languages. Drag the progress bar to move along the trail. Select the sun to change time, weather and season. Use the map to travel between locations. Ambient and movement sounds are synthesized in real time.');
 const mapHelp=tr('在地形视图中拖动旋转坡面，滚轮或双指缩放。放大后视角跟随当前位置。水平与垂直方向均以米为单位。','In Terrain, drag to rotate and scroll or pinch to zoom. The camera follows your position as you zoom in. Both axes use metres at the same scale.');
 const origin=tr('参考坐标 ','Reference point ')+d.lat.toFixed(5)+'°N, '+Math.abs(d.lon).toFixed(5)+'°W';
 const details=d.coarse?tr('Copernicus GLO-30 为地表高程，网格约 30 米，包含植被与建筑影响。近景为插值和模拟。','Copernicus GLO-30 records surface elevations at roughly 30 m spacing, including vegetation and buildings. Nearby details use interpolation and simulated scenery.'):
 tr('采用 LidarBC 的 1 米地面高程。','Ground heights use a 1 m LidarBC grid. ')+
 ((!site||d.top)?tr('选择「显示地表」可查看同次测绘的地表采样点，数据来自 DSM 栅格，不含原始激光回波。','Select Surface to add samples from the matching surface grid. The samples come from the DSM and are distinct from raw laser returns.'):tr('此处只显示裸地地形。','Only bare terrain is available here.'));
 const seawall=site?'':tr(
 '<p>从斯坦利公园的海边望向狮门大桥。沿途可以停下来等货轮经过，或对准北岸雪山拍照。点击右上角 FPS 可测试本机渲染性能。</p><p>海堤步道沿岸线拟合，平面长 160 米。剔除 7 个超出拟合范围的样本后进行平滑。浅色线连接步道与同一横截面往林内 30 米处。海面固定在 1.2 米。铺装带经过局部整平，树木按局部高点布置，桥位参考两座桥塔的高点簇。</p>',
 '<p>Walk along the Stanley Park seawall to watch ships pass beneath Lions Gate Bridge, or take a photo of the North Shore mountains. Select FPS to measure rendering performance.</p><p>The 160 m route follows a fitted shoreline. Seven outlying samples were excluded before smoothing. The light line runs from the trail to a point 30 m inland. Sea level is fixed at 1.2 m. The paved strip is locally levelled. Local peaks guide tree placement and two high clusters locate the bridge towers.</p>')+
 '<p>LidarBC · 2025-08-26 · 092G035_1_2_1 / 092G035_1_2_3 · DEM + DSM · NAD83(CSRS) / UTM 10N · CGVD2013</p>'+`<p><a href="https://lidar.gov.bc.ca/" target="_blank" rel="noopener">LidarBC</a>　<a href="https://services6.arcgis.com/ubm4tcTYICKBpist/arcgis/rest/services/LiDAR_BC_S3_Public/FeatureServer/5" target="_blank" rel="noopener">${tr("DEM 索引","DEM index")}</a>　<a href="https://services6.arcgis.com/ubm4tcTYICKBpist/arcgis/rest/services/LiDAR_BC_S3_Public/FeatureServer/1" target="_blank" rel="noopener">${tr("DSM 索引","DSM index")}</a>　<a href="https://cscehistory.ca/national/lions-gate-bridge-vancouver-british-columbia/" target="_blank" rel="noopener">${tr("桥梁资料","Bridge history")}</a></p>
`;
 const note=tr('路线由测绘地形拟合或手工选点。远山与材质部分使用生成图像。吊桥、栈道、地标、动植物、船只和活动为模拟。空白区以水面及局部模拟岸线表现。仅供体验，请勿用于导航。','Routes are fitted to the terrain or sketched by hand. Some distant scenery and textures use generated imagery. Bridges, docks, landmarks, wildlife, vegetation, boats and activities are simulated. Water and modelled shorelines fill data gaps. For exploration only. Do not use for navigation.');
 show('<h2>'+label+'</h2><p>'+route+'</p>'+(d.id==='steveston'?'<p>'+tr('在漫步模式按 E，或打开「商铺」选择「进 Nikaido 逛逛」，从码头也能直接进店。点地图上的 1 到店门外。用 W A S D 或触屏方向键走动，L 打开店内布局，Q 看陈列，点笔架查看钢笔，点试写本或按 I 试写。按 J 盖章，T 查看茶样。H 找到 Billy，再按一次和它打招呼。N 切换三个拍摄角度，滚轮或双指缩放，P 保存照片。E 或 Esc 出店。店内与立面按公开照片和地图近似建模。','In Walk mode, press E from anywhere in Steveston or choose Shops → Enter Nikaido. Pin 1 takes you to the storefront. Use W A S D or the touch arrows to walk. L opens the shop layout. Q tours the displays. Select a pen to turn it over or use I to write. Use J to try the stamps or T to open the tea drawer. Press H to meet Billy and again to say hello. N cycles through three angles. Scroll or pinch to zoom and use P to save a photo. E or Escape takes you outside. The shop layout is based on public photos and maps.')+'</p><p>'+villageUI.credit+'</p>':'')+(d.id==='golden'?'<p>'+tr('在步道上或露营后看日出时选择「独木舟」。点一下划一桨，按住持续划行。拖动环视，双击回正。选择「自动划」可以沿北滩外侧巡游，转向就能接管。','Choose Canoe on the trail or at sunrise after camp. Tap Paddle for one stroke or hold to keep moving. Drag to look, double-click to face forward. Choose Auto paddle to tour North Beach. Steer to take over.')+'</p>':'')+'<table><tbody>'+keys.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</tbody></table><p>'+instructions+'</p><p>'+mapHelp+'</p>'+seawall+'<p>'+origin+'</p><p>'+details+'</p>'+(d.file?'<small>'+d.file+'</small>':'')+'<p>'+note+'</p><details><summary>'+tr('数据来源与许可','Sources and licences')+'</summary><p><a href="https://lidar.gov.bc.ca/" target="_blank" rel="noopener">LidarBC</a>　<a href="https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM" target="_blank" rel="noopener">Copernicus</a></p><small>Contains information licensed under the Open Government License – British Columbia.<br>produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.<br>Contains modified Copernicus Sentinel data (2024).<br>Poly Haven · CC0 textures and rock scans.</small><p><a href="./vendor/LICENSE" target="_blank" rel="noopener">Three.js</a></p></details>')
}

function setMode(m){
 if((m!=='b'&&m!=='map')||testing||!viewer?.bank.b)return;
 if(m!==st.mode&&(st.free||st.special||st.canoe)){leaveExtra();progress()}

 st.mode=m;updateMapUI();all('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===m)));
 moment=performance.now();frames=0;liveFps=0;lastTerrain='';graphics.reset();$('#fps').textContent='–'
}
function setWalking(on){
 if(on&&(st.free||st.special||st.canoe)){leaveExtra();updateMapUI();progress()} walking=on;if(on&&st.s>=length){st.s=0;progress()}
 play.querySelector('i').innerHTML=icon(on?'pause':'play');
 refreshPlayLabel()
}
function refreshPlayLabel(){
 const label=walking?tr('暂停行走','Pause walking'):tr('自动行走','Auto walk');
 play.setAttribute('aria-label',label);play.title=label+tr(' · 空格',' · Space');
}
function heightUI(){
 if(villageUI.height())return;
 if(st.canoe){canoeInstruments();return}
 if(st.special&&here().id==='downtown'){
   $('#high').textContent=tr('10 路电车','Route 10');$('#inland').textContent='Granville';return
 }
 if(st.special){$('#high').textContent=placeAction(here());$('#inland').textContent=tr('模拟体验','Simulation');return}
 if(site){const d=here(),H=st.free?st.free[1]:viewer.area?.height(st.s);$('#high').textContent=(d.coarse?tr('地表约 ','Surface ≈ '):st.free?tr('地面约 ','Ground ≈ '):d.id==="downtown"?tr('路面约 ','Street ≈ '):d.id==="lynn"||d.id==="market"||d.id==="steveston"||d.id==="whiterock"?tr('模拟路面 ','Deck ≈ '):tr('步道约 ','Trail ≈ '))+(Number.isFinite(H)?H.toFixed(d.coarse?0:1):'—')+' m';$('#inland').textContent=tr('源网格 '+d.res,placeResolution(d)+' grid');return}
 if(st.free){$('#high').textContent=tr('地面约 ','Ground ≈ ')+(st.free[1]+3).toFixed(1)+' m';$('#inland').textContent=tr('源网格 1 m','1 m grid');return}

 const {z,h30}=surveyAt(st.s);
 $('#high').textContent=tr('步道高程 ','Trail ')+z.toFixed(2)+' m';
 $('#inland').textContent=tr('内侧 30 m　','30 m inland  ')+h30.toFixed(1)+' m';
}
function updateMapUI(){
 const map=st.mode==='map';
 $('#app').classList.toggle('topo',map);
 $('#legend').hidden=$('#tops').hidden=!map;
 $('#tops').setAttribute('aria-pressed',String(st.tops));
 $('#tops').title=st.tops?tr('仅显示裸地','Show bare terrain'):tr('显示地表采样点','Show surface samples');$('#tops').setAttribute('aria-label',$('#tops').title);
 $('#tops span').textContent=st.tops?tr('仅看裸地','Bare terrain'):tr('显示地表','Surface');
 $('#ground').hidden=false;
 $('#method').textContent='LidarBC 2025';
 $('#sun').hidden=map;
 syncActions();
 heightUI()
}
$('#tops').onclick=()=>{st.tops=!st.tops;updateMapUI()};
function progress(){
 heightUI();trips.prompt();
 path.value=st.s;path.style.setProperty('--done',st.s/length*100+'%');$('#meters').textContent=Math.round(st.s)
}
function updateTravel(s){
 if(s>length&&here().id==='coal'&&trips.swap('canada',s-length,true))return;
 if(s<0&&here().id==='canada'&&trips.swap('coal',places.find(d=>d.id==='coal').len+s,true))return;
 st.s=clamp(s,0,length);
 if(s>length&&st.bike&&bikeChain[here().id]&&!loading){
   const next=places.findIndex(d=>d.id===bikeChain[here().id]),keepW=st.weather,keepHr=st.hr,wasPlaying=walking;
   setWalking(false);
   travel(next).then(()=>{
     if(site!==next)return;
     st.bike=true;st.weather=keepW;st.hr=keepHr;timeStep(0);weather();updateMapUI();
     setWalking(wasPlaying);
     tell(placeLabel(here())+' · '+tr('沿水岸继续骑行','Continue along the seawall'))
   });
   return
 }
 if(st.s>=length&&walking){
  setWalking(false);tell(tr('已到本段终点 · 再次播放可从头出发','End of trail · Play to restart'))
 }
 progress()
}
function rateList(open){rates.hidden=!open;speed.setAttribute('aria-expanded',String(open))}
function chooseRate(r){
 rate=r;speed.querySelector('span').textContent=r+'×';
 all('#rates button').forEach(e=>e.setAttribute('aria-pressed',String(Number(e.dataset.value)===r)));rateList(false)
}
for(let r of [1,2,5,10,30]){const e=document.createElement('button');e.dataset.value=r;e.textContent=r+'×';e.onclick=()=>chooseRate(r);rates.append(e)}
chooseRate(rate);speed.onclick=()=>rateList(rates.hidden);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.speeds'))rateList(false)});
all('[data-mode]').forEach(btn=>btn.onclick=()=>setMode(btn.dataset.mode));
play.onclick=()=>{if(!testing)setWalking(!walking)};
path.oninput=()=>{const target=+path.value;setWalking(false);leaveExtra();updateMapUI();updateTravel(target)};
$('#reset').onclick=()=>{leaveExtra();Object.assign(st,pose(),terrainPose());updateMapUI();st.t=0;setWalking(false);progress();tell(tr('已回到起点','Back at the start'))};
$('#sun').onclick=environment;
if(!document.fullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tell(tr('请使用浏览器全屏模式','Use your browser’s fullscreen mode'))}};
// Render the still from the current camera before encoding. A small
// display should not dictate the resolution of the saved image. This uses
// the same GPU pixel budget as live play, with no cost on ordinary frames.
function photograph(){
 const portrait=st.dogView&&villageUI.indoor();
 const [w,h]=viewer.size;
 if(!w||!h)return;
 const limit=navigator.deviceMemory<=4?2600000:4200000;
 const full=trailScale(innerWidth,innerHeight,0,devicePixelRatio,navigator.deviceMemory<=4,viewer.gl.capabilities.maxTextureSize);
 const baseW=graphics.level?Math.round(innerWidth*full):w,baseH=graphics.level?Math.round(innerHeight*full):h;
 const factor=Math.max(1,Math.min(2560/Math.max(baseW,baseH),Math.sqrt(limit/(baseW*baseH)),
   viewer.gl.capabilities.maxTextureSize/Math.max(baseW,baseH)));
 const resizePhoto=factor>1||graphics.level!==0;
 const angle=['window','mat','portrait'][st.dogAngle]||'window';
 const view=st.ride?.id||st.watch?.kind||(st.mode==='map'?'terrain':st.canoe?'canoe':'walk');
 const file=portrait?'Billy-Nikaido-'+angle+'.png':
   'Vancouver-'+here().id+'-'+view+'-'+(st.watch?(st.watch.lens?'portrait':'wide')+'-'+clockLabel().replace(':',''):
    Math.round(st.canoe?.distance??st.s)+'m')+'.jpg';
 const failed=()=>tell(tr('无法保存照片','Could not save the photo'));
 try{
   if(resizePhoto)viewer.resize(baseW,baseH,factor);
   viewer.render(st);
   let snap=canvas;
   if(!portrait&&st.weather>=2&&st.mode!=='map'){
     weather();
     snap=document.createElement('canvas');
     snap.width=canvas.width;snap.height=canvas.height;
     const c=snap.getContext('2d');
     c.drawImage(canvas,0,0);c.drawImage(ppt,0,0,snap.width,snap.height)
   }
   const pixels=snap.width+' × '+snap.height;
   const trip=st.ride;
   const sight=trip?.id==='whales'&&trip.near&&trip.view===1?trip.nearest:
     trip?.id==='dome'&&trip.focus>=0?trip.focus:null;
   snap.toBlob(blob=>{
     if(!blob){failed();return}
     const a=document.createElement('a');
     a.download=file;
     a.href=URL.createObjectURL(blob);a.click();
     if(sight!==null&&!trip.photos.includes(sight)){trip.photos.push(sight);trips.refresh()}
     setTimeout(()=>URL.revokeObjectURL(a.href),45000);
     tell(portrait?'Billy · '+pixels+' PNG':tr('已拍摄当前视角','Photo captured')+' · '+pixels)
   },portrait?'image/png':'image/jpeg',.979);
   $('#flash').animate([{opacity:portrait?.49:.66},{opacity:0}],{duration:portrait?280:350})
 }finally{
   // toBlob snapshots the pixels synchronously. Restore both the renderer
   // and its reflection buffer before the next input or animation tick.
   if(resizePhoto){resizeView();viewer.render(st)}
   graphics.reset()
 }
}
$('#shot').onclick=()=>{if(started&&!testing&&!loading)photograph()};
function pinch(){let [a,b]=[...pointers.values()];return b?Math.hypot(a.x-b.x,a.y-b.y):0}
function atCanoe(e){
 if(st.watch||st.canoe||launchBtn.hidden||loading||!started||testing)return false;
 const r=canvas.getBoundingClientRect();
 return viewer.hitCanoe((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height)
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);
 for(const p of pointers.values()){p.board=false;p.shop='';p.single=false}
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,single:!pointers.size&&e.button===0,shop:!pointers.size&&e.button===0&&villageUI.target(e),board:!pointers.size&&e.button===0&&atCanoe(e)})
};
canvas.onpointermove=e=>{
 let q=pointers.get(e.pointerId);
 if(!q&&e.pointerType==='mouse'&&here().id==='steveston')canvas.classList.toggle('visitable',!!villageUI.target(e));
 if(!q&&e.pointerType==='mouse'&&!launchBtn.hidden)canvas.classList.toggle('boardable',atCanoe(e));
 if(!q||testing)return;
 if(Math.hypot(e.clientX-q.ox,e.clientY-q.oy)>6){q.board=false;q.shop='';q.single=false;if(st.watch)st.watch.steady=0}
 let before=pinch(),dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;
 if(st.mode==='map'){
   if(before>1){st.scale=clamp(st.scale*pinch()/before,.8,3.2);return}
   st.orbit+=dx*.005;st.tilt=clamp(st.tilt+dy*.004,.24,1.55);return
 }
 if(before>1){st.zoom=clamp(st.zoom*pinch()/before,.83,st.dogView?5:2.6);return}
 const viewGain=st.ride?.id==='whales'&&st.ride.view===1&&st.ride.near?.000096:.0036;
 st.yaw-=dx*viewGain/st.zoom;st.pitch=clamp(st.pitch+dy*viewGain/st.zoom,-1.13,1.03)
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
canvas.onpointerup=e=>{
 const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);
 if(p?.single&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<=6&&observer.touch(e))return;
 if(p?.shop&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<=6&&villageUI.target(e)===p.shop)villageUI.select(p.shop);
 if(p?.board&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<=6&&atCanoe(e))board()
};
canvas.onwheel=e=>{e.preventDefault();if(st.mode==='map'){st.scale=clamp(st.scale*Math.exp(-e.deltaY*.0014),.8,3.2);return}st.zoom=clamp(st.zoom*Math.exp(-e.deltaY*.0011),.83,st.dogView?5:2.6) };
canvas.ondblclick=()=>{
 const zoom=st.dogView?viewer.area.village.dogAngles[st.dogAngle||0].zoom:1;
 Object.assign(st,st.mode==='map'?{orbit:0,tilt:.805,scale:1}:{yaw:0,pitch:.041,zoom})
};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(testing){if(e.key==='Escape')stopTest=true;return}
 if(panel.open&&e.code==='KeyM'&&panel.classList.contains('dest')&&!e.repeat){panel.close();return}
 if(panel.open&&e.code==='KeyN'&&body.querySelector('.tripPlan')&&!e.repeat){panel.close();return}
 if(panel.open||!started||loading)return;
 if(e.target===volumeField||(e.target===path&&e.key.startsWith('Arrow')))return;
 if(trips.key(e)){e.preventDefault();return}
 if(observer.key(e)){e.preventDefault();return}
 if(here().id==='downtown'&&st.mode==='b'&&e.code==='KeyG'){
   e.preventDefault();if(!e.repeat){setWalking(false);cityGuide()}return
 }
 if(st.special&&here().id==='downtown'&&e.code==='Escape'){e.preventDefault();experience.click();return}
 if(e.code==='KeyX'&&st.mode==='b'&&!st.canoe&&!st.special&&!st.bike&&!villageUI.indoor()){
   e.preventDefault();if(!e.repeat)thirdView.click();return
 }
 if(villageUI.action(e)){e.preventDefault();return}
 if(!e.repeat&&e.code==='KeyC'&&!launchBtn.hidden){board();return}
 if(st.canoe){
   if(e.code==='Escape'){e.preventDefault();board();return}
   if(e.code==='KeyQ'){if(!e.repeat)boatView.click();return}
   if(e.code==='Space'&&!e.target.matches('button:focus-visible:not(#canoe,#pilot)')){
     e.preventDefault();if(!e.repeat)autoBtn.click();return
   }
   const key=paddleCode(e.code);
   if(strokes[key]){
     e.preventDefault();
     if(!e.repeat){keys.add(e.code);pressStroke(key)}
     return
   }
   if(e.code==='KeyF'||e.code==='KeyB')return
 }
 if(e.code==='Space'&&e.target.matches('button:focus-visible')&&e.target!==play&&e.target.dataset.mode==null&&e.target.closest('#rates')==null)return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 keys.add(e.code);
 if(e.code==='Space')setWalking(!walking);
 if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code))setWalking(false);
 if(e.code==='KeyM')picker();if(e.code==='KeyF'&&st.mode==='b')roam.click();if(e.code==='KeyB'&&st.mode==='b')bikeBtn.click();if(e.code==='KeyR')$('#reset').click();
 if(e.code==='KeyP')$('#shot').click();
 if(e.code==='Escape')rateList(false);
 if(e.code==='Digit2')setMode('b');if(e.code==='Digit4')setMode('map')
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',releaseControls);
document.addEventListener('visibilitychange',()=>{last=performance.now();moment=last;frames=0;if(document.hidden)releaseControls();if(document.hidden&&testing)stopTest=true});
function advanceSimulation(dt){
 let motion=0;
 if(st.ride)trips.steer(dt);
 else if(st.watch)motion=observer.move(dt);
 else if(st.canoe)steerCanoe(dt);
 else{
  let f=Number(keys.has('KeyW')||keys.has('ArrowUp')||walking)-Number(keys.has('KeyS')||keys.has('ArrowDown'));
  let side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
  const prev=st.free,oldS=st.s,oldSide=st.side;
  const mul=st.bike&&isBikeSite()?3.3:1;
  if(st.free){if(f||side){let k=1.4*mul*dt*rate/Math.max(1,Math.hypot(f,side));viewer.movePlayer(st,k*f,k*side);heightUI();trips.prompt()}}else if(!st.special){if(f)updateTravel(st.s+1.4*mul*dt*rate*f);st.side=clamp(st.side+side*dt*1.6,-.65,.65)}
  st[st.mode==='map'?'orbit':'yaw']+=dt*1.18*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')));
  motion=st.free?Number(prev!==st.free):Number(oldS!==st.s||oldSide!==st.side);
  movetime+=dt;st.pace=(motion?Math.sin(movetime*(st.bike?6.8:9.3))*(st.bike?.019:.011):0);
 }
 st.t+=dt;st.eventTime+=dt;
 if(here().id==='downtown'&&st.special){
   const trolley=viewer.area.transit(st);
   st.s=clamp(trolley.z+164,0,length);
   if(st.s>=length){
     st.prior=null;leaveExtra();st.yaw=0;st.pitch=.041;st.zoom=1;updateMapUI();
     tell(tr('到达剧院街 · 已回到人行道','Theatre Row · Back on the sidewalk'))
   }
   progress()
 }
 timeStep(dt);weather();
 return motion
}
function tick(ts){
 const dt=clamp((ts-last)*.001,0,.15);last=ts;
 if(started&&!loading&&!testing&&!panel.open&&!document.hidden){
  const motion=advanceSimulation(dt);
  // The relief view has no clock or wind. Keep the existing canvas while
  // the view, route position and selected survey layer remain unchanged.
  const terrain=st.mode==='map'?[site,st.s,st.orbit,st.tilt,st.scale,st.tops].join('/'):'';
  if(!terrain&&graphics.step(ts,site))size();
  if(!terrain||terrain!==lastTerrain){
    viewer.render(st);observer.tick();frames++;lastTerrain=terrain
  }
  if(soundOn)soundTick(motion);
  if(ts-moment>=710){
    liveFps=frames*1000/(ts-moment);
    $('#fps').textContent=!frames?'–':liveFps<1?'<1':Math.round(liveFps);
    frames=0;moment=ts
  }
 }else{
  graphics.reset();
  if(soundOn&&!document.hidden)soundTick()
 }
 requestAnimationFrame(tick)
}
function show(html){
 releaseControls();body.innerHTML=html;if(!panel.open)panel.showModal();panel.scrollTop=0
}
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};
panel.onclose=()=>{last=moment=performance.now();frames=0};$('#close').onclick=()=>panel.close();
$('#tips').onclick=()=>{
 moreInfo();
 const link=document.createElement('button');
 link.id='graphicsShortcut';link.type='button';
 link.innerHTML=icon('chart')+tr('画质与性能','Graphics &amp; performance');
 link.onclick=stats;
 body.querySelector('h2').after(link)
};
function stats(){
 if(!started||loading||testing)return;
 const title=tr('画质与性能','Graphics &amp; performance');
 const modes=[
   ['auto',tr('自动','Auto'),tr('先用高画质。帧率持续偏低时，先调节抗锯齿和倒影，再按需降低实时分辨率。','Starts at full detail. If frames stay slow, adjusts edge smoothing and reflections before reducing resolution.')],
   ['detail',tr('高画质','Detail'),tr('使用原有的高分辨率和精细倒影，适合慢慢看风景。','Keeps the original resolution and detailed reflections at every stop.')],
   ['balanced',tr('均衡','Balanced'),tr('保留原分辨率，使用更轻量的抗锯齿和倒影。','Keeps the original resolution with lighter edge smoothing and reflections.')],
   ['smooth',tr('流畅','Smooth'),tr('降低实时渲染和倒影的分辨率，适合飞行、骑行或驾驶。','Renders fewer pixels in the live view and its reflections for smoother movement.')]
 ];
 const choices=modes.map(([value,name])=>'<button data-graphics="'+value+'" aria-pressed="'+(graphics.mode===value)+'">'+name+'</button>').join('');
 const summary=modes.find(([value])=>graphics.mode===value)[2];
 const fps=liveFps?((liveFps<1?'&lt;1':Math.round(liveFps))+' FPS'):'–';
 const stamp=report?report.fps+' FPS':fps;
 const rows=[
   [tr('实时分辨率','Render size'),viewer.size.join(' × ')],
   [report?tr('上次测试平均帧率','Last test average'):tr('最近帧率','Recent frame rate'),stamp],
   ...(report?[[tr('帧间隔 P95','Frame interval P95'),report.p95+' ms']]:[])
 ];
 const intro=site?tr('在当前位置测试三维画面，保留游玩进度。','Test the 3D view at this spot without moving your player.'):
   tr('沿狮门大桥海堤测试，结束后回到当前位置。','Test the Lions Gate Bridge seawall, then return to this spot.');
 const count=report?' · '+report.count+tr(' 帧',' frames'):'';
 show('<section class="graphics"><h2>'+title+'</h2><div role="group" aria-label="'+title+'" class="graphicsModes">'+choices+'</div>'+
   '<p>'+summary+'</p><small>'+tr('拍照始终使用高画质。','Saved photos always use full detail.')+'</small>'+
   '<table><thead><tr><th>'+placeLabel(here())+'</th><th>'+tr(['高画质','均衡','流畅'],['Detail','Balanced','Smooth'])[graphics.level]+'</th></tr></thead><tbody>'+
   rows.map(([a,v])=>'<tr><td>'+a+'</td><td>'+v+'</td></tr>').join('')+'</tbody></table>'+
   '<small>'+intro+count+'</small><button id="launch" class="dialogAction">'+
   (report?tr('重新测试','Run again'):tr('开始性能测试','Start test'))+'</button></section>');
 for(const btn of all('[data-graphics]'))btn.onclick=()=>{
   const mode=btn.dataset.graphics;
   if(mode===graphics.mode)return;
   graphics.choose(mode);size();viewer.render(st);
   liveFps=0;stats();body.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 };
 $('#launch').onclick=measure
}
$('#perf').onclick=stats;$('#cancel').onclick=()=>stopTest=true;
async function measure(){
 if(testing||loading||!started)return;
 const run=$('#running'),runText=$('#running span');
 stopTest=false;testing=true;panel.close();run.hidden=false;rateList(false);
 for(const el of all('header,footer,#info,#game'))el.inert=true;
 const old=st.mode;$('#ground').hidden=$('#legend').hidden=true;$('#precip').hidden=true;
 try{
   // Render the same position without advancing the live controls, clock or
   // vehicle. Keep the established 160 m camera test for Lions Gate Bridge.
   const sample=site?structuredClone(st):{...pose(),t:0,sun:0};
   sample.mode='b';
   runText.textContent=tr('正在测量帧率','Measuring frame rate');
   const warm=performance.now(),times=[];
   let start,prev;
   for(let j=0;j<18&&!stopTest;j++){
     await raf();if(stopTest)break;
     if(!site)sample.t=10;
     viewer.render(sample);
     if(performance.now()-warm>1000)break
   }
   for(let j=0;j<=180&&!stopTest;j++){
     const stamp=await raf();if(stopTest)break;
     if(!j)start=stamp;else times.push(stamp-prev);
     prev=stamp;
     if(j===180||(j>=3&&stamp-start>=6000))break;
     if(site)sample.t=st.t+j/60;
     else{
       sample.s=j*length/180;sample.t=10+sample.s/7;sample.yaw=.18*Math.sin(.04*sample.s);
       if(j%15===0){path.value=sample.s;path.style.setProperty('--done',sample.s/length*100+'%');$('#meters').textContent=Math.round(sample.s)}
     }
     viewer.render(sample)
   }
   if(!stopTest&&times.length&&prev>start){
     times.sort((a,b)=>a-b);
     report={count:times.length,fps:+(times.length*1000/(prev-start)).toFixed(1),p95:+times[Math.ceil(times.length*.95)-1].toFixed(1)}
   }
 }finally{
   for(const el of all('header,footer,#info,#game'))el.inert=false;
   run.hidden=true;$('#precip').hidden=false;testing=false;setMode(old);progress();last=performance.now();viewer.render(st);
   if(!stopTest)stats();else tell(tr('已停止测试','Test stopped'))
 }
}
function failed(message){$('#loading span').textContent=message}
async function start(){
 try{
  viewer=makeViewer(canvas);size();window.addEventListener('resize',()=>{if(testing)stopTest=true;size()});
 }catch(e){console.error(e);failed('WebGL 2 is unavailable. Open in Chrome or Edge with hardware acceleration enabled.');return}
 const first=location.hash.slice(1).split('-')[0];
 await viewer.create(localAssets,!first||first==='stanley');
 await followAddress();
 if(!site){
   // Unknown or unavailable destinations still fall back to the seawall.
   if(!viewer.bank.b.world)await viewer.switchTo(0);
   setMode('b');viewer.render(st)
 }
 await raf();
 performance.mark('frameReady');
 $('#loading').hidden=true;last=moment=performance.now();started=true;
 requestAnimationFrame(tick);

}
applyLanguage();
start().catch(e=>{console.error(e);failed('The scene failed to load. Refresh to try again.')})

