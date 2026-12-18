// AlderLatch hero scene: scattered paperwork -> particles -> one connected system.
// Framework-free. The page drives it with setProgress(p), p = 0..1 across the pinned story,
// and calls render() once per frame. Plain JavaScript on purpose: it is the approved prototype, unchanged.
import * as THREE from 'three';

THREE.ColorManagement.enabled = false; // palette hex values go in and come out unchanged

const hex = (h) => new THREE.Color(h);
const PAL = {
  slate: hex('#131B22'),
  haze: hex('#34414B'),
  glow: hex('#B9714C'),
  ink: hex('#ECEFF1'),
  ember: hex('#E39A72'),
  rain: hex('#A9B3BB'),
};

/* ---------- helpers ---------- */
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---------- paper textures (one canvas atlas) ---------- */
const HAND = '"Segoe Print","Bradley Hand","Comic Sans MS",cursive';
const SANS = 'Arial,Helvetica,sans-serif';
const MONO = '"Courier New",Courier,monospace';

function line(g, x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function scribble(g, x, y, w, R) {
  g.beginPath(); g.moveTo(x, y);
  let cx = x, i = 0;
  while (cx < x + w) {
    const nx = cx + 5 + R() * 8;
    g.quadraticCurveTo((cx + nx) / 2, y - 6 - R() * 6 + (i % 2) * 11, nx, y + (R() - 0.5) * 3);
    cx = nx; i++;
  }
  g.stroke();
}

function drawInvoice(g, r, R, paper, print, pen, stamp) {
  g.fillStyle = paper; g.fillRect(r.x, r.y, r.w, r.h);
  const s = r.w / 340, X = (v) => r.x + v * s, Y = (v) => r.y + v * s;
  g.fillStyle = print; g.font = `700 ${24 * s}px ${SANS}`; g.fillText('INVOICE', X(22), Y(44));
  g.fillStyle = '#B33A35'; g.font = `700 ${15 * s}px ${SANS}`; g.fillText('No. 0247', X(246), Y(42));
  g.strokeStyle = print; g.fillStyle = print; g.lineWidth = 1.2 * s; g.globalAlpha = 0.7;
  g.font = `${12 * s}px ${SANS}`;
  g.fillText('Date', X(22), Y(76)); line(g, X(54), Y(78), X(170), Y(78));
  g.fillText('M/s', X(22), Y(100)); line(g, X(50), Y(102), X(318), Y(102));
  const top = 118, rh = 25, n = 10;
  g.strokeRect(X(22), Y(top), 296 * s, rh * n * s);
  for (let i = 1; i < n; i++) line(g, X(22), Y(top + rh * i), X(318), Y(top + rh * i));
  [52, 212, 252].forEach((c) => line(g, X(c), Y(top), X(c), Y(top + rh * n)));
  g.font = `600 ${11 * s}px ${SANS}`;
  g.fillText('No', X(28), Y(top + 17)); g.fillText('Description', X(58), Y(top + 17));
  g.fillText('Qty', X(218), Y(top + 17)); g.fillText('Rs.', X(258), Y(top + 17));
  g.globalAlpha = 0.85; g.strokeStyle = pen; g.fillStyle = pen; g.lineWidth = 1.6 * s;
  g.font = `${13 * s}px ${HAND}`;
  for (let i = 1; i < 7; i++) {
    const y = top + rh * i + 17;
    scribble(g, X(60), Y(y - 4), (60 + R() * 80) * s, R);
    g.fillText(String(1 + Math.floor(R() * 12)), X(224), Y(y));
    g.fillText((Math.floor(R() * 90) * 50 + 250).toLocaleString('en-US'), X(258), Y(y));
  }
  const ty = top + rh * n + 14;
  g.globalAlpha = 0.7; g.strokeStyle = print; g.fillStyle = print; g.lineWidth = 1.2 * s;
  g.font = `600 ${12 * s}px ${SANS}`; g.fillText('Total', X(210), Y(ty + 16));
  g.strokeRect(X(252), Y(ty), 66 * s, 24 * s);
  g.globalAlpha = 0.85; g.fillStyle = pen; g.font = `${14 * s}px ${HAND}`; g.fillText('18,350', X(258), Y(ty + 18));
  g.globalAlpha = 0.6; g.strokeStyle = print; line(g, X(22), Y(ty + 70), X(130), Y(ty + 70));
  g.fillStyle = print; g.font = `${10 * s}px ${SANS}`; g.fillText('Signature', X(22), Y(ty + 84));
  g.strokeStyle = pen; g.globalAlpha = 0.8; g.lineWidth = 1.8 * s; scribble(g, X(30), Y(ty + 62), 80 * s, R);
  if (stamp) {
    g.save(); g.translate(X(250), Y(ty + 60)); g.rotate(-0.3);
    g.globalAlpha = 0.6; g.strokeStyle = '#6C4DA0'; g.fillStyle = '#6C4DA0';
    g.lineWidth = 3 * s; g.beginPath(); g.arc(0, 0, 34 * s, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1.5 * s; g.beginPath(); g.arc(0, 0, 27 * s, 0, Math.PI * 2); g.stroke();
    g.font = `800 ${15 * s}px ${SANS}`; g.textAlign = 'center'; g.fillText('PAID', 0, 5 * s);
    g.restore();
  }
  g.globalAlpha = 1;
}

function drawSheet(g, r, R) {
  g.fillStyle = '#F4F6F7'; g.fillRect(r.x, r.y, r.w, r.h);
  const hh = 24, rn = 30, cols = 5, rows = 13;
  const cw = (r.w - rn) / cols, rh = (r.h - hh) / rows;
  g.fillStyle = '#DDE2E6'; g.fillRect(r.x, r.y, r.w, hh); g.fillRect(r.x, r.y, rn, r.h);
  g.fillStyle = '#FCEFA4';
  g.fillRect(r.x + rn + 2 * cw + 1, r.y + hh + 4 * rh + 1, cw - 2, rh - 2);
  g.fillRect(r.x + rn + 3 * cw + 1, r.y + hh + 8 * rh + 1, cw - 2, rh - 2);
  g.strokeStyle = '#C3CAD0'; g.lineWidth = 1;
  for (let c = 0; c <= cols; c++) line(g, r.x + rn + c * cw, r.y, r.x + rn + c * cw, r.y + r.h);
  for (let i = 0; i <= rows; i++) line(g, r.x, r.y + hh + i * rh, r.x + r.w, r.y + hh + i * rh);
  g.fillStyle = '#5A636B'; g.font = `600 12px ${SANS}`; g.textAlign = 'center';
  'ABCDE'.split('').forEach((L, c) => g.fillText(L, r.x + rn + c * cw + cw / 2, r.y + 16));
  for (let i = 0; i < rows; i++) g.fillText(String(i + 1), r.x + rn / 2, r.y + hh + i * rh + rh * 0.68);
  g.textAlign = 'left';
  const items = ['Item', 'Rice 5kg', 'Sugar 1kg', 'Dhal 1kg', 'Tea 400g', 'Milk powder', 'Soap bar', 'Coconut oil', 'Flour 1kg', 'Biscuits', 'Noodles', 'Eggs (30)', 'Total'];
  for (let i = 0; i < rows; i++) {
    const y = r.y + hh + i * rh + rh * 0.68;
    g.fillStyle = '#22282E';
    g.font = i === 0 || i === rows - 1 ? `700 12px ${SANS}` : `12px ${SANS}`;
    g.fillText(items[i], r.x + rn + 6, y);
    if (i === 0) { ['Qty', 'Price', 'In stock', 'Order'].forEach((h, c) => g.fillText(h, r.x + rn + (c + 1) * cw + 6, y)); continue; }
    if (i === rows - 1) { g.fillStyle = '#C0392B'; g.fillText('#REF!', r.x + rn + 2 * cw + 6, y); g.fillStyle = '#22282E'; g.fillText('?', r.x + rn + 3 * cw + 6, y); continue; }
    g.font = `12px ${SANS}`;
    g.fillText(String(2 + Math.floor(R() * 40)), r.x + rn + cw + 6, y);
    g.fillText((Math.floor(R() * 60) * 25 + 120).toLocaleString('en-US'), r.x + rn + 2 * cw + 6, y);
    g.fillText(R() < 0.2 ? '-' : String(Math.floor(R() * 90)), r.x + rn + 3 * cw + 6, y);
    if (R() < 0.5) g.fillText(String(Math.floor(R() * 20)), r.x + rn + 4 * cw + 6, y);
  }
  g.strokeStyle = '#2B6CB0'; g.lineWidth = 2.5;
  g.strokeRect(r.x + rn + 2 * cw, r.y + hh + (rows - 1) * rh, cw, rh);
}

function drawBubble(g, r, _R, col, lines, time, incoming) {
  const tail = 18, x = r.x + (incoming ? tail : 0), w = r.w - tail, y = r.y, h = r.h - 8;
  g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.roundRect(x + 3, y + 5, w, h, 30); g.fill();
  g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, 30); g.fill();
  g.beginPath();
  if (incoming) { g.moveTo(x + 24, y + h - 36); g.lineTo(r.x, y + h + 6); g.lineTo(x + 56, y + h - 6); }
  else { g.moveTo(x + w - 24, y + h - 36); g.lineTo(r.x + r.w, y + h + 6); g.lineTo(x + w - 56, y + h - 6); }
  g.fill();
  g.fillStyle = '#1E2723'; g.font = `500 32px ${SANS}`;
  lines.forEach((t, i) => g.fillText(t, x + 28, y + 56 + i * 44));
  g.fillStyle = '#67716C'; g.font = `22px ${SANS}`; g.textAlign = 'right';
  g.fillText(time, x + w - 26, y + h - 22); g.textAlign = 'left';
}

function drawSticky(g, r) {
  const grd = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  grd.addColorStop(0, '#F6E27E'); grd.addColorStop(1, '#E5C657');
  g.fillStyle = grd; g.fillRect(r.x, r.y, r.w, r.h);
  g.save(); g.translate(r.x + r.w / 2, r.y + 16); g.rotate(-0.06);
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-80, -18, 160, 36); g.restore();
  g.fillStyle = '#3B3420'; g.font = `52px ${HAND}`; g.fillText('Call supplier!', r.x + 30, r.y + 140);
  g.strokeStyle = '#3B3420'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(r.x + 32, r.y + 168); g.bezierCurveTo(r.x + 150, r.y + 160, r.x + 260, r.y + 178, r.x + 380, r.y + 164); g.stroke();
  g.font = `48px ${HAND}`; g.fillText('Pay EPF', r.x + 30, r.y + 270); g.fillText('by the 15th', r.x + 30, r.y + 340);
}

