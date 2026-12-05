/* /var/mobile/.pocket.js — Phase③ 触摸标定 + 60fps demo（触摸门控 v2）
 *
 * 规矩：只在触摸活动窗口内绘制，松手 1.5s 后交还屏幕（空帧）。
 * 热生效：改本文件推到设备即可，无需重启 backboardd。
 *
 * v2：①事件抽稀（每帧只画最近 8 点，C 侧已改帧级单锁）
 *     ②血条挪到 fb(W-428,H-44)（按大哥当前持机方向=左上角）
 */
const S = __pocket.size();
const W = S[0], H = S[1];

const CAL = { flipX: false, flipY: false };
const LINGER_MS = 1500;
const MAX_DRAW = 8;                  // 每帧最多画几个轨迹点

function toPx(rx, ry) {
  let x = rx / 65535 * W;
  let y = ry / 65535 * H;
  if (CAL.flipX) x = W - x;
  if (CAL.flipY) y = H - y;
  return [x | 0, y | 0];
}

let lastSeq = -1;
let lastTouchMs = -1e9;
let lastMs = 0;
let lastDrawn = false;

globalThis.__frame = function (evs) {
  const st = __pocket.stats();
  const now = lastMs + 1000 / Math.max(st.fps, 1);
  lastMs = now;

  if (evs.length > 0) {
    lastTouchMs = now;
    if (!lastDrawn) __pocket.capture(true);   // 开窗：独占合成
  }
  if (now - lastTouchMs > LINGER_MS) {
    if (lastDrawn) { __pocket.blank(); lastDrawn = false; }  // 原子关窗：黑帧上屏 + 还屏
    return;
  }
  lastDrawn = true;

  __pocket.clear(10, 14, 22);

  // 抽稀：只画最近 MAX_DRAW 个事件；十字只画最新位置
  const start = evs.length > MAX_DRAW ? evs.length - MAX_DRAW : 0;
  let crossX = -1, crossY = -1;
  for (let i = start; i < evs.length; i++) {
    const e = evs[i];
    const p = toPx(e.rx, e.ry);
    const x = p[0], y = p[1];
    crossX = x; crossY = y;
    const isDown = e.seq !== lastSeq;
    lastSeq = e.seq;
    __pocket.fillRect(x - 5, y - 5, 10, 10,
      isDown ? 255 : 40, isDown ? 200 : 120, isDown ? 90 : 220);
    if (isDown) {
      __pocket.fillRect(x - 60, y - 4, 120, 8, 255, 255, 255);
      __pocket.fillRect(x - 4, y - 60, 8, 120, 255, 255, 255);
    }
  }
  if (crossX >= 0) {
    __pocket.fillRect(crossX - 28, crossY - 2, 56, 4, 0, 255, 220);
    __pocket.fillRect(crossX - 2, crossY - 28, 4, 56, 0, 255, 220);
  }

  // fps 血条：fb 对角角（大哥当前视角的左上）
  const f = st.fps > 60 ? 60 : st.fps;
  const ok = st.fps > 55;
  __pocket.fillRect(W - 428, H - 44, 420, 36, 6, 8, 14);
  __pocket.fillRect(W - 420, H - 36, (f / 60 * 400) | 0, 20, ok ? 60 : 220, ok ? 220 : 90, 60);
};
