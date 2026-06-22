#!/usr/bin/env node
/**
 * Neighborhood image generator using OpenAI DALL-E 3 — the same engine/style as the existing
 * neighborhood illustrations, so new ones match the set. Writes 1024x1024 .webp straight into
 * src/assets/neighborhood-images/ and updates src/utils/neighborhoodImages.ts.
 *
 * Usage (key lives in .env):
 *   node scripts/generate-images-dalle.js --dry-run     # list targets, no API calls
 *   node scripts/generate-images-dalle.js --only=ny-51  # one neighborhood
 *   node scripts/generate-images-dalle.js               # all missing targets
 *
 * Re-running skips neighborhoods whose .webp already exists (pass --force to overwrite).
 */
const fs = require("fs"), https = require("https"), path = require("path");
const sharp = require("sharp");
const { TARGETS, STYLE } = require("./image-targets");

const ENV = fs.readFileSync(path.join(__dirname, "..", ".env"), "utf8");
const KEY = (ENV.match(/OPENAI_API_KEY=(.+)/) || [])[1] && ENV.match(/OPENAI_API_KEY=(.+)/)[1].trim();
const OUT = path.join(__dirname, "..", "src", "assets", "neighborhood-images");
const MAP = path.join(__dirname, "..", "src", "utils", "neighborhoodImages.ts");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const only = (args.find(a => a.startsWith("--only=")) || "").split("=")[1];

function download(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      if (res.statusCode !== 200) return reject(new Error(`download ${res.statusCode}`));
      const chunks = []; res.on("data", c => chunks.push(c)); res.on("end", () => resolve(Buffer.concat(chunks)));
    }).on("error", reject);
  });
}

const MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-1";
const QUALITY = process.env.OPENAI_IMAGE_QUALITY || "medium";
function callDalle(scene) {
  const body = JSON.stringify({
    model: MODEL, prompt: `${STYLE} ${scene}`, n: 1, size: "1024x1024", quality: QUALITY,
  });
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: "api.openai.com", path: "/v1/images/generations", method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${KEY}`, "Content-Length": Buffer.byteLength(body) },
    }, res => {
      let d = ""; res.on("data", c => d += c); res.on("end", async () => {
        if (res.statusCode === 429 || res.statusCode >= 500) return reject(Object.assign(new Error(`transient ${res.statusCode}`), { retry: true }));
        if (res.statusCode !== 200) return reject(new Error(`API ${res.statusCode}: ${d.slice(0, 300)}`));
        try {
          const item = JSON.parse(d).data[0];
          if (item.b64_json) resolve(Buffer.from(item.b64_json, "base64"));
          else resolve(await download(item.url));
        } catch (e) { reject(e); }
      });
    });
    req.on("error", reject); req.write(body); req.end();
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  if (!KEY) { console.error("OPENAI_API_KEY not found in .env"); process.exit(1); }
  const entries = Object.entries(TARGETS).filter(([id]) => !only || id === only);
  console.log(`DALL-E 3 | targets: ${entries.length}${dryRun ? " (dry run)" : ""}`);
  const done = [];
  for (const [id, [file, scene]] of entries) {
    const dest = path.join(OUT, `${file}.webp`);
    if (!force && fs.existsSync(dest)) { console.log(`  skip ${id} ${file} (exists)`); done.push([id, file]); continue; }
    if (dryRun) { console.log(`  would gen ${id} -> ${file}.webp :: ${scene.slice(0, 50)}...`); continue; }
    let ok = false;
    for (let attempt = 0; attempt < 4 && !ok; attempt++) {
      try {
        const png = await callDalle(scene);
        await sharp(png).resize(1024, 1024, { fit: "cover" }).webp({ quality: 80 }).toFile(dest);
        console.log(`  ✓ ${id} -> ${file}.webp (${(fs.statSync(dest).size / 1024).toFixed(0)}KB)`);
        done.push([id, file]); ok = true;
      } catch (e) {
        if (e.retry) { console.log(`  … ${id} rate limited, waiting 25s`); await sleep(25000); }
        else { console.error(`  ✗ ${id} ${file}: ${e.message}`); break; }
      }
    }
    await sleep(3000); // stay under DALL-E 3 rate limits
  }
  if (done.length && !dryRun) {
    let src = fs.readFileSync(MAP, "utf8");
    const lines = done.filter(([id]) => !new RegExp(`"${id}":`).test(src)).map(([id, file]) => `  "${id}": "${file}",`);
    if (lines.length) {
      const i = src.indexOf("\n};"); // closing brace of the neighborhoodImageMap object (first object in the file)
      const head = src.slice(0, i).replace(/("[^"]*")\s*$/, "$1,"); // ensure last existing entry has a comma
      src = head + "\n" + lines.join("\n") + src.slice(i);
      fs.writeFileSync(MAP, src); console.log(`updated neighborhoodImages.ts (+${lines.length})`);
    }
  }
})();