function drawReceipt(g, r, R) {
  const z = 10;
  g.fillStyle = '#F1EEE6'; g.beginPath(); g.moveTo(r.x, r.y + z);
  for (let x = r.x; x < r.x + r.w; x += z * 2) { g.lineTo(x + z, r.y); g.lineTo(Math.min(x + 2 * z, r.x + r.w), r.y + z); }
  g.lineTo(r.x + r.w, r.y + r.h - z);
  for (let x = r.x + r.w; x > r.x; x -= z * 2) { g.lineTo(x - z, r.y + r.h); g.lineTo(Math.max(x - 2 * z, r.x), r.y + r.h - z); }
  g.closePath(); g.fill();
  const L = r.x + 14, Rr = r.x + r.w - 14;
  g.fillStyle = '#3A3D40'; g.font = `700 16px ${MONO}`; g.textAlign = 'center';
  g.fillText('RECEIPT', r.x + r.w / 2, r.y + 44);
  g.font = `11px ${MONO}`; g.fillText('Thank you, come again', r.x + r.w / 2, r.y + 62);
  g.textAlign = 'left';
  const dash = (y) => g.fillText('-'.repeat(22), L, y);
  let y = r.y + 86; dash(y); y += 22;
  const names = ['Rice 5kg', 'Dhal 1kg', 'Tea 400g', 'Sugar', 'Soap x3', 'Bread', 'Eggs', 'Oil 1L'];
  g.font = `12px ${MONO}`;
  names.forEach((n) => {
    g.fillText(n, L, y); g.textAlign = 'right';
    g.fillText((Math.floor(R() * 40) * 25 + 90).toLocaleString('en-US') + '.00', Rr, y);
    g.textAlign = 'left'; y += 22;
  });
  dash(y); y += 24;
  g.font = `700 13px ${MONO}`; g.fillText('TOTAL', L, y); g.textAlign = 'right'; g.fillText('4,850.00', Rr, y); g.textAlign = 'left';
  y += 14; g.font = `12px ${MONO}`; dash(y + 8);
  y += 30; let bx = L;
  while (bx < Rr - 4) { const bw = 1 + Math.floor(R() * 4); g.fillRect(bx, y, bw, 46); bx += bw + 1 + Math.floor(R() * 3); }
}

