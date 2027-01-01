// يبني dist/: ملف index.html واحد (CSS وJS مضمّنان) + عامل الخدمة + الأيقونات
import fs from 'node:fs'; import path from 'node:path';
const PREVIEW = process.argv.includes('--preview');
// 0.7.1: --fb-new: يستخدم إعداد مشروع Firebase المستقل لكنوز (js/firebase-config.konoz-kids.js) بدل المشروع المشترك
const FBF = process.argv.includes('--fb-new') && fs.existsSync(path.join('src', 'js/firebase-config.konoz-kids.js')) ? 'js/firebase-config.konoz-kids.js' : 'js/firebase-config.js';
if (process.argv.includes('--fb-new') && FBF === 'js/firebase-config.js') console.warn('⚠️ إعداد المشروع المستقل غير موجود بعد؛ استُخدم المشروع المشترك');
const src = 'src', out = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : 'dist';
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'icons'), { recursive: true });
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const cssBlock = (html.match(/<!--CSS-->([\s\S]*)<!--\/CSS-->/) || [])[1] || '';
const css = [...cssBlock.matchAll(/href="([^"]+\.css)"/g)].map((m) => fs.readFileSync(path.join(src, m[1]), 'utf8')).join('\n');
html = html.replace(/<!--CSS-->[\s\S]*<!--\/CSS-->/, () => '<style>\n' + css + '\n</style>');
const js = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => '/* ' + m[1] + ' */\n' + fs.readFileSync(path.join(src, m[1] === 'js/firebase-config.js' ? FBF : m[1]), 'utf8')).join('\n');
html = html.replace(/<!--JS-->[\s\S]*<!--\/JS-->/, () => '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>');
if (PREVIEW) html = html.replace('<head>', '<head><script>window.KONOZ_PREVIEW=1</script>').replace(/<title>([^<]*)<\/title>/, '<title>$1 (معاينة)</title>');
fs.writeFileSync(path.join(out, 'index.html'), html);
for (const f of ['sw.js', 'manifest.webmanifest', 'admin.html', 'privacy.html', 'licenses.txt']) if (fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), path.join(out, f));
fs.mkdirSync(path.join(out, 'js'), { recursive: true }); fs.copyFileSync(path.join(src, FBF), path.join(out, 'js/firebase-config.js'));
if (fs.existsSync(path.join(src, '.well-known'))) fs.cpSync(path.join(src, '.well-known'), path.join(out, '.well-known'), { recursive: true });
for (const f of fs.readdirSync(path.join(src, 'icons'))) fs.copyFileSync(path.join(src, 'icons', f), path.join(out, 'icons', f));
// 0.7.1: --ogg-only (تطبيق Android): تسجيلات الراوي بصيغة Opus فقط (نصف الحجم)، والويب يحمل الصيغتين ويختار حسب المتصفح
const OGG_ONLY = process.argv.includes('--ogg-only');
fs.cpSync(path.join(src, 'audio'), path.join(out, 'audio'), { recursive: true, filter: (f) => {
  if (/[\/]audio[\/]samples([\/]|$)/.test(f) && process.argv.includes('--no-samples')) return false;
  if (OGG_ONLY && /[\/]audio[\/]narration[\/].+\.mp3$/.test(f)) return fs.existsSync(f.replace(/\.mp3$/, '.ogg')) ? false : true;
  return true; } });
if (OGG_ONLY) { const ip = path.join(out, 'index.html'); fs.writeFileSync(ip, fs.readFileSync(ip, 'utf8').replace('<head>', "<head><script>window.KONOZ_AUDIO='ogg'</script>")); }
if (fs.existsSync(path.join(src, 'fonts'))) fs.cpSync(path.join(src, 'fonts'), path.join(out, 'fonts'), { recursive: true });
if (fs.existsSync(path.join(src, 'img'))) {
  // صور 3D: تُنسخ فقط الصور المستعملة فعلًا في خريطة الصور (لا مرفوض ولا مكرر ولا يتيم)
  const used = new Set((fs.readFileSync(path.join(src, 'js/img3d.js'), 'utf8').match(/img\/3d\/[^"]+\.webp/g) || []));
  fs.cpSync(path.join(src, 'img'), path.join(out, 'img'), { recursive: true, filter: (f) => {
    const r = path.relative(src, f).split(path.sep).join('/');
    return !(r.startsWith('img/3d/') && r.endsWith('.webp')) || used.has(r);
  } });
}
if (PREVIEW) { const sw = path.join(out, 'sw.js'); fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/konoz-v/g, 'konoz-preview-v')); const mf = path.join(out, 'manifest.webmanifest'); if (fs.existsSync(mf)) { const m = JSON.parse(fs.readFileSync(mf, 'utf8')); m.name = (m.name || 'كنوز') + ' (معاينة)'; m.short_name = 'كنوز تجريبي'; m.id = 'konoz-preview'; fs.writeFileSync(mf, JSON.stringify(m)); } }
// 0.7.1: --web-preview: معاينة ويب على المسار /preview/ في نفس النطاق دون أي أثر على النسخة العامة:
//  - الصفحة app.html (عامل خدمة النسخة العامة يتجاهل صفحات ‎.html‎ غير index.html فلا يخزّنها مكان صفحته)
//  - لا index.html إطلاقًا، وذاكرات العامل باسم kzprev- (العامل العام يمسح ما يبدأ بـ konoz- فقط، وعامل المعاينة يمسح kzprev- فقط)
if (process.argv.includes('--web-preview')) {
  fs.renameSync(path.join(out, 'index.html'), path.join(out, 'app.html'));
  const ap = path.join(out, 'app.html'); fs.writeFileSync(ap, fs.readFileSync(ap, 'utf8').replace('<head>', '<head><meta name="robots" content="noindex,nofollow">'));
  const sw = path.join(out, 'sw.js'); let t = fs.readFileSync(sw, 'utf8');
  t = t.replace(/konoz-preview-v/g, 'kzprev-v').replace("k.indexOf('konoz-') === 0", "k.indexOf('kzprev-') === 0").replace("'kaudio-v1'", "'kzprev-audio-v1'")
    .replace("const SHELL = ['./', 'index.html',", "const SHELL = ['app.html',").replace(/index\.html/g, 'app.html');
  fs.writeFileSync(sw, t);
  const mf = path.join(out, 'manifest.webmanifest'); const m = JSON.parse(fs.readFileSync(mf, 'utf8')); m.id = 'konoz-web-preview'; m.start_url = 'app.html'; m.scope = './'; fs.writeFileSync(mf, JSON.stringify(m));
  fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  fs.writeFileSync(path.join(out, '.nojekyll'), ''); fs.rmSync(path.join(out, 'admin.html'), { force: true });
}
console.log('built', (fs.statSync(path.join(out, fs.existsSync(path.join(out, 'app.html')) ? 'app.html' : 'index.html')).size / 1024).toFixed(1) + ' KB');
