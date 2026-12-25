"use strict";

const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const staticFiles = ["index.html", "styles.css", "app.js", "audio.js"];

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

for (const file of staticFiles) {
  const src = path.join(rootDir, file);
  const dest = path.join(distDir, file);
  fs.copyFileSync(src, dest);
}

console.log(`Copied ${staticFiles.length} files to ${distDir}`);