// weights decide how often each paper type appears
const TYPES = [
  { aspect: 0.72, weight: 0.2, col: '#F2F1EC', draw: (g, r, R) => drawInvoice(g, r, R, '#F2F1EC', '#26304A', '#2B3F9E', true) },
  { aspect: 0.72, weight: 0.09, col: '#EFCFD3', draw: (g, r, R) => drawInvoice(g, r, R, '#EFCFD3', '#4A3F78', '#4A3F78', false) },
  { aspect: 0.72, weight: 0.08, col: '#F1E3AE', draw: (g, r, R) => drawInvoice(g, r, R, '#F1E3AE', '#4A3F78', '#4A3F78', false) },
  { aspect: 1.35, weight: 0.2, col: '#F3F5F6', draw: drawSheet },
  { aspect: 2.1, weight: 0.12, col: '#D5EFC9', flat: true, draw: (g, r, R) => drawBubble(g, r, R, '#D5EFC9', ['Can you send the bill', 'again? Lost the copy'], '10:42', false) },
  { aspect: 2.1, weight: 0.12, col: '#F6F6F4', flat: true, draw: (g, r, R) => drawBubble(g, r, R, '#F6F6F4', ['Is the stock count done?', 'Need it by 5 today'], '16:08', true) },
  { aspect: 1.0, weight: 0.09, col: '#F3DC72', flat: true, draw: drawSticky },
  { aspect: 0.4, weight: 0.1, col: '#F1EEE6', draw: drawReceipt },
];

function buildAtlas() {
  const CELL = 512, COLS = 4, ROWS = 2;
  const cv = document.createElement('canvas');
  cv.width = CELL * COLS; cv.height = CELL * ROWS;
  const g = cv.getContext('2d');
  const R = rng(7);
  const rects = TYPES.map((t, i) => {
    const cx = (i % COLS) * CELL, cy = Math.floor(i / COLS) * CELL, max = CELL - 32;
    const w = t.aspect >= 1 ? max : max * t.aspect;
    const h = t.aspect >= 1 ? max / t.aspect : max;
    const r = { x: cx + (CELL - w) / 2, y: cy + (CELL - h) / 2, w, h };
    g.save(); t.draw(g, r, R); g.restore();
    return [r.x / cv.width, 1 - (r.y + h) / cv.height, w / cv.width, h / cv.height];
  });
  return { canvas: cv, rects };
}

/* ---------- shared background GLSL (the sky; also used as fog colour) ---------- */
const BG_GLSL = /* glsl */ `
uniform vec2 uRes; uniform vec3 uSlate; uniform vec3 uHaze; uniform vec3 uGlow;
uniform vec2 uGlowPos; uniform float uGlowAmt;
vec3 bgColor(vec2 uv){
  float aspect = uRes.x / uRes.y;
  vec2 d = (uv - uGlowPos) * vec2(aspect, 1.0);
  float r2 = dot(d, d);
  float broad = exp(-r2 * 2.4);
  float core = exp(-r2 * 16.0);
  float band = exp(-pow((uv.y - uGlowPos.y) * 2.6, 2.0));
  vec3 c = mix(uSlate, uHaze, band * 0.55 + broad * 0.25);
  c += uGlow * (broad * 0.42 + core * 0.38) * uGlowAmt;
  return c;
}`;

/* ---------- layouts: where the system forms, and the camera path ---------- */
function layoutFor(aspect) {
  const C = new THREE.Vector3(0, 0.2, -30);
  if (aspect >= 0.9) {
    return {
      portrait: false, C, W: 7.2, H: 4.4, side: 1.3, cols: 3, rows: 2, hub: 0.3, mod: 0.62, rx: 5.0, ry: 2.7,
      cam: [[0, 0.3, 9], [0.6, 0, -10], [-2.2, -0.3, -20.5], [-2.2, 0.8, -17]],
      look: [[0, 0.9, -60], [0.2, 0.6, -60], [-2.2, -0.3, -30], [-2.2, -0.4, -30]],
    };
  }
  return {
    portrait: true, C, W: 4.6, H: 6.2, side: 0, cols: 2, rows: 3, hub: 0.32, mod: 0.56, rx: 1.9, ry: 3.2,
    cam: [[0, 0.3, 9], [0.3, 0.2, -10], [0, -1.6, -16.8], [0, -2.1, -15]],
    look: [[0, 0.9, -60], [0.1, 0.6, -60], [0, -1.6, -30], [0, -2.1, -30]],
  };
}

