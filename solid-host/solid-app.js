/* solid-app.js — PocketJS App 仪表盘 UI v4（自绘旋转：四方向全支持）
 *
 * 原理：布局永远在"虚拟空间"计算（横屏 2048x1536 / 竖屏 1536x2048 随设备朝向），
 *   每个绘制原语经 tRect 旋转映射到物理画布（2048x1536 恒定）；
 *   触摸经逆变换回虚拟空间命中。字形缓存按旋转角生成（文字随 UI 旋转）。
 * 朝向来源：__pocket.orientation()（UIDevice，beginGenerating 已在 C 侧开启）。
 * 方向-旋转映射的"正立"基准按用户实测校准（CAL 表可调）。
 * 热生效：推到 /var/mobile/.pocketjs-app.js 即重载。
 */
import { createSignal, createRenderEffect } from "solid-js";

/* ---------------- 5x7 位图字体 ---------------- */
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
const SWATCHES = [ACCENT, PURPLE, GREEN, ORANGE, RED, PINK];
const SWATCH_NAMES = ["CYAN", "PURPLE", "GREEN", "AMBER", "RED", "PINK"];

/* ---------------- 物理画布（恒定横屏原生） ---------------- */
const CW = 2048, CH = 1536;

/* ---------------- 旋转状态 ---------------- */
const [devOri, setDevOri] = createSignal(3);   /* 0/1/2/3/4 */
let ROT = 0;                                    /* 当前内容旋转角 0/90/180/270 */
let UW = CW, VH = CH;                           /* 虚拟空间尺寸 */
/* CAL：设备朝向 → 旋转角（"正立"基准，用户实测校准） */
const CAL = { 3: 0, 4: 180, 1: 90, 2: 270 };

function applyOrientation(o) {
  const rot = CAL[o] !== undefined ? CAL[o] : 0;
  if (rot !== ROT) { ROT = rot; glyphCacheClear(); }
  UW = (ROT === 90 || ROT === 270) ? CH : CW;
  VH = (ROT === 90 || ROT === 270) ? CW : CH;
}

/* 虚拟矩形 → 物理矩形（出参版：热路径零分配，数组版会引发 GC 风暴） */
let _tx = 0, _ty = 0, _tw = 0, _th = 0;
function tRect(x, y, w, h) {
  if (ROT === 0) { _tx = x; _ty = y; _tw = w; _th = h; return; }
  if (ROT === 90) { _tx = y; _ty = UW - x - w; _tw = h; _th = w; return; }
  if (ROT === 180) { _tx = UW - x - w; _ty = VH - y - h; _tw = w; _th = h; return; }
  _tx = VH - y - h; _ty = x; _tw = h; _th = w;   /* 270 */
}
/* 物理点 → 虚拟点（触摸逆变换） */
function invPt(px, py) {
  if (ROT === 0) return [px, py];
  if (ROT === 90) return [UW - py, px];
  if (ROT === 180) return [UW - px, VH - py];
  return [py, VH - px];   /* 270 */
}

/* ---------------- 绘制原语（虚拟空间 → 旋转映射） ---------------- */
function fillRect(x, y, w, h, r, g, b) {
  tRect(x, y, w, h);
  __pocket.fillRect(_tx, _ty, _tw, _th, r, g, b);
}

const glyphCache = {};
function glyphCacheClear() { for (const k in glyphCache) delete glyphCache[k]; }

function glyphBuf(ch, sc, fg, bg) {
  const rot = ROT % 180;                          /* 0 或 90（180 用 0 的位图） */
  /* key 必须含 bg：-/+ 按钮按下态 bg 会变，漏了会撞缓存 */
  const key = ch + "@" + sc + "@" + fg.join(",") + "@" + bg.join(",") + "@" + rot;
  let buf = glyphCache[key];
  if (buf) return buf;
  const gl = FONT[ch];
  let w = 5 * sc, h = 7 * sc;
  if (rot === 90) { w = 7 * sc; h = 5 * sc; }
  buf = new Uint8Array(w * h * 4);
  /* 背景：整个字形位图填 bg（杜绝 alpha=0 透明洞），前景位画 fg（v3 语义,v4 曾写反） */
  for (let i = 0; i < w * h; i++) {
    buf[i*4] = bg[2]; buf[i*4+1] = bg[1]; buf[i*4+2] = bg[0]; buf[i*4+3] = 255;
  }
  const putF = (sx, sy) => {   /* 在（可能已旋转的）字形位图内画 sc×sc 前景块 */
    for (let dy = 0; dy < sc; dy++) {
      let off = ((sy + dy) * w + sx) * 4;
      for (let dx = 0; dx < sc; dx++) {
        buf[off] = fg[2]; buf[off+1] = fg[1]; buf[off+2] = fg[0]; buf[off+3] = 255;
        off += 4;
      }
    }
  };
  if (gl) {
    for (let col = 0; col < 5; col++) {
      const bits = gl[col];
      for (let row = 0; row < 7; row++) {
        if ((bits >> row) & 1) {
          if (rot === 0) putF(col * sc, row * sc);
          else putF(row * sc, (4 - col) * sc);   /* 90°：与 tRect 同向（视觉逆时针） */
        }
      }
    }
  }
  glyphCache[key] = buf;
  return buf;
}

