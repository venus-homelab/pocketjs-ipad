/* 四角诊断 v2：显式绝对定位（POS_TYPE=1 + INSET_T/L），逻辑 1024x768。
 * 红=左上(0,0) 绿=右上(824,0) 蓝=左下(0,648) 黄=右下(824,648)。
 * 颜色 prop=64 = ABGR u32（A<<24 | B<<16 | G<<8 | R）。 */
var corners = [
  [0, 0, 0xff0000ff],
  [824, 0, 0xff00ff00],
  [0, 648, 0xffff0000],
  [824, 648, 0xff00ffff],
];
for (var i = 0; i < corners.length; i++) {
  var n = ui.createNode(0);
  ui.setProp(n, 24, 1);
  ui.setProp(n, 25, corners[i][1]);
  ui.setProp(n, 28, corners[i][0]);
  ui.setProp(n, 1, 200);
  ui.setProp(n, 2, 120);
  ui.setProp(n, 64, corners[i][2]);
  ui.insertBefore(1, n, -1);
}
globalThis.frame = function (buttons, analog, touches, hits, surfaces) {};
