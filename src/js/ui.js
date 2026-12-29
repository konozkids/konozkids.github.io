/* أدوات الواجهة: DOM، الصوت، النطق، الاحتفالات، المرشد «سِراج» */
(function () {
  const U = (K.ui = {});
  U.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.$ = (sel, root) => (root || document).querySelector(sel);
  U.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  U.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  U.pick = (a) => a[Math.floor(Math.random() * a.length)];

  const set = () => (K.app && K.app.settings()) || { sound: true, motion: true, tts: true };

  /* ---------- الصوت: يُدار بالكامل من K.audio (audio.js) ---------- */
  U.sfx = (kind) => K.audio.sfx(kind);
  U.canSpeak = () => K.audio.canSpeak();
  U.speak = (text, opts) => K.audio.say(text, opts);
  U.stopSpeak = () => K.audio.stop();

  /* ---------- رسائل واحتفالات ---------- */
  U.toast = function (msg, opts) {
    if (opts && opts.say) { const st = K.app && K.app.settings(); if (st && st.tts !== false) K.audio.play([{ text: opts.say === true ? msg : opts.say, voice: 'siraj' }]); }
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2600);
  };
  U.confetti = function () {
    if (!set().motion) return;
    const box = document.createElement('div'); box.className = 'confetti';
    const items = ['⭐', '💎', '🪙', '✨', '🎉', '🌟'];
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('span'); s.textContent = U.pick(items);
      s.style.left = Math.random() * 100 + '%'; s.style.animationDelay = Math.random() * 0.6 + 's';
      s.style.fontSize = 16 + Math.random() * 18 + 'px'; box.appendChild(s);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 2800);
  };
  U.modal = function (html, onMount) {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = '<div class="modal-card">' + html + '</div>';
    document.body.appendChild(m);
    const close = () => m.remove();
    m.addEventListener('click', (e) => { if (e.target === m) close(); });
    if (onMount) onMount(m, close);
    return close;
  };
  /* بوابة الكبار: سؤال ضرب بسيط حتى لا يؤكد الطفل الإنجاز بنفسه بالخطأ */
  U.parentGate = function (title, onPass) {
    const a = 12 + Math.floor(Math.random() * 8), b = 3 + Math.floor(Math.random() * 7); // 0.7: مسألة أصعب على الصغار
    if (U._pgLock && Date.now() < U._pgLock) { U.toast('انتظر قليلًا ثم حاول مجددًا'); return; }
    let fails = 0;
    U.modal('<h3>👨‍👩‍👧 للأب أو الأم</h3><p>' + U.esc(title) + '</p><p class="muted">للمتابعة أجب: كم حاصل ' + a + ' × ' + b + '؟</p>' +
      '<input class="input" inputmode="numeric" id="pg" autocomplete="off"><div class="row"><button class="btn primary" id="pgok">تأكيد</button><button class="btn ghost" id="pgno">إلغاء</button></div>',
      (m, close) => {
        const inp = U.$('#pg', m); inp.focus();
        U.$('#pgno', m).onclick = close;
        U.$('#pgok', m).onclick = () => {
          if (parseInt(inp.value, 10) === a * b) { close(); onPass(); } else if (++fails >= 3) { U._pgLock = Date.now() + 60000; close(); U.toast('محاولات كثيرة؛ انتظر دقيقة'); } else { inp.value = ''; inp.placeholder = 'حاول مرة أخرى'; }
        };
      });
  };

  /* ---------- المرشد «سِراج»: فانوس صغير مضيء (شخصية أصلية) ---------- */
  U.mascot = function (mood, size) {
    size = size || 96;
    // 0.8: سراج ثلاثي الأبعاد حسب الحالة متى أُنتجت صوره (يبقى الرسم الحالي احتياطًا)
    // لكل حالة بدائل من الوضعيات نفسها المعنى، فلا يعود الرسم القديم ما دام لسراج أي صورة مناسبة
    const M3 = { happy: ['siraj-hello', 'siraj-star', 'siraj-cheer'], wow: ['siraj-wow', 'siraj-star'], sad: ['siraj-encourage', 'siraj-listen', 'siraj-think'], cheer: ['siraj-cheer', 'siraj-star', 'siraj-wow'], think: ['siraj-think', 'siraj-listen'], read: ['siraj-read', 'siraj-point'], point: ['siraj-point'], listen: ['siraj-listen'], bye: ['siraj-bye', 'siraj-hello'], star: ['siraj-star', 'siraj-cheer'], sleep: ['siraj-sleep'] };
    const a3 = K.ART3 && (M3[mood] || M3.happy).concat(['siraj-hello', 'siraj-star']).map((k) => K.ART3[k]).find(Boolean);
    if (a3) return '<img class="mascot m3' + (set().motion ? ' bob' : '') + '" src="' + a3 + '" width="' + size + '" height="' + Math.round(size * 1.15) + '" alt="سراج" decoding="async">';
    const mouth = mood === 'sad' ? 'M40 70 Q50 63 60 70' : mood === 'wow' ? 'M46 66 a4 5 0 1 0 8 0 a4 5 0 1 0 -8 0' : 'M38 64 Q50 76 62 64';
    const cls = set().motion ? 'mascot bob' : 'mascot';
    return '<svg class="' + cls + '" width="' + size + '" height="' + (size * 1.2) + '" viewBox="0 0 100 120" aria-label="سراج">' +
      '<defs><radialGradient id="glow" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#fff7c2"/><stop offset="1" stop-color="#ffc93c"/></radialGradient></defs>' +
      '<path d="M44 8 Q50 0 56 8" stroke="#b45309" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M30 20 L70 20 L64 12 L36 12 Z" fill="#d97706"/>' +
      '<path d="M26 24 Q50 14 74 24 L80 90 Q50 104 20 90 Z" fill="url(#glow)" stroke="#d97706" stroke-width="4"/>' +
      '<path d="M50 22 L50 96 M34 26 L30 92 M66 26 L70 92" stroke="#f59e0b" stroke-width="2" opacity=".35"/>' +
      '<ellipse cx="38" cy="52" rx="6" ry="' + (mood === 'wow' ? 8 : 7) + '" fill="#3b2a12"/><ellipse cx="62" cy="52" rx="6" ry="' + (mood === 'wow' ? 8 : 7) + '" fill="#3b2a12"/>' +
      '<circle cx="40" cy="49" r="2" fill="#fff"/><circle cx="64" cy="49" r="2" fill="#fff"/>' +
      '<circle cx="30" cy="64" r="5" fill="#fb923c" opacity=".5"/><circle cx="70" cy="64" r="5" fill="#fb923c" opacity=".5"/>' +
      '<path class="mouth" d="' + mouth + '" stroke="#3b2a12" stroke-width="4" fill="' + (mood === 'wow' ? '#3b2a12' : 'none') + '" stroke-linecap="round"/>' +
      '<path d="M28 94 Q50 108 72 94 L68 106 Q50 116 32 106 Z" fill="#d97706"/>' +
      '</svg>';
  };
  /* فقاعة سراج. sayText: نص النطق إن اختلف عن المكتوب (مثل حذف اسم الطفل كي يُقرأ بالصوت المسجّل) */
  U.say = function (text, mood, sayText) {
    return '<div class="guide">' + U.mascot(mood || 'happy', 64) + '<div class="bubble">' + U.esc(text) +
      ' <button class="speak" data-voice="siraj" data-say="' + U.esc(sayText || text) + '" aria-label="استمع">🔊</button></div></div>';
  };
  U.praise = () => U.pick(['أحسنت! 🌟', 'رائع جدًا! 💎', 'ممتاز يا بطل! 🏆', 'إجابة ذكية! ✨', 'أنت نجم! ⭐', 'عمل عظيم! 🎉']);
  U.cheer = () => U.pick(['لا بأس، كل خطأ فرصة لنتعلم 💪', 'محاولة جميلة! لنتعلم معًا 🌱', 'قريب جدًا! تعال نفهمها 😊', 'الأبطال يتعلمون من الأخطاء 🦸']);
  U.avatarHTML = function (p, size) {
    const fr = (p.equipped && p.equipped.frame) || 'none';
    return '<span class="avatar frame-' + fr + '" style="--s:' + (size || 56) + 'px">' + U.esc(p.avatar) + '</span>';
  };
})();