function drawText(x, y, str, fg, bg, sc) {
  sc = sc || 1;
  let cx = x, cy = y;
  for (const ch of String(str)) {
    tRect(cx, cy, 5 * sc, 7 * sc);
    __pocket.blitBuf(_tx, _ty, _tw, _th, glyphBuf(ch, sc, fg, bg));
    cx += 6 * sc;
  }
}

function textW(str, sc) { return String(str).length * 6 * sc - sc; }
function drawTextC(cx, y, str, fg, bg, sc) { drawText(cx - (textW(str, sc) >> 1), y, str, fg, bg, sc); }

function roundRect(x, y, w, h, rad, r, g, b) {
  const rr = Math.min(rad, w >> 2, h >> 2);
  fillRect(x + rr, y, w - 2 * rr, h, r, g, b);
  fillRect(x, y + rr, rr, h - 2 * rr, r, g, b);
  fillRect(x + w - rr, y + rr, rr, h - 2 * rr, r, g, b);
}

/* ---------------- 状态 ---------------- */
const [count, setCount] = createSignal(0);
const [colorIdx, setColorIdx] = createSignal(0);
const [bright, setBright] = createSignal(70);
const [waveOn, setWaveOn] = createSignal(true);
const [fps, setFps] = createSignal(0);
const [pressed, setPressed] = createSignal("");
const CORE_VER = String(__pocket.coreVersion() || "?").toUpperCase();

/* ---------------- 帧循环 ---------------- */
let W = 0, H = 0, L = null;
let ptr = { down: false, x: 0, y: 0, seq: -1, fired: false, lastMs: 0, dragSlider: false };
let lastSeq = -1, wall = 0, frameN = 0;

function makeLayout(UW, VH) {
  const m = 40, gap = 30;
  const headH = 130;
  const bodyY = headH + 40;
  const bodyH = VH - bodyY - m;
  if (UW >= VH) {
    const cw = UW - 2*m - gap;
    return {
      mode: "L", headH,
      c1: { x: m, y: bodyY, w: cw * 0.45 | 0, h: bodyH * 0.56 | 0 },
      c2: { x: m + (cw * 0.45 | 0) + gap, y: bodyY, w: cw * 0.55 | 0, h: bodyH * 0.56 | 0 },
      c3: { x: m, y: bodyY + (bodyH * 0.56 | 0) + gap, w: UW - 2*m, h: bodyH - (bodyH * 0.56 | 0) - gap },
      bw: 220, bh: 140,
    };
  }
  return {
    mode: "P", headH,
    c1: { x: m, y: bodyY, w: UW - 2*m, h: bodyH * 0.38 | 0 },
    c2: { x: m, y: bodyY + (bodyH * 0.38 | 0) + gap, w: UW - 2*m, h: bodyH * 0.34 | 0 },
    c3: { x: m, y: bodyY + (bodyH * 0.38 | 0) + (bodyH * 0.34 | 0) + 2*gap, w: UW - 2*m, h: bodyH - (bodyH * 0.38 | 0) - (bodyH * 0.34 | 0) - 2*gap },
    bw: 200, bh: 120,
  };
}

function cardParts(c, bw, bh) {
  return {
    minus: { x: c.x + 60, y: c.y + c.h - bh - 30, w: bw, h: bh },
    plus: { x: c.x + c.w - bw - 60, y: c.y + c.h - bh - 30, w: bw, h: bh },
    track: { x: c.x + 60, y: c.y + 170, w: Math.max(200, c.w - 340), h: 36 },
    swX: c.x + 60, swY: c.y + 300, swS: Math.min(90, ((c.w - 120 - 180) / 6 - 26) | 0), swGap: 26,
    toggle: { x: c.x + c.w - bw - 60, y: c.y + 300, w: Math.max(100, bw - 60), h: 76 },
  };
}

function inRect(x, y, rc) {
  return x >= rc.x && x < rc.x + rc.w && y >= rc.y && y < rc.y + rc.h;
}
function hit(x, y) {
  if (inRect(x, y, PB.minus)) return "minus";
  if (inRect(x, y, PB.plus)) return "plus";
  if (inRect(x, y, P.toggle)) return "toggle";
  for (let i = 0; i < SWATCHES.length; i++) {
    const sx = P.swX + i * (P.swS + P.swGap);
    if (x >= sx && x < sx + P.swS && y >= P.swY && y < P.swY + P.swS) return "swatch" + i;
  }
  return null;
}

