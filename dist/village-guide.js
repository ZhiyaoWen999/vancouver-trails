// The same locations drive the shop directory, the physical walk and the
// close views. Only the view changes when choosing a display.
export function villageGuide({$,all,icon,tr,st,view,show,tell,refresh,stop,leave,release,shareRoom}){
 const enter=$('#enterShop'),map=$('#shopMap'),next=$('#lookCloser'),write=$('#writeInk');
 const panel=$('#panel'),app=$('#app'),meet=$('#meetDog');
 const credit='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL 1.0</a>';
 const village=()=>view()?.area?.village;
 const pos=()=>st.free||view().area.pos(st.s,st.side);
 const indoor=()=>Boolean(st.free&&village()?.inside(st.free[0],st.free[2]));
 const name=s=>tr(s.zh,s.en);
 let previous='',display=-1,focus=null,returnView=null,writing=null,pen=null;
 const mode=()=>Boolean(village()&&st.mode==='b');
 function closeTour(){
   if(view()?.area?.shop?.drawer)view().area.shop.drawer.open=false;
   if(returnView){Object.assign(st,returnView);returnView=null}
   focus=null;display=-1;previous='';st.shopEntry=false;st.dogView=false;st.dogAngle=0;
   $('#game').classList.remove('visitable')
 }
 function moveTo(s,n=-1){
   if(!mode())return;
   if(panel.open){panel.close();finishShopPanel()}
   stop();release();
   const kept=returnView;
   leave();
   returnView=kept||{yaw:st.yaw,pitch:st.pitch,zoom:st.zoom};
   const g=village();
   st.free=[s.x,g.level(s.x,s.z),s.z];st.face=s.heading;
   st.yaw=0;st.pitch=.041+s.pitch;st.pace=0;
   const aspect=innerWidth/innerHeight;
   const table=['pencils','tape','tools','stamps','stationery'].includes(s.id);
   const fit=table?.092+.995*aspect:.57+.516*aspect;
   st.zoom=s.zoom?Math.max(1,s.zoom*Math.min(1,fit)):1;
   display=n;focus=s;st.shopEntry=s===g.door;st.dogView=s.id==='dog';
   if(st.dogView){
     st.dogAngle=g.dogAngles.indexOf(s);
     st.pitch=.041;st.zoom=s.zoom;
     view().area.shop.dog.settle()
   }
   $('#toast').hidden=true;
   refresh();
 }
 function toggle(){
   if(!mode())return;
   const g=village();
   const out=indoor();
   moveTo(out?g.stops[0]:g.door);
   if(!out)tell(matchMedia('(pointer:coarse)').matches?
     tr('拖动环视 · 方向键移动 · 点试写本写字','Drag to look · Tap arrows to walk'):
     tr('W A S D 移动 · Q 看陈列 · I 试写','W A S D to walk · Q for displays · I to write'))
 }
 function atCabinet(){
   if(!indoor())return false;
   const [x,,z]=pos(),[u,w]=village().tea.local(x,z);
   return w<-9.13&&u<-.669
 }
 function samples(){
   if(!indoor())return;
   const g=village(),index=g.exhibits.length-1;
   const drawer=view().area.shop.drawer,open=!drawer.open;
   moveTo(open?g.sample:g.exhibits[index],index);
   drawer.open=open;sync(true)
 }
 function greet(){
   if(!indoor())return;
   if(!st.dogView){
     moveTo(village().dog);
     tell(matchMedia('(pointer:coarse)').matches?
       tr('点小狗打招呼 · 双指缩放','Tap Billy to say hello · Pinch to zoom'):
       tr('N 切换角度 · H 打招呼 · P 拍照','N for angles · H to say hello · P for a photo'));
     return
   }
   if(st.dogAngle)moveTo(village().dog);
   view().area.shop.dog.hello(st.t)
 }
 function angle(){
   const a=village().dogAngles;
   moveTo(a[(st.dogAngle+1)%a.length])
 }
 const atPots=()=>focus?.id==='pots'||focus?.id==='infusers';
 function teaware(){
   const g=village(),i=g.exhibits.findIndex(s=>s.id==='pots');
   moveTo(focus?.id==='pots'?g.infusers:g.exhibits[i],i)
 }
 function cycle(){
   if(!indoor())return;
   const g=village(),n=(display+1)%(g.exhibits.length+1);
   moveTo(g.exhibits[n]||g.door,n===g.exhibits.length?-1:n)
 }
 function label(button,text,key){
   button.querySelector('span').textContent=text;
   button.title=text+' · '+key;button.setAttribute('aria-label',text)
 }
 function sync(force=false){
   if(!mode()){
     if(force||previous){
       app.classList.remove('village','inShop','nearShop','dogPhoto');
       enter.hidden=map.hidden=next.hidden=write.hidden=meet.hidden=true;
       previous=''
     }
     return
   }
   const [x,,z]=pos(),g=village(),inside=indoor();
   const near=!st.special&&!inside&&g.atShopFront(x,z);
   if(focus&&Math.hypot(x-focus.x,z-focus.z)>(st.dogView?.025:.742)){
     if(st.dogView){st.zoom=1;st.dogView=false;st.dogAngle=0}
     focus=null
   }
   const cabinet=atCabinet(),stamping=focus?.id==='stamps';
   const drawer=view().area.shop.drawer;
   if(drawer.open&&!cabinet)drawer.open=false;
   const key=[inside,near,st.special,focus?.id,!!st.free,cabinet,drawer.open].join('/');
   if(!force&&key===previous)return;
   previous=key;
   shareRoom(inside);
   app.classList.add('village');app.classList.toggle('inShop',inside);app.classList.toggle('dogPhoto',!!st.dogView);app.classList.toggle('nearShop',near);
   enter.hidden=!inside&&!near;next.hidden=write.hidden=meet.hidden=!inside;map.hidden=false;
   $('#experience').hidden=inside;
   label(map,tr('商铺','Shops'),'G');
   label($('#shopPlan'),tr('店内布局','Shop layout'),'L');
   label(enter,inside?tr('出店','Exit shop'):tr('进文具店','Enter Nikaido'),'E');
   label(next,tr('看陈列','Next display'),'Q');
   label(meet,st.dogView?tr('打招呼','Say hello'):tr('看 Billy','Meet Billy'),'H');
   if(st.dogView)label(write,tr('角度 ','View ')+(st.dogAngle+1)+'/'+g.dogAngles.length,'N');
   else if(atPots())label(write,focus.id==='pots'?tr('看壶架','View shelf'):tr('看茶桌','View table'),'N');
   else if(cabinet)label(write,drawer.open?tr('关抽屉','Close drawer'):tr('拉抽屉','Tea drawer'),'T');
   else if(stamping)label(write,tr('试盖章','Try stamps'),'J');
   else label(write,tr('试写','Try ink'),'I');
   write.querySelector('i').innerHTML=icon(st.dogView||atPots()?'photo':cabinet?'drawer':stamping?'stamp':'nib');
   write.setAttribute('aria-keyshortcuts',st.dogView||atPots()?'N':cabinet?'T':stamping?'J':'I');
   $('#method').textContent=inside?tr('店铺参观','Shop visit'):view().area.d.src;
   $('#sceneTitle').textContent=inside?'Nikaido':focus?name(focus):tr('渔人码头','Steveston');
   $('#area').textContent=inside?'Steveston':tr('列治文','Richmond');
   $('#part').textContent=inside?(focus&&(display>=0||st.dogView||focus.id==='glass')?name(focus):tr('文具与茶','Stationery & tea')):
     focus?focus.address:tr('商店街与渔市','Village & fish market');
   if(!inside&&!near)$('#game').classList.remove('visitable')
 }
 function height(){
   if(!mode())return false;
   sync();
   if(st.special)return false;
   const [x,y,z]=pos();
   $('#high').textContent=indoor()?tr('店内','Inside'):tr('路面约 ','Path ≈ ')+y.toFixed(1)+' m';
   $('#inland').textContent=indoor()?'150–3580 Moncton St':tr('源网格 1 m','1 m grid');
   return true
 }
 // Keep the point on the actual shop, with a leader to separate nearby
 // tenants in the same building. The path uses the in-game route vertices.
 function diagram(g){
   const poly=p=>p.map(q=>q.join(',')).join(' ');
   const deck=(f,x,y,X,Y)=>poly([[x,y],[x,Y],[X,Y],[X,y]].map(p=>f.world(...p)));
   const roads=g.map.streets.map(([,p])=>'<polyline points="'+poly(p)+'"/>').join('');
   const [x,,z]=pos();
   const marina=g.map.piers.filter(([id])=>[107134271,107134273,107134275,1290299358,1290299359,221923616].includes(id));
   const end=g.extension.far,farBerth=g.middle(5,6);
   const pierPath=(...points)=>poly(points.map(p=>g.wharf.world(...p)));
   const dots={nikaido:[92,-159],splash:[64,-104],juvelisto:[19,-103],village:[151,-223],sinfully:[264,-66],
     fish:[27,-21],timothy:[20,10],wharf:[43,58],pajo:[-103,13],
     dave:[-19,-108],thrift:[40,-153],pizza:[110,-103],donuts:[95,-85],sally:[111,-64],whale:[99,-42],
     lulu:[85,-14],beau:[105,3],marine:[91,25],deli:[75,44]};
   const coords=g.map.shops;
   return `<svg viewBox="-149 -256 460 406" role="group" aria-label="${tr('史蒂夫斯顿商铺地图','Steveston shop map')}" class="stevePlan">
    <rect x="-150" y="-257" width="462" height="408" fill="#e6e6d6"/>
    <path d="M-150 -23L125 35L220 44L317 40V151H-151Z" fill="#9fcac8"/>
    <g stroke="#b19976" stroke-width="2.45" fill="none" stroke-linejoin="round">
      ${marina.map(([,p])=>'<polyline points="'+poly(p)+'"/>').join('')}
      <polyline points="${pierPath(g.middle(9,10),g.middle(4,8),farBerth)}" stroke-width="3.72"/>
      <polyline points="${pierPath([18,g.extension.start],[end[0],g.extension.bend],end)}" stroke-width="4.16"/>
    </g>
    <g fill="none" stroke="#fffcf3" stroke-width="10" stroke-linejoin="round">${roads}</g>
    <g fill="#ccc9b8" stroke="#b5b39e" stroke-width=".45">${g.map.blocks.map(([,p])=>'<polygon points="'+poly(p)+'"/>').join('')}</g>
    <g fill="#ceb18c" stroke="#947d60" stroke-width=".8">
       <polygon points="${deck(g.wharf,-146,2.5,70,10.5)}"/><polygon points="${deck(g.wharf,15,10,21,79)}"/>
       <polygon points="${deck(g.cafe,21,53,35,79)}"/><polygon points="${deck(g.cafe,g.rampStart,75,21,77.8)}"/>
    </g>
    <g fill="#445e5b" font-family="sans-serif" font-size="8.6" font-weight="600" text-anchor="middle">
      <text x="167" y="-129.15">Moncton St</text>
      <text x="-66" y="-87" transform="rotate(-90 -66 -87)">Third Ave</text>
      <text x="54" y="-197" transform="rotate(-90 54 -197)">Second Ave</text>
      <text x="165" y="-72" transform="rotate(-90 165 -72)">First Ave</text>
      <text x="276" y="-167" transform="rotate(-90 276 -167)">No. 1 Rd</text>
      <text x="191" y="11.8" transform="rotate(12 191 11.8)">Bayview St</text>
    </g>
    <polyline points="${poly(view().area.d.points.map(([x,n])=>[x,-n]))}" fill="none" stroke="#bc7238" stroke-width="2.3" stroke-linejoin="round" stroke-dasharray="3.3 2.2"/>
    <path d="M-123 -216l6 -20 6 20-6 -4Z" fill="#234c45"/>
    <text x="-117" y="-240" font-size="9.4" text-anchor="middle" fill="#173d37">N</text>
    <text x="158" y="111" font-size="10" font-family="serif" font-style="italic" fill="#42756f">Steveston Harbour</text>
    ${g.stops.map((s,i)=>{
     const [a,c]=coords[s.id]||[s.x,s.z],[u,w]=dots[s.id];
     return `<g class="storePin" data-pin="${s.id}" tabindex="0" role="button" aria-label="${name(s)}">
      <path d="M${a} ${c}L${u} ${w}" pointer-events="none" fill="none" stroke="#234743" stroke-width=".95"/><circle cx="${a}" cy="${c}" r="1.8" fill="#183e38"/>
      <circle class="marker" cx="${u}" cy="${w}" r="9.91" stroke="#fff9e7" stroke-width="1.6"/>
      <text x="${u}" y="${w+3}" text-anchor="middle" font-size="9.38" font-weight="700">${i+1}</text></g>`
    }).join('')}
    <g pointer-events="none"><circle cx="${x}" cy="${z}" r="6.2" fill="#3186b9" opacity=".21"/>
      <circle cx="${x}" cy="${z}" r="3.62" fill="#176aa6" stroke="white" stroke-width="1.53"/></g>
   </svg>`
 }
 function visitCase(id){
   const g=village();
   if(!g||!indoor())return;
   if(id==='inside')return moveTo(g.door);
   if(id==='glass')return moveTo(g.displayCase);
   if(id==='dog'){moveTo(g.dog);return}
   const i=g.exhibits.findIndex(o=>o.id===id);
   if(i>=0)moveTo(g.exhibits[i],i)
 }
 function floorPlan(){
   if(!indoor())return;
   const g=village(),[x,,z]=pos();
   const [px,pz]=g.tea.local(x,z);
   const items=[
    ...['checkout','pens','vitrines','cards','tools','tea','ceramics'].map(key=>[g.sectionFor[key],g.fittings[key]]),
    ['archive',{x:-2.16,z:-11.955,w:3.07,d:.55}]
   ];
   const coord=(x,z)=>'left:'+((x+4)*12.5)+'%;top:'+((z+12.56)*100/12.56)+'%';
   const names=items.map(([id])=>name(id==='glass'?g.displayCase:g.exhibits.find(s=>s.id===id)));
   finishShopPanel();panel.classList.add('planPanel');
   show(`<h2>Nikaido</h2>
    <div class="shopLayout">
     <div class="floorBoard">
      <div class="drawnRoom">
       <div class="leftWall"></div><div class="rightWall"></div>
       ${items.map(([id,a],i)=>'<button aria-label="'+names[i]+'" data-section="'+id+'" style="'+coord(a.x,a.z)+';width:'+a.w*12.5+'%;height:'+a.d*100/12.56+'%"><b>'+(i+1)+'</b></button>').join('')}
       <i style="${coord(px,pz)}"></i><div class="opening"></div>
      </div>
      <strong>↑  ${tr('入口','Entrance')}</strong>
     </div>
     <div class="aisleList">
       ${items.map(([id],i)=>'<button data-aisle="'+id+'"><em>'+(i+1)+'</em>'+names[i]+'</button>').join('')}
       <button data-aisle="dog"><i>${icon('paw')}</i>Billy</button>
       <button data-aisle="inside"><i>${icon('door')}</i>${tr('回到入口','Back to entrance')}</button>
     </div>
    </div><small>${tr('进门左侧是收银台和钢笔。蓝点标示你的位置。店内布局按实拍推测。','Checkout and pens are on the left as you enter. The blue dot marks your position. Layout estimated from photos.')}</small>`);
   const buttons=all('[data-aisle],[data-section]');
   for(const b of buttons){
     const id=b.dataset.aisle||b.dataset.section;
     b.onclick=()=>visitCase(id);
     b.onfocus=b.onmouseenter=()=>{
       for(const el of buttons)el.classList.toggle('hot',(el.dataset.aisle||el.dataset.section)===id)
     }
   }
 }
 $('#shopPlan').onclick=floorPlan;
 function directory(){
   if(!mode())return;
   const g=village();
   const title=tr('史蒂夫斯顿','Steveston');
   const id=indoor()?'nikaido':focus?.id||g.stops.reduce((closest,s)=>{
     const [x,,z]=pos(),dist=p=>Math.hypot(x-p.x,z-p.z);
     return dist(s)<dist(closest)?s:closest
   }).id;
   finishShopPanel();panel.classList.add('villagePanel');
   show(`<div class="villageBody">
    <div class="villageMap">
      <h2>${title}</h2><div class="mapKey"><i></i>${tr('当前位置','You are here')}<i></i>${tr('步行路线','Walking route')}</div>
      ${diagram(g)}
      <small>${credit}<br>${tr('按地图和公开照片建模，店内布局为推测。','Shop positions follow the map. The interior is an interpretation of storefront and display photos.')}</small>
    </div>
    <div class="storeDirectory">
      <button id="insideNikaido"><i>${icon('door')}</i><span><b>${tr('进 Nikaido 逛逛','Enter Nikaido')}</b><small>${tr('文具、茶具与钢笔试写','Stationery, teaware & ink testing')}</small></span><strong>›</strong></button>
      <div class="storeList" tabindex="0" aria-label="${tr('商铺和渔市','Shops and market')}">
       ${g.stops.map((s,i)=>`<button data-store="${s.id}"><em>${i+1}</em><span><b>${name(s)}</b><small>${s.address}</small></span><strong>›</strong></button>`).join('')}
      </div>
    </div>
   </div>`);
   function highlight(k){
     all('.storePin,[data-store]').forEach(t=>t.classList.toggle('hot',(t.dataset.pin||t.dataset.store)===k))
   }
   highlight(id);
   $('#insideNikaido').onclick=()=>{moveTo(g.door);tell(tr('拖动环视，选择「看陈列」或「试写」','Drag to look around · Choose Next display or Try ink'))};
   for(const e of all('[data-store],[data-pin]')){
     const k=e.dataset.store||e.dataset.pin;
     e.onfocus=e.onmouseenter=()=>highlight(k);
     e.onclick=()=>moveTo(g.stops.find(s=>s.id===k));
     if(e.dataset.pin)e.onkeydown=ev=>{
       if(['Enter',' '].includes(ev.key)){ev.preventDefault();e.onclick()}
     }
   }
 }
 // Keep handwriting at the original pen resolution. Upload the smaller
 // print atlas once, when returning to the shop.
 function testInk(inspect=false,stamp=-1){
   if(!indoor())return;
   const g=village(),n=g.exhibits.findIndex(i=>i.id==='paper');
   if(!inspect)moveTo(g.exhibits[n],n);
   const shop=view().area.shop,page=shop.page,ctx=page.getContext('2d');
   const colours=[['蓝黑','Blue black','#1d3554'],['苔绿','Moss','#35604e'],['红茶','Oxblood','#822b34'],['琥珀','Amber','#b86822'],['紫藤','Violet','#645282']];
   finishShopPanel();panel.classList.add('scriptPanel');
   const writingHint=tr('选墨水后在纸上写字，或从「钢笔」菜单选一枚章。切换场景前可以保存图片。','Choose an ink and write, or pick a stamp from the Pen menu. Save your page before leaving Steveston.');
   const stampHint=tr('点纸面盖章，换墨色可以印出不同颜色。选「钢笔」继续手写。','Tap the page to stamp it in the selected ink. Choose Pen to write again.');
   const penHint=tr('拖动钢笔看看笔尖、供墨器和笔夹。选择颜色后，可以用同色墨水试写。','Drag to turn the pen and see the nib, feed and clip. Choose a colour to try on the page.');
   show(`<div class="inkBody">
      <div class="inkTitle"><h2>Nikaido</h2><button id="inspectPen" aria-pressed="false"></button></div>
      <p id="inkHint">${writingHint}</p>
      <div class="inkColours">${colours.map(([zh,en,c],i)=>`<button data-ink="${i}" aria-label="${tr(zh,en)}" title="${tr(zh,en)}" aria-pressed="${!i}" style="--swatch:${c}"></button>`).join('')}<span>${tr('蓝黑','Blue black')}</span>
       <select id="inkTool" aria-label="${tr('钢笔或印章','Pen or stamp')}"><option value="-1">${tr('钢笔','Pen')}</option>
       <optgroup label="${tr('印章','Stamps')}">${shop.stamps.map(([zh,en],i)=>`<option value="${i}">${tr(zh,en)}</option>`).join('')}</optgroup></select>
      </div>
      <div id="inkDesk">
        <div id="tryPage"></div>
        <canvas id="penSample" tabindex="0" aria-label="${tr('拖动或用方向键转动钢笔，Home 键复位','Drag or use arrow keys to rotate. Press Home to reset.')}" hidden></canvas>
      </div>
      <div class="penActions">
       <button id="penDetail" aria-pressed="false" hidden></button>
       <button id="eraseInk">${tr('重新试写','Clear ink')}</button>
       <button id="saveInk" title="${tr('把试写页保存为 PNG 图片','Download your ink test as a PNG')}">${tr('保存图片','Save PNG')}</button>
       <button id="doneInk">${tr('回到试写台','View on desk')}</button>
      </div></div>`);
   $('#tryPage').append(page);
   page.setAttribute('aria-label',tr('用手指或鼠标在纸上书写','Write here with your mouse, finger or stylus'));
   let ink=colours[shop.ink][2],last=null,id=null,detail=false;
   const preview=$('#penSample'),toggle=$('#inspectPen'),closeUp=$('#penDetail');
   function magnify(){
     closeUp.textContent=detail?tr('看整支笔','Whole pen'):tr('看笔尖','Nib close-up');
     closeUp.setAttribute('aria-pressed',String(detail));
     pen?.look(ink,detail)
   }
   const tool=$('#inkTool');
   tool.value=String(stamp);
   tool.onchange=()=>{
     stamp=Number(tool.value);
     $('#inkHint').textContent=stamp<0?writingHint:stampHint;
     page.style.cursor=stamp<0?'crosshair':'copy'
   };
   function switchTab(){
     preview.hidden=closeUp.hidden=!inspect;
     $('#tryPage').hidden=$('#eraseInk').hidden=$('#saveInk').hidden=inspect;
     toggle.setAttribute('aria-pressed',String(inspect));
     toggle.textContent=inspect?tr('试墨水','Try ink'):tr('看钢笔','Inspect pen');
     tool.hidden=inspect;
     if(inspect)$('#inkHint').textContent=penHint;else tool.onchange();
     $('#doneInk').textContent=inspect?tr('放回笔架','Put back'):tr('回到试写台','View on desk');
     if(inspect){pen??=shop.inspect(preview);magnify()}
   }
   toggle.onclick=()=>{
     inspect=!inspect;
     if(!inspect&&focus?.id!=='paper'){
       panel.close();
       panel.addEventListener('close',()=>{if(indoor())testInk()},{once:true});
       return
     }
     switchTab()
   };
   closeUp.onclick=()=>{detail=!detail;magnify()};
   for(const e of all('[data-ink]'))e.onclick=()=>{
     shop.ink=Number(e.dataset.ink);
     const [zh,en,c]=colours[shop.ink];ink=c;
     if(inspect)pen?.look(ink,detail);
     $('.inkColours span').textContent=tr(zh,en);
     for(const q of all('[data-ink]'))q.setAttribute('aria-pressed',String(e===q))
   };
   all('[data-ink]')[shop.ink].click();switchTab();
   const scale=ctx.getTransform().a;
   function point(e){
     const rect=page.getBoundingClientRect();
     return [(e.clientX-rect.left)*page.width/(rect.width*scale),(e.clientY-rect.top)*page.height/(rect.height*scale)]
   }
   function draw(e){
     if(e.pointerId!==id)return;
     const p=point(e),angle=Math.atan2(p[1]-last[1],p[0]-last[0]);
     ctx.strokeStyle=ink;ctx.lineWidth=(1.28+1.94*Math.abs(Math.sin(angle+.37)))*(.65+(e.pressure||.5)*.79);
     ctx.lineCap='round';ctx.lineJoin='round';
     ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(...p);ctx.stroke();last=p
   }
   page.onpointerdown=e=>{
     if(id!==null||e.button!==0)return;
     e.preventDefault();last=point(e);
     if(stamp>=0){
       const r=36,x=Math.max(r,Math.min(page.width/scale-r,last[0])),y=Math.max(r,Math.min(page.height/scale-r,last[1]));
       shop.mark(ctx,stamp,x,y,72,ink,Math.sin(x+y)*.128);return
     }
     id=e.pointerId;page.setPointerCapture(id);
     ctx.fillStyle=ink;ctx.beginPath();ctx.arc(last[0],last[1],1.52,0,Math.PI*2);ctx.fill();
   };
   page.onpointermove=e=>{
     const points=e.getCoalescedEvents?.();
     if(points?.length)for(const p of points)draw(p);else draw(e)
   };
   page.onlostpointercapture=page.onpointercancel=page.onpointerup=e=>{if(e.pointerId===id)id=null};
   $('#eraseInk').onclick=()=>shop.clear();
   $('#saveInk').onclick=()=>{
     const a=document.createElement('a');
     a.download='Steveston-Ink.png';a.href=page.toDataURL('image/png');a.click()
   };
   $('#doneInk').onclick=()=>panel.close();
   writing=shop
 }
 // A native dialog close is queued until the next animation frame. A fast
 // second click may already have opened the next display by then.
 function finishShopPanel(){
   if(pen){pen.dispose();pen=null}
   if(writing){writing.commit();writing=null}
   panel.classList.remove('villagePanel','scriptPanel','planPanel')
 }
 panel.addEventListener('close',()=>{if(!panel.open)finishShopPanel()});
 function action(e){
   if(!mode()||panel.open||e.repeat)return false;
   if(e.code==='KeyG'){directory();return true}
   // E is the keyboard equivalent of Shops > Enter Nikaido anywhere in Walk.
   // Only the contextual street button depends on the distance to the door.
   if(e.code==='KeyE'||(!e.code||e.code==='Unidentified')&&/^[eE]$/.test(e.key)){toggle();return true}
   if(indoor()){
     if(e.code==='KeyL'){floorPlan();return true}
     if(e.code==='KeyQ'){cycle();return true}
     if(e.code==='KeyH'){greet();return true}
     if(st.dogView&&e.code==='KeyN'){angle();return true}
     if(atPots()&&e.code==='KeyN'){teaware();return true}
     if(e.code==='KeyI'){testInk();return true}
     if(e.code==='KeyJ'){testInk(false,1);return true}
     if(e.code==='KeyT'){samples();return true}
     if(e.code==='Escape'){toggle();return true}
   }
   return false
 }
 function target(e){
   if(!mode()||st.special||enter.hidden)return '';
   const r=$('#game').getBoundingClientRect();
   return view().hitShop((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height)
 }
 function select(t){
   if(t==='door')toggle();else if(t==='dog')greet();else if(t==='pen')testInk(true);
   else if(t==='paper')testInk();else if(t==='drawer')samples();
   else if(t.startsWith('stamp-'))testInk(false,Number(t.slice(6)));
   else if(t.startsWith('case-'))visitCase(t.slice(5))
 }
 meet.onclick=greet;enter.onclick=toggle;next.onclick=cycle;map.onclick=directory;write.onclick=()=>st.dogView?angle():atPots()?teaware():atCabinet()?samples():testInk(false,focus?.id==='stamps'?1:-1);
 return {sync,indoor,closeTour,height,target,select,action,toggle,credit}
}