/* ---------- target shape: one system (a dashboard) and its six modules ---------- */
function systemTargets(L, n, R) {
  const pts = [];
  const add = (x, y, group, tile, ember) => pts.push([x + (R() - 0.5) * 0.02, y + (R() - 0.5) * 0.02, (R() - 0.5) * 0.05, group, tile, ember]);
  const seg = (ax, ay, bx, by, k, gr, t, e = 0) => { for (let i = 0; i < k; i++) { const u = R(); add(ax + (bx - ax) * u, ay + (by - ay) * u, gr, t, e); } };
  const rrect = (cx, cy, w, h, r, k, gr, t, e = 0) => {
    const straight = 2 * (w - 2 * r) + 2 * (h - 2 * r), arc = 2 * Math.PI * r, P = straight + arc;
    for (let i = 0; i < k; i++) {
      let s = R() * P;
      const hw = w / 2 - r, hh = h / 2 - r;
      if (s < 2 * hw) { add(cx - hw + s, cy + h / 2, gr, t, e); continue; } s -= 2 * hw;
      if (s < 2 * hw) { add(cx - hw + s, cy - h / 2, gr, t, e); continue; } s -= 2 * hw;
      if (s < 2 * hh) { add(cx - w / 2, cy - hh + s, gr, t, e); continue; } s -= 2 * hh;
      if (s < 2 * hh) { add(cx + w / 2, cy - hh + s, gr, t, e); continue; } s -= 2 * hh;
      const a = (s / arc) * Math.PI * 2, q = Math.floor(a / (Math.PI / 2));
      const ox = q === 0 || q === 3 ? hw : -hw, oy = q < 2 ? hh : -hh;
      add(cx + ox + Math.cos(a) * r, cy + oy + Math.sin(a) * r, gr, t, e);
    }
  };
  const circ = (cx, cy, r, k, gr, t, e = 0, a0 = 0, a1 = Math.PI * 2) => { for (let i = 0; i < k; i++) { const a = a0 + R() * (a1 - a0); add(cx + Math.cos(a) * r, cy + Math.sin(a) * r, gr, t, e); } };
  const box = (x0, y0, w, h, k, gr, t, e = 0) => { for (let i = 0; i < k; i++) add(x0 + R() * w, y0 + R() * h, gr, t, e); };

  const { W, H, side, cols, rows } = L;
  const frameN = Math.round(n * 0.16), headN = Math.round(n * (side ? 0.05 : 0.08)), sideN = side ? Math.round(n * 0.09) : 0;
  const tileN = Math.floor((n - frameN - headN - sideN) / (cols * rows));
  rrect(0, 0, W, H, 0.24, frameN, 0, -1);
  const headY = H / 2 - 0.55;
  seg(-W / 2, headY, W / 2, headY, Math.round(headN * 0.6), 0, -1);
  for (let i = 0; i < 3; i++) circ(-W / 2 + 0.32 + i * 0.22, H / 2 - 0.28, 0.06, Math.round(headN * 0.08), 0, -1, i === 0 ? 1 : 0);
  seg(W / 2 - 1.4, H / 2 - 0.28, W / 2 - 0.35, H / 2 - 0.28, Math.round(headN * 0.16), 0, -1);
  if (side) {
    const sx = -W / 2 + side;
    seg(sx, headY, sx, -H / 2, Math.round(sideN * 0.4), 0, -1);
    for (let i = 0; i < 5; i++) seg(-W / 2 + 0.25, headY - 0.45 - i * 0.42, sx - 0.3 - (i % 2) * 0.25, headY - 0.45 - i * 0.42, Math.round(sideN * 0.12), 0, -1, i === 1 ? 1 : 0);
  }
  const x0 = -W / 2 + (side ? side + 0.25 : 0.3), x1 = W / 2 - 0.3, y1 = headY - 0.3, y0 = -H / 2 + 0.3, gap = 0.22;
  const tw = (x1 - x0 - gap * (cols - 1)) / cols, th = (y1 - y0 - gap * (rows - 1)) / rows;
  const tiles = [];
  for (let k = 0; k < cols * rows; k++) {
    const c = k % cols, r = Math.floor(k / cols);
    const cx = x0 + tw / 2 + c * (tw + gap), cy = y1 - th / 2 - r * (th + gap);
    tiles.push({ cx, cy, w: tw, h: th });
    const out = Math.round(tileN * 0.38), gl = tileN - out;
    rrect(cx, cy, tw, th, 0.14, out, 1, k);
    const lx = cx - tw / 2 + 0.18, ty = cy + th / 2 - 0.22, iw = tw - 0.36, ih = th - 0.6, by = cy - th / 2 + 0.18;
    seg(lx, ty, lx + iw * 0.4, ty, Math.round(gl * 0.08), 1, k);
    const g = gl - Math.round(gl * 0.08);
    if (k === 0) { // list
      for (let i = 0; i < 4; i++) { const yy = ty - 0.3 - i * (ih / 4); circ(lx + 0.05, yy, 0.04, Math.round(g * 0.04), 1, k, i === 0 ? 1 : 0); seg(lx + 0.18, yy, lx + iw * (0.55 + 0.1 * (i % 3)), yy, Math.round(g * 0.21), 1, k); }
    } else if (k === 1) { // bars
      const hs = [0.45, 0.75, 0.55, 0.95, 0.65];
      hs.forEach((hv, i) => box(lx + i * (iw / 5), by, iw / 5 - 0.08, ih * hv, Math.round(g / 5), 1, k, i === 3 ? 1 : 0));
    } else if (k === 2) { // people
      for (let i = 0; i < 3; i++) { const px = lx + iw * (0.18 + i * 0.32); circ(px, by + ih * 0.62, Math.min(0.13, ih * 0.14), Math.round(g * 0.12), 1, k, i === 1 ? 1 : 0); circ(px, by + ih * 0.05, Math.min(0.26, ih * 0.3), Math.round(g * 0.2), 1, k, i === 1 ? 1 : 0, 0.15, Math.PI - 0.15); }
    } else if (k === 3) { // donut
      const rr = Math.min(iw, ih) * 0.42, cx2 = lx + iw * 0.5, cy2 = by + ih * 0.5;
      circ(cx2, cy2, rr, Math.round(g * 0.62), 1, k, 0, 0.0, Math.PI * 1.45);
      circ(cx2, cy2, rr, Math.round(g * 0.38), 1, k, 1, Math.PI * 1.45, Math.PI * 2);
    } else if (k === 4) { // line chart
      const ys = [0.2, 0.35, 0.3, 0.6, 0.5, 0.85];
      for (let i = 0; i < ys.length - 1; i++) seg(lx + (iw * i) / 5, by + ih * ys[i], lx + (iw * (i + 1)) / 5, by + ih * ys[i + 1], Math.round(g * 0.14), 1, k, 1);
      seg(lx, by, lx + iw, by, Math.round(g * 0.3), 1, k);
    } else { // payments: amount blocks + check
      for (let i = 0; i < 3; i++) seg(lx, by + ih * (0.75 - i * 0.3), lx + iw * (0.6 - i * 0.12), by + ih * (0.75 - i * 0.3), Math.round(g * 0.17), 1, k);
      const cx2 = lx + iw * 0.84, cy2 = by + ih * 0.45, rr = Math.min(0.24, ih * 0.3);
      circ(cx2, cy2, rr, Math.round(g * 0.3), 1, k, 1);
      seg(cx2 - rr * 0.45, cy2, cx2 - rr * 0.1, cy2 - rr * 0.35, Math.round(g * 0.08), 1, k, 1);
      seg(cx2 - rr * 0.1, cy2 - rr * 0.35, cx2 + rr * 0.5, cy2 + rr * 0.35, Math.round(g * 0.11), 1, k, 1);
    }
  }
  while (pts.length < n) { const p = pts[Math.floor(R() * pts.length)]; add(p[0], p[1], p[3], p[4], p[5]); }
  pts.length = n;
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }

  // where each module floats once the system opens up
  const mods = tiles.map((_t, k) => {
    const a = Math.PI / 2 + (k / tiles.length) * Math.PI * 2 + (L.portrait ? 0 : Math.PI / 6);
    return new THREE.Vector3(L.C.x + Math.cos(a) * L.rx, L.C.y + Math.sin(a) * L.ry, L.C.z - Math.sin(a + 0.5) * 1.4);
  });
  return { pts, tiles, mods };
}

