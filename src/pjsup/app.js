var rect = ui.createNode(0);
ui.setProp(rect, 1, 200);
ui.setProp(rect, 2, 120);
ui.setProp(rect, 64, 0xff0000ff);
ui.insertBefore(1, rect, -1);
globalThis.frame = function (buttons, analog, touches, hits, surfaces) {};
