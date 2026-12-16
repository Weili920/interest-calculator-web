// Checks what the math tests don't: the two languages, the number parser, and that the offline copy
// (sw.js) and the install manifest name files that exist, at the page's version.
// Run: node tests/page.test.js
const fs = require('fs');
const path = require('path');
const site = path.join(__dirname, '..', 'site');
const html = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
const section = (from, to) => {
  const a = html.indexOf(from), b = html.indexOf(to);
  if (a < 0 || b < a) throw new Error(`section ${from} not found`);
  return html.slice(a, b);
};
const textCode = section('// ---------- text (pure: no DOM) ----------', '// ---------- math (pure: no DOM) ----------');
const pageCode = section('// ---------- page ----------', '</script>');
const markup = html.slice(0, html.indexOf('<script>'));
const { TEXT, pickLang } = new Function(textCode + '; return { TEXT, pickLang };')();

let fails = 0;
const is = (name, cond) => { if (!cond) fails++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}`); };

// ---- languages ----
const zh = TEXT.zh, en = TEXT.en;
const shape = v => typeof v === 'function' ? `function/${v.length}` : Array.isArray(v) ? `array/${v.length}`
  : v && typeof v === 'object' ? `object/${Object.keys(v).sort().join()}` : typeof v;
const keys = Object.keys(zh);
is(`zh and en have the same ${keys.length} keys`, keys.join() === Object.keys(en).join());
const unlike = keys.filter(k => shape(zh[k]) !== shape(en[k]));
is(`every key has the same shape in both${unlike.length ? ': ' + unlike.join(', ') : ''}`, !unlike.length);

// Every function, called with sample arguments, gives text with no undefined, NaN or object in it.
const sample = ['3', 'X', '1', 'Y', 'Z'];
const fmt = v => String(Math.round(v * 100) / 100);
const broken = [];
for (const [lang, table] of Object.entries(TEXT)) {
  for (const [k, v] of Object.entries(table)) {
    let out;
    if (k === 'big') out = [1.5e4, 2.5e6, 3e9].map(x => v(x, fmt)).join(' ');
    else if (k === 'axis') out = [500, 1.5e4, 2.5e6, 3e9].map(x => v(x, x, fmt, fmt)).join(' ');
    else if (typeof v === 'function') out = [v(...sample.slice(0, v.length)), v(...['', '', '', '', ''].slice(0, v.length))].join(' ');
    else out = Array.isArray(v) ? v.join(' ') : typeof v === 'object' ? Object.values(v).join(' ') : v;
    if (typeof out !== 'string' || !out.trim() || /undefined|NaN|\[object/.test(out)) broken.push(`${lang}.${k}`);
  }
}
is(`every text renders${broken.length ? ': ' + broken.join(', ') : ''}`, !broken.length);
is('zh has no English leftovers in its labels', !/[a-z]{4,}/i.test(keys.filter(k => typeof zh[k] === 'string' && k !== 'htmlLang'
  && k !== 'other').map(k => zh[k]).join(' ').replace(/Excel|CSV/g, '')));
is('en has no Chinese outside the tooltips that name the bank terms',
   !/[一-鿿]/.test(keys.filter(k => typeof en[k] === 'string' && !/Tip$/.test(k) && k !== 'other').map(k => en[k]).join(' ')));

// The page's keys: data-t* attributes, T.name, and the names kept in TABS, LISTS and RULES_STATUS.
const used = new Set();
for (const m of html.matchAll(/data-t(?:-title|-ph)?="(\w+)"/g)) used.add(m[1]);
for (const m of pageCode.matchAll(/\bT\.(\w+)/g)) used.add(m[1]);
for (const m of pageCode.matchAll(/name: '(\w+)'/g)) used.add(m[1]);
for (const m of pageCode.matchAll(/(?:pre|unit): '(\w+)'/g)) used.add(m[1]);
for (const m of pageCode.matchAll(/(?:checking|fresh|offline|bad|newer): '(\w+)'/g)) used.add(m[1]);
const missing = [...used].filter(k => !(k in zh));
is(`all ${used.size} keys the page uses exist${missing.length ? '; missing: ' + missing.join(', ') : ''}`, !missing.length);
const unused = keys.filter(k => !used.has(k));
is(`no unused keys${unused.length ? ': ' + unused.join(', ') : ''}`, !unused.length);

// The Chinese written in the HTML (what shows before the script runs) is the same as the table's.
const drift = [];
for (const m of markup.matchAll(/data-t="(\w+)"[^>]*>([^<]*)</g)) if (m[2] !== zh[m[1]]) drift.push(`${m[1]}: "${m[2]}"`);
for (const m of markup.matchAll(/placeholder="([^"]*)" data-t-ph="(\w+)"/g)) if (m[1] !== zh[m[2]]) drift.push(m[2]);
for (const m of markup.matchAll(/data-t-title="(\w+)" title="([^"]*)"/g)) if (m[2] !== zh[m[1]]) drift.push(m[1]);
is(`the HTML's Chinese matches TEXT.zh${drift.length ? ': ' + drift.join(', ') : ''}`, !drift.length);

