// Oyunu uygulamanın içine koyar: ../index.html, css, js ve ses www/ klasörüne kopyalanır, kabuk/ dosyaları eklenir.
// node hazirla.js [--deneme]
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'www'), shell = path.join(__dirname, 'kabuk'), trial = process.argv.includes('--deneme');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'kabuk'), { recursive: true });
for (const d of ['css', 'js', 'ses']) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
const add = (f) => fs.copyFileSync(path.join(shell, f), path.join(out, 'kabuk', f));
add('kabuk.js'); add('kabuk.css'); if (trial) add('deneme.js');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const put = (mark, text) => { if (html.split(mark).length !== 2) throw new Error(`index.html içinde ${mark} bir kez geçmeli`); html = html.replace(mark, `${text}\n${mark}`); };
html = html.replace(/<meta name="claude:search"[^>]*>\n/, '');
put('</head>', '<link rel="stylesheet" href="kabuk/kabuk.css">');
// Sanal telefonda ekran kartı yok, deneme tek katlı çözünürlükte çizer. Hız değil, çalışıp çalışmadığı ölçülür.
if (trial) put('<link rel="stylesheet" href="css/style.css">', "<script>Object.defineProperty(window, 'devicePixelRatio', { get: () => 1 })</script>");
put('</body>', '<script src="kabuk/kabuk.js"></script>' + (trial ? '\n<script src="kabuk/deneme.js"></script>' : ''));
fs.writeFileSync(path.join(out, 'index.html'), html);
// Uygulamanın içinde okunan lisanslar (Nasıl oynanır sayfasının sonu)
const nm = path.join(__dirname, 'node_modules/@capacitor');
const lic = [['three.js', path.join(root, 'js/vendor/three.LICENSE')], ['Barlow yazı tipi', path.join(root, 'js/vendor/barlow.LICENSE')], ['Capacitor', path.join(nm, 'core/LICENSE')]];
fs.writeFileSync(path.join(out, 'kabuk/lisanslar.txt'), lic.map(([n, f]) => `${n}\n\n${fs.readFileSync(f, 'utf8').trim()}`).join('\n\n\n') + '\n');
const missing = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((f) => !fs.existsSync(path.join(out, f)));
if (missing.length) throw new Error('eksik dosya: ' + missing.join(', '));
console.log(`www hazır${trial ? ' (deneme)' : ''}`);
