/*!
 * CropMyImage - Zero-Dependency Client-Side Canvas, Shape Mask, Redaction, ZIP & PDF Engine
 * UMD Module: window.CropEngine (Browser) / module.exports (Node 22)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CropEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MIN_CROP_SIZE = 8;
  var MAX_CANVAS_DIM = 4096;

  var PRESET_SPECS = {
    '1:1': { ratio: '1:1', width: null, height: null },
    '16:9': { ratio: '16:9', width: null, height: null },
    '4:3': { ratio: '4:3', width: null, height: null },
    '3:2': { ratio: '3:2', width: null, height: null },
    '4:5': { ratio: '4:5', width: null, height: null },
    '9:16': { ratio: '9:16', width: null, height: null },
    'yt-thumb': { ratio: '16:9', width: 1280, height: 720 },
    'yt-banner': { ratio: '16:9', width: 2560, height: 1440 },
    'ig-post': { ratio: '4:5', width: 1080, height: 1350 },
    'ig-square': { ratio: '1:1', width: 1080, height: 1080 },
    'ig-portrait': { ratio: '4:5', width: 1080, height: 1350 },
    'ig-story': { ratio: '9:16', width: 1080, height: 1920 },
    'wa-dp': { ratio: '1:1', width: 500, height: 500 },
    'whatsapp-dp': { ratio: '1:1', width: 500, height: 500 },
    'linkedin-banner': { ratio: '4:1', width: 1584, height: 396 },
    'linkedin-post': { ratio: '1200:627', width: 1200, height: 627 },
    'x-header': { ratio: '3:1', width: 1500, height: 500 },
    'x-post': { ratio: '16:9', width: 1600, height: 900 },
    'passport-us': { ratio: '1:1', width: 600, height: 600 },
    'us-passport': { ratio: '1:1', width: 600, height: 600 },
    'passport-in': { ratio: '413:531', width: 413, height: 531 },
    'pan-in': { ratio: '1:1', width: 213, height: 213 },
    'india-pan': { ratio: '1:1', width: 213, height: 213 }
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /**
   * Parses aspect ratio expressions like "16:9", "4:3", "1:1", "4/5", "2x2", or numeric strings.
   * Returns positive finite number or null for free/auto/invalid.
   */
  function parseRatio(ratioInput) {
    if (ratioInput === null || ratioInput === undefined) return null;
    if (typeof ratioInput === 'number') {
      return isFinite(ratioInput) && ratioInput > 0 ? ratioInput : null;
    }
    var raw = String(ratioInput).trim().toLowerCase();
    if (!raw || raw === 'free' || raw === 'auto' || raw === 'orig' || raw === 'original' || raw === 'custom') {
      return null;
    }
    var match = raw.match(/^(\d+(?:\.\d+)?)\s*[:\/x]\s*(\d+(?:\.\d+)?)$/);
    if (match) {
      var a = parseFloat(match[1]);
      var b = parseFloat(match[2]);
      if (isFinite(a) && isFinite(b) && a > 0 && b > 0) {
        return a / b;
      }
      return null;
    }
    var num = parseFloat(raw);
    return isFinite(num) && num > 0 ? num : null;
  }

  /**
   * Keeps crop rectangle strictly inside [0..imgW, 0..imgH] with min 8x8 size
   * and optional positive aspect ratio lock (w / h = ratioNum).
   */
  function clampCropRect(rect, imgW, imgH, ratioNum) {
    var iw = Math.max(0, Number(imgW) || 0);
    var ih = Math.max(0, Number(imgH) || 0);
    if (iw <= 0 || ih <= 0) {
      return { x: 0, y: 0, w: 0, h: 0 };
    }

    var minW = Math.min(MIN_CROP_SIZE, iw);
    var minH = Math.min(MIN_CROP_SIZE, ih);

    var r = rect || {};
    var x = Number(r.x);
    var y = Number(r.y);
    var w = Number(r.w !== undefined ? r.w : r.width);
    var h = Number(r.h !== undefined ? r.h : r.height);

    if (!isFinite(x)) x = 0;
    if (!isFinite(y)) y = 0;
    if (!isFinite(w) || w <= 0) w = iw;
    if (!isFinite(h) || h <= 0) h = ih;

    w = clamp(w, minW, iw);
    h = clamp(h, minH, ih);

    var ratio = typeof ratioNum === 'string' ? parseRatio(ratioNum) : Number(ratioNum);
    if (isFinite(ratio) && ratio > 0) {
      h = w / ratio;
      if (h > ih) {
        h = ih;
        w = h * ratio;
      }
      if (w > iw) {
        w = iw;
        h = w / ratio;
      }
      if (w < minW) {
        w = minW;
        h = w / ratio;
        if (h > ih) {
          h = ih;
          w = h * ratio;
        }
      }
      if (h < minH) {
        h = minH;
        w = h * ratio;
        if (w > iw) {
          w = iw;
          h = w / ratio;
        }
      }
      w = clamp(w, minW, iw);
      h = clamp(h, minH, ih);
    }

    var outW = clamp(Math.round(w), minW, iw);
    var outH = clamp(Math.round(h), minH, ih);
    var outX = clamp(Math.round(x), 0, Math.max(0, iw - outW));
    var outY = clamp(Math.round(y), 0, Math.max(0, ih - outH));

    return {
      x: outX,
      y: outY,
      w: outW,
      h: outH
    };
  }

  /**
   * Computes uniform scale factor to fit imgW x imgH inside boxW x boxH.
   */
  function computeFitScale(boxW, boxH, imgW, imgH) {
    var bw = Number(boxW) || 0;
    var bh = Number(boxH) || 0;
    var iw = Number(imgW) || 0;
    var ih = Number(imgH) || 0;
    if (bw <= 0 || bh <= 0 || iw <= 0 || ih <= 0) {
      return 0;
    }
    return Math.min(bw / iw, bh / ih);
  }

  /**
   * Computes centered fit placement inside boxW x boxH.
   */
  function computeFitRect(boxW, boxH, imgW, imgH) {
    var scale = computeFitScale(boxW, boxH, imgW, imgH);
    var w = imgW * scale;
    var h = imgH * scale;
    return {
      scale: scale,
      x: (boxW - w) / 2,
      y: (boxH - h) / 2,
      w: w,
      h: h
    };
  }

  /**
   * Scans an RGBA pixel buffer for uniform white, black, solid-color, or transparent margins
   * and returns the trimmed inner bounding box { x, y, w, h }.
   */
  function computeAutoTrimBounds(rgba, width, height, tolerance) {
    var w = Math.max(0, Math.floor(Number(width) || 0));
    var h = Math.max(0, Math.floor(Number(height) || 0));
    if (w <= 0 || h <= 0 || !rgba || rgba.length < w * h * 4) {
      return { x: 0, y: 0, w: w, h: h };
    }

    var tol = tolerance === undefined || tolerance === null ? 16 : Math.max(0, Number(tolerance) || 0);

    // Sample top-left corner as reference background
    var bgR = rgba[0];
    var bgG = rgba[1];
    var bgB = rgba[2];
    var bgA = rgba[3];

    // Check if corners are transparent
    var trIdx = (w - 1) * 4;
    var blIdx = ((h - 1) * w) * 4;
    var brIdx = ((h - 1) * w + (w - 1)) * 4;
    var cornerAlphaCount = 0;
    if (bgA <= tol) cornerAlphaCount += 1;
    if (rgba[trIdx + 3] <= tol) cornerAlphaCount += 1;
    if (rgba[blIdx + 3] <= tol) cornerAlphaCount += 1;
    if (rgba[brIdx + 3] <= tol) cornerAlphaCount += 1;
    var trimAlphaOnly = cornerAlphaCount >= 3;

    function isBgPixel(idx) {
      var a = rgba[idx + 3];
      if (a <= tol) return true;
      if (trimAlphaOnly) return false;
      return (
        Math.abs(rgba[idx] - bgR) <= tol &&
        Math.abs(rgba[idx + 1] - bgG) <= tol &&
        Math.abs(rgba[idx + 2] - bgB) <= tol &&
        Math.abs(a - bgA) <= tol
      );
    }

    var minX = w;
    var minY = h;
    var maxX = -1;
    var maxY = -1;

    for (var y = 0; y < h; y += 1) {
      var rowOffset = y * w * 4;
      for (var x = 0; x < w; x += 1) {
        var idx = rowOffset + x * 4;
        if (!isBgPixel(idx)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      return { x: 0, y: 0, w: w, h: h };
    }

    return {
      x: minX,
      y: minY,
      w: maxX - minX + 1,
      h: maxY - minY + 1
    };
  }

  /**
   * Computes centered placement inside a padded canvas of targetRatio
   * so an image fits 100% cleanly without cropping any pixels.
   */
  function computeNoCropSquare(imgW, imgH, targetRatio) {
    var iw = Math.max(1, Math.round(Number(imgW) || 0));
    var ih = Math.max(1, Math.round(Number(imgH) || 0));
    var ratio = typeof targetRatio === 'string' ? parseRatio(targetRatio) : Number(targetRatio);
    if (!isFinite(ratio) || ratio <= 0) {
      ratio = 1;
    }

    var canvasW;
    var canvasH;
    var imgRatio = iw / ih;
    if (imgRatio >= ratio) {
      canvasW = iw;
      canvasH = Math.max(ih, Math.round(iw / ratio));
    } else {
      canvasH = ih;
      canvasW = Math.max(iw, Math.round(ih * ratio));
    }

    var drawX = Math.round((canvasW - iw) / 2);
    var drawY = Math.round((canvasH - ih) / 2);

    return {
      canvasW: canvasW,
      canvasH: canvasH,
      width: canvasW,
      height: canvasH,
      drawX: drawX,
      drawY: drawY,
      x: drawX,
      y: drawY,
      drawW: iw,
      drawH: ih,
      w: iw,
      h: ih,
      scale: 1
    };
  }

  /**
   * Traces a closed clipping or stroke path on a 2D CanvasRenderingContext2D.
   * Supports: circle, oval, rounded, star (5-point), heart, hexagon, rect.
   */
  function computeShapePath(ctx, cx, cy, rx, ry, shape, borderRadiusPx) {
    if (!ctx) return;
    var kind = String(shape || 'circle').toLowerCase();
    var rX = Math.max(1, Number(rx) || 1);
    var rY = Math.max(1, Number(ry) || 1);

    ctx.beginPath();

    if (kind === 'circle') {
      var r = Math.min(rX, rY);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      return;
    }

    if (kind === 'oval' || kind === 'ellipse') {
      if (typeof ctx.ellipse === 'function') {
        ctx.ellipse(cx, cy, rX, rY, 0, 0, Math.PI * 2);
      } else {
        // 4-cubic-bezier ellipse approximation for minimal mock contexts
        var kappa = 0.5522847498307936;
        var ox = rX * kappa;
        var oy = rY * kappa;
        ctx.moveTo(cx - rX, cy);
        ctx.bezierCurveTo(cx - rX, cy - oy, cx - ox, cy - rY, cx, cy - rY);
        ctx.bezierCurveTo(cx + ox, cy - rY, cx + rX, cy - oy, cx + rX, cy);
        ctx.bezierCurveTo(cx + rX, cy + oy, cx + ox, cy + rY, cx, cy + rY);
        ctx.bezierCurveTo(cx - ox, cy + rY, cx - rX, cy + oy, cx - rX, cy);
      }
      ctx.closePath();
      return;
    }

    if (kind === 'rounded') {
      var x0 = cx - rX;
      var y0 = cy - rY;
      var x1 = cx + rX;
      var y1 = cy + rY;
      var rad = borderRadiusPx !== undefined && borderRadiusPx !== null
        ? Number(borderRadiusPx)
        : Math.min(rX, rY) * 0.28;
      rad = clamp(isFinite(rad) ? rad : 0, 0, Math.min(rX, rY));

      ctx.moveTo(x0 + rad, y0);
      ctx.lineTo(x1 - rad, y0);
      ctx.quadraticCurveTo(x1, y0, x1, y0 + rad);
      ctx.lineTo(x1, y1 - rad);
      ctx.quadraticCurveTo(x1, y1, x1 - rad, y1);
      ctx.lineTo(x0 + rad, y1);
      ctx.quadraticCurveTo(x0, y1, x0, y1 - rad);
      ctx.lineTo(x0, y0 + rad);
      ctx.quadraticCurveTo(x0, y0, x0 + rad, y0);
      ctx.closePath();
      return;
    }

    if (kind === 'star') {
      var spikes = 5;
      var innerScale = 0.42;
      var startAngle = -Math.PI / 2;
      for (var i = 0; i < spikes * 2; i += 1) {
        var angle = startAngle + (i * Math.PI) / spikes;
        var mult = i % 2 === 0 ? 1 : innerScale;
        var px = cx + Math.cos(angle) * rX * mult;
        var py = cy + Math.sin(angle) * rY * mult;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
      return;
    }

    if (kind === 'heart') {
      var topY = cy - rY * 0.35;
      var bottomY = cy + rY * 0.92;
      ctx.moveTo(cx, topY);
      ctx.bezierCurveTo(
        cx - rX * 0.15, cy - rY * 0.95,
        cx - rX * 1.05, cy - rY * 0.85,
        cx - rX * 0.95, cy - rY * 0.1
      );
      ctx.bezierCurveTo(
        cx - rX * 0.88, cy + rY * 0.42,
        cx - rX * 0.35, cy + rY * 0.68,
        cx, bottomY
      );
      ctx.bezierCurveTo(
        cx + rX * 0.35, cy + rY * 0.68,
        cx + rX * 0.88, cy + rY * 0.42,
        cx + rX * 0.95, cy - rY * 0.1
      );
      ctx.bezierCurveTo(
        cx + rX * 1.05, cy - rY * 0.85,
        cx + rX * 0.15, cy - rY * 0.95,
        cx, topY
      );
      ctx.closePath();
      return;
    }

    if (kind === 'hexagon') {
      var hexStart = -Math.PI / 2;
      for (var hIdx = 0; hIdx < 6; hIdx += 1) {
        var hAngle = hexStart + (hIdx * Math.PI) / 3;
        var hx = cx + Math.cos(hAngle) * rX;
        var hy = cy + Math.sin(hAngle) * rY;
        if (hIdx === 0) {
          ctx.moveTo(hx, hy);
        } else {
          ctx.lineTo(hx, hy);
        }
      }
      ctx.closePath();
      return;
    }

    // Default rectangle
    ctx.moveTo(cx - rX, cy - rY);
    ctx.lineTo(cx + rX, cy - rY);
    ctx.lineTo(cx + rX, cy + rY);
    ctx.lineTo(cx - rX, cy + rY);
    ctx.closePath();
  }

  /**
   * Applies mosaic / pixelate redaction inside circular brush (cx, cy, radius)
   * on an RGBA pixel buffer in-place and returns the buffer.
   */
  function applyBlurPatch(rgba, width, height, cx, cy, radius, blockSize) {
    var w = Math.floor(Number(width) || 0);
    var h = Math.floor(Number(height) || 0);
    if (!rgba || w <= 0 || h <= 0 || rgba.length < w * h * 4) {
      return rgba;
    }

    var r = Math.max(1, Number(radius) || 18);
    var bs = Math.max(2, Math.round(Number(blockSize) || 10));
    var rSq = r * r;

    var minX = clamp(Math.floor(cx - r), 0, w - 1);
    var maxX = clamp(Math.ceil(cx + r), 0, w - 1);
    var minY = clamp(Math.floor(cy - r), 0, h - 1);
    var maxY = clamp(Math.ceil(cy + r), 0, h - 1);

    var startBx = Math.floor(minX / bs) * bs;
    var startBy = Math.floor(minY / bs) * bs;

    for (var by = startBy; by <= maxY; by += bs) {
      var endY = Math.min(h, by + bs);
      for (var bx = startBx; bx <= maxX; bx += bs) {
        var endX = Math.min(w, bx + bs);

        var sumR = 0;
        var sumG = 0;
        var sumB = 0;
        var sumA = 0;
        var count = 0;
        var hasCirclePixel = false;

        for (var py = Math.max(0, by); py < endY; py += 1) {
          var dy = py - cy;
          var dySq = dy * dy;
          var rowOff = py * w * 4;
          for (var px = Math.max(0, bx); px < endX; px += 1) {
            var dx = px - cx;
            if (dx * dx + dySq <= rSq) {
              hasCirclePixel = true;
            }
            var idx = rowOff + px * 4;
            sumR += rgba[idx];
            sumG += rgba[idx + 1];
            sumB += rgba[idx + 2];
            sumA += rgba[idx + 3];
            count += 1;
          }
        }

        if (!hasCirclePixel || count === 0) continue;

        var avgR = Math.round(sumR / count);
        var avgG = Math.round(sumG / count);
        var avgB = Math.round(sumB / count);
        var avgA = Math.round(sumA / count);

        for (var wy = Math.max(0, by); wy < endY; wy += 1) {
          var wdy = wy - cy;
          var wdySq = wdy * wdy;
          var wRowOff = wy * w * 4;
          for (var wx = Math.max(0, bx); wx < endX; wx += 1) {
            var wdx = wx - cx;
            if (wdx * wdx + wdySq <= rSq) {
              var wIdx = wRowOff + wx * 4;
              rgba[wIdx] = avgR;
              rgba[wIdx + 1] = avgG;
              rgba[wIdx + 2] = avgB;
              rgba[wIdx + 3] = avgA;
            }
          }
        }
      }
    }

    return rgba;
  }

  /**
   * Applies solid blackout redaction inside circular brush (cx, cy, radius).
   */
  function applyBlackoutPatch(rgba, width, height, cx, cy, radius) {
    var w = Math.floor(Number(width) || 0);
    var h = Math.floor(Number(height) || 0);
    if (!rgba || w <= 0 || h <= 0 || rgba.length < w * h * 4) {
      return rgba;
    }

    var r = Math.max(1, Number(radius) || 18);
    var rSq = r * r;
    var minX = clamp(Math.floor(cx - r), 0, w - 1);
    var maxX = clamp(Math.ceil(cx + r), 0, w - 1);
    var minY = clamp(Math.floor(cy - r), 0, h - 1);
    var maxY = clamp(Math.ceil(cy + r), 0, h - 1);

    for (var py = minY; py <= maxY; py += 1) {
      var dy = py - cy;
      var dySq = dy * dy;
      var rowOff = py * w * 4;
      for (var px = minX; px <= maxX; px += 1) {
        var dx = px - cx;
        if (dx * dx + dySq <= rSq) {
          var idx = rowOff + px * 4;
          rgba[idx] = 17;
          rgba[idx + 1] = 24;
          rgba[idx + 2] = 39;
          rgba[idx + 3] = 255;
        }
      }
    }

    return rgba;
  }

  /* ========================================================================
     Binary Helpers, CRC-32 & Pure-JS PKZIP Store Writer
     ======================================================================== */
  var CRC_TABLE = (function () {
    var table = new Uint32Array(256);
    for (var i = 0; i < 256; i += 1) {
      var c = i;
      for (var k = 0; k < 8; k += 1) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i += 1) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function encodeUtf8(str) {
    var s = String(str || '');
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(s);
    }
    var out = [];
    for (var i = 0; i < s.length; i += 1) {
      var code = s.charCodeAt(i);
      if (code < 0x80) {
        out.push(code);
      } else if (code < 0x800) {
        out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else {
        out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      }
    }
    return new Uint8Array(out);
  }

  function toUint8Array(data) {
    if (!data) return new Uint8Array(0);
    if (data instanceof Uint8Array) return data;
    if (typeof ArrayBuffer !== 'undefined' && data instanceof ArrayBuffer) {
      return new Uint8Array(data);
    }
    if (typeof data === 'string') return encodeUtf8(data);
    if (Array.isArray(data)) return new Uint8Array(data);
    return new Uint8Array(0);
  }

  function writeU16LE(buf, offset, val) {
    buf[offset] = val & 0xff;
    buf[offset + 1] = (val >>> 8) & 0xff;
  }

  function writeU32LE(buf, offset, val) {
    buf[offset] = val & 0xff;
    buf[offset + 1] = (val >>> 8) & 0xff;
    buf[offset + 2] = (val >>> 16) & 0xff;
    buf[offset + 3] = (val >>> 24) & 0xff;
  }

  function toDosDateTime(dateObj) {
    var d = dateObj instanceof Date ? dateObj : new Date();
    var year = Math.max(1980, d.getFullYear()) - 1980;
    var month = d.getMonth() + 1;
    var day = d.getDate();
    var hours = d.getHours();
    var mins = d.getMinutes();
    var secs = Math.floor(d.getSeconds() / 2);
    return {
      dosTime: ((hours & 0x1f) << 11) | ((mins & 0x3f) << 5) | (secs & 0x1f),
      dosDate: ((year & 0x7f) << 9) | ((month & 0x0f) << 5) | (day & 0x1f)
    };
  }

  function concatByteArrays(chunks) {
    var total = 0;
    for (var i = 0; i < chunks.length; i += 1) {
      total += chunks[i].length;
    }
    var out = new Uint8Array(total);
    var offset = 0;
    for (var j = 0; j < chunks.length; j += 1) {
      out.set(chunks[j], offset);
      offset += chunks[j].length;
    }
    return out;
  }

  /**
   * Pure-JS PKZIP Store Writer (zero compression, CRC-32 verified).
   * entries: [{ name: string, data: Uint8Array|ArrayBuffer|string, date?: Date }]
   */
  function buildZipBytes(entries) {
    var list = Array.isArray(entries) ? entries : [];
    var localChunks = [];
    var centralChunks = [];
    var offset = 0;

    for (var i = 0; i < list.length; i += 1) {
      var entry = list[i] || {};
      var nameStr = String(entry.name || ('file_' + (i + 1) + '.bin'));
      var nameBytes = encodeUtf8(nameStr);
      var dataBytes = toUint8Array(entry.data !== undefined ? entry.data : entry.bytes);
      var crc = crc32(dataBytes);
      var dos = toDosDateTime(entry.date);

      // Local file header (30 bytes + filename)
      var lfh = new Uint8Array(30 + nameBytes.length);
      writeU32LE(lfh, 0, 0x04034b50); // PK\x03\x04
      writeU16LE(lfh, 4, 20);         // version needed 2.0
      writeU16LE(lfh, 6, 0x0800);     // UTF-8 filename flag
      writeU16LE(lfh, 8, 0);          // compression: 0 = Store
      writeU16LE(lfh, 10, dos.dosTime);
      writeU16LE(lfh, 12, dos.dosDate);
      writeU32LE(lfh, 14, crc);
      writeU32LE(lfh, 18, dataBytes.length);
      writeU32LE(lfh, 22, dataBytes.length);
      writeU16LE(lfh, 26, nameBytes.length);
      writeU16LE(lfh, 28, 0);         // extra len
      lfh.set(nameBytes, 30);

      localChunks.push(lfh, dataBytes);

      // Central directory header (46 bytes + filename)
      var cdh = new Uint8Array(46 + nameBytes.length);
      writeU32LE(cdh, 0, 0x02014b50); // PK\x01\x02
      writeU16LE(cdh, 4, 20);         // version made by
      writeU16LE(cdh, 6, 20);         // version needed
      writeU16LE(cdh, 8, 0x0800);     // UTF-8 flag
      writeU16LE(cdh, 10, 0);         // method: Store
      writeU16LE(cdh, 12, dos.dosTime);
      writeU16LE(cdh, 14, dos.dosDate);
      writeU32LE(cdh, 16, crc);
      writeU32LE(cdh, 20, dataBytes.length);
      writeU32LE(cdh, 24, dataBytes.length);
      writeU16LE(cdh, 28, nameBytes.length);
      writeU16LE(cdh, 30, 0);         // extra len
      writeU16LE(cdh, 32, 0);         // comment len
      writeU16LE(cdh, 34, 0);         // disk start
      writeU16LE(cdh, 36, 0);         // internal attrs
      writeU32LE(cdh, 38, 0);         // external attrs
      writeU32LE(cdh, 42, offset);    // relative offset of local header
      cdh.set(nameBytes, 46);

      centralChunks.push(cdh);
      offset += lfh.length + dataBytes.length;
    }

    var centralOffset = offset;
    var centralSize = 0;
    for (var j = 0; j < centralChunks.length; j += 1) {
      centralSize += centralChunks[j].length;
    }

    // End of central directory record (22 bytes)
    var eocd = new Uint8Array(22);
    writeU32LE(eocd, 0, 0x06054b50); // PK\x05\x06
    writeU16LE(eocd, 4, 0);          // disk number
    writeU16LE(eocd, 6, 0);          // CD start disk
    writeU16LE(eocd, 8, list.length);
    writeU16LE(eocd, 10, list.length);
    writeU32LE(eocd, 12, centralSize);
    writeU32LE(eocd, 16, centralOffset);
    writeU16LE(eocd, 20, 0);         // comment len

    return concatByteArrays(localChunks.concat(centralChunks, [eocd]));
  }

  function buildZipBlob(entries) {
    var bytes = buildZipBytes(entries);
    return new Blob([bytes], { type: 'application/zip' });
  }

  /* ========================================================================
     Pure-JS PDF 1.4 Multi-Page Image Writer
     ======================================================================== */
  function asciiBytes(str) {
    var arr = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i += 1) {
      arr[i] = str.charCodeAt(i) & 0xff;
    }
    return arr;
  }

  function pad10(num) {
    var s = String(Math.max(0, Math.floor(num)));
    while (s.length < 10) s = '0' + s;
    return s;
  }

  /**
   * Normalizes input into an array of { bytes: Uint8Array, width: number, height: number }.
   */
  function normalizePdfPages(input, maybeW, maybeH) {
    if (Array.isArray(input)) {
      var pages = [];
      for (var i = 0; i < input.length; i += 1) {
        var item = input[i] || {};
        var bytes = toUint8Array(
          item.data !== undefined ? item.data : (item.bytes !== undefined ? item.bytes : item.jpeg)
        );
        var w = Math.max(1, Math.round(Number(item.width !== undefined ? item.width : item.w) || 1));
        var h = Math.max(1, Math.round(Number(item.height !== undefined ? item.height : item.h) || 1));
        pages.push({ bytes: bytes, width: w, height: h });
      }
      return pages;
    }
    if (input instanceof Uint8Array || (typeof ArrayBuffer !== 'undefined' && input instanceof ArrayBuffer)) {
      return [{
        bytes: toUint8Array(input),
        width: Math.max(1, Math.round(Number(maybeW) || 1)),
        height: Math.max(1, Math.round(Number(maybeH) || 1))
      }];
    }
    if (input && typeof input === 'object') {
      return normalizePdfPages([input]);
    }
    return [];
  }

  /**
   * Pure-JS PDF 1.4 Writer.
   * Embeds each cropped image's JPEG stream at exact pixel-to-point aspect.
   * Accepts [{ data|bytes|jpeg, width|w, height|h }, ...].
   */
  function buildPdfBytes(jpegByteArraysWithDims, maybeW, maybeH) {
    var pages = normalizePdfPages(jpegByteArraysWithDims, maybeW, maybeH);
    var chunks = [];
    var bytePos = 0;
    var offsets = [0]; // index 0 unused

    function pushBytes(u8) {
      chunks.push(u8);
      bytePos += u8.length;
    }

    function pushAscii(str) {
      pushBytes(asciiBytes(str));
    }

    // PDF 1.4 header + binary comment
    pushBytes(new Uint8Array([
      0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a,
      0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a
    ]));

    // Object 1: Catalog
    offsets.push(bytePos);
    pushAscii('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    // Object 2: Pages
    var kids = [];
    for (var k = 0; k < pages.length; k += 1) {
      kids.push((3 + k * 3) + ' 0 R');
    }
    offsets.push(bytePos);
    pushAscii('2 0 obj\n<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + pages.length + ' >>\nendobj\n');

    // Per-page objects (Page, Image XObject, Content Stream)
    for (var i = 0; i < pages.length; i += 1) {
      var pg = pages[i];
      var pageObjId = 3 + i * 3;
      var imgObjId = 4 + i * 3;
      var contentObjId = 5 + i * 3;

      // Exact pixel-to-point ratio (72pt / 96px = 0.75), capped at PDF 1.4 max MediaBox 14400pt
      var ptScale = 0.75;
      var pageW = pg.width * ptScale;
      var pageH = pg.height * ptScale;
      if (pageW > 14400 || pageH > 14400) {
        var limitScale = Math.min(14400 / pageW, 14400 / pageH);
        pageW *= limitScale;
        pageH *= limitScale;
      }
      pageW = Math.max(1, pageW);
      pageH = Math.max(1, pageH);

      var contentStream =
        'q\n' +
        pageW.toFixed(2) + ' 0 0 ' + pageH.toFixed(2) + ' 0.00 0.00 cm\n' +
        '/Im0 Do\n' +
        'Q\n';

      // Page object
      offsets.push(bytePos);
      pushAscii(
        pageObjId + ' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
        pageW.toFixed(2) + ' ' + pageH.toFixed(2) +
        '] /Resources << /XObject << /Im0 ' + imgObjId + ' 0 R >> >> /Contents ' +
        contentObjId + ' 0 R >>\nendobj\n'
      );

      // Image XObject
      offsets.push(bytePos);
      pushAscii(
        imgObjId + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + pg.width +
        ' /Height ' + pg.height +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
        pg.bytes.length + ' >>\nstream\n'
      );
      pushBytes(pg.bytes);
      pushAscii('\nendstream\nendobj\n');

      // Content stream
      offsets.push(bytePos);
      pushAscii(
        contentObjId + ' 0 obj\n<< /Length ' + contentStream.length + ' >>\nstream\n' +
        contentStream +
        'endstream\nendobj\n'
      );
    }

    var totalObjs = 2 + pages.length * 3;
    var xrefOffset = bytePos;
    var xrefStr = 'xref\n0 ' + (totalObjs + 1) + '\n0000000000 65535 f \n';
    for (var objIdx = 1; objIdx <= totalObjs; objIdx += 1) {
      xrefStr += pad10(offsets[objIdx]) + ' 00000 n \n';
    }
    pushAscii(xrefStr);

    pushAscii(
      'trailer\n<< /Size ' + (totalObjs + 1) + ' /Root 1 0 R >>\nstartxref\n' +
      xrefOffset + '\n%%EOF\n'
    );

    return concatByteArrays(chunks);
  }

  function buildPdfBlob(jpegByteArraysWithDims, maybeW, maybeH) {
    var bytes = buildPdfBytes(jpegByteArraysWithDims, maybeW, maybeH);
    return new Blob([bytes], { type: 'application/pdf' });
  }

  /* ========================================================================
     Browser Canvas Helpers (Transformation, Redaction, Cropping, Shapes)
     ======================================================================== */
  function createCanvasEl(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  /**
   * Builds a working canvas containing the source image with rotation (0/90/180/270),
   * straighten (-45..+45 deg), flips (H/V), and redaction strokes applied.
   */
  function buildTransformedSourceCanvas(img, opts) {
    var o = opts || {};
    var natW = Number(img.naturalWidth || img.videoWidth || img.width || 0);
    var natH = Number(img.naturalHeight || img.videoHeight || img.height || 0);
    if (natW <= 0 || natH <= 0) return null;

    var rot90 = ((Math.round(Number(o.rotateDeg) || 0) % 360) + 360) % 360;
    var straighten = clamp(Number(o.straightenDeg) || 0, -45, 45);
    var flipH = !!o.flipH;
    var flipV = !!o.flipV;

    var swapped = rot90 === 90 || rot90 === 270;
    var baseW = swapped ? natH : natW;
    var baseH = swapped ? natW : natH;

    // Limit extreme dimensions safely while preserving aspect
    var scaleDown = 1;
    if (Math.max(baseW, baseH) > MAX_CANVAS_DIM) {
      scaleDown = MAX_CANVAS_DIM / Math.max(baseW, baseH);
    }

    var outW = Math.max(1, Math.round(baseW * scaleDown));
    var outH = Math.max(1, Math.round(baseH * scaleDown));

    var canvas = createCanvasEl(outW, outH);
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.save();
    ctx.translate(outW / 2, outH / 2);

    if (straighten !== 0) {
      // Scale up slightly when straightening so corners stay filled cleanly if desired
      var rad = (straighten * Math.PI) / 180;
      ctx.rotate(rad);
    }
    if (rot90 !== 0) {
      ctx.rotate((rot90 * Math.PI) / 180);
    }
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

    var drawW = natW * scaleDown;
    var drawH = natH * scaleDown;
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // Apply redaction strokes (normalized 0..1 coordinates in transformed space)
    var strokes = Array.isArray(o.redactions) ? o.redactions : [];
    if (strokes.length > 0) {
      var imgData = ctx.getImageData(0, 0, outW, outH);
      var rgba = imgData.data;
      for (var i = 0; i < strokes.length; i += 1) {
        var st = strokes[i];
        var px = st.nx * outW;
        var py = st.ny * outH;
        var pr = Math.max(4, (st.nr || 0.03) * Math.min(outW, outH));
        if (st.mode === 'blackout') {
          applyBlackoutPatch(rgba, outW, outH, px, py, pr);
        } else if (st.mode === 'blur') {
          var block = Math.max(4, Math.round(pr * 0.45));
          applyBlurPatch(rgba, outW, outH, px, py, pr, block);
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    return canvas;
  }

  /**
   * Renders the final cropped / shaped / padded / shadowed canvas ready for export.
   */
  function renderCroppedCanvas(srcCanvas, opts) {
    if (!srcCanvas) return null;
    var o = opts || {};
    var srcW = srcCanvas.width;
    var srcH = srcCanvas.height;

    var crop = clampCropRect(o.cropRect || { x: 0, y: 0, w: srcW, h: srcH }, srcW, srcH, null);
    var mode = o.mode || 'rect';
    var noCropPad = !!o.noCropPad;
    var noCropBg = o.noCropBg || 'transparent';
    var ratioNum = parseRatio(o.ratio);

    // Step 1: Extract cropped (or no-crop padded) intermediate canvas
    var stageCanvas;
    if (mode === 'rect' && noCropPad) {
      var padLayout = computeNoCropSquare(srcW, srcH, ratioNum || 1);
      stageCanvas = createCanvasEl(padLayout.canvasW, padLayout.canvasH);
      var sCtx = stageCanvas.getContext('2d');
      if (noCropBg === 'white') {
        sCtx.fillStyle = '#ffffff';
        sCtx.fillRect(0, 0, stageCanvas.width, stageCanvas.height);
      } else if (noCropBg === 'black') {
        sCtx.fillStyle = '#111827';
        sCtx.fillRect(0, 0, stageCanvas.width, stageCanvas.height);
      } else if (noCropBg === 'blur') {
        sCtx.save();
        if (typeof sCtx.filter === 'string') {
          sCtx.filter = 'blur(24px)';
        }
        sCtx.drawImage(srcCanvas, -24, -24, stageCanvas.width + 48, stageCanvas.height + 48);
        sCtx.restore();
        sCtx.fillStyle = 'rgba(17, 24, 39, 0.16)';
        sCtx.fillRect(0, 0, stageCanvas.width, stageCanvas.height);
      }
      sCtx.drawImage(srcCanvas, padLayout.drawX, padLayout.drawY, padLayout.drawW, padLayout.drawH);
    } else {
      stageCanvas = createCanvasEl(crop.w, crop.h);
      var cCtx = stageCanvas.getContext('2d');
      cCtx.drawImage(srcCanvas, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
    }

    // Target output resize if explicit output dimensions or size requested
    var outW = stageCanvas.width;
    var outH = stageCanvas.height;
    if (o.targetWidth > 0 && o.targetHeight > 0) {
      outW = Math.round(o.targetWidth);
      outH = Math.round(o.targetHeight);
    } else if (o.targetWidth > 0) {
      var sc = o.targetWidth / stageCanvas.width;
      outW = Math.round(o.targetWidth);
      outH = Math.max(1, Math.round(stageCanvas.height * sc));
    }

    // Step 2: Circle & Shapes masking
    if (mode === 'circle') {
      var shape = o.shape || 'circle';
      var shapeMode = o.shapeMode || 'crop';
      var bgType = o.circleBg || 'transparent';
      var bgColor = o.circleBgColor || '#ffffff';
      if (bgType === 'white') {
        bgType = 'solid';
        bgColor = '#ffffff';
      } else if (bgType === 'black') {
        bgType = 'solid';
        bgColor = '#111827';
      }
      var borderW = Math.max(0, Number(o.circleBorderWidth) || 0);
      var borderColor = o.circleBorderColor || '#047857';
      var cornerRad = Number(o.circleRadius);

      if (shape === 'circle' || shape === 'star' || shape === 'heart' || shape === 'hexagon') {
        var sq = Math.min(outW, outH);
        if (o.targetSize > 0) sq = Math.round(o.targetSize);
        outW = sq;
        outH = sq;
      } else if (o.targetSize > 0) {
        var maxEdge = Math.max(outW, outH);
        var sFactor = o.targetSize / maxEdge;
        outW = Math.max(1, Math.round(outW * sFactor));
        outH = Math.max(1, Math.round(outH * sFactor));
      }

      var shapeCanvas = createCanvasEl(outW, outH);
      var shCtx = shapeCanvas.getContext('2d');
      shCtx.imageSmoothingEnabled = true;
      shCtx.imageSmoothingQuality = 'high';

      var cx = outW / 2;
      var cy = outH / 2;
      var pad = borderW > 0 ? borderW / 2 : 0;
      var rx = Math.max(2, outW / 2 - pad);
      var ry = Math.max(2, outH / 2 - pad);

      // Optional outer backdrop before clipping or inside shape
      if (bgType === 'solid') {
        shCtx.fillStyle = bgColor;
        shCtx.fillRect(0, 0, outW, outH);
      }

      shCtx.save();
      computeShapePath(shCtx, cx, cy, rx, ry, shape, isFinite(cornerRad) ? cornerRad : undefined);
      shCtx.clip();

      if (bgType === 'gradient') {
        var grad = shCtx.createLinearGradient(0, 0, outW, outH);
        grad.addColorStop(0, bgColor);
        grad.addColorStop(1, '#047857');
        shCtx.fillStyle = grad;
        shCtx.fillRect(0, 0, outW, outH);
      } else if (bgType === 'blur') {
        shCtx.save();
        if (typeof shCtx.filter === 'string') {
          shCtx.filter = 'blur(18px)';
        }
        shCtx.drawImage(stageCanvas, -18, -18, outW + 36, outH + 36);
        shCtx.restore();
      } else if (bgType === 'solid') {
        shCtx.fillStyle = bgColor;
        shCtx.fillRect(0, 0, outW, outH);
      }

      if (shapeMode === 'fit') {
        var fit = computeFitRect(outW - borderW * 2, outH - borderW * 2, stageCanvas.width, stageCanvas.height);
        shCtx.drawImage(stageCanvas, borderW + fit.x, borderW + fit.y, fit.w, fit.h);
      } else {
        // Cover fill inside shape
        var coverScale = Math.max(outW / stageCanvas.width, outH / stageCanvas.height);
        var dw = stageCanvas.width * coverScale;
        var dh = stageCanvas.height * coverScale;
        shCtx.drawImage(stageCanvas, (outW - dw) / 2, (outH - dh) / 2, dw, dh);
      }
      shCtx.restore();

      if (borderW > 0) {
        shCtx.save();
        computeShapePath(shCtx, cx, cy, rx, ry, shape, isFinite(cornerRad) ? cornerRad : undefined);
        shCtx.lineWidth = borderW;
        shCtx.strokeStyle = borderColor;
        shCtx.stroke();
        shCtx.restore();
      }

      stageCanvas = shapeCanvas;
    } else if (outW !== stageCanvas.width || outH !== stageCanvas.height) {
      var resized = createCanvasEl(outW, outH);
      var rCtx = resized.getContext('2d');
      rCtx.imageSmoothingEnabled = true;
      rCtx.imageSmoothingQuality = 'high';
      rCtx.drawImage(stageCanvas, 0, 0, outW, outH);
      stageCanvas = resized;
    }

    // Step 3: Screenshot Rounded Frame + Drop Shadow
    if (mode === 'screenshot' && o.ssShadow) {
      var shadowPad = Math.max(20, Math.round(Math.min(stageCanvas.width, stageCanvas.height) * 0.06));
      var ssCanvas = createCanvasEl(stageCanvas.width + shadowPad * 2, stageCanvas.height + shadowPad * 2);
      var ssCtx = ssCanvas.getContext('2d');
      ssCtx.save();
      ssCtx.shadowColor = 'rgba(17, 24, 39, 0.28)';
      ssCtx.shadowBlur = Math.round(shadowPad * 0.85);
      ssCtx.shadowOffsetX = 0;
      ssCtx.shadowOffsetY = Math.round(shadowPad * 0.3);
      var frameRad = Math.min(18, Math.round(Math.min(stageCanvas.width, stageCanvas.height) * 0.04));
      computeShapePath(
        ssCtx,
        ssCanvas.width / 2,
        ssCanvas.height / 2,
        stageCanvas.width / 2,
        stageCanvas.height / 2,
        'rounded',
        frameRad
      );
      ssCtx.fillStyle = '#ffffff';
      ssCtx.fill();
      ssCtx.restore();

      ssCtx.save();
      computeShapePath(
        ssCtx,
        ssCanvas.width / 2,
        ssCanvas.height / 2,
        stageCanvas.width / 2,
        stageCanvas.height / 2,
        'rounded',
        frameRad
      );
      ssCtx.clip();
      ssCtx.drawImage(stageCanvas, shadowPad, shadowPad);
      ssCtx.restore();
      stageCanvas = ssCanvas;
    }

    return stageCanvas;
  }

  /**
   * Converts canvas to Blob for specified format ('png'|'jpeg'|'webp'|'avif').
   * Note: for JPEG output, flattens transparency onto white background cleanly.
   */
  function exportCanvasToImageBlob(canvas, format, qualityPct) {
    var fmt = String(format || 'png').toLowerCase();
    var mime = 'image/png';
    if (fmt === 'jpeg' || fmt === 'jpg') mime = 'image/jpeg';
    else if (fmt === 'webp') mime = 'image/webp';
    else if (fmt === 'avif') mime = 'image/avif';

    var q = clamp(Number(qualityPct !== undefined ? qualityPct : 100) / 100, 0.1, 1);
    var workCanvas = canvas;

    if (mime === 'image/jpeg') {
      workCanvas = createCanvasEl(canvas.width, canvas.height);
      var ctx = workCanvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, workCanvas.width, workCanvas.height);
      ctx.drawImage(canvas, 0, 0);
    }

    return new Promise(function (resolve, reject) {
      workCanvas.toBlob(function (blob) {
        if (!blob) {
          // Fallback to PNG if browser does not support AVIF/WebP encoding
          if (mime !== 'image/png') {
            workCanvas.toBlob(function (pngBlob) {
              if (pngBlob) resolve({ blob: pngBlob, actualFormat: 'png' });
              else reject(new Error('Canvas export failed'));
            }, 'image/png');
            return;
          }
          reject(new Error('Canvas export failed'));
          return;
        }
        resolve({ blob: blob, actualFormat: fmt === 'jpg' ? 'jpeg' : fmt });
      }, mime, q);
    });
  }

  return {
    MIN_CROP_SIZE: MIN_CROP_SIZE,
    PRESET_SPECS: PRESET_SPECS,
    parseRatio: parseRatio,
    clampCropRect: clampCropRect,
    computeFitScale: computeFitScale,
    computeFitRect: computeFitRect,
    computeAutoTrimBounds: computeAutoTrimBounds,
    computeNoCropSquare: computeNoCropSquare,
    computeShapePath: computeShapePath,
    applyBlurPatch: applyBlurPatch,
    applyBlackoutPatch: applyBlackoutPatch,
    crc32: crc32,
    buildZipBytes: buildZipBytes,
    buildZipBlob: buildZipBlob,
    buildPdfBytes: buildPdfBytes,
    buildPdfBlob: buildPdfBlob,
    buildTransformedSourceCanvas: buildTransformedSourceCanvas,
    renderCroppedCanvas: renderCroppedCanvas,
    exportCanvasToImageBlob: exportCanvasToImageBlob
  };
});
