// Train Wreck, Cheakamus. Original paintings for the existing boxcars.
// One atlas, built only on entering the forest. No source photos in the build.
function wreckPaint(){
  const canvas=document.createElement('canvas');
  canvas.width=2048;canvas.height=1024;
  const c=canvas.getContext('2d'),r=habitatRandom(1956);
  const pick=a=>a[Math.floor(r(0,a.length))];
  const disk=(x,y,R,color)=>{
    c.beginPath();c.arc(x,y,R,0,TAU);c.fillStyle=color;c.fill()
  };
  const path=(d,color,width=0)=>{
    const p=new Path2D(d);
    if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke(p)}
    else{c.fillStyle=color;c.fill(p)}
  };
  const drip=(x,y,length,color,width)=>{
    c.fillStyle=color;c.fillRect(x-width/2,y,width,length);
    disk(x,y+length,width*.91,color)
  };
  const ink='#101c27',bone='#ffe8c2';
  function tag(x,y,scale,color){
    c.save();c.translate(x,y);c.rotate(r(-.29,.2));c.scale(scale,scale);
    const n=Math.floor(r(3,8));
    c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;
    c.beginPath();c.moveTo(-14,9);
    for(let j=0;j<n;j++){
      const u=j*15;
      c.quadraticCurveTo(u+r(-6,19),r(0,42),u+r(7,28),r(-39,-7));
      c.quadraticCurveTo(u-r(0,21),r(-14,13),u+r(-1,18),r(13,26))
    }
    c.quadraticCurveTo(n*15+34,2,n*15+18,-14);
    c.moveTo(-12,30);c.quadraticCurveTo(n*6,20,n*15+13,28);
    c.lineWidth=r(1.7,3.8);c.stroke();c.restore()
  }
  function letters(x,y,paths,palette){
    // Paint the outlines as a single connected silhouette, then cut
    // highlights back into the face. These are strokes, not a web font.
    c.save();c.translate(x,y);c.transform(1,-.054,-.19,1,0,0);c.lineJoin='round';
    for(const [dx,dy,width,color] of [[7,19,106,palette[3]],[7,19,89,ink],[0,0,79,ink],[0,0,48,palette[0]],[-4,-6,31,palette[1]],[-8,-11,9,bone]]){
      c.save();c.translate(dx,dy);
      for(const p of paths)path(p,color,width);
      c.restore()
    }
    for(let j=0;j<17;j++){
      const x=r(5,653),y=r(45,235);
      path('M'+x+' '+y+'l62 -17 -32 16 77 -7 -111 19Z',j%2?ink:bone);
      if(j%4===0)drip(x,y,r(22,91),ink,3)
    }
    c.restore()
  }
  function bird(x,y,p){
    // A kingfisher overlooking the river.
    c.save();c.translate(x,y);c.rotate(-.134);
    const contour='M-302 74Q-245 -118 -97 -130L-196 -172 -60 -159 -115 -212 18 -164 -14 -193Q109 -167 159 -74L375 -35 153 -7Q99 35 59 169L-97 192Z';
    path(contour,bone,33);path(contour,ink,17);path(contour,ink);
    path('M-292 66Q-217 -97 -77 -127L-128 -149 -35 -126 -84 -185 49 -119 30 -165Q115 -137 135 -69Q-11 -92 -171 36L-117 14 -195 93Z',p[0]);
    path('M-266 117Q-193 -3 3 -89L-146 -35 -48 -87Q-150 -75 -212 2L-165 -51Z',p[2]);
    path('M-172 63Q-82 -8 60 4L108 -13Q61 72 39 149L-63 185 -109 115Z',bone);
    path('M-88 44L13 21 -13 52 88 16Q55 89 21 169L-91 153Z',p[3]);
    path('M124 -60L348 -35 119 -33Z',bone);
    path('M-155 -7Q-34 -98 114 -75L21 -65Z',bone);
    disk(43,-44,39,ink);disk(43,-44,28,p[3]);disk(43,-44,15,ink);disk(47,-53,7,'white');
    for(let i=0;i<21;i++){
      const u=r(-255,-84),v=r(17,118);
      path('M'+u+' '+v+'q32 -44 86 -52l-66 40Z',pick([ink,bone,p[1],p[0]]));
    }
    c.restore()
  }
  function owl(x,y,p){
    c.save();c.translate(x,y);c.rotate(.066);
    for(let sign of [-1,1]){
      c.save();c.scale(sign,1);
      const mask='M-3 -109Q117 -91 302 -202L261 -79Q302 63 179 129L195 151 101 144 121 162 -4 201Z';
      path(mask,bone,25);path(mask,ink);
      path('M6 86L172 119 123 124 146 139 5 185Z',p[1]);
      disk(124,-2,102,p[3]);disk(118,-1,81,ink);
      disk(117,2,67,'#f19736');disk(116,1,49,'#ffdc76');disk(105,0,39,ink);disk(127,-13,11,bone);
      path('M0 -46Q138 -118 275 -162L171 -86 218 -95 6 4Z',p[0]);
      path('M0 -7L231 -119 104 -30 144 -77Z',bone);
      for(let j=0;j<8;j++){
        const y=-121+j*30;
        path('M239 '+y+' l47 -15 -29 26 39 -12 -66 36Z',j%2?p[1]:p[0])
      }
      c.restore()
    }
    path('M0 21L49 69 0 144 -49 69Z',ink);
    path('M0 34L29 69 -7 116 -27 74Z',bone);
    c.restore()
  }
  for(let row=0;row<2;row++){
    c.save();c.translate(0,row*512);
    c.beginPath();c.rect(0,0,2048,512);c.clip();
    const p=row?['#c04359','#f59272','#842445','#7bb8b0']:['#268aa3','#8cd7cb','#175273','#f2893a'];
    const bg=c.createLinearGradient(0,0,0,512);
    bg.addColorStop(0,'#602d1f');bg.addColorStop(.24,'#a4593b');bg.addColorStop(.82,'#813925');bg.addColorStop(1,'#34252a');
    c.fillStyle=bg;c.fillRect(0,0,2048,512);
    for(let k=0;k<160;k++){
      c.globalAlpha=r(.17,.62);
      const x=r(0,2048),y=r(3,503);
      tag(x,y,r(.4,1.84),pick([ink,bone,...p]));
      if(k%3===0)drip(x,y,r(14,125),pick(p),r(.6,5))
    }
    for(let j=0;j<369;j++){
      const x=r(0,2048),y=r(107,403),R=r(22,102);
      c.globalAlpha=r(.28,.95);
      disk(x,y,R,ink);disk(x+4,y-4,R*.88,pick([p[2],p[0],p[3],ink]));
    }
    c.globalAlpha=1;
    if(!row){
      bird(389,257,p);
      letters(1226,137,[
        'M-19 4L20 219 112 92 149 216 206 0',
        'M228 12L320 1M277 13L252 213M219 222L300 203',
        'M371 -8L342 209 478 163',
        'M506 231L530 14Q712 -21 649 114Q611 194 454 229'
      ],p)
    }else{
      owl(1627,254,p);
      letters(146,152,[
        'M121 44Q34 -74 8 81Q-29 249 143 173',
        'M170 117Q169 -14 237 17Q311 67 235 174Q150 246 170 117Z',
        'M283 223L372 4 423 205M281 154L434 112',
        'M563 18Q478 -18 460 59Q453 95 531 99Q588 112 530 171L427 222',
        'M568 35L703 -9M645 24L601 205'
      ],p)
    }
    for(let j=0;j<940;j++){
      const x=r(0,2048),y=r(18,503),color=pick([ink,p[3],bone,p[0]]);
      c.globalAlpha=r(.21,.86);
      if(j%14===0)drip(x,y,r(4,86),color,r(.7,3.5));
      else disk(x,y,r(.44,3.91),color)
    }
    for(let i=0;i<17;i++)tag(r(-12,2010),i%2?r(30,83):r(399,493),r(.37,1.19),pick([ink,bone,p[3]]));
    c.restore()
  }
  const map=new T.CanvasTexture(canvas);map.anisotropy=8;return map
}

