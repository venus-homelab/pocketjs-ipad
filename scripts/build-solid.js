// build-solid.js — esbuild JS API 打包（bin/esbuild 被 postinstall 换成 ELF，不能直跑）
const esbuild = require(process.env.HOME + "/homelab/pocketjs-ipad/solid-host/node_modules/esbuild");

esbuild.build({
  entryPoints: [process.env.HOME + "/homelab/pocketjs-ipad/solid-host/solid-app.js"],
  bundle: true,
  format: "iife",
  platform: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: process.env.HOME + "/homelab/pocketjs-ipad/demo/solid-bundle.js",
  logLevel: "info",
}).then(() => console.log("bundle OK")).catch((e) => { console.error(e); process.exit(1); });