is('pickLang: zh-TW -> zh', pickLang(['zh-TW', 'en-US']) === 'zh');
is('pickLang: zh-Hant, zh, zh-CN -> zh', ['zh-Hant', 'zh', 'zh-CN'].every(l => pickLang([l]) === 'zh'));
is('pickLang: the first language decides', pickLang(['en-US', 'zh-TW']) === 'en');
is('pickLang: others and none -> en', pickLang(['ja']) === 'en' && pickLang([]) === 'en' && pickLang(undefined) === 'en');
is('pickLang: "zhx" is not Chinese', pickLang(['zhx']) === 'en');

// ---- typed numbers: num() and its suffixes ----
const numCode = pageCode.slice(pageCode.indexOf('const SUFFIX'), pageCode.indexOf('// Marks the field'));
const num = new Function(numCode + '; return num;')();
const cases = [['1,000,000', 1e6], ['100萬', 1e6], ['1.5億', 1.5e8], ['１２３', 123], ['２．５', 2.5], ['2.5%', 2.5],
  ['300k', 3e5], ['1.2M', 1.2e6], [' 50 K ', 5e4], ['.5', 0.5], ['3.', 3]];
for (const [text, want] of cases) is(`num("${text}") = ${want}`, Math.abs(num(text) - want) < 1e-9);
is('num: not numbers -> NaN', ['', 'abc', '1.2.3', '-5', 'k', '萬', '1e5', '5kk'].every(t => Number.isNaN(num(t))));

// ---- offline copy and install ----
const sw = fs.readFileSync(path.join(site, 'sw.js'), 'utf8');
const pageVersion = (pageCode.match(/const VERSION = '([\d.]+)'/) || [])[1];
const swVersion = (sw.match(/const VERSION = '([\d.]+)'/) || [])[1];
is(`sw.js VERSION (${swVersion}) is the page's (${pageVersion})`, !!pageVersion && swVersion === pageVersion);
const files = new Function(sw.slice(sw.indexOf('const FILES'), sw.indexOf('];') + 2) + '; return FILES;')();
const absent = files.filter(f => !fs.existsSync(path.join(site, f === './' ? 'index.html' : f)));
is(`sw.js keeps ${files.length} files, all there${absent.length ? '; missing: ' + absent.join(', ') : ''}`, !absent.length);

const manifest = JSON.parse(fs.readFileSync(path.join(site, 'manifest.webmanifest'), 'utf8'));
is('manifest: standalone, starts at the page', manifest.display === 'standalone' && manifest.start_url === './');
const pngSize = f => { const b = fs.readFileSync(f); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; };
for (const icon of manifest.icons) {
  const f = path.join(site, icon.src), there = fs.existsSync(f);
  is(`manifest icon ${icon.src} (${icon.sizes})`, there && (icon.type !== 'image/png' || pngSize(f) === icon.sizes));
  is(`  kept offline too`, files.includes(icon.src));
}
is('manifest has 192 and 512 px PNGs', ['192x192', '512x512'].every(s => manifest.icons.some(i => i.sizes === s && !i.purpose)));
for (const ref of html.matchAll(/<link rel="(?:manifest|icon|apple-touch-icon)" href="([^"]+)"/g)) {
  is(`the page's ${ref[1]} exists and is kept offline`, fs.existsSync(path.join(site, ref[1])) && files.includes(ref[1]));
}
is('apple-touch-icon is 180 px', pngSize(path.join(site, 'icons', 'apple-touch-icon.png')) === '180x180');

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
