// Fetches the live rules.json the page reads (from the desktop app's repo) and checks that this
// page can still use it: same schema, every field in range. A schema change there means the math
// changed, and this page's math section needs the desktop app's new version.
// Needs the network, so it runs weekly (.github/workflows/rules.yml), not on every push.
// Run: node tests/rules-online.test.js
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'site', 'index.html'), 'utf8');
const code = html.split('// ---------- math (pure: no DOM) ----------')[1].split('// ---------- page ----------')[0];
const { checkRules, BUILTIN_RULES, RULES_SCHEMA } = new Function(code + '; return { checkRules, BUILTIN_RULES, RULES_SCHEMA };')();
const url = (html.match(/const RULES_URL = '([^']+)'/) || [])[1];

(async () => {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const j = await res.json();
  let fails = 0;
  const is = (name, cond) => { if (!cond) fails++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}`); };
  is(`schema ${j.schema} is the page's ${RULES_SCHEMA}`, j.schema === RULES_SCHEMA);
  is('the page accepts it', !!checkRules(j));
  const canon = o => JSON.stringify(o, Object.keys(o).sort());
  if (canon(j) !== canon(BUILTIN_RULES)) console.log(`note: rules.json (${j.updated}) differs from BUILTIN_RULES (${BUILTIN_RULES.updated}): copy it over in the next version`);
  console.log(fails ? `\n${fails} FAILED` : '\nall passed');
  process.exitCode = fails ? 1 : 0;  // not process.exit(): on Windows it can abort while fetch is closing
})().catch(e => { console.log('FAIL', e.message); process.exitCode = 1; });
