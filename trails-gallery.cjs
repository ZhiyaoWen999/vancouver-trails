// Ten in-engine frames and matching destination thumbnails.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),sharp=require('sharp');
const places=JSON.parse(fs.readFileSync('dist/places.js','utf8').replace(/^[^=]*=/,'').trim().replace(/;$/,''));
(async()=>{
 const frames=['00','10','2a','3a','4b','5b','6e','7b','80','9a'],thumbs=[];
 const W=2400,gap=10,w=(W-2*gap)/3,h=448,hero=968,H=hero+3*(h+gap),mat=createCanvas(W,H),m=mat.getContext('2d');
 m.fillStyle='#f7f3e9';m.fillRect(0,0,W,H);
 for(let i=0;i<frames.length;i++){
   const file='render'+frames[i]+'.jpg';
   const {zh,en}=places[i],pic=await loadImage(file),x=i?(i-1)%3*(w+gap):0,y=i?hero+gap+Math.floor((i-1)/3)*(h+gap):0;
   if(i)m.drawImage(pic,x,y,w,h);
   else m.drawImage(pic,0,44,pic.width,pic.width*hero/W,0,0,W,hero);
   const ht=i?h:hero,wd=i?w:W;
   const f=m.createLinearGradient(x,y+ht-(i?122:235),x,y+ht);
   f.addColorStop(0,'rgba(3,17,17,0)');f.addColorStop(1,'rgba(3,17,17,.79)');m.fillStyle=f;m.fillRect(x,y,wd,ht);
   const X=i?x+27:x+56,Y=y+ht-(i?44:78);
   m.font='bold '+(i?32:63)+'px "Microsoft YaHei"';m.fillStyle='#fffef9';m.textBaseline='middle';m.fillText(zh,X,Y);
   const wide=m.measureText(zh).width;
   m.font=(i?24:45)+'px "Segoe UI"';m.fillStyle='#ffe0a8';m.fillText(i?en:'Lions Gate Bridge',X+wide+(i?19:36),Y+(i?2:4));
   thumbs[i]='data:image/jpeg;base64,'+(await sharp(file).resize(270,166,{fit:'cover'}).jpeg({quality:85}).toBuffer()).toString('base64');
 }
 fs.writeFileSync('thumbs.json',JSON.stringify(thumbs));
 const buf=mat.toBuffer('image/png');
 await sharp(buf).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile('Vancouver-Trails.jpg');
 await sharp(buf).resize(970).jpeg({quality:93}).toFile('gallery-check.jpg');
})().catch(e=>{console.error(e);process.exitCode=1})
