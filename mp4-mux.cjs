// Reusable byte-exact ISO-BMFF faststart H.264 (avc1+colr) + AAC-LC (mp4a+esds) muxer.
const fs = require('node:fs');

function writeFaststartMp4(avccBuf, videoFrames, aacAscBuf, audioPackets, w, h, fps, outPath) {
  const cat = (...xs) => Buffer.concat(xs);
  const str = s => Buffer.from(s, 'ascii');
  const zero = n => Buffer.alloc(n);
  const u8 = (...xs) => Buffer.from(xs);
  const u16 = (...xs) => { const b = zero(xs.length * 2); xs.forEach((x, i) => b.writeUInt16BE(x, i * 2)); return b; };
  const u32 = (...xs) => { const b = zero(xs.length * 4); xs.forEach((x, i) => b.writeUInt32BE(x, i * 4)); return b; };
  const box = (type, ...xs) => cat(u32(8 + xs.reduce((n, x) => n + x.length, 0)), str(type), ...xs);
  const full = (type, flags, ...xs) => box(type, u32(flags), ...xs);
  const desc = (tag, ...xs) => {
    const body = cat(...xs), len = [body.length & 127];
    for (let n = body.length >>> 7; n; n >>>= 7) len.unshift(128 | (n & 127));
    return cat(u8(tag, ...len), body);
  };
  if (!videoFrames.length || !audioPackets.length) throw new Error('Both tracks must contain samples');
  const asc = Buffer.from(aacAscBuf ?? Buffer.from('1190', 'hex'));
  const video = videoFrames.map(f => Buffer.from(f.data));
  const audio = audioPackets.map(p => Buffer.from(p.data ?? p));
  const videoData = Buffer.concat(video), audioData = Buffer.concat(audio);
  const keys = videoFrames.flatMap((f, i) => f.key ? [i + 1] : []);
  if (keys[0] !== 1) throw new Error('First video sample must be a keyframe');

  const vDelta = Number.isInteger(fps) ? 1 : 1001;
  const vScale = Math.round(fps * vDelta), aScale = 48000, movieScale = 1000;
  const vDur = video.length * vDelta, aDur = audio.length * 1024;
  const vMovie = Math.ceil(vDur * movieScale / vScale);
  const aMovie = Math.ceil(aDur * movieScale / aScale);
  const matrix = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
  const ftyp = box('ftyp', str('mp42'), u32(0), str('isommp42avc1'));
  const mvhd = full('mvhd', 0, u32(0, 0, movieScale, Math.max(vMovie, aMovie), 0x10000),
    u16(0x100), zero(10), matrix, zero(24), u32(3));
  const dinf = box('dinf', full('dref', 0, u32(1), full('url ', 1)));
  const avc1 = box('avc1', zero(6), u16(1), zero(16), u16(w, h),
    u32(0x480000, 0x480000, 0), u16(1), zero(32), u16(24, 0xffff),
    box('avcC', Buffer.from(avccBuf)), box('colr', str('nclx'), u16(1, 1, 1), u8(0)));

  const avgRate = Math.round(audioData.length * 8 * aScale / aDur);
  let peak = 0, win = 0, maxPacket = 0;
  audio.forEach((p, i) => {
    win += p.length - (i >= 47 ? audio[i - 47].length : 0);
    peak = Math.max(peak, win * 8);
    maxPacket = Math.max(maxPacket, p.length);
  });
  const esds = full('esds', 0, desc(0x03, u16(2), u8(0),
    desc(0x04, u8(0x40, 0x15), u32(Math.max(1536, maxPacket)).subarray(1),
      u32(Math.max(peak, avgRate), avgRate), desc(0x05, asc)),
    desc(0x06, u8(2))));
  const mp4a = box('mp4a', zero(6), u16(1), zero(8), u16(2, 16, 0, 0), u32(aScale * 65536), esds);

  function trak(v, offset) {
    const samples = v ? video : audio, n = samples.length;
    const tkhd = full('tkhd', 7, u32(0, 0, v ? 1 : 2, 0, v ? vMovie : aMovie),
      zero(8), u16(0, 0, v ? 0 : 0x100, 0), matrix, u32(v ? w * 65536 : 0, v ? h * 65536 : 0));
    const mdhd = full('mdhd', 0, u32(0, 0, v ? vScale : aScale, v ? vDur : aDur), u16(0x55c4, 0));
    const hdlr = full('hdlr', 0, u32(0), str(v ? 'vide' : 'soun'), zero(12), str(v ? 'VideoHandler\0' : 'SoundHandler\0'));
    const mediaHeader = v ? full('vmhd', 1, zero(8)) : full('smhd', 0, zero(4));
    const sizes = zero(n * 4);
    samples.forEach((s, i) => sizes.writeUInt32BE(s.length, i * 4));
    const stbl = box('stbl', full('stsd', 0, u32(1), v ? avc1 : mp4a),
      full('stts', 0, u32(1, n, v ? vDelta : 1024)),
      v ? full('stss', 0, u32(keys.length), Buffer.concat(keys.map(k => u32(k)))) : zero(0),
      full('stsc', 0, u32(1, 1, n, 1)), full('stsz', 0, u32(0, n), sizes),
      full('stco', 0, u32(1, offset)));
    return box('trak', tkhd, box('mdia', mdhd, hdlr, box('minf', mediaHeader, dinf, stbl)));
  }

  const makeMoov = (vo, ao) => box('moov', mvhd, trak(true, vo), trak(false, ao));
  const placeholder = makeMoov(0, 0);
  const mdatPayloadOffset = ftyp.length + placeholder.length + 8;
  const moov = makeMoov(mdatPayloadOffset, mdatPayloadOffset + videoData.length);
  if (moov.length !== placeholder.length) throw new Error('Unexpected moov size change');
  fs.writeFileSync(outPath, cat(ftyp, moov, box('mdat', videoData, audioData)));
  return { ftypLen: ftyp.length, moovLen: moov.length, mdatOff: ftyp.length + moov.length, totalBytes: fs.statSync(outPath).size };
}

module.exports = { writeFaststartMp4 };
