#!/usr/bin/env node
// 《墓光》素材處理工具：把圖片 AI 生成的洋紅背景圖，處理成遊戲用的像素素材。
// 步驟：去背（洋紅 #FF00FF）→ 清除雜點 → 裁切 → 以「多數決」縮小到美術像素尺寸 → 限制顏色數 → 輸出 PNG。
//
// 用法：
//   node tools/sprite-tool.mjs sprite <輸入圖> <輸出.png> --height 24 [--colors 16] [--preview 預覽.png]
//   node tools/sprite-tool.mjs split  <輸入圖> <輸出前綴> --height 18 [--colors 16] [--min 0.002]
//       （一張圖裡有多個物件時，依位置由左到右、由上到下切成多張：前綴_0.png、前綴_1.png…）
//   node tools/sprite-tool.mjs tile   <輸入圖> <輸出.png> --size 64 [--colors 24] [--preview 預覽.png]
//       （地面圖：取中央正方形、縮小、做成可無縫拼接）
import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import jpeg from 'jpeg-js';

// ───────── 讀寫 ─────────
function load(path) {
  const buf = readFileSync(path);
  if (buf[0] === 0x89 && buf[1] === 0x50) {
    const p = PNG.sync.read(buf);
    return { width: p.width, height: p.height, data: p.data };
  }
  const j = jpeg.decode(buf, { useTArray: true, formatAsRGBA: true, maxMemoryUsageInMB: 1024 });
  return { width: j.width, height: j.height, data: j.data };
}

function save(path, img) {
  const p = new PNG({ width: img.width, height: img.height });
  p.data = Buffer.from(img.data);
  writeFileSync(path, PNG.sync.write(p));
}

function blank(w, h) {
  return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
}

// ───────── 去背 ─────────
function isKey(r, g, b) {
  return r > 140 && b > 140 && g < 120 && (r + b) / 2 - g > 80;
}

function keyMask(img) {
  const { width: w, height: h, data } = img;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    mask[i] = isKey(r, g, b) ? 0 : 1;
  }
  return mask;
}

// 連通區塊（4 鄰接）
function components(mask, w, h) {
  const label = new Int32Array(w * h).fill(-1);
  const comps = [];
  const stack = [];
  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || label[i] >= 0) continue;
    const id = comps.length;
    let minX = w, minY = h, maxX = 0, maxY = 0, count = 0;
    stack.push(i);
    label[i] = id;
    while (stack.length) {
      const p = stack.pop();
      const x = p % w;
      const y = (p / w) | 0;
      count++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
      for (const q of nb) {
        if (q >= 0 && mask[q] && label[q] < 0) {
          label[q] = id;
          stack.push(q);
        }
      }
    }
    comps.push({ id, count, minX, minY, maxX, maxY });
  }
  return { label, comps };
}

// 洋紅色溢色修正：邊緣偏粉紅的像素拉回
function despill(img, mask) {
  const { width: w, height: h, data } = img;
  for (let i = 0; i < w * h; i++) {
    if (!mask[i]) continue;
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const spill = Math.min(r, b) - g;
    if (spill > 40) {
      const k = Math.min(1, (spill - 40) / 120);
      const m = Math.max(g, Math.min(r, b) * (1 - k * 0.6));
      data[i * 4] = Math.min(r, m + (r - Math.min(r, b)));
      data[i * 4 + 2] = Math.min(b, m + (b - Math.min(r, b)));
    }
  }
}

// ───────── 縮小（多數決） ─────────
let SALIENCE = 4;
function downscale(img, mask, box, outW, outH) {
  const out = blank(outW, outH);
  const bw = box.maxX - box.minX + 1;
  const bh = box.maxY - box.minY + 1;
  for (let ty = 0; ty < outH; ty++) {
    for (let tx = 0; tx < outW; tx++) {
      const x0 = box.minX + Math.floor((tx * bw) / outW);
      const x1 = box.minX + Math.max(Math.floor(((tx + 1) * bw) / outW), Math.floor((tx * bw) / outW) + 1);
      const y0 = box.minY + Math.floor((ty * bh) / outH);
      const y1 = box.minY + Math.max(Math.floor(((ty + 1) * bh) / outH), Math.floor((ty * bh) / outH) + 1);
      const buckets = new Map();
      let opaque = 0;
      let total = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          total++;
          const i = y * img.width + x;
          if (!mask[i]) continue;
          opaque++;
          const r = img.data[i * 4];
          const g = img.data[i * 4 + 1];
          const b = img.data[i * 4 + 2];
          const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
          let bk = buckets.get(key);
          if (!bk) buckets.set(key, (bk = { n: 0, r: 0, g: 0, b: 0 }));
          bk.n++;
          bk.r += r;
          bk.g += g;
          bk.b += b;
        }
      }
      if (opaque / total < 0.45) continue;
      // 顯著度加權：小而亮、飽和的細節（眼睛、金邊、水晶）在縮小時不會被大面積顏色吃掉
      let best = null;
      let bestScore = -1;
      for (const bk of buckets.values()) {
        const r = bk.r / bk.n;
        const g = bk.g / bk.n;
        const b = bk.b / bk.n;
        const mx = Math.max(r, g, b);
        const mn = Math.min(r, g, b);
        const sat = mx > 0 ? (mx - mn) / mx : 0;
        const score = bk.n * (1 + SALIENCE * sat * (mx / 255) ** 1.5);
        if (score > bestScore) {
          bestScore = score;
          best = bk;
        }
      }
      const o = (ty * outW + tx) * 4;
      out.data[o] = Math.round(best.r / best.n);
      out.data[o + 1] = Math.round(best.g / best.n);
      out.data[o + 2] = Math.round(best.b / best.n);
      out.data[o + 3] = 255;
    }
  }
  return out;
}

