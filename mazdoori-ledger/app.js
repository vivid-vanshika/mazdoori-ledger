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
    const totalBaaki = n.reduce((s, c) => s + bal(c).baaki, 0);
    if ($('#totalBaaki')) $('#totalBaaki').textContent = rs(totalBaaki);
    $('#balances').innerHTML = n.map(c => { const b = bal(c); return `<article class="bal">
      <div class="bal-top">
        <div class="bal-who-wrap">
          <div class="bal-ico" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z"></path><path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"></path><path d="M4 15v-3a6 6 0 0 1 6-6h0"></path><path d="M14 6h0a6 6 0 0 1 6 6v3"></path></svg></div>
          <div class="bal-who"><h3>${esc(c)}</h3><p class="bal-days">${b.days} दिन काम · ${b.days} days worked</p></div>
        </div>
        <div class="bal-due"><span class="bal-due-lbl">बाकी / Baaki</span><span class="big">${rs(b.baaki)}</span></div>
      </div>
      <div class="bal-grid">
        <div class="bal-tile work-tile">
          <div class="tile-head"><span class="tile-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg></span><span class="tile-stack"><b>काम</b><small>Kamai</small></span></div>
          <b class="work tile-val">${rs(b.earned)}</b>
        </div>
        <div class="bal-tile adv-tile">
          <div class="tile-head"><span class="tile-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"></rect><circle cx="12" cy="12" r="2"></circle></svg></span><span class="tile-stack"><b>एडवांस</b><small>Advance</small></span></div>
          <b class="advance tile-val">${rs(b.advance)}</b>
        </div>
        <div class="bal-tile pay-tile">
          <div class="tile-head"><span class="tile-ico" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"></path><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"></path></svg></span><span class="tile-stack"><b>पेमेंट मिला</b><small>Payment mila</small></span></div>
          <b class="payment tile-val">${rs(b.payment)}</b>
        </div>
      </div>
    </article>`; }).join('') || '<p class="empty">अभी कोई हिसाब नहीं है · Mic dabakar apna pehla din likhein.</p>';
    const items = [...db.entries].sort((a, b) => b.date.localeCompare(a.date));
    if ($('#historyFilters')) {
      $('#historyFilters').innerHTML = `<button class="filter-chip on" type="button" data-filter="all">सभी • All</button>` +
        n.map(c => `<button class="filter-chip" type="button" data-filter="${esc(c)}">${esc(c)}</button>`).join('');
    }
    if ($('#historySummary')) {
      $('#historySummary').innerHTML = items.length
        ? `<span><b>${items.length} प्रविष्टियाँ</b> • ${items.length} entries</span><span>कुल बाकी: <b class="sum-due">${rs(totalBaaki)} Baaki</b></span>`
        : `<span>0 entries</span><span>कुल बाकी: <b class="sum-due">₹0 Baaki</b></span>`;
    }
    const todayIso = P.iso(new Date()), yestD = new Date(); yestD.setDate(yestD.getDate() - 1); const yestIso = P.iso(yestD);
    const fmtDate = d => { const p = new Date(d + 'T00:00:00'); const s = isNaN(p) ? d : p.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); return d === todayIso ? `${s} (आज)` : d === yestIso ? `${s} (कल)` : s; };
    let prevDate = '';
    $('#list').innerHTML = items.map(e => {
      const dh = e.date !== prevDate ? `<li class="date-head" data-date="${e.date}">${fmtDate(e.date)}</li>` : '';
      prevDate = e.date;
      const badge = e.type === 'work' ? 'काम • Kamai' : e.type === 'advance' ? 'एडवांस • Advance' : 'पेमेंट • Payment';
      const ico = e.type === 'work'
        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>'
        : e.type === 'advance'
        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"></rect><circle cx="12" cy="12" r="2"></circle><path d="M6 12h.01M18 12h.01"></path></svg>'
        : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"></path><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"></path></svg>';
      return `${dh}<li class="entry-row" data-contractor="${esc(e.contractor)}" data-date="${e.date}" data-baaki="${bal(e.contractor).baaki}">
      <div class="entry-main">
        <div class="entry-ico ${e.type}-ico" aria-hidden="true">${ico}</div>
        <div class="entry-info">
          <strong class="entry-who">${esc(e.contractor)}</strong>
          <span class="entry-badge ${e.type}-badge">${badge}</span>
        </div>
        <span class="entry-amt ${e.type}">${rs(e.amount)}</span>
      </div>
      <div class="row entry-actions">
        <button data-edit="${e.id}" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"></path></svg><span>बदलें • Badlo</span></button>
        <button data-del="${e.id}" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg><span>हटाएं • Hatao</span></button>
      </div>
    </li>`;
    }).join('') || '<li class="empty">अभी कोई हिसाब नहीं है · Abhi koi entry nahi hai.</li>';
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
    const c = $('#shareWho').value;
    if (!c) {
      $('#shareText').textContent = '';
      if ($('#shareHeading')) $('#shareHeading').textContent = 'हिसाब सारांश';
      if ($('#shareSummary')) $('#shareSummary').innerHTML = '<p class="empty">अभी कोई हिसाब नहीं है।</p>';
      return;
    }
    const t = summary(c); $('#shareText').textContent = t; $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(t);
    if ($('#shareHeading')) $('#shareHeading').textContent = `${c} • हिसाब सारांश`;
    if ($('#shareSummary')) {
      const b = bal(c);
      $('#shareSummary').innerHTML = `<div class="sum-rows">
        <div class="sum-row"><div class="sum-row-l"><span class="sum-ico neu-ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg></span><div><b>काम के दिन</b><small>Days Worked</small></div></div><strong class="sum-val">${b.days} दिन</strong></div>
        <div class="sum-row"><div class="sum-row-l"><span class="sum-ico work-ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg></span><div><b>कुल कमाई</b><small>Kamai</small></div></div><strong class="sum-val work">${rs(b.earned)}</strong></div>
        <div class="sum-row"><div class="sum-row-l"><span class="sum-ico advance-ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"></rect><circle cx="12" cy="12" r="2"></circle></svg></span><div><b>एडवांस</b><small>Advance</small></div></div><strong class="sum-val advance">${b.advance ? '-' + rs(b.advance) : rs(0)}</strong></div>
        <div class="sum-row"><div class="sum-row-l"><span class="sum-ico payment-ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"></path><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"></path></svg></span><div><b>पेमेंट मिला</b><small>Payment mila</small></div></div><strong class="sum-val payment">${rs(b.payment)}</strong></div>
      </div>
      <div class="share-due-box">
        <div><b>बाकी / Baaki</b><small>Net Balance Due</small></div>
        <strong class="share-due-amt">${rs(b.baaki)}</strong>
      </div>`;
    }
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
