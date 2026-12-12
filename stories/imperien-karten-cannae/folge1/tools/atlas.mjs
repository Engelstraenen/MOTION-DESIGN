// Projiziert Natural-Earth-Land (world-atlas 50m) und Orte/Linien für die Atlas-Karte.
// Aufruf aus folge1/: node tools/atlas.mjs  → tools/atlas.json
import fs from 'fs';
import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const base = process.env.NM || '../node_modules/';
const {feature} = require(base + 'topojson-client');
const {geoMercator, geoPath} = require(base + 'd3-geo');
const topo = JSON.parse(fs.readFileSync(base + 'world-atlas/land-50m.json'));
const land = feature(topo, topo.objects.land);
const W = 3400, H = 2200;
const box = {type: 'MultiPoint', coordinates: [[-10, 29], [32, 50], [-10, 50], [32, 29]]};
const proj = geoMercator().fitExtent([[0, 0], [W, H]], box);
proj.clipExtent([[-60, -60], [W + 60, H + 60]]);
const path = geoPath(proj).digits(1);
const P = ([lo, la]) => proj([lo, la]).map(v => +v.toFixed(1));
const places = {
  rom: [12.48, 41.9], karthago: [10.32, 36.85], neukarthago: [-0.98, 37.6], cannae: [16.13, 41.31],
  capua: [14.25, 41.08], venusia: [15.81, 40.96], lacinium: [17.2, 39.03], trebia: [9.6, 45.0],
  trasimeno: [12.1, 43.13], konstantinopel: [28.98, 41.01], rhone_x: [4.65, 43.95], turin: [7.68, 45.07],
};
const lines = {
  rhone: [[4.8, 43.35], [4.7, 44.2], [4.83, 45.0], [4.83, 45.76], [5.6, 45.95], [6.15, 46.2]],
  po: [[12.45, 44.95], [11.6, 44.95], [10.6, 45.0], [9.7, 45.08], [8.6, 45.05], [7.7, 45.07], [7.2, 44.75]],
  ebro: [[0.85, 40.72], [0.2, 41.0], [-0.9, 41.65], [-2.0, 42.1], [-3.6, 43.0]],
  trebia: [[9.62, 45.05], [9.55, 44.8], [9.35, 44.55]],
  ofanto: [[16.17, 41.36], [15.9, 41.1], [15.6, 40.95], [15.2, 40.85]],
  hannibal_route: [[-0.98, 37.6], [-0.4, 38.5], [0.3, 39.7], [0.8, 40.7], [2.1, 41.4], [3.1, 42.4], [3.3, 43.3], [4.65, 43.95], [5.4, 44.8], [6.4, 45.25], [7.0, 45.1], [7.68, 45.07]],
  route_italy: [[7.68, 45.07], [8.8, 45.1], [9.6, 45.0], [10.4, 44.4], [11.2, 43.75], [12.1, 43.13], [13.3, 42.6], [14.6, 42.0], [15.5, 41.6], [16.13, 41.31]],
  rome_army: [[12.48, 41.9], [13.6, 41.65], [14.8, 41.45], [15.9, 41.3]],
  varro_flight: [[16.13, 41.31], [15.95, 41.12], [15.81, 40.96]],
  alps: [[6.9, 43.95], [7.0, 44.6], [6.8, 45.3], [7.2, 45.9], [8.5, 46.3], [10.0, 46.45], [11.5, 46.7], [13.0, 46.5], [14.2, 46.4]],
  apennines: [[8.3, 44.4], [9.8, 44.3], [11.3, 44.0], [12.5, 43.4], [13.4, 42.6], [14.3, 41.8], [15.3, 40.9], [16.0, 40.0], [16.2, 39.2]],
};
const regions = {
  rom_it: [[7.6, 44.25], [9.6, 44.35], [12.3, 44.1], [13.7, 43.6], [16.5, 42.2], [18.8, 40.6], [18.8, 39.6], [16.8, 37.7], [15.6, 37.7], [15.9, 39.0], [12.8, 41.0], [10.3, 42.8], [9.0, 44.0]],
  rom_sic: [[12.2, 38.4], [15.8, 38.45], [15.8, 36.5], [12.2, 37.4]],
  rom_sar: [[7.9, 43.2], [10.0, 43.2], [10.0, 38.7], [7.9, 38.7]],
  kar_afr: [[0.5, 36.9], [8.5, 37.4], [10.0, 37.5], [11.4, 37.3], [11.5, 34.0], [10.0, 33.0], [7.0, 34.5], [0.5, 35.0]],
  kar_esp: [[-7.5, 36.0], [-7.5, 38.3], [-4.0, 39.6], [-1.0, 40.4], [0.9, 40.75], [0.4, 39.2], [-0.4, 38.0], [-2.0, 36.5], [-5.2, 35.9]],
};
const out = {W, H, land: path(land), places: {}, lines: {}, regions: {}};
for (const k in places) out.places[k] = P(places[k]);
for (const k in lines) out.lines[k] = lines[k].map(P);
for (const k in regions) out.regions[k] = 'M' + regions[k].map(P).map(p => p.join(',')).join('L') + 'Z';
// Maßstab: km pro px auf 41° N
const a = P([12, 41]), b = P([13, 41]);
out.px_per_km = +((b[0] - a[0]) / (111.32 * Math.cos(41 * Math.PI / 180))).toFixed(4);
fs.writeFileSync('tools/atlas.json', JSON.stringify(out));
console.log('land', out.land.length, 'px/km', out.px_per_km, out.places);
