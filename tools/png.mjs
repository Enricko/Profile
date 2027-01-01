// Writes a pixel canvas as a PNG, each pixel `scale` times as big.
import { deflateSync } from 'node:zlib';

const TABLE = new Uint32Array(256).map((_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});

function chunk(type, data) {
  const out = Buffer.alloc(data.length + 12);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'latin1');
  data.copy(out, 8);
  let c = 0xffffffff;
  for (let i = 4; i < data.length + 8; i++) c = TABLE[(c ^ out[i]) & 255] ^ (c >>> 8);
  out.writeUInt32BE((c ^ 0xffffffff) >>> 0, data.length + 8);
  return out;
}

export function png({ w, h, px }, scale = 1) {
  const clear = px.some((c) => c >>> 24 !== 255), size = clear ? 4 : 3, line = w * scale * size + 1;
  const raw = Buffer.alloc(line * h * scale);
  for (let y = 0; y < h; y++) {
    const at = y * scale * line;
    let i = at + 1;
    for (let x = 0; x < w; x++) {
      const c = px[y * w + x];
      for (let k = 0; k < scale; k++) for (let b = 0; b < size; b++) raw[i++] = (c >>> (8 * b)) & 255;
    }
    for (let k = 1; k < scale; k++) raw.copy(raw, at + k * line, at, at + line);
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w * scale, 0);
  head.writeUInt32BE(h * scale, 4);
  head.set([8, clear ? 6 : 2], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
