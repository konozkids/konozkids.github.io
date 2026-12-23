// اختبار أمان قواعد Firestore لكنوز من الخارج كما يفعل أي مهاجم: مستخدمان مجهولان يحاولان قراءة وتعديل بيانات بعضهما.
// الاستخدام: node tools/security/rules-test.mjs   (يقرأ الإعداد من src/js/firebase-config.js)
import fs from 'node:fs';
const cfg = Function('window', fs.readFileSync('src/js/firebase-config.js', 'utf8') + '; return window.KONOZ_FIREBASE;')({});
const KEY = cfg.apiKey, DB = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents`;
const anon = async () => { const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' }); const j = await r.json(); if (!j.idToken) throw new Error('الدخول المجهول غير مفعّل: ' + JSON.stringify(j.error && j.error.message)); return { t: j.idToken, uid: j.localId }; };
const req = (u, method, path, body) => fetch(DB + path, { method, headers: { Authorization: 'Bearer ' + u.t, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }).then((r) => r.status);
const fam = (extra) => ({ fields: Object.assign({ children: { arrayValue: { values: [{ mapValue: { fields: { name: { stringValue: 'اختبار' } } } }] } }, kids: { integerValue: '1' }, provider: { stringValue: 'guest' }, app: { stringValue: 'test' } }, extra || {}) });
const inbox = { fields: { items: { arrayValue: { values: [{ mapValue: { fields: { from: { stringValue: 'u' }, t: { stringValue: 'اختبار' } } } }] } } } };
const results = []; const check = (name, got, want) => { const ok = want.includes(got); results.push(ok); console.log((ok ? '✅' : '❌') + ' ' + name + ' → ' + got + (ok ? '' : ' (المتوقع ' + want.join(' أو ') + ')')); };
(async () => {
  const A = await anon(), B = await anon();
  check('العائلة تكتب ملخّصها', await req(A, 'PATCH', `/konoz_families/${A.uid}`, fam()), [200]);
  await req(B, 'PATCH', `/konoz_families/${B.uid}`, fam()); await req(B, 'PATCH', `/konoz_inbox/${B.uid}`, inbox);
  check('العائلة تقرأ ملخّصها', await req(A, 'GET', `/konoz_families/${A.uid}`), [200]);
  check('عائلة تقرأ ملخّص عائلة أخرى', await req(A, 'GET', `/konoz_families/${B.uid}`), [403]);
  check('عائلة تعرض قائمة كل العائلات', await req(A, 'GET', `/konoz_families`), [403]);
  check('عائلة تعدّل ملخّص عائلة أخرى', await req(A, 'PATCH', `/konoz_families/${B.uid}`, fam()), [403]);
  check('عائلة تحذف بيانات عائلة أخرى', await req(A, 'DELETE', `/konoz_families/${B.uid}`), [403]);
  check('إضافة حقل غير مسموح', await req(A, 'PATCH', `/konoz_families/${A.uid}`, fam({ admin: { booleanValue: true } })), [403]);
  check('عائلة تقرأ رسائل عائلة أخرى', await req(A, 'GET', `/konoz_inbox/${B.uid}`), [403]);
  check('عائلة تعرض كل الرسائل', await req(A, 'GET', `/konoz_inbox`), [403]);
  check('مستخدم مجهول يكتب نسخة احتياطية', await req(A, 'PATCH', `/konoz_backups/${A.uid}`, { fields: { data: { stringValue: 'x' } } }), [403]);
  check('الوصول لمجموعات تطبيق «تعلم البرتغالية»', await req(A, 'GET', `/users`), [403]);
  for (const U of [A, B]) { await req(U, 'DELETE', `/konoz_families/${U.uid}`); await req(U, 'DELETE', `/konoz_inbox/${U.uid}`); }
  for (const U of [A, B]) await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: U.t }) });
  const bad = results.filter((x) => !x).length; console.log(bad ? `\n❌ ${bad} اختبار فشل` : '\n✅ كل اختبارات الأمان ناجحة'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('❌', e.message); process.exit(2); });
