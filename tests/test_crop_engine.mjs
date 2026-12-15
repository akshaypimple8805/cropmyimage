import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CropEngine = require('../js/crop-engine.js');

function readU16LE(buf, offset) {
  return buf[offset] | (buf[offset + 1] << 8);
}

function readU32LE(buf, offset) {
  return (buf[offset] | (buf[offset + 1] << 8) | (buf[offset + 2] << 16) | (buf[offset + 3] << 24)) >>> 0;
}

test('parseRatio parses aspect strings and rejects free/invalid values', () => {
  assert.ok(Math.abs(CropEngine.parseRatio('16:9') - 16 / 9) < 1e-9);
  assert.ok(Math.abs(CropEngine.parseRatio('4:3') - 4 / 3) < 1e-9);
  assert.equal(CropEngine.parseRatio('1:1'), 1);
  assert.ok(Math.abs(CropEngine.parseRatio('4/5') - 0.8) < 1e-9);
  assert.equal(CropEngine.parseRatio('free'), null);
  assert.equal(CropEngine.parseRatio('auto'), null);
  assert.equal(CropEngine.parseRatio('0:9'), null);
  assert.equal(CropEngine.parseRatio(null), null);
});

test('clampCropRect keeps box in bounds, enforces min 8x8, and locks aspect ratio', () => {
  // Out of bounds negative origin and oversize width/height
  const clamped = CropEngine.clampCropRect({ x: -40, y: -20, w: 1500, h: 900 }, 1000, 800, null);
  assert.deepEqual(clamped, { x: 0, y: 0, w: 1000, h: 800 });

  // Minimum 8x8 enforcement
  const minRect = CropEngine.clampCropRect({ x: 998, y: 798, w: 2, h: 3 }, 1000, 800, null);
  assert.equal(minRect.w, 8);
  assert.equal(minRect.h, 8);
  assert.ok(minRect.x + minRect.w <= 1000);
  assert.ok(minRect.y + minRect.h <= 800);

  // Aspect ratio lock 16:9
  const ratioRect = CropEngine.clampCropRect({ x: 50, y: 50, w: 800, h: 800 }, 1000, 800, 16 / 9);
  assert.equal(ratioRect.w, 800);
  assert.equal(ratioRect.h, 450);
  assert.ok(ratioRect.x >= 0 && ratioRect.y >= 0);
  assert.ok(ratioRect.x + ratioRect.w <= 1000);
  assert.ok(ratioRect.y + ratioRect.h <= 800);

  // Constrained height with ratio lock 1:1
  const sq = CropEngine.clampCropRect({ x: 10, y: 10, w: 900, h: 900 }, 1000, 500, 1);
  assert.equal(sq.w, 500);
  assert.equal(sq.h, 500);
});

test('computeFitScale computes uniform contain scale factor', () => {
  assert.equal(CropEngine.computeFitScale(500, 500, 1000, 500), 0.5);
  assert.equal(CropEngine.computeFitScale(400, 300, 800, 1200), 0.25);
  assert.equal(CropEngine.computeFitScale(0, 300, 800, 600), 0);
});

test('computeAutoTrimBounds detects uniform white and transparent screenshot borders', () => {
  // Synthetic 100x80 RGBA white-bordered screenshot with inner 50x40 dark content at (25, 20)
  const w = 100;
  const h = 80;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < rgba.length; i += 4) {
    rgba[i] = 255;
    rgba[i + 1] = 255;
    rgba[i + 2] = 255;
    rgba[i + 3] = 255;
  }
  for (let y = 20; y < 60; y += 1) {
    for (let x = 25; x < 75; x += 1) {
      const idx = (y * w + x) * 4;
      rgba[idx] = 18;
      rgba[idx + 1] = 120;
      rgba[idx + 2] = 87;
      rgba[idx + 3] = 255;
    }
  }
  const trimmedWhite = CropEngine.computeAutoTrimBounds(rgba, w, h, 16);
  assert.deepEqual(trimmedWhite, { x: 25, y: 20, w: 50, h: 40 });

  // Synthetic 60x60 transparent margin with inner 20x30 opaque content at (15, 10)
  const tw = 60;
  const th = 60;
  const tRgba = new Uint8ClampedArray(tw * th * 4);
  for (let y = 10; y < 40; y += 1) {
    for (let x = 15; x < 35; x += 1) {
      const idx = (y * tw + x) * 4;
      tRgba[idx] = 200;
      tRgba[idx + 1] = 100;
      tRgba[idx + 2] = 50;
      tRgba[idx + 3] = 255;
    }
  }
  const trimmedAlpha = CropEngine.computeAutoTrimBounds(tRgba, tw, th, 10);
  assert.deepEqual(trimmedAlpha, { x: 15, y: 10, w: 20, h: 30 });
});

