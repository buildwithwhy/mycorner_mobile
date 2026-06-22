/*
 * Validates every curated spot against Google Places. For each spot it runs a Text Search
 * biased to the spot's stored location and classifies it:
 *   OK        - a place with a matching name exists within ~400m
 *   FAR       - matching name found but >400m from the stored coords (mislocated/mis-assigned)
 *   CLOSED    - matching name found but permanently closed
 *   NOT_FOUND - no matching-name place near the stored location (likely fabricated/wrong)
 * Writes a full report to /tmp/curated-validation.json and prints the flagged ones.
 *
 * Run from the repo root:  node scripts/validate-curated-spots.js [london|new-york|all]
 */
const https = require("https"), fs = require("fs");
const KEY = (fs.readFileSync(".env.development", "utf8").match(/GOOGLE_MAPS_API_KEY_IOS=(.+)/) || [])[1].trim();
const which = process.argv[2] || "all";

function parse(file, city) {
  const s = fs.readFileSync(file, "utf8");
  const re = /id:\s*'([^']+)',\s*neighborhoodId:\s*'([a-z0-9-]+)',\s*name:\s*'((?:[^'\\]|\\.)*)',\s*category:\s*'([^']+)'[\s\S]*?location:\s*\{\s*lat:\s*([-\d.]+),\s*lng:\s*([-\d.]+)\s*\}/g;
  let m, out = [];
  while ((m = re.exec(s))) out.push({ id: m[1], nb: m[2], name: m[3].replace(/\\(.)/g, "$1"), cat: m[4], lat: +m[5], lng: +m[6], city });
  return out;
}
let spots = [];
if (which === "all" || which === "london") spots = spots.concat(parse("src/data/curatedSpots/london.ts", "london"));
if (which === "all" || which === "new-york") spots = spots.concat(parse("src/data/curatedSpots/new-york.ts", "new-york"));

function hav(aLat, aLng, bLat, bLng) {
  const R = 6371000, dLat = (bLat - aLat) * Math.PI / 180, dLng = (bLng - aLng) * Math.PI / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * Math.PI / 180) * Math.cos(bLat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const toks = s => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9 ]/g, " ")
  .replace(/\b(the|a|cafe|caf|bar|restaurant|pub|coffee|london|nyc|new york|ltd)\b/g, " ").split(/\s+/).filter(Boolean);
function sim(a, b) { const A = new Set(toks(a)), B = new Set(toks(b)); if (!A.size || !B.size) return 0; let sh = 0; for (const w of A) if (B.has(w)) sh++; return sh / Math.min(A.size, B.size); }

function search(spot) {
  const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(spot.name)}&location=${spot.lat},${spot.lng}&radius=2500&key=${KEY}`;
  return new Promise(res => {
    https.get(url, r => { let d = ""; r.on("data", c => d += c); r.on("end", () => { try { res(JSON.parse(d)); } catch (e) { res({ status: "ERR" }); } }); }).on("error", () => res({ status: "NET" }));
  });
}

function classify(spot, j) {
  const results = j.results || [];
  // best result by name similarity
  let best = null, bestSim = 0;
  for (const r of results.slice(0, 5)) { const s = sim(spot.name, r.name); if (s > bestSim) { bestSim = s; best = r; } }
  if (!best || bestSim < 0.34) return { cls: "NOT_FOUND", detail: results[0] ? `nearest "${results[0].name}"` : (j.status || "no results") };
  const dist = hav(spot.lat, spot.lng, best.geometry.location.lat, best.geometry.location.lng);
  if (best.business_status === "CLOSED_PERMANENTLY") return { cls: "CLOSED", detail: best.name, match: best };
  if (dist > 400) return { cls: "FAR", detail: `${dist.toFixed(0)}m -> ${best.name}`, match: best, dist };
  return { cls: "OK", detail: best.name, match: best, dist };
}

async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
}

(async () => {
  if (!KEY) { console.error("no key"); process.exit(1); }
  console.log(`Validating ${spots.length} spots (${which})...`);
  let done = 0;
  const results = await pool(spots, 6, async (spot) => {
    const j = await search(spot);
    const c = classify(spot, j);
    if (++done % 100 === 0) console.log(`  ${done}/${spots.length}`);
    return { ...spot, ...c };
  });
  fs.writeFileSync("/tmp/curated-validation.json", JSON.stringify(results, null, 0));
  const by = c => results.filter(r => r.cls === c);
  console.log(`\n=== SUMMARY (${which}) ===`);
  for (const c of ["OK", "FAR", "CLOSED", "NOT_FOUND"]) console.log(`  ${c}: ${by(c).length}`);
  for (const c of ["NOT_FOUND", "CLOSED"]) {
    console.log(`\n=== ${c} ===`);
    for (const r of by(c)) console.log(`  [${r.city}] ${r.name} (${r.nb}) — ${r.detail}`);
  }
  console.log(`\n=== FAR (>400m; may be mis-located) ===`);
  for (const r of by("FAR").sort((a, b) => b.dist - a.dist)) console.log(`  [${r.city}] ${r.name} (${r.nb}) — ${r.detail}`);
  console.log("\nfull report: /tmp/curated-validation.json");
})();
