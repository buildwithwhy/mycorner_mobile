#!/usr/bin/env node
/**
 * Neighborhood image generator using Gemini 2.5 Flash Image ("nano banana").
 *
 * Generates soft-watercolor neighborhood illustrations that match the existing set by passing
 * an existing .webp as a style reference. Writes 1024x1024 .webp straight into
 * src/assets/neighborhood-images/ and updates src/utils/neighborhoodImages.ts.
 *
 * Usage (key lives in .env):
 *   node scripts/generate-images-gemini.js --dry-run        # list targets, no API calls
 *   node scripts/generate-images-gemini.js --only=ny-51     # one neighborhood
 *   node scripts/generate-images-gemini.js                  # all missing targets
 *
 * Re-running skips neighborhoods whose .webp already exists (pass --force to overwrite).
 */
const fs = require("fs"), https = require("https"), path = require("path");
const sharp = require("sharp");

const ENV = fs.readFileSync(path.join(__dirname, "..", ".env"), "utf8");
const KEY = (ENV.match(/GEMINI_API_KEY=(.+)/) || [])[1] && (ENV.match(/GEMINI_API_KEY=(.+)/))[1].trim();
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-image";
const OUT = path.join(__dirname, "..", "src", "assets", "neighborhood-images");
const MAP = path.join(__dirname, "..", "src", "utils", "neighborhoodImages.ts");
const REF = path.join(OUT, "williamsburg.webp"); // style reference

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const only = (args.find(a => a.startsWith("--only=")) || "").split("=")[1];

const { STYLE, TARGETS } = require("./image-targets");

function callGemini(scene, refB64) {
  const body = JSON.stringify({
    contents: [{ role: "user", parts: [
      { text: `${STYLE}\n\nIllustrate this scene: ${scene}\n\nMatch the exact art style, color palette, brushwork, and cozy mood of the reference image. Square 1:1 composition.` },
      { inlineData: { mimeType: "image/webp", data: refB64 } },
    ] }],
    generationConfig: { responseModalities: ["IMAGE"] },
  });
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: "generativelanguage.googleapis.com",
      path: `/v1beta/models/${MODEL}:generateContent?key=${KEY}`,
      method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) },
    }, res => {
      let d = ""; res.on("data", c => d += c); res.on("end", () => {
        if (res.statusCode !== 200) return reject(new Error(`API ${res.statusCode}: ${d.slice(0, 300)}`));
        try {
          const j = JSON.parse(d);
          const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
          const img = parts.find(p => p.inlineData && p.inlineData.data);
          if (!img) return reject(new Error("no image in response: " + JSON.stringify(parts).slice(0, 200)));
          resolve(Buffer.from(img.inlineData.data, "base64"));
        } catch (e) { reject(e); }
      });
    });
    req.on("error", reject); req.write(body); req.end();
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  if (!KEY) { console.error("GEMINI_API_KEY not found in .env"); process.exit(1); }
  const refB64 = fs.readFileSync(REF).toString("base64");
  const entries = Object.entries(TARGETS).filter(([id]) => !only || id === only);
  console.log(`Model: ${MODEL} | targets: ${entries.length}${dryRun ? " (dry run)" : ""}`);
  const done = [];
  for (const [id, [file, scene]] of entries) {
    const dest = path.join(OUT, `${file}.webp`);
    if (!force && fs.existsSync(dest)) { console.log(`  skip ${id} ${file} (exists)`); done.push([id, file]); continue; }
    if (dryRun) { console.log(`  would gen ${id} -> ${file}.webp :: ${scene.slice(0, 50)}...`); continue; }
    try {
      const png = await callGemini(scene, refB64);
      await sharp(png).resize(1024, 1024, { fit: "cover" }).webp({ quality: 80 }).toFile(dest);
      const kb = (fs.statSync(dest).size / 1024).toFixed(0);
      console.log(`  ✓ ${id} -> ${file}.webp (${kb}KB)`);
      done.push([id, file]);
      await sleep(1500);
    } catch (e) { console.error(`  ✗ ${id} ${file}: ${e.message}`); }
  }
  // update neighborhoodImages.ts map (insert any missing id->file before the closing brace)
  if (done.length && !dryRun) {
    let src = fs.readFileSync(MAP, "utf8");
    const lines = done.filter(([id]) => !new RegExp(`"${id}":`).test(src)).map(([id, file]) => `  "${id}": "${file}",`);
    if (lines.length) {
      const i = src.indexOf("\n};"); // closing brace of the neighborhoodImageMap object
      const head = src.slice(0, i).replace(/("[^"]*")\s*$/, "$1,");
      src = head + "\n" + lines.join("\n") + src.slice(i);
      fs.writeFileSync(MAP, src); console.log(`updated neighborhoodImages.ts (+${lines.length})`);
    }
  }
})();
