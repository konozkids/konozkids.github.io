// يبني dist/: ملف index.html واحد (CSS وJS مضمّنان) + عامل الخدمة + الأيقونات
import fs from 'node:fs'; import path from 'node:path';
const PREVIEW = process.argv.includes('--preview');
const src = 'src', out = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : 'dist';
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'icons'), { recursive: true });
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const cssBlock = (html.match(/<!--CSS-->([\s\S]*)<!--\/CSS-->/) || [])[1] || '';
const css = [...cssBlock.matchAll(/href="([^"]+\.css)"/g)].map((m) => fs.readFileSync(path.join(src, m[1]), 'utf8')).join('\n');
html = html.replace(/<!--CSS-->[\s\S]*<!--\/CSS-->/, () => '<style>\n' + css + '\n</style>');
const js = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => '/* ' + m[1] + ' */\n' + fs.readFileSync(path.join(src, m[1]), 'utf8')).join('\n');
html = html.replace(/<!--JS-->[\s\S]*<!--\/JS-->/, () => '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>');
if (PREVIEW) html = html.replace('<head>', '<head><script>window.KONOZ_PREVIEW=1</script>').replace(/<title>([^<]*)<\/title>/, '<title>$1 (معاينة)</title>');
fs.writeFileSync(path.join(out, 'index.html'), html);
for (const f of ['sw.js', 'manifest.webmanifest', 'admin.html', 'privacy.html']) if (fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), path.join(out, f));
fs.mkdirSync(path.join(out, 'js'), { recursive: true }); fs.copyFileSync(path.join(src, 'js/firebase-config.js'), path.join(out, 'js/firebase-config.js'));
if (fs.existsSync(path.join(src, '.well-known'))) fs.cpSync(path.join(src, '.well-known'), path.join(out, '.well-known'), { recursive: true });
for (const f of fs.readdirSync(path.join(src, 'icons'))) fs.copyFileSync(path.join(src, 'icons', f), path.join(out, 'icons', f));
fs.cpSync(path.join(src, 'audio'), path.join(out, 'audio'), { recursive: true });
if (fs.existsSync(path.join(src, 'fonts'))) fs.cpSync(path.join(src, 'fonts'), path.join(out, 'fonts'), { recursive: true });
if (fs.existsSync(path.join(src, 'img'))) fs.cpSync(path.join(src, 'img'), path.join(out, 'img'), { recursive: true });
if (PREVIEW) { const sw = path.join(out, 'sw.js'); fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/konoz-v/g, 'konoz-preview-v')); const mf = path.join(out, 'manifest.webmanifest'); if (fs.existsSync(mf)) { const m = JSON.parse(fs.readFileSync(mf, 'utf8')); m.name = (m.name || 'كنوز') + ' (معاينة)'; m.short_name = 'كنوز تجريبي'; m.id = 'konoz-preview'; fs.writeFileSync(mf, JSON.stringify(m)); } }
console.log('built', (fs.statSync(path.join(out, 'index.html')).size / 1024).toFixed(1) + ' KB');
