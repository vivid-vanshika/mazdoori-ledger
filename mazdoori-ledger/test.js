const { parse } = require('./parser.js');
const T = [
  ['Aaj Sharma contractor ke yahan kaam kiya, 700 ki dihadi', e => e.entry.type === 'work' && e.entry.amount === 700 && e.entry.contractor === 'Sharma'],
  ['500 advance liya', e => e.entry.type === 'advance' && e.entry.amount === 500],
  ['Sharma ne 1000 diye', e => e.entry.type === '' && e.entry.amount === 1000 && e.entry.contractor === 'Sharma'],
  ['arre woh, paanch sau advance liya tha kal', e => e.entry.type === 'advance' && e.entry.amount === 500],
  ['Sarma ji ne saat sau mile', e => e.entry.type === 'payment' && e.entry.amount === 700 && e.entry.contractor === 'Sharma'],
  ['ek hazaar paanch sau advance', e => e.entry.amount === 1500],
  ['5 din kaam kiya', e => e.entry.amount === null && e.entry.type === 'work'],
  ['Mera kitna baaki hai?', e => e.kind === 'query'],
  ['hmm', e => e.kind === 'none'],
];
let bad = 0;
for (const [t, f] of T) { const r = parse(t, ['Sharma'], 'Sharma'); const ok = f(r); if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', t, JSON.stringify(r)); }
process.exit(bad ? 1 : 0);
