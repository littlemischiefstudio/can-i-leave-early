// Proves every day's rule set can be beaten: node tools/solve.js [days]
// For each day and a spread of clock minutes it searches for one email that passes all 24 rules.
global.window = {};
require(require('path').join(__dirname, '../site/js/rules.js'));
const { listFor, context, RHYMES, helpers: H } = window.RA_RULES;

const DAYS = +process.argv[2] || 730;
const MINUTES = [0, 7, 19, 29, 38, 49, 59];
const RHYME_WORDS = { friday: ['myday', 'pieday', 'highday', 'holiday'], early: ['curly', 'twirly', 'pearly'], approve: ['move', 'prove', 'groove'] };
const LANG = { please: ['bitte', 'molim', 'por favor', 'kripya'], thanks: ['tack', 'kiitos', 'merci', 'danke', 'asante'] };
const NAMES = ['bo', 'olu', 'yuki', 'ana', 'noor', 'mei', 'dev', 'dee', 'ade', 'theo'];

function solve(c, rules) {
  const v = c.v, ban = v.ban, okw = w => w[0] !== ban;
  const greets = ['Yo', 'Hey', 'Hi', 'Dear'].filter(w => okw(w.toLowerCase()));
  const buzzes = ['co', 're', 'x', 'o', 'mega'].map(p => p + v.buzz + '™')
    .filter(w => okw(w) && (v.dee !== 'long' || w.length - 1 <= 10));
  const rhymes = RHYME_WORDS[v.rhyme].filter(okw);
  const langs = LANG[v.lang].filter(okw);
  const brands = ban === 'b' ? ['xBLOOP'] : ['BLOOP'];
  const names = NAMES.filter(okw);
  const ask = v.banWord === 'can' ? 'Friday early?' : 'Friday early?';
  const mentionSets = [];
  (function combo(start, acc) {
    if (acc.length === v.mentions) { mentionSets.push(acc.map(n => '@' + n).join(' ')); return; }
    for (let k = start; k < names.length; k++) combo(k + 1, acc.concat(names[k]));
  })(0, []);
  let need = c.target - H.digitSum(c.back + c.minute);
  if (need < 0) return null;
  let fill = ''; while (need > 0) { const d = Math.min(9, need); fill += d; need -= d; }
  for (const g of greets) for (const b of buzzes) for (const r of rhymes) for (const l of langs) for (const br of brands) for (const m of mentionSets) {
    const bangs = '!'.repeat(v.bangs - 1);
    const core = `${g}! ${b} ${r} ${ask} ${c.back} ${c.minute}${fill} 🐶${v.pet[0]} ${br} ${l} ${c.word.toLowerCase()} ${c.roman} ${m} ${c.oracle.emoji}`;
    for (const tail of [bangs, ' ' + bangs]) for (const zeros of ['', ' 0', ' 0 0']) {
      const t = core + zeros + (tail.trim() ? tail : '');
      const bad = rules.filter(rule => !rule.check(t, c));
      if (!bad.length) return t;
      if (!solve.best || bad.length < solve.best.bad.length) solve.best = { t, bad: bad.map(r => r.who) };
    }
  }
  return null;
}

let fails = 0, maxLen = 0, n = 0;
const failDays = new Set();
for (let d = 1; d <= DAYS; d++) {
  if (process.env.BUZZ && window.RA_RULES.picks(d).buzz !== process.env.BUZZ) continue;
  const rules = listFor(d);
  for (const mm of MINUTES) {
    const now = new Date(2026, 11, 7 + d, 13, mm, 5);
    const c = context(now, d); n++;
    solve.best = null;
    const t = solve(c, rules);
    if (!t) { fails++; failDays.add(d); if (process.env.DEBUG || (failDays.size <= 6 && mm === 0)) console.log('FAIL day', d, 'min', mm, solve.best && solve.best.bad.join(','), '|', solve.best && solve.best.t); continue; }
    maxLen = Math.max(maxLen, H.len(t));
  }
}
console.log(`days ${DAYS}, cases ${n}, failing cases ${fails} on ${failDays.size} days, longest solution ${maxLen} chars`);
const c = context(new Date(), undefined);
console.log('today:', solve(c, listFor(c.day)));
