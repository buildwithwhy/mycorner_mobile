/*
 * Refreshes the cached OSM NYC borough (county) boundary polygons
 * (scripts/data/nyc-boroughs.json), used by generate-boundaries.js to clip each
 * New York neighborhood cell to its borough so cells can't bleed across water
 * into New Jersey or a neighboring borough.
 *
 * County boundaries include water jurisdiction (they run down the river midlines),
 * but generate-boundaries.js also subtracts the OSM water polygon, so
 * cell ∩ borough − water = the borough's actual land.
 *
 * Run from the repo root:  node scripts/fetch-nyc-boroughs.js
 */
const https = require("https"), fs = require("fs");
const COUNTY_TO_BOROUGH = {
  "New York County": "Manhattan",
  "Kings County": "Brooklyn",
  "Queens County": "Queens",
  "Bronx County": "Bronx",
  "Richmond County": "Staten Island",
};
const q = `[out:json][timeout:180];
relation["boundary"="administrative"]["admin_level"="6"](40.40,-74.30,40.95,-73.60);
out geom;`;
https.get("https://overpass-api.de/api/interpreter?data=" + encodeURIComponent(q), { headers: { "User-Agent": "mycorner-boundaries/1.0" } }, r => {
  let d = ""; r.on("data", c => d += c); r.on("end", () => {
    const j = JSON.parse(d);
    const k = Math.cos(40.7 * Math.PI / 180);
    const area = ring => { let a = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[i][0] * k * 111.32) * (ring[j][1] * 110.57) - (ring[j][0] * k * 111.32) * (ring[i][1] * 110.57); return Math.abs(a / 2); };
    const eq = (p, q) => Math.abs(p[0] - q[0]) < 1e-7 && Math.abs(p[1] - q[1]) < 1e-7;
    const out = {};
    for (const e of j.elements || []) {
      if (e.type !== "relation") continue;
      const boro = COUNTY_TO_BOROUGH[e.tags && e.tags.name];
      if (!boro) continue;
      let segs = (e.members || []).filter(m => m.role === "outer" && m.geometry).map(m => m.geometry.map(g => [g.lon, g.lat]));
      const polys = [];
      while (segs.length) {
        let cur = segs.shift().slice(), changed = true;
        while (changed) { changed = false; for (let i = 0; i < segs.length; i++) { const s = segs[i], e1 = cur[cur.length - 1]; if (eq(e1, s[0])) { cur = cur.concat(s.slice(1)); segs.splice(i, 1); changed = true; break; } if (eq(e1, s[s.length - 1])) { cur = cur.concat(s.slice().reverse().slice(1)); segs.splice(i, 1); changed = true; break; } } }
        if (cur.length > 3) polys.push(cur);
      }
      // keep rings >0.02 km2 (drops tiny artifacts, keeps islands like the Rockaways)
      out[boro] = polys.filter(p => area(p) > 0.02);
    }
    fs.writeFileSync("scripts/data/nyc-boroughs.json", JSON.stringify(out));
    for (const b of Object.keys(out)) console.log(`  ${b}: ${out[b].length} polygon(s)`);
    console.log(`saved ${Object.keys(out).length} boroughs to scripts/data/nyc-boroughs.json`);
  });
}).on("error", e => console.log("ERR", e.message));
