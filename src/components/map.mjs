// Map of the 48 states with the interstates around High Point.
// State shapes: US Census Bureau boundaries (public domain) from the us-atlas package, in data/states-10m.json.
// Everything is projected at build time (Albers equal-area conic) and drawn as SVG.
// It shows public roads, not Gaire service lanes.
import { readFileSync } from 'node:fs';

const rad = (d) => (d * Math.PI) / 180;
const [p1, p2, lat0, lon0] = [29.5, 45.5, 37.5, -96].map(rad);
const n = (Math.sin(p1) + Math.sin(p2)) / 2, c = Math.cos(p1) ** 2 + 2 * n * Math.sin(p1);
const rho = (lat) => Math.sqrt(c - 2 * n * Math.sin(lat)) / n;
const SCALE = 1330;
const project = ([lon, lat]) => {
  const r = rho(rad(lat)), t = n * (rad(lon) - lon0);
  return [500 + SCALE * r * Math.sin(t), 310 - SCALE * (rho(lat0) - r * Math.cos(t))];
};
const f = (v) => +v.toFixed(1);

/* States */
const topo = JSON.parse(readFileSync(new URL('../../data/states-10m.json', import.meta.url)));
const { scale: [kx, ky], translate: [tx, ty] } = topo.transform;
const arcs = topo.arcs.map((arc) => { let x = 0, y = 0; return arc.map(([dx, dy]) => [(x += dx) * kx + tx, (y += dy) * ky + ty]); });
const OUTSIDE = new Set(['02', '15', '60', '66', '69', '72', '78']);
const states = topo.objects.states.geometries.filter((g) => !OUTSIDE.has(g.id));
const ringsOf = (g) => (g.type === 'Polygon' ? g.arcs : g.arcs.flat());

// Drop points that would move the line by less than a third of a unit.
const simplify = (pts, tol = 0.32) => {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], d = L ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L : Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (d > far) { far = d; at = i; }
  }
  return far > tol ? [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)] : [a, b];
};
const drawn = arcs.map((a) => simplify(a.map(project)));
const arcPts = (i) => (i < 0 ? [...drawn[~i]].reverse() : drawn[i]);
const pathOf = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
const area = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return s + x * v - u * y; }, 0) / 2);
const shape = (g) => ringsOf(g).map((r) => r.flatMap((i, k) => arcPts(i).slice(k ? 1 : 0))).filter((r) => area(r) > 1.5).map((r) => `${pathOf(r)}Z`).join('');

const uses = new Map();
for (const g of states) for (const i of ringsOf(g).flat()) uses.set(i < 0 ? ~i : i, (uses.get(i < 0 ? ~i : i) ?? 0) + 1);
const land = states.map(shape).join('');
const borders = [...uses].filter(([, k]) => k > 1).map(([i]) => pathOf(drawn[i])).join('');
const carolina = shape(states.find((g) => g.id === '37'));