test('computeNoCropSquare centers landscape and portrait photos without cropping', () => {
  const land = CropEngine.computeNoCropSquare(1200, 800, 1);
  assert.equal(land.canvasW, 1200);
  assert.equal(land.canvasH, 1200);
  assert.equal(land.drawX, 0);
  assert.equal(land.drawY, 200);
  assert.equal(land.drawW, 1200);
  assert.equal(land.drawH, 800);

  const port = CropEngine.computeNoCropSquare(600, 1000, 1);
  assert.equal(port.canvasW, 1000);
  assert.equal(port.canvasH, 1000);
  assert.equal(port.drawX, 200);
  assert.equal(port.drawY, 0);
  assert.equal(port.drawW, 600);
  assert.equal(port.drawH, 1000);

  const wide = CropEngine.computeNoCropSquare(1000, 1000, 16 / 9);
  assert.equal(wide.canvasW, 1778);
  assert.equal(wide.canvasH, 1000);
  assert.equal(wide.drawX, 389);
  assert.equal(wide.drawY, 0);
});

test('computeShapePath traces circle, oval, rounded, star, heart, and hexagon cleanly', () => {
  function createMockCtx() {
    const calls = [];
    return {
      calls,
      beginPath() { calls.push(['beginPath']); },
      closePath() { calls.push(['closePath']); },
      arc(...args) { calls.push(['arc', ...args]); },
      ellipse(...args) { calls.push(['ellipse', ...args]); },
      moveTo(...args) { calls.push(['moveTo', ...args]); },
      lineTo(...args) { calls.push(['lineTo', ...args]); },
      quadraticCurveTo(...args) { calls.push(['quadraticCurveTo', ...args]); },
      bezierCurveTo(...args) { calls.push(['bezierCurveTo', ...args]); }
    };
  }

  // Circle
  const cCtx = createMockCtx();
  CropEngine.computeShapePath(cCtx, 100, 100, 60, 40, 'circle');
  assert.equal(cCtx.calls[0][0], 'beginPath');
  assert.equal(cCtx.calls[1][0], 'arc');
  assert.equal(cCtx.calls[1][3], 40);
  assert.equal(cCtx.calls[cCtx.calls.length - 1][0], 'closePath');

  // Oval
  const oCtx = createMockCtx();
  CropEngine.computeShapePath(oCtx, 100, 100, 80, 50, 'oval');
  assert.equal(oCtx.calls[1][0], 'ellipse');
  assert.equal(oCtx.calls[1][3], 80);
  assert.equal(oCtx.calls[1][4], 50);
  assert.equal(oCtx.calls[oCtx.calls.length - 1][0], 'closePath');

  // Rounded
  const rCtx = createMockCtx();
  CropEngine.computeShapePath(rCtx, 100, 100, 50, 50, 'rounded', 12);
  assert.equal(rCtx.calls.filter((c) => c[0] === 'quadraticCurveTo').length, 4);
  assert.equal(rCtx.calls[rCtx.calls.length - 1][0], 'closePath');

  // 5-point Star (1 moveTo + 9 lineTo = 10 vertices)
  const sCtx = createMockCtx();
  CropEngine.computeShapePath(sCtx, 100, 100, 50, 50, 'star');
  assert.equal(sCtx.calls.filter((c) => c[0] === 'moveTo').length, 1);
  assert.equal(sCtx.calls.filter((c) => c[0] === 'lineTo').length, 9);
  assert.equal(sCtx.calls[sCtx.calls.length - 1][0], 'closePath');

  // Heart (1 moveTo + 4 bezierCurveTo)
  const hCtx = createMockCtx();
  CropEngine.computeShapePath(hCtx, 100, 100, 50, 50, 'heart');
  assert.equal(hCtx.calls.filter((c) => c[0] === 'moveTo').length, 1);
  assert.equal(hCtx.calls.filter((c) => c[0] === 'bezierCurveTo').length, 4);
  assert.equal(hCtx.calls[hCtx.calls.length - 1][0], 'closePath');

  // Hexagon (1 moveTo + 5 lineTo = 6 vertices)
  const xCtx = createMockCtx();
  CropEngine.computeShapePath(xCtx, 100, 100, 50, 50, 'hexagon');
  assert.equal(xCtx.calls.filter((c) => c[0] === 'moveTo').length, 1);
  assert.equal(xCtx.calls.filter((c) => c[0] === 'lineTo').length, 5);
  assert.equal(xCtx.calls[xCtx.calls.length - 1][0], 'closePath');
});

