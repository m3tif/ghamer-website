// يولّد خريطة المناطق (SVG paths) من world-atlas → src/data/regions.ts
import fs from 'node:fs';
import { feature } from 'topojson-client';
import { geoMercator, geoPath, geoCentroid, geoBounds } from 'd3-geo';

const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json', 'utf8'));
const all = feature(topo, topo.objects.countries).features;

const W = 1000, H = 760;
const HL = {
  '682': { c: 'sa', name: 'المملكة العربية السعودية', main: true, dir: 'top', len: 70, at: [44.5, 24] },
  '414': { c: 'kw', name: 'الكويت', dir: 'top', len: 80, at: [47.6, 29.3] },
  '784': { c: 'ae', name: 'الإمارات', dir: 'right', len: 70, at: [54.3, 24] },
  '512': { c: 'om', name: 'عُمان', dir: 'bottom', len: 90, at: [57, 21.5] },
  '634': { c: 'qa', name: 'قطر', dir: 'top', len: 70, at: [51.2, 25.3] },
  '818': { c: 'eg', name: 'مصر', dir: 'top', len: 75, at: [30.5, 26.5] },
};

// الإطار: من غرب مصر لشرق عُمان
const frame = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[24.5, 12.5], [60.5, 37.5]] } };
const proj = geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], frame);
proj.clipExtent([[-5, -5], [W + 5, H + 5]]);
const path = geoPath(proj);
const r1 = (s) => s.replace(/-?\d+\.\d+/g, (n) => String(Math.round(+n)));

function dedupe(d) {
  let prev = '';
  return d.replace(/([MLZ])([^MLZ]*)/g, (m, c, p) => {
    if (c === 'L' && p === prev) return '';
    if (c !== 'Z') prev = p;
    return m;
  });
}
const lands = [];
for (const f of all) {
  const [[x0, y0], [x1, y1]] = geoBounds(f);
  if (x1 < 20 || x0 > 66 || y1 < 8 || y0 > 42) continue;
  if (x1 - x0 > 180) continue; // أشكال ملتفة (روسيا…)
  const d = path(f);
  if (!d) continue;
  const h = HL[f.id];
  lands.push({ c: h?.c ?? String(f.id), hl: !!h, d: dedupe(r1(d)) });
}
lands.sort((a, b) => Number(a.hl) - Number(b.hl));

const points = Object.entries(HL).map(([id, h]) => {
  const [x, y] = proj(h.at);
  const lx = h.dir === 'right' ? x + h.len : x;
  const ly = h.dir === 'right' ? y : h.dir === 'bottom' ? y + h.len : y - h.len;
  return { c: h.c, name: h.name, main: !!h.main, dir: h.dir, x: +x.toFixed(1), y: +y.toFixed(1), lx: +lx.toFixed(1), ly: +ly.toFixed(1) };
});

const out = `/* خريطة "المناطق اللي خدمناها" — متولّدة تلقائياً من Natural Earth (world-atlas 50m).
   لإضافة دولة: ضيفها في HL في scripts/gen-regions.mjs وشغّل: npm run gen:regions. */
export const regionsView = { w: ${W}, h: ${H} };
export const regionLands: { c: string; hl: boolean; d: string }[] = ${JSON.stringify(lands)};
export const regionPoints: { c: string; name: string; main: boolean; dir: 'top' | 'right' | 'bottom'; x: number; y: number; lx: number; ly: number }[] = ${JSON.stringify(points, null, 1)};
`;
fs.writeFileSync('src/data/regions.ts', out);
console.log(lands.length, 'lands', (out.length / 1024).toFixed(1) + 'KB');
console.log(points);
