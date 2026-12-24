/* ===== ساحة التحدي: ست ألعاب، منفردًا أو تحدّيًا بين لاعبَين على الجهاز نفسه =====
   في التحدي تنقسم الشاشة نصفين، والنصف العلوي مقلوب ليجلس اللاعبان متقابلَين.
   الجولة واحدة للاثنين: من يجيب صحيحًا أولًا يأخذ النقطة، ومن يخطئ يتجمّد ثانية واحدة. */
(function () {
  const U = K.ui, AU = K.audio;
  const R = (K.arena = {});
  const h = U.esc, $ = U.$, $$ = U.$$;
  const ROUNDS = 8;
  const lvlOf = (age) => (age <= 6 ? 1 : age <= 8 ? 2 : 3);
  const D = () => K.content.arena;
  const strip = (w) => [...w]; // حروف الكلمة منفصلة

  /* ---------- مولّدات الجولات ---------- */
  const GEN = {
    letter(lv) { // صيّاد الحروف: ما أول حرف في الكلمة؟
      const pool = D().words.filter((w) => w[2] <= lv); const w = U.pick(pool); const first = strip(w[0])[0];
      const base = first === 'أ' ? 'ا' : first;
      const wrong = U.shuffle(D().letters.filter((x) => x !== base)).slice(0, lv === 1 ? 2 : lv === 2 ? 3 : 5);
      return { kind: 'choice', say: [{ text: 'ما أول حرف في كلمة:' }, { text: w[0] }], prompt: '<div class="ar-big">' + w[1] + '</div><div class="ar-word">' + h(w[0]) + '</div><small>ما أول حرف؟</small>',
        opts: U.shuffle([first].concat(wrong)).map((x) => ({ html: '<span class="ar-letter">' + h(x) + '</span>', ok: x === first })) };
    },
    spell(lv) { // ركّب الكلمة
      const pool = D().words.filter((w) => (lv === 1 ? w[2] === 1 : lv === 2 ? w[2] <= 2 : w[2] >= 2) && strip(w[0]).length <= (lv === 1 ? 3 : 7));
      const w = U.pick(pool); const ls = strip(w[0]);
      return { kind: 'seq', say: [{ text: 'ركّب كلمة:' }, { text: w[0] }], prompt: '<div class="ar-big">' + w[1] + '</div><small>رتّب الحروف لتكتب اسمه</small>',
        target: ls, tiles: U.shuffle(ls.map((x, i) => ({ v: x, i: i }))), join: '' };
    },
    story(lv) { // رتّب القصة
      const s = U.pick(D().stories); const steps = lv === 1 ? s[1].slice(0, 3) : s[1];
      return { kind: 'seq', say: [{ text: 'رتّب:' }, { text: s[0] }], prompt: '<div class="ar-title">📖 ' + h(s[0]) + '</div><small>اضغط المشاهد بالترتيب الصحيح</small>',
        target: steps.map((x) => x[1]), tiles: U.shuffle(steps.map((x, i) => ({ v: x[1], i: i, html: '<span class="ar-e">' + x[0] + '</span><small>' + h(x[1]) + '</small>' }))), join: ' ← ', cards: true };
    },
    math(lv) { // سباق الحساب
      const q = K.games.mathQs(1, lv)[0]; const ans = q.o[q.a];
      return { kind: 'choice', say: [{ text: q.q, units: AU.mathUnits(q.q) }], prompt: '<div class="ar-math" dir="ltr">' + h(q.q) + '</div>',
        opts: U.shuffle(q.o.map((x) => ({ html: '<b>' + h(x) + '</b>', ok: x === ans }))) };
    },
    tf(lv) { // صح أم خطأ؟ (من أسئلة الدروس، أو معادلة سريعة)
      let text, truth;
      const bank = Object.values(K.content.qById).filter((q) => q.t === 'tf' && !q.ctx && !AU.quranOf(q.q));
      if (Math.random() < 0.55 && bank.length) { const q = U.pick(bank); text = q.q; truth = q.a; }
      else { const a = 1 + Math.floor(Math.random() * (lv * 6)), b = 1 + Math.floor(Math.random() * (lv * 5)); truth = Math.random() < 0.5; const c = truth ? a + b : a + b + (Math.random() < 0.5 ? 1 : -1) * (1 + Math.floor(Math.random() * 2)); text = a + ' + ' + b + ' = ' + c; }
      const isMath = /^\d/.test(text);
      return { kind: 'choice', say: [isMath ? { text: text, units: AU.mathUnits(text) } : { text: text }], prompt: '<div class="ar-tf"' + (isMath ? ' dir="ltr"' : '') + '>' + h(text) + '</div>',
        opts: [{ html: '<b>✅ صح</b>', ok: truth === true }, { html: '<b>❌ خطأ</b>', ok: truth === false }] };
    },
    odd(lv) { // أين المختلف؟
      const s = U.pick(D().odd.filter((x) => x[2] === lv)); const n = lv === 1 ? 6 : lv === 2 ? 9 : 12; const at = Math.floor(Math.random() * n);
      return { kind: 'choice', grid: lv === 1 ? 3 : lv === 2 ? 3 : 4, say: [{ text: 'أين المختلف؟' }], prompt: '<small>أين المختلف؟ 👀</small>',
        opts: Array.from({ length: n }, (_, i) => ({ html: '<span class="ar-odd">' + (i === at ? s[1] : s[0]) + '</span>', ok: i === at })), fixed: true };
    }
  };
  R.gen = GEN; R.ROUNDS = ROUNDS; R.lvlOf = lvlOf;
  R.games = [
    { id: 'letter', e: '🔤', t: 'صيّاد الحروف', d: 'ما أول حرف في الكلمة؟' },
    { id: 'spell', e: '🧩', t: 'ركّب الكلمة', d: 'رتّب الحروف لتكتب الاسم' },
    { id: 'story', e: '📖', t: 'رتّب القصة', d: 'رتّب المشاهد بالتسلسل' },
    { id: 'math', e: '⚡', t: 'سباق الحساب', d: 'من الأسرع في الحساب؟' },
    { id: 'tf', e: '✅', t: 'صح أم خطأ؟', d: 'قرّر بسرعة' },
    { id: 'odd', e: '👀', t: 'أين المختلف؟', d: 'عين الصقر تجده أولًا' }
  ];

  /* ---------- نصف الشاشة لكل لاعب ---------- */
  function panelHTML(q, who) {
    const head = '<div class="ar-head"><span class="ar-who">' + who + '</span><span class="ar-pts">0</span></div>';
    let body;
    if (q.kind === 'choice') body = '<div class="ar-opts' + (q.grid ? ' grid' : '') + '" style="' + (q.grid ? '--cols:' + q.grid : '') + '">' + q.opts.map((o, i) => '<button class="ar-opt" data-i="' + i + '">' + o.html + '</button>').join('') + '</div>';
    else body = '<div class="ar-built' + (q.cards ? ' cards' : '') + '"></div><div class="ar-tiles' + (q.cards ? ' cards' : '') + '">' + q.tiles.map((t, k) => '<button class="ar-tile" data-k="' + k + '">' + (t.html || '<span class="ar-letter">' + h(t.v) + '</span>') + '</button>').join('') + '</div>';
    return head + '<div class="ar-q">' + q.prompt + '</div>' + body;
  }

  R.panelHTML = panelHTML;
  /* ---------- اللعبة ---------- */
  K.app._S.duel = function (el, prm) {
    const A = K.app, store = A.store, me = store.active(), game = R.games.find((g) => g.id === prm.g);
    const duel = prm.mode === 'duel';
    const players = duel ? [prm.p1, prm.p2] : [{ id: me.id, name: me.name, avatar: me.avatar, age: me.age }];
    const lv = Math.min.apply(null, players.map((p) => lvlOf(p.age || me.age)));
    const score = players.map(() => 0), t0 = Date.now(); let round = 0, correctSolo = 0, busy = false, q = null;
    el.innerHTML = '<div class="arena ' + (duel ? 'duel' : 'solo') + '">' +
      (duel ? '<div class="ar-panel top" data-p="1"></div><div class="ar-mid"><button class="ar-x" id="ax">✖</button><span id="ar-r"></span><button class="ar-say" id="as">🔊</button></div><div class="ar-panel" data-p="0"></div>'
        : '<div class="ar-bar"><button class="ar-x" id="ax">✖</button><b>' + game.e + ' ' + h(game.t) + '</b><span id="ar-r"></span><button class="ar-say" id="as">🔊</button></div><div class="ar-panel" data-p="0"></div>') + '</div>';
    $('#ax', el).onclick = () => { AU.stop(); A.back(); };
    const speak = () => { if (q && A.settings().tts !== false) AU.play(q.say.map((s) => Object.assign({ pause: 250 }, s)), { force: true }); };
    $('#as', el).onclick = speak;
    function next() {
      if (round >= ROUNDS) return finish();
      round++; busy = false; q = GEN[game.id](lv);
      $('#ar-r', el).textContent = 'الجولة ' + round + ' من ' + ROUNDS;
      $$('.ar-panel', el).forEach((pn) => {
        const pi = +pn.dataset.p; const pl = players[pi];
        pn.innerHTML = panelHTML(q, h((pl.avatar || '🙂') + ' ' + pl.name)); $('.ar-pts', pn).textContent = score[pi];
        pn.classList.remove('win', 'lose', 'frozen');
        if (q.kind === 'choice') $$('.ar-opt', pn).forEach((b) => b.onclick = () => answer(pi, pn, q.opts[+b.dataset.i].ok, b));
        else { const built = []; $$('.ar-tile', pn).forEach((b) => b.onclick = () => {
          if (busy || pn.classList.contains('frozen') || b.disabled) return;
          const t = q.tiles[+b.dataset.k]; const need = q.target[built.length];
          if (t.v === need) { built.push(t.v); b.disabled = true; b.classList.add('used'); U.sfx('select');
            $('.ar-built', pn).innerHTML = q.cards ? built.map((v) => '<span class="ar-chip">' + h(v) + '</span>').join('') : '<span class="ar-word">' + h(built.join('')) + '</span>';
            if (built.length === q.target.length) answer(pi, pn, true, null);
          } else answer(pi, pn, false, b, true); }); }
      });
      if (A.settings().autoRead !== false || game.id === 'letter' || game.id === 'spell') setTimeout(speak, 250);
    }
    function answer(pi, pn, ok, btn, soft) {
      if (busy || pn.classList.contains('frozen')) return;
      if (ok) {
        busy = true; score[pi]++; if (!duel) correctSolo++; U.sfx('correct'); pn.classList.add('win'); if (btn) btn.classList.add('ok');
        $('.ar-pts', pn).textContent = score[pi];
        if (duel) $$('.ar-panel', el).forEach((o) => { if (o !== pn) o.classList.add('lose'); });
        setTimeout(next, 900);
      } else {
        U.sfx('wrong'); if (btn) { btn.classList.add('bad'); setTimeout(() => btn.classList.remove('bad'), 500); }
        if (!duel) {
          if (soft) return; // في ركّب الكلمة/القصة: يحاول من جديد
          busy = true; const good = $$('.ar-opt', pn).find((b) => q.opts[+b.dataset.i].ok); if (good) good.classList.add('ok');
          setTimeout(next, 1200);
        } else { pn.classList.add('frozen'); setTimeout(() => pn.classList.remove('frozen'), 1200); }
      }
    }
    function finish() {
      AU.stop(); const secs = Math.round((Date.now() - t0) / 1000), now = Date.now(), day = K.dayKey(now);
      let html;
      if (!duel) {
        const stars = correctSolo >= ROUNDS - 1 ? 3 : correctSolo >= ROUNDS / 2 ? 2 : correctSolo ? 1 : 0;
        const pts = K.rewards.award(me, 'ar:' + game.id + ':' + day, 10 + stars * 5, now); me.arena = me.arena || {};
        const best = me.arena[game.id] || 0; const newBest = correctSolo * 100 - secs > best; if (newBest) me.arena[game.id] = correctSolo * 100 - secs; store.save();
        html = U.mascot(stars >= 2 ? 'happy' : 'wow', 110) + '<h2>' + '⭐'.repeat(stars) + (stars ? '' : '💪') + '</h2><p><b>' + correctSolo + ' / ' + ROUNDS + '</b> إجابات صحيحة في ' + secs + ' ثانية</p>' +
          (newBest && best ? '<p class="tag ok">🏅 رقم قياسي جديد!</p>' : '') + (pts ? '<div class="reward-box">+' + pts + ' ⭐</div>' : '<p class="muted small">مكافأة اللعبة مرة كل يوم، والعب كما تشاء!</p>');
        if (stars >= 2) { U.sfx('gamewin'); U.confetti(); }
      } else {
        const w = score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1;
        players.forEach((pl, i) => { const pr = store.list().find((x) => x.id === pl.id); if (pr) K.rewards.award(pr, 'ard:' + game.id + ':' + day, w === i ? 20 : 10, now); });
        store.save(); U.sfx('gamewin'); U.confetti();
        html = '<div class="ar-final"><span>' + h(players[1].avatar + ' ' + players[1].name) + '<b>' + score[1] + '</b></span><span>' + h(players[0].avatar + ' ' + players[0].name) + '<b>' + score[0] + '</b></span></div>' +
          (w < 0 ? '<h2>🤝 تعادل! كلاكما بطل</h2>' : '<h2>🏆 الفائز: ' + h(players[w].name) + '</h2>') + '<p class="muted small">مبروك للفائز، وشكرًا للاعب الشجاع الآخر 💛</p>';
      }
      el.innerHTML = '<div class="pane center">' + html + '<div class="row"><button class="btn primary" id="again">🔁 العب مرة أخرى</button><button class="btn ghost" id="out">رجوع</button></div></div>';
      $('#again', el).onclick = () => A.go('duel', prm, true); $('#out', el).onclick = () => A.back();
    }
    next();
  };

  /* ---------- قائمة الساحة واختيار اللاعبين ---------- */
  K.app._S.arena = function (el) {
    const A = K.app, me = A.store.active();
    el.innerHTML = '<div class="pane"><button class="btn back" id="bk">→ رجوع</button><h2>🏟️ ساحة التحدي</h2>' + U.say('العب وحدك وحطّم رقمك القياسي، أو تحدَّ أخاك أو أختك أو أحد والديك على الجهاز نفسه!') +
      '<div class="ar-list">' + R.games.map((g) => '<div class="card ar-game"><span class="ar-ge">' + g.e + '</span><div><b>' + h(g.t) + '</b><small>' + h(g.d) + '</small>' +
        (me.arena && me.arena[g.id] ? '<small class="muted"> · رقمك: ' + Math.floor(me.arena[g.id] / 100) + '/8</small>' : '') + '</div>' +
        '<div class="ar-btns"><button class="btn small" data-solo="' + g.id + '">🧒 وحدي</button><button class="btn small primary" data-duel="' + g.id + '">⚔️ تحدٍّ</button><button class="btn small ghost" data-net="' + g.id + '">📱 جوالين</button></div></div>').join('') + '</div></div>';
    $('#bk', el).onclick = () => A.back();
    $$('[data-net]', el).forEach((b) => b.onclick = () => A.go('online', { g: b.dataset.net }));
    $$('[data-solo]', el).forEach((b) => b.onclick = () => A.go('duel', { g: b.dataset.solo, mode: 'solo' }));
    $$('[data-duel]', el).forEach((b) => b.onclick = () => pickRival(b.dataset.duel));
    function pickRival(g) {
      const others = A.store.list().filter((x) => x.id !== me.id);
      const opts = others.map((x) => ({ id: x.id, name: x.name, avatar: x.avatar, age: x.age })).concat([{ id: 'guest-p', name: 'بابا', avatar: '👨', age: 12 }, { id: 'guest-m', name: 'ماما', avatar: '👩', age: 12 }, { id: 'guest', name: 'صديق', avatar: '🧒', age: me.age }]);
      U.modal('<h3>⚔️ من ينافس ' + h(me.name) + '؟</h3><p class="muted small">يجلس اللاعبان متقابلَين، والهاتف بينهما على الطاولة.</p><div class="ar-rivals">' +
        opts.map((o, i) => '<button class="btn ghost" data-r="' + i + '">' + o.avatar + ' ' + h(o.name) + '</button>').join('') + '</div>', (m, close) => {
        $$('[data-r]', m).forEach((b) => b.onclick = () => { close(); const r = opts[+b.dataset.r];
          A.go('duel', { g: g, mode: 'duel', p1: { id: me.id, name: me.name, avatar: me.avatar, age: me.age }, p2: r }); });
      });
    }
  };
})();
