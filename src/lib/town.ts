// An invented town. Roads run through a bent grid, so every address, price and journey is worked out from the same map.
export type Point = [number, number];
type Edge = { a: number; b: number; road: string; pts: Point[]; from: number; len: number };
const N = 6, X = [70, 250, 430, 612, 785, 930], Y = [90, 268, 442, 616, 782, 930], across = ["North Parade", "Lantern Street", "Mill Lane", "Market Street", "Baker Street", "Quay Street"], down = ["Gull Lane", "Orchard Road", "Station Road", "Bell Street", "Tanner Row", "Harbour View"];
const rnd = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const node = (i: number, j: number): Point => [(X[i] ?? (i < 0 ? -140 : 1150)) + (rnd(i * 7 + j * 13 + 3) - 0.5) * 46, (Y[j] ?? -140) + (rnd(i * 17 + j * 5 + 9) - 0.5) * 42];
const nodes: Point[] = Array.from({ length: N * N }, (_, k) => node(k % N, Math.floor(k / N)));
const mix = (p: Point, q: Point, r: Point, s: Point, t: number): Point => [0, 1].map((c) => 0.5 * (2 * q[c] + (r[c] - p[c]) * t + (2 * p[c] - 5 * q[c] + 4 * r[c] - s[c]) * t * t + (3 * q[c] - p[c] - 3 * r[c] + s[c]) * t ** 3)) as Point;
const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const lengthOf = (p: Point[]) => p.slice(1).reduce((n, q, i) => n + far(p[i], q), 0);
const edges: Edge[] = [], strokes: string[] = [];
const fix = (n: number) => Math.round(n * 10) / 10;
export const line = (p: Point[]) => "M" + p.map((q) => `${fix(q[0])} ${fix(q[1])}`).join("L");
// A few streets are missing, which is where the parks and the longer walks are.
const gone = new Set(["d1-2", "a3-2", "d4-0"]);
for (const [way, names] of [["a", across], ["d", down]] as const) names.forEach((road, r) => {
  const at = (k: number) => (way === "a" ? node(k, r) : node(r, k)), last = way === "a" ? 6 : 5; let from = 0, run: Point[] = [];
  for (let k = -1; k < last; k++) {
    const id = `${way}${r}-${k}`; if (gone.has(id)) { if (run.length) strokes.push(line(run)); run = []; from = 0; continue; }
    const p = k > -1 ? at(k - 1) : at(k), s = k + 2 <= last ? at(k + 2) : at(k + 1), pts = Array.from({ length: 13 }, (_, t) => mix(p, at(k), at(k + 1), s, t / 12));
    run.push(...(run.length ? pts.slice(1) : pts));
    if (k >= 0 && k < N - 1) { const len = lengthOf(pts), q = (m: number) => (way === "a" ? r * N + m : m * N + r); edges.push({ a: q(k), b: q(k + 1), road, pts, from, len }); from += len; }
  }
  if (run.length) strokes.push(line(run));
});
export const roads = strokes.join("");
// Buildings fill the blocks; some blocks are parks.
const parks = new Set(["1,2", "3,2", "4,0", "0,4"]), homes: string[] = [], greens: string[] = [];
for (let i = -1; i < N; i++) for (let j = -1; j < N - 1; j++) {
  const [a, b, c, d] = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)], at = (u: number, v: number): Point => [0, 1].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v) as Point;
  if (parks.has(`${i},${j}`)) { greens.push(line([at(0.15, 0.15), at(0.85, 0.15), at(0.85, 0.85), at(0.15, 0.85)]) + "Z"); continue; }
  const cols = 2 + Math.floor(rnd(i * 31 + j * 7) * 2), rows = 2; for (let m = 0; m < cols; m++) for (let n = 0; n < rows; n++) {
    if (rnd(i * 91 + j * 57 + m * 13 + n * 5) < 0.12) continue; const s = 0.7 / cols, t = 0.7 / rows, u = 0.15 + m * s, v = 0.15 + n * t, g = 0.022, k = rnd(i + j * 3 + m * 7 + n * 11) * 0.07;
    homes.push(line([at(u + g, v + g + (n ? 0 : k)), at(u + s - g, v + g + (n ? 0 : k)), at(u + s - g, v + t - g - (n ? k : 0)), at(u + g, v + t - g - (n ? k : 0))]) + "Z");
  }
}
export const buildings = homes.join(""), green = greens.join("");
export const sea = "M-900 1010C-300 985 60 1020 300 992S760 1022 940 996S1500 1010 1900 1000V2400H-900Z";

