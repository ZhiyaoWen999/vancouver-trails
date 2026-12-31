// Run with Node. No browser, network or GPU required.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=name=>fs.readFileSync(__dirname+'/dist/'+name+'.js','utf8');
function preferences(storage){
 return new Function('localStorage',source('display')+'\nreturn {display:trailDisplay(),scale:trailScale}')(storage)
}
let saved='unknown';
const prefs={getItem:()=>saved,setItem:(key,value)=>{saved=value}};
const {display,scale}=preferences(prefs);
let time=1;
function frames(n,dt,id='coal'){
 for(let i=0;i<n;i++)display.step(time+=dt,id);
 return display.level
}
assert.equal(display.mode,'auto');
assert.equal(frames(140,16),0);
assert.equal(frames(1,1900),0); // compiling a shader
assert.equal(frames(144,16),0);
assert.equal(frames(160,34),1);
assert.equal(frames(90,52),2);
assert.equal(frames(160,16),2); // recovery is intentionally slower
assert.equal(frames(1100,16),0);
// A sustained collapse should fall back quickly. If the first attempt to
// restore detail fails, wait longer before trying the same switch again.
assert.equal(frames(8,180,'bay'),1);
assert.equal(frames(506,16,'bay'),0);
assert.equal(frames(8,180,'bay'),1);
assert.equal(frames(750,16,'bay'),1);
assert.equal(frames(820,16,'bay'),0);
assert.equal(frames(3,200,'cove'),0);
display.reset();
assert.equal(frames(4,210,'cove'),0);
display.choose('detail');assert.equal(frames(300,90),0);
display.choose('balanced');assert.equal(frames(360,112),1);
assert.equal(preferences(prefs).display.level,1);
display.choose('smooth');assert.equal(frames(1100,12),2);
assert.equal(preferences(prefs).display.mode,'smooth');
display.choose('unsupported');assert.equal(display.mode,'smooth');
display.choose('constructor');assert.equal(display.mode,'smooth');
const privateMode=preferences({getItem(){throw Error()},setItem(){throw Error()}}).display;
privateMode.choose('smooth');assert.equal(privateMode.level,2);
for(const [w,h] of [[375,812],[1366,768],[1920,1080],[2560,1440],[3840,2160],[5120,1440]]){
 for(const dpr of [1,1.5,2,3])for(const small of [true,false]){
   const [full,mid,fast]=[0,1,2].map(n=>scale(w,h,n,dpr,small,4096));
   assert.equal(full,mid);
   assert(fast<=mid&&fast>0);
   assert(fast*fast*w*h<=2400001);
   if(w*h<=2400000)assert(fast>=Math.min(full,1));
   assert(full*full*w*h<=(small?2600001:4200001));
   assert(full*Math.max(w,h)<=4096)
 }
}
async function geometry(){
 const T=await import('./dist/vendor/three.module.min.js');
 const visibility=new Function('T','worldVert','min','max',source('visibility')+'\nreturn trailVisibility')(T,'rigid',Math.min,Math.max);
 const root=new T.Scene(),group=new T.Group();
 const geom=new T.BufferGeometry(),points=[],indices=[];
 // Each small triangle is drawn 96 times so that an index run covers one
 // known location. Check it against both reference cameras at each pose.
 for(let x=-12;x<=12;x++)for(let z=-12;z<=12;z++){
   const j=points.length/3;
   points.push(4*x,1,4*z,4*x+.1,1,4*z,4*x,1.1,4*z);
   for(let n=0;n<96;n++)indices.push(j,j+1,j+2)
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setIndex(indices);
 const material=new T.ShaderMaterial({vertexShader:'rigid'}),mesh=new T.Mesh(geom,material);
 group.add(mesh);root.add(group);
 const shared=geom.clone(),flex=geom.clone(),deform=new T.ShaderMaterial({vertexShader:'animated'});
 root.add(new T.Mesh(flex,deform),new T.Mesh(shared,material),new T.Mesh(shared,material));
 const cached=geom.clone();cached.userData={sharedAsset:true};
 root.add(new T.Mesh(cached,material));
 const select=visibility(root),main=new T.PerspectiveCamera(61,1.4,.08,300),mirror=main.clone();
 const visible=new T.Vector3(),frustum=cam=>new T.Frustum().setFromProjectionMatrix(
   new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const at=(cam,x,y,z,yaw,pitch)=>{
   cam.position.set(x,y,z);cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
 };
 let tested=0,reused=0,version=-1;
 for(let j=0;j<310;j++){
   const turn=j*.009,x=6*Math.sin(.01*j),z=2+8*Math.cos(.019*j);
   at(main,x,4,z,turn,-.1);at(mirror,x,-4,z,-turn,.1);
   group.rotation.y=j*.002;group.position.x=Math.sin(turn);
   group.scale.set(1.5,.8,1);group.updateMatrixWorld(true);
   const other=j%48<26?mirror:null;
   select(main,other);
   const f=frustum(main),r=other&&frustum(other);
   const count=geom.drawRange.count;
   assert(count>0&&count<indices.length);
   let cursor=0;
   for(let i=0;i<points.length;i+=9){
     visible.fromArray(points,i).applyMatrix4(mesh.matrixWorld);
     const keep=cursor<count&&geom.index.array[cursor]===i/3;
     if(keep)cursor+=96*3;
     if(f.containsPoint(visible)||r?.containsPoint(visible)){assert(keep);tested++}
   }
   assert.equal(cursor,count);
   if(version===geom.index.version)reused++;
   version=geom.index.version;
   select(main,other);assert.equal(geom.index.version,version)
 }
 assert(reused>0&&tested>20000);
 assert.equal(shared.drawRange.count,Infinity);
 assert.equal(cached.drawRange.count,Infinity);
 assert.equal(cached.index.version,0);
 assert.equal(flex.drawRange.count,Infinity);
 select();assert.equal(geom.drawRange.count,indices.length);
 assert.deepEqual(Array.from(geom.index.array),indices);
 console.log('PASS. Adaptive quality, private storage, pixel budgets, '+tested+' visible samples, '+reused+' moving frames reusing indices, complete terrain restored.')
}
geometry().catch(e=>{console.error(e);process.exitCode=1});
