// Used only in the in-memory recording build, like direct() in film-all.
// Reconstruct each shot from controls and the elapsed time within the shot.
// No frames rely on a previous capture, so a film can resume mid-turn.
module.exports={
 duration:[24,16,9,9,11,19,20,12],
 cover:[14.49,1.55,1.31,.57,.58,13.04,3.72,4.5],
 direct:function pacificFrame(i,t){
  const g=viewer.area.journey;
  Object.assign(st,{special:false,bike:false,free:null,ride:null,watch:null,third:false,season:here().season,t:7.1+t,hr:14,pitch:.041});
  const ease=f=>{f=Math.min(1,Math.max(0,f));return f*f*(3-2*f)};
  const walk=(s,hr=14,yaw=0,pitch=.041,zoom=1)=>Object.assign(st,{s,hr,yaw,pitch,zoom});
  const start=(id,view=0)=>{
    g.enter(id,st);const r=st.ride;r.view=view;st.t=7.1;
    return r
  };
  const press=(key='Space')=>g.press(st,key);
  const play=(clock,script=[])=>{
    for(const [duration,gas=0,lift=0,right=0,action=false] of script){
      if(clock<=0)break;
      const dt=Math.min(duration,clock);
      g.step(st,dt,{gas,lift,right,brake:false,action});
      clock-=dt;st.t+=dt
    }
    if(clock>1e-6){
      g.step(st,clock,{gas:0,lift:0,right:0,action:false,brake:false});st.t+=clock
    }
    st.eventTime=st.ride.t
  };
  const run=(t,right=0)=>play(t,[[1000,1,0,right]]);
  if(i===20){
    // Start alongside the floats, climb, bank across the five sails, then
    // cut to the playable landing practice and flare above Burrard Inlet.
    if(t<2.5){walk(t*.51,14,.072-.125*ease(t/2.5),.046,1+.061*ease(t/2.5));return}
    const approach=t>=19;
    const r=start('flight',t<8?0:t<10.5?3:t<14?1:0);
    if(approach){
      press('KeyL');play(10.11+t-19,[[7,0,-1],[3],[.51,-1]]);
    }else{
      const time=t<8?4.319+t-2.5:t<10.5?10.89+t-8:t<14?26.37+t-10.5:29.87+t-14;
      play(time,[[7,1],[5,1,1],[8,1,1,1],[11.57,0,0,1],[3],[9,0,0,1]]);
      if(t>=14)st.pitch=-.125-.11*ease((t-14)/4.67);
    }
    if(approach&&t>23.5&&!r.landed)throw Error('Did not complete the water landing')
  }
  if(i===21){
    if(t<2.5)walk(2+t*1.1,14,-.091+.172*ease(t/2.5),.061,1.03);
    else if(t<5){start('ship',2);play(t-2.5);st.yaw=-.048+.086*ease((t-2.5)/2.5);st.zoom=1.04+.069*ease((t-2.5)/2.5)}
    else if(t<8){start('ship',1);run((t-5)*.472);st.yaw=.074-.187*ease((t-5)/3)}
    else if(t<11){
      start('ship');press();run((t-8)*.634);
      st.yaw=-.087+.274*ease((t-8)/3)
    }else if(t<13.5){
      start('ship');press();press('KeyC');play(t-11);
      st.yaw=.119-.216*ease((t-11)/2.5);st.zoom=1.085+.116*ease((t-11)/2.5)
    }else walk(1.73+(t-13.5)*1.017,21.43,.068-.119*ease((t-13.5)/2.5),.057,1.054)
  }
  if(i===22){
    if(t<2.75)walk(1.368*t,19.59,.059-.119*ease(t/2.75),.042,1.018);
    else if(t<4.75){walk(102+4.51*(t-2.75),19.52,-.083,.046);st.bike=true}
    else if(t<7.25){start('taxi');run(7.38+t-4.75);st.hr=18.06}
    else{start('lab');press();play(.225+t-7.25,[[.767,0,0,1]]);st.yaw=.071-.129*ease((t-7.25)/1.75)}
  }
  if(i===23){
    if(t<2.5)walk(.31+t,17.74,-.138+.226*ease(t/2.5));
    else if(t<5.25){start('volley');press();play(t-2.5)}
    else if(t<7.5){start('swim',2);run(11+t-5.25)}
    else{start('rest');play(t-7.5,[[1.5,0,0,1]])}
  }
  if(i===24){
    if(t<2.5)walk(t*1.297,15.51,-.059+.12*ease(t/2.5),.073);
    else if(t<4.25)walk(207.68+1.48*(t-2.5),15.51,.021-.042*ease((t-2.5)/1.75),.037);
    else if(t<6.5){start('dome');run(4.27+t-4.25)}
    else if(t<8.5){start('dome');press();press();play(.53+t-6.5)}
    else{start('fountain');press();play(2.179+t-8.5,[[13,0,0,1]]);st.hr=19.79}
  }
  if(i===25){
    // Two checkpoints from a successful southbound crossing. Continue the
    // same flight with the route director and the regular 90 Hz integrator.
    if(t<5){
      const first=t<2.5,r=start('flight');
      press('IslandFlight');
      Object.assign(r,{air:true,flown:true},first?
        {x:6167.97472,z:-40879.27809,a:2.86328,y:862.99245,power:.921892,speed:54.09987,pitch:-.009823,vy:-.03637,bank:-.420876}:
        {x:-1725.813,z:-602.3837,a:1.771614,y:49.65145,power:.182409,speed:29.89531,pitch:-.050858,vy:-2.13495,bank:0});
      Object.assign(r.service,{from:'coal',to:'victoria',leg:first?10:15,total:115502.23,assist:false});
      play(.012);press('KeyG');play(first?t:t-2.5);
      st.pitch=first?-.15+.013*ease(t/2.5):.017;
      return
    }
    t-=5;
    if(t<2.25){walk(.34+t*1.16,14.17,-.045+.122*ease(t/2.25));return}
    const r=start('whales');
    if(t<4.25){run(9.38+t-2.25);return}
    press();
    if(t<6.25){play(t-4.25);return}
    press();
    if(t<9.5){play(t-6.25);return}
    press();r.clock=.463;play(t-9.5)
  }
  if(i===26){
    const road=(s,speed,time,view=0,id='drive')=>{
      const r=start(id);r.startRoad=s;press('RoadTrip');
      r.speed=speed;r.view=view;press('KeyG');play(time+.01)
    };
    if(t<2.5)road(16,12.7,t);
    else if(t<5.5)road(4144,18.4,t-2.5);
    else if(t<8)road(4237,18.4,t-5.5,1);
    else if(t<10.75){start('drive');run(58.22+t-8);st.hr=15.125}
    else if(t<13){start('rv');run(12.13+t-10.75)}
    else if(t<15.5){
      start('rv');run(14.765);press();play(t-13);
      st.hr=17.49;st.yaw=-.168+.302*ease((t-13)/2.5)
    }else if(t<17.75)road(43931,23,t-15.5,1,'rv');
    else road(120819,12.7,t-17.75,0,'rv')
  }
  if(i===27){
    if(t<2.25)walk(t*1.356,15.4,-.036+.085*ease(t/2.25),.063);
    else if(t<5.5){const r=start('crossing');r.s=2015;play(t-2.25);st.yaw=-.026+.062*ease((t-2.25)/3.25)}
    else if(t<8.5){start('ski');play(7.11+t-5.5,[[8.21,1],[.25,1,0,-1],[.77,1],[.37,1,0,1],[1.09,1]])}
    else if(t<10.75){start('bikepark');run(7.285+t-8.5)}
    else walk(16+(t-10.75)*.893,19.955,-.049+.083*ease((t-10.75)/1.25))
  }
 }
}

