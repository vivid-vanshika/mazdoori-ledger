(() => {
  const KEY = 'mazdoori.v1', $ = s => document.querySelector(s), P = window.MZ;
  const LBL = { work: 'Kaam', advance: 'Advance', payment: 'Payment mile' };
  const rs = n => '₹' + Number(n).toLocaleString('en-IN');
  const uid = () => Math.random().toString(36).slice(2, 9);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let db = load(), cur = null, editId = null, fails = 0;

  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.entries) return d; } catch (e) {}
    const t = new Date(), entries = [];
    for (let i = 5; i >= 1; i--) { const d = new Date(t); d.setDate(t.getDate() - i); entries.push({ id: uid(), contractor: 'Sharma', type: 'work', amount: 700, date: P.iso(d) }); }
    const a = new Date(t); a.setDate(t.getDate() - 6);
    entries.push({ id: uid(), contractor: 'Sharma', type: 'advance', amount: 500, date: P.iso(a) });
    return { entries };
  }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
  const names = () => [...new Set(db.entries.map(e => e.contractor))];
  const lastName = () => (db.entries[db.entries.length - 1] || {}).contractor || '';
  function bal(c) {
    const r = { earned: 0, advance: 0, payment: 0, days: 0 };
    db.entries.filter(e => e.contractor === c).forEach(e => { if (e.type === 'work') { r.earned += e.amount; r.days++; } else r[e.type] += e.amount; });
    r.baaki = r.earned - r.advance - r.payment;
    return r;
  }

  function say(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'hi-IN'; speechSynthesis.speak(u); } catch (e) {} }
  function msg(t) { $('#msg').textContent = t || ''; }

  // ---- voice input ----
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  $('#mic').onclick = () => {
    msg(''); $('#live').textContent = '';
    if (!SR) { msg('Is browser mein voice nahi chalta. Neeche type karein.'); $('#typed').focus(); return; }
    if (!navigator.onLine) { msg('Internet nahi hai. Neeche type karein.'); $('#typed').focus(); return; }
    const r = new SR(); r.lang = 'hi-IN'; r.interimResults = true;
    r.onresult = e => {
      const text = [...e.results].map(x => x[0].transcript).join(' ');
      $('#live').textContent = text;
      if (e.results[e.results.length - 1].isFinal) handle(text);
    };
    r.onerror = e => { if (e.error === 'not-allowed') msg('Mic ki permission do, ya type karein.'); else retry(); };
    r.onend = () => $('#mic').classList.remove('on');
    $('#mic').classList.add('on');
    try { r.start(); } catch (e) { $('#mic').classList.remove('on'); }
  };
  $('#typedForm').onsubmit = e => { e.preventDefault(); const t = $('#typed').value.trim(); if (t) { $('#live').textContent = t; handle(t); $('#typed').value = ''; } };

  function retry() {
    fails++;
    if (fails >= 2) { fails = 0; msg('Samajh nahi aaya. Neeche bhar dein.'); say('Samajh nahi aaya. Neeche bhar dein.'); openCard({ contractor: lastName(), type: '', amount: null, date: P.iso(new Date()) }, ''); }
    else { msg('Phir se bolo, phone paas rakho.'); say('Phir se bolo.'); }
  }

  function handle(text) {
    const r = P.parse(text, names(), lastName());
    if (r.kind === 'none') return retry();
    fails = 0; msg('');
    if (r.kind === 'query') return answer(r.name);
    openCard(r.entry, text);
  }

  function answer(name) {
    const list = names().includes(name) ? [name] : names();
    if (!list.length) { say('Abhi koi hisaab nahi hai.'); return msg('Abhi koi hisaab nahi hai.'); }
    const t = list.map(c => `${c} ke yahan aapka ${bal(c).baaki} rupaye baaki hai`).join('. ');
    msg(t); say(t);
  }

  // ---- confirmation card (nothing is saved without it) ----
  function openCard(e, heard, id) {
    cur = e; editId = id || null;
    $('#heard').textContent = heard ? 'Suna: "' + heard + '"' : '';
    $('#fName').value = cur.contractor || ''; $('#fType').value = cur.type || '';
    $('#fAmt').value = cur.amount || ''; $('#fDate').value = cur.date;
    $('#card').hidden = false; $('#fields').hidden = true; refresh(true);
  }
  function readFields() {
    cur = { contractor: P.cap($('#fName').value.trim()), type: $('#fType').value, amount: parseInt($('#fAmt').value, 10) || null, date: $('#fDate').value || P.iso(new Date()) };
  }
  function missing() {
    return !cur.contractor ? 'Kis contractor ke yahan?' : !cur.type ? 'Yeh kaam, advance ya payment hai?' : !cur.amount ? 'Kitne rupaye?' : '';
  }
  function refresh(speak) {
    const q = missing();
    $('#sum').textContent = q || `${cur.contractor} · ${LBL[cur.type]} · ${rs(cur.amount)}`;
    if (q) { $('#fields').hidden = false; msg(q); if (speak) say(q); }
    else { msg(''); if (speak) say(`${cur.contractor}, ${LBL[cur.type]}, ${cur.amount} rupaye. Sahi hai?`); }
  }
  ['#fName', '#fType', '#fAmt', '#fDate'].forEach(s => $(s).addEventListener('input', () => { readFields(); refresh(false); }));
  $('#edit').onclick = () => { $('#fields').hidden = !$('#fields').hidden; };
  $('#no').onclick = () => { $('#card').hidden = true; msg(''); };
  $('#yes').onclick = () => {
    readFields();
    if (missing()) return refresh(true);
    if (cur.type === 'work' && cur.amount > 5000 && !confirm('Kya aap pakka ' + cur.amount + ' rupaye bol rahe hain?')) return;
    if (editId) db.entries = db.entries.map(e => (e.id === editId ? { ...cur, id: editId } : e));
    else db.entries.push({ ...cur, id: uid() });
    persist(); $('#card').hidden = true; msg(''); say('Likh liya.'); render();
  };

  // ---- screens ----
  function render() {
    const n = names();
    $('#balances').innerHTML = n.map(c => { const b = bal(c); return `<div class="bal"><h3>${esc(c)}</h3>
      <div><span>Kamai (${b.days} din)</span><b class="work">${rs(b.earned)}</b></div>
      <div><span>Advance</span><b class="advance">${rs(b.advance)}</b></div>
      <div><span>Payment mile</span><b class="payment">${rs(b.payment)}</b></div>
      <div><span>बाकी <small>Baaki</small></span><span class="big">${rs(b.baaki)}</span></div></div>`; }).join('') || '<p class="empty">Mic dabakar apna pehla din likhein.</p>';
    const items = [...db.entries].sort((a, b) => b.date.localeCompare(a.date));
    $('#list').innerHTML = items.map(e => `<li><div class="top"><span>${e.date} · ${esc(e.contractor)}</span><span class="${e.type}">${LBL[e.type]} ${rs(e.amount)}</span></div>
      <div class="row"><button data-edit="${e.id}">Badlo</button><button data-del="${e.id}">Hatao</button></div></li>`).join('') || '<p class="empty">Abhi koi entry nahi hai.</p>';
    $('#shareWho').innerHTML = n.map(c => `<option>${esc(c)}</option>`).join('');
    share();
  }
  $('#list').onclick = ev => {
    const id = ev.target.dataset.edit || ev.target.dataset.del; if (!id) return;
    const e = db.entries.find(x => x.id === id);
    if (ev.target.dataset.del) { if (confirm('Yeh entry hatani hai?')) { db.entries = db.entries.filter(x => x.id !== id); persist(); render(); } return; }
    tab('home'); openCard({ ...e }, '', id); $('#fields').hidden = false;
  };

  function summary(c) {
    const b = bal(c);
    return `Mazdoori ka hisaab - ${c}\nKaam ke din: ${b.days}\nKamai: ${rs(b.earned)}\nAdvance: ${rs(b.advance)}\nPayment mile: ${rs(b.payment)}\nBaaki: ${rs(b.baaki)}\n\nSahi hai? "Haan" bhejein.`;
  }
  function share() {
    const c = $('#shareWho').value; if (!c) { $('#shareText').textContent = ''; return; }
    const t = summary(c); $('#shareText').textContent = t; $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(t);
  }
  $('#shareWho').onchange = share;
  $('#copy').onclick = () => { try { navigator.clipboard.writeText($('#shareText').textContent); msg('Copy ho gaya.'); } catch (e) {} };

  function tab(t) {
    document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    ['home', 'history', 'share'].forEach(v => { $('#view-' + v).hidden = v !== t; });
  }
  document.querySelectorAll('nav button').forEach(b => { b.onclick = () => tab(b.dataset.tab); });

  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
