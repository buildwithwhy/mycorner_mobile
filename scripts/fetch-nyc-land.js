/*
 * Builds NYC land polygons from the OSM coastline and caches them to
 * scripts/data/nyc-land.json, used by generate-boundaries.js to clip each New York cell to
 * actual LAND (so coastal cells — Rockaway, Staten Island, the waterfronts — hug the real
 * shoreline instead of bleeding across bays / the Atlantic, which OSM models as coastline
 * rather than fillable water polygons).
 *
 * Algorithm (the classic "coastline -> land polygon"): OSM coastline ways are directed with
 * LAND on the LEFT. Stitch ways into chains, clip them to the working rectangle, then close
 * each open chain by walking the rectangle boundary counter-clockwise (land/interior on the
 * left) to the next chain's start. Closed loops fully inside the rectangle are islands.
 * The output includes ALL land in the box (NYC + NJ + Long Island + Westchester); the borough
 * clip in generate-boundaries.js restricts each cell to its own borough afterwards.
 *
 * Run from the repo root:  node scripts/fetch-nyc-land.js
 */
const https = require("https"), fs = require("fs");
// working rectangle [W, S, E, N] — must comfortably contain every neighborhood cell
const W = -74.28, S = 40.47, E = -73.69, N = 40.94;
const EPS = 1e-9;

function fetchCoastline() {
  const q = `[out:json][timeout:180];
way["natural"="coastline"](${S},${W},${N},${E});
out geom;`;
  return new Promise((res, rej) => {
    https.get("https://overpass-api.de/api/interpreter?data=" + encodeURIComponent(q), { headers: { "User-Agent": "mycorner-boundaries/1.0" } }, r => {
      let d = ""; r.on("data", c => d += c); r.on("end", () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } });
    }).on("error", rej);
  });
}

const eq = (p, q) => Math.abs(p[0] - q[0]) < 1e-7 && Math.abs(p[1] - q[1]) < 1e-7;

// stitch ways into longer chains. OSM coastline is consistently directed (land on the left),
// so only join head-to-tail WITHOUT reversing — reversing would corrupt the loop orientation
// we rely on to tell islands (CCW, land inside) from bays/lakes (CW, water inside).
function stitch(ways) {
  let segs = ways.map(w => w.slice());
  const chains = [];
  while (segs.length) {
    let cur = segs.shift().slice(), changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i], a = cur[0], b = cur[cur.length - 1];
        if (eq(b, s[0])) { cur = cur.concat(s.slice(1)); segs.splice(i, 1); changed = true; break; }      // append
        if (eq(a, s[s.length - 1])) { cur = s.slice(0, -1).concat(cur); segs.splice(i, 1); changed = true; break; } // prepend
      }
    }
    chains.push(cur);
  }
  return chains;
}

const inside = p => p[0] >= W - EPS && p[0] <= E + EPS && p[1] >= S - EPS && p[1] <= N + EPS;
// Liang-Barsky clip of segment p->q to the rectangle; returns [a,b] inside portion or null
function clipSeg(p, q) {
  let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
  const clip = (num, den) => { if (Math.abs(den) < 1e-12) return num <= 0; const t = num / den; if (den > 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } return true; };
  if (clip(W - p[0], dx) && clip(p[0] - E, -dx) && clip(S - p[1], dy) && clip(p[1] - N, -dy)) {
    return [[p[0] + t0 * dx, p[1] + t0 * dy], [p[0] + t1 * dx, p[1] + t1 * dy]];
  }
  return null;
}
// break a chain into sub-chains lying inside the rectangle (endpoints land on the boundary)
function clipChain(chain) {
  const subs = []; let cur = null;
  for (let i = 0; i < chain.length - 1; i++) {
    const c = clipSeg(chain[i], chain[i + 1]);
    if (!c) { if (cur) { subs.push(cur); cur = null; } continue; }
    if (cur && eq(cur[cur.length - 1], c[0])) cur.push(c[1]);
    else { if (cur) subs.push(cur); cur = [c[0], c[1]]; }
  }
  if (cur) subs.push(cur);
  return subs;
}

// perimeter parameter [0,1) going CCW: bottom(L->R), right(B->T), top(R->L), left(T->B).
// projects to the nearest edge so endpoints slightly off the boundary still get a param.
const cl = v => Math.max(0, Math.min(1, v));
function param(p) {
  const dB = Math.abs(p[1] - S), dT = Math.abs(p[1] - N), dL = Math.abs(p[0] - W), dR = Math.abs(p[0] - E);
  const m = Math.min(dB, dT, dL, dR);
  if (m === dB) return cl((p[0] - W) / (E - W)) * 0.25;
  if (m === dR) return 0.25 + cl((p[1] - S) / (N - S)) * 0.25;
  if (m === dT) return 0.5 + cl((E - p[0]) / (E - W)) * 0.25;
  return 0.75 + cl((N - p[1]) / (N - S)) * 0.25;
}
const CORNERS = [[W, S], [E, S], [E, N], [W, N]]; // params 0, .25, .5, .75
function arcCCW(fromT, toT) { // boundary points strictly between fromT and toT going CCW
  const pts = []; let t = fromT;
  for (let k = 0; k < 8; k++) {
    // next corner param after t
    let nextC = null, nextCT = Infinity;
    for (let ci = 0; ci < 4; ci++) { let ct = ci * 0.25; let d = (ct - t + 1) % 1; if (d < EPS) d += 1; if (d < nextCT) { nextCT = d; nextC = ci; } }
    const ctParam = nextC * 0.25;
    let dTo = (toT - t + 1) % 1; if (dTo < EPS) dTo += 1;
    if (nextCT < dTo) { pts.push(CORNERS[nextC].slice()); t = ctParam; } else break;
  }
  return pts;
}
function signedArea(r) { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[i][0] * r[j][1] - r[j][0] * r[i][1]; return a / 2; }