/* Roads */
const HIGH_POINT = [-80.005, 35.956], TRIAD = [-79.9, 36.07]; // TRIAD is Greensboro
const curve = (pts) => { // rounded line through every point
  const p = pts.map(project);
  return p.reduce((d, b, i) => {
    if (!i) return `M${b.map(f).join(' ')}`;
    const a = p[i - 1], z = p[i - 2] ?? a, e = p[i + 1] ?? b;
    return `${d}C${[a[0] + (b[0] - z[0]) / 7, a[1] + (b[1] - z[1]) / 7, b[0] - (e[0] - a[0]) / 7, b[1] - (e[1] - a[1]) / 7, ...b].map(f).join(' ')}`;
  }, '');
};
// ends: [name, position, text-anchor, dx, dy]
export const roads = [
  { id: 'i40', name: 'I-40', from: 'Wilmington, North Carolina', to: 'Barstow, California', note: 'Crosses the Triad just north of High Point.',
    ends: [['Wilmington', [-77.94, 34.23], 'start', 12, 8], ['Barstow', [-117.02, 34.9], 'start', -4, -14], ['Memphis', [-90.05, 35.15], 'middle', 0, 30], ['Oklahoma City', [-97.52, 35.47], 'middle', 0, 30], ['Albuquerque', [-106.65, 35.08], 'middle', 0, 30]],
    legs: [[TRIAD, [-80.24, 36.08], [-80.89, 35.79], [-81.34, 35.72], [-82.05, 35.65], [-82.55, 35.56], [-83.0, 35.72], [-83.45, 35.98], [-83.92, 35.96], [-84.6, 35.87], [-85.5, 36.13], [-86.78, 36.14], [-87.8, 35.85], [-88.8, 35.65], [-90.05, 35.15], [-90.8, 35.02], [-92.29, 34.76], [-93.1, 35.27], [-94.4, 35.45], [-95.6, 35.46], [-97.52, 35.46], [-99.2, 35.52], [-100.8, 35.22], [-101.83, 35.19], [-103.7, 35.17], [-104.7, 34.94], [-106.65, 35.1], [-107.85, 35.14], [-108.75, 35.52], [-110.1, 34.93], [-111.65, 35.19], [-112.9, 35.32], [-114.05, 35.19], [-114.6, 34.83], [-116.2, 34.73], [-117.02, 34.9]], [TRIAD, [-78.95, 36.02], [-78.64, 35.78], [-78.4, 35.35], [-78.0, 34.95], [-77.94, 34.23]]] },
  { id: 'i85', name: 'I-85', from: 'Montgomery, Alabama', to: 'Petersburg, Virginia', note: 'Passes just south of High Point.',
    ends: [['Montgomery', [-86.3, 32.37], 'end', -12, 8], ['Petersburg', [-77.4, 37.23], 'start', 12, 6], ['Atlanta', [-84.39, 33.75], 'end', -12, -4]],
    legs: [[HIGH_POINT, [-80.47, 35.67], [-80.84, 35.25], [-81.6, 35.13], [-82.4, 34.8], [-83.2, 34.4], [-84.39, 33.75], [-85.1, 32.95], [-85.45, 32.6], [-86.3, 32.37]], [HIGH_POINT, TRIAD, [-78.95, 36.02], [-78.4, 36.33], [-78.2, 36.7], [-77.75, 37.0], [-77.4, 37.23]]] },
  { id: 'i77', name: 'I-77', from: 'Columbia, South Carolina', to: 'Cleveland, Ohio', note: 'Picked up from I-40 at Statesville.',
    ends: [['Columbia', [-81.03, 34], 'end', -12, 14], ['Cleveland', [-81.69, 41.5], 'middle', -6, -14], ['Charleston', [-81.63, 38.35], 'end', -12, 4]],
    legs: [[[-80.89, 35.79], [-80.75, 36.4], [-81.08, 36.95], [-81.15, 37.4], [-81.2, 37.85], [-81.63, 38.35], [-81.6, 39.0], [-81.45, 39.4], [-81.5, 40.1], [-81.38, 40.8], [-81.6, 41.2], [-81.69, 41.5]], [[-80.89, 35.79], [-80.84, 35.23], [-80.98, 34.6], [-81.03, 34]]] },
  { id: 'i81', name: 'I-81', from: 'Dandridge, Tennessee', to: 'the Canadian border in New York', note: 'Picked up from I-77 in southwest Virginia.',
    ends: [['Dandridge', [-83.4, 36.02], 'end', -12, -8], ['Canadian border', [-75.98, 44.35], 'end', -12, 0], ['Scranton', [-75.66, 41.41], 'end', -14, -4]],
    legs: [[[-81.08, 36.95], [-80.4, 37.13], [-79.95, 37.33], [-79.4, 37.8], [-78.87, 38.45], [-78.17, 39.18], [-77.72, 39.64], [-76.88, 40.3], [-76.2, 40.65], [-75.66, 41.41], [-75.91, 42.1], [-76.15, 43.05], [-75.95, 43.98], [-75.98, 44.35]], [[-81.08, 36.95], [-82.19, 36.62], [-82.6, 36.45], [-83.4, 36.02]]] },
  { id: 'i95', name: 'I-95', from: 'Miami, Florida', to: 'Houlton, Maine', note: 'Picked up from I-40 or I-85 to the east.',
    ends: [['Miami', [-80.19, 25.78], 'end', -14, 4], ['Houlton', [-67.84, 46.13], 'end', -14, 2], ['New York', [-74.0, 40.78], 'start', 14, 8], ['Jacksonville', [-81.66, 30.33], 'end', -12, 6]],
    legs: [[[-78.4, 35.35], [-77.8, 35.95], [-77.55, 36.5], [-77.4, 37.23], [-77.44, 37.54], [-77.45, 38.3], [-77.04, 38.85], [-76.61, 39.29], [-75.6, 39.72], [-75.16, 39.95], [-74.7, 40.3], [-74.0, 40.83], [-72.92, 41.31], [-71.8, 41.45], [-71.41, 41.82], [-71.15, 42.4], [-70.75, 43.08], [-70.26, 43.66], [-69.75, 44.35], [-68.77, 44.82], [-68.5, 45.6], [-67.84, 46.13]], [[-78.4, 35.35], [-79.0, 34.62], [-79.76, 34.2], [-80.6, 33.4], [-81.1, 32.08], [-81.5, 31.2], [-81.66, 30.33], [-81.2, 29.2], [-80.75, 28.3], [-80.4, 27.3], [-80.1, 26.6], [-80.19, 25.78]]] },
];
const SHOWN = new Set(['Barstow', 'Miami', 'Houlton', 'Cleveland']); // named while no road is picked
const place = ([name, at, anchor, dx, dy]) => {
  const [x, y] = project(at).map(f);
  return `<g class="map-city${SHOWN.has(name) ? ' map-key' : ''}" transform="translate(${x} ${y})"><circle r="4.500"/><text x="${dx}" y="${dy}" text-anchor="${anchor}">${name}</text></g>`;
};

const [hx, hy] = project(HIGH_POINT).map(f);
export const map = () => `
<svg class="map" viewBox="18 14 968 604" role="img" aria-label="Map of the 48 contiguous United States with five interstates reached from High Point, North Carolina." data-draw data-map>
  <path class="map-land" d="${land}"/><path class="map-home-state" d="${carolina}"/><path class="map-borders" d="${borders}"/>
  ${roads.map((r, i) => `<g class="map-road" data-road="${r.id}" style="--i:${i}">${r.legs.map((l) => { const d = curve(l); return `<path class="map-case" d="${d}" pathLength="1"/><path class="map-line" d="${d}" pathLength="1"/>`; }).join('')}</g>`).join('')}
  ${roads.map((r) => `<g class="map-ends" data-road="${r.id}">${r.ends.map(place).join('')}</g>`).join('')}
  <g transform="translate(${hx} ${hy})"><circle class="map-pulse" r="11"/><circle class="map-home" r="8"/><text class="map-name" x="-15" y="-15" text-anchor="end">High Point</text></g>
</svg>`;
