// Rule-based Hindi/Hinglish parser: no API keys, runs fully in the browser (and in Node for tests).
(function (root) {
  const NUM = { ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, che: 6, saat: 7, sat: 7, aath: 8, nau: 9, das: 10,
    gyarah: 11, barah: 12, pandrah: 15, bees: 20, tees: 30, chalis: 40, pachas: 50, sattar: 70, assi: 80, nabbe: 90,
    'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10, 'बीस': 20, 'पचास': 50 };
  const STOP = new Set(['aaj', 'kal', 'main', 'maine', 'mera', 'mere', 'meri', 'usne', 'ne', 'ji', 'woh', 'arre']);
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  function lev(a, b) {
    const d = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      let p = d[0]; d[0] = i;
      for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; }
    }
    return d[b.length];
  }

  // "paanch sau" -> 500, "ek hazaar paanch sau" -> 1500. Tiny word numbers (<10) are ignored so "ek din" is not Rs 1.
  function wordsToNum(s) {
    let total = 0, cur = 0, found = false;
    for (const w of s.split(/\s+/)) {
      if (w in NUM) { cur += NUM[w]; found = true; }
      else if (w === 'sau' || w === 'सौ') { cur = (cur || 1) * 100; found = true; }
      else if (/^(hazaar|hazar|hajar|हजार|हज़ार)$/.test(w)) { total += (cur || 1) * 1000; cur = 0; found = true; }
    }
    const v = total + cur;
    return found && v >= 10 ? v : null;
  }

  function parseAmount(s) {
    for (const m of s.matchAll(/(\d[\d,]*)\b(?!\s*(?:din|days?|ghante|hours?|baje|दिन))/g)) {
      const v = parseInt(m[1].replace(/,/g, ''), 10);
      if (v > 0) return v;
    }
    return wordsToNum(s);
  }

  function parseType(s) {
    if (/advance|peshgi|udhaar|udhar|एडवांस|अडवांस|पेशगी|उधार/.test(s)) return 'advance';
    if (/payment|paid|mile|mila|मिले|मिला/.test(s)) return 'payment';
    if (/dihadi|dihari|dehadi|mazdoori|majdoori|kaam|काम|दिहाड़ी|मजदूरी/.test(s)) return 'work';
    if (/diye|diya|दिए|दिये|दिया/.test(s)) return 'ask'; // could be advance or payment: ask the worker
    return '';
  }

  function parseDate(s) {
    const t = new Date();
    if (/(^|\s)(kal|yesterday|कल)(\s|$)/.test(s)) t.setDate(t.getDate() - 1);
    else if (/(^|\s)(parso|परसों)(\s|$)/.test(s)) t.setDate(t.getDate() - 2);
    return iso(t);
  }

  function parseName(s, known) {
    const W = '([a-z\\u0900-\\u097f]+)\\s+(?:ji\\s+)?';
    const m = s.match(new RegExp(W + '(?:contractor|thekedar|thekedaar|ठेकेदार|कॉन्ट्रैक्टर)')) ||
      s.match(new RegExp(W + 'ke\\s+yahan')) || s.match(new RegExp(W + 'ne(?=\\s)'));
    if (!m || STOP.has(m[1])) return '';
    const n = m[1];
    for (const k of known || []) if (lev(k.toLowerCase(), n) <= (n.length > 5 ? 2 : 1)) return k; // "Sarma" -> "Sharma"
    return cap(n);
  }

  function parse(text, known, last) {
    const s = String(text || '').toLowerCase().replace(/[?!।]/g, ' ').replace(/,(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
    const amount = parseAmount(s), type = parseType(s);
    if (amount == null && /kitna|baaki|baki|balance|बाकी|कितना/.test(s)) return { kind: 'query', name: parseName(s, known) };
    if (!type && amount == null) return { kind: 'none' };
    return { kind: 'entry', entry: { contractor: parseName(s, known) || last || '', type: type === 'ask' ? '' : type, amount, date: parseDate(s) } };
  }

  const api = { parse, parseAmount, iso, cap };
  if (typeof module !== 'undefined') module.exports = api; else root.MZ = api;
})(typeof window !== 'undefined' ? window : globalThis);
