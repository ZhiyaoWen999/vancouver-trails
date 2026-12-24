const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),sharp=require('sharp');
const places=JSON.parse(fs.readFileSync('dist/places.js','utf8').replace(/^[^=]*=/,'').trim().replace(/;$/,''));
(async()=>{
 const thumbs=JSON.parse(fs.readFileSync('thumbs.json','utf8'));
 const frames=['00','10','2e','3a','4b','5e','6e','7b','80','9a'];
 const w=800,h=450,gap=10,W=3*w+gap*2,H=3*h+gap*2;
 const mat=createCanvas(W,H),m=mat.getContext('2d');m.fillStyle='#f7f3e9';m.fillRect(0,0,W,H);
 const cw=860,ch=484,G=14,Y0=90,tab=createCanvas(2*cw+G*3,Y0+9*(ch+G)),q=tab.getContext('2d');
 q.fillStyle='#0e2425';q.fillRect(0,0,tab.width,tab.height);
 for(let j=0;j<2;j++){
   q.font='bold 35px "Microsoft YaHei"';q.fillStyle=j?'#ffda8a':'#f5f4eb';q.fillText(j?'优化后':'优化前',G+9+j*(cw+G),56);
 }
 function caption(c,x,y,w,h,id,sm=false){
   const {zh,en}=places[id],f=c.createLinearGradient(x,y+h-123,x,y+h);
   f.addColorStop(0,'rgba(4,15,17,0)');f.addColorStop(1,'rgba(4,15,17,.73)');c.fillStyle=f;c.fillRect(x,y+h-123,w,123);
   c.font='bold 33px "Microsoft YaHei"';c.fillStyle='#fffefa';c.textBaseline='middle';c.fillText(zh,x+27,y+h-43);
   const length=c.measureText(zh).width;
   c.font='25px "Segoe UI"';c.fillStyle='#ffdda2';c.fillText(en,x+length+46,y+h-42);
 }
 for(let i=1;i<=9;i++){
   const f=frames[i],a=await loadImage('fresh'+f+'.jpg'),x=(i-1)%3*(w+gap),y=Math.floor((i-1)/3)*(h+gap);
   m.drawImage(a,x,y,w,h);caption(m,x,y,w,h,i);
   thumbs[i]='data:image/jpeg;base64,'+(await sharp('fresh'+f+'.jpg').resize(270,166,{fit:'cover'}).jpeg({quality:86}).toBuffer()).toString('base64');
   const same=i===9?'90':f;
   for(let c=0;c<=1;c++){
     const shot=await loadImage((c?'fresh':'old')+same+'.jpg'),X=G+c*(cw+G),Y=Y0+(i-1)*(ch+G);
     q.drawImage(shot,X,Y,cw,ch);caption(q,X,Y,cw,ch,i,true);
   }
 }
 fs.writeFileSync('thumbs.json',JSON.stringify(thumbs));
 for(const [name,canvas] of [['Vancouver-Nine',mat],['Vancouver-Nine-Comparison',tab]]){
   const data=await sharp(canvas.toBuffer('image/png')).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toBuffer();
   fs.writeFileSync(name+'.jpg',data);await sharp(data).resize(name==='Vancouver-Nine'?1200:500).toFile(name+'-qa.jpg')
 }
})();
