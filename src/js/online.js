/* ===== كنوز — المنافسة: لوحة الأبطال (ترتيب العائلة + الترتيب العام) واللعب من جوالين برمز =====
   الخصوصية أولًا:
   - لا يظهر اسم الطفل الحقيقي أبدًا خارج الجهاز. في الترتيب العام يظهر لقب يختاره الطفل من قائمة جاهزة
     (حيوان + صفة + رقم) ورمز تعبيري، وتُخزَّن أرقامًا فقط، فلا يمكن كتابة أي نص حر.
   - لا شيء يعمل عبر الإنترنت قبل أن يفعّله ولي الأمر (بوابة الوالدين)، ويمكن إيقافه وحذف البيانات.
   - النجوم ⭐ هي الدرجات: كل درس وتحدٍّ ولعبة يضيف نجومًا، والترتيب حسب مجموعها. */
(function () {
  'use strict';
  const K = window.K, U = K.ui, AU = K.audio;
  const h = U.esc, $ = U.$, $$ = U.$$;
  const O = (K.online = {});
  const BOARD = 'konoz_board', WEEKS = 'konoz_weeks', ROOMS = 'konoz_rooms';
  const NOUNS = ['الأسد', 'النمر', 'الصقر', 'الدلفين', 'الفهد', 'الحصان', 'النسر', 'الفيل', 'البطريق', 'الباندا', 'الثعلب', 'الدب', 'السنجاب', 'الأرنب', 'الحوت', 'الطاووس', 'الهدهد', 'الجمل', 'الكنغر', 'الببغاء',
    'القرش', 'الغزال', 'العصفور', 'الكوكب', 'القمر', 'النجم', 'البرق', 'الصاروخ', 'المستكشف', 'الفارس'];
  const ADJ = ['الذكي', 'الشجاع', 'السريع', 'اللامع', 'المبدع', 'الهادئ', 'النشيط', 'الكريم', 'الصبور', 'المرح', 'القوي', 'اللطيف', 'الحكيم', 'المتألق', 'الطموح', 'الوفي', 'الماهر', 'البارع', 'المجتهد', 'الأمين',
    'الذهبي', 'الفضي', 'العجيب', 'المغامر', 'السعيد', 'النبيل', 'الباسل', 'الفطن', 'المثابر', 'الرائع'];
  const AV = ['🦁', '🐯', '🦅', '🐬', '🐆', '🐴', '🦉', '🐘', '🐧', '🐼', '🦊', '🐻', '🐿️', '🐰', '🐳', '🦚', '🐪', '🦘', '🦜', '🦈', '🦌', '🐦', '🪐', '🌙', '⭐', '⚡', '🚀', '🧭', '🏇', '🐢'];
  O.nick = (n) => n ? NOUNS[n.a % NOUNS.length] + ' ' + ADJ[n.b % ADJ.length] + ' ' + n.n : '';
  O.av = (n) => n ? AV[n.v % AV.length] : '🙂';
  const rnd = (k) => Math.floor(Math.random() * k);
  const newNick = () => ({ a: rnd(NOUNS.length), b: rnd(ADJ.length), n: 10 + rnd(90), v: rnd(AV.length) });
  const CL = () => K.cloud;
  const db = () => CL().db && CL().db();
  const ready = () => !!(CL().online() && CL().user && db());
  const FV = () => firebase.firestore.FieldValue;

  /* ---------- الدرجات ---------- */
  O.weekXp = function (p, now) { // نجوم هذا الأسبوع (من السبت)
    const wk = K.weekKey(now); let s = 0;
    Object.keys(p.log || {}).forEach((d) => { if (K.weekKey(new Date(d + 'T12:00:00').getTime()) === wk) s += (p.log[d].xp || 0); });
    return s;
  };

  /* ---------- نشر درجات الأطفال المشاركين في الترتيب العام ---------- */
  let pushT = null;
  const rowId = (p) => CL().user.uid + '_' + String(p.id).replace(/[^a-zA-Z0-9]/g, '').slice(0, 16);
  O.pushAll = function () {
    if (!ready()) return;
    const now = Date.now(), wk = K.weekKey(now);
    K.app.store.list().filter((p) => p.board && p.board.on).forEach((p) => {
      const n = p.board.nick, base = { a: n.a, b: n.b, n: n.n, v: n.v, lv: Math.min(50, K.levelInfo(p.xp || 0).n || 1), at: FV().serverTimestamp() };
      const xp = Math.min(1e7, Math.max(0, Math.floor(p.xp || 0))), wxp = Math.min(xp, O.weekXp(p, now));
      if (p.board.sent === xp && p.board.wk === wk && p.board.wsent === wxp) return;
      Promise.all([
        db().collection(BOARD).doc(rowId(p)).set(Object.assign({ xp: xp }, base)),
        db().collection(WEEKS).doc(wk).collection('rows').doc(rowId(p)).set(Object.assign({ xp: wxp }, base))
      ]).then(() => { p.board.sent = xp; p.board.wk = wk; p.board.wsent = wxp; }).catch(() => {});
    });
  };
  O.pushSoon = function () { clearTimeout(pushT); pushT = setTimeout(O.pushAll, 25000); };
  O.removeRow = function (p) {
    if (!ready()) return Promise.resolve();
    const wk = K.weekKey(Date.now());
    return Promise.all([db().collection(BOARD).doc(rowId(p)).delete(), db().collection(WEEKS).doc(wk).collection('rows').doc(rowId(p)).delete()]).catch(() => {});
  };
  O.removeAll = function () { return Promise.all(K.app.store.list().filter((p) => p.board && p.board.on).map((p) => O.removeRow(p))); };

  /* ---------- تفعيل المنافسة عبر الإنترنت (ولي الأمر) ---------- */
  O.enable = function (done) {
    U.parentGate('تفعيل المنافسة عبر الإنترنت: الترتيب العام واللعب من جوالين. يظهر للآخرين لقب مستعار ورمز ونجوم فقط — لا الاسم الحقيقي ولا العمر.', () => {
      const st = K.app.store; st.state.meta.online = true; st.state.meta.onlineAt = Date.now(); st.save();
      CL().boot && CL().boot(); U.toast('✅ تم التفعيل. جارٍ الاتصال…'); waitReady(done);
    });
  };
  function waitReady(done, tries) {
    tries = tries || 0;
    if (ready()) return done && done(true);
    if (tries > 40) { U.toast('تعذّر الاتصال بالإنترنت'); return done && done(false); }
    setTimeout(() => waitReady(done, tries + 1), 300);
  }
  const needOnline = (el, title, after) => {
    const st = K.app.store.state.meta;
    if (!navigator.onLine) { el.innerHTML = '<div class="pane center"><button class="btn back" id="bk">→ رجوع</button><h2>' + title + '</h2><p class="card">📶 هذه الميزة تحتاج اتصالًا بالإنترنت.</p></div>'; $('#bk', el).onclick = () => K.app.back(); return true; }
    if (st.online !== true) {
      el.innerHTML = '<div class="pane center"><button class="btn back" id="bk">→ رجوع</button><h2>' + title + '</h2>' + U.mascot('wow', 100) +
        '<div class="card"><p>هذه الميزة تعمل عبر الإنترنت، وتحتاج موافقة ولي الأمر مرة واحدة.</p><p class="muted small">🔒 لا يظهر اسم طفلك الحقيقي ولا عمره ولا صورته. يظهر فقط لقب مستعار يختاره من قائمة (مثل «الصقر الذكي 27») ونجومه.</p></div>' +
        '<button class="btn primary wide" id="en">👨‍👩‍👧 تفعيل (يحتاج ولي الأمر)</button></div>';
      $('#bk', el).onclick = () => K.app.back(); $('#en', el).onclick = () => O.enable((ok) => { if (ok) after(); });
      return true;
    }
    if (!ready()) { el.innerHTML = '<div class="pane center"><h2>' + title + '</h2><p class="card">⏳ جارٍ الاتصال…</p></div>'; CL().boot && CL().boot(); waitReady((ok) => { if (ok && el.isConnected) after(); else if (el.isConnected) { el.innerHTML = '<div class="pane center"><button class="btn back" id="bk">→ رجوع</button><p class="card">تعذّر الاتصال. تأكد من الإنترنت ثم حاول مجددًا.</p></div>'; $('#bk', el).onclick = () => K.app.back(); } }); return true; }
    return false;
  };

  /* ---------- اختيار اللقب ---------- */
  function pickNick(p, done) {
    let opts = [newNick(), newNick(), newNick()];
    const draw = (m) => {
      $('.nk', m).innerHTML = opts.map((n, i) => '<button class="btn ghost wide" data-n="' + i + '">' + O.av(n) + ' ' + h(O.nick(n)) + '</button>').join('');
      $$('[data-n]', m).forEach((b) => b.onclick = () => { m._close(); done(opts[+b.dataset.n]); });
    };
    U.modal('<h3>🎭 اختر لقبك في لوحة الأبطال</h3><p class="muted small">هذا ما يراه الآخرون بدل اسمك الحقيقي.</p><div class="nk"></div><button class="btn small" id="rr">🔄 ألقاب أخرى</button>', (m, close) => {
      m._close = close; draw(m); $('#rr', m).onclick = () => { opts = [newNick(), newNick(), newNick()]; draw(m); };
    });
  }

  /* ---------- لوحة الأبطال ---------- */
  const medal = (i) => ['🥇', '🥈', '🥉'][i] || '<span class="rk">' + (i + 1) + '</span>';
  K.app._S.board = function (el, prm) {
    const A = K.app, store = A.store, me = store.active(), now = Date.now();
    const tab = prm.tab || 'family';
    const head = '<div class="pane"><button class="btn back" id="bk">→ رجوع</button><h2>🏆 لوحة الأبطال</h2>' +
      '<p class="muted small">كل درس وتحدٍّ ولعبة تمنحك نجومًا ⭐ — والترتيب حسب النجوم.</p>' +
      '<div class="seg">' + [['family', '👨‍👩‍👧 العائلة'], ['week', '📅 هذا الأسبوع'], ['all', '🌍 كل الأوقات']].map((t) => '<button class="' + (tab === t[0] ? 'on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
    const wire = () => { $('#bk', el).onclick = () => A.back(); $$('[data-t]', el).forEach((b) => b.onclick = () => A.go('board', { tab: b.dataset.t }, true)); };
    if (tab === 'family') {
      const kids = store.list().slice().sort((a, b) => (b.xp || 0) - (a.xp || 0));
      const wk = kids.slice().sort((a, b) => O.weekXp(b, now) - O.weekXp(a, now));
      el.innerHTML = head + '<h3 class="h">كل الأوقات</h3><div class="lb">' + kids.map((k, i) => '<div class="lb-row' + (k.id === me.id ? ' me' : '') + '">' + medal(i) + '<span class="lb-n">' + h(k.avatar + ' ' + k.name) + '</span><b>' + (k.xp || 0) + ' ⭐</b></div>').join('') + '</div>' +
        '<h3 class="h">هذا الأسبوع</h3><div class="lb">' + wk.map((k, i) => '<div class="lb-row' + (k.id === me.id ? ' me' : '') + '">' + medal(i) + '<span class="lb-n">' + h(k.avatar + ' ' + k.name) + '</span><b>' + O.weekXp(k, now) + ' ⭐</b></div>').join('') + '</div>' +
        (kids.length < 2 ? '<p class="muted small center">أضف أخًا أو أختًا من «ملفي» لتتنافسوا، أو جرّب الترتيب العام 🌍</p>' : '') + '</div>';
      return wire();
    }
    const title = tab === 'week' ? '📅 أبطال هذا الأسبوع' : '🌍 أبطال كل الأوقات';
    if (needOnline(el, '🏆 لوحة الأبطال', () => A.go('board', prm, true))) return;
    const joined = me.board && me.board.on;
    el.innerHTML = head + '<div class="card center" id="mine"></div><h3 class="h">' + title + '</h3><div class="lb" id="lb"><p class="muted center">⏳ جارٍ التحميل…</p></div></div>';
    wire();
    const mine = $('#mine', el);
    if (!joined) {
      mine.innerHTML = '<p>لم تنضم للترتيب العام بعد.</p><button class="btn primary" id="join">🎭 انضم باسم مستعار</button>';
      $('#join', el).onclick = () => pickNick(me, (n) => { me.board = { on: true, nick: n }; store.save(); O.pushAll(); U.sfx('achieve'); setTimeout(() => A.go('board', prm, true), 1500); });
    } else {
      mine.innerHTML = '<b>' + O.av(me.board.nick) + ' ' + h(O.nick(me.board.nick)) + '</b><p class="small" id="myrank">⏳</p><button class="btn small ghost" id="leave">الخروج من الترتيب العام</button>';
      $('#leave', el).onclick = () => U.parentGate('إخراج ' + me.name + ' من الترتيب العام وحذف لقبه منه', () => { O.removeRow(me); me.board = { on: false }; store.save(); A.go('board', prm, true); });
    }
    const col = tab === 'week' ? db().collection(WEEKS).doc(K.weekKey(now)).collection('rows') : db().collection(BOARD);
    O.pushAll();
    col.orderBy('xp', 'desc').limit(50).get().then((qs) => {
      if (!el.isConnected) return;
      const myId = joined ? rowId(me) : '';
      const rows = qs.docs.map((d) => Object.assign({ id: d.id }, d.data())).filter((r) => r.xp > 0);
      $('#lb', el).innerHTML = rows.length ? rows.map((r, i) => '<div class="lb-row' + (r.id === myId ? ' me' : '') + '">' + medal(i) + '<span class="lb-n">' + O.av(r) + ' ' + h(O.nick(r)) + '</span><b>' + r.xp + ' ⭐</b></div>').join('')
        : '<p class="muted center">لا يوجد أبطال بعد — كن الأول! 🚀</p>';
      if (joined) {
        const myXp = tab === 'week' ? O.weekXp(me, now) : (me.xp || 0);
        const at = rows.findIndex((r) => r.id === myId);
        const show = (n) => { const r = $('#myrank', el); if (r) r.innerHTML = 'ترتيبك: <b>' + n + '</b> · ' + myXp + ' ⭐'; };
        if (at >= 0) show(at + 1);
        else { const r = $('#myrank', el); if (r) r.innerHTML = myXp + ' ⭐ · واصل لتدخل أول 50 بطلًا! 💪'; }
      }
    }).catch(() => { if (el.isConnected) $('#lb', el).innerHTML = '<p class="muted center">تعذّر تحميل الترتيب. حاول لاحقًا.</p>'; });
  };

  /* ---------- اللعب من جوالين: غرفة برمز من 4 أرقام ---------- */
  const VER = () => K.VERSION;
  const meNick = (p) => (p.board && p.board.nick) || p.netNick || (p.netNick = newNick());
  K.app._S.online = function (el, prm) {
    const A = K.app, store = A.store, me = store.active();
    const game = K.arena.games.find((g) => g.id === prm.g) || K.arena.games[0];
    if (needOnline(el, '📱📱 تحدٍّ من جوالين', () => A.go('online', prm, true))) return;
    const nk = meNick(me); store.save();
    el.innerHTML = '<div class="pane center"><button class="btn back" id="bk">→ رجوع</button><h2>📱📱 تحدٍّ من جوالين</h2><p class="tag">' + game.e + ' ' + h(game.t) + '</p>' +
      '<p class="muted small">تظهر لمنافسك باسم: <b>' + O.av(nk) + ' ' + h(O.nick(nk)) + '</b></p>' +
      '<div class="card"><h3>1️⃣ أنشئ غرفة</h3><p class="small">تحصل على رمز من 4 أرقام، وتعطيه لمنافسك.</p><button class="btn primary wide" id="mk">🔑 أنشئ رمزًا</button></div>' +
      '<div class="card"><h3>2️⃣ أو انضم برمز</h3><input id="code" class="code-in" inputmode="numeric" maxlength="4" placeholder="• • • •" dir="ltr" autocomplete="off"><button class="btn wide" id="jn">🚪 انضم</button></div></div>';
    $('#bk', el).onclick = () => A.back();
    $('#mk', el).onclick = () => create(0);
    const inp = $('#code', el); inp.oninput = () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 4); };
    $('#jn', el).onclick = () => join(inp.value);
    const lv = K.arena.lvlOf(me.age);
    function create(tries) {
      const code = String(1000 + rnd(9000)), ref = db().collection(ROOMS).doc(code), uid = CL().user.uid;
      db().runTransaction(async (tx) => {
        const d = await tx.get(ref);
        if (d.exists) { const at = d.data().at; if (at && Date.now() - at.toMillis() < 2 * 3600e3) throw new Error('busy'); }
        tx.set(ref, { h: uid, g: '', hn: { a: nk.a, b: nk.b, n: nk.n, v: nk.v }, gn: null, game: game.id, lv: lv, seed: rnd(1e9), ver: VER(), st: 'wait', sc: { h: 0, g: 0 }, rw: {}, at: FV().serverTimestamp() });
      }).then(() => A.go('netduel', { code: code, role: 'h', g: game.id }, true))
        .catch((e) => { if (e && e.message === 'busy' && tries < 6) return create(tries + 1); U.toast('تعذّر إنشاء الغرفة، حاول مجددًا'); });
    }
    function join(code) {
      if (!/^\d{4}$/.test(code)) return U.toast('اكتب الرمز المكوّن من 4 أرقام');
      const ref = db().collection(ROOMS).doc(code), uid = CL().user.uid;
      db().runTransaction(async (tx) => {
        const d = await tx.get(ref); if (!d.exists) throw new Error('none');
        const r = d.data(); if (r.h === uid) throw new Error('self'); if (r.g && r.g !== uid) throw new Error('full'); if (r.st !== 'wait') throw new Error('full');
        if (r.ver !== VER()) throw new Error('ver');
        tx.update(ref, { g: uid, gn: { a: nk.a, b: nk.b, n: nk.n, v: nk.v }, st: 'play', lv: Math.min(r.lv, lv) });
        return r.game;
      }).then((g) => A.go('netduel', { code: code, role: 'g', g: g }, true))
        .catch((e) => U.toast({ none: 'لا توجد غرفة بهذا الرمز', full: 'هذه الغرفة ممتلئة أو بدأت', self: 'هذه غرفتك! أعطِ الرمز لمنافسك', ver: 'حدّثوا التطبيق على الجهازين لنفس الإصدار' }[e && e.message] || 'تعذّر الانضمام'));
    }
  };

  // مولّد عشوائي ثابت: الجهازان يولّدان الجولة نفسها من البذرة نفسها
  function seeded(seed, fn) {
    const orig = Math.random; let a = seed >>> 0;
    Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    try { return fn(); } finally { Math.random = orig; }
  }

  K.app._S.netduel = function (el, prm) {
    const A = K.app, store = A.store, me = store.active();
    const game = K.arena.games.find((g) => g.id === prm.g), R = K.arena.ROUNDS;
    const ref = db().collection(ROOMS).doc(prm.code), mine = prm.role, other = mine === 'h' ? 'g' : 'h';
    let room = null, round = 0, q = null, shown = 0, frozen = false, timer = null, unsub = null, over = false, claimed = false;
    el.innerHTML = '<div class="arena solo net"><div class="ar-bar"><button class="ar-x" id="ax">✖</button><b>' + game.e + ' ' + h(game.t) + '</b><span id="ar-r"></span><button class="ar-say" id="as">🔊</button></div>' +
      '<div class="net-sc"><span id="s-me"></span><span id="s-op"></span></div><div class="ar-panel" data-p="0"></div></div>';
    const panel = $('.ar-panel', el);
    const leave = () => { over = true; clearTimeout(timer); if (unsub) unsub(); AU.stop(); };
    $('#ax', el).onclick = () => { if (!over) ref.update({ st: 'left' }).catch(() => {}); leave(); A.back(); };
    const speak = () => { if (q && A.settings().tts !== false) AU.play(q.say.map((s) => Object.assign({ pause: 250 }, s)), { force: true }); };
    $('#as', el).onclick = speak;
    const label = (who) => { const n = room[who + 'n']; return n ? O.av(n) + ' ' + O.nick(n) : '⏳'; };
    function scores() {
      $('#s-me', el).innerHTML = 'أنت: <b>' + (room.sc[mine] || 0) + '</b>';
      $('#s-op', el).innerHTML = h(label(other)) + ': <b>' + (room.sc[other] || 0) + '</b>';
    }
    function waitScreen() {
      panel.innerHTML = '<div class="center"><p>أعطِ هذا الرمز لمنافسك ليكتبه في جواله:</p><div class="room-code" dir="ltr">' + h(prm.code) + '</div><p class="muted small">⏳ ننتظر انضمام المنافس…</p>' +
        (navigator.share ? '<button class="btn small" id="sh">📤 أرسل الرمز</button>' : '') + '</div>';
      const sh = $('#sh', el); if (sh) sh.onclick = () => navigator.share({ text: 'تعال نلعب في كنوز! رمز الغرفة: ' + prm.code }).catch(() => {});
    }
    function startRound(n) {
      round = n; claimed = false; frozen = false; shown = n;
      q = seeded(room.seed + n * 7919, () => K.arena.gen[game.id](room.lv)); if (window.__KONOZ_EMU__) window.__netQ = { q: q, n: n };
      $('#ar-r', el).textContent = 'الجولة ' + n + ' من ' + R;
      panel.innerHTML = K.arena.panelHTML(q, h(label(mine))); panel.classList.remove('win', 'lose', 'frozen'); $('.ar-pts', panel).textContent = room.sc[mine] || 0;
      if (q.kind === 'choice') $$('.ar-opt', panel).forEach((b) => b.onclick = () => answer(q.opts[+b.dataset.i].ok, b));
      else { const built = []; $$('.ar-tile', panel).forEach((b) => b.onclick = () => {
        if (frozen || claimed || b.disabled) return;
        const t = q.tiles[+b.dataset.k]; if (t.v === q.target[built.length]) { built.push(t.v); b.disabled = true; b.classList.add('used'); U.sfx('select');
          $('.ar-built', panel).innerHTML = q.cards ? built.map((v) => '<span class="ar-chip">' + h(v) + '</span>').join('') : '<span class="ar-word">' + h(built.join('')) + '</span>';
          if (built.length === q.target.length) answer(true, null);
        } else answer(false, b); }); }
      clearTimeout(timer);
      if (mine === 'h') timer = setTimeout(() => claim('x'), 25000); // لا أحد أجاب: الجولة تنتهي
      if (A.settings().autoRead !== false || game.id === 'letter' || game.id === 'spell') setTimeout(speak, 250);
    }
    function claim(who) {
      const rnd0 = round;
      return db().runTransaction(async (tx) => {
        const d = await tx.get(ref); if (!d.exists) return false; const r = d.data();
        if (r.rw && r.rw[rnd0]) return false;
        const up = { ['rw.' + rnd0]: who }; if (who !== 'x') up['sc.' + who] = (r.sc[who] || 0) + 1;
        if (rnd0 >= R) up.st = 'end';
        tx.update(ref, up); return true;
      }).catch(() => false);
    }
    function answer(ok, btn) {
      if (frozen || claimed || over) return;
      if (ok) { claimed = true; if (btn) btn.classList.add('ok'); claim(mine); }
      else { U.sfx('wrong'); if (btn) { btn.classList.add('bad'); setTimeout(() => btn.classList.remove('bad'), 500); } frozen = true; panel.classList.add('frozen'); setTimeout(() => { frozen = false; panel.classList.remove('frozen'); }, 1200); }
    }
    function finish() {
      leave();
      const a = room.sc[mine] || 0, b = room.sc[other] || 0, w = a === b ? 0 : a > b ? 1 : -1, now = Date.now();
      const pts = K.rewards.award(me, 'aro:' + game.id + ':' + K.dayKey(now), w > 0 ? 25 : 12, now); store.save();
      U.sfx('gamewin'); if (w >= 0) U.confetti();
      el.innerHTML = '<div class="pane center"><div class="ar-final"><span>' + h(label(other)) + '<b>' + b + '</b></span><span>' + h(label(mine)) + ' (أنت)<b>' + a + '</b></span></div>' +
        (w > 0 ? '<h2>🏆 فزت! أحسنت</h2>' : w < 0 ? '<h2>💪 فاز منافسك هذه المرة</h2><p>حاول مرة أخرى، أنت تتحسن!</p>' : '<h2>🤝 تعادل! كلاكما بطل</h2>') +
        (pts ? '<div class="reward-box">+' + pts + ' ⭐</div>' : '<p class="muted small">مكافأة التحدي مرة كل يوم لكل لعبة.</p>') +
        '<div class="row"><button class="btn primary" id="again">🔁 تحدٍّ جديد</button><button class="btn ghost" id="out">رجوع</button></div></div>';
      $('#again', el).onclick = () => A.go('online', { g: game.id }, true); $('#out', el).onclick = () => A.back();
      if (mine === 'h') setTimeout(() => ref.delete().catch(() => {}), 8000);
    }
    unsub = ref.onSnapshot((d) => {
      if (over || !el.isConnected) { if (unsub) unsub(); return; }
      if (!d.exists) { leave(); panel.innerHTML = '<p class="card center">انتهت الغرفة.</p>'; return; }
      room = d.data(); scores();
      if (room.st === 'left') { leave(); panel.innerHTML = '<div class="center"><p class="card">🚪 غادر المنافس اللعبة.</p><button class="btn" id="out">رجوع</button></div>'; $('#out', el).onclick = () => A.back(); if (mine === 'h') ref.delete().catch(() => {}); return; }
      if (room.st === 'wait') return waitScreen();
      if (!shown) { U.sfx('achieve'); U.toast('⚔️ بدأ التحدي مع ' + label(other)); return startRound(1); }
      const res = room.rw && room.rw[round];
      if (res && claimed !== 'done') {
        claimed = 'done'; clearTimeout(timer); AU.stop();
        if (res === mine) { U.sfx('correct'); panel.classList.add('win'); }
        else if (res === other) { panel.classList.add('lose'); U.toast('⚡ سبقك ' + label(other)); }
        else { const good = q.kind === 'choice' && $$('.ar-opt', panel).find((b) => q.opts[+b.dataset.i].ok); if (good) good.classList.add('ok'); }
        $('.ar-pts', panel).textContent = room.sc[mine] || 0;
        setTimeout(() => { if (over) return; if (round >= R || room.st === 'end') finish(); else startRound(round + 1); }, 1400);
      }
    }, () => { if (!over) U.toast('انقطع الاتصال'); });
  };
})();
