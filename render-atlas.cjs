const fs=require('fs'),sharp=require('sharp');
(async()=>{for(const [name,width,height,quality] of [['region',1800,2780,85],['metro',2060,1560,84]]){
 const data=await sharp(fs.readFileSync(name+'.rgb'),{raw:{width,height,channels:3}}).webp({quality,effort:4}).toFile('dist/'+name+'.webp');
 console.log(name,data.size);
 await sharp('dist/'+name+'.webp').resize(500).png().toFile(name+'-check.png')
}})()
