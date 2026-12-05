/* solid-app.js — PocketJS App 仪表盘 UI（v2：卡片 + 滑条 + 色板 + 波形）
 *
 * 运行形态：单独 App（前台归我们，常驻 UI，无门控）
 * 设计语言：深色底 + 圆角卡片（bevel 角）+ 青色强调 + 5x7 位图字体（缓存）
 * 交互：按钮（按下高亮）、滑条（拖动连续）、色板（点选）、开关、波形动画
 * 热生效：改本文件推到设备即生效（app 内 mtime 检测），无需重启
 */
import { createSignal, createEffect } from "solid-js";

const S = __pocket.size();
const W = S[0], H = S[1];

/* ---------------- 5x7 位图字体（列编码，bit0=顶行，Adafruit 经典口径） ---------------- */
const FONT = {
  "0":[0x3E,0x51,0x49,0x45,0x3E], "1":[0x00,0x42,0x7F,0x40,0x00],
  "2":[0x42,0x61,0x51,0x49,0x46], "3":[0x21,0x41,0x45,0x4B,0x31],
  "4":[0x18,0x14,0x12,0x7F,0x10], "5":[0x27,0x45,0x45,0x45,0x39],
  "6":[0x3C,0x4A,0x49,0x49,0x30], "7":[0x01,0x71,0x09,0x05,0x03],
  "8":[0x36,0x49,0x49,0x49,0x36], "9":[0x06,0x49,0x49,0x29,0x1E],
  "A":[0x7C,0x12,0x11,0x12,0x7C], "B":[0x7F,0x49,0x49,0x49,0x36],
  "C":[0x3E,0x41,0x41,0x41,0x22], "D":[0x7F,0x41,0x41,0x22,0x1C],
  "E":[0x7F,0x49,0x49,0x49,0x41], "F":[0x7F,0x09,0x09,0x09,0x01],
  "G":[0x3E,0x41,0x49,0x49,0x7A], "H":[0x7F,0x08,0x08,0x08,0x7F],
  "I":[0x00,0x41,0x7F,0x41,0x00], "J":[0x20,0x40,0x41,0x3F,0x01],
  "K":[0x7F,0x08,0x14,0x22,0x41], "L":[0x7F,0x40,0x40,0x40,0x40],
  "M":[0x7F,0x02,0x0C,0x02,0x7F], "N":[0x7F,0x04,0x08,0x10,0x7F],
  "O":[0x3E,0x41,0x41,0x41,0x3E], "P":[0x7F,0x09,0x09,0x09,0x06],
  "Q":[0x3E,0x41,0x51,0x21,0x5E], "R":[0x7F,0x09,0x19,0x29,0x46],
  "S":[0x46,0x49,0x49,0x49,0x31], "T":[0x01,0x01,0x7F,0x01,0x01],
  "U":[0x3F,0x40,0x40,0x40,0x3F], "V":[0x1F,0x20,0x40,0x20,0x1F],
  "W":[0x7F,0x20,0x18,0x20,0x7F], "X":[0x63,0x14,0x08,0x14,0x63],
  "Y":[0x03,0x04,0x78,0x04,0x03], "Z":[0x61,0x51,0x49,0x45,0x43],
  ":":[0x00,0x36,0x36,0x00,0x00], "+":[0x08,0x08,0x3E,0x08,0x08],
  "-":[0x08,0x08,0x08,0x08,0x08], "/":[0x20,0x10,0x08,0x04,0x02],
  ".":[0x00,0x60,0x60,0x00,0x00], " ":[0x00,0x00,0x00,0x00,0x00],
};

/* ---------------- 绘制原语 ---------------- */
const glyphCache = {};