export type Spot = { edge: number; part: number; at: Point; street: string; number: number };
/** The nearest place on a road, with its street and house number. */
export function nearest([x, y]: Point): Spot {
  let best = Infinity, out!: Spot;
  edges.forEach((e, k) => { let run = 0; for (let i = 0; i < e.pts.length - 1; i++) {
    const [p, q] = [e.pts[i], e.pts[i + 1]], l = far(p, q), t = Math.min(1, Math.max(0, ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / (l * l))), at: Point = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], d = far(at, [x, y]);
    if (d < best) { best = d; const along = run + l * t, side = (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) > 0 ? 1 : 0; out = { edge: k, part: along / e.len, at, street: e.road, number: Math.max(1, 2 * Math.round((e.from + along) / 14) + side) }; }
    run += l;
  } });
  return out;
}
/** Part of a road, from one share of its length to another, in the direction asked for. */
function slice(e: Edge, from: number, to: number): Point[] {
  const [lo, hi] = [Math.min(from, to) * e.len, Math.max(from, to) * e.len], out: Point[] = []; let run = 0;
  const at = (i: number, d: number): Point => { const l = far(e.pts[i], e.pts[i + 1]) || 1; return [0, 1].map((c) => e.pts[i][c] + ((e.pts[i + 1][c] - e.pts[i][c]) * (d - run)) / l) as Point; };
  for (let i = 0; i < e.pts.length - 1; i++) { const l = far(e.pts[i], e.pts[i + 1]); if (run + l >= lo && !out.length) out.push(at(i, lo)); if (out.length && run + l < hi) out.push(e.pts[i + 1]); if (out.length && run + l >= hi) { out.push(at(i, hi)); break; } run += l; }
  return from <= to ? out : out.reverse();
}
const saved = new Map<string, Point[]>();
/** The shortest way by road between two points. */
export function route(from: Point, to: Point): Point[] {
  const key = from + ">" + to, old = saved.get(key); if (old) return old;
  const s = nearest(from), t = nearest(to), es = edges[s.edge], et = edges[t.edge];
  let best: Point[] = s.edge === t.edge ? slice(es, s.part, t.part) : [], cost = s.edge === t.edge ? lengthOf(best) : Infinity;
  if (s.edge !== t.edge) {
    const dist = nodes.map(() => Infinity), back = nodes.map(() => -1), open = new Set(nodes.keys()); dist[es.a] = s.part * es.len; dist[es.b] = (1 - s.part) * es.len;
    while (open.size) { let k = -1; for (const n of open) if (k < 0 || dist[n] < dist[k]) k = n; open.delete(k); edges.forEach((e, i) => { const other = e.a === k ? e.b : e.b === k ? e.a : -1; if (other >= 0 && dist[k] + e.len < dist[other]) { dist[other] = dist[k] + e.len; back[other] = i; } }); }
    for (const [end, part] of [[et.a, 0], [et.b, 1]] as const) {
      const total = dist[end] + Math.abs(part - t.part) * et.len; if (total >= cost) continue; cost = total;
      const legs: Point[][] = [slice(et, part, t.part)]; let k = end;
      while (back[k] >= 0) { const e = edges[back[k]], fromA = e.b === k; legs.unshift(slice(e, fromA ? 0 : 1, fromA ? 1 : 0)); k = fromA ? e.a : e.b; }
      legs.unshift(slice(es, s.part, k === es.a ? 0 : 1)); best = legs.flat();
    }
  }
  best = best.filter((p, i) => !i || far(p, best[i - 1]) > 0.01); if (best.length < 2) best = [s.at, t.at];
  saved.set(key, best); return best;
}
/** One step on the map is four metres. */
export const km = (p: Point[]) => (lengthOf(p) * 4) / 1000;
/** Where you are after a share of the way, and what is left of it. */
export function along(p: Point[], part: number): { at: Point; left: Point[] } {
  let d = lengthOf(p) * Math.min(1, Math.max(0, part));
  for (let i = 0; i < p.length - 1; i++) { const l = far(p[i], p[i + 1]); if (d <= l) { const at: Point = [0, 1].map((c) => p[i][c] + ((p[i + 1][c] - p[i][c]) * d) / (l || 1)) as Point; return { at, left: [at, ...p.slice(i + 1)] }; } d -= l; }
  return { at: p[p.length - 1], left: [p[p.length - 1]] };
}
