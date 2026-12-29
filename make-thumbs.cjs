// Rebuild the map photos and repository cover using unlabelled game captures.
// node make-thumbs.cjs path/to/frames   (01.jpg, 02.jpg, ... in route order)
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const locations = require('./places.json');
const folder = process.argv[2] || 'frames';
const w = 480, h = 270, cols = 5, gap = 3;
const label = n => String(n).padStart(2,'0');
const svg = content => Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`);
const title = svg(`
 <rect width="480" height="270" fill="#112e30"/>
 <g stroke="#ffd592" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path d="M32 89 L62 51 L74 66 L95 38 L137 89 M46 72 L64 72 L74 66 L91 88 M83 54 L101 64 L111 59" />
   <path d="M32 99 L137 99 M48 107 L121 107" opacity=".65" />
 </g>
 <text x="29" y="171" font-family="Georgia,DejaVu Serif,serif" font-weight="bold" font-size="42" fill="#fff8e9">Vancouver Trails</text>
 <text x="33" y="213" font-family="Arial,sans-serif" font-size="15" letter-spacing="2.6" font-weight="bold" fill="#ffd592">${locations.length} LOCATIONS   ·   BRITISH COLUMBIA</text>`);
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
  const thumbs=[], tiles=[{input:title, left:0, top:0}];
  for(const [index,p] of locations.entries()) {
    const i = index+1;
    const full = sharp(path.join(folder,label(i)+'.jpg'));
    const thumb = await full.clone().resize(324,200).jpeg({quality:88,mozjpeg:true}).toBuffer();
    thumbs.push('data:image/jpeg;base64,' + thumb.toString('base64'));
    const name = index===0 ? 'Lions Gate Bridge' : p[2];
    const tile = await full.resize(w,h).composite([{input:caption(i,name)}]).png().toBuffer();
    tiles.push({input:tile,left:(i%cols)*(w+gap),top:Math.floor(i/cols)*(h+gap)});
  }
  const width=cols*(w+gap)-gap, height=Math.ceil(tiles.length/cols)*(h+gap)-gap;
  await sharp({create:{width,height,channels:3,background:'#112e30'}}).composite(tiles)
    .jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile('Vancouver-Trails.jpg');
  fs.writeFileSync('thumbs.json',JSON.stringify(thumbs));
  console.log(thumbs.length, 'photos and', width+'x'+height, 'cover');
}
make().catch(e=>{console.error(e);process.exitCode=1});
