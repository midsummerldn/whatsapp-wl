/**
 * Generates icons/icon16.png, icon48.png, icon128.png
 * Pure Node.js — no external dependencies.
 * Run: node generate-icons.js
 */
'use strict';
const zlib = require('zlib');
const fs   = require('fs');
const path = require('path');

// CRC32 (required by PNG spec)
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4); crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crcBuf]);
}

function makePNG(size, draw) {
  // RGBA pixel buffer
  const px = new Uint8Array(size * size * 4); // transparent by default

  function setPixel(x, y, r, g, b, a = 255) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = (y * size + x) * 4;
    px[i] = r; px[i+1] = g; px[i+2] = b; px[i+3] = a;
  }

  function fillRoundRect(x, y, w, h, rx, r, g, b, a = 255) {
    for (let py = y; py < y + h; py++) {
      for (let qx = x; qx < x + w; qx++) {
        const lx = qx - x, ly = py - y;
        let skip = false;
        if      (lx < rx     && ly < rx    ) skip = Math.hypot(lx - rx,     ly - rx)     > rx;
        else if (lx >= w-rx  && ly < rx    ) skip = Math.hypot(lx-(w-1-rx), ly - rx)     > rx;
        else if (lx < rx     && ly >= h-rx ) skip = Math.hypot(lx - rx,     ly-(h-1-rx)) > rx;
        else if (lx >= w-rx  && ly >= h-rx ) skip = Math.hypot(lx-(w-1-rx), ly-(h-1-rx)) > rx;
        if (!skip) setPixel(qx, py, r, g, b, a);
      }
    }
  }

  draw({ fillRoundRect, size });

  // PNG scanlines: filter byte 0 (None) + RGBA
  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 4);
    row[0] = 0;
    for (let x = 0; x < size; x++) {
      const si = (y * size + x) * 4, di = 1 + x * 4;
      row[di]=px[si]; row[di+1]=px[si+1]; row[di+2]=px[si+2]; row[di+3]=px[si+3];
    }
    rows.push(row);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8]=8; ihdr[9]=6; // 8-bit RGBA

  return Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]),   // PNG signature
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(Buffer.concat(rows))),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// Icon design: dark rounded square + blue bar (work) + green bar (personal)
function drawIcon({ fillRoundRect, size }) {
  const corner = Math.round(size * 0.18);

  // Background #1f2937
  fillRoundRect(0, 0, size, size, corner, 31, 41, 55);

  const barH  = Math.max(2, Math.round(size * 0.17));
  const barW  = Math.round(size * 0.60);
  const barX  = Math.round((size - barW) / 2);
  const gap   = Math.max(2, Math.round(size * 0.09));
  const startY = Math.round((size - (barH * 2 + gap)) / 2);
  const barR  = Math.floor(barH / 2);

  // Work bar — blue #3b82f6
  fillRoundRect(barX, startY, barW, barH, barR, 59, 130, 246);

  // Personal bar — green #22c55e
  fillRoundRect(barX, startY + barH + gap, barW, barH, barR, 34, 197, 94);
}

const outDir = path.join(__dirname, 'icons');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

for (const size of [16, 48, 128]) {
  const out = path.join(outDir, `icon${size}.png`);
  fs.writeFileSync(out, makePNG(size, drawIcon));
  console.log(`icons/icon${size}.png`);
}
console.log('Done.');
