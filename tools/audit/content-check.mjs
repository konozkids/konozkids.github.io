// فحص آلي لمحتوى كنوز: سلامة بنية كل سؤال، وتطابق الإجابات، وتكرار المعرّفات، وطباعة المحتوى كله للمراجعة البشرية.
// الاستخدام: node tools/audit/content-check.mjs [ملف_التفريغ]
import vm from 'node:vm'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ctx = { console }; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext('var K={};globalThis.K=K;', ctx);
const html = fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"]+)"><\/script>/g)) { if (/js\/(ui|engine|games|games2|app|cloud|online|arena|art|family|audio|firebase-config|img3d|emoji|emoji-art)\.js$/.test(m[1])) continue; vm.runInContext(fs.readFileSync(path.join(ROOT, 'src', m[1]), 'utf8'), ctx); }
const C = ctx.K.content; const qs = Object.values(C.qById); const issues = [];
const S = (x) => typeof x === 'string' ? x.trim() : JSON.stringify(x);
const ids = new Set();
for (const q of qs) {
  if (ids.has(q.id)) issues.push(q.id + ': معرّف مكرر'); ids.add(q.id);
  if (!q.q || q.q.length < 4) issues.push(q.id + ': نص السؤال قصير');
  if (!q.e || q.e.length < 8) issues.push(q.id + ': الشرح ضعيف');
  if (['mcq', 'pic', 'fill'].includes(q.t)) {
    if (!Array.isArray(q.o) || q.o.length < 2) issues.push(q.id + ': خيارات أقل من 2');
    else { if (new Set(q.o.map(S)).size !== q.o.length) issues.push(q.id + ': خيارات مكررة'); if (!(q.a >= 0 && q.a < q.o.length)) issues.push(q.id + ': رقم الإجابة خارج الخيارات'); }
    if (q.t === 'pic' && (!q.lab || q.lab.length !== q.o.length)) issues.push(q.id + ': أسماء الصور ناقصة');
    if (q.t === 'fill' && !/_{2,}/.test(q.q)) issues.push(q.id + ': سؤال إكمال بلا فراغ');
  }
  if (q.t === 'tf' && typeof q.a !== 'boolean') issues.push(q.id + ': صح/خطأ بلا قيمة منطقية');
  if (q.t === 'order' && (!Array.isArray(q.o) || q.o.length < 3 || new Set(q.o.map(S)).size !== q.o.length)) issues.push(q.id + ': ترتيب غير صالح');
  if (q.t === 'match') { const L = q.o.map((p) => S(p[0])), R = q.o.map((p) => S(p[1])); if (new Set(L).size !== L.length || new Set(R).size !== R.length) issues.push(q.id + ': توصيل فيه تكرار يجعل أكثر من إجابة صحيحة'); }
  if (/(كل|جميع) ما سبق|لا شيء مما سبق/.test(S(q.o))) issues.push(q.id + ': خيار «كل/لا شيء مما سبق» لا يصلح مع خلط الخيارات');
}
for (const l of C.lessons) { if (!(l.q || []).length) issues.push(l.id + ': درس بلا أسئلة'); if (!l.src) issues.push(l.id + ': درس بلا مصدر'); }
for (const d of C.diag) for (const id of d.qs) if (!C.qById[id]) issues.push('diag: سؤال غير موجود ' + id);
const T = {}; qs.forEach((q) => { T[q.t] = (T[q.t] || 0) + 1; });
console.log('الأسئلة:', qs.length, T, '| الدروس:', C.lessons.length); console.log(issues.length ? issues.join('\n') : '✅ لا مشكلات بنيوية');
const dump = process.argv[2];
if (dump) {
  let out = '';
  for (const l of C.lessons) {
    out += '\n=== ' + l.id + ' [' + l.s + ' lv' + l.lv + '] ' + l.title + ' | ' + l.unit + '\nINTRO: ' + l.intro + '\n';
    (l.cards || []).forEach((c, i) => out += '  C' + i + ': ' + (c.t || '') + (c.quran ? ' [QURAN]' : '') + '\n');
    out += '  EX: ' + l.example + '\n  SUM: ' + l.summary + '\n  SRC: ' + l.src + '\n';
    for (const q of qs.filter((x) => x.lesson === l.id)) {
      out += '  Q ' + q.id + ' [' + q.t + ']: ' + q.q + '\n';
      if (q.t === 'match' || q.t === 'order') out += '     O: ' + S(q.o) + '\n';
      else if (q.o) out += '     O: ' + q.o.map((o, i) => (i === q.a ? '✔' : '') + o + (q.lab ? '(' + q.lab[i] + ')' : '')).join(' | ') + '\n';
      else out += '     A: ' + q.a + '\n';
      out += '     E: ' + q.e + (q.fb ? ' FB:' + S(q.fb) : '') + '\n';
    }
  }
  out += '\n=== STORIES\n' + JSON.stringify(C.branchStories) + '\n=== DATA\n' + JSON.stringify(C.data) + '\n=== CONFIRMABLES\n' + JSON.stringify(C.confirmables) + '\n=== BADGES\n' + JSON.stringify(C.badges);
  fs.writeFileSync(dump, out);
}
process.exit(issues.length ? 1 : 0);