// ───────── 限制顏色數（k-means） ─────────
function quantize(img, k) {
  const px = [];
  for (let i = 0; i < img.width * img.height; i++) {
    if (img.data[i * 4 + 3] > 0) px.push(i);
  }
  const uniq = new Set(px.map((i) => (img.data[i * 4] << 16) | (img.data[i * 4 + 1] << 8) | img.data[i * 4 + 2]));
  if (uniq.size <= k) return img;
  // 初始中心：最遠點取樣（保留少量但很不一樣的顏色，例如金邊與發光眼睛）
  const col = (i) => [img.data[i * 4], img.data[i * 4 + 1], img.data[i * 4 + 2]];
  const dist = (p, q) => (p[0] - q[0]) ** 2 * 0.3 + (p[1] - q[1]) ** 2 * 0.59 + (p[2] - q[2]) ** 2 * 0.11;
  let centers = [col(px[Math.floor(px.length / 2)])];
  const dmin = px.map((i) => dist(col(i), centers[0]));
  while (centers.length < k) {
    let bi = 0;
    for (let n = 1; n < px.length; n++) if (dmin[n] > dmin[bi]) bi = n;
    const c = col(px[bi]);
    centers.push(c);
    px.forEach((i, n) => (dmin[n] = Math.min(dmin[n], dist(col(i), c))));
  }
  const assign = new Int32Array(px.length);
  for (let iter = 0; iter < 12; iter++) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    px.forEach((i, n) => {
      const r = img.data[i * 4];
      const g = img.data[i * 4 + 1];
      const b = img.data[i * 4 + 2];
      let bi = 0;
      let bd = Infinity;
      centers.forEach((c, ci) => {
        const d = (r - c[0]) ** 2 * 0.3 + (g - c[1]) ** 2 * 0.59 + (b - c[2]) ** 2 * 0.11;
        if (d < bd) {
          bd = d;
          bi = ci;
        }
      });
      assign[n] = bi;
      const s = sums[bi];
      s[0] += r;
      s[1] += g;
      s[2] += b;
      s[3]++;
    });
    centers = centers.map((c, ci) => (sums[ci][3] ? [sums[ci][0] / sums[ci][3], sums[ci][1] / sums[ci][3], sums[ci][2] / sums[ci][3]] : c));
  }
  px.forEach((i, n) => {
    const c = centers[assign[n]];
    img.data[i * 4] = Math.round(c[0]);
    img.data[i * 4 + 1] = Math.round(c[1]);
    img.data[i * 4 + 2] = Math.round(c[2]);
  });
  return img;
}

// 清掉孤立的單一像素（多數決縮小後常見）
function removeOrphans(img) {
  const { width: w, height: h, data } = img;
  const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : data[(y * w + x) * 4 + 3]);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!a(x, y)) continue;
      if (!a(x - 1, y) && !a(x + 1, y) && !a(x, y - 1) && !a(x, y + 1)) data[(y * w + x) * 4 + 3] = 0;
    }
  }
  return img;
}

function preview(img, scale, bg = [26, 33, 25]) {
  const out = blank(img.width * scale, img.height * scale);
  for (let y = 0; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) {
      const i = (Math.floor(y / scale) * img.width + Math.floor(x / scale)) * 4;
      const o = (y * out.width + x) * 4;
      const al = img.data[i + 3] / 255;
      out.data[o] = img.data[i] * al + bg[0] * (1 - al);
      out.data[o + 1] = img.data[i + 1] * al + bg[1] * (1 - al);
      out.data[o + 2] = img.data[i + 2] * al + bg[2] * (1 - al);
      out.data[o + 3] = 255;
    }
  }
  return out;
}

function processBox(img, mask, box, height, colors) {
  const bw = box.maxX - box.minX + 1;
  const bh = box.maxY - box.minY + 1;
  const outH = height;
  const outW = Math.max(1, Math.round((bw / bh) * outH));
  const small = downscale(img, mask, box, outW, outH);
  quantize(small, colors);
  removeOrphans(small);
  return small;
}

