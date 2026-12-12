import fs from 'fs';
import {feature} from 'topojson-client';
import {geoMercator, geoPath} from 'd3-geo';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const land = feature(topo, topo.objects.countries);
// bbox around Italy
const W=320,H=340;
const proj = geoMercator().fitExtent([[10,10],[W-10,H-10]], {type:'Feature',geometry:{type:"MultiPoint",coordinates:[[6.5,36.5],[18.8,47.2],[6.5,47.2],[18.8,36.5]]}});
const path = geoPath(proj);
// clip: keep features intersecting
const names=['Italy','France','Switzerland','Austria','Slovenia','Croatia','Bosnia and Herz.','Montenegro','Albania','Tunisia','San Marino','Vatican','Malta','Greece','Germany','Algeria'];
let out=[];
for(const f of land.features){ if(names.includes(f.properties.name)){ out.push({n:f.properties.name,d:path(f)}); } }
const c = proj([16.13,41.31]); // Cannae approx
fs.writeFileSync('italy.json', JSON.stringify({W,H,out,cannae:c}));
console.log(out.map(o=>o.n+':'+o.d.length).join(' '), c);
