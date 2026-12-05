/* solid-app.js — Phase③ SolidJS 组件树 on QuickJS + 直写帧缓冲
 * esbuild 打包为单文件 → /var/mobile/.pocket.js
 *
 * 响应式模型：
 *   signal: count(-/+) hue(中间点按换色) fps(每帧) pokes(总触摸) visible(窗口门控)
 *   createEffect: 任一 signal 变化 → 全帧重绘（fb 级"虚拟 DOM diff"就是全清重画，
 *     实测全帧重画 ≈ ms 级，60fps 预算内）
 * 触摸路由：seq 变新 = tap → 命中三区（减 / 换色 / 加）
 * 门控：4s 无触摸还屏（不与 SpringBoard 抢屏）
 */
import { createSignal, createEffect } from "solid-js";

const S = __pocket.size();
const W = S[0], H = S[1];

/* ---------- 5x7 位图字体（列编码，bit0=顶行） ---------- */
const FONT = {
  "0":[0x3E,0x51,0x49,0x45,0x3E], "1":[0x00,0x42,0x7F,0x40,0x00],
  "2":[0x42,0x61,0x51,0x49,0x46], "3":[0x21,0x41,0x45,0x4B,0x31],
  "4":[0x18,0x14,0x12,0x7F,0x10], "5":[0x27,0x45,0x45,0x45,0x39],
  "6":[0x3C,0x4A,0x49,0x49,0x30], "7":[0x01,0x71,0x09,0x05,0x03],
  "8":[0x36,0x49,0x49,0x49,0x36], "9":[0x06,0x49,0x49,0x29,0x1E],
  "F":[0x7F,0x09,0x09,0x09,0x01], "P":[0x7F,0x09,0x09,0x09,0x06],
  "S":[0x46,0x49,0x49,0x49,0x31], "T":[0x01,0x01,0x7F,0x01,0x01],
  "O":[0x3E,0x41,0x41,0x41,0x3E], "K":[0x7F,0x08,0x14,0x22,0x41],
  "E":[0x7F,0x49,0x49,0x49,0x41], "C":[0x3E,0x41,0x41,0x41,0x22],
  ":":[0x00,0x36,0x36,0x00,0x00], "+":[0x08,0x08,0x3E,0x08,0x08],
  "-":[0x08,0x08,0x08,0x08,0x08], "/":[0x20,0x10,0x08,0x04,0x02],
  ".":[0x00,0x60,0x60,0x00,0x00], " ":[0x00,0x00,0x00,0x00,0x00],
};

/* 字形缓存：(字符,缩放,颜色) → Uint8Array BGRA，渲染一次终身 blit */
const glyphCache = {};

function glyphBuf(ch, sc, r, g, b) {
  const key = ch + "@" + sc + "@" + r + "," + g + "," + b;
  let buf = glyphCache[key];
  if (buf) return buf;
  const gl = FONT[ch];
  const w = 5 * sc, h = 7 * sc;
  buf = new Uint8Array(w * h * 4);
  if (gl) {
    for (let col = 0; col < 5; col++) {
      const bits = gl[col];
      for (let row = 0; row < 7; row++) {
        if ((bits >> row) & 1) {
          for (let dy = 0; dy < sc; dy++) {
            let off = ((row * sc + dy) * w + col * sc) * 4;
            for (let dx = 0; dx < sc; dx++) {
              buf[off] = b; buf[off + 1] = g; buf[off + 2] = r; buf[off + 3] = 255;
              off += 4;
            }
          }
        }
      }
    }
  }
  glyphCache[key] = buf;
  return buf;
}

function drawText(x, y, str, r, g, b, sc) {
  sc = sc || 1;
  let cx = x;
  for (const ch of String(str)) {
    __pocket.blitBuf(cx, y, 5 * sc, 7 * sc, glyphBuf(ch, sc, r, g, b));
    cx += 6 * sc;
  }
}

/* ---------- signals ---------- */
const [count, setCount] = createSignal(0);
const [hue, setHue] = createSignal(96);
const [fps, setFps] = createSignal(0);
const [visible, setVisible] = createSignal(false);
const [pokes, setPokes] = createSignal(0);

const rows = [0, 1, 2, 3, 4, 5];

/* ---------- 响应式渲染：signal 变 → 全帧重绘 ---------- */
createEffect(() => {
  if (!visible()) return;
  const c = count(), h = hue(), f = fps(), pk = pokes();

  __pocket.clear(10, 14, 22);

  drawText(24, 20, "FPS:" + Math.round(f), 60, 230, 120, 3);
  drawText(W - 132, 20, "POCKET", 90, 160, 255, 3);

  for (const i of rows) {
    const wRow = ((W - 220) * Math.abs(Math.sin(c * 0.7 + i * 1.1))) | 0;
    __pocket.fillRect(110, 200 + i * 150, wRow, 64, (h + i * 28) & 255, 130, 230 - i * 22);
    drawText(24, 220 + i * 150, String(i), 200, 200, 210, 2);
  }

  const cs = String(c);
  drawText(W / 2 - cs.length * 24, H - 330, cs, 255, 255, 255, 8);
  drawText(24, H - 140, "TAP:" + pk, 255, 180, 90, 3);
  drawText(60, H - 70, "-", 255, 120, 90, 7);
  drawText(W / 2 - 18, H - 70, "C", 160, 160, 170, 7);
  drawText(W - 100, H - 70, "+", 120, 255, 140, 7);
});

/* ---------- 触摸路由 + 帧泵 ---------- */
let lastSeq = -1;
let lastTouchT = -1e9;
let wall = 0;

let frameN = 0;
globalThis.__frame = function (evs) {
  wall += 16.7;                              /* 定长步进：stats 对象每帧分配是 GC 压力源 */
  if ((frameN++ & 15) === 0) setFps(__pocket.stats().fps);

  if (evs.length > 0) {
    lastTouchT = wall;
    if (!visible()) { setVisible(true); __pocket.capture(true); }   /* 吞 SB 提交 = 零闪屏 */
  }
  if (wall - lastTouchT > 4000) {
    if (visible()) {
      setVisible(false);
      __pocket.blank();             /* 原子：黑帧上屏一次 + 关捕获交还主屏 */
    }
    return;
  }

  for (const e of evs) {
    const px = (e.rx / 65535 * W) | 0, py = (e.ry / 65535 * H) | 0;
    if (e.seq !== lastSeq) {          // 新按下 = tap
      lastSeq = e.seq;
      setPokes(p => p + 1);
      if (px < W / 3) setCount(c => c - 1);
      else if (px > 2 * W / 3) setCount(c => c + 1);
      else setHue(h => (h + 28) & 255);
    }
    __pocket.fillRect(px - 4, py - 4, 8, 8, 255, 255, 255);   // 触点标记
  }
};
