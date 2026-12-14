import fs from "node:fs";
import path from "node:path";

const root = path.resolve(".");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const html = read("app/index.html");
const css = read("app/styles.css");
const jsFiles = [
  "app/data.js",
  "app/core.js",
  "app/drills.js",
  "app/app.js"
];

const combinedJs = jsFiles.map(f => `/* === ${f} === */\n${read(f)}`).join("\n\n");
const safeJs = combinedJs.replace(/<\/script>/gi, "<\\/script>");

const out = html
  .replace("<!-- INLINE_CSS -->", `<style>\n${css}\n</style>`)
  .replace("<!-- INLINE_JS -->", `<script>\n${safeJs}\n</script>`);

fs.writeFileSync(path.join(root, "android/assets/index.html"), out, "utf8");
fs.writeFileSync(path.join(root, "dist/ReaderPro_Ultra_Web.html"), out, "utf8");

// PWA docs/index.html
const pwaTags = '  <link rel="manifest" href="manifest.json">\n  <link rel="icon" type="image/png" href="icon-192.png">\n  <link rel="apple-touch-icon" href="icon-192.png">';
const docsOut = out.replace("<title>", `${pwaTags}\n  <title>`);
fs.writeFileSync(path.join(root, "docs/index.html"), docsOut, "utf8");

console.log(`Bundled v2 OK: ${(Buffer.byteLength(out, "utf8") / 1024).toFixed(1)} KB`);
