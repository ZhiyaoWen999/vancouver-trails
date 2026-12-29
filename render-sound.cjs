// Schedule a little ahead without building hundreds of future sources and
// thousands of automation events at once. Keep one continuous graph so the
// stereo echoes, ambient loops and footsteps carry through scene changes.
module.exports = async function renderSound(context,frames,fps,schedule) {
  const block=4*fps; // four seconds is a whole number of 128-sample blocks at 48 kHz
  let render;
  for(let start=0;start<frames;start+=block){
    const end=Math.min(start+block,frames);
    for(let i=start;i<end;i++)schedule(i,i/fps);
    const paused=end<frames?context.suspend(end/fps):null;
    if(!render)render=context.startRendering();
    else await context.resume();
    if(paused)await paused;
  }
  return render;
};
