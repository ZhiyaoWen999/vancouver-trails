// Buildings seen at a distance use the parcel outlines and LiDAR roof
// levels. Street-level landmarks replace their own parcels, not their neighbours.
function downtownSurroundings(spec,custom){
 const {batch}=spec,regions=new Map();
 const styles=[0x455761,0x807d76,0x28373f,0xb9b5a4,0x914c36,0x6b7f7e,0x46626c,0xbed2d4];
 for(const item of downtownBlocks){
   let [id,y,h,part,q]=item;
   if(custom.has(id))continue;
   const xs=[],zs=[];
   for(let i=0;i<q.length;i+=2){xs.push(q[i]);zs.push(q[i+1])}
   const x=(min(...xs)+max(...xs))*.5,z=(min(...zs)+max(...zs))*.5;
   const key=[Math.floor(x/125),Math.floor(z/125)].join(':');
   if(!regions.has(key))regions.set(key,[]);
   regions.get(key).push(item)
 }
 for(const list of regions.values())batch(b=>{
   for(let [id,y,h,part,q] of list){
     const verts=[];
     for(let i=0;i<q.length;i+=2)verts.push(new T.Vector2(q[i],q[i+1]));
     const level=y+h+(part?.067:0),tall=h>35;
     const roof=verts.map(o=>[o.x,level,o.y]);
     const low=part?y+6:y-7;
     let style=tall?[0,1,2,5,5][id%5]:[0,3,3,3,1][id%5],color=styles[id%styles.length];
     if(style===3)color=[0xd7cbb7,0xe9d8ba,0x9c7061,0xb5b6ae,0xd8c2a6][id%5];
     if(id===51185380||id===114505107||id===1373537715||id===359247704){style=5;color=0x28363d}
     const floor=tall?3.27:3.66;
     const count=max(1,Math.round(h/floor));
     for(let j=0;j<verts.length;j++){
       const k=(j+1)%verts.length,w=verts[j].distanceTo(verts[k]);
       const per=style===3?2.65:style===2?2.82:1.88;
       const cols=max(1,Math.round(w/per));
       b.use(4,style).tile([verts[j].x,low,verts[j].y],[verts[k].x,low,verts[k].y],roof[k],roof[j],color,[0,(low-y)/floor,cols,count]);
       b.use().quad(roof[j],roof[k],[verts[k].x,level+.41,verts[k].y],[verts[j].x,level+.41,verts[j].y],shade(color,1.09))
     }
     for(const [i,j,k] of T.ShapeUtils.triangulateShape(verts,[]))b.use().tri(roof[i],roof[j],roof[k],0x797c79)
   }
 })
}

async function downtownModel(spec){
 cityMaterials(spec);
 const custom=new Set();
 pacificCentre(spec,custom);
 granvilleBlocks(spec,custom);
 gallerySquare(spec,custom);
 downtownSurroundings(spec,custom);
 granvilleLights(spec);
 granvilleJunctions(spec);
 downtownStops(spec);
 downtownSidewalks(spec);
 cityMaples(spec);
 const release=siteBake(spec.gl,spec.scene,spec.U,spec.compact?1792:3072);
 spec.keep({dispose:release});
 downtownTransit(spec);
 downtownTraffic(spec);
 captureFronts(spec);
 downtownPaving(spec);
 spec.animations.push((_,st)=>spec.U.lightTime.value=st.hr);
 await cityFootTraffic(spec);
 const reflect=cityReflection(spec);
 spec.render=(gl,cam,st,clip)=>{spec.crowd(cam,st.t);return reflect(gl,cam,st,clip)}
}