let P = null;    /* CONTROLS 卡（c2）元件几何：track/swatch/toggle */
let PB = null;   /* COUNTER 卡（c1）元件几何：minus/plus */

createRenderEffect(() => {
  /* 依赖必须先读：早退在读取之前 = 零依赖注册 = effect 永不再触发（Solid 陷阱） */
  const c = count(), ci = colorIdx(), f = fps(), pr = pressed(), wOn = waveOn();
  if (!L || !P) return;
  const accent = SWATCHES[ci];

  fillRect(0, 0, UW, VH, BG[0], BG[1], BG[2]);

  /* 顶栏 */
  drawText(60, 42, "POCKETJS", TEXT, BG, 6);
  drawText(60, 96, "CORE:" + CORE_VER, ACCENT_DIM, BG, 3);
  fillRect(60, L.headH - 12, UW - 120, 2, BORDER[0], BORDER[1], BORDER[2]);
  const fs = "FPS:" + Math.round(f);
  drawText(UW - 60 - textW(fs, 4), 46, fs, DIM, BG, 4);
  const dot = f > 50 ? GREEN : (f > 25 ? ORANGE : RED);
  roundRect(UW - 60 - textW(fs, 4) - 44, 48, 26, 26, 8, dot[0], dot[1], dot[2]);

  /* 卡 1：COUNTER */
  const c1 = L.c1;
  roundRect(c1.x, c1.y, c1.w, c1.h, 28, CARD[0], CARD[1], CARD[2]);
  fillRect(c1.x, c1.y, c1.w, 3, BORDER[0], BORDER[1], BORDER[2]);
  drawText(c1.x + 44, c1.y + 40, "COUNTER", DIM, CARD, 4);
  /* CORE ENGINE+accent 条放标题正下（原卡底位置竖屏旋转后贯穿卡身且与 +/- 重叠） */
  drawText(c1.x + 44, c1.y + 96, "CORE ENGINE", ACCENT_DIM, CARD, 2);
  /* 装饰条：自适应卡宽但有上限（竖屏全宽会旋转成贯穿竖条） */
  fillRect(c1.x + 260, c1.y + 96, Math.min(320, Math.max(100, c1.w - 320)), 28, ACCENT_DIM[0], ACCENT_DIM[1], ACCENT_DIM[2]);
  /* 数字垂直居中于标题与 +/- 之间 */
  drawTextC(c1.x + c1.w / 2, c1.y + ((c1.h - 140) >> 1), String(c), TEXT, CARD, L.mode === "L" ? 16 : 12);

  /* +/- 按钮（COUNTER 卡内） */
  const mAct = pr === "minus", pAct = pr === "plus";
  roundRect(PB.minus.x, PB.minus.y, PB.minus.w, PB.minus.h, 22,
    mAct ? ACCENT_DIM[0] : CARD_HI[0], mAct ? ACCENT_DIM[1] : CARD_HI[1], mAct ? ACCENT_DIM[2] : CARD_HI[2]);
  roundRect(PB.plus.x, PB.plus.y, PB.plus.w, PB.plus.h, 22,
    pAct ? ACCENT_DIM[0] : CARD_HI[0], pAct ? ACCENT_DIM[1] : CARD_HI[1], pAct ? ACCENT_DIM[2] : CARD_HI[2]);
  drawTextC(PB.minus.x + PB.minus.w / 2, PB.minus.y + PB.minus.h / 2 - 28, "-", TEXT, mAct ? ACCENT_DIM : CARD_HI, 8);
  drawTextC(PB.plus.x + PB.plus.w / 2, PB.plus.y + PB.plus.h / 2 - 28, "+", TEXT, pAct ? ACCENT_DIM : CARD_HI, 8);

  /* 卡 2：CONTROLS */
  const c2 = L.c2;
  roundRect(c2.x, c2.y, c2.w, c2.h, 28, CARD[0], CARD[1], CARD[2]);
  fillRect(c2.x, c2.y, c2.w, 3, BORDER[0], BORDER[1], BORDER[2]);
  drawText(c2.x + 44, c2.y + 40, "CONTROLS", DIM, CARD, 4);

  drawText(c2.x + 44, c2.y + 120, "BRIGHTNESS", TEXT, CARD, 3);
  const tr = P.track;
  roundRect(tr.x, tr.y, tr.w, tr.h, 16, 14, 18, 30);
  const fillW = ((tr.w - 8) * bright() / 100) | 0;
  if (fillW > 4) roundRect(tr.x + 4, tr.y + 4, fillW, tr.h - 8, 12, accent[0], accent[1], accent[2]);
  const knobX = tr.x + 4 + fillW - 30;
  roundRect(knobX, tr.y - 26, 60, tr.h + 52, 16, TEXT[0], TEXT[1], TEXT[2]);
  drawText(tr.x + tr.w + 26, tr.y - 6, String(bright()), DIM, CARD, 4);

  drawText(c2.x + 44, c2.y + 260, "ACCENT", TEXT, CARD, 3);
  for (let i = 0; i < SWATCHES.length; i++) {
    const sx = P.swX + i * (P.swS + P.swGap), sy = P.swY;
    const sel = i === ci;
    if (sel) {
      roundRect(sx - 8, sy - 8, P.swS + 16, P.swS + 16, 14, TEXT[0], TEXT[1], TEXT[2]);
      drawText(sx - 8, sy + P.swS + 14, SWATCH_NAMES[i], TEXT, CARD, 2);
    }
    roundRect(sx, sy, P.swS, P.swS, 14, SWATCHES[i][0], SWATCHES[i][1], SWATCHES[i][2]);
  }

  const tg = P.toggle;
  drawText(tg.x + 8, tg.y - 44, "WAVE", TEXT, CARD, 3);
  roundRect(tg.x, tg.y, tg.w, tg.h, 30, wOn ? ACCENT_DIM[0] : 14, wOn ? ACCENT_DIM[1] : 18, wOn ? ACCENT_DIM[2] : 30);
  const knobTX = wOn ? tg.x + tg.w - 64 : tg.x + 8;
  roundRect(knobTX, tg.y + 8, tg.h - 16, tg.h - 16, 24, TEXT[0], TEXT[1], TEXT[2]);

  /* 卡 3：WAVE */
  const c3 = L.c3;
  roundRect(c3.x, c3.y, c3.w, c3.h, 28, CARD[0], CARD[1], CARD[2]);
  fillRect(c3.x, c3.y, c3.w, 3, BORDER[0], BORDER[1], BORDER[2]);
  drawText(c3.x + 44, c3.y + 40, "WAVE / 60FPS", DIM, CARD, 4);
  const phase = (wall / 16.7) * 0.045;
  const base = c3.y + c3.h * 0.55, amp = c3.h * 0.28;
  for (let i = 0; i < 3; i++) {
    const col = i === 0 ? accent : (i === 1 ? PURPLE : DIM);
    const a2 = amp * (1 - i * 0.28);
    const ph = phase * (1 + i * 0.35) + i * 2.1;
    for (let x = 0; x < c3.w - 88; x += 6) {
      const yy = base + Math.sin(x * 0.011 + ph) * a2 * (wOn ? 1 : 0.12)
                     + Math.sin(x * 0.004 + ph * 0.6) * a2 * 0.3;
      fillRect(c3.x + 44 + x, yy - 2, 4, 5, col[0], col[1], col[2]);
    }
  }
});

