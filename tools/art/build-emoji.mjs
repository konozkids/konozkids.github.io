// يولّد src/js/emoji-art.js: رسومات موحّدة بدل الإيموجي في كل التطبيق.
// المصدر: Microsoft Fluent Emoji (Flat) — رخصة MIT، والأعلام من flag-icons — رخصة MIT (عبر حزم Iconify JSON).
// الاستخدام: npm i --prefix /tmp/kz/ic @iconify-json/fluent-emoji-flat @iconify-json/flag unicode-emoji-json
//            node tools/art/build-emoji.mjs /tmp/kz/ic
import fs from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module';
const base = process.argv[2] || '/tmp/kz/ic';
const req = createRequire(base.replace(/\/?$/, '/'));
const fl = req('@iconify-json/fluent-emoji-flat/icons.json'), fg = req('@iconify-json/flag/icons.json'), ue = req('unicode-emoji-json/data-by-emoji.json');
const MANUAL = { '👨‍👩‍👦': 'people-hugging', '👨‍👩‍👧': 'people-hugging', '🧑‍🤝‍🧑': 'people-hugging', '👭': 'people-hugging', '🔺': 'red-triangle', '🕐': 'one-oclock', '🕑': 'two-oclock', '🕒': 'three-oclock', '🤗': 'hugging-face', '👯': 'person-with-bunny-ears', '🦸': 'person-superhero' };
const re = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*|[\u{1F1E6}-\u{1F1FF}]{2}/gu;
const all = new Set(); const scan = (v) => { if (typeof v === 'string') for (const m of v.matchAll(re)) all.add(m[0]); else if (v && typeof v === 'object') Object.values(v).forEach(scan); };
const ctx = { console }; ctx.globalThis = ctx; vm.createContext(ctx);
const LIST = ['js/core.js'].concat([...fs.readFileSync('src/index.html', 'utf8').matchAll(/<script src="(content\/[^"]+)"><\/script>/g)].map((x) => x[1]));
for (const f of LIST) vm.runInContext(fs.readFileSync('src/' + f, 'utf8'), ctx, { filename: f });
scan(ctx.K.content);
for (const d of ['src/js', 'src/content']) for (const f of fs.readdirSync(d)) if (f !== 'emoji-art.js') for (const m of fs.readFileSync(d + '/' + f, 'utf8').matchAll(re)) all.add(m[0]);
for (const m of fs.readFileSync('src/index.html', 'utf8').matchAll(re)) all.add(m[0]);
const get = (set, n) => { let i = set.icons[n]; if (i) return i; const a = set.aliases && set.aliases[n]; return a ? set.icons[a.parent] : null; };
const out = {}, miss = [];
for (const e of all) {
  const cps = [...e].filter((c) => c !== '\uFE0F');
  if (cps.length === 2 && cps.every((c) => c.codePointAt(0) >= 0x1F1E6 && c.codePointAt(0) <= 0x1F1FF)) {
    const cc = cps.map((c) => String.fromCharCode(c.codePointAt(0) - 0x1F1E6 + 97)).join(''); const ic = get(fg, cc + '-4x3') || get(fg, cc);
    if (ic) { out[e] = [ic.width || fg.width || 32, ic.height || fg.height || 24, ic.body, 1]; continue; }
  }
  let name = MANUAL[e];
  if (!name) { const rec = ue[e] || ue[e.replace(/\uFE0F/g, '')] || ue[e + '\uFE0F']; if (rec) { const s = rec.slug.replace(/_/g, '-'); name = [s, s.replace(/-face$/, ''), rec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')].find((t) => get(fl, t)); } }
  const ic = name && get(fl, name);
  if (!ic) { miss.push(e); continue; }
  out[e] = [ic.width || fl.width || 32, ic.height || fl.height || 32, ic.body];
}
// رسومات خاصة بكنوز تحل محل رسم المجموعة: زر الاستماع أزرق واضح (لون «اسمع» الموحّد في التطبيق)
const CUSTOM = {
  '🔊': [32, 32, '<path d="M4 12.5h5.5L17 6v20l-7.5-6.5H4z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.6" stroke-linejoin="round"/><path d="M21 11.5q3 4.5 0 9M24.5 8q5.5 8 0 16" fill="none" stroke="#2563eb" stroke-width="2.6" stroke-linecap="round"/>'],
  '🔈': [32, 32, '<path d="M6 12.5h5.5L19 6v20l-7.5-6.5H6z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.6" stroke-linejoin="round"/>']
};
for (const [k, v] of Object.entries(CUSTOM)) if (out[k] || all.has(k)) out[k] = v;
// معرّفات التدرّجات تُجعل فريدة لكل رسم حتى لا تتصادم داخل الصفحة
let n = 0; for (const k of Object.keys(out)) { const p = 'e' + (n++).toString(36) + '_'; out[k][2] = out[k][2].replace(/id="([^"]+)"/g, 'id="' + p + '$1"').replace(/url\(#([^)]+)\)/g, 'url(#' + p + '$1)').replace(/href="#([^"]+)"/g, 'href="#' + p + '$1"'); }
const js = '/* رسومات موحّدة للتطبيق (مولّد آليًا: tools/art/build-emoji.mjs). Fluent Emoji Flat © Microsoft — MIT؛ الأعلام: flag-icons — MIT. */\nK.EMO=' + JSON.stringify(out) + ';\n';
fs.writeFileSync('src/js/emoji-art.js', js);
console.log('icons', Object.keys(out).length, 'missing', miss.join(' ') || 0, 'KB', (js.length / 1024).toFixed(0));
