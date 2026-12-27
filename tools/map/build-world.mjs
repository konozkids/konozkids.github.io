// يولّد src/img/world.svg لخريطة العالم في لعبة «خريطة العالم» (games2).
// المصدر: حزمة world-atlas 2.x (بيانات Natural Earth 4.1.0 بدقة 1:110m، الملكية العامة، ترخيص الحزمة ISC)
// المكتبات: topojson-client (ISC) و d3-geo (ISC) — تُستخدم وقت التوليد فقط، لا في التطبيق.
// التشغيل: (cd /tmp/mapdeps && npm i world-atlas topojson-client d3-geo)
//          node tools/map/build-world.mjs [/tmp/mapdeps]
// ملاحظات: البحرين (048) وجزر القمر (174) غير موجودتين في دقة 110m فتؤخذان من دقة 50m.
//   حدود فلسطين التاريخية: يُدمج الشكل 376 في فلسطين (275) اتساقًا مع محتوى التطبيق (يافا وحيفا وعكا مدن فلسطينية).
//   أرض الصومال تُدمج في الصومال (706)، وشمال قبرص في قبرص (196). الصحراء الغربية (732) تبقى شكلًا مستقلًا بلا اسم في اللعبة.
//   الدول الصغيرة جدًا تحصل على دائرة لمس إضافية <circle class="mk" data-id>.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DEPS = process.argv[2] || '/tmp/mapdeps';
const req = createRequire(path.join(DEPS, 'package.json'));
const topo = req('topojson-client');
const d3 = await import(pathToFileURL(path.join(DEPS, 'node_modules/d3-geo/dist/d3-geo.mjs')).href);
const t110 = req('world-atlas/countries-110m.json'), t50 = req('world-atlas/countries-50m.json');
const f110 = topo.feature(t110, t110.objects.countries).features, f50 = topo.feature(t50, t50.objects.countries).features;

// القارات: af أفريقيا، as آسيا، eu أوروبا، na أمريكا الشمالية، sa أمريكا الجنوبية، oc أوقيانوسيا، an القارة القطبية الجنوبية
const CONT = {
  af: '012 024 204 072 854 108 120 140 148 178 180 262 818 226 232 231 266 270 288 324 624 384 404 426 430 434 450 454 466 478 504 508 516 562 566 646 686 694 706 710 728 729 834 768 788 800 732 894 716 748 174',
  as: '004 051 031 050 064 096 116 156 268 356 360 364 368 392 400 398 414 417 418 422 458 496 104 524 408 512 586 275 608 634 682 410 144 760 158 762 764 626 792 795 784 860 704 887 048 643',
  eu: '008 040 112 056 070 100 191 203 208 233 246 250 276 300 348 352 372 380 428 440 442 807 498 499 528 578 616 620 642 643 688 703 705 724 752 756 804 826 196 xk',
  na: '044 084 124 188 192 214 222 304 320 332 340 388 484 558 591 630 840 780',
  sa: '032 068 076 152 170 218 238 328 600 604 740 858 862',
  oc: '036 242 540 554 598 090 548',
  an: '010 260'
};
const contOf = {}; for (const [c, ids] of Object.entries(CONT)) ids.split(' ').forEach((id) => { contOf[id] = (contOf[id] ? contOf[id] + ' ' : '') + c; });
const MERGE = { '376': '275', 'Somaliland': '706', 'N. Cyprus': '196', 'Kosovo': 'xk' };
const groups = new Map();
const add = (id, f) => { if (!groups.has(id)) groups.set(id, []); groups.get(id).push(f); };
for (const f of f110) { const id = MERGE[f.id] || MERGE[f.properties.name] || f.id; add(id, f); }
for (const id of ['048', '174']) { const f = f50.find((x) => x.id === id); if (!f) throw new Error('50m missing ' + id); add(id, f); }

const W = 1000, H = 520;
const proj = d3.geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'FeatureCollection', features: f110 });
const pathGen = d3.geoPath(proj);
const round = (d) => d.replace(/-?\d+\.\d+/g, (n) => (+n).toFixed(1).replace(/\.0$/, ''));
const ARAB = '818 682 784 414 634 048 512 887 368 760 400 422 275 729 434 788 012 504 478 706 262 174'.split(' ');
const SMALL = { '048': 5, '634': 5, '422': 5, '275': 5, '414': 5, '262': 5, '174': 6, '784': 0, '442': 4, '780': 4, '388': 4, '630': 4, '096': 4 };
let out = '', bbArab = [1e9, 1e9, -1e9, -1e9]; const cb = {}; let missing = [];
const ids = [...groups.keys()].sort();
for (const id of ids) {
  const fs_ = groups.get(id); const c = contOf[id]; if (!c) missing.push(id + ' ' + fs_[0].properties.name);
  const d = round(fs_.map((f) => pathGen(f) || '').join(''));
  out += '<path data-id="' + id + '" data-c="' + (c || '') + '" d="' + d + '"/>\n';
  const b = pathGen.bounds({ type: 'FeatureCollection', features: fs_ });
  (c || '').split(' ').filter(Boolean).forEach((k) => { const B = (cb[k] = cb[k] || [1e9, 1e9, -1e9, -1e9]); if (id === '643' && k === 'eu') return; B[0] = Math.min(B[0], b[0][0]); B[1] = Math.min(B[1], b[0][1]); B[2] = Math.max(B[2], b[1][0]); B[3] = Math.max(B[3], b[1][1]); });
  if (ARAB.includes(id)) { bbArab = [Math.min(bbArab[0], b[0][0]), Math.min(bbArab[1], b[0][1]), Math.max(bbArab[2], b[1][0]), Math.max(bbArab[3], b[1][1])]; }
}
if (missing.length) throw new Error('بلا قارة: ' + missing.join(', '));
let mk = '';
for (const [id, r] of Object.entries(SMALL)) { if (!r) continue; const c = proj(d3.geoCentroid({ type: 'FeatureCollection', features: groups.get(id) })); mk += '<circle class="mk" data-id="' + id + '" data-c="' + contOf[id] + '" cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="' + r + '"/>\n'; }
const box = (b, pad) => [b[0] - pad, b[1] - pad, b[2] - b[0] + 2 * pad, b[3] - b[1] + 2 * pad].map((x) => x.toFixed(0)).join(' ');
const boxes = Object.entries(cb).map(([k, b]) => k + ':' + box(b, 8)).join(';');
const graticule = round(pathGen(d3.geoGraticule10()));
const sphere = round(pathGen({ type: 'Sphere' }));
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" data-arab="' + box(bbArab, 10) + '" data-boxes="' + boxes + '">\n' +
  '<!-- خريطة العالم لتطبيق كنوز. المصدر: Natural Earth 4.1.0 (الملكية العامة، naturalearthdata.com) عبر حزمة world-atlas 2.x (ISC، Mike Bostock).\n' +
  '     دقة 1:110m (البحرين وجزر القمر من 1:50m)، إسقاط Natural Earth I عبر d3-geo. ولّده: tools/map/build-world.mjs. data-id = رمز ISO 3166-1 الرقمي. -->\n' +
  '<path class="sea" d="' + sphere + '"/>\n<path class="grat" d="' + graticule + '"/>\n<g class="land">\n' + out + '</g>\n<g class="marks">\n' + mk + '</g>\n</svg>\n';
fs.writeFileSync(path.join(ROOT, 'src/img/world.svg'), svg);
console.log('world.svg', (svg.length / 1024).toFixed(1) + ' KB', ids.length, 'shapes; arab box', box(bbArab, 10));