function paintedWrecks(U,decor){
  const art=wreckPaint();
  // Hardware in car coordinates, shared by all three wrecks. It tilts
  // with the body so the shadows fall across the paint and onto the soil.
  const fittings=new Batch(),iron=0x44312b,bright=0xad6d42;
  for(const s of [-1,1]){
    const pipe=(a,b,r,color)=>fittings.rod(a,b,r,color,r,6,true);
    for(const x of [-5.27,-4.54]){
      pipe([x,.77,s*1.558],[x,3.21,s*1.559],.025,iron);
      for(const h of [1.,2.,3.1])pipe([x,h,s*1.415],[x,h,s*1.58],.032,bright)
    }
    for(let h=.85;h<3.29;h+=.301){
      pipe([-5.287,h,s*1.556],[-4.521,h,s*1.556],.021,bright)
    }
    // Sliding door handle, braces and guide rail.
    for(const h of [1.355,2.16])pipe([1.327,h,s*1.532],[1.327,h,s*1.636],.027,bright);
    pipe([1.327,1.355,s*1.636],[1.327,2.16,s*1.636],.026,iron);
    for(const h of [.885,3.207])for(const x of [1.241,2.958]){
      fittings.box(x,h,s*1.59,.147,.15,.072,iron);
      pipe([x,h,s*1.61],[x,h,s*1.651],.032,bright)
    }
    for(let j=0;j<7;j++){
      const h=.94+j*.343;
      // The long seam on the door casts a fine lip across the lettering.
      fittings.box(2.121,h,s*1.54,2.094,.021,.022,0x705646);
      for(const x of [-5.48,-3.7,-1.9,-1.05,1.05,3.7,5.48])
        fittings.rod([x,h+.057,s*1.476],[x,h+.057,s*1.502],.025,0x8a6f54,.022,4,true)
    }
    const cx=s*5.66,cy=2.53,cz=.49*s;
    const knob=i=>[cx+.029*s,cy+.31*cos(i*TAU/24),cz+.31*sin(i*TAU/24)];
    pipe([cx-s*.25,cy,cz],[cx+s*.08,cy,cz],.056,iron);
    pipe([cx,cy,cz],[cx,.93,cz],.018,iron);
    for(let j=0;j<24;j++){
      pipe(knob(j),knob(j+1),.024,bright);
      if(j%4===0)pipe(knob(j),[cx,cy,cz],.016,bright)
    }
    // A torn sill and projecting coupler on each end.
    fittings.box(s*5.63,.74,0,.57,.18,.247,iron);
    fittings.box(s*5.92,.747,.053,.19,.243,.42,iron);
    for(let j=0;j<7;j++){
      const p=q=>[s*(5.39+.031*sin(q)),.782-.079*q,-.693+.061*q];
      pipe(p(j),p(j+1),.024,0x3b302b)
    }
  }
  const materials=[0,1,2].map(row=>new T.ShaderMaterial({
    uniforms:{...U,murals:uniform(art),row:uniform(row)},side:T.DoubleSide,
    vertexShader:worldVert.replace('void main(){','varying vec3 local;void main(){local=position;'),
    fragmentShader:GLSL+siteLight+`
     uniform float row;
     uniform sampler2D murals;
     varying vec3 wp,hue,local;
     void main(){
       vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
       vec3 facing=normalize(cross(dFdx(local),dFdy(local)));
       vec3 face=abs(facing);
       float dist=length(wp-cameraPosition);
       vec3 eye=normalize(cameraPosition-wp);
       vec3 sun=normalize(vec3(siteBeam.x,1.,siteBeam.y));
       float edge=pow(1.-clamp(dot(n,eye),0.,1.),3.);
       float endPanel=step(.92,face.x);
       float roof=step(.8,face.y);
       vec2 p=vec2(mix(local.x*sign(local.z),-local.z*sign(local.x),endPanel),local.y);
       p=mix(p,local.xz,roof);
       float sheet=step(.786,local.y)*(1.-step(3.281,local.y));
       float side=step(.95,face.z)*step(1.409,abs(local.z));
       float door=step(1.52,abs(local.z));
       float panels=sheet*min(1.,side+endPanel*step(5.46,abs(local.x)));
       float outside=step(0.,mix(facing.z*local.z,facing.x*local.x,endPanel));
       float fascia=panels*outside;
       vec2 uv=vec2((p.x+5.5)/11.,clamp((p.y-.805)/2.51,.008,.992));
       float variant=row;
       if(row>1.5){
         variant=step(0.,mix(local.z,local.x,endPanel));
         if(endPanel<.5)uv.x=1.-uv.x;
       }
       if(endPanel>.5)variant=step(0.,local.x);
       uv.x+=endPanel*(variant<.5?-.315:.288);
       uv.y=(uv.y+1.-variant)*.5;
       vec3 paint=texture2D(murals,uv,-.22).rgb;
       float metal=N(p*116.);
       float grain=N(p*48.+25.);
       float spot=fnoise(p*3.21+.37*grain);
       float runs=fnoise(p*vec2(16.3,1.32)+.36*spot);
       float scale=fnoise(p*vec2(1.16,2.14));
       float rib=fract((p.x+5.5)/.905);
       float seam=1.-smoothstep(.018,.083,min(rib,1.-rib));
       float bottom=1.-smoothstep(.83,1.247,local.y);
       float drip=smoothstep(2.18,3.27,local.y+.46*(grain-.48)+.88*(runs-.61));
       float fine=.42*spot+.34*runs+.24*metal;
       float scab=fine*.58+.42*scale+.159*bottom+.093*drip+.061*seam;
       float damage=smoothstep(.583,.68,scab);
       float bare=smoothstep(.61,.745,scab+.082*(grain-.5));
       vec3 oxides=mix(vec3(.142,.081,.055),vec3(.693,.351,.149),.61*spot+.39*grain);
       oxides*=.62+.52*runs+.23*metal;
       vec3 iron=mix(vec3(.085,.101,.103),oxides,.24+.64*spot);
       vec3 c=mix(mix(.4*hue+.52*iron,iron*.723,panels),paint*(.828+.282*grain)+.019,fascia);
       float bends=sin(18.46*p.y+.053*metal);
       c*=.92+.141*spot+.037*bends;
       c=mix(c,c*vec3(.872,.713,.617),drip*.88+seam*.24);
       c=mix(c,oxides,damage*.82);
       c=mix(c,iron,bare*.85);
       c*=.74+.22*grain+.16*metal;
       c*=1.-.22*seam*(1.-door)*side;
       // Roof runoff, polished folds and grime beneath the upper flange.
       c*=.82+.18*smoothstep(.0,.146,abs(local.y-3.28));
       c*=.57+.43*smoothstep(.11,1.22,local.y);
       c+=vec3(.115,.141,.162)*edge*(.54+.46*metal);
       float beam=siteSun(wp);
       float sky=smoothstep(.23,.85,n.y*.39+.61);
       float canopy=smoothstep(.38,.64,fnoise(wp.xz*.54+wp.y*.32));
       vec3 indirect=vec3(.639,.705,.796)*(.72+.27*sky+.183*canopy);
       vec3 light=indirect+vec3(.63,.503,.324)*beam*(.29+.71*max(0.,dot(n,sun)));
       float sunfleck=smoothstep(.55,.68,.68*canopy+.32*spot);
       light+=vec3(.306,.259,.152)*sunfleck*outside*(.48+.52*sky);
       c*=mix(light,vec3(.716,.751,.764),haze*.88);
       c+=vec3(.047,.058,.066)*sky;
       c*=1.-.27*(panels-fascia);
       c*=mix(1.,siteAO(wp,dist),.69);
       c*=1.-rain*.186;
       c+=rain*edge*vec3(.086,.125,.166);
       gl_FragColor=vec4(grade(c,dist,wp.y),1.);
     }
    `
  }));
  const mount=(geo,index,x,y,z,rx,ry,rz,sx=1,sy=1,sz=1)=>{
    const g=new T.Group();
    g.position.set(x,y,z);g.scale.set(sx,sy,sz);
    g.rotation.set(rx,ry,rz,'YXZ');
    g.add(new T.Mesh(geo,materials[index]));
    fittings.bake(g,mat(U,'HARDWARE',true));decor.add(g);
  };
  return {mount,dispose(){art.dispose()}}
}
