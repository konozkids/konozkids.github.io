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
// الغرف
const room = { h: 'alice', g: '', hn: { a: 1, b: 2, n: 33, v: 4 }, gn: null, game: 'math', lv: 2, seed: 123, ver: '0.6.3', st: 'wait', sc: { h: 0, g: 0 }, rw: {}, at: TS() };
await t('إنشاء غرفة', assertSucceeds(A.doc('konoz_rooms/4821').set(room)));
await t('لا يُنشئ غرفة باسم غيره', assertFails(B.doc('konoz_rooms/4822').set(Object.assign({}, room, { h: 'alice' }))));
await t('رمز غير رقمي', assertFails(A.doc('konoz_rooms/abcd').set(room)));
await t('لا يستولي على غرفة نشطة', assertFails(B.doc('konoz_rooms/4821').set(Object.assign({}, room, { h: 'bob' }))));
await t('المنافس ينضم', assertSucceeds(B.doc('konoz_rooms/4821').update({ g: 'bob', gn: { a: 5, b: 6, n: 44, v: 7 }, st: 'play', lv: 1 })));
await t('لاعب ثالث لا ينضم', assertFails(C.doc('konoz_rooms/4821').update({ g: 'carol', gn: { a: 5, b: 6, n: 44, v: 7 }, st: 'play' })));
await t('لاعب ثالث لا يغيّر النقاط', assertFails(C.doc('konoz_rooms/4821').update({ 'sc.h': 5 })));
await t('اللاعب يسجّل جولة', assertSucceeds(B.doc('konoz_rooms/4821').update({ 'rw.1': 'g', 'sc.g': 1 })));
await t('لا يغيّر اللعبة أو البذرة', assertFails(A.doc('konoz_rooms/4821').update({ seed: 9 })));
await t('لا يطرد المنافس', assertFails(A.doc('konoz_rooms/4821').update({ g: '' })));
await t('لاعب ثالث لا يحذف', assertFails(C.doc('konoz_rooms/4821').delete()));
await t('صاحب الغرفة يحذفها', assertSucceeds(A.doc('konoz_rooms/4821').delete()));
// القديم كما هو
await t('مسار غير معروف مغلق', assertFails(A.doc('anything/x').set({ a: 1 })));
await env.cleanup();
console.log(fail ? '❌ فشل ' + fail : '✅ كل اختبارات القواعد نجحت');
process.exit(fail ? 1 : 0);
