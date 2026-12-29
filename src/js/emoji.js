/* رسومات موحّدة بدل الإيموجي: كل رمز تعبيري يظهر في الشاشة يُستبدل برسم SVG من مجموعة واحدة متناسقة (K.EMO)،
   فيبدو التطبيق متطابقًا على كل الأجهزة. النص الأصلي يبقى للنطق والبحث (aria-label)، ولا يتغير أي محتوى أو معرّف. */
(function () {
  if (typeof document === 'undefined' || !K.EMO) return;
  const I3 = K.IMG3 || {};   // 0.8: صور كنوز ثلاثية الأبعاد (img/3d) لها الأولوية؛ وإن لم تُنتج بعد يبقى الرسم الحالي
  const RE = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*|[\u{1F1E6}-\u{1F1FF}]{2}/gu;
  const TEST = /[\u{1F1E6}-\u{1F1FF}]|\p{Extended_Pictographic}/u;
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, SELECT: 1, TITLE: 1, svg: 1, SVG: 1 };
  const NS = 'http://www.w3.org/2000/svg';
  const look3 = (e) => I3[e] || I3[e.replace(/\uFE0F/g, '')] || I3[e + '\uFE0F'];
  const look = (e) => look3(e) || K.EMO[e] || K.EMO[e.replace(/\uFE0F/g, '')] || K.EMO[e + '\uFE0F'];
  function make(e, d) {
    if (typeof d === 'string') { // صورة ثلاثية الأبعاد: النص الأصلي يبقى داخل العنصر (مخفيًا) فلا تتغير مفاتيح النطق
      const w = document.createElement('span'); w.className = 'em em3'; w.dataset.noem = ''; w.setAttribute('role', 'img'); w.setAttribute('aria-label', e);
      w.innerHTML = '<img src="' + d + '" alt="" loading="lazy" decoding="async" draggable="false" onerror="this.parentNode.classList.add(\'off\')"><span class="em3t">' + e + '</span>'; return w;
    }
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 ' + d[0] + ' ' + d[1]); s.setAttribute('class', d[3] ? 'em em-flag' : 'em');
    s.setAttribute('role', 'img'); s.setAttribute('focusable', 'false');
    s.innerHTML = '<title>' + e + '</title>' + d[2]; return s; // العنوان يحفظ النص الأصلي داخل textContent فلا تتغير مفاتيح النطق
  }
  function fix(t) {
    const v = t.nodeValue; if (!v || !t.parentNode || !TEST.test(v)) return;
    for (let p = t.parentNode; p && p !== document.body; p = p.parentNode) { if (SKIP[p.nodeName] || p.namespaceURI === NS || (p.dataset && p.dataset.noem != null)) return; }
    RE.lastIndex = 0; let m, last = 0, frag = null;
    while ((m = RE.exec(v))) {
      const d = look(m[0]); if (!d) continue;
      frag = frag || document.createDocumentFragment();
      if (m.index > last) frag.appendChild(document.createTextNode(v.slice(last, m.index)));
      frag.appendChild(make(m[0], d)); last = m.index + m[0].length;
    }
    if (!frag) return;
    if (last < v.length) frag.appendChild(document.createTextNode(v.slice(last)));
    t.parentNode.replaceChild(frag, t);
  }
  function walk(root) {
    if (root.nodeType === 3) { fix(root); return; }
    if (root.nodeType !== 1 || SKIP[root.nodeName] || root.namespaceURI === NS) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const list = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) if (TEST.test(n.nodeValue)) list.push(n);
    list.forEach(fix);
  }
  K.emoji = { walk: walk, svg: (e, cls) => { const d = look(e); if (!d) return e;
    if (typeof d === 'string') return '<span class="em em3' + (cls ? ' ' + cls : '') + '" data-noem role="img" aria-label="' + e + '"><img src="' + d + '" alt="" loading="lazy" decoding="async" draggable="false" onerror="this.parentNode.classList.add(\'off\')"><span class="em3t">' + e + '</span></span>';
    return '<svg class="em' + (d[3] ? ' em-flag' : '') + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + d[0] + ' ' + d[1] + '" role="img" aria-label="' + e + '"><title>' + e + '</title>' + d[2] + '</svg>'; } };
  const start = () => {
    walk(document.body);
    new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(walk); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
