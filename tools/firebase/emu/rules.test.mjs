// اختبار قواعد المنافسة على محاكي Firestore: node rules.test.mjs (داخل firebase emulators:exec)
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import fs from 'node:fs';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
const env = await initializeTestEnvironment({ projectId: 'demo-konoz', firestore: { rules: fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 } });
const TS = firebase.firestore.FieldValue.serverTimestamp;
const db = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();
const row = (x) => Object.assign({ a: 3, b: 4, n: 27, v: 5, lv: 2, xp: 120, at: TS() }, x || {});
let fail = 0; const t = async (name, p) => { try { await p; console.log('✅', name); } catch (e) { fail++; console.log('❌', name, e.message); } };
const A = db('alice'), B = db('bob'), C = db('carol'), N = db(null);
// لوحة الأبطال
await t('الطفل ينشر صفّه', assertSucceeds(A.doc('konoz_board/alice_p1').set(row())));
await t('ينشر صفّ الأسبوع', assertSucceeds(A.doc('konoz_weeks/w2026-12-19/rows/alice_p1').set(row({ xp: 40 }))));
await t('أي مستخدم مسجّل يقرأ الترتيب', assertSucceeds(B.collection('konoz_board').orderBy('xp', 'desc').limit(50).get()));
await t('زائر غير مسجّل لا يقرأ', assertFails(N.collection('konoz_board').get()));
await t('لا يكتب صفّ غيره', assertFails(B.doc('konoz_board/alice_p2').set(row())));
await t('لا نص حر (اسم)', assertFails(A.doc('konoz_board/alice_p3').set(row({ name: 'هلا' }))));
await t('لا لقب خارج القائمة', assertFails(A.doc('konoz_board/alice_p3').set(row({ a: 99 }))));
await t('لا نجوم سالبة أو نصية', assertFails(A.doc('konoz_board/alice_p3').set(row({ xp: '9999' }))));
await t('لا تحديث متكرر خلال 10 ثوانٍ', assertFails(A.doc('konoz_board/alice_p1').set(row({ xp: 130 }))));
await t('لا يحذف صفّ غيره', assertFails(B.doc('konoz_board/alice_p1').delete()));
await t('أسبوع بصيغة خاطئة', assertFails(A.doc('konoz_weeks/hack/rows/alice_p1').set(row())));
await t('يحذف صفّه', assertSucceeds(A.doc('konoz_weeks/w2026-12-19/rows/alice_p1').delete()));
// الغرف (2–4 لاعبين)
const ent = (x) => Object.assign({ a: 1, b: 2, n: 33, v: 4, sc: 0, l: 2, hb: TS() }, x || {});
const room = { host: 'alice', ps: { alice: ent() }, max: 3, game: 'math', lv: 2, seed: 123, ver: '0.7.0', st: 'wait', rw: {}, at: TS() };
await t('إنشاء غرفة', assertSucceeds(A.doc('konoz_rooms/4821').set(room)));
await t('لا يُنشئ غرفة باسم غيره', assertFails(B.doc('konoz_rooms/4822').set(Object.assign({}, room))));
await t('رمز غير رقمي', assertFails(A.doc('konoz_rooms/abcd').set(room)));
await t('حد أقصى غير مسموح (5)', assertFails(A.doc('konoz_rooms/4823').set(Object.assign({}, room, { max: 5 }))));
await t('لا يستولي على غرفة نشطة', assertFails(B.doc('konoz_rooms/4821').set(Object.assign({}, room, { host: 'bob', ps: { bob: ent() } }))));
await t('لاعب ثانٍ ينضم', assertSucceeds(B.doc('konoz_rooms/4821').update({ 'ps.bob': ent() })));
await t('لا ينضم بنقاط جاهزة', assertFails(C.doc('konoz_rooms/4821').update({ 'ps.carol': ent({ sc: 5 }) })));
await t('لاعب ثالث ينضم', assertSucceeds(C.doc('konoz_rooms/4821').update({ 'ps.carol': ent() })));
await t('رابع يُرفض (الحد 3)', assertFails(db('dave').doc('konoz_rooms/4821').update({ 'ps.dave': ent() })));
await t('غير صاحب الغرفة لا يبدأ', assertFails(B.doc('konoz_rooms/4821').update({ st: 'play' })));
await t('صاحب الغرفة يبدأ', assertSucceeds(A.doc('konoz_rooms/4821').update({ st: 'play', lv: 1 })));
await t('اللاعب يسجّل جولة ونقطة', assertSucceeds(B.doc('konoz_rooms/4821').update({ 'rw.1': 'bob', 'ps.bob.sc': 1 })));
await t('لا يضيف نقطتين دفعة واحدة', assertFails(B.doc('konoz_rooms/4821').update({ 'rw.2': 'bob', 'ps.bob.sc': 3 })));
await t('لا يغيّر نقاط غيره', assertFails(B.doc('konoz_rooms/4821').update({ 'ps.carol.sc': 1 })));
await t('لا يعيد كتابة جولة منتهية', assertFails(C.doc('konoz_rooms/4821').update({ 'rw.1': 'carol' })));
await t('أي لاعب يُنهي جولة معلّقة', assertSucceeds(C.doc('konoz_rooms/4821').update({ 'rw.2': 'x' })));
await t('نبض الاتصال', assertSucceeds(C.doc('konoz_rooms/4821').update({ 'ps.carol.hb': TS() })));
await t('الانسحاب', assertSucceeds(C.doc('konoz_rooms/4821').update({ 'ps.carol.left': true })));
await t('لا يغيّر اللعبة أو البذرة', assertFails(A.doc('konoz_rooms/4821').update({ seed: 9 })));
await t('غريب لا يقرأ بلا تسجيل', assertFails(N.doc('konoz_rooms/4821').get()));
await t('لاعب غير صاحب الغرفة لا يحذفها', assertFails(B.doc('konoz_rooms/4821').delete()));
await t('صاحب الغرفة يحذفها', assertSucceeds(A.doc('konoz_rooms/4821').delete()));
// الصيغة القديمة (لاعبان) ما زالت تعمل للمستخدمين قبل التحديث
const oldRoom = { h: 'alice', g: '', hn: { a: 1, b: 2, n: 33, v: 4 }, gn: null, game: 'math', lv: 2, seed: 5, ver: '0.6.3', st: 'wait', sc: { h: 0, g: 0 }, rw: {}, at: TS() };
await t('غرفة بالصيغة القديمة', assertSucceeds(A.doc('konoz_rooms/5555').set(oldRoom)));
await t('انضمام بالصيغة القديمة', assertSucceeds(B.doc('konoz_rooms/5555').update({ g: 'bob', gn: { a: 5, b: 6, n: 44, v: 7 }, st: 'play', lv: 1 })));
await t('لاعب ثالث لا يدخل الغرفة القديمة', assertFails(C.doc('konoz_rooms/5555').update({ 'sc.h': 5 })));
// القديم كما هو
await t('مسار غير معروف مغلق', assertFails(A.doc('anything/x').set({ a: 1 })));
await env.cleanup();
console.log(fail ? '❌ فشل ' + fail : '✅ كل اختبارات القواعد نجحت');
process.exit(fail ? 1 : 0);
