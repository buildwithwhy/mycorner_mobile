/*
 * Refreshes the cached OSM NYC water polygons (scripts/data/nyc-water.json), used by
 * generate-boundaries.js to clip New York neighborhood cells to land.
 *
 * Unlike London's single river, NYC water includes BAYS tagged natural=bay (Jamaica Bay,
 * Upper/Lower New York Bay, Flushing Bay, etc.) in addition to natural=water (the rivers,
 * Newtown Creek, the Harlem River, ponds). Both are fetched so coastal cells (Rockaway,
 * Staten Island, the Manhattan/Bronx waterfronts) don't bleed across the harbor.
 * Note: the open Atlantic south of the Rockaways is OSM coastline, not a polygon, so a thin
 * ocean strip can remain on the outermost south-facing cells.
 *
 * Run from the repo root:  node scripts/fetch-nyc-water.js
 */
const https = require("https"), fs = require("fs");
const BBOX = "40.45,-74.30,40.95,-73.68";
const q = `[out:json][timeout:180];
(
  way["natural"="water"](${BBOX});
  rel["natural"="water"](${BBOX});
  way["natural"="bay"](${BBOX});
  rel["natural"="bay"](${BBOX});
);
out geom;`;
https.get("https://overpass-api.de/api/interpreter?data=" + encodeURIComponent(q), { headers: { "User-Agent": "mycorner-boundaries/1.0" } }, r => {
  let d = ""; r.on("data", c => d += c); r.on("end", () => {
    const j = JSON.parse(d);
    const k = Math.cos(40.7 * Math.PI / 180);
    const area = ring => { let a = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[i][0] * k * 111.32) * (ring[j][1] * 110.57) - (ring[j][0] * k * 111.32) * (ring[i][1] * 110.57); return Math.abs(a / 2); };
    const eq = (p, q) => Math.abs(p[0] - q[0]) < 1e-7 && Math.abs(p[1] - q[1]) < 1e-7;
    const polys = [];
    for (const e of j.elements || []) {
      if (e.type === "way" && e.geometry) {
        const ring = e.geometry.map(g => [g.lon, g.lat]);
        if (ring.length > 3 && eq(ring[0], ring[ring.length - 1])) polys.push(ring);
      } else if (e.type === "relation") {
        let segs = (e.members || []).filter(m => m.role === "outer" && m.geometry).map(m => m.geometry.map(g => [g.lon, g.lat]));
        while (segs.length) { let cur = segs.shift().slice(), changed = true; while (changed) { changed = false; for (let i = 0; i < segs.length; i++) { const s = segs[i], e1 = cur[cur.length - 1]; if (eq(e1, s[0])) { cur = cur.concat(s.slice(1)); segs.splice(i, 1); changed = true; break; } if (eq(e1, s[s.length - 1])) { cur = cur.concat(s.slice().reverse().slice(1)); segs.splice(i, 1); changed = true; break; } } } if (cur.length > 3) polys.push(cur); }
      }
    }
    const big = polys.filter(p => area(p) > 0.05); // keep harbor, bays, rivers; drop small ponds
    fs.writeFileSync("scripts/data/nyc-water.json", JSON.stringify(big));
    console.log(`saved ${big.length} water polygons to scripts/data/nyc-water.json (largest ${Math.max(...big.map(area)).toFixed(1)} km2)`);
  });
}).on("error", e => console.log("ERR", e.message));
