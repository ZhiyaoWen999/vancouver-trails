// Bundle an entirely offline game with Node's standard library.
const fs = require('node:fs');
const zlib = require('node:zlib');
const read = name => fs.readFileSync('dist/'+name, 'utf8');
const media = (name,mime) => 'data:'+mime+';base64,'+fs.readFileSync('dist/'+name).toString('base64');
const webp = name => media(name+'.webp','image/webp');
// Decode directly into the typed array where supported. The fallback also
// avoids creating a temporary array of individual characters on older Safari.
function trailBytes(encoded){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(encoded);
 const text=atob(encoded),out=new Uint8Array(text.length);
 for(let i=0;i<text.length;i++)out[i]=text.charCodeAt(i);
 return out
}
// The survey and model exporters also run independently of the game. Use
// the shared decoder in their bundled copies without changing the payloads.
const binaryAsset=name=>read(name).replace(
  /Uint8Array\.from\(atob\(([\w.]+)\), c => c\.charCodeAt\(0\)\)/,'trailBytes($1)');
// The same decoded model can be mounted again after a trip, or in two
// different scenes. Mark its index buffer as shared even for a lone mesh.
function modelAsset(name){
 const source=binaryAsset('models-'+name+'.js').replaceAll('_cached','_cached_'+name);
 const assign='out[name] = geo;';
 if(!source.includes(assign))throw Error('Unknown model format: '+name);
 return source.replace(assign,'geo.userData.sharedAsset=true; '+assign)
}
const models = ['market','marine','overlook','alpine','panorama','gorge','sea2sky','camps','urban'];
const layers = [
 'city-scan','city','indian-arm','inlet','alouette','canoe','paddler','golden','outcrops','lake-peaks','range',
 'upgrade-marine','skyride','upgrade-overlook','upgrade-alpine','upgrade-gorge','boxcars','upgrade-sea2sky','upgrade-urban',
 'fireworks','camp','waterfront-life','harbour-heads','harbour-people','market-visitors','hiker','wildlife-models','camp-wildlife',
 'harbour-shrimp','harbour-gulls','wharf-gelato','harbour-seal','dungeness','whiterock','steveston-map','village','village-windows','streets','shop-materials','shop-art','stationery','shop-wares','shop-pen','shop-dog','nikaido','steveston',
 'visit','forest','coastal','tidal','watershed','habitat','surfaces','landmarks','narrows','visibility'
];
const engine = [
 trailBytes.toString(),
 read('places.js'),
 ...models.map(modelAsset),
 binaryAsset('geo-panorama.js').replaceAll('_cached','_cached_geoPano'),
 binaryAsset('geo-new.js').replaceAll('_cache','_cache_geoNew'),
 ...layers.map(name => read(name+'.js')),
 read('scene.js').replace("import survey from './survey.js';",()=>read('survey.js').replace('export default ','const survey=')),
 // StreetBatch and the downtown shader library extend the scene primitives.
 ...['downtown-map','downtown-materials','downtown-blocks','downtown-granville','downtown-theatres','downtown-square','downtown-street','downtown-life','downtown',
    'sea-highway','pacific-lifts','pacific-runs','pacific-surveys','pacific-streets','pacific-trees','pacific-materials','pacific-world','pacific-life',
    'pacific-channel','pacific-crossing','pacific-otter','pacific-docks','pacific-rail','pacific-inlet','pacific-banks','pacific-deck','pacific-port','pacific-ogden','pacific-strait','pacific-garden','pacific-beach','pacific-city','roadtrip-grid','roadtrip-grounds','roadtrip-cab','roadtrip-scenery','roadtrip','pacific-alpine','pacific-whistler','pacific'].map(name=>read(name+'.js'))
].join('\n');
const thumbs = fs.existsSync('thumbs.json') ? fs.readFileSync('thumbs.json','utf8') : '[]';
const assets = {
 coast:webp('coast'),region:webp('region'),island:webp('island'),metro:webp('metro'),bg:webp('bg'),tiles:webp('tiles'),
 atmosphere:webp('pacific-sky'),outcrop:webp('coast-range'),
 chart:webp('strait-flight'),
 relief:Object.fromEntries(['vancouver','highway','whistler','victoria'].map(k=>[k,webp('relief-'+k)])),
 pacific:{roadtrip:webp('roadtrip'),...Object.fromEntries(['vancouver','highway','whistler','victoria'].map(k=>[k,webp('pacific-'+k)]))},
 landcover:Object.fromEntries(['panorama','chief','wedge','porteau','joffre','cove','golden'].map(k=>[k,webp('terrain-'+k)]))
};