// ───────── 指令 ─────────
function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[i + 1]?.startsWith('--') || argv[i + 1] === undefined ? true : argv[++i];
    else o._.push(argv[i]);
  }
  return o;
}

const a = args(process.argv.slice(2));
const [cmd, input, output] = a._;
if (!cmd || !input || !output) {
  console.error('用法見檔案開頭說明');
  process.exit(2);
}
const img = load(input);
const colors = Number(a.colors || 16);
SALIENCE = Number(a.salience ?? 4);

if (cmd === 'sprite' || cmd === 'split') {
  const mask = keyMask(img);
  const { label, comps } = components(mask, img.width, img.height);
  const minArea = Number(a.min || 0.002) * img.width * img.height;
  const keep = comps.filter((c) => c.count >= minArea);
  // 移除雜點
  for (let i = 0; i < mask.length; i++) if (mask[i] && !keep.some((c) => c.id === label[i])) mask[i] = 0;
  despill(img, mask);
  const results = [];
  if (cmd === 'sprite') {
    const box = keep.reduce(
      (b, c) => ({ minX: Math.min(b.minX, c.minX), minY: Math.min(b.minY, c.minY), maxX: Math.max(b.maxX, c.maxX), maxY: Math.max(b.maxY, c.maxY) }),
      { minX: Infinity, minY: Infinity, maxX: -1, maxY: -1 },
    );
    const out = processBox(img, mask, box, Number(a.height || 24), colors);
    save(output, out);
    if (a.preview) save(a.preview, preview(out, Number(a.scale || 8)));
    results.push({ file: output, width: out.width, height: out.height, source: [box.maxX - box.minX + 1, box.maxY - box.minY + 1] });
  } else {
    // 依列（上→下）再依欄（左→右）排序
    const rowH = Math.max(...keep.map((c) => c.maxY - c.minY)) * 0.5;
    keep.sort((p, q) => (Math.abs(p.minY - q.minY) < rowH ? p.minX - q.minX : p.minY - q.minY));
    const heights = String(a.height || 18).split(',').map(Number);
    keep.forEach((c, n) => {
      const sub = new Uint8Array(mask.length);
      for (let i = 0; i < mask.length; i++) sub[i] = label[i] === c.id ? 1 : 0;
      const out = processBox(img, sub, c, heights[Math.min(n, heights.length - 1)], colors);
      const file = `${output}_${n}.png`;
      save(file, out);
      if (a.preview) save(`${output}_${n}_preview.png`, preview(out, Number(a.scale || 8)));
      results.push({ file, width: out.width, height: out.height, source: [c.maxX - c.minX + 1, c.maxY - c.minY + 1] });
    });
  }
  console.log(JSON.stringify(results));
} else if (cmd === 'tile') {
  const size = Number(a.size || 64);
  const s = Math.min(img.width, img.height);
  const box = { minX: Math.floor((img.width - s) / 2), minY: Math.floor((img.height - s) / 2) };
  box.maxX = box.minX + s - 1;
  box.maxY = box.minY + s - 1;
  const mask = new Uint8Array(img.width * img.height).fill(1);
  const small = downscale(img, mask, box, size, size);
  // 無縫處理：把圖平移半格，再把接縫附近和原圖交叉混合
  const shifted = blank(size, size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const si = (((y + size / 2) % size) * size + ((x + size / 2) % size)) * 4;
      const o = (y * size + x) * 4;
      for (let c = 0; c < 4; c++) shifted.data[o + c] = small.data[si + c];
    }
  const out = blank(size, size);
  const band = size / 4;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = Math.min(x, size - 1 - x);
      const dy = Math.min(y, size - 1 - y);
      const edge = Math.min(dx, dy);
      // 靠近邊緣用平移圖（邊緣在平移圖中位於中央，因此連續），中央用原圖；以棋盤式抖動交界避免模糊
      const t = Math.min(1, edge / band);
      const useOrig = t > 0.999 || (t > 0.001 && ((x * 7 + y * 13) % 16) / 16 < t);
      const src = useOrig ? small : shifted;
      const o = (y * size + x) * 4;
      for (let c = 0; c < 4; c++) out.data[o + c] = src.data[o + c];
    }
  quantize(out, colors);
  save(output, out);
  if (a.preview) {
    // 2×2 拼接預覽，檢查接縫
    const big = blank(size * 2, size * 2);
    for (let y = 0; y < size * 2; y++)
      for (let x = 0; x < size * 2; x++) {
        const i = ((y % size) * size + (x % size)) * 4;
        const o = (y * size * 2 + x) * 4;
        for (let c = 0; c < 4; c++) big.data[o + c] = out.data[i + c];
      }
    save(a.preview, preview(big, Number(a.scale || 4)));
  }
  console.log(JSON.stringify([{ file: output, width: size, height: size }]));
} else {
  console.error(`未知指令：${cmd}`);
  process.exit(2);
}