(async () => {
  const j = await fetchCoastline();
  const ways = (j.elements || []).filter(e => e.type === "way" && e.geometry).map(e => e.geometry.map(g => [g.lon, g.lat]));
  console.log("coastline ways:", ways.length);
  const chains = stitch(ways);
  const islands = [], open = [];
  for (const ch of chains) {
    const subs = clipChain(ch);
    for (const s of subs) {
      if (s.length < 2) continue;
      if (eq(s[0], s[s.length - 1])) { if (s.length > 3) islands.push(s); }
      else open.push(s);
    }
  }
  console.log("islands (closed loops):", islands.length, "| open chains:", open.length);
  if (process.env.DEBUG) { const kk = Math.cos(40.7 * Math.PI / 180); const a2 = r => Math.abs(signedArea(r) ) * 111.32 * kk * 110.57; islands.map(r => ({ km2: a2(r), o: signedArea(r) > 0 ? "CCW" : "CW", cy: r.reduce((s, p) => s + p[1], 0) / r.length, cx: r.reduce((s, p) => s + p[0], 0) / r.length })).filter(x => x.km2 > 3).sort((a, b) => b.km2 - a.km2).forEach(x => console.log(`   island ${x.km2.toFixed(0)}km2 ${x.o} @${x.cy.toFixed(2)},${x.cx.toFixed(2)}`)); }

  // close open chains along the rectangle, walking CCW (land/interior on the left) from each
  // chain's end to the next chain's start, until the ring returns to the chain it started on.
  const used = new Array(open.length).fill(false);
  const sP = open.map(c => param(c[0]));          // start params
  const eP = open.map(c => param(c[c.length - 1])); // end params
  const land = [];
  for (let i = 0; i < open.length; i++) {
    if (used[i]) continue;
    let ring = [], cur = i, guard = 0;
    while (guard++ < open.length + 5) {
      used[cur] = true;
      ring = ring.concat(open[cur]);
      const e = eP[cur];
      let best = -1, bestGap = Infinity;
      for (let k = 0; k < open.length; k++) {
        if (used[k] && k !== i) continue;            // allow returning to start chain i
        let g = (sP[k] - e + 1) % 1; if (g < EPS) g += 1; // strictly-forward CCW gap
        if (g < bestGap) { bestGap = g; best = k; }
      }
      if (best === -1) break;
      ring = ring.concat(arcCCW(e, sP[best]));
      if (best === i) break;                          // ring closed
      cur = best;
    }
    if (ring.length > 3) land.push(ring);
  }
  // closed coastline loops are islands (Manhattan, Staten Island, Rockaway, Governors, City
  // Island, marsh islands...). With the orientation-preserving stitch, water bodies like
  // Jamaica Bay are NOT closed loops (they're concavities in the mainland open chains), so
  // every closed loop here is land — add it, normalized to CCW.
  for (const isl of islands) land.push(signedArea(isl) > 0 ? isl : isl.slice().reverse());

  // keep meaningful land pieces
  const k = Math.cos(40.7 * Math.PI / 180);
  const km2 = r => Math.abs(signedArea(r.map(p => [p[0] * k * 111.32, p[1] * 110.57])));
  const big = land.filter(r => km2(r) > 0.02);

  fs.writeFileSync("scripts/data/nyc-land.json", JSON.stringify(big));
  console.log(`saved ${big.length} land polygons (total ${big.reduce((s, r) => s + km2(r), 0).toFixed(0)} km2, largest ${Math.max(...big.map(km2)).toFixed(0)} km2)`);

  // ---- self-test: known land points inside, known water points outside ----
  function pip(x, y, rings) { let c = false; for (const r of rings) { let in1 = false; for (let i = 0, jj = r.length - 1; i < r.length; jj = i++) { const xi = r[i][0], yi = r[i][1], xj = r[jj][0], yj = r[jj][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) in1 = !in1; } if (in1) c = !c; } return c; }
  const tests = [
    ["King Manor (Jamaica) LAND", -73.804, 40.703, true],
    ["Rockaway peninsula LAND", -73.825, 40.583, true],
    ["Times Sq LAND", -73.985, 40.758, true],
    ["mid Jamaica Bay WATER", -73.82, 40.615, false],
    ["mid Hudson WATER", -74.01, 40.75, false],
    ["Atlantic S of Rockaway WATER", -73.83, 40.53, false],
  ];
  console.log("self-test:");
  for (const [label, x, y, exp] of tests) { const got = pip(x, y, big); console.log(`  ${got === exp ? "OK " : "XX "} ${label}: ${got ? "land" : "water"} (expected ${exp ? "land" : "water"})`); }
})();
