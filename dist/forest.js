// Procedural coastal woodland. Positions for the overstorey are DSM crown
// candidates. Individual branches, saplings and understorey are illustrative.
export function stanleyForest(world,U,{T,Batch,GLSL,worldVert,tex,survey,outer,stand,bankFloor}){
  const {sin,cos,min,max,PI}=Math;
  let state=11991;
  const r=(lo=0,hi=1)=>lo+(hi-lo)*((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(r(0,a.length))];
  const tint=(c,k=1)=>typeof c==='number'?[c>>16,c>>8&255,c&255].map(f=>f*k/255):c.map(f=>f*k);
  const wood=new Batch(), leaves=new Batch(), herbs=new Batch();

  // A high-resolution cutout atlas shared by the entire stand. Draw each
  // spray from the stalk to the tip. Green channel stores leaf highlights.
  const atlas=tex(2048,c=>{
    c.scale(2,2);
    c.lineCap='round';
    const tone=n=>'rgb('+Math.floor(n)+','+Math.floor(n)+','+Math.floor(n)+')';
    function stroke(x,y,X,Y,w,n){
      c.lineWidth=w;c.strokeStyle=tone(n);c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    }
    function lance(x,y,X,Y,w,n){
      const a=Math.atan2(Y-y,X-x),u=sin(a)*w,v=-cos(a)*w;
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+u,y+v,X+u,Y+v,X,Y);
      c.bezierCurveTo(X-u,Y-v,x-u,y-v,x,y);
      c.fillStyle=tone(n);c.fill();
      stroke(x,y,x+.84*(X-x),y+.84*(Y-y),max(.7,w*.075),min(255,n*1.34));
    }
    for(let i=0;i<4;i++){
      c.save();c.translate((i%2)*512+256,i<2?1016:504);c.scale(1,-1);
      c.beginPath();c.rect(-251,-4,502,504);c.clip();
      if(i<2){
        // Forked twigs, sparser on red cedar than on Douglas fir.
        function spray(x,y,l,a,level,light){
          const X=x+cos(a)*l,Y=y+sin(a)*l;
          stroke(x,y,X,Y,[2.6,5,7][level],light*.69);
          const n=[10,7,15][level];
          for(let j=1;j<=n;j++)for(const s of [-1,1]){
            const t=(j-r(0,.58))/n, bx=x+(X-x)*t,by=y+(Y-y)*t;
            const angle=a+s*r(.48,1.25),k=light*r(.73,1.19);
            if(level>0){
              if(i&&r()<.095)continue;
              const len=l*(level===2?.435:.46)*r(.65,1.14)*(1-.81*t);
              spray(bx,by,len,angle,level-1,k);
            }else{
              const len=r(7,19)*(1.15-.55*t);
              stroke(bx,by,bx+len*cos(angle),by+len*sin(angle),i?4.7:2.9,k*(1+t*.28));
            }
          }
        }
        spray(0,0,474,PI/2,2,183);
      }else if(i===2){
        stroke(0,0,0,473,5,196);
        for(let j=0;j<27;j++)for(const s of [-1,1]){
          const t=j/27,y=32+t*425+r(-4,4);
          const l=(.4+.75*sin((.22+.78*t)*PI))*(1-.5*t)*r(166,210);
          lance(0,y,s*l,y+(.32+.4*t)*l,12*(1-.47*t),r(112,222));
        }
        lance(0,442,1,495,10,209);
      }else{
        stroke(0,0,0,448,6,112);
        for(let j=0;j<9;j++){
          const s=j%2?1:-1,y=34+j*40,w=r(148,232)*(1-j*.05);
          lance(0,y,s*w,y+r(49,133),r(39,70),r(97,225));
        }
        lance(0,356,11,497,54,211);
      }
      c.restore();
    }
  });
  atlas.anisotropy=8;

  // Along-branch strips support both the downward bow and raised new growth.
  // A second, tilted spray breaks the silhouette when seen from below.
  function sprayStrip(tile,steps,color,point){
    let prev;
    for(let i=0;i<=steps;i++){
      const u=i/steps,k=tint(color,.48+.8*u);
      const j=leaves.point(point(u,-1),k,tile+.006,u);
      leaves.point(point(u,1),k,tile+.994,u);
      if(i)leaves.ix.push(prev,prev+1,j,prev+1,j+1,j);
      prev=j;
    }
  }
  function tree(x,y,z,h,detailed,sapling=false){
    const cedar=r()<.43;
    const base=pick(cedar?[0x28533c,0x42663e,0x3f6037]:[0x365d42,0x335747,0x2c553b,0x536a36]);
    const dx=outer(-z)-x;
    const lean=r(-.034,.043)*h,tilt=r(-.041,.041)*h;
    const radius=min(.75,h*r(.011,.019)),theta=r(0,6.28);
    const width=min(sapling?2:7.6,h*r(.178,.261));
    const bark=pick([0x6a5240,0x725646,0x634c3c,0x54443a]);
    const center=t=>[x+t*lean,y+h*t,z+t*tilt];
    const n=detailed?11:5;
    let last;
    for(const t of detailed?[-.052,0,.05,.38,.8,1]:[-.06,.74,1]){
      const [X,Y,Z]=center(t),idx=wood.vertices.length/3;
      for(let i=0;i<n;i++){
        const a=theta+2*PI*i/n;
        const width=radius*(1-.96*t)*(1+.088*cos(a*3)+max(0,1-t*16)*(.35+.2*cos(5*a)));
        const color=tint(bark,(.81+.19*cos(a+.47))*(t<=0?.56:1));
        wood.point([X+width*cos(a),Y,Z+width*sin(a)],color);
        if(last!==undefined){
          const k=(i+1)%n;
          wood.ix.push(last+i,last+k,idx+i,last+k,idx+k,idx+i);
        }
      }
      last=idx;
    }
    if(detailed&&!sapling){
      for(let j=0;j<7;j++){
        const a=theta+j*2.4,l=min(dx-4.13,radius*r(2.1,4.9));
        const X=x+l*cos(a),Z=z+l*sin(a);
        wood.rod([x,y+radius*1.68,z],[X,bankFloor(X,-Z)-.12,Z],radius*.57,tint(bark,.71),.065,5);
      }
    }
    const start=sapling?.082:r(.13,.29);
    const count=detailed?(sapling?39:107):42;
    for(let i=0;i<count;i++){
      const t=start+(1-start)*(i+r(0,.88))/count;
      const [X,Y,Z]=center(t),a=theta+i*2.39996+r(-.34,.34),cs=cos(a),sn=sin(a);
      const l=min(Y-y<4?max(.51,dx-2.85):dx+.08,width*r(.71,1.21)*Math.pow(1-t,.75)+.11);
      const w=l*r(.32,.55),droop=r(.04,cedar?.49:.31),lift=t*.38+r(-.21,.21);
      const light=(.73+.31*t+.23*cos(a+.47))*r(.81,1.22);
      const color=tint(base,light);
      const bend=r(-.19,.19);
      const along=(u,v=0,k=0)=>{
        const dist=l*u,side=w*v+dist*bend*u;
        return [X+dist*cs-side*sn,Y+dist*(lift-droop*(2-u))+w*k,Z+dist*sn+side*cs];
      };
      const tile=cedar?1:0;
      const twist=r(-.49,.49);
      sprayStrip(tile,detailed?3:1,color,(u,s)=>along(u,s,s*(twist+u*.22)));
      sprayStrip(tile,detailed?2:1,tint(color,.87),(u,s)=>along(u,s*.24,s*.76-(cedar?.22:.02)));
      if(detailed&&i%3===0&&t<.68){
        wood.rod([X,Y,Z],along(.73),min(.064,radius*.16),tint(bark,.69),.012,4);
      }
    }
  }
  for(const [x,t,h] of survey.trees){
    const dx=outer(t)-x,y=stand(x,t);
    if(!Number.isFinite(y)||dx<4.7||dx>127||t>287||t< -114)continue;
    tree(x,y-.13,-t,h,dx<29&&t> -33&&t<222);
  }
  for(let i=0;i<47;i++){
    const t=r(-14,190),x=outer(t)-r(5.25,11.4);
    tree(x,bankFloor(x,t)-.15,-t,r(2.3,6.6),true,true);
  }
  // Clumps of sword ferns and salal rather than a continuous hedge.
  for(let i=0;i<1280;i++){
    const t=r(-14,196),dx=i<760?r(4.22,5.91):r(5.77,12.8);
    const x=outer(t)-dx,y=bankFloor(x,t)-.11;
    const salal=r()<.32;
    const k=r(.38,1.07)*(.9+.21*sin(t*1.17+dx)+.18*sin(.58*t));
    const col=pick(salal?[0x476032,0x3c6037,0x44653a]:[0x809638,0x477430,0x749334,0x558039,0x55772c]);
    const count=dx<6?11:7;
    for(let j=0;j<count;j++){
      const a=j*2.4+r(-.24,.24),cs=cos(a),sn=sin(a);
      const l=k*r(.55,1.15),w=l*(salal?.27:.137);
      const up=r(1.04,1.64),drop=salal?.19:r(.39,.94),curl=r(-.41,.41);
      const color=tint(col,r(.76,1.22)+cs*.12);
      sprayStrip(salal?3:2,dx<6?4:2,color,(u,s)=>{
        const d=l*u*(salal?.64:1),side=s*w+curl*d*u;
        return [x+d*cs-side*sn,y+l*u*(up-u*drop)+w*s*curl,-t+d*sn+side*cs];
      });
    }
  }
  // Fine grasses and small clusters of fireweed along sunny rock pockets.
  for(let i=0;i<385;i++){
    const t=r(-8,183),x=outer(t)-r(4.18,4.86),y=bankFloor(x,t)-.06;
    for(let j=0;j<14;j++){
      const a=r(0,6.28),h=r(.13,.47),X=x+r(-.11,.11),Z=-t+r(-.1,.1);
      const co=pick([0x7d8a3b,0x9fab52,0x9f9a4d]);
      herbs.tri([X-.013,y,Z],[X+.013,y,Z+.019],[X+h*.55*cos(a),y+h,Z+h*.55*sin(a)],tint(co,.43),tint(co,.47),co);
    }
    if(i%12)continue;
    for(let j=0;j<4;j++){
      const X=x+r(-.12,.12),Z=-t+r(-.15,.15),h=r(.58,1.14);
      const tip=X+r(-.23,.23);
      herbs.rod([X,y,Z],[tip,y+h,Z],.007,0x60712c,.003,3);
      for(let f=0;f<15;f++){
        const a=f*2.4,w=.012+f*.0012;
        const u=tip+(X-tip)*f*.015+w*cos(a),v=y+h*(1-f*.015),q=Z+w*sin(a);
        const col=pick([0xc14a7f,0xf08bbc,0xdf558e,0xf2acce]);
        herbs.quad([u-w,v,q],[u,v-w,q+w],[u+w,v,q],[u,v+w,q-w],tint(col,.67),col);
      }
    }
  }
  function material(kind){
    const vertexShader=kind==='SPRAY'?worldVert.replace('void main()', 'uniform float timeWind; void main()')
      .replace('hue=tint;', 'wp.xz+=vec2(.023,.014)*uv.y*uv.y*sin(1.61*timeWind+wp.x*.64+wp.z*.49+wp.y*.32); hue=tint;'):worldVert;
    return new T.ShaderMaterial({
      userData:{localBounds:true},side:T.DoubleSide,alphaToCoverage:kind==='SPRAY',uniforms:{...U,forestAtlas:{value:atlas}},defines:{[kind]:1},vertexShader,
      fragmentShader:GLSL+`
        varying vec3 wp,hue;
        varying vec2 coord;
        uniform sampler2D forestAtlas;
        uniform sampler2D sheet;
        void main(){
          vec3 c=hue;
          float coverage=1.;
          float d=length(wp-cameraPosition);
          #ifdef SPRAY
            float tile=floor(coord.x);
            vec2 co=.5*vec2(mod(tile,2.),floor(tile*.5))+.5*vec2(fract(coord.x),.016+.968*coord.y);
            vec4 cut=texture2D(forestAtlas,co,-.45);
            float cutoff=mix(.34,.18,smoothstep(9.,84.,d));
            float edge=clamp(fwidth(cut.a)*.45,.025,.15);
            coverage=smoothstep(cutoff-edge,cutoff+edge,cut.a);
            if(coverage<.12)discard;
          #endif
          vec2 w=wp.xz+wp.y*vec2(-.94,.518);
          float g=N(w*.44)*.50+N(w*1.92)*.28+N(w*6.1)*.16+N(w*15.)*.06;
          float openSky=sunlight(wp);
          float lit=mix(smoothstep(.425,.593,g),openSky,.56*(1.-smoothstep(40.,74.,d)))*(1.-.6*haze);
          vec3 ambient=mix(vec3(.54,.66,.78),vec3(1.38,1.22,1.0),lit);
          #ifdef SPRAY
            float fern=step(1.5,tile);
            c*=.51+.71*cut.r;c=mix(c,vec3(dot(c,vec3(.25,.62,.13))),.15);
            c*=ambient;
            c+=vec3(.134,.113,.027)*lit*coord.y*cut.r;
            c=mix(c,c*vec3(1.55,.9,.69),autumn*fern);
            c+=vec3(.065,.071,.022)*bloom*coord.y;
            c=mix(c,vec3(.79,.85,.86)*(.71+.33*cut.r),ice*.9*smoothstep(.29,.71,g));
          #endif
          #ifdef STEM
            vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
            vec2 axis=abs(n.xz);axis/=max(.01,axis.x+axis.y);
            vec2 st=vec2(dot(axis,wp.zx),wp.y);
            // Project bark in two directions to avoid stretching on trunks.
            vec2 ux=.006+.488*abs(fract(wp.zy*vec2(.47,.24))*2.-1.);
            vec2 uz=.006+.488*abs(fract(wp.xy*vec2(.47,.24))*2.-1.);
            vec3 bark=mix(texture2D(sheet,uz).rgb,texture2D(sheet,ux).rgb,axis.x);
            float rib=N(st*vec2(23.,1.72)+N(wp.xz*5.8));
            c*=(.5+1.7*bark)*(.73+.52*rib)*ambient;
            c*=.77+.38*max(0.,dot(n,normalize(vec3(.78,.83,-.43))));
            float moss=smoothstep(.57,.78,N(wp.xz*2.6+.87*wp.y)*.67+rib*.33);
            c=mix(c,c*vec3(.81,1.11,.68),moss);
          #endif
          #ifdef HERBS
            c*=ambient;
            c=mix(c,vec3(.66,.71,.62),ice*.74);
          #endif
          gl_FragColor=vec4(grade(c,d,wp.y),coverage);
        }`
    });
  }
  wood.bake(world,material('STEM'));
  herbs.bake(world,material('HERBS'));
  const mesh=leaves.bake(world,material('SPRAY'));
  mesh.userData.shadowLeaf=true;mesh.renderOrder=4;
}
