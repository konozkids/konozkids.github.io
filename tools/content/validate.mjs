// يتحقق من بنية ملفات المحتوى: node tools/content/validate.mjs [ملف...]  (بدون وسائط: كل المحتوى)
import fs from 'node:fs'; import vm from 'node:vm';
const ctx = { console }; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext('var K={};globalThis.K=K;', ctx);
const html = fs.readFileSync('src/index.html', 'utf8');
const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => 'src/' + m[1]).filter((f) => /content\//.test(f));
const extra = process.argv.slice(2).filter((f) => !files.includes(f));
const errs = [], warn = [];
for (const f of [...files, ...extra]) { try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); } catch (e) { errs.push(f + ': ' + e.message); } }
const C = ctx.K.content, secs = new Set(C.sections.map((s) => s.id));
const only = process.argv.length > 2 ? new Set() : null;
const AR_DIAC = /[\u064B-\u0652]/g;
for (const L of C.lessons) {
  const where = L.id;
  if (!secs.has(L.s)) errs.push(where + ': قسم غير معروف ' + L.s);
  if (![1, 2, 3].includes(L.lv)) errs.push(where + ': lv');
  for (const k of ['title', 'intro', 'summary', 'src', 'unit', 'emoji']) if (!L[k]) errs.push(where + ': ينقصه ' + k);
  if (!L.story && !L.branch && (L.cards || []).length < 3) errs.push(where + ': أقل من 3 بطاقات شرح');
  if (L.story && (!L.story.pages || L.story.pages.length < 5)) errs.push(where + ': القصة أقل من 5 صفحات');
  if (!L.q || L.q.length < 3) errs.push(where + ': أقل من 3 أسئلة');
  (L.cards || []).forEach((c, i) => { if (!c.quran && (c.t || '').includes('﴿')) errs.push(where + ' بطاقة ' + i + ': نص قرآني بلا quran:true'); if (c.quran && c.t && !c.ayat) errs.push(where + ': آية بلا مرجع ayat'); });
  const seen = new Set();
  L.q.forEach((q) => {
    const w = q.id;
    if (!q.e) errs.push(w + ': بلا تفسير e');
    if (!q.q) errs.push(w + ': بلا نص');
    const key = (q.q || '').replace(/\s+/g, ''); if (seen.has(key)) errs.push(w + ': سؤال مكرر داخل الدرس'); seen.add(key);
    if ((q.q || '').includes('﴿') || (q.o || []).flat().some((x) => String(x).includes('﴿'))) warn.push(w + ': يحوي آية — تُشغّل بالتلاوة فقط');
    switch (q.t) {
      case 'mcq': case 'pic': case 'fill':
        if (!Array.isArray(q.o) || q.o.length < 2 || q.o.length > 4) errs.push(w + ': عدد الخيارات');
        if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length)) errs.push(w + ': الإجابة a');
        if (new Set(q.o.map(String)).size !== q.o.length) errs.push(w + ': خيارات مكررة');
        if (q.t === 'pic' && (!q.lab || q.lab.length !== q.o.length)) errs.push(w + ': pic بلا lab');
        if (q.t === 'fill' && !q.q.includes('___')) errs.push(w + ': fill بلا ___');
        if (q.fb && q.fb.length !== q.o.length) errs.push(w + ': fb بطول مختلف');
        break;
      case 'tf': if (typeof q.a !== 'boolean') errs.push(w + ': tf يحتاج a منطقي'); break;
      case 'order': if (!Array.isArray(q.o) || q.o.length < 3 || q.o.length > 6) errs.push(w + ': order 3–6'); break;
      case 'match': if (!Array.isArray(q.o) || q.o.length < 3 || q.o.length > 5 || q.o.some((p) => !Array.isArray(p) || p.length !== 2)) errs.push(w + ': match أزواج 3–5');
        else if (new Set(q.o.map((p) => p[1])).size !== q.o.length) errs.push(w + ': match طرف أيسر مكرر'); break;
      default: errs.push(w + ': نوع غير معروف ' + q.t);
    }
  });
}
for (const b of C.branchStories) {
  const ids = Object.keys(b.nodes || {}); if (!b.nodes || !b.nodes[b.start]) errs.push(b.id + ': بداية مفقودة');
  ids.forEach((k) => { const n = b.nodes[k]; (n.c || []).forEach((c) => { if (!b.nodes[c[1]]) errs.push(b.id + '/' + k + ': يشير إلى عقدة غير موجودة ' + c[1]); }); if (!n.end && !(n.c || []).length) errs.push(b.id + '/' + k + ': عقدة بلا خيارات وليست نهاية'); });
  if (!ids.some((k) => b.nodes[k].end && b.nodes[k].good)) errs.push(b.id + ': لا نهاية جيدة');
}
const by = {}; C.lessons.forEach((L) => { const b = (by[L.s] = by[L.s] || { L: 0, q: 0, lv: [0, 0, 0] }); b.L++; b.q += L.q.length; b.lv[L.lv - 1]++; });
console.log(Object.entries(by).map(([s, b]) => s + ' ' + b.L + 'د/' + b.q + 'س [' + b.lv.join('/') + ']').join(' | '));
console.log('المجموع:', C.lessons.length, 'درسًا،', Object.keys(C.qById).length, 'سؤالًا،', C.branchStories.length, 'قصة تفاعلية');
warn.slice(0, 20).forEach((w) => console.log('⚠️', w));
if (errs.length) { errs.slice(0, 80).forEach((e) => console.log('❌', e)); console.log('❌', errs.length, 'خطأ'); process.exit(1); }
console.log('✅ البنية سليمة');
