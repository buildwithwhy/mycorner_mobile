#!/usr/bin/env node
/**
 * Neighborhood image generator using nano banana (Gemini 2.5 Flash Image) via OpenRouter.
 *
 * Unlike DALL-E/gpt-image-1, nano banana accepts REFERENCE IMAGES, so we feed a few of the
 * existing illustrations as style examples — giving far better style consistency. Writes
 * 1024x1024 .webp into src/assets/neighborhood-images/ and updates neighborhoodImages.ts.
 *
 * Usage (key lives in .env as OPENROUTER_API_KEY):
 *   node scripts/generate-images-openrouter.js --dry-run
 *   node scripts/generate-images-openrouter.js --only=ny-51
 *   node scripts/generate-images-openrouter.js            # all missing targets
 * Re-running skips existing .webp unless --force. Style refs: REFS below (existing images).
 */
const fs = require("fs"), https = require("https"), path = require("path");
const sharp = require("sharp");
const { TARGETS, STYLE } = require("./image-targets");

const ENV = fs.readFileSync(path.join(__dirname, "..", ".env"), "utf8");
const KEY = (ENV.match(/OPEN_?ROUTER_API_KEY=(.+)/) || [])[1] && ENV.match(/OPEN_?ROUTER_API_KEY=(.+)/)[1].trim();
const MODEL = process.env.OPENROUTER_IMAGE_MODEL || "google/gemini-2.5-flash-image";
const OUT = path.join(__dirname, "..", "src", "assets", "neighborhood-images");
const MAP = path.join(__dirname, "..", "src", "utils", "neighborhoodImages.ts");
// existing illustrations used as STYLE references (bright, painterly exemplars)
const REFS = (process.env.IMAGE_REFS || "long-island-city,williamsburg,shoreditch").split(",");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const only = (args.find(a => a.startsWith("--only=")) || "").split("=")[1];

function refParts() {
  return REFS.map(name => {
    const p = path.join(OUT, `${name}.webp`);
    if (!fs.existsSync(p)) return null;
    return { type: "image_url", image_url: { url: `data:image/webp;base64,${fs.readFileSync(p).toString("base64")}` } };
  }).filter(Boolean);
}

function callOpenRouter(scene, refs) {
  const body = JSON.stringify({
    model: MODEL,
    modalities: ["image", "text"],
    messages: [{
      role: "user",
      content: [
        { type: "text", text: `${STYLE}\n\nPaint this neighborhood scene: ${scene}\n\nClosely MATCH the watercolor art style, brushwork, soft palette, white torn-edge vignette and bright daylight mood of the reference images provided. Square 1:1.` },
        ...refs,
      ],
    }],
  });
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: "openrouter.ai", path: "/api/v1/chat/completions", method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${KEY}`, "Content-Length": Buffer.byteLength(body), "X-Title": "MyCorner image gen" },
    }, res => {
      let d = ""; res.on("data", c => d += c); res.on("end", () => {
        if (res.statusCode === 429 || res.statusCode >= 500) return reject(Object.assign(new Error(`transient ${res.statusCode}`), { retry: true }));
        if (res.statusCode !== 200) return reject(new Error(`API ${res.statusCode}: ${d.slice(0, 400)}`));
        try {
          const msg = ((JSON.parse(d).choices || [])[0] || {}).message || {};
          let url = (msg.images && msg.images[0] && (msg.images[0].image_url ? msg.images[0].image_url.url : msg.images[0].url));
          if (!url && Array.isArray(msg.content)) { const im = msg.content.find(p => p.image_url || p.type === "image_url"); url = im && (im.image_url ? im.image_url.url : im.url); }
          if (!url) return reject(new Error("no image in response: " + JSON.stringify(msg).slice(0, 200)));
          resolve(Buffer.from(url.replace(/^data:image\/\w+;base64,/, ""), "base64"));
        } catch (e) { reject(e); }
      });
    });
    req.on("error", reject); req.write(body); req.end();
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  if (!KEY) { console.error("OPENROUTER_API_KEY not found in .env"); process.exit(1); }
  const refs = refParts();
  console.log(`${MODEL} via OpenRouter | refs: ${refs.length} (${REFS.join(", ")})`);
  const entries = Object.entries(TARGETS).filter(([id]) => !only || id === only);
  const done = [];
  for (const [id, [file, scene]] of entries) {
    const dest = path.join(OUT, `${file}.webp`);
    if (!force && fs.existsSync(dest)) { console.log(`  skip ${id} ${file} (exists)`); done.push([id, file]); continue; }
    if (dryRun) { console.log(`  would gen ${id} -> ${file}.webp`); continue; }
    let ok = false;
    for (let attempt = 0; attempt < 4 && !ok; attempt++) {
      try {
        const png = await callOpenRouter(scene, refs);
        await sharp(png).resize(1024, 1024, { fit: "cover" }).webp({ quality: 80 }).toFile(dest);
        console.log(`  ✓ ${id} -> ${file}.webp (${(fs.statSync(dest).size / 1024).toFixed(0)}KB)`);
        done.push([id, file]); ok = true;
      } catch (e) {
        if (e.retry) { console.log(`  … ${id} ${e.message}, waiting 20s`); await sleep(20000); }
        else { console.error(`  ✗ ${id} ${file}: ${e.message}`); break; }
      }
    }
    await sleep(1500);
  }
  if (done.length && !dryRun) {
    let src = fs.readFileSync(MAP, "utf8");
    const lines = done.filter(([id]) => !new RegExp(`"${id}":`).test(src)).map(([id, file]) => `  "${id}": "${file}",`);
    if (lines.length) {
      const i = src.indexOf("\n};");
      const head = src.slice(0, i).replace(/("[^"]*")\s*$/, "$1,");
      src = head + "\n" + lines.join("\n") + src.slice(i);
      fs.writeFileSync(MAP, src); console.log(`updated neighborhoodImages.ts (+${lines.length})`);
    }
  }
})();
