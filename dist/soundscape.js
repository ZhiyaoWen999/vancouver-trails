// Stereo environmental audio. All input is generated locally from noise, contact
// impulses and changing resonances. No remote assets or music. Times are seconds.
// The game and preview share exactly the same graph, with a real-time or offline clock.
export function createSoundscape(ctx,destination){
 const {PI,sin,cos,abs,exp,max,min,sqrt,floor}=Math,rate=ctx.sampleRate;
 let seed=0x33fae53;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const range=(a,b)=>a+(b-a)*random(),cl=x=>Math.min(1,Math.max(0,x));
 const gain=(val,target)=>{let g=ctx.createGain();g.gain.value=val;g.connect(target);return g};
 const pan=(p,target)=>{let g=ctx.createStereoPanner();g.pan.value=p;g.connect(target);return g};
 const band=(f,q,target,type='bandpass')=>{
   let b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(target);return b
 };
 const master=gain(0,destination);
 const limiter=ctx.createDynamicsCompressor();
 limiter.threshold.value=-13;limiter.ratio.value=5;limiter.knee.value=7;limiter.attack.value=.003;limiter.release.value=.16;
 limiter.connect(master);
 const room=band(38,-3,limiter,'highpass'),dry=gain(1,room),send=gain(.13,room);
 // A short, dark reflection makes small sounds carry farther in the ravine.
 for(const [lag,side,strength] of [[.056,-.54,.74],[.094,.61,.59],[.143,.29,.27]]){
   let echo=ctx.createDelay(.25);echo.delayTime.value=lag;
   dry.connect(echo);echo.connect(band(2670,-4,pan(side,gain(strength,send)),'lowpass'))
 }
 const white=ctx.createBuffer(1,Math.ceil(rate*7.9),rate),noise=white.getChannelData(0);
 for(let i=0;i<noise.length;i++)noise[i]=2*random()-1;
 // A band-pass filter fed with uniform noise, scaled to about 1 RMS per band
 // before its level control. Independent phase offsets prevent coherent combing.
 const norm=(f,q)=>sqrt(3*(1+2*q/max(.001,sin(2*PI*f/rate))));
 function source(out,speed,start,life=0){
   let n=ctx.createBufferSource();n.buffer=white;n.playbackRate.value=speed;n.loop=true;
   n.connect(out);n.start(start,range(0,white.duration));if(life)n.stop(start+life);return n
 }
 const beds=[];
 function bed(f,q,stereoWidth=0){
   const volume=gain(0,room),pos=pan(0,volume),filters=[];
   for(let i of stereoWidth?[-1,1]:[0]){
     const freq=f*(1+i*.034);
     let output=i?pan(i*stereoWidth,gain(.73,pos)):pos;
     let b=band(freq,q,gain(norm(freq,q),output));
     source(b,range(.916,1.021),0);filters.push(b)
   }
   function mod(amp,p,t,fade=.16,pitch=1){
     volume.gain.setTargetAtTime(amp,t,fade);pos.pan.setTargetAtTime(max(-.98,min(.98,p)),t,.154);
     if(pitch!==1)for(let b of filters)b.frequency.setTargetAtTime(f*pitch,t,.089)
   }
   beds.push(mod);return mod;
 }
 const rumble=bed(101,1.05,.62),gust=bed(322,.84,.91),tree=bed(1580,.81,.84),
   leaf=bed(3570,1.11,.93),roll=bed(215,.81,.77),wash=bed(720,.68,.92),
   foam=bed(2450,.57,.88),brook=bed(1240,.9,.69),mist=bed(4170,.84,.79),
   traffic=bed(170,1.38,.86),rain=bed(2630,.54,.9),drizzle=bed(5980,.84,.88),
   motor=bed(83,8.5),gear=bed(271,6.3),engine=bed(547,1.9,.75);
 // Short band-limited transients. The second resonator shifts as a surface
 // yields under load. Everything is finite and sources stop after the tail.
 function burst(t,d,f,q,a,p,attack=.004,end=f,tail=.009){
   const vol=gain(0,pan(p,dry)),b=band(f,q,vol);
   if(f!==end){b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(end,t+d)}
   const peak=max(.000001,a*norm(f,q));
   vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(peak,t+min(attack,d*.54));
   vol.gain.exponentialRampToValueAtTime(peak*tail,t+d);vol.gain.linearRampToValueAtTime(0,t+d+.012);
   source(b,1,t,d+.016)
 }
 // Slightly asymmetrical heel, sole, toe and loose debris. No fixed audio loop.
 let foot=-1;
 function step(t,kind,wet){
   const h=range(.88,1.13),p=(foot=-foot)*range(.105,.22);
   const solid=kind==='rock'||kind==='paving',board=kind==='wood',snow=kind==='snow',sand=kind==='sand';
   let weight=range(.81,1.04)*(snow?.68:sand?.76:kind==='carpet'?.46:1);
   burst(t,.153,161*h,1.28,.049*weight,p,.007,91*h);
   burst(t+range(.038,.061),.106,297*h,.86,.026*weight,p,.012,161*h);
   if(kind==='carpet'){
     burst(t+.012,.126,411*h,.71,.006,p,.015,169*h);
     return
   }
   if(board){
     burst(t+.002,.13,328*h,7,.043*weight,p,.003,286*h);
     burst(t+.022,.194,146*h,10,.032*weight,p,.002,119*h);
     burst(t+.075,.066,1220*h,2,.014,p,.003,745*h);
     if(random()<.28)burst(t+.106,.29,644*h,11,.009,p,.036,986*h);
   }else if(solid){
     burst(t,.075,806*h,1.46,.032*weight,p,.003,421);
     burst(t+.044,.129,1920*h,.61,.0085,p,.018,1001);
   }else{
     const sharp=snow?3400:sand?2580:1690;
     burst(t+.017,snow?.29:.235,sharp*h,.69,snow?.0245:.014,p,.043,560,.035);
     burst(t+.115,.137,945*h,.95,snow?.032:.017,p,.037,snow?2120:505);
   }
   const count=board?2:solid?4:snow?17:sand?12:10;
   for(let i=0;i<count;i++){
     const freq=range(850,5100);
     burst(t+.018+random()**1.4*(solid?.1:.192),range(.014,.044),freq,range(.9,3.9),range(.003,.012)*(sand?.53:1),p,.001,freq*.53)
   }
   if(wet&&!snow){
     burst(t+.012,.176,1880,.83,.013,p,.023,3180);
     for(let j=0;j<4;j++)drop(t+range(.047,.21),p+range(-.18,.18),.009)
   }
 }
 function drop(t,p,v){
   let f=range(660,2460);
   burst(t,range(.032,.082),f,range(6,12),v,p,.001,f*range(1.12,1.7));
   // Very short rising bubble resonance as air escapes the surface.
   const bubble=ctx.createOscillator(),vol=gain(0,pan(p,dry)),dur=range(.019,.049);
   const hz=f*range(.46,1.04);
   bubble.frequency.setValueAtTime(hz,t);bubble.frequency.exponentialRampToValueAtTime(hz*range(1.15,1.66),t+dur);
   vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(v*1.86,t+.0017);vol.gain.exponentialRampToValueAtTime(.00001,t+dur);
   bubble.connect(vol);bubble.start(t);bubble.stop(t+dur+.002)
 }
 function paddle(t,p){
   burst(t,.53,427,.93,.041,p,.051,210,.027);
   burst(t+.043,.664,1670,.58,.024,p,.11,2240,.015);
   for(let i=0;i<17;i++)drop(t+range(.083,.794),p*.84+range(-.16,.16),range(.009,.022));
   burst(t+.31,.249,731,.84,.014,-p,.03,960)
 }
 // Distant calls, with continuous, irregular frequency sweeps and breath noise.
 function call(t,shore){
   const side=range(-.79,.79),n=shore?1:2+floor(3*random()),scale=range(.84,1.15);
   for(let j=0;j<n;j++){
     let d=shore?range(.4,.72):range(.073,.137),start=shore?716:range(2190,3770);
     let amp=shore?.015:.009, vol=gain(0,pan(side,dry)),osc=ctx.createOscillator();
     let f=start*scale,dir=random()<.62?1:-1;osc.type='sine';
     let curve=new Float32Array(48);
     for(let k=0;k<48;k++){
       let u=k/47;
       curve[k]=f*(shore?1+.59*sin(PI*u**.66)-.23*u+.017*sin(56*u):1+.14*sin(PI*u)+.29*u*dir+.027*sin(14*u))
     }
     osc.frequency.setValueCurveAtTime(curve,t,d);osc.connect(vol);osc.start(t);osc.stop(t+d+.013);
     vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(amp,t+.19*d);
     vol.gain.linearRampToValueAtTime(amp*.68,t+.46*d);vol.gain.exponentialRampToValueAtTime(.00001,t+d);
     burst(t,d,f*1.63,3,amp*.38,side,d*.11,f*1.32);
     t+=d+range(.037,.141)
   }
 }
 // Index order follows places.js. Columns: wind, foliage, breakers, lapping,
 // stream, distant traffic, bearing relative to the initial viewpoint.
 const mix=[
  [.55,.49,.79,.61,0,.49,1.14], [.28,.87,0,0,1,0,-.22],
  [.5,.81,.13,.86,.09,.06,.24], [.81,.81,0,0,0,.05,.29],
  [.91,.54,0,0,0,.12,-.08], [.75,.46,1,.43,0,.035,.37],
  [.5,.18,.64,.61,0,.57,-.95], [.42,.1,.11,.77,0,.71,.76],
  [.39,.76,0,.63,.61,0,.23], [.56,.41,0,.64,.085,0,-.16],
  [.93,.22,0,.18,0,0,-.42], [.6,.62,.58,.42,0,.03,-.62],
  [.44,.78,0,.22,1.0,0,.08], [.86,.42,.25,.35,0,.08,-.55],
  [.88,.18,0,.26,.12,0,-.15], [.32,.91,0,.3,.82,0,.28],
  [.5,.08,.19,.86,0,.46,.38],
  [.6,.04,.13,.95,0,.55,.19],
  [.41,.97,0,.58,.21,0,.48],
  [.274,.078,0,0,0,1.124,-.37],
  [.62,.06,.13,.77,0,.56,-.25], [.58,.058,.19,.67,0,.62,.33],
  [.5,.09,.1,.49,0,.94,-.36], [.64,.19,.81,.52,0,.31,.46],
  [.49,.84,0,.11,.27,.18,-.21], [.69,.1,.24,.88,0,.47,.32],
  [.68,.65,.22,.21,.26,.56,.28], [.67,.57,.01,.05,.1,.32,-.31]
 ];
 let at=-1,prevAction=false,inside=false,drawer=false,last=-1,nextStep=0,nextCall=0,nextDrop=0,nextLick=0,
  nextClick=0,nextBoom=0,blade=-1,lastPaddle=-1,lastContact=null,lastVolume=-1,trolleyOpen=false,wasMoving=false,kind='paving',steps=0,strokes=0;
 function update(s,t=ctx.currentTime){
   const loc=s.site||0,action=!!s.special,u=cl((s.s||0)/(s.length||1)),yaw=s.yaw||0,
     active=s.active!==false,vol=active?cl(s.volume??.7):0,night=s.night||0,windy=s.weather===2,
     cold=s.weather===3||s.season===3&&!windy,raining=s.weather===2,
     clock=s.eventTime??t,move=!!(active&&(s.motion&&!action&&!s.canoe||s.ride?.walking)),newScene=loc!==at||action!==prevAction;
   if(vol!==lastVolume){
     master.gain.setTargetAtTime(vol*1.62,t,vol===0?.019:.045);
     lastVolume=vol
   }
   if(!active){wasMoving=false;lastContact=s.canoe?.contacts?.[0]?.t??null;return}
   const entering=loc===16&&!!s.indoors;
   const open=entering&&!!s.drawer;
   if(open!==drawer){
     if(entering&&inside&&!newScene){
       // Wooden runners with a brief rattle of the brass pull and a stop.
       const p=open?-.13:.04;
       burst(t,.176,352,.81,.018,p,.023,197,.034);
       burst(t+.047,.145,735,1.34,.009,p,.036,548,.024);
       burst(t+.014,.087,1741,13,.005,p,.002,1643);
       burst(t+.188,.092,open?176:127,4.17,.019,p,.002,93);
       burst(t+.196,.076,744,4.91,.008,p,.001,595)
     }
     drawer=open
   }
   if(inside!==entering){
     if(!newScene){
       // A spring-loaded door bell. Its rim has two short inharmonic
       // resonances, followed by a much softer strike as the leaf closes.
       const a=entering?.026:.014;
       burst(t,.087,315,3.6,a,-.24,.003,148);
       for(let [f,level] of [[1318,1],[2079,.49],[2975,.17]]){
         burst(t+.056,.51,f,141,a*level,.31,.004,f*.992,.021);
         burst(t+.216,.34,f*.997,132,a*.39*level,.25,.004,f,.023)
       }
     }
     inside=entering
   }
   if(newScene){
     nextCall=t+range(1.33,3.9);nextStep=t;nextLick=t+.18;nextDrop=t;nextClick=t+.22;nextBoom=t+.55;
     lastPaddle=-1;at=loc;prevAction=action;wasMoving=false;
     send.gain.setTargetAtTime(loc===1?.285:loc===7?.16:loc===2||loc===3?.122:.053,t,.32)
   }
   if(!newScene&&move===wasMoving&&t-last<.039)return;
   last=t;
   let [air,woods,surf,lake,run,city,direction]=mix[loc];
   const lounge=s.ride?.lounge;
   if(lounge){air*=.094;lake*=.112;surf*=.059;city*=.19;woods=0}
   if(loc===16){
     const west=s.free?s.free[0]<-78:false;
     const shore=inside?.035:action?1:s.free?cl((s.free[2]+(west?37:12))/32):cl((u-.402)*3.75);
     air*=inside?.073:1;lake*=shore;surf*=shore;city*=inside?.21:1;woods*=inside?.02:1
   }
   if(loc===18){
     const shore=s.canoe?1:action?(s.hr<11?1:0):cl((u-.61)*2.61);
     lake=.045+.91*shore;woods=.94-.63*shore;run=.09+.24*(1-shore);
     air=.27+.25*shore;
     if(s.canoe){woods*=.72;lake+=.15*abs(s.canoe.speed)}
   }
   const storm=windy?1.21:s.weather===3?1.12:s.weather===1?.72:1;
   const exposure=1-cos(PI*u)*.19;
   if(loc===1)run*=action?1.21:.44+.56*sin(u*PI);
   if(loc===2){if(action){lake=1.27;woods=.081;surf=.28}else{woods*=1.17-u;lake*=.095+.23*u}}
   if(loc===5){surf*=.36+.67*u;lake*=u;woods*=1.21-u}
   if(loc===6){surf*=.56+.49*u;lake*=.45+.53*u}
   if(loc===8||loc===9){lake*=action?1.2:.22+u;run*=1.02-.51*u;woods*=1.12-.9*u}
   if(loc===7&&action){lake=1.3;city*=.63}
   if(loc===0&&s.free){
     let distance=Math.max(0,s.inland||0);surf*=1/(1+distance*.12);lake*=1/(1+distance*.24);woods*=1+.74*cl(distance*.14)
   }
   let breeze=(.86+.174*sin(.71*t+.3*sin(.33*t))+.21*sin(1.38*t-.67))*air*exposure*storm,
       rustle=(.66+.141*sin(t*2.16)+.18*cos(t*1.35-.12)+.24*breeze)*woods*(cold?.66:1)*(1-.23*night),
       p=.58*sin(direction-yaw),rise=.49+.31*sin(1.438*t+.67*sin(.47*t))+.18*sin(2.41*t+.91),
       crest=.54*rise+.72*rise**3,swash=surf*(.34+.87*crest)*storm,lap=lake*(.7+.23*sin(t*2.7)+.13*cos(t*3.9)),
       rush=run*(.955+.05*sin(2.8*t)),rainfall=(raining?(inside||lounge?.138:1):0)*(.981+.088*cos(t*.77));
   rumble(.023*breeze+.0035,.27*sin(.47*t-yaw),t,.29);
   gust(.0185*breeze,.41*sin(.64*t-yaw),t,.22);
   tree(.0094*rustle,-.48*sin(1.35+yaw),t,.17);
   leaf(.0048*rustle*(.85+.21*sin(4.58*t)),-.42*sin(2.02+yaw),t,.13);
   roll(.021*swash+.012*lap+.012*rush,p*.64,t,.235);
   wash(.023*swash+.008*lap+.007*rush,p,t,.136);
   foam(.0136*swash+.0037*lap,p+.075*sin(1.62*t),t,.083);
   brook(.029*rush+.006*lap,p*.82,t,.196);
   mist(.0102*rush,p*.66,t,.166);
   traffic(.018*city*(.83+.238*cos(.843*t))*(1-.6*night),-.29*sin(.46+yaw),t,.39);
   rain(.0178*rainfall+.0021*(s.weather===3&&!inside&&!lounge?1:0),0,t,.22);
   drizzle(.009*rainfall*(.91+.09*sin(t*3.31)),.1,t,.18);
   // Tug, gondola drive, ferry and seaplane: different engine spectra and pass-by speeds.
   const fly=(clock+(action?0:7))%24,pass=exp(-((fly-10)**2)/35);
   let engineLevel=0,pitch=.88,motorPan=p,motorType=.51;
   if(loc===0){engineLevel=action?.83:.31;pitch=.83+.027*sin(2.7*t);motorPan=.53*sin(.9-yaw-.009*clock)}
   if(loc===3){engineLevel=action?.61:.13*u;pitch=1.42+.033*cos(2.41*t);motorType=1.16}
   if(loc===6){engineLevel=(action?.65:.36)*(.51+pass);pitch=1.64-.19*Math.tanh((fly-10)*.62);motorPan=action?p:.81*sin(.162*(fly-10)-yaw);motorType=1.31}
   if(loc===7){engineLevel=action?1:.23;pitch=1.16+.029*sin(1.6*t);motorType=.63}
   if(loc===19&&s.trolley){
     const {speed,near,pan,door}=s.trolley;
     const v=cl(speed/9),open=door>.24;
     engineLevel=near*(.19+.56*v);
     pitch=.67+.88*v;motorType=1.29;motorPan=.81*pan;
     if(open!==trolleyOpen&&!newScene&&near>.16){
       // Air pressure followed by the mechanical stop of a folding door.
       burst(t,.387,1383,.77,near*.021,pan,.059,679,.061);
       burst(t+.469,.116,186,1.83,near*.025,pan,.016,81)
     }
     trolleyOpen=open
   }else trolleyOpen=false;
   if(s.ride){
     const r=s.ride,speed=cl((r.speed||0)/32);motorPan=0;
     if(r.id==='flight'){
       engineLevel=.34+.78*r.power;pitch=.74+1.39*r.power+.02*sin(t*1.4);motorType=1.37
     }else if(r.id==='ship'){
       engineLevel=lounge?.037:.101;pitch=.591;motorType=.25
     }else if(['taxi','whales','drive','rv'].includes(r.id)){
       engineLevel=.21+.57*speed;pitch=.67+.84*speed;motorType=.71
     }else if((r.id==='gondola'||r.id==='crossing')){engineLevel=.12+.17*speed;pitch=1.51}
   }
   motor(.022*engineLevel,motorPan,t,.26,pitch);
   gear(.0112*engineLevel*motorType*(1+.137*sin(t*7.1)),motorPan,t,.16,.84*pitch);
   engine(.0087*engineLevel*motorType,motorPan,t,.17,pitch);
   if(move&&(!wasMoving||t>=nextStep)){
     const biking=!!(s.bike&&[0,6,7,22,23].includes(loc));
     if(biking){
       const pBike=range(-.08,.08);
       burst(t+.002,.042,range(3100,3800),9,.014,pBike,.001,2650);
       burst(t+.004,.095,215,1.4,.012,pBike,.008,165);
       if(raining){
         burst(t,.14,1950,.8,.014,pBike,.01,2800);
         drop(t+range(.02,.08),range(-.2,.2),.008)
       }
       nextStep=t+range(.12,.17)/max(.9,min(1.6,(s.pace||1)**.2))
     }else{
       kind=inside?'wood':cold?'snow':loc===16&&((s.free&&s.free[2]<-18)||(!s.free&&u<.604))?'paving':loc===1||loc===7||loc===16||loc===17?'wood':loc===6&&(s.free||u>.89)?'sand':loc===0||loc===6||loc===4?'paving':
         (loc===2&&u>.42)||loc===5||((loc===8||loc===9)&&u>.81)?'rock':'dirt';
       if((loc===19||loc===21||loc===22||loc===26||loc===27)&&!cold)kind='paving';
       if(loc===0&&s.inland>4.6&&!cold)kind='dirt';
       if(!cold&&loc===23)kind='sand';
       if(!cold&&loc===20)kind='wood';
       if(s.ride?.id==='ship')kind=lounge?'carpet':'wood';
       step(t+.003,kind,raining&&!inside);steps++;
       nextStep=t+.524/max(.9,min(1.73,(s.pace||1)**.23))+range(-.019,.021)
     }
   }
   if(loc===6&&night>.22&&t>=nextBoom){
     const fp=range(-.35,.35)*cos(yaw);
     burst(t,.46,68,2.2,.058*night,fp,.008,34,.012);
     burst(t+.06,.34,1150,1.2,.018*night,fp,.02,480,.02);
     for(let k=0;k<4;k++)burst(t+.14+k*range(.04,.09),.035,range(2400,4800),2.4,.011*night,fp+range(-.2,.2),.002,1600);
     nextBoom=t+1.2
   }
   wasMoving=move;
   const hit=s.canoe?.contacts?.[0];
   if(loc===18&&hit&&hit.t!==lastContact&&s.canoe.clock-hit.t<.2){
     const pan=hit.side*.68*cos(yaw);
     if(hit.catch){
       paddle(t+.005,pan);strokes++
     }else for(let i=0;i<5;i++)drop(t+range(.01,.18),pan,range(.005,.011))
   }
   lastContact=hit?.t??null;
   if(action&&loc===2){
     const hand=floor(clock*2.9/PI-.5);
     if(hand!==lastPaddle){blade=hand%2===0?-1:1;paddle(t+.005,blade*.66*cos(yaw));lastPaddle=hand;strokes++}
   }
   if(action&&loc===3&&t>=nextClick){
     for(let j=0;j<2;j++){
       burst(t+j*.111,.149,241,3.8,.024,p,.003,163);
       burst(t+j*.111,.186,1552,9.1,.007,p,.002,1218)
     }
     nextClick=t+range(2.27,3.18)
   }
   if(t>=nextDrop&&rainfall>0){
     for(let j=0;j<5;j++){
       const a=t+range(0,.18),b=range(-.95,.95);
       burst(a,range(.012,.053),range(2000,5800),1.6,range(.003,.012)*rainfall,b,.001,1180);
       if(j===1)drop(a,b,.0076*rainfall)
     }
     nextDrop=t+.174
   }
   if(t>=nextLick&&(lake>.22||run>.3)){
     let a=max(lake,run),b=.75*p+range(-.38,.38);
     burst(t,.39,range(300,680),1.1,.016*a,b,.045,1277);
     for(let k=0;k<6;k++)drop(t+range(.03,.35),b,range(.007,.022)*a);
     nextLick=t+range(.35,1.45)/(a+.25)
   }
   if(t>=nextCall&&night<.32&&!windy&&!cold&&!inside){
     call(t,[0,5,6,7,16].includes(loc));nextCall=t+range(6.9,18.7)*(woods>.6?.71:1)
   }
 }
 return {update,get stats(){return {site:at,kind,steps,strokes,channels:beds.length}}}
}