/* ---------- the scene ---------- */
export function createScene(canvas, opts = {}) {
  const reduce = !!opts.reduce;
  const small = Math.min(innerWidth, innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(PAL.slate, 1);
  const pr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
  renderer.setPixelRatio(pr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  const R = rng(2024);

  const common = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uSlate: { value: PAL.slate }, uHaze: { value: PAL.haze }, uGlow: { value: PAL.glow },
    uGlowPos: { value: new THREE.Vector2(0.5, 0.7) }, uGlowAmt: { value: 1 },
    uTime: { value: 0 }, uFog: { value: 0.045 },
    uPR: { value: pr }, uScale: { value: 500 },
  };

  // background sky
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: common, depthTest: false, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.9999, 1.0); }',
    fragmentShader: BG_GLSL + /* glsl */ `
      uniform float uTime;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec3 c = bgColor(gl_FragCoord.xy / uRes);
        c += (h(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * 0.03;
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg);

  // papers
  const atlas = buildAtlas();
  const tex = new THREE.CanvasTexture(atlas.canvas);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const docCount = small ? 80 : 140;
  const docs = [];
  const weights = TYPES.map((t) => t.weight), wsum = weights.reduce((a, b) => a + b, 0);
  // keep the first screen's text areas calm: no close papers behind the headline (lower left,
  // or the whole lower half on tall phones) or behind the logo
  const tall = canvas.clientWidth / Math.max(1, canvas.clientHeight) < 0.9;
  const deg = (a) => ((a * 180) / Math.PI + 360) % 360;
  const blocked = (a, z) => {
    if (z < -16) return false;
    const d = deg(a);
    if (tall ? d > 195 && d < 345 : d > 160 && d < 268) return true;
    return z > -4 && d > 128 && d < 160;
  };
  for (let i = 0; i < docCount; i++) {
    let u = R() * wsum, ti = 0; while (u > weights[ti]) { u -= weights[ti]; ti++; }
    const t = TYPES[ti];
    const z = 6 - R() * 38, near = z > -6;
    let ang = R() * Math.PI * 2;
    for (let k = 0; k < 12 && blocked(ang, z); k++) ang = R() * Math.PI * 2;
    const rad = (near ? 3.0 : 1.6) + Math.sqrt(R()) * (near ? 5 : 6.2);
    const size = 0.8 + R() * 0.75;
    docs.push({
      ti, pos: new THREE.Vector3(Math.cos(ang) * rad * 1.35, Math.sin(ang) * rad * 0.85 + 0.4, z),
      rot: new THREE.Euler((R() - 0.5) * 1.3, (R() - 0.5) * 1.6, (R() - 0.5) * 2.4),
      sx: size * Math.sqrt(t.aspect), sy: size / Math.sqrt(t.aspect),
      curl: t.flat ? (R() - 0.5) * 0.1 : (R() - 0.5) * 0.9, ph: R() * 100, delay: R(),
    });
  }
  const docGeo = new THREE.PlaneGeometry(1, 1, 12, 2);
  const aUv = new Float32Array(docCount * 4), aCurl = new Float32Array(docCount), aDelay = new Float32Array(docCount);
  docs.forEach((d, i) => { aUv.set(atlas.rects[d.ti], i * 4); aCurl[i] = d.curl; aDelay[i] = d.delay; });
  docGeo.setAttribute('aUv', new THREE.InstancedBufferAttribute(aUv, 4));
  docGeo.setAttribute('aCurl', new THREE.InstancedBufferAttribute(aCurl, 1));
  docGeo.setAttribute('aDelay', new THREE.InstancedBufferAttribute(aDelay, 1));
  const docMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...common, uMap: { value: tex }, uDissolve: { value: 0 }, uEmber: { value: PAL.ember }, uWarm: { value: PAL.glow } },
    vertexShader: /* glsl */ `
      attribute vec4 aUv; attribute float aCurl; attribute float aDelay;
      uniform float uFog;
      varying vec2 vUv; varying vec2 vLocal; varying float vShade; varying float vBack; varying float vFogF; varying float vDelay;
      void main(){
        vec3 p = position;
        p.z += aCurl * (p.x * p.x - 0.25);
        vLocal = uv; vUv = aUv.xy + uv * aUv.zw; vDelay = aDelay;
        mat4 m = modelMatrix * instanceMatrix;
        vec4 wp = m * vec4(p, 1.0);
        vec3 n = normalize(mat3(m) * vec3(-2.0 * aCurl * p.x, 0.0, 1.0));
        vec3 V = normalize(cameraPosition - wp.xyz);
        vec3 Lb = normalize(vec3(0.05, 0.12, -1.0));
        float front = abs(dot(n, normalize(vec3(-0.35, 0.75, 0.55))));
        vShade = 0.34 + 0.4 * front;
        vBack = pow(max(dot(-V, Lb), 0.0), 2.0) * (0.35 + 0.65 * (1.0 - abs(dot(n, V))));
        vec4 mv = viewMatrix * wp;
        float depth = -mv.z;
        vFogF = 1.0 - exp(-uFog * uFog * depth * depth);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: BG_GLSL + /* glsl */ `
      uniform sampler2D uMap; uniform float uDissolve; uniform vec3 uEmber; uniform vec3 uWarm;
      varying vec2 vUv; varying vec2 vLocal; varying float vShade; varying float vBack; varying float vFogF; varying float vDelay;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hs(i), hs(i + vec2(1, 0)), u.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), u.x), u.y); }
      void main(){
        vec4 t = texture2D(uMap, vUv);
        if (t.a < 0.5) discard;
        float local = clamp((uDissolve - vDelay * 0.45) / 0.3, 0.0, 1.0);
        float n = vn(vLocal * 7.0 + vDelay * 31.0) * 0.7 + vn(vLocal * 19.0 + 3.0) * 0.3;
        float th = local * 1.12 - 0.06;
        if (n < th) discard;
        float edge = (1.0 - smoothstep(0.0, 0.07, n - th)) * step(0.001, local);
        vec3 col = t.rgb * vShade + t.rgb * uWarm * vBack * 0.9;
        if (!gl_FrontFacing) col *= 0.72;
        col = mix(col, uEmber * 1.5, edge);
        col = mix(col, bgColor(gl_FragCoord.xy / uRes), vFogF * (1.0 - edge));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const docMesh = new THREE.InstancedMesh(docGeo, docMat, docCount);
  docMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  docMesh.frustumCulled = false;
  scene.add(docMesh);

  // rain
  const rainN = small ? 600 : 1300;
  const rainGeo = new THREE.BufferGeometry();
  const rb = new Float32Array(rainN * 6), re = new Float32Array(rainN * 2), rs = new Float32Array(rainN * 2);
  for (let i = 0; i < rainN; i++) {
    const x = (R() - 0.5) * 24, y = R() * 14, z = R() * 36, s = 9 + R() * 7;
    rb.set([x, y, z, x, y, z], i * 6); re.set([0, 1], i * 2); rs.set([s, s], i * 2);
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rainN * 6), 3));
  rainGeo.setAttribute('aBase', new THREE.BufferAttribute(rb, 3));
  rainGeo.setAttribute('aEnd', new THREE.BufferAttribute(re, 1));
  rainGeo.setAttribute('aSpd', new THREE.BufferAttribute(rs, 1));
  const rainMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...common, uCam: { value: new THREE.Vector3() }, uAmt: { value: 1 }, uCol: { value: PAL.rain } },
    vertexShader: /* glsl */ `
      attribute vec3 aBase; attribute float aEnd; attribute float aSpd;
      uniform float uTime; uniform vec3 uCam; uniform float uAmt; uniform float uFog;
      varying float vA;
      void main(){
        float H = 14.0, D = 36.0;
        float y = mod(aBase.y - uTime * aSpd, H) - H * 0.5 + uCam.y;
        float zr = mod(aBase.z - uCam.z, D);
        vec3 p = vec3(aBase.x + uCam.x, y, uCam.z - zr - 0.6);
        p += aEnd * vec3(0.05, -0.42, 0.0);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float depth = -mv.z;
        vA = uAmt * (1.0 - exp(-0.8 * depth)) * exp(-pow(uFog * depth, 2.0)) * (1.0 - aEnd * 0.7);
      }`,
    fragmentShader: 'uniform vec3 uCol; varying float vA; void main(){ gl_FragColor = vec4(uCol, vA * 0.3); }',
  });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false; scene.add(rain);

  // particles: paper bits that become the system
  const N = small ? 7000 : 14000, hazeN = Math.round(N * 0.1), docN = N - hazeN;
  const pGeo = new THREE.BufferGeometry();
  const aStart = new Float32Array(N * 3), aT1 = new Float32Array(N * 3), aT2 = new Float32Array(N * 3);
  const aC0 = new Float32Array(N * 3), aC1 = new Float32Array(N * 3), aSeed = new Float32Array(N * 4), aKind = new Float32Array(N);
  {
    const areas = docs.map((d) => d.sx * d.sy), asum = areas.reduce((a, b) => a + b, 0);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    let i = 0;
    docs.forEach((d, di) => {
      const k = di === docs.length - 1 ? docN - i : Math.round((areas[di] / asum) * docN);
      m.compose(d.pos, q.setFromEuler(d.rot), sc.set(d.sx, d.sy, 1));
      const col = new THREE.Color(TYPES[d.ti].col);
      for (let j = 0; j < k && i < docN; j++, i++) {
        const u = R() - 0.5, w = R() - 0.5;
        v.set(u, w, d.curl * (u * u - 0.25)).applyMatrix4(m);
        aStart.set([v.x, v.y, v.z], i * 3);
        aC0.set([col.r * 0.8, col.g * 0.8, col.b * 0.8], i * 3);
        aSeed.set([d.delay, R(), R(), 0.022 + R() * 0.02], i * 4);
      }
    });
    for (let h = docN; h < N; h++) {
      const ang = R() * Math.PI * 2, rad = 0.6 + R() * 8;
      aStart.set([Math.cos(ang) * rad * 1.3, Math.sin(ang) * rad * 0.8 + 0.4, 7 - R() * 38], h * 3);
      aC0.set([PAL.ember.r, PAL.ember.g, PAL.ember.b], h * 3);
      aSeed.set([R(), R(), R(), 0.018 + R() * 0.02], h * 4);
      aKind[h] = 1;
    }
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(aStart, 3));
  pGeo.setAttribute('aStart', new THREE.BufferAttribute(aStart, 3));
  pGeo.setAttribute('aT1', new THREE.BufferAttribute(aT1, 3));
  pGeo.setAttribute('aT2', new THREE.BufferAttribute(aT2, 3));
  pGeo.setAttribute('aC0', new THREE.BufferAttribute(aC0, 3));
  pGeo.setAttribute('aC1', new THREE.BufferAttribute(aC1, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 4));
  pGeo.setAttribute('aKind', new THREE.BufferAttribute(aKind, 1));
  const pMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...common, uP2: { value: 0 }, uP3: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec3 aStart; attribute vec3 aT1; attribute vec3 aT2; attribute vec3 aC0; attribute vec3 aC1;
      attribute vec4 aSeed; attribute float aKind;
      uniform float uP2, uP3, uTime, uPR, uScale;
      varying vec3 vCol; varying float vA;
      float eio(float t){ return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }
      void main(){
        float t = clamp((uP2 - aSeed.x * 0.45 - 0.05 - aSeed.y * 0.1) / 0.4, 0.0, 1.0);
        if (aKind > 0.5) t = clamp((uP2 - 0.15 - aSeed.x * 0.3) / 0.5, 0.0, 1.0);
        float te = eio(t);
        float arc = sin(3.14159 * te);
        vec3 p = mix(aStart, aT1, te);
        vec3 sw = vec3(sin(aSeed.z * 6.28 + uTime * 0.6), cos(aSeed.z * 4.1 + uTime * 0.5), sin(aSeed.z * 9.3 + uTime * 0.4));
        p += sw * arc * (1.0 + aSeed.y * 1.6);
        float t3 = eio(clamp((uP3 - aSeed.y * 0.25) / 0.75, 0.0, 1.0));
        p = mix(p, aT2, t3);
        p += vec3(sin(uTime * 0.8 + aSeed.z * 20.0), cos(uTime * 0.7 + aSeed.z * 13.0), 0.0) * (0.012 + aKind * 0.12);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSeed.w * (1.0 + arc * 1.4) * uPR * uScale / -mv.z, 1.0, 36.0);
        vCol = mix(aC0, aC1, smoothstep(0.2, 0.9, te));
        float vis = aKind > 0.5 ? 0.5 : smoothstep(0.0, 0.05, t);
        vA = vis * (aKind > 0.5 ? 0.35 : 0.6) * (0.8 + 0.5 * arc);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vCol; varying float vA;
      void main(){
        float r = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, r); a *= a;
        if (a * vA < 0.004) discard;
        gl_FragColor = vec4(vCol, a * vA);
      }`,
  });
  const points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false; scene.add(points);

  // connection lines and data pulses (built per layout)
  const lineMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uReveal: { value: 0 }, uCol: { value: PAL.ink }, uAlpha: { value: 0.3 } },
    vertexShader: 'attribute float aT; attribute float aD; varying float vT; varying float vD; void main(){ vT = aT; vD = aD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uReveal; uniform vec3 uCol; uniform float uAlpha; varying float vT; varying float vD; void main(){ float r = clamp((uReveal - vD) / 0.45, 0.0, 1.0); if (vT > r) discard; gl_FragColor = vec4(uCol, uAlpha); }',
  });
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), lineMat);
  lines.frustumCulled = false; scene.add(lines);
  const pulseMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...common, uAlpha: { value: 0 }, uCol: { value: PAL.ember } },
    vertexShader: /* glsl */ `
      attribute vec3 aA; attribute vec3 aB; attribute float aOff; attribute float aSpd;
      uniform float uTime, uAlpha, uPR, uScale; varying float vA;
      void main(){
        float f = fract(uTime * aSpd + aOff);
        vec4 mv = modelViewMatrix * vec4(mix(aA, aB, f), 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(0.11 * uPR * uScale / -mv.z, 2.0, 26.0);
        vA = uAlpha * sin(3.14159 * f);
      }`,
    fragmentShader: 'uniform vec3 uCol; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, r); gl_FragColor = vec4(uCol, a * a * vA); }',
  });
  const pulses = new THREE.Points(new THREE.BufferGeometry(), pulseMat);
  pulses.frustumCulled = false; scene.add(pulses);

  let layout = null, camCurve = null, lookCurve = null, anchors = [];
  function applyLayout(L) {
    layout = L;
    camCurve = new THREE.CatmullRomCurve3(L.cam.map((a) => new THREE.Vector3(...a)));
    lookCurve = new THREE.CatmullRomCurve3(L.look.map((a) => new THREE.Vector3(...a)));
    const T = systemTargets(L, docN, rng(99));
    const C = L.C;
    for (let i = 0; i < docN; i++) {
      const [x, y, z, group, tile, ember] = T.pts[i];
      aT1.set([C.x + x, C.y + y, C.z + z], i * 3);
      if (group === 1) {
        const t = T.tiles[tile], M = T.mods[tile];
        aT2.set([M.x + (x - t.cx) * L.mod, M.y + (y - t.cy) * L.mod, M.z + z], i * 3);
      } else {
        aT2.set([C.x + x * L.hub, C.y + y * L.hub, C.z + z], i * 3);
      }
      const c = ember ? PAL.ember : PAL.ink;
      aC1.set([c.r, c.g, c.b], i * 3);
    }
    const hz = rng(5);
    for (let h = docN; h < N; h++) {
      aT1.set([C.x + (hz() - 0.5) * L.W * 1.1, C.y + (hz() - 0.5) * L.H * 1.1, C.z + (hz() - 0.5) * 1.2], h * 3);
      const a = hz() * Math.PI * 2, r = 0.4 + hz() * 0.9;
      aT2.set([C.x + Math.cos(a) * (L.rx + 2) * r, C.y + Math.sin(a) * (L.ry + 2) * r, C.z + (hz() - 0.5) * 6], h * 3);
      aC1.set([PAL.ember.r * 0.8, PAL.ember.g * 0.8, PAL.ember.b * 0.8], h * 3);
    }
    ['aT1', 'aT2', 'aC1'].forEach((k) => (pGeo.attributes[k].needsUpdate = true));

    const pos = [], aT = [], aD = [], pA = [], pB = [], pO = [], pS = [];
    const link = (a, b, d, pulsesN) => {
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z); aT.push(0, 1); aD.push(d, d);
      for (let i = 0; i < pulsesN; i++) { pA.push(a.x, a.y, a.z); pB.push(b.x, b.y, b.z); pO.push(Math.random()); pS.push(0.18 + Math.random() * 0.15); }
    };
    // lines start and end at the edges of the panels, never across them
    const hubHW = (L.W * L.hub) / 2 + 0.08, hubHH = (L.H * L.hub) / 2 + 0.08;
    const modHW = (T.tiles[0].w * L.mod) / 2 + 0.08, modHH = (T.tiles[0].h * L.mod) / 2 + 0.08;
    const edge = (from, to, hw, hh) => {
      const dx = to.x - from.x, dy = to.y - from.y;
      const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
      return from.clone().lerp(to, Math.min(0.45, t));
    };
    T.mods.forEach((M, k) => link(edge(C, M, hubHW, hubHH), edge(M, C, modHW, modHH), k * 0.05, 2));
    T.mods.forEach((M, k) => { const N2 = T.mods[(k + 1) % T.mods.length]; link(edge(M, N2, modHW, modHH), edge(N2, M, modHW, modHH), 0.3 + k * 0.04, 1); });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    lg.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1));
    lg.setAttribute('aD', new THREE.Float32BufferAttribute(aD, 1));
    lines.geometry.dispose(); lines.geometry = lg;
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute(new Array(pA.length).fill(0), 3));
    pg.setAttribute('aA', new THREE.Float32BufferAttribute(pA, 3));
    pg.setAttribute('aB', new THREE.Float32BufferAttribute(pB, 3));
    pg.setAttribute('aOff', new THREE.Float32BufferAttribute(pO, 1));
    pg.setAttribute('aSpd', new THREE.Float32BufferAttribute(pS, 1));
    pulses.geometry.dispose(); pulses.geometry = pg;

    const modH = T.tiles[0].h * L.mod / 2;
    anchors = T.mods.map((M) => new THREE.Vector3(M.x, M.y - modH - 0.3, M.z));
    anchors.push(new THREE.Vector3(C.x, C.y - (L.H * L.hub) / 2 - 0.32, C.z));
  }

  /* ---------- state + frame ---------- */
  let progress = 0, time = opts.time || 0, paused = false, last = performance.now(), intro = reduce || opts.skipIntro ? 1 : 0;
  const ptr = new THREE.Vector2(), ptrS = new THREE.Vector2();
  const labels = opts.labels || [];
  const camPos = new THREE.Vector3(), look = new THREE.Vector3(), g0 = new THREE.Vector3(0.4, 2.4, -95), gp = new THREE.Vector3(), tmp = new THREE.Vector3();
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), vp = new THREE.Vector3(), vs = new THREE.Vector3();
  let W = 1, H = 1;

  // resizing a canvas wipes it, so skip same-size calls and redraw right after a real change
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (layout && w === W && h === H) return false;
    W = w; H = h;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    const db = renderer.getDrawingBufferSize(new THREE.Vector2());
    common.uRes.value.copy(db);
    common.uScale.value = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const want = layoutFor(W / H);
    if (!layout || want.portrait !== layout.portrait) applyLayout(want);
    return true;
  }

  function update() {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!paused && !reduce) time += dt;
    intro = Math.min(1, intro + dt / 1.6);
    common.uTime.value = time;
    const p = progress;

    // camera
    camCurve.getPoint(p, camPos); lookCurve.getPoint(p, look);
    ptrS.lerp(ptr, reduce ? 1 : 0.05);
    const par = reduce ? 0 : 1;
    camPos.x += ptrS.x * 0.55 * par; camPos.y += ptrS.y * 0.3 * par;
    look.x += ptrS.x * 0.15 * par; look.y += ptrS.y * 0.08 * par;
    camera.position.copy(camPos); camera.lookAt(look);
    camera.updateMatrixWorld();

    // phases
    const p2 = clamp01((p - 0.3) / 0.36), p3 = clamp01((p - 0.7) / 0.26);
    docMat.uniforms.uDissolve.value = p2;
    pMat.uniforms.uP2.value = p2; pMat.uniforms.uP3.value = p3;
    lineMat.uniforms.uReveal.value = p3 * 1.4;
    pulseMat.uniforms.uAlpha.value = smooth(0.55, 0.9, p3);
    rainMat.uniforms.uCam.value.copy(camPos);
    rainMat.uniforms.uAmt.value = reduce ? 0 : 1 - 0.6 * smooth(0.6, 0.95, p);
    common.uFog.value = 0.045 + (1 - intro) * (1 - intro) * 0.12;

    // glow: a far light that slides behind the forming system
    gp.lerpVectors(g0, tmp.copy(layout.C).add(vs.set(1.2, 0.8, -10)), smooth(0.35, 0.72, p));
    gp.project(camera);
    common.uGlowPos.value.set(gp.x * 0.5 + 0.5, gp.y * 0.5 + 0.5);
    common.uGlowAmt.value = 1 - 0.2 * smooth(0.4, 0.7, p);

    // papers float until they break apart
    docMesh.visible = p2 < 0.999;
    if (docMesh.visible) {
      const a = 1 - smooth(0.22, 0.32, p);
      for (let i = 0; i < docs.length; i++) {
        const d = docs[i], ph = d.ph, t = time;
        vp.set(d.pos.x + Math.sin(t * 0.31 + ph) * 0.22 * a, d.pos.y + Math.sin(t * 0.43 + ph * 1.7) * 0.3 * a, d.pos.z + Math.sin(t * 0.27 + ph * 0.6) * 0.15 * a);
        e.set(d.rot.x + Math.sin(t * 0.23 + ph) * 0.22 * a, d.rot.y + Math.sin(t * 0.19 + ph * 1.3) * 0.3 * a, d.rot.z + Math.sin(t * 0.17 + ph * 0.8) * 0.18 * a);
        mtx.compose(vp, q.setFromEuler(e), vs.set(d.sx, d.sy, 1));
        docMesh.setMatrixAt(i, mtx);
      }
      docMesh.instanceMatrix.needsUpdate = true;
    }

    // module labels follow their modules on screen
    const lo = smooth(0.62, 0.95, p3);
    labels.forEach((el, i) => {
      const A = anchors[i]; if (!A) return;
      tmp.copy(A).project(camera);
      el.style.transform = `translate(${((tmp.x * 0.5 + 0.5) * W).toFixed(1)}px, ${((-tmp.y * 0.5 + 0.5) * H).toFixed(1)}px) translate(-50%, 0)`;
      el.style.opacity = lo.toFixed(3);
    });
  }

  resize();
  // follow the real size of the stage (phone address bars, fonts loading, layout shifts)
  const ro = new ResizeObserver(() => { if (resize()) { update(); renderer.render(scene, camera); } });
  ro.observe(canvas.parentElement);
  return {
    setProgress(p) { progress = clamp01(p); },
    setPointer(x, y) { ptr.set(x, y); },
    setPaused(v) { paused = !!v; },
    resize() { if (resize()) { update(); renderer.render(scene, camera); } },
    render() { update(); renderer.render(scene, camera); },
    dispose() { ro.disconnect(); renderer.dispose(); tex.dispose(); },
  };
}