// A multi-megabyte data URL used as a module specifier is repeated in
// diagnostic stacks and source metadata. Use short, temporary object URLs
// instead. The terrain decoder already requires DecompressionStream.
const pack = (id,source) => '<script type="application/octet-stream" id="'+id+'">'+
  zlib.deflateSync(source,{level:9}).toString('base64')+'</script>';
async function loadTrailEngine(){
 const urls=[];
 async function inflate(id){
   const tag=document.getElementById(id);
   const data=trailBytes(tag.textContent);
   tag.remove();
   const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate'));
   return new Response(stream).text()
 }
 function openModule(source,dependency,url){
   const code=dependency?source.replaceAll(dependency,url):source;
   const link=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
   urls.push(link);
   return link;
 }
 try{
   const sources=await Promise.all(['trail-core','trail-three','trail-engine'].map(inflate));
   const core=openModule(sources[0]);
   const lib=openModule(sources[1],'./three.core.min.js',core);
   const main=openModule(sources[2],'./vendor/three.module.min.js',lib);
   return await import(main);
 }catch(error){
   document.querySelector('#loading span').textContent='Unable to start Vancouver Trails. Open in a recent version of Chrome or Edge.';
   throw error;
 }finally{
   for(const link of urls)URL.revokeObjectURL(link);
 }
}

const logic=[
 trailBytes.toString(),
 loadTrailEngine.toString(),
 'const {makeViewer,places,clamp,surveyAt,roadStops}=await loadTrailEngine();',
 'const localAssets='+JSON.stringify(assets)+';',
 read('soundscape.js'),
 read('village-guide.js'),
 read('field-guide.js'),
 read('trip-guide.js'),
 read('display.js'),
 read('main.js')
   .replace("import {createSoundscape} from './soundscape.js';",'')
   .replace("import {wildlifeGuide} from './field-guide.js';",'')
   .replace("import {villageGuide} from './village-guide.js';",'')
   .replace("import {makeViewer,places,clamp,surveyAt} from './scene.js';",'')
   .replace('window.VIEW_THUMBS||[]',()=>thumbs)
   .replace('./vendor/LICENSE',media('vendor/LICENSE','text/plain'))
].join('\n');
// Scripts are compressed into Blob modules and may be individually valid
// while exporting conflicting symbols when joined. Catch that before packing.
for(const [name,source] of [['engine',engine],['interface',logic]]){
 const check=require('node:child_process').spawnSync(process.execPath,['--input-type=module','--check'],
   {input:source,encoding:'utf8',maxBuffer:4*1024*1024});
 if(check.status!==0)throw Error('Invalid '+name+' module. '+(check.stderr||check.error))
}
const body=[
 pack('trail-core',read('vendor/three.core.min.js')),
 pack('trail-three',read('vendor/three.module.min.js')),
 pack('trail-engine',engine),
 '<script type="module">\n'+logic.replace(/<\/script/gi,'<\\/script')+'\n</script>',
 '<!--\n'+read('vendor/LICENSE')+'\n-->'
].join('\n');
const html=read('index.html')
 .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+read('style.css')+read('trip.css')+'</style>')
 .replace('<script type="module" src="./main.js"></script>',()=>body);
const target=process.argv[2]||'Vancouver-Explorer.html';
fs.writeFileSync(target,html);
console.log('offline bytes',fs.statSync(target).size);
