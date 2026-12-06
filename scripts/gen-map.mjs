// Generates the dotted Europe map, route and city positions used by the hero scene,
// the static fallback and the OG images. Output: src/generated/map-data.js
// Run: node scripts/gen-map.mjs
import fs from 'node:fs';
import * as topojson from 'topojson-client';
import { geoAzimuthalEqualArea, geoDistance } from 'd3-geo';

const world = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json', 'utf8'));
const countries = topojson.feature(world, world.objects.countries).features;

// Lambert azimuthal equal-area centred on central Europe (close to the EU's own ETRS89-LAEA)
const proj = geoAzimuthalEqualArea().rotate([-14, -49]).scale(1).translate([0, 0]);

// Frame of the map in projected space
const west = proj([-10.5, 52])[0];
const east = proj([33.5, 45])[0];
const north = proj([14, 60.2])[1];
const south = proj([14, 36.2])[1];
const k = 2 / (east - west);
const xc = (east + west) / 2;
const yc = (north + south) / 2;
const norm = ([px, py]) => [(px - xc) * k, -(py - yc) * k];
const P = (lon, lat) => norm(proj([lon, lat]));
const halfH = Math.abs(north - south) * k / 2;

// Hex grid of dots
const COLS = 232;
const s = 2 / COLS;
const dy = s * 0.866;
const ROWS = Math.floor((2 * halfH) / dy);
const x0 = -1 + s / 2;
const y0 = -halfH + dy / 2;

const cat = new Uint8Array(COLS * ROWS);
// 3 = main lane ends (NL, BG), 2 = EU member states, 1 = other land
const EU = ['040', '056', '191', '196', '203', '208', '233', '246', '250', '276', '300', '348', '372', '380', '428', '440', '442', '470', '616', '620', '642', '703', '705', '724', '752'];
const CAT = { '528': 3, '100': 3, ...Object.fromEntries(EU.map((id) => [id, 2])) };

function rasterize(feature, value) {
  const geom = feature.geometry;
  if (!geom) return;
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
  const edges = [];
  for (const poly of polys) {
    for (const ring of poly) {
      const pts = ring.map(([lon, lat]) => P(lon, lat));
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[i + 1];
        if (!isFinite(ax) || !isFinite(bx)) continue;
        // skip absurd edges (far side of the globe)
        if (Math.abs(ax - bx) > 1.5 || Math.abs(ay - by) > 1.5) continue;
        edges.push([ax, ay, bx, by]);
      }
    }
  }
  for (let j = 0; j < ROWS; j++) {
    const y = y0 + j * dy;
    const xs = [];
    for (const [ax, ay, bx, by] of edges) {
      if ((ay <= y && by > y) || (by <= y && ay > y)) {
        xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
      }
    }
    if (xs.length < 2) continue;
    xs.sort((a, b) => a - b);
    const off = j % 2 ? s / 2 : 0;
    for (let q = 0; q + 1 < xs.length; q += 2) {
      const iStart = Math.ceil((xs[q] - x0 - off) / s);
      const iEnd = Math.floor((xs[q + 1] - x0 - off) / s);
      for (let i = Math.max(0, iStart); i <= Math.min(COLS - 1, iEnd); i++) {
        const idx = j * COLS + i;
        if (cat[idx] < value) cat[idx] = value;
      }
    }
  }
}

for (const f of countries) {
  const v = CAT[f.id] ?? 1;
  rasterize(f, v);
}

// Run-length encode: pairs of [value, count] as a compact string "v" + base36 count + ","
let rle = '';
let prev = cat[0];
let run = 0;
for (let i = 0; i < cat.length; i++) {
  if (cat[i] === prev) run++;
  else {
    rle += prev + run.toString(36) + ',';
    prev = cat[i];
    run = 1;
  }
}
rle += prev + run.toString(36);

const counts = [0, 0, 0, 0, 0];
for (const c of cat) counts[c]++;

