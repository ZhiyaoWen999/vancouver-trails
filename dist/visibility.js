// The terrain and props are batched to keep draw calls down. A single
// bounding sphere often encloses a whole valley, including everything behind
// the camera. Cull short runs of indices, keeping the original vertex data,
// primitive order and draw count. Shadow maps are baked from the full mesh.
function trailVisibility(root){
 // For any vertex p, a unit plane moving by d and turning by e changes
 // its signed distance by at most d + |p|e. Keep that much extra geometry
 // and reuse the index buffer during small steps, head bob and turns.
 const drift=1.2,turn=.025;
 function covered(now,prior){
   for(let i=0;i<6;i++){
     const a=now.planes[i],b=prior.planes[i];
     if(Math.abs(a.constant-b.constant)>drift||a.normal.distanceToSquared(b.normal)>turn*turn)return false
   }
   return true
 }
 const items=[],counts=new Map();
 root.traverse(o=>{if(o.geometry)counts.set(o.geometry,(counts.get(o.geometry)||0)+1)});
 root.traverse(mesh=>{
   const g=mesh.geometry,m=mesh.material;
   if(!mesh.isMesh||!mesh.frustumCulled||mesh.isInstancedMesh||mesh.isSkinnedMesh||
      !g?.index||g.index.count<18000||g.userData.sharedAsset||counts.get(g)!==1||g.groups.length||
      g.drawRange.start!==0||isFinite(g.drawRange.count)||Array.isArray(m))return;
   // Only opt in rigid shaders, plus the branches whose maximum wind
   // displacement is covered by the padding. Never cull the moving sea,
   // a character rig, a billboard or a streaming road tile this way.
   if(!m||m.vertexShader!==worldVert&&!m.userData?.localBounds)return;
   const pos=g.attributes.position;
   if(pos.itemSize!==3||pos.isInterleavedBufferAttribute||pos.usage!==T.StaticDrawUsage)return;
   const index=g.index,source=index.array.slice(),xyz=pos.array;
   const step=3*96,n=Math.ceil(source.length/step);
   const bounds=new Float32Array(n*6),kept=new Uint8Array(n).fill(1);
   for(let i=0;i<n;i++){
     let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity;
     const end=min(source.length,(i+1)*step);
     for(let j=i*step;j<end;j++){
       const k=source[j]*3;
       x=min(x,xyz[k]);X=max(X,xyz[k]);
       y=min(y,xyz[k+1]);Y=max(Y,xyz[k+1]);
       z=min(z,xyz[k+2]);Z=max(Z,xyz[k+2])
     }
     const b=i*6,radius=Math.sqrt(max(x*x,X*X)+max(y*y,Y*Y)+max(z*z,Z*Z));
     const pad=.25+drift+turn*radius;
     bounds[b]=x-pad;bounds[b+1]=y-pad;bounds[b+2]=z-pad;
     bounds[b+3]=X+pad;bounds[b+4]=Y+pad;bounds[b+5]=Z+pad
   }
   items.push({mesh,g,index,source,step,n,bounds,kept,last:new T.Matrix4(),main:new T.Frustum(),reflection:new T.Frustum(),valid:false})
 });
 const a=new T.Frustum(),b=new T.Frustum(),box=new T.Box3();
 const view=new T.Matrix4(),reflected=new T.Matrix4(),local=new T.Matrix4();
 const previous=new T.Matrix4(),lastMirror=new T.Matrix4();
 let hadMirror=false,started=false;
 return (camera,mirror)=>{
   if(!items.length||(!camera&&!started))return;
   if(camera)view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   if(mirror)reflected.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
   const same=camera&&started&&hadMirror===!!mirror&&view.equals(previous)&&(!mirror||reflected.equals(lastMirror));
   started=!!camera;hadMirror=!!mirror;
   previous.copy(view);lastMirror.copy(reflected);
   for(const item of items){
     const {mesh,g,index,source,step,n,bounds,kept,last}=item;
     if(camera){
       if(!mesh.visible){item.valid=false;continue}
       mesh.updateWorldMatrix(true,false);
       if(same&&item.valid&&last.equals(mesh.matrixWorld))continue;
       last.copy(mesh.matrixWorld);
       a.setFromProjectionMatrix(local.multiplyMatrices(view,last));
       if(mirror)b.setFromProjectionMatrix(local.multiplyMatrices(reflected,last))
       if(item.valid&&item.dual===!!mirror&&covered(a,item.main)&&(!mirror||covered(b,item.reflection)))continue;
       item.main.copy(a);item.dual=!!mirror;
       if(mirror)item.reflection.copy(b)
     }
     item.valid=!!camera;
     let dirty=false;
     for(let j=0;j<n;j++){
       const offset=6*j;
       box.min.fromArray(bounds,offset);box.max.fromArray(bounds,offset+3);
       const keep=(!camera||a.intersectsBox(box)||mirror&&b.intersectsBox(box))?1:0;
       if(kept[j]!==keep){kept[j]=keep;dirty=true}
     }
     if(!dirty)continue;
     // Coalesce adjacent runs. No changes to the visible set means no
     // buffer uploads, even with waves and other animated objects nearby.
     let count=0;
     for(let j=0;j<n;){
       if(!kept[j]){j++;continue}
       const start=j*step;
       while(j<n&&kept[j])j++;
       const end=min(j*step,source.length);
       index.array.set(source.subarray(start,end),count);count+=end-start
     }
     g.setDrawRange(0,count);
     index.clearUpdateRanges();
     if(count){index.addUpdateRange(0,count);index.needsUpdate=true}
   }
 }
}