/* ---------------- 触摸路由 ---------------- */
globalThis.__frame = function (evs) {
  wall += 16.7;
  const o = __pocket.orientation();
  if (o !== devOri()) { setDevOri(o); applyOrientation(o); }
  if (L === null || L.vw !== UW || L.vh !== VH) {   /* 朝向/尺寸变化 → 重算布局 */
    L = makeLayout(UW, VH);
    L.vw = UW; L.vh = VH;
    L.parts = cardParts(L.c2, L.bw, L.bh);    /* 滑块/色块/toggle 属 CONTROLS 卡 */
    L.partsBtn = cardParts(L.c1, L.bw, L.bh); /* +/- 属 COUNTER 卡（曾全挂 c1 = 竖屏错位根因） */
  }

  if ((frameN++ & 15) === 0) setFps(__pocket.stats().fps);

  P = L.parts;
  PB = L.partsBtn;
  for (let i = 0; i < evs.length; i++) {
    const e = evs[i];
    /* 物理画布坐标 → 虚拟坐标（逆旋转） */
    const v = invPt(e.rx / 65535 * CW, e.ry / 65535 * CH);
    ptr.x = v[0]; ptr.y = v[1];
    ptr.lastMs = wall;
    if (e.seq !== lastSeq) {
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
      const tr = P.track;
      if ((ptr.dragSlider || inRect(ptr.x, ptr.y, { x: tr.x - 40, y: tr.y - 60, w: tr.w + 80, h: tr.h + 120 }))
          && !ptr.fired) {
        ptr.dragSlider = true;
        let v = ((ptr.x - tr.x - 4) / (tr.w - 8) * 100) | 0;
        if (v < 0) v = 0; if (v > 100) v = 100;
        setBright(v);
        setPressed("slider");
      }
    }
    if (ptr.down && !ptr.fired) {
      const h = hit(ptr.x, ptr.y);
      setPressed(h || "");
    }
  }
  if (ptr.down && wall - ptr.lastMs > 150) {
    ptr.down = false;
    setPressed("");
  }
};