function glyphBuf(ch, sc, fg, bg) {
  const key = ch + "@" + sc + "@" + fg.join(",");
  let buf = glyphCache[key];
  if (buf) return buf;
  const gl = FONT[ch];
  const w = 5 * sc, h = 7 * sc;
  buf = new Uint8Array(w * h * 4);
  /* 背景填 bg（消除透明黑框），前景位画 fg */
  for (let i = 0; i < w * h; i++) {
    buf[i*4] = bg[2]; buf[i*4+1] = bg[1]; buf[i*4+2] = bg[0]; buf[i*4+3] = 255;
  }
  const [r, g, b] = fg;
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

function drawText(x, y, str, fg, bg, sc) {
  sc = sc || 1;
  let cx = x;
  for (const ch of String(str)) {
    __pocket.blitBuf(cx, y, 5 * sc, 7 * sc, glyphBuf(ch, sc, fg, bg || BG));
    cx += 6 * sc;
  }
}

function textW(str, sc) { return String(str).length * 6 * sc - sc; }

function drawTextCentered(cx, y, str, r, g, b, sc) {
  drawText(cx - (textW(str, sc) >> 1), y, str, r, g, b, sc);
}

/* 圆角矩形（bevel 角近似：三块拼八边形） */
function roundRect(x, y, w, h, rad, r, g, b) {
  const rr = Math.min(rad, w >> 2, h >> 2);
  __pocket.fillRect(x + rr, y, w - 2 * rr, h, r, g, b);
  __pocket.fillRect(x, y + rr, rr, h - 2 * rr, r, g, b);
  __pocket.fillRect(x + w - rr, y + rr, rr, h - 2 * rr, r, g, b);
}

/* ---------------- 调色板 ---------------- */
const BG = [10, 14, 22];
const CARD = [22, 28, 44];
const CARD_HI = [30, 38, 58];
const BORDER = [40, 52, 78];
const ACCENT = [0, 220, 220];
const ACCENT_DIM = [0, 96, 100];
const PURPLE = [124, 108, 255];
const GREEN = [80, 220, 120];
const RED = [235, 92, 70];
const ORANGE = [255, 170, 70];
const PINK = [255, 110, 180];
const TEXT = [240, 244, 255];
const DIM = [122, 134, 160];

/* ---------------- 状态（signals） ---------------- */
const [count, setCount] = createSignal(0);
const [colorIdx, setColorIdx] = createSignal(0);
const [bright, setBright] = createSignal(70);
const [waveOn, setWaveOn] = createSignal(true);
const [fps, setFps] = createSignal(0);
const [pressed, setPressed] = createSignal("");   // 当前按下的控件 id

const CORE_VER = String(__pocket.coreVersion() || "?").toUpperCase();
const SWATCHES = [ACCENT, PURPLE, GREEN, ORANGE, RED, PINK];
const SWATCH_NAMES = ["CYAN", "PURPLE", "GREEN", "AMBER", "RED", "PINK"];

/* ---------------- 布局常量 ---------------- */
const L = {
  headerH: 130,
  card1: { x: 60, y: 170, w: 880, h: 560 },
  card2: { x: 980, y: 170, w: 1008, h: 560 },
  card3: { x: 60, y: 770, w: 1928, h: 700 },
  minus: { x: 150, y: 560, w: 220, h: 150 },
  plus: { x: 650, y: 560, w: 220, h: 150 },
  track: { x: 1060, y: 360, w: 620, h: 36 },
  swY: 470, swX: 1040, swS: 90, swGap: 26,
  toggle: { x: 1790, y: 455, w: 130, h: 76 },
};

function inRect(x, y, rc) {
  return x >= rc.x && x < rc.x + rc.w && y >= rc.y && y < rc.y + rc.h;
}

/* ---------------- 指针跟踪 ---------------- */
let ptr = { down: false, x: 0, y: 0, seq: -1, fired: false, lastMs: 0, dragSlider: false };
let wall = 0;
let frameN = 0;

/* ---------------- 渲染 effect ---------------- */
createEffect(() => {
  const c = count(), ci = colorIdx(), br = bright(), wOn = waveOn(), f = fps(), pr = pressed();
  const accent = SWATCHES[ci];

  /* 背景 */
  __pocket.clear(BG[0], BG[1], BG[2]);

  /* 顶栏 */
  drawText(60, 42, "POCKETJS", TEXT, BG, 6);
  drawText(60, 96, "CORE:" + CORE_VER, ACCENT_DIM, BG, 3);
  __pocket.fillRect(60, 118, W - 120, 2, BORDER[0], BORDER[1], BORDER[2]);
  const fs = "FPS:" + Math.round(f);
  drawText(W - 60 - textW(fs, 4), 46, fs, DIM, BG, 4);
  const dot = f > 50 ? GREEN : (f > 25 ? ORANGE : RED);
  roundRect(W - 60 - textW(fs, 4) - 44, 48, 26, 26, 8, dot[0], dot[1], dot[2]);

  /* ---- 卡片 1：COUNTER ---- */
  const c1 = L.card1;
  roundRect(c1.x, c1.y, c1.w, c1.h, 28, CARD[0], CARD[1], CARD[2]);
  __pocket.fillRect(c1.x, c1.y, c1.w, 3, BORDER[0], BORDER[1], BORDER[2]);
  drawText(c1.x + 44, c1.y + 40, "COUNTER", DIM, CARD, 4);

  const cs = String(c);
  drawTextCentered(c1.x + c1.w / 2, c1.y + 150, cs, TEXT, CARD, 16);
  drawText(c1.x + 90, c1.y + 300, "CORE ENGINE", ACCENT_DIM, CARD, 2);
  __pocket.coreGradient(c1.x + 90, c1.y + 340, 700, 44);

  /* +/- 按钮 */
  const minusRect = { x: c1.x + 90, y: c1.y + 390, w: 220, h: 140 };
  const plusRect = { x: c1.x + c1.w - 310, y: c1.y + 390, w: 220, h: 140 };
  const mAct = pr === "minus", pAct = pr === "plus";
  roundRect(minusRect.x, minusRect.y, minusRect.w, minusRect.h, 22,
    mAct ? ACCENT_DIM[0] : CARD_HI[0], mAct ? ACCENT_DIM[1] : CARD_HI[1], mAct ? ACCENT_DIM[2] : CARD_HI[2]);
  roundRect(plusRect.x, plusRect.y, plusRect.w, plusRect.h, 22,
    pAct ? ACCENT_DIM[0] : CARD_HI[0], pAct ? ACCENT_DIM[1] : CARD_HI[1], pAct ? ACCENT_DIM[2] : CARD_HI[2]);
  drawTextCentered(minusRect.x + minusRect.w / 2, minusRect.y + 48, "-", mAct ? BG : TEXT, mAct ? ACCENT_DIM : CARD_HI, 8);
  drawTextCentered(plusRect.x + plusRect.w / 2, plusRect.y + 48, "+", pAct ? BG : TEXT, pAct ? ACCENT_DIM : CARD_HI, 8);

  /* ---- 卡片 2：CONTROLS ---- */
  const c2 = L.card2;
  roundRect(c2.x, c2.y, c2.w, c2.h, 28, CARD[0], CARD[1], CARD[2]);
  __pocket.fillRect(c2.x, c2.y, c2.w, 3, BORDER[0], BORDER[1], BORDER[2]);
  drawText(c2.x + 44, c2.y + 40, "CONTROLS", DIM, CARD, 4);

  /* 滑条 */
  drawText(c2.x + 44, c2.y + 130, "BRIGHTNESS", TEXT, CARD, 3);
  const tr = L.track;
  const trY = c2.y + 210;
  roundRect(tr.x, trY, tr.w, tr.h, 16, 14, 18, 30);
  const fillW = ((tr.w - 8) * br / 100) | 0;
  if (fillW > 4) roundRect(tr.x + 4, trY + 4, fillW, tr.h - 8, 12, accent[0], accent[1], accent[2]);
  const knobX = tr.x + 4 + fillW - 30;
  roundRect(knobX, trY - 26, 60, tr.h + 52, 16, TEXT[0], TEXT[1], TEXT[2]);
  drawText(tr.x + tr.w + 26, trY - 6, String(br), DIM, CARD, 4);

  /* 色板 */
  drawText(c2.x + 44, c2.y + 330, "ACCENT", TEXT, CARD, 3);
  for (let i = 0; i < SWATCHES.length; i++) {
    const sx = c2.x + 44 + i * (L.swS + L.swGap);
    const sy = c2.y + 400;
    const sel = i === ci;
    if (sel) {
      roundRect(sx - 8, sy - 8, L.swS + 16, L.swS + 16, 14, TEXT[0], TEXT[1], TEXT[2]);
      drawText(sx - 8, sy + L.swS + 14, SWATCH_NAMES[i], TEXT, CARD, 2);
    }
    roundRect(sx, sy, L.swS, L.swS, 14, SWATCHES[i][0], SWATCHES[i][1], SWATCHES[i][2]);
  }

  /* 开关（右下） */
  const tg = L.toggle;
  drawText(L.toggle.x + 8, L.toggle.y - 44, "WAVE", TEXT, CARD, 3);
  roundRect(tg.x, tg.y, tg.w, tg.h, 36, wOn ? ACCENT_DIM[0] : 14, wOn ? ACCENT_DIM[1] : 18, wOn ? ACCENT_DIM[2] : 30);
  const knobTX = wOn ? tg.x + tg.w - 70 : tg.x + 10;
  roundRect(knobTX, tg.y + 8, 64, tg.h - 16, 26, TEXT[0], TEXT[1], TEXT[2]);

  /* ---- 卡片 3：WAVE ---- */
  const c3 = L.card3;
  roundRect(c3.x, c3.y, c3.w, c3.h, 28, CARD[0], CARD[1], CARD[2]);
  __pocket.fillRect(c3.x, c3.y, c3.w, 3, BORDER[0], BORDER[1], BORDER[2]);
  drawText(c3.x + 44, c3.y + 40, "WAVE / 60FPS", DIM, CARD, 4);

  /* 三组正弦波（相位推进） */
  const phase = (wall / 16.7) * 0.045;
  const base = c3.y + 400;
  const amp = 170;
  for (let i = 0; i < 3; i++) {
    const col = i === 0 ? accent : (i === 1 ? PURPLE : DIM);
    const a2 = amp * (1 - i * 0.28);
    const ph = phase * (1 + i * 0.35) + i * 2.1;
    for (let x = 0; x < c3.w - 88; x += 6) {
      const yy = base + Math.sin(x * 0.011 + ph) * a2 * (wOn ? 1 : 0.12)
                     + Math.sin(x * 0.004 + ph * 0.6) * a2 * 0.3;
      __pocket.fillRect(c3.x + 44 + x, yy - 2, 4, 5, col[0], col[1], col[2]);
    }
  }
});

/* ---------------- 触摸路由 ---------------- */
function hit(x, y) {
  const c1 = L.card1;
  if (inRect(x, y, { x: c1.x + 90, y: c1.y + 390, w: 220, h: 140 })) return "minus";
  if (inRect(x, y, { x: c1.x + c1.w - 310, y: c1.y + 390, w: 220, h: 140 })) return "plus";
  const tg = L.toggle;
  if (inRect(x, y, tg)) return "toggle";
  for (let i = 0; i < SWATCHES.length; i++) {
    const sx = L.card2.x + 44 + i * (L.swS + L.swGap), sy = L.card2.y + 400;
    if (x >= sx && x < sx + L.swS && y >= sy && y < sy + L.swS) return "swatch" + i;
  }
  return null;
}

let lastSeq = -1;

globalThis.__frame = function (evs) {
  wall += 16.7;
  if ((frameN++ & 15) === 0) setFps(__pocket.stats().fps);

  /* 指针状态更新 */
  for (let i = 0; i < evs.length; i++) {
    const e = evs[i];
    ptr.x = e.rx / 65535 * W;
    ptr.y = e.ry / 65535 * H;
    ptr.lastMs = wall;
    if (e.seq !== lastSeq) {          /* 新按下 */
      lastSeq = e.seq;
      ptr.down = true;
      ptr.fired = false;
      ptr.dragSlider = false;
      const h = hit(ptr.x, ptr.y);
      if (h === "minus") { setCount(c => __pocket.coreAdd(c, -1)); ptr.fired = true; setPressed("minus"); }
      else if (h === "plus") { setCount(c => __pocket.coreAdd(c, 1)); ptr.fired = true; setPressed("plus"); }
      else if (h === "toggle") { setWaveOn(w => !w); ptr.fired = true; setPressed("toggle"); }
      else if (h && h.indexOf("swatch") === 0) { setColorIdx(+h.slice(6)); ptr.fired = true; setPressed(h); }
    } else if (ptr.down) {
      /* 拖动：滑条命中（从按下点进入或已在拖） */
      const tr = L.track;
      const trY = L.card2.y + 210;
      if ((ptr.dragSlider || inRect(ptr.x, ptr.y, { x: tr.x - 40, y: trY - 60, w: tr.w + 80, h: tr.h + 120 }))
          && !ptr.fired) {
        ptr.dragSlider = true;
        let v = ((ptr.x - tr.x - 4) / (tr.w - 8) * 100) | 0;
        if (v < 0) v = 0; if (v > 100) v = 100;
        setBright(v);
        setPressed("slider");
      }
    }
    /* 按下高亮跟踪（拖动经过按钮时亮起） */
    if (ptr.down && !ptr.fired) {
      const h = hit(ptr.x, ptr.y);
      setPressed(h || "");
    }
  }
  if (ptr.down && wall - ptr.lastMs > 150) {   /* 事件停 = 抬手 */
    ptr.down = false;
    setPressed("");
  }
  __pocket.markDirty();                        /* 每帧置脏：IOSurface 翻页零上传，放心常刷 */
};
