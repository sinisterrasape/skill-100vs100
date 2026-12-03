const { bundle } = require("@remotion/bundler");
const { renderStill, selectComposition } = require("@remotion/renderer");
const path = require("path");
(async () => {
  const frames = process.argv.slice(2).map(Number);
  const serveUrl = await bundle({ entryPoint: path.join(__dirname, "..", "src", "index.ts") });
  const composition = await selectComposition({ serveUrl, id: process.env.COMP || "VideoCompleto", chromiumOptions: { gl: "angle" } });
  for (const f of frames) {
    await renderStill({ composition, serveUrl, frame: f, output: path.join(__dirname, "..", "out", "check", `f${f}.jpg`), imageFormat: "jpeg", jpegQuality: 70, scale: Number(process.env.SCALE || 0.5), chromiumOptions: { gl: "angle" } });
    console.log("ok", f);
  }
})().catch((e) => { console.error(e); process.exit(1); });