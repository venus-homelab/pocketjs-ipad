// Phase⑦ 续: apps/clear 的 iPad4-dev 编译配置(新文件,不替代原 pocket.host.config.ts)。
// 与原 config 的差异仅两处:
//   1. hosts 列表加入 ipad4-dev(原 config 只列 symbian-e7-dev / ipodtouch4-dev,
//      selectConfigHost 会以 "does not list host ipad4-dev" 拒绝);
//   2. viewport 固定到 iPad4 档案支持的 1024x768 / 768x1024(原文案的
//      320x480/360x800/360x640 在 ipad4-dev 上会触发 viewport.logicalUnsupported)。
//      native 呈现下 1024x768 x2 = 2048x1536,正好填满 panel.primary。
import { defineHostConfig } from "@pocketjs/framework/host-config";

export default defineHostConfig({
  hosts: ["ipad4-dev"],
  app: {
    id: "dev.pocket-nexus.clear",
    title: "Pocket Clear",
    version: "0.1.0",
    entry: "main.tsx",
    output: "clear-main",
    framework: "vue-vapor",
    viewport: {
      fixed: { logical: [[1024, 768], [768, 1024]], presentation: "native" },
      dynamic: { default: [1024, 768], min: [768, 1024], max: [1024, 768] },
    },
    features: ["input.touch", "text.glyphs.baked", "io.offload"],
  },
});