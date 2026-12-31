// A slow compile or a trip through a menu isn't an indication that the GPU
// can't keep up. Judge sustained frame intervals instead, with a longer wait
// to restore detail. Only the explicit preference survives a page reload.
function trailDisplay(){
 const key='vancouver-trails.graphics',levels={auto:0,detail:0,balanced:1,smooth:2};
 let mode='auto';
 try{
   const saved=localStorage.getItem(key);
   if(Object.hasOwn(levels,saved))mode=saved
 }catch{}
 let level=levels[mode],place,previous,skip,fast,slow,n,time,upgrades,stalls;
 let lastUpgrade=-Infinity,wait=4;
 function reset(){
   previous=0;skip=4;fast=slow=n=time=upgrades=stalls=0
 }
 function newPlace(id){
   place=id;lastUpgrade=-Infinity;wait=4;reset()
 }
 reset();
 function choose(value){
   if(!Object.hasOwn(levels,value))return;
   mode=value;level=levels[value];newPlace();
   try{localStorage.setItem(key,mode)}catch{}
 }
 function step(ts,id){
   if(mode!=='auto')return false;
   if(place!==id)newPlace(id);
   const dt=ts-previous;previous=ts;
   if(skip){skip--;return false}
   if(dt<=0)return false;
   n++;time+=Math.min(250,dt);
   if(dt>(level===0?29:42))slow++;
   if(dt<19)fast++;
   // At single-digit frame rates, a long sampling window can keep the
   // controls unresponsive for a whole minute. Ignore isolated spikes.
   stalls=dt>120?stalls+1:0;
   if(stalls<4&&(time<2000||n<12))return false;
   const old=level;
   if((stalls>=4||slow>n*.55)&&level<2){
     // A device that can sustain a lighter tier but not the next tier
     // should not bounce between them every few seconds.
     wait=ts-lastUpgrade<15000?Math.min(wait*3,60):4;
     lastUpgrade=-Infinity;level++
   }else if(fast>n*.88&&level){
     if(++upgrades>=wait){lastUpgrade=ts;level--}
   }else upgrades=0;
   n=time=fast=slow=stalls=0;
   if(old===level)return false;
   reset();return true
 }
 return {choose,reset,step,get level(){return level},get mode(){return mode}}
}

// Pixel budgets apply to the 3D view only. Text and touch controls always
// use native CSS resolution. Detail preserves the original photo budget.
function trailScale(w,h,level,dpr,small,maxSize){
 const limit=small?2600000:4200000;
 const detail=Math.min(2.5,Math.max(small?1.1:1.35,dpr),Math.sqrt(limit/(w*h)),maxSize/Math.max(w,h));
 // First ease multisampling and reflection work without touching the
 // main viewport. Only the last tier trims the pixel budget. A 1080p
 // screen keeps at least one sample per CSS pixel even in Smooth.
 if(level<2)return detail;
 const scale=Math.max(1.1,Math.min(1.5,dpr));
 return Math.min(detail,scale,Math.sqrt(2400000/(w*h)))
}