// Route: NL -> DE -> AT -> HU -> RO -> BG, all inside the EU
const waypoints = [
  ['amsterdam', 4.9041, 52.3676],
  ['utrecht', 5.1214, 52.0907],
  ['arnhem', 5.8987, 51.9851],
  ['oberhausen', 6.8514, 51.4963],
  ['koeln', 6.9603, 50.9375],
  ['frankfurt', 8.6821, 50.1109],
  ['wuerzburg', 9.9534, 49.7913],
  ['nuernberg', 11.0767, 49.4521],
  ['regensburg', 12.1016, 49.0134],
  ['passau', 13.4319, 48.5665],
  ['linz', 14.2858, 48.3069],
  ['wien', 16.3738, 48.2082],
  ['gyor', 17.6504, 47.6875],
  ['budapest', 19.0402, 47.4979],
  ['kecskemet', 19.6897, 46.9062],
  ['szeged', 20.1414, 46.253],
  ['arad', 21.3123, 46.1866],
  ['timisoara', 21.2087, 45.7489],
  ['lugoj', 21.9034, 45.6886],
  ['drobeta', 22.6567, 44.6369],
  ['craiova', 23.7949, 44.3302],
  ['calafat', 22.9339, 43.9909],
  ['vidin', 22.8784, 43.9962],
  ['montana', 23.2257, 43.4085],
  ['sofia', 23.3219, 42.6977],
];
const ROAD_FACTOR_ROUTE = 1.12; // polyline through cities -> real road length
const R = 6371;
let cum = 0;
const route = waypoints.map(([id, lon, lat], i) => {
  if (i > 0) {
    const [, plon, plat] = waypoints[i - 1];
    cum += geoDistance([plon, plat], [lon, lat]) * R * ROAD_FACTOR_ROUTE;
  }
  const [x, y] = P(lon, lat);
  return { id, x: +x.toFixed(5), y: +y.toFixed(5), km: Math.round(cum) };
});

// Delivery spokes inside Bulgaria (lit at the end of the journey)
const spokes = [
  [[23.3219, 42.6977], [24.7453, 42.1354], [25.6345, 42.4258], [27.4626, 42.5048]], // Sofia-Plovdiv-Stara Zagora-Burgas
  [[23.3219, 42.6977], [23.7925, 42.9085], [24.6067, 43.417], [25.6172, 43.0757], [26.9361, 43.2712], [27.9147, 43.2141]], // Sofia-Pleven-V.Tarnovo-Shumen-Varna
  [[24.6067, 43.417], [25.9657, 43.8356]], // Pleven-Ruse
].map((line) => line.map(([lon, lat]) => P(lon, lat).map((v) => +v.toFixed(5))));

