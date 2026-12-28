/* كنوز — وحدة الأسرة (0.7)
   1) K.family.tafsirHTML(n): قسم «معاني السورة» القابل للطي (يُدرج داخل شاشة السورة).
   2) K.app._S.hifz: «خطتي للحفظ» — مقاطع صغيرة: استمع ← ردّد ← اختبر نفسك ← أتقنت، ومراجعة متباعدة 1/3/7/14/30 يومًا.
   3) K.app._S.parent: «ركن ولي الأمر» — تقدّم كل طفل وقوته وضعفه ومراجعاته ووقته وحفظه، واقتراحات، برسوم SVG.
   مبادئ: التلاوة بشرية فقط من audio/quran (لا نطق آلي للقرآن أبدًا)، والكلمات القرآنية تُعرض ولا تُقرأ بالصوت الآلي.
   الخصوصية: كل الحسابات على الجهاز، ولا يُرسل أي شيء إلى أي خادم. */
(function () {
  const U = K.ui, h = U.esc, $ = U.$, $$ = U.$$;
  const C = K.content, T = (C && C.familyText) || {};
  const F = (K.family = K.family || {});
  const DAY = 86400000;
  const now = () => Date.now();
  const A = () => K.app;
  const save = () => K.app.store.save();
  const arNum = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const pad3 = (n) => String(n).padStart(3, '0');
  const akey = (s, a) => pad3(s) + pad3(a);
  const QKEYS = { 1: 'surah-fatiha', 108: 'surah-kawthar', 112: 'surah-ikhlas', 113: 'surah-falaq', 114: 'surah-nas' }; // مطابقة لـ QKEYS في app.js
  const qKey = (n) => QKEYS[n] || 'surah-' + n;
  F.qKey = qKey;
  const reduced = () => !(K.app.settings() || {}).motion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const back = () => '<button class="btn back" data-fam="back">→ رجوع</button>';
  /* فقاعة سراج بصوت الراوي: النص مكتوب حرفيًا في src/content/family.js فيُسجَّل مسبقًا */
  const bubble = (t, mood) => '<div class="guide">' + U.mascot(mood || 'happy', 60) + '<div class="bubble">' + h(t) +
    ' <button class="speak" data-say="' + h(t) + '" aria-label="استمع">🔊</button></div></div>';
  function autoRead(el) {
    const s = K.app.settings(); if (!s || !s.autoRead || s.tts === false) return;
    const b = $('.bubble [data-say]', el); if (!b) return;
    setTimeout(() => { if (b.isConnected && !Rec.audio) K.audio.play([{ text: b.dataset.say, el: b.parentElement }]); }, 450);
  }
  function badges(p) { // مثل checkBadges في app.js (غير مُصدَّرة): نمنح الأوسمة المستحقة بعد تأكيد الحفظ
    if (!C.badges || !K.app.helpers) return;
    p.badges = p.badges || {}; const hp = K.app.helpers(p);
    C.badges.forEach((b, i) => { try { if (!p.badges[b.id] && b.test(p, hp)) { p.badges[b.id] = now(); setTimeout(() => { U.toast('🏅 وسام جديد: ' + b.t + ' ' + b.e); U.sfx('badge'); }, 1600 + i * 300); } } catch (e) {} });
  }

  /* ================= السور المتاحة (نص + تلاوة بشرية كاملة) ================= */
  F.surahs = function () {
    const QT = K.quranText, files = (K.audio.quran && K.audio.quran.files) || {};
    if (!QT || !QT.surahs) return [];
    return (QT.order || Object.keys(QT.surahs)).map((n) => {
      const S2 = QT.surahs[n]; if (!S2) return null;
      for (let a = 1; a <= S2.ayat.length; a++) if (!files[akey(n, a)]) return null;
      return { n: +n, name: S2.name, ayat: S2.ayat };
    }).filter(Boolean);
  };
  const surahOf = (n) => F.surahs().find((x) => x.n === +n) || null;
  /* تقسيم السورة إلى مقاطع من 2–3 آيات (آيتان إن كانت الآيات طويلة)، بأحجام متقاربة بلا مقطع يتيم */
  F.segments = function (x) {
    const n = x.ayat.length; if (!n) return [];
    const avg = x.ayat.join('').length / n, size = avg > 90 ? 2 : 3;
    const c = Math.ceil(n / size), base = Math.floor(n / c), extra = n % c, out = [];
    let a = 1; for (let i = 0; i < c; i++) { const len = base + (i < extra ? 1 : 0); out.push([a, a + len - 1]); a += len; }
    return out;
  };
  /* بيانات الخطة: p.hifz = { goal, done: {سورة: [أرقام الآيات 1..]}, reviewAt: {سورة: وقت}, box: {سورة: 1..5}, step: {s, seg, k} } */
  function H(p) {
    const z = p.hifz || (p.hifz = {});
    if (z.goal === undefined) z.goal = null; z.done = z.done || {}; z.reviewAt = z.reviewAt || {}; z.box = z.box || {}; if (z.step === undefined) z.step = null;
    return z;
  }
  F.hifzData = H;
  const doneSet = (p, s) => new Set(H(p).done[s] || []);
  const selfDone = (p, x) => { const d = doneSet(p, x.n); return x.ayat.every((t, i) => d.has(i + 1)); };
  const confirmed = (p, n) => !!(p.confirmed && p.confirmed[qKey(n)]);
  const memorized = (p, x) => confirmed(p, x.n) || selfDone(p, x);
  const segDone = (p, x, sg) => { const d = doneSet(p, x.n); for (let a = sg[0]; a <= sg[1]; a++) if (!d.has(a)) return false; return true; };
  const ivl = () => (K.config.intervals || [1, 3, 7, 14, 30]);
  /* كل سورة محفوظة (بالخطة أو بتأكيد الأسرة السابق) تدخل جدول المراجعة المتباعدة */
  function ensureSchedule(p, list) {
    const z = H(p); let ch = false;
    list.forEach((x) => { if (memorized(p, x) && !z.reviewAt[x.n]) { const at = (confirmed(p, x.n) && p.confirmed[qKey(x.n)].at) || now(); z.reviewAt[x.n] = at + ivl()[0] * DAY; z.box[x.n] = 1; ch = true; } });
    if (ch) save();
  }
  F.dueReviews = function (p, t, list) {
    list = list || F.surahs(); const z = H(p); t = t || now();
    return list.filter((x) => memorized(p, x) && z.reviewAt[x.n] && z.reviewAt[x.n] <= t);
  };
  function reviewResult(p, n, good) {
    const z = H(p), b = z.box[n] || 1, I = ivl();
    if (good) { z.box[n] = Math.min(b + 1, I.length); z.reviewAt[n] = now() + I[Math.min(b, I.length - 1)] * DAY; }
    else { z.box[n] = 1; z.reviewAt[n] = now() + I[0] * DAY; }
  }
  F.hifzSummary = function (p) { // يستخدمه ركن ولي الأمر
    const list = F.surahs(), z = H(p), t = now();
    const mem = list.filter((x) => memorized(p, x));
    const ayat = list.reduce((a, x) => a + (memorized(p, x) ? x.ayat.length : doneSet(p, x.n).size), 0);
    const goal = z.goal ? list.find((x) => x.n === z.goal) : null;
    return { list, mem, ayat, goal, goalDone: goal ? doneSet(p, goal.n).size : 0,
      confirmedN: list.filter((x) => confirmed(p, x.n)).length, waiting: list.filter((x) => selfDone(p, x) && !confirmed(p, x.n)),
      due: F.dueReviews(p, t, list), next: mem.filter((x) => z.reviewAt[x.n] > t).sort((a, b) => z.reviewAt[a.n] - z.reviewAt[b.n])[0] || null, reviewAt: z.reviewAt };
  };

  /* ================= مشغّل التلاوة البشرية (ملفات آية بآية من audio/quran/manifest.json) ================= */
  const Rec = { audio: null, token: 0, onStop: null, owner: null };
  function recStop() {
    Rec.token++;
    if (Rec.audio) { Rec.audio = null; K.audio.qStop(); }
    if (Rec.onStop) { const f = Rec.onStop; Rec.onStop = null; try { f(); } catch (e) {} }
  }
  F.stopRecitation = recStop;
  // 0.7.2: مشغّل التلاوة الموحّد (تحميل مسبق للآيات التالية، بلا انتظار برمجي)
  const playFile = (file, my, next) => { if (my !== Rec.token) return Promise.resolve(false); Rec.audio = true;
    return K.audio.qPlay(file, next, () => my === Rec.token).then((ok) => { if (!ok && my === Rec.token) U.toast('تعذّر تشغيل التلاوة'); return ok; }); };
  const wait = (ms, my) => new Promise((r) => setTimeout(() => r(my === Rec.token), ms));
  /* opts: { rep: 1|3|5, echo: وقت للترديد بعد كل آية, basmala: تُتلى البسملة قبل أول آية, onAyah(a), onStop() } */
  async function recite(n, from, to, opts) {
    opts = opts || {}; const files = (K.audio.quran && K.audio.quran.files) || {};
    K.audio.stop(); recStop(); const my = ++Rec.token; K.audio._ext = recStop; Rec.onStop = opts.onStop || null; Rec.owner = opts.owner || null;
    if (opts.basmala && n !== 1 && n !== 9 && files['001001']) { if (opts.onAyah) opts.onAyah(0); if (!(await playFile(files['001001'], my, [files[akey(n, from)]]))) return; }
    for (let a = from; a <= to; a++) {
      for (let r = 0; r < (opts.rep || 1); r++) {
        if (opts.onAyah) opts.onAyah(a);
        const nx = (opts.rep || 1) > 1 && r < (opts.rep || 1) - 1 ? [files[akey(n, a)]] : [a + 1, a + 2].filter((b) => b <= to).map((b) => files[akey(n, b)]);
        const t0 = Date.now(); if (!(await playFile(files[akey(n, a)], my, nx)) || my !== Rec.token) return;
        if (opts.echo && !(await wait(Math.min(12000, (Date.now() - t0) * 1.1 + 600), my))) return; // وقت الترديد فقط عند طلبه
      }
    }
    if (my === Rec.token) { if (K.audio._ext === recStop) K.audio._ext = null; recStop(); }
  }
  function guardLeave(el) { // إيقاف التلاوة عند مغادرة الشاشة أو إخفاء التطبيق
    const root = el.firstElementChild;
    const vis = () => { if (document.hidden && Rec.owner === root) recStop(); };
    document.addEventListener('visibilitychange', vis);
    const w = setInterval(() => { if (!root || !root.isConnected) { clearInterval(w); document.removeEventListener('visibilitychange', vis); if (Rec.owner === root) recStop(); } }, 700);
    return root;
  }
  const mushaf = (x, a1, a2, hide) => '<div class="mushaf fam-mushaf' + (hide ? ' hide' : '') + '">' +
    (a1 === 1 && x.n !== 1 && x.n !== 9 ? '<p class="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>' : '') +
    x.ayat.slice(a1 - 1, a2).map((t, i) => { const a = a1 + i; return '<span class="ayah" data-a="' + a + '"><span class="full">' + h(t) + '</span><span class="hint">' + h(t.split(' ')[0]) + ' …</span> <i class="am">﴿' + arNum(a) + '﴾</i></span> '; }).join('') + '</div>';
  const repSeg = (rep) => '<div class="seg fam-rep" role="group" aria-label="عدد التكرار">' + [1, 3, 5].map((r) => '<button data-rep="' + r + '" class="' + (rep === r ? 'on' : '') + '">' + (r === 1 ? 'مرة' : r + ' مرات') + '</button>').join('') + '</div>';

  /* ================= 1) معاني السورة ================= */
  F.tafsirHTML = function (n) {
    const t = K.quranTafsir && K.quranTafsir[+n]; if (!t) return '';
    const r = (x) => '<span class="fam-r">' + h(x) + '</span>';
    const meta = K.quranTafsirMeta || {}; const pending = meta.review !== 'approved';
    return '<details class="card fam-taf" data-fam-taf-n="' + (+n) + '"><summary><span>📖 معاني السورة</span><i aria-hidden="true">⌄</i></summary>' +
      '<div class="fam-taf-b"><button class="btn speak-btn fam-taf-play" data-fam-taf="1">🔊 استمع إلى المعاني</button>' +
      '<h4>' + r(T.tafAbout || 'عن السورة') + '</h4><p>' + r(t.about) + '</p>' +
      (t.meaning && t.meaning.length ? '<h4>' + r(T.tafMeaning || 'معنى السورة') + '</h4><ol class="fam-taf-m">' + t.meaning.map((x) => '<li>' + r(x) + '</li>').join('') + '</ol>' : '') +
      (t.lessons && t.lessons.length ? '<h4>' + r(T.tafLessons || 'ماذا نتعلم من السورة؟') + '</h4><ul class="fam-taf-l">' + t.lessons.map((x) => '<li>' + r(x) + '</li>').join('') + '</ul>' : '') +
      (t.words && t.words.length ? '<h4>' + r(T.tafWords || 'معاني الكلمات') + '</h4><dl class="fam-taf-w">' + t.words.map((w) => '<div><dt class="fam-qw">' + h(w[0]) + '</dt><dd>' + r(w[1]) + '</dd></div>').join('') + '</dl>' +
        '<p class="muted tiny">الكلمات القرآنية تُعرض فقط ولا تُقرأ بالصوت الآلي؛ استمع إليها في التلاوة.</p>' : '') +
      (pending ? '<div class="review-tag fam-taf-tag">🟡 تفسير مبسّط قيد المراجعة الشرعية — المصادر: التفسير الميسر، تفسير السعدي</div>' : '<p class="muted tiny">المصادر: التفسير الميسر، تفسير السعدي</p>') +
      '</div></details>';
  };
  /* زر 🔊 يعمل أينما أُدرج القسم (تفويض أحداث): يقرأ العناوين والمعاني والدروس ومعاني الكلمات فقط، لا الكلمات القرآنية */
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-fam-taf]'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.on) { K.audio.stop(); return; }
    recStop(); b.dataset.on = '1';
    const box = b.closest('.fam-taf'); const items = $$('.fam-r', box).map((sp) => ({ text: sp.textContent, el: sp.closest('li, dd, h4, p') || sp, pause: 450 }));
    b.textContent = '⏹️ إيقاف';
    const reset = () => { delete b.dataset.on; b.textContent = '🔊 استمع إلى المعاني'; };
    K.audio.play(items, { force: true, onDone: reset });
    const off = K.audio.onState((st) => { if (!b.isConnected) return off(); if (!st.speaking) { reset(); off(); } });
  }, true);

  /* ================= 2) خطتي للحفظ ================= */
  const STEPS = [['🎧', 'استمع'], ['🗣️', 'ردّد'], ['🙈', 'اختبر نفسك'], ['⭐', 'أتقنت']];
  K.app._S.hifz = function (el, prm) {
    const p = K.app.store.active(); if (!p) return K.app.home();
    const list = F.surahs(); H(p); ensureSchedule(p, list);
    const v = prm.v || 'main';
    if (v === 'pick') return pickView(el, p, list, prm);
    if (v === 'seg') return segView(el, p, list, prm);
    if (v === 'review') return reviewView(el, p, list, prm);
    if (v === 'done') return doneView(el, p, list, prm);
    return mainView(el, p, list);
  };
  function wireCommon(el) {
    $$('[data-fam=back]', el).forEach((b) => b.onclick = () => { recStop(); K.app.back(); });
    $$('[data-hz]', el).forEach((b) => b.onclick = () => { recStop(); K.app.go('hifz', JSON.parse(b.dataset.hz)); });
  }
  const hz = (o) => 'data-hz="' + h(JSON.stringify(o)) + '"';
  const rel = (t) => { const d = Math.round((t - now()) / DAY); return d <= 0 ? 'اليوم' : d === 1 ? 'غدًا' : d === 2 ? 'بعد يومين' : 'بعد ' + d + (d <= 10 ? ' أيام' : ' يومًا'); };

  function mainView(el, p, list) {
    const z = H(p), goal = z.goal ? list.find((x) => x.n === z.goal) : null, due = F.dueReviews(p, now(), list);
    const mem = list.filter((x) => memorized(p, x)), ayatN = list.reduce((a, x) => a + (memorized(p, x) ? x.ayat.length : doneSet(p, x.n).size), 0);
    let html = '<div class="pane fam" data-fam-screen="hifz">' + back() + '<div class="q-hero"><span>🎯</span><div><h2>خطتي للحفظ</h2><small>مقطع صغير كل يوم، ومراجعة حتى لا ننسى</small></div></div>' + bubble(T.hifzIntro) +
      '<div class="fam-stats"><span><b>' + arNum(mem.length) + '</b><small>سور محفوظة</small></span><span><b>' + arNum(ayatN) + '</b><small>آية حفظتها</small></span><span><b>' + arNum(due.length) + '</b><small>للمراجعة اليوم</small></span></div>';
    if (!list.length) html += '<p class="muted center">⏳ التلاوات تُجهَّز الآن. عُد بعد قليل وأنت متصل بالإنترنت.</p>';
    if (due.length) html += '<h3 class="h">🔁 ' + h(T.reviewToday || 'سور للمراجعة اليوم') + '</h3><div class="fam-list">' + due.map((x) => '<button class="fam-item due" ' + hz({ v: 'review', s: x.n }) + '><span class="q-num">' + arNum(x.n) + '</span><span><b>سورة ' + h(x.name) + '</b><small>حان موعد مراجعتها</small></span><span class="go">←</span></button>').join('') + '</div>';
    if (goal) {
      const segs = F.segments(goal), d = doneSet(p, goal.n), pct = Math.round((100 * d.size) / goal.ayat.length);
      const nextI = segs.findIndex((sg) => !segDone(p, goal, sg));
      html += '<div class="card fam-goal"><div class="fam-goal-h"><span class="q-num big">' + arNum(goal.n) + '</span><div><small>هدفي الآن</small><b>سورة ' + h(goal.name) + '</b><small>' + arNum(d.size) + ' من ' + arNum(goal.ayat.length) + ' آيات · ' + arNum(segs.length) + ' مقاطع</small></div></div>' +
        '<div class="progress big"><i style="width:' + pct + '%"></i></div>' +
        '<div class="fam-segs">' + segs.map((sg, i) => { const ok = segDone(p, goal, sg); return '<button class="fam-sg' + (ok ? ' ok' : i === nextI ? ' now' : '') + '" ' + hz({ v: 'seg', s: goal.n, seg: i }) + ' aria-label="المقطع ' + (i + 1) + '"><b>' + (ok ? '✓' : arNum(i + 1)) + '</b><small>' + arNum(sg[0]) + (sg[1] > sg[0] ? '–' + arNum(sg[1]) : '') + '</small></button>'; }).join('') + '</div>' +
        (nextI >= 0 ? '<button class="btn primary wide" ' + hz({ v: 'seg', s: goal.n, seg: nextI }) + '>▶️ ' + (d.size ? 'واصل' : 'ابدأ') + ': المقطع ' + arNum(nextI + 1) + '</button>'
          : '<button class="btn primary wide" ' + hz({ v: 'done', s: goal.n }) + '>🏅 أتممت السورة! ' + (confirmed(p, goal.n) ? 'أكدتها الأسرة' : 'اطلب تأكيد الأسرة') + '</button>') +
        '<button class="btn ghost wide" ' + hz({ v: 'pick', from: 'main' }) + '>🔄 غيّر السورة الهدف</button>' + F.tafsirHTML(goal.n) + '</div>';
    } else if (list.length) html += '<div class="card fam-goal center"><p><b>لم تختر سورة بعد</b></p><button class="btn primary wide" ' + hz({ v: 'pick', from: 'main' }) + '>🎯 اختر سورة لأحفظها</button></div>';
    if (mem.length) {
      html += '<h3 class="h">🏅 سوري المحفوظة</h3><div class="fam-list">' + mem.map((x) => {
        const c = confirmed(p, x.n), at = z.reviewAt[x.n];
        return '<div class="fam-item fam-mem"><span class="q-num">' + arNum(x.n) + '</span><span><b>سورة ' + h(x.name) + '</b><small>' + (c ? '🏅 أكدتها الأسرة' : '⏳ بانتظار تأكيد الأسرة') + (at ? ' · المراجعة ' + rel(at) : '') + '</small></span>' +
          (c ? '<button class="btn small ghost" ' + hz({ v: 'review', s: x.n }) + '>🔁 راجع</button>' : '<button class="btn small" data-conf="' + x.n + '">👨‍👩‍👧 تأكيد</button>') + '</div>';
      }).join('') + '</div>';
    }
    el.innerHTML = html + '</div>';
    wireCommon(el);
    $$('[data-conf]', el).forEach((b) => b.onclick = () => confirmMemo(p, list.find((x) => x.n === +b.dataset.conf), () => K.app.go('hifz', {}, true)));
    autoRead(el);
  }
  function confirmMemo(p, x, then) {
    U.parentGate('تأكيد: ' + p.name + ' يحفظ سورة ' + x.name + ' حفظًا صحيحًا', () => {
      recStop();
      const pts = K.rewards.confirm ? K.rewards.confirm(p, qKey(x.n), 'حفظ سورة ' + x.name, now()) : 0;
      if (!K.rewards.confirm) { p.confirmed[qKey(x.n)] = { at: now(), label: 'حفظ سورة ' + x.name }; }
      const z = H(p); if (!z.reviewAt[x.n]) { z.reviewAt[x.n] = now() + ivl()[0] * DAY; z.box[x.n] = 1; }
      badges(p); save(); U.sfx('achieve'); U.confetti();
      U.toast('🏅 ما شاء الله! حفظ سورة ' + x.name + (pts ? ' +' + pts + ' ⭐' : ''));
      if (then) then();
    });
  }

  function pickView(el, p, list, prm) {
    const z = H(p);
    el.innerHTML = '<div class="pane fam" data-fam-screen="hifz">' + back() + '<h2>🎯 اختر سورتك</h2>' + bubble(T.hifzPick) +
      '<div class="fam-list">' + list.map((x) => {
        const m = memorized(p, x), d = doneSet(p, x.n).size, pct = Math.round((100 * d) / x.ayat.length);
        return '<button class="fam-item' + (z.goal === x.n ? ' cur' : '') + (m ? ' okk' : '') + '" data-pick="' + x.n + '"><span class="q-num">' + arNum(x.n) + '</span><span><b>سورة ' + h(x.name) + '</b><small>' + arNum(x.ayat.length) + ' آيات' + (m ? ' · محفوظة' : d ? ' · ' + arNum(pct) + '٪' : '') + (z.goal === x.n ? ' · هدفي الآن' : '') + '</small></span><span class="q-st">' + (confirmed(p, x.n) ? '🏅' : m ? '✅' : z.goal === x.n ? '🎯' : d ? '🌱' : '◯') + '</span></button>';
      }).join('') + '</div></div>';
    wireCommon(el);
    $$('[data-pick]', el).forEach((b) => b.onclick = () => {
      const n = +b.dataset.pick; z.goal = n; const x = list.find((y) => y.n === n); const segs = F.segments(x);
      const i = Math.max(0, segs.findIndex((sg) => !segDone(p, x, sg)));
      z.step = { s: n, seg: i, k: 0 }; save(); U.sfx('select');
      if (prm.from === 'main') K.app.back(); else K.app.go('hifz', {}, true); // نعود إلى الخطة (يُعاد رسمها بالهدف الجديد)
    });
    autoRead(el);
  }

  function segView(el, p, list, prm) {
    const x = list.find((y) => y.n === +prm.s); if (!x) return K.app.go('hifz', {}, true);
    const z = H(p), segs = F.segments(x), si = Math.min(Math.max(0, +prm.seg || 0), segs.length - 1), sg = segs[si];
    if (z.goal !== x.n) z.goal = x.n;
    let k = prm.k != null ? +prm.k : (z.step && z.step.s === x.n && z.step.seg === si ? z.step.k : 0);
    const st = { rep: prm.rep || 1, shown: {} };
    const draw = () => {
      z.step = { s: x.n, seg: si, k: k }; save();
      const instr = [T.stepListen, T.stepRepeat, T.stepTest, T.stepMaster][k];
      el.innerHTML = '<div class="pane fam" data-fam-screen="hifz">' + back() +
        '<div class="fam-seg-h"><b>سورة ' + h(x.name) + '</b><small>المقطع ' + arNum(si + 1) + ' من ' + arNum(segs.length) + ' · الآيات ' + arNum(sg[0]) + (sg[1] > sg[0] ? '–' + arNum(sg[1]) : '') + '</small></div>' +
        '<ol class="fam-steps">' + STEPS.map((s2, i) => '<li><button class="' + (i === k ? 'on' : i < k ? 'ok' : '') + '" data-k="' + i + '"><span>' + (i < k ? '✓' : s2[0]) + '</span><small>' + s2[1] + '</small></button></li>').join('') + '</ol>' +
        bubble(instr, k === 3 ? 'wow' : 'happy') + mushaf(x, sg[0], sg[1], k === 2) +
        '<div class="card fam-ctrl">' + ctrlHTML() + '</div>' +
        '<p class="muted tiny center">🎙️ ' + h((K.audio.quran && K.audio.quran.name) || '') + ' — التلاوة تسجيل بشري، ولا يُقرأ القرآن هنا بصوت آلي.</p></div>';
      wireCommon(el); owner = guardLeave(el); wireStep();
      autoRead(el);
    };
    let owner = null;
    const ctrlHTML = () => {
      if (k === 0) return repSeg(st.rep) + '<button class="btn primary wide" data-play="listen">▶️ استمع للمقطع</button><button class="btn ghost wide" data-k="1">التالي: ردّد ←</button>';
      if (k === 1) return repSeg(st.rep) + '<button class="btn primary wide" data-play="echo">🗣️ ابدأ الترديد</button><button class="btn ghost wide" data-k="2">التالي: اختبر نفسك ←</button>';
      if (k === 2) return '<button class="btn wide" data-reveal="all">👁️ أظهر كل الآيات</button><button class="btn ghost wide" data-play="check">🎧 استمع لأتأكد</button><button class="btn primary wide" data-k="3">قرأتها من حفظي ←</button>';
      return '<button class="btn primary huge" data-master="1">⭐ أتقنت هذا المقطع</button><button class="btn ghost wide" data-k="0">🔁 أحتاج أن أستمع مرة أخرى</button>';
    };
    const mark = (a) => $$('.fam-mushaf .ayah', el).forEach((s2) => s2.classList.toggle('on', +s2.dataset.a === a));
    const playBtnReset = () => { $$('[data-play]', el).forEach((b) => { b.textContent = { listen: '▶️ استمع للمقطع', echo: '🗣️ ابدأ الترديد', check: '🎧 استمع لأتأكد' }[b.dataset.play]; }); mark(0); };
    function wireStep() {
      $$('[data-k]', el).forEach((b) => b.onclick = () => { recStop(); K.audio.stop(); k = +b.dataset.k; st.shown = {}; draw(); });
      $$('[data-rep]', el).forEach((b) => b.onclick = () => { st.rep = +b.dataset.rep; $$('[data-rep]', el).forEach((y) => y.classList.toggle('on', y === b)); });
      $$('[data-play]', el).forEach((b) => b.onclick = () => {
        if (Rec.audio) { recStop(); return; }
        const mode = b.dataset.play; b.textContent = '⏹️ إيقاف';
        const scroll = (a) => { mark(a); const on = el.querySelector('.fam-mushaf .ayah.on'); if (on && on.scrollIntoView) try { on.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {} };
        recite(x.n, sg[0], sg[1], { rep: mode === 'check' ? 1 : st.rep, echo: mode === 'echo', basmala: mode === 'listen' && sg[0] === 1, onAyah: scroll, onStop: playBtnReset, owner: owner });
      });
      $$('.fam-mushaf .ayah', el).forEach((s2) => s2.onclick = () => {
        const a = +s2.dataset.a;
        if (k === 2) { s2.classList.toggle('fam-show'); return; }
        recite(x.n, a, a, { rep: 1, onAyah: mark, onStop: playBtnReset, owner: owner });
      });
      const rv = $('[data-reveal]', el); if (rv) rv.onclick = () => { const all = $$('.fam-mushaf .ayah', el); const any = all.some((s2) => !s2.classList.contains('fam-show')); all.forEach((s2) => s2.classList.toggle('fam-show', any)); rv.textContent = any ? '🙈 أخفِ الآيات' : '👁️ أظهر كل الآيات'; };
      const ms = $('[data-master]', el); if (ms) ms.onclick = () => {
        recStop(); const d = doneSet(p, x.n); for (let a = sg[0]; a <= sg[1]; a++) d.add(a);
        z.done[x.n] = Array.from(d).sort((a, b) => a - b);
        const pts = K.rewards.award(p, 'hz:' + x.n + ':' + sg[0] + '-' + sg[1], 10, now());
        const nextI = segs.findIndex((s3) => !segDone(p, x, s3));
        U.sfx('correct'); if (!reduced()) U.confetti();
        if (nextI < 0) { // اكتملت السورة: تبدأ المراجعة المتباعدة
          if (!z.reviewAt[x.n]) { z.reviewAt[x.n] = now() + ivl()[0] * DAY; z.box[x.n] = 1; }
          z.step = null; save(); return K.app.go('hifz', { v: 'done', s: x.n }, true);
        }
        z.step = { s: x.n, seg: nextI, k: 0 }; save();
        U.toast('⭐ أتقنت المقطع ' + arNum(si + 1) + (pts ? ' +' + pts : ''));
        K.audio.play([{ text: T.segDone }], { force: true });
        setTimeout(() => { if (el.isConnected) K.app.go('hifz', { v: 'seg', s: x.n, seg: nextI, k: 0 }, true); }, 1200);
      };
    }
    draw();
  }

  function reviewView(el, p, list, prm) {
    const x = list.find((y) => y.n === +prm.s); if (!x) return K.app.go('hifz', {}, true);
    el.innerHTML = '<div class="pane fam" data-fam-screen="hifz">' + back() + '<div class="fam-seg-h"><b>🔁 مراجعة سورة ' + h(x.name) + '</b><small>' + arNum(x.ayat.length) + ' آيات</small></div>' + bubble(T.reviewIntro) +
      mushaf(x, 1, x.ayat.length, true) +
      '<div class="card fam-ctrl"><button class="btn wide" data-reveal="all">👁️ أظهر كل الآيات</button><button class="btn ghost wide" data-play="1">🎧 استمع للسورة</button>' +
      '<div class="grid two"><button class="btn primary" data-res="good">✅ راجعتها جيدًا</button><button class="btn ghost" data-res="again">🔁 أحتاج تكرارًا</button></div></div>' +
      '<p class="muted tiny center">اضغط على أي آية لتظهرها. 🎙️ ' + h((K.audio.quran && K.audio.quran.name) || '') + '</p></div>';
    wireCommon(el); const owner = guardLeave(el);
    const mark = (a) => $$('.fam-mushaf .ayah', el).forEach((s2) => s2.classList.toggle('on', +s2.dataset.a === a));
    const pb = $('[data-play]', el);
    pb.onclick = () => { if (Rec.audio) { recStop(); return; } pb.textContent = '⏹️ إيقاف'; recite(x.n, 1, x.ayat.length, { rep: 1, basmala: true, onAyah: (a) => { mark(a); const on = el.querySelector('.ayah.on'); if (on) on.classList.add('fam-show'); }, onStop: () => { pb.textContent = '🎧 استمع للسورة'; mark(0); }, owner: owner }); };
    $$('.fam-mushaf .ayah', el).forEach((s2) => s2.onclick = () => s2.classList.toggle('fam-show'));
    const rv = $('[data-reveal]', el); rv.onclick = () => { const all = $$('.fam-mushaf .ayah', el); const any = all.some((s2) => !s2.classList.contains('fam-show')); all.forEach((s2) => s2.classList.toggle('fam-show', any)); rv.textContent = any ? '🙈 أخفِ الآيات' : '👁️ أظهر كل الآيات'; };
    $$('[data-res]', el).forEach((b) => b.onclick = () => {
      recStop(); const good = b.dataset.res === 'good'; reviewResult(p, x.n, good);
      const pts = good ? K.rewards.award(p, 'hzr:' + x.n + ':' + K.dayKey(now()), 10, now()) : 0; save();
      U.sfx(good ? 'correct' : 'select'); U.toast((good ? '✅ أحسنت! المراجعة القادمة ' : '🔁 سنراجعها ') + rel(H(p).reviewAt[x.n]) + (pts ? ' +' + pts + ' ⭐' : ''));
      K.audio.play([{ text: good ? T.reviewGood : T.reviewAgain }], { force: true });
      K.app.back();
    });
    autoRead(el);
  }

  function doneView(el, p, list, prm) {
    const x = list.find((y) => y.n === +prm.s); if (!x) return K.app.go('hifz', {}, true);
    const c = confirmed(p, x.n);
    el.innerHTML = '<div class="pane center fam" data-fam-screen="hifz">' + back() + U.mascot('wow', 110) + '<h2>🏅 أتممت سورة ' + h(x.name) + '</h2>' + bubble(T.surahDone, 'wow') +
      (c ? '<p class="card">🏅 أكدت الأسرة حفظك لهذه السورة. ما شاء الله!</p>' : '<button class="btn primary huge" id="fconf">👨‍👩‍👧 تأكيد ولي الأمر (+' + K.config.points.memorized + ' ⭐)</button>') +
      '<button class="btn wide" ' + hz({ v: 'pick' }) + '>🎯 اختر السورة التالية</button><button class="btn ghost wide" data-fam="back">→ إلى خطتي</button></div>';
    wireCommon(el);
    const b = $('#fconf', el); if (b) b.onclick = () => confirmMemo(p, x, () => K.app.go('hifz', { v: 'done', s: x.n }, true));
    if (!c) { if (!reduced()) U.confetti(); U.sfx('win'); } autoRead(el);
  }

  /* ================= 3) ركن ولي الأمر ================= */
  const WD = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function qIndex() { // سؤال ← درس
    if (F._qi && F._qi.n === C.lessons.length) return F._qi.m;
    const m = {}; C.lessons.forEach((L) => (L.q || []).forEach((q) => { m[q.id] = L; })); F._qi = { n: C.lessons.length, m: m }; return m;
  }
  const secOfQ = (id) => { const q = C.qById && C.qById[id]; if (q && q.s) return q.s; if (/^(cap|flag)-/.test(id)) return 'alam'; if (/^gen-/.test(id)) return 'thaka'; return null; };
  /* إحصاءات طفل واحد — كلها من بيانات الجهاز (p.lessons, p.items, p.log, p.hifz, p.confirmed) */
  F.stats = function (p, t) {
    t = t || now(); const qi = qIndex();
    const acc = {}; Object.keys(p.items || {}).forEach((id) => { const s = secOfQ(id); if (!s) return; const it = p.items[id]; const a = acc[s] || (acc[s] = { c: 0, w: 0 }); a.c += it.correct || 0; a.w += it.wrong || 0; });
    const secs = C.sections.map((s) => {
      const ls = C.lessons.filter((L) => L.s === s.id).sort((a, b) => a.lv - b.lv), dl = ls.filter((L) => p.lessons[L.id]);
      const ids = ls.flatMap((L) => (L.q || []).map((q) => q.id)), c = K.srs.counts(p, t, ids), a = acc[s.id] || { c: 0, w: 0 }, n = a.c + a.w;
      return { s: s, total: ls.length, done: dl.length, doneLessons: dl, pct: ls.length ? Math.round((100 * dl.length) / ls.length) : 0, correct: a.c, wrong: a.w, answers: n, acc: n ? Math.round((100 * a.c) / n) : null, due: c.due, mastered: c.mastered, learning: c.learning };
    });
    const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(t - i * DAY); const k = K.dayKey(d.getTime()); const L = (p.log || {})[k] || {}; days.push({ k: k, wd: WD[d.getDay()], today: i === 0, min: Math.round((L.sec || 0) / 60), lessons: L.lessons || 0, answers: L.answers || 0, correct: L.correct || 0 }); }
    const week = days.reduce((z, d) => { z.min += d.min; z.lessons += d.lessons; z.answers += d.answers; z.correct += d.correct; if (d.min || d.lessons || d.answers) z.days++; return z; }, { min: 0, lessons: 0, answers: 0, correct: 0, days: 0 });
    week.acc = week.answers ? Math.round((100 * week.correct) / week.answers) : null;
    const valid = new Set(Object.keys(qi)); const due = K.srs.dueList(p, t, valid);
    const byL = {}; due.forEach((id) => { const L = qi[id]; if (!L) return; (byL[L.id] = byL[L.id] || { L: L, n: 0 }).n++; });
    const reviewLessons = Object.values(byL).sort((a, b) => b.n - a.n);
    const hard = Object.keys(p.items || {}).filter((id) => qi[id] && C.qById[id]).map((id) => ({ id: id, it: p.items[id], q: C.qById[id], L: qi[id] }))
      .filter((o) => (o.it.wrong || 0) >= 2 && (o.it.reteach || o.it.wrong >= o.it.correct)).sort((a, b) => b.it.wrong - a.it.wrong).slice(0, 5);
    const lessonsDone = Object.keys(p.lessons || {}).length;
    return { secs: secs, days: days, week: week, today: days[6], due: due, reviewLessons: reviewLessons, hard: hard, lessonsDone: lessonsDone, hifz: F.hifzSummary(p) };
  };
  const ACT = {
    deen: 'العبا معًا «المسابقة الدينية» في مدينة اللعب، واربطا الدرس بموقف من يومكما',
    lugha: 'جرّبا معًا ألعاب الحروف والكلمات في «ساحة التحدي»، واقرأا لافتات الطريق معًا',
    riyada: 'جرّبا معًا «حساب سريع» في مدينة اللعب، واستعملا أشياء من البيت للعدّ والتقسيم',
    thaqafa: 'العبا «مسابقة الثقافة العامة» معًا، وليسألكم هو هذه المرة',
    alam: 'العبا «مسابقة العواصم» أو «الأعلام» معًا، وابحثا عن الدولة على خريطة',
    ulum: 'العبا «مسابقة العلوم»، وجرّبا تجربة بسيطة آمنة في المطبخ',
    tarikh: 'احكوا له قصة الدرس بأسلوبكم، ثم جرّبوا «الاختبار الشامل» معًا',
    akhlaq: 'تحدثوا معه عن موقف من يومكم يطبّق فيه هذا الدرس',
    thaka: 'العبا معًا «أكمل النمط» و«بطاقات الذاكرة»',
    qasas: 'اقرؤوا القصة معًا بصوت عالٍ، ثم اسألوه عن العبرة منها'
  };
  const actFor = (s, L) => (L && /كسور|الكسر/.test(L.title) ? 'قسّموا معًا برتقالة أو فطيرة إلى أجزاء متساوية وسمّوا كل جزء: نصف، ربع، ثلث' : ACT[s] || 'راجعوا الدرس معًا ثم العبوا «الاختبار الشامل»');
  /* اقتراحات تعليمية مبنية على أداء الطفل: تعيد 3–5 نصوص */
  F.suggestions = function (p, stats) {
    const S = stats || F.stats(p), nm = p.name, out = [], add = (t) => { if (t && out.indexOf(t) < 0 && out.length < 5) out.push(t); };
    const qi = qIndex();
    const weak = S.secs.filter((x) => x.answers >= 4 && x.acc !== null && x.acc < 70).sort((a, b) => a.acc - b.acc)[0];
    if (weak) {
      const wl = {}; Object.keys(p.items || {}).forEach((id) => { const L = qi[id]; if (L && L.s === weak.s.id) wl[L.id] = (wl[L.id] || 0) + (p.items[id].wrong || 0); });
      const lid = Object.keys(wl).sort((a, b) => wl[b] - wl[a])[0], L = lid ? C.byId[lid] || C.lessons.find((y) => y.id === lid) : null;
      add('يحتاج ' + nm + ' إلى مراجعة ' + (L ? 'درس «' + L.title + '»' : 'قسم «' + weak.s.title + '»') + ' (الإجابات الصحيحة ' + weak.acc + '٪)؛ ' + actFor(weak.s.id, L) + '.');
    }
    if (S.reviewLessons.length && S.due.length >= 3) { const r = S.reviewLessons[0]; add('عند ' + nm + ' ' + S.due.length + ' معلومة حان موعد مراجعتها، أكثرها في درس «' + r.L.title + '»؛ خمس دقائق من «مراجعة الكنوز» اليوم تكفي.'); }
    const hz = S.hifz;
    if (hz.due.length) add('حان موعد مراجعة سورة ' + hz.due[0].name + '؛ استمعوا إلى التلاوة معًا، ثم يقرؤها ' + nm + ' عليكم من حفظه.');
    else if (hz.waiting.length) add('أتمّ ' + nm + ' حفظ سورة ' + hz.waiting[0].name + ' في خطته؛ استمعوا إليه وأكّدوا حفظه من «خطتي للحفظ».');
    else if (hz.goal && hz.goalDone < hz.goal.ayat.length) add(nm + ' يحفظ سورة ' + hz.goal.name + ' (أتقن ' + hz.goalDone + ' من ' + hz.goal.ayat.length + ' آيات)؛ سمّعوا له المقطع التالي قبل النوم.');
    else if (!hz.goal && hz.list.length) { const nx = hz.list.find((x) => !hz.mem.some((m) => m.n === x.n)); if (nx) add('اختاروا مع ' + nm + ' سورة قصيرة هدفًا في «خطتي للحفظ»، مثل سورة ' + nx.name + '، وخصّصوا لها خمس دقائق يوميًا.'); }
    if (S.week.days <= 2) add((S.week.days ? 'تعلّم ' + nm + ' ' + (S.week.days === 1 ? 'يومًا واحدًا' : 'يومين') + ' فقط هذا الأسبوع' : 'لم يتعلّم ' + nm + ' بعد هذا الأسبوع') + '؛ اختاروا وقتًا ثابتًا كل يوم، عشر دقائق بعد العصر مثلًا.');
    const strong = S.secs.filter((x) => x.answers >= 5 && x.acc >= 80).sort((a, b) => b.acc - a.acc || b.mastered - a.mastered)[0];
    if (strong) add(nm + ' متميّز في «' + strong.s.title + '» (الإجابات الصحيحة ' + strong.acc + '٪)؛ امدحوه، واطلبوا منه أن يشرح لكم معلومة تعلّمها.');
    const fresh = S.secs.filter((x) => x.total && !x.done && !x.answers)[0];
    if (fresh) { const L = fresh.s && C.lessons.filter((y) => y.s === fresh.s.id && y.lv <= ((p.placement && p.placement[fresh.s.id]) || p.band)).sort((a, b) => a.lv - b.lv)[0]; add('لم يبدأ ' + nm + ' قسم «' + fresh.s.title + '» بعد؛ ابدؤوا معه بدرس «' + ((L || C.lessons.find((y) => y.s === fresh.s.id)).title) + '».'); }
    if (S.week.days >= 5) add('مواظبة رائعة: تعلّم ' + nm + ' ' + S.week.days + ' أيام هذا الأسبوع. كافئوه بكلمة تشجيع أو نشاط يحبه.');
    [nm + ': اسألوه عند العشاء عن أجمل معلومة تعلّمها اليوم، فالحديث عنها يثبّتها.', 'العبوا معًا «منافسة عائلية» مرة في الأسبوع؛ التعلّم مع الأسرة أمتع وأبقى.', 'اجعلوا الشاشة جزءًا صغيرًا من يومه: عشر إلى خمس عشرة دقيقة من كنوز تكفي.'].forEach((t) => { if (out.length < 3) add(t); });
    return out;
  };

  /* ---------- رسوم SVG بسيطة ---------- */
  function lineChart(days) {
    const W = 330, H2 = 160, pl = 18, pr = 18, pt = 26, pb = 34, n = days.length, step = (W - pl - pr) / (n - 1);
    const max = Math.max(10, ...days.map((d) => d.min)), y = (v) => pt + (H2 - pt - pb) * (1 - v / max), x = (i) => W - pr - i * step; // الأقدم يمينًا واليوم يسارًا
    const pts = days.map((d, i) => [x(i), y(d.min)]);
    const line = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
    const area = line + ' L' + pts[n - 1][0].toFixed(1) + ' ' + y(0) + ' L' + pts[0][0].toFixed(1) + ' ' + y(0) + ' Z';
    return '<svg class="fam-chart" viewBox="0 0 ' + W + ' ' + H2 + '" role="img" aria-label="دقائق التعلم في آخر سبعة أيام">' +
      [0, 0.5, 1].map((f) => '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(max * f) + '" y2="' + y(max * f) + '" class="fam-grid"/>').join('') +
      '<path d="' + area + '" class="fam-area"/><path d="' + line + '" class="fam-line"/>' +
      pts.map((q, i) => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (days[i].today ? 6 : 4.5) + '" class="fam-dot' + (days[i].today ? ' today' : '') + '"><title>' + h(days[i].wd + ': ' + days[i].min + ' دقيقة') + '</title></circle>' +
        '<text x="' + q[0] + '" y="' + (q[1] - 10) + '" class="fam-val">' + days[i].min + '</text>' +
        '<text x="' + q[0] + '" y="' + (H2 - 12) + '" class="fam-lab' + (days[i].today ? ' today' : '') + '">' + h(days[i].today ? 'اليوم' : days[i].wd.replace(/^ال/, '')) + '</text>').join('') + '</svg>';
  }
  function barChart(secs) {
    const W = 340, H2 = 196, pt = 22, pb = 40, n = secs.length, slot = (W - 12) / n, bw = Math.min(22, slot * 0.62), base = H2 - pb, hh = base - pt;
    return '<svg class="fam-chart" viewBox="0 0 ' + W + ' ' + H2 + '" role="img" aria-label="نسبة التقدم في كل قسم">' +
      '<line x1="6" x2="' + (W - 6) + '" y1="' + base + '" y2="' + base + '" class="fam-axis"/>' +
      secs.map((x, i) => {
        const cx = W - 6 - slot * (i + 0.5), v = x.pct, bh = Math.max(v ? 4 : 0, (hh * v) / 100);
        return '<g><title>' + h(x.s.title + ': ' + v + '٪ (' + x.done + ' من ' + x.total + ' دروس)') + '</title>' +
          '<rect x="' + (cx - bw / 2) + '" y="' + pt + '" width="' + bw + '" height="' + hh + '" rx="7" class="fam-track"/>' +
          (bh ? '<rect x="' + (cx - bw / 2) + '" y="' + (base - bh) + '" width="' + bw + '" height="' + bh + '" rx="7" fill="' + h(x.s.color) + '" stroke="#3b2a12" stroke-width="2"/>' : '') +
          '<text x="' + cx + '" y="' + (pt - 7) + '" class="fam-val">' + (x.total ? v : '–') + '</text>' +
          '<text x="' + cx + '" y="' + (base + 22) + '" class="fam-ico">' + x.s.icon + '</text></g>';
      }).join('') + '</svg>';
  }
  const accTag = (a) => a === null ? '<span class="fam-acc none">—</span>' : '<span class="fam-acc ' + (a >= 80 ? 'hi' : a >= 60 ? 'mid' : 'lo') + '">' + a + '٪</span>';
  const fmtMin = (m) => m < 60 ? m + ' د' : Math.floor(m / 60) + ' س ' + (m % 60) + ' د';

  K.app._S.parent = function (el, prm) {
    const kids = K.app.store.list(); if (!kids.length) return K.app.home();
    const p = kids.find((x) => x.id === prm.kid) || K.app.store.active() || kids[0];
    const S = F.stats(p), sug = F.suggestions(p, S), hzS = S.hifz, L = K.levelInfo(p.xp);
    const strong = S.secs.filter((x) => x.answers >= 5 && x.acc >= 80).sort((a, b) => b.acc - a.acc).slice(0, 3);
    const weak = S.secs.filter((x) => x.answers >= 4 && x.acc !== null && x.acc < 65).sort((a, b) => a.acc - b.acc).slice(0, 3);
    let html = '<div class="pane fam fam-par" data-fam-screen="parent">' + back() + '<h2>👨‍👩‍👧 ركن ولي الأمر</h2>' +
      '<p class="muted small">🔒 كل ما هنا محسوب على هذا الجهاز فقط من تقدّم الطفل، ولا يُرسل أي شيء إلى أي خادم.</p>';
    if (kids.length > 1) html += '<div class="fam-kids" role="tablist">' + kids.map((k) => '<button role="tab" class="' + (k.id === p.id ? 'on' : '') + '" data-kid="' + h(k.id) + '" aria-selected="' + (k.id === p.id) + '">' + U.avatarHTML(k, 34) + '<b>' + h(k.name) + '</b></button>').join('') + '</div>';
    html += '<div class="card fam-kid"><span class="av">' + h(p.avatar) + '</span><div><b>' + h(p.name) + '</b><small>' + h(p.age) + ' سنوات · ' + h(L.title) + ' · ⭐ ' + p.xp + '</small></div></div>' +
      '<div class="fam-stats six"><span><b>' + fmtMin(S.today.min) + '</b><small>اليوم</small></span><span><b>' + fmtMin(S.week.min) + '</b><small>هذا الأسبوع</small></span><span><b>' + S.week.days + '/7</b><small>أيام تعلّم</small></span>' +
      '<span><b>' + S.lessonsDone + '</b><small>درسًا مكتملًا</small></span><span><b>' + (S.week.acc === null ? '—' : S.week.acc + '٪') + '</b><small>إجابات صحيحة (أسبوع)</small></span><span><b>' + hzS.mem.length + '</b><small>سور محفوظة</small></span></div>';
    html += '<h3 class="h">💡 اقتراحات لكم</h3><ul class="card fam-sug">' + sug.map((t) => '<li>' + h(t) + '</li>').join('') + '</ul>';
    html += '<h3 class="h">⏱️ مدة التعلم في آخر 7 أيام <small>بالدقائق</small></h3><div class="card fam-chart-box">' + lineChart(S.days) + '</div>';
    html += '<h3 class="h">📚 التقدم في الأقسام <small>٪ من الدروس</small></h3><div class="card fam-chart-box">' + barChart(S.secs) + '</div>';
    html += '<div class="fam-sw">' +
      '<div class="card"><b>💪 نقاط القوة</b>' + (strong.length ? '<ul>' + strong.map((x) => '<li>' + x.s.icon + ' ' + h(x.s.title) + ' ' + accTag(x.acc) + '</li>').join('') + '</ul>' : '<p class="muted small">تظهر بعد أن يجيب عن أسئلة أكثر.</p>') + '</div>' +
      '<div class="card"><b>🌱 يحتاج دعمًا</b>' + (weak.length ? '<ul>' + weak.map((x) => '<li>' + x.s.icon + ' ' + h(x.s.title) + ' ' + accTag(x.acc) + '</li>').join('') + '</ul>' : '<p class="muted small">لا يوجد قسم ضعيف واضح الآن 👏</p>') + '</div></div>';
    html += '<h3 class="h">🗂️ ما تعلّمه في كل قسم</h3><div class="fam-secs">' + S.secs.map((x) => '<details class="card fam-sec"><summary><span class="fam-sec-t">' + x.s.icon + ' ' + h(x.s.title) + '</span><span class="fam-sec-m"><small>' + x.done + '/' + x.total + '</small><i class="fam-mini"><em style="width:' + x.pct + '%;background:' + h(x.s.color) + '"></em></i>' + accTag(x.acc) + '</span></summary>' +
      '<p class="small muted">💎 ' + x.mastered + ' متقنة · 🌱 ' + x.learning + ' قيد التعلم · 🔁 ' + x.due + ' للمراجعة · ' + x.answers + ' إجابة</p>' +
      (x.doneLessons.length ? '<ul class="fam-ls">' + x.doneLessons.map((Lz) => { const r = p.lessons[Lz.id]; return '<li><span>' + h(Lz.emoji || '📘') + ' ' + h(Lz.title) + '</span><small>' + (r && r.total ? r.best + '/' + r.total : '') + '</small></li>'; }).join('') + '</ul>' : '<p class="muted small">لم يُكمل دروسًا في هذا القسم بعد.</p>') + '</details>').join('') + '</div>';
    html += '<h3 class="h">🔁 يحتاج مراجعته <small>' + S.due.length + ' معلومة مستحقة</small></h3><div class="card fam-rev">' +
      (S.reviewLessons.length ? '<p class="small"><b>دروس فيها مراجعات مستحقة:</b></p><ul class="fam-ls">' + S.reviewLessons.slice(0, 6).map((r) => '<li><span>' + h(r.L.emoji || '📘') + ' ' + h(r.L.title) + '</span><small>' + r.n + ' معلومة</small></li>').join('') + '</ul>' : '<p class="muted small">لا مراجعات مستحقة الآن ✅</p>') +
      (S.hard.length ? '<p class="small"><b>أسئلة أخطأ فيها أكثر من مرة:</b></p><ul class="fam-hard">' + S.hard.map((o) => '<li><span>' + h(String(o.q.q).replace('___', '…')) + '</span><small>الإجابة: <b>' + h(K.engine && K.engine.answerText ? K.engine.answerText(o.q) : '') + '</b> · أخطأ ' + o.it.wrong + ' · ' + h(o.L.title) + '</small></li>').join('') + '</ul>' : '') + '</div>';
    const g = hzS.goal;
    html += '<h3 class="h">📖 حفظ القرآن</h3><div class="card fam-hz">' +
      '<div class="fam-stats"><span><b>' + hzS.mem.length + '</b><small>سور محفوظة</small></span><span><b>' + hzS.confirmedN + '</b><small>أكدتها الأسرة</small></span><span><b>' + hzS.ayat + '</b><small>آية</small></span></div>' +
      (g ? '<p class="small">🎯 الهدف الحالي: <b>سورة ' + h(g.name) + '</b> — ' + hzS.goalDone + ' من ' + g.ayat.length + ' آيات</p><div class="progress"><i style="width:' + Math.round((100 * hzS.goalDone) / g.ayat.length) + '%"></i></div>' : '<p class="muted small">لم تُختر سورة هدف بعد.</p>') +
      (hzS.due.length ? '<p class="small">🔁 للمراجعة اليوم: ' + hzS.due.map((x) => h(x.name)).join('، ') + '</p>' : hzS.next ? '<p class="small muted">المراجعة القادمة: سورة ' + h(hzS.next.name) + ' ' + rel(hzS.reviewAt[hzS.next.n]) + '</p>' : '') +
      (hzS.waiting.length ? '<p class="small">⏳ بانتظار تأكيدكم: ' + hzS.waiting.map((x) => h(x.name)).join('، ') + '</p>' : '') +
      (hzS.mem.length ? '<div class="fam-chips">' + hzS.mem.map((x) => '<span class="tag' + (confirmed(p, x.n) ? ' ok' : '') + '">' + (confirmed(p, x.n) ? '🏅 ' : '✅ ') + h(x.name) + '</span>').join('') + '</div>' : '') +
      '<button class="btn wide" data-open="hifz">🎯 افتح خطة الحفظ</button></div>';
    html += '<button class="btn ghost wide" data-open="report">📊 التقرير الأسبوعي لكل الأطفال</button></div>';
    el.innerHTML = html;
    wireCommon(el);
    $$('[data-kid]', el).forEach((b) => b.onclick = () => K.app.go('parent', { kid: b.dataset.kid }, true));
    $$('[data-open]', el).forEach((b) => b.onclick = () => {
      if (b.dataset.open === 'hifz' && K.app.store.active().id !== p.id) K.app.store.setActive(p.id); // الخطة للطفل المعروض
      K.app.go(b.dataset.open, {});
    });
  };
})();
