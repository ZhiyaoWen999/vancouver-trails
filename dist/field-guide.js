// A field visit borrows the camera and clock. The walk, campsite stage and
// pressed controls stay separate. Only local, HUD-free photographs are kept.
export function wildlifeGuide({$,tr,st,keys,canvas,panel,icon,view,show,tell,place,readTime,ready,
 stop,release,refresh,share,travel,photo,clamp,sound,hiker}){
 const bar=$('#wildlife'),overlay=$('#observe'),app=$('#app'),mark=$('#rustle');
 const scope=$('#focusMarks'),snap=$('#snapAnimal'),status=$('#animalNote'),next=$('#nextAnimal');
 const log=$('#fieldBook'),focus=$('#recenter'),lenses=$('#optics'),crouch=$('#crouch');
 const walker=$('#watchWalker'),key='vancouver-trails.sightings.v1';
 const visits={
   doe:['golden','黑尾鹿','Black-tailed deer','低头吃草','Grazing','等它放下耳朵，低头啃草。','Watch the ears relax and the head dip to graze.'],
   jay:['golden','暗冠蓝鸦','Steller’s jay','鸣叫','Calling','留意竖起的羽冠和张开的喙。','Look for a raised crest and an open bill.'],
   raccoon:['porteau','浣熊','Raccoon','翻找食物','Foraging','看它用前爪在漂木旁翻找。','Look for quick movements of the forepaws near the driftwood.'],
   heron:['porteau','大蓝鹭','Great blue heron','俯身捕鱼','Fishing','等弯曲的长颈向水面伸去。','Watch the curved neck unfold towards the water.'],
   marmot:['wedge','灰白旱獭','Hoary marmot','站立放哨','Standing guard','找一块高石头，等它直起身来。','Wait for the marmot to sit up above the boulders.'],
   pika:['wedge','美洲鼠兔','American pika','衔草','Gathering stems','留意嘴边的一小束草。','Look for a bundle of stems in its mouth.']
 };
 const sites={golden:'Golden Ears',porteau:'Porteau Cove',wedge:'Wedgemount Lake'};
 const guide=()=>view()?.area?.wild;
 const ids=Object.keys(visits),book=Object.create(null);
 const label=(id,i=1)=>tr(visits[id][i],visits[id][i+1]);
 const total=()=>ids.filter(id=>book[id]).length;
 const stars=()=>ids.filter(id=>book[id]?.special).length;
 let saved=null,local=true,locked=false,clickTime=-10;
 try{
   const old=JSON.parse(localStorage.getItem(key)||'{}');
   for(const id of ids){
     const item=old[id];
     if(item&&typeof item.img==='string'&&item.img.length<620000&&/^data:image\/jpeg;base64,[a-zA-Z\d+/=]+$/.test(item.img)){
       book[id]={img:item.img,special:item.special===true,clock:/^\d\d:\d\d$/.test(item.clock)?item.clock:''}
     }
   }
 }catch{local=false}
 function setTitle(el,text,k){
   const title=text+(k?' · '+k:'');
   el.title=title;el.setAttribute('aria-label',title);
   if(k)el.setAttribute('aria-keyshortcuts',k);
   const span=el.querySelector('span');if(span)span.textContent=text
 }
 function sync(){
   const g=guide(),w=st.watch;
   bar.hidden=!g||!!(st.canoe||w)||st.mode!=='b';
   if(g){
     setTitle(bar,tr('观察动物','Wildlife'),'G');
     bar.querySelector('b').textContent=g.actors.filter(a=>book[a.kind]).length+' / '+g.actors.length;
     setTitle(mark,tr('查看附近的动静','Investigate rustling'))
   }
   mark.hidden=true;
   overlay.hidden=!w;app.classList.toggle('watching',!!w);
   if(!w||!g)return;
   const id=w.kind||g.actors[w.i].kind,other=g.actors[1-w.i].kind;
   $('#observe small').textContent=place().name+'   ·   '+(w.i+1)+' / 2';
   $('#observe h2').textContent=label(id);
   overlay.setAttribute('aria-label',label(id));
   setTitle($('#endWatch'),tr('返回','Back'),'Escape');
   setTitle(log,tr('图鉴','Journal'),'J');
   log.querySelector('b').textContent=total()+' / '+ids.length;
   setTitle(next,label(other),'Q');
   setTitle($('#stepBack'),tr('后退','Step back'),'S');
   setTitle($('#stepIn'),tr('向前','Step forward'),'W');
   setTitle(snap,w.lens?tr('拍照记入图鉴','Photograph for journal'):tr('保存全景照片','Save wide photo'),'P');
   walker.hidden=w.lens;
   setTitle(walker,st.third?tr('第一人称','First person'):tr('第三人称','Third person'),'X');
   walker.setAttribute('aria-pressed',String(!!st.third));
   setTitle(lenses,w.lens?tr('收起镜头','Wide view'):tr('望远镜','Binoculars'),'B');
   setTitle(crouch,w.crouch?tr('站起','Stand'):tr('蹲下','Crouch'),'Z');
   setTitle(focus,tr('回正','Recenter'),'R');
   crouch.setAttribute('aria-pressed',String(w.crouch));
   lenses.setAttribute('aria-pressed',String(w.lens));
   scope.hidden=!w.lens;
   $('.fieldHints').textContent=tr('W S 前后移动　 A D 换角度　 Z 蹲下　 B 镜头　 P 拍照　 Q 换动物',
      'W S   Move     ·     A D   Shift angle     ·     Z   Crouch     ·     B   Lens     ·     P   Photo     ·     Q   Next')
 }
 function center(){
   Object.assign(st,{yaw:0,pitch:.041,zoom:1});
   if(st.watch){st.watch.turn=0;st.watch.steady=0}
 }
 function start(i=0){
   const g=guide();
   if(!g||st.canoe||st.mode!=='b')return;
   stop();release();mark.hidden=true;$('#toast').hidden=true;
   if(!st.watch){
     saved={yaw:st.yaw,pitch:st.pitch,zoom:st.zoom,hr:st.hr,clockSpeed:st.clockSpeed};
     st.clockSpeed=0;
     // Avoid an unreadable night exposure if invoked after lighting camp.
     if(st.hr<6||st.hr>19.18)st.hr=place().id==='porteau'?17.46:7.78
   }
   st.watch=g.open(i,st.t);center();clickTime=-10;
   sync();refresh();share(place().id+'-wildlife');canvas.focus({preventScroll:true})
 }
 function close(quiet=false){
   if(!st.watch)return;
   release();st.watch=null;
   if(saved)Object.assign(st,saved);
   saved=null;sync();
   if(!quiet){share(place().id);refresh();canvas.focus({preventScroll:true})}
 }
 function blip(shutter){
   const s=sound();if(!s)return;
   const [audio,level]=s,duration=shutter?.118:.32;
   const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate);
   const channel=buffer.getChannelData(0);
   let sample=0;
   for(let i=0;i<channel.length;i++){
     const t=i/audio.sampleRate;
     sample=.71*sample+.29*(Math.random()*2-1);
     const envelope=shutter?Math.exp(-t*95)+.623*Math.exp(-Math.abs(t-.062)*142):
       .42*Math.sin(Math.PI*t/duration)**2*(.61+.38*Math.sin(137*t));
     channel[i]=sample*level*.34*envelope
   }
   const node=audio.createBufferSource();node.buffer=buffer;node.connect(audio.destination);node.start()
 }
 function capture(){
   const w=st.watch;
   if(!w||locked)return;
   if(!w.lens){photo();return}
   if(!w.relaxed||!w.framed||w.steady<1){
     tell(w.close?tr('按 S 退远一些','Step back with S'):!w.framed?tr('先回正镜头','Recenter first'):
       tr('静止片刻，等取景框变绿','Stay still until the frame turns green'));return
   }
   const id=w.kind,special=w.state==='action',before=stars();
   // A casual retake should never put a sleeping subject under a
   // behaviour badge. Keep the starred frame until the next action.
   if(!special&&book[id]?.special){
     photo();
     return
   }
   // Redraw inside the event. WebGL's default back buffer may already have
   // been cleared between the last animation frame and this input event.
   view().render(st);
   const c=document.createElement('canvas');
   const scale=Math.min(1,896/Math.max(canvas.width,canvas.height));
   c.width=Math.round(canvas.width*scale);c.height=Math.round(canvas.height*scale);
   const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
   ctx.drawImage(canvas,0,0,c.width,c.height);
   if(st.weather>=2)ctx.drawImage($('#precip'),0,0,c.width,c.height);
   const img=c.toDataURL('image/jpeg',.888);
   book[id]={img,special,clock:readTime()};
   try{localStorage.setItem(key,JSON.stringify(book));local=true}catch{local=false}
   const complete=stars()===ids.length&&stars()>before;
   tell(complete?tr('六种行为都拍到了！','All six behaviours recorded!'):
     (special?'★ '+label(id,3)+' · ':'')+tr('已记入图鉴','Saved to journal')+'   '+total()+' / 6');
   $('#flash').animate([{opacity:.558},{opacity:0}],{duration:297});
   blip(true);sync();clickTime=st.t;
   w.steady=0
 }
 // A printable trip souvenir assembled on the player's device. The
 // journal keeps the originals, including portrait pictures from phones.
 async function saveCard(button){
   button.disabled=true;
   try{
     const images=new Map();
     await Promise.all(ids.filter(id=>book[id]).map(async id=>{
       const pic=new Image();pic.src=book[id].img;
       await pic.decode();images.set(id,pic)
     }));
     const page=document.createElement('canvas');
     page.width=2160;page.height=1548;
     const g=page.getContext('2d'),ink='#173d34',deep='#12362f',pine='#356858';
     const cream='#faf5e8',gold='#f6ce75',muted='#63736a',paper='#fffdf5';
     const text=(str,x,y,size,c=ink,weight=500,align='left',serif=false)=>{
       g.fillStyle=c;g.textAlign=align;
       g.font=weight+' '+size+'px '+(serif?'Georgia,"Liberation Serif",serif':'"Helvetica Neue",Arial,sans-serif');
       g.fillText(str,x,y)
     };
     function rect(x,y,w,h,c,r=0){
       g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
     }
     rect(0,0,2160,1548,cream);rect(0,0,2160,226,deep);
     // Distant ridges, drawn behind the tally on the upper right.
     for(let n=0;n<3;n++){
       g.beginPath();g.moveTo(680,226);
       for(let i=0;i<=82;i++){
         const x=680+i*18.1;
         const h=83-18*n+38*Math.sin(i*.208+n*2)+16*Math.sin(i*.76+n)+10*Math.sin(i*3.963);
         g.lineTo(x,226-Math.max(0,h)*Math.min(1,i*.036))
       }
       g.lineTo(2161,226);g.fillStyle=['#255146','#20463c','#163b34'][n];g.fill()
     }
     text('V A N C O U V E R    T R A I L S      /      B C',74,73,27,gold,700);
     text(tr('我的动物图鉴','Wildlife journal'),69,173,88,cream,700,'left',true);
     const complete=stars()===ids.length;
     text(complete?tr('★  六种特别行为','★  All behaviours observed'):tr('野外观察记录','Field observations'),2086,89,32,gold,700,'right');
     text(tr('物种 ','Species  ')+total()+' / '+ids.length+'     ·     '+tr('动作 ','Behaviours  ')+stars()+' / '+ids.length,2086,163,39,cream,600,'right');
     for(const [col,site] of Object.keys(sites).entries()){
       const x=72+col*682,w=652,h=385;
       text('0'+(col+1),x,311,29,'#9c5f19',700);
       text(sites[site],x+57,311,43,ink,700,'left',true);
       const pair=ids.filter(id=>visits[id][0]===site);
       for(const [row,id] of pair.entries()){
         const y=345+row*546,pic=images.get(id),item=book[id];
         rect(x,y,w,519,paper,16);
         if(pic){
           g.save();g.beginPath();g.roundRect(x,y,w,h,11);g.clip();
           const scale=Math.max(w/pic.width,h/pic.height),W=scale*pic.width,H=scale*pic.height;
           g.imageSmoothingQuality='high';g.drawImage(pic,x+(w-W)/2,y+(h-H)/2,W,H);
           g.restore()
         }else{
           rect(x,y,w,h,'#dae2d5',12);
           g.strokeStyle='#728775';g.lineWidth=5;
           g.beginPath();g.arc(x+w/2,y+h/2,49,0,Math.PI*2);g.stroke();
           for(let i=0;i<4;i++){
             const a=Math.PI*.5*i;
             g.beginPath();g.moveTo(x+w/2+33*Math.cos(a),y+h/2+33*Math.sin(a));
             g.lineTo(x+w/2+68*Math.cos(a),y+h/2+68*Math.sin(a));g.stroke()
           }
         }
         text(label(id),x+25,y+h+54,36,ink,700);
         if(item?.clock)text(item.clock,x+w-26,y+h+53,26,muted,600,'right');
         text((item?.special?'★  ':'☆  ')+label(id,3),x+26,y+h+101,28,item?.special?'#935715':muted,600)
       }
     }
     rect(74,1450,2010,2,'#cfd5c7');
     text(tr('游戏内摄影     /     不列颠哥伦比亚省','IN-GAME PHOTOGRAPHS     /     BRITISH COLUMBIA'),73,1505,25,pine,700);
     text(tr('野外观察请保持距离','Observe wildlife from a safe distance'),2087,1506,26,pine,500,'right');
     const url=URL.createObjectURL(await new Promise(done=>page.toBlob(done,'image/jpeg',.948)));
     const a=document.createElement('a');a.download='Vancouver-Trails-Wildlife.jpg';a.href=url;
     a.click();setTimeout(()=>URL.revokeObjectURL(url),45000)
   }catch{button.textContent=tr('重试保存','Try saving again')}
   finally{button.disabled=false}
 }
 function journal(){
   if(!st.watch)return;
   const content=ids.map(id=>{
     const item=book[id],name=label(id);
     const thumb=item?'<img alt="" src="'+item.img+'">':'<i>'+icon('paw')+'</i>';
     const credit=item?(item.special?'★ ':'')+item.clock:'';
     return '<article class="sighting"><button data-visit="'+id+'">'+thumb+'<strong>'+name+'</strong><em>'+sites[visits[id][0]]+'</em></button>'+
       '<p class="'+(item?.special?'earned':'')+'">'+(item?.special?'★ ':'☆ ')+label(id,3)+'</p>'+
       (item?'<a href="'+item.img+'" download="Vancouver-'+id+'.jpg">'+tr('保存','Save')+' · '+credit+'</a>':'')+'</article>'
   }).join('');
   panel.classList.add('journalPanel');
   show('<h2>'+tr('我的动物图鉴','Wildlife journal')+'</h2><div class="fieldTotals">'+
    '<span>'+tr('已拍到 ','Photographed ')+total()+' / '+ids.length+'   ·   '+tr('特殊动作 ','Behaviours ')+stars()+' / '+ids.length+'</span>'+
    (total()?'<button id="saveCard"><i>'+icon('journal')+'</i>'+tr('保存图鉴','Save field card')+'</button>':'')+'</div>'+
    '<p>'+tr('选择动物前往观察点。安静等待，拍下标星的动作。','Choose a species to visit its habitat. Wait quietly and photograph the starred behaviour.')+'</p>'+
    '<div class="journalGrid">'+content+'</div><small>'+
    (local?tr('照片只保存在这个浏览器。每种保留一张，优先保留星标动作。','One photo per species stays in this browser. Starred photos take priority.'):
      tr('本机存储不可用，图鉴只保留到本次结束。','Storage unavailable. Photos last only for this session.'))+
    ' '+tr('观察距离为游戏模拟。野外请保持距离，不要接近或投喂动物。','Distances are simulated. Keep your distance from real wildlife and never feed it.')+'</small>');
   panel.addEventListener('close',()=>panel.classList.remove('journalPanel'),{once:true});
   const save=$('#saveCard');
   if(save)save.onclick=()=>saveCard(save);
   for(const b of panel.querySelectorAll('[data-visit]'))b.onclick=async()=>{
     if(locked)return;
     const id=b.dataset.visit,site=visits[id][0];
     panel.close();locked=true;
     try{
       if(site!==place().id){close(true);await travel(site)}
       if(place().id===site)start(guide().actors.findIndex(a=>a.kind===id))
     }finally{locked=false}
   }
 }
 function disturb(){
   const w=st.watch;
   if(!w||w.state==='flee')return;
   guide().notice(w.i,st.t);w.steady=0;w.relaxed=false;blip(false)
 }
 bar.onclick=()=>{if(ready())start()};
 mark.onclick=()=>{if(ready()){start(+mark.dataset.target);disturb()}};
 $('#endWatch').onclick=()=>close();
 next.onclick=()=>{if(st.watch)start(1-st.watch.i)};
 log.onclick=journal;
 walker.onclick=()=>{if(st.watch&&ready())hiker()};
 focus.onclick=center;
 snap.onclick=capture;
 crouch.onclick=()=>{
   if(!st.watch)return;
   st.watch.crouch=!st.watch.crouch;st.watch.steady=0;sync()
 };
 lenses.onclick=()=>{
   if(!st.watch)return;
   st.watch.lens=!st.watch.lens;center();sync()
 };
 for(const [selector,code,step] of [['#stepIn','KeyW',-1],['#stepBack','KeyS',1]]){
   const b=$(selector);
   let down;
   b.onpointerdown=e=>{
     if(!st.watch)return;
     b.setPointerCapture(e.pointerId);keys.add(code);down=st.watch.distance
   };
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(code);
   b.onclick=e=>{
     const w=st.watch;
     if(w&&(!e.detail||Math.abs(w.distance-down)<.055)){
       w.distance=clamp(w.distance+.085*step,.4,1.26);w.steady=0
     }
   }
 }
 function keydown(e){
   const code=e.code,w=st.watch;
   if(!w){
     if(code==='KeyG'&&!bar.hidden){if(!e.repeat)bar.click();return true}
     return false
   }
   if(e.repeat)return true;
   if(['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code)){
     keys.add(code);return true
   }
   if(code==='Escape'||code==='KeyG')close();
   else if(code==='KeyZ')crouch.click();
   else if(code==='KeyB')lenses.click();
   else if(code==='KeyP'&&e.shiftKey)photo();
   else if(code==='KeyP'||code==='Space'&&!e.target.matches('button:focus-visible'))capture();
   else if(code==='KeyQ')next.click();
   else if(code==='KeyJ')journal();
   else if(code==='KeyR')center();
   else if(code==='KeyX'){if(st.watch.lens)lenses.click();walker.click()}
   else if(code==='KeyE')disturb();
   else return !['Tab','Space','Enter'].includes(code);
   return true
 }
 function move(dt){
   const w=st.watch;
   const axis=(a,b,c,d)=>Number(keys.has(a)||keys.has(b))-Number(keys.has(c)||keys.has(d));
   const step=axis('KeyW','ArrowUp','KeyS','ArrowDown'),spin=axis('KeyD','ArrowRight','KeyA','ArrowLeft');
   const factor=w.crouch?.54:1;
   w.distance=clamp(w.distance-step*dt*.286*factor,.4,1.26);
   w.turn=clamp(w.turn+spin*dt*factor*.379,-.338,.338);
   w.squat=(w.squat||0)+(Number(w.crouch)-(w.squat||0))*(1-Math.exp(-11*dt));
   w.walking=!!(step||spin);
   w.steady=w.walking||!w.relaxed||!w.framed?0:clamp(w.steady+dt*(w.crouch?2.21:1.39));
   return Number(w.walking)
 }
 function tick(){
   const w=st.watch,g=guide();
   if(!g)return;
   if(!w){
     if(st.mode!=='b'||st.canoe||Math.sin(st.t*.811)<-.37){mark.hidden=true;return}
     const i=g.actors.findIndex(({projected:p})=>p?.visible&&p.dist<17&&Math.abs(p.x)<.84&&p.y<.438&&p.y>-.274);
     mark.hidden=i<0;
     if(i>=0){
       const p=g.actors[i].projected;
       mark.dataset.target=i;mark.style.left=(50+50*p.x)+'%';mark.style.top=(50-50*(p.y+Math.min(.32,p.half+.072)))+'%'
     }
     return
   }
   const can=w.steady>=1&&w.relaxed&&w.framed;
   scope.classList.toggle('focused',!!can);scope.classList.toggle('bonus',!!(can&&w.state==='action'));
   snap.classList.toggle('armed',!!can);
   const message=!w.lens?tr('相机保存全景 · 望远镜拍动物','Save a wide photo or use binoculars to observe'):
    w.close?tr('太近了 · 按 S 后退','Too close · Step back'):
    w.state==='flee'?tr('保持距离，等它回来','Give it room to return'):
    w.state==='alert'?tr('它听见你了 · 蹲下静候','It heard you · Crouch and wait'):
    !w.framed?tr('动物出画 · 回正镜头','Out of frame · Recenter'):
    w.walking?tr('停下脚步，稳住镜头','Stop to steady your view'):
    st.t-clickTime<1.15?tr('已拍下','Photographed'):
    !can?tr('稳住镜头…','Steady…'):
    w.state==='action'?'★ '+label(w.kind,3)+'  ·  '+tr('现在拍照','Shoot now'):
    book[w.kind]?.special?tr('再次拍照保存原图，图鉴保留星标','Shoot to download or wait for the starred pose'):label(w.kind,5);
   if(status.textContent!==message)status.textContent=message;
   status.classList.toggle('bonus',!!(can&&w.state==='action'));
   const distance=(w.range||0).toFixed(1)+' m',read=$('#watchRange span');
   if(read.textContent!==distance)read.textContent=distance
 }
 function touch(e){
   if(!guide()||!ready()||st.mode!=='b'||st.canoe)return;
   const r=canvas.getBoundingClientRect(),x=2*(e.clientX-r.left)/r.width-1,y=1-2*(e.clientY-r.top)/r.height;
   const i=guide().hit(x,y,r.width/r.height,st.watch?.i);
   if(i<0)return;
   if(!st.watch)start(i);
   disturb();return true
 }
 return {start,close,key:keydown,sync,tick,touch,move}
}