// Other lanes across the EU (drawn as a network around the main lane)
const lanes = [
  [[-9.1393, 38.7223], [-3.7038, 40.4168], [-0.8891, 41.6488], [2.1686, 41.3874], [3.8767, 43.6108], [4.8357, 45.764], [7.6869, 45.0703], [9.19, 45.4642]],
  [[2.3522, 48.8566], [4.0317, 49.2583], [6.1757, 49.1193], [7.7521, 48.5734], [9.1829, 48.7758], [9.9876, 48.4011], [11.582, 48.1351], [13.055, 47.8095], [14.2858, 48.3069], [16.3738, 48.2082]],
  [[9.9937, 53.5511], [9.732, 52.3759], [9.4797, 51.3127], [9.9534, 49.7913], [11.0767, 49.4521], [11.582, 48.1351], [11.4041, 47.2692], [10.9916, 45.4384], [11.3426, 44.4949], [11.2558, 43.7696], [12.4964, 41.9028]],
  [[4.4025, 51.2194], [6.1724, 51.3704], [7.4653, 51.5136], [9.732, 52.3759], [11.6276, 52.1205], [13.405, 52.52], [14.5506, 52.3471], [16.9252, 52.4064], [21.0122, 52.2297]],
  [[21.0122, 52.2297], [19.456, 51.7592], [19.945, 50.0647], [21.2611, 48.7164], [20.7784, 48.1035], [19.0402, 47.4979]],
  [[19.0402, 47.4979], [21.9189, 47.0465], [23.6236, 46.7712], [25.5887, 45.6427], [26.1025, 44.4268]],
  [[23.3219, 42.6977], [23.0943, 42.0209], [22.9444, 40.6401], [22.4191, 39.639], [23.7275, 37.9838]],
  [[18.0686, 59.3293], [14.1618, 57.7826], [13.0038, 55.605], [12.5683, 55.6761], [11.35, 54.65], [10.6866, 53.8655], [9.9937, 53.5511]],
  [[24.7536, 59.437], [24.4971, 58.3859], [24.1052, 56.9496], [24.3575, 55.7348], [23.9036, 54.8985], [23.1688, 53.1325], [21.0122, 52.2297]],
  [[4.9041, 52.3676], [4.4777, 51.9244], [4.4025, 51.2194], [3.0573, 50.6292], [2.3522, 48.8566]],
  [[9.19, 45.4642], [10.9916, 45.4384], [12.3155, 45.4408], [13.7768, 45.6495], [14.5058, 46.0569], [15.9819, 45.815], [17.0, 46.45], [19.0402, 47.4979]],
  [[13.405, 52.52], [13.7373, 51.0504], [14.4378, 50.0755], [16.6068, 49.1951], [17.1077, 48.1486]],
  [[26.1025, 44.4268], [25.9657, 43.8356], [27.9147, 43.2141]],
].map((line) => line.map(([lon, lat]) => P(lon, lat).map((v) => +v.toFixed(5))));

// Labelled places on the map
const places = {
  amsterdam: [4.9041, 52.3676], koeln: [6.9603, 50.9375], nuernberg: [11.0767, 49.4521],
  wien: [16.3738, 48.2082], budapest: [19.0402, 47.4979], timisoara: [21.2087, 45.7489],
  vidin: [22.8784, 43.9962], sofia: [23.3219, 42.6977], plovdiv: [24.7453, 42.1354],
  varna: [27.9147, 43.2141], burgas: [27.4626, 42.5048], ruse: [25.9657, 43.8356],
  lisboa: [-9.1393, 38.7223], stockholm: [18.0686, 59.3293], tallinn: [24.7536, 59.437], athina: [23.7275, 37.9838],
  paris: [2.3522, 48.8566], madrid: [-3.7038, 40.4168], roma: [12.4964, 41.9028], warszawa: [21.0122, 52.2297],
  milano: [9.19, 45.4642], hamburg: [9.9937, 53.5511], bucuresti: [26.1025, 44.4268],
};
const placeXY = Object.fromEntries(Object.entries(places).map(([id, [lon, lat]]) => [id, P(lon, lat).map((v) => +v.toFixed(5))]));

const kmAt = (id) => route.find((r) => r.id === id).km;
const out = {
  cols: COLS, rows: ROWS, s: +s.toFixed(7), dy: +dy.toFixed(7), x0: +x0.toFixed(7), y0: +y0.toFixed(7), halfH: +halfH.toFixed(5),
  rle, route, spokes, lanes, places: placeXY,
  legs: { passau: kmAt('passau'), szeged: kmAt('szeged'), vidin: kmAt('vidin'), sofia: kmAt('sofia') },
};

fs.mkdirSync('src/generated', { recursive: true });
fs.writeFileSync('src/generated/map-data.js', '// Generated by scripts/gen-map.mjs, do not edit\nexport default ' + JSON.stringify(out) + ';\n');
console.log({ cols: COLS, rows: ROWS, dots: counts.slice(1).reduce((a, b) => a + b), counts, rleBytes: rle.length, routeKm: cum.toFixed(0), legs: out.legs, halfH });
