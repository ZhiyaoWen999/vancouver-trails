// Rebuild the map photos and repository cover using unlabelled game captures.
// node make-thumbs.cjs path/to/frames   (01.jpg, 02.jpg, ... in route order)
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const locations = require('./places.json');
const folder = process.argv[2] || 'frames';
const w = 480, h = 270, cols = locations.length === 28 ? 4 : 5, gap = 3;
const label = n => String(n).padStart(2,'0');
const svg = content => Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`);
const caption = (i, title) => svg(`
  <defs><linearGradient id="shade" x2="0" y2="1">
    <stop stop-color="#03191e" stop-opacity="0"/>
    <stop offset="1" stop-color="#03191e" stop-opacity=".95"/>
  </linearGradient></defs>
  <rect y="165" width="480" height="105" fill="url(#shade)"/>
  <g font-family="Arial,DejaVu Sans,sans-serif" font-weight="bold">
   <text x="17" y="247" font-size="17" letter-spacing="1.2" fill="#ffd592">${label(i)}</text>
   <text x="56" y="247" font-size="22" fill="#ffffff">${title.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>
  </g>`);

async function make() {
  const thumbs=[], tiles=[];
  for(const [index,p] of locations.entries()) {
    const i = index+1;
    const full = sharp(path.join(folder,label(i)+'.jpg'));
    const thumb = await full.clone().resize(324,200).jpeg({quality:88,mozjpeg:true}).toBuffer();
    thumbs.push('data:image/jpeg;base64,' + thumb.toString('base64'));
    const name = index===0 ? 'Lions Gate Bridge' : p[2];
    const tile = await full.resize(w,h).composite([{input:caption(i,name)}]).png().toBuffer();
    tiles.push({input:tile,left:(index%cols)*(w+gap),top:Math.floor(index/cols)*(h+gap)});
  }
  const width=cols*(w+gap)-gap, height=Math.ceil(tiles.length/cols)*(h+gap)-gap;
  await sharp({create:{width,height,channels:3,background:'#112e30'}}).composite(tiles)
    .jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile('Vancouver-Trails.jpg');
  fs.writeFileSync('thumbs.json',JSON.stringify(thumbs));
  console.log(thumbs.length, 'photos and', width+'x'+height, 'cover');
}
make().catch(e=>{console.error(e);process.exitCode=1});