test('applyBlurPatch pixelates center region and preserves outer pixels', () => {
  const w = 40;
  const h = 40;
  const rgba = new Uint8ClampedArray(w * h * 4);
  // Create high-contrast checkerboard pattern across image
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = (y * w + x) * 4;
      const isDark = (x + y) % 2 === 0;
      rgba[idx] = isDark ? 20 : 240;
      rgba[idx + 1] = isDark ? 20 : 240;
      rgba[idx + 2] = isDark ? 20 : 240;
      rgba[idx + 3] = 255;
    }
  }

  const cornerBefore = rgba[0];
  CropEngine.applyBlurPatch(rgba, w, h, 20, 20, 8, 8);

  // Corner (0,0) outside radius must remain untouched
  assert.equal(rgba[0], cornerBefore);

  // Center pixels inside same 8x8 mosaic block (16..23, 16..23) must be uniformly averaged (~130)
  const p1 = (20 * w + 20) * 4;
  const p2 = (20 * w + 21) * 4;
  assert.equal(rgba[p1], rgba[p2]);
  assert.ok(rgba[p1] > 100 && rgba[p1] < 160);
});

test('buildZipBlob writes valid PKZIP Store archive with PK0304, PK0102, and PK0506 signatures', async () => {
  const fileA = new Uint8Array([1, 2, 3, 4, 5]);
  const fileB = new Uint8Array([10, 20, 30, 40]);
  const blob = CropEngine.buildZipBlob([
    { name: 'crop_01.png', data: fileA },
    { name: 'crop_02.png', data: fileB }
  ]);

  assert.equal(blob.type, 'application/zip');
  const bytes = new Uint8Array(await blob.arrayBuffer());

  // First local file header signature PK\x03\x04
  assert.equal(readU32LE(bytes, 0), 0x04034b50);

  // End of Central Directory signature PK\x05\x06 at bytes.length - 22
  const eocdOff = bytes.length - 22;
  assert.equal(readU32LE(bytes, eocdOff), 0x06054b50);
  assert.equal(readU16LE(bytes, eocdOff + 8), 2);
  assert.equal(readU16LE(bytes, eocdOff + 10), 2);

  // Central directory starts with PK\x01\x02
  const cdOff = readU32LE(bytes, eocdOff + 16);
  assert.equal(readU32LE(bytes, cdOff), 0x02014b50);

  const ascii = Buffer.from(bytes).toString('latin1');
  assert.ok(ascii.includes('crop_01.png'));
  assert.ok(ascii.includes('crop_02.png'));
});

test('buildPdfBlob writes valid multi-page PDF 1.4 with Image XObjects and exact aspect MediaBox', async () => {
  const fakeJpeg1 = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
  const fakeJpeg2 = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x11, 0xff, 0xd9]);

  const blob = CropEngine.buildPdfBlob([
    { data: fakeJpeg1, width: 1200, height: 800 },
    { data: fakeJpeg2, width: 500, height: 500 }
  ]);

  assert.equal(blob.type, 'application/pdf');
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const text = Buffer.from(bytes).toString('latin1');

  assert.ok(text.startsWith('%PDF-1.4\n'));
  assert.ok(text.includes('/Count 2'));
  assert.ok(text.includes('/Subtype /Image'));
  assert.ok(text.includes('/Filter /DCTDecode'));
  assert.ok(text.includes('/Width 1200 /Height 800'));
  assert.ok(text.includes('/Width 500 /Height 500'));
  assert.ok(text.includes('/MediaBox [0 0 900.00 600.00]'));
  assert.ok(text.includes('/MediaBox [0 0 375.00 375.00]'));
  assert.ok(text.trimEnd().endsWith('%%EOF'));
});
