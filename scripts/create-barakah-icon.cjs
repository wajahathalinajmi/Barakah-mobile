const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const size = 512;
const scale = size / 64;
const background = [39, 74, 59, 255];
const emblem = [233, 236, 189, 255];
const star = [[0,-22],[4,-7],[15,-15],[7,-4],[22,0],[7,4],[15,15],[4,7],[0,22],[-4,7],[-15,15],[-7,4],[-22,0],[-7,-4],[-15,-15],[-4,-7]].map(([x,y]) => [32+x,32+y]);

function insidePolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]; const [xj, yj] = points[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function colorAt(x, y) {
  const radius = 18;
  const cx = Math.max(radius, Math.min(64 - radius, x));
  const cy = Math.max(radius, Math.min(64 - radius, y));
  if ((x - cx) ** 2 + (y - cy) ** 2 > radius ** 2) return [0,0,0,0];
  if (x >= 28.8 && x <= 35.2 && y >= 28.8 && y <= 35.2 && (x - 32) ** 2 + (y - 32) ** 2 <= 3.2 ** 2) return background;
  if (insidePolygon(x, y, star)) return emblem;
  return background;
}

function crc32(buffer) {
  let crc = -1;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4); checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}

const raw = Buffer.alloc((size * 4 + 1) * size);
for (let py = 0; py < size; py++) {
  const row = py * (size * 4 + 1); raw[row] = 0;
  for (let px = 0; px < size; px++) {
    const samples = [[.25,.25],[.75,.25],[.25,.75],[.75,.75]];
    const sums = [0,0,0,0];
    for (const [sx, sy] of samples) {
      const rgba = colorAt((px + sx) / scale, (py + sy) / scale);
      for (let channel = 0; channel < 4; channel++) sums[channel] += rgba[channel];
    }
    const offset = row + 1 + px * 4;
    for (let channel = 0; channel < 4; channel++) raw[offset + channel] = Math.round(sums[channel] / samples.length);
  }
}

const header = Buffer.alloc(13); header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6;
const png = Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'icon.png'), png);
