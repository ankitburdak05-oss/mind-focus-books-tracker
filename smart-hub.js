/**
 * ============================================================================
 * Mind Focus Books - Universal 1-Box Search, Second Brain (#Tags) &
 * Lending Due Alert + 1-Tap WhatsApp Reminder (v0.1.05)
 * ============================================================================
 */

(function () {
  'use strict';

  const BRAIN_KEY = 'mf_second_brain_notes';

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  /* ==========================================================================
     #4 SECOND BRAIN (#TAGS NOTES HUB)
     ========================================================================== */
  function collectAllTaggedNotes() {
    const items = [];
    const customNotes = safeParse(BRAIN_KEY, []);
    if (Array.isArray(customNotes)) {
      customNotes.forEach(function (n) {
        if (n && n.text) {
          items.push({
            id: n.id,
            source: 'brain',
            text: n.text,
            tag: (n.tag && n.tag.startsWith('#')) ? n.tag : ('#' + (n.tag || 'Notes')),
            bookTitle: n.bookTitle || 'General Reading',
            page: n.page || 0,
            createdAt: n.createdAt || ''
          });
        }
      });
    }

    // Scan existing mf_user_notes & mf_saved_quotes & book takeaways for #hashtags
    const userNotes = safeParse('mf_user_notes', []);
    if (Array.isArray(userNotes)) {
      userNotes.forEach(function (n, idx) {
        const txt = (n && (n.text || n.note || n.content)) || '';
        const tags = txt.match(/#[A-Za-z0-9_\u0900-\u097F]+/g) || [];
        const tag = n.tag || tags[0] || '#Highlights';
        if (txt) {
          items.push({
            id: 'un_' + idx,
            source: 'userNotes',
            text: txt,
            tag: tag.startsWith('#') ? tag : ('#' + tag),
            bookTitle: n.bookTitle || n.book || 'Library Note',
            page: n.page || 0,
            createdAt: n.date || n.createdAt || ''
          });
        }
      });
    }

    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    books.forEach(function (b, bIdx) {
      const tk = (b && (b.takeaway || b.notes)) || '';
      const matches = tk.match(/#[A-Za-z0-9_\u0900-\u097F]+/g);
      if (matches && matches.length > 0) {
        items.push({
          id: 'bk_' + bIdx,
          source: 'book',
          bookIndex: bIdx,
          text: tk,
          tag: matches[0],
          bookTitle: b.title || 'Book',
          page: b.current_page || 0,
          createdAt: ''
        });
      }
    });

    return items;
  }

  let activeBrainTag = 'ALL';

  window.openSecondBrainHub = function (initialTag) {
    activeBrainTag = initialTag || 'ALL';
    let ov = document.getElementById('mfSecondBrainOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mfSecondBrainOverlay';
      ov.className = 'mf-smart-modal-overlay';
      ov.addEventListener('click', function (e) {
        if (e.target === ov) window.closeSecondBrainHub();
      });
      document.body.appendChild(ov);
    }

    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    const curTitle = window.state && window.state.currentBook ? window.state.currentBook.title : '';
    const bookOpts = [
      `<option value="General Reading">General Reading</option>`,
      ...books.slice(0, 60).map(function (b) {
        const sel = b.title === curTitle ? 'selected' : '';
        return `<option value="${esc(b.title)}" ${sel}>${esc(String(b.title).slice(0, 42))}</option>`;
      })
    ].join('');

    ov.innerHTML = `
      <div class="mf-smart-modal-card" onclick="event.stopPropagation()">
        <div class="mf-smart-modal-head">
          <div class="mf-smart-modal-title">🔗 Second Brain (#Tags Hub)</div>
          <button type="button" class="mf-smart-close-btn" onclick="window.closeSecondBrainHub()">&times;</button>
        </div>

        <div class="mf-brain-composer">
          <input id="mfBrainNoteInput" class="mf-dg-input" type="text" placeholder="Naya insight / point likhein (e.g. Habit 2 min rule...)" />
          <div style="display:grid; grid-template-columns:1.2fr 1fr 0.7fr; gap:6px;">
            <select id="mfBrainBookSel" class="mf-dg-select">${bookOpts}</select>
            <input id="mfBrainTagInput" class="mf-dg-input" type="text" value="${activeBrainTag !== 'ALL' ? esc(activeBrainTag) : '#Focus'}" placeholder="#Tag" />
            <input id="mfBrainPageInput" class="mf-dg-input" type="number" min="0" placeholder="Pg #" />
          </div>
          <button type="button" class="mf-dg-btn primary" style="width:100%;" onclick="window.addSecondBrainNote()">
            ➕ Save to Second Brain
          </button>
        </div>

        <div class="mf-smart-pills-scroll" id="mfBrainTagPills"></div>
        <div class="mf-smart-body" id="mfBrainNotesBody"></div>
      </div>
    `;

    ov.style.display = 'flex';
    renderSecondBrainContent();
  };

  window.closeSecondBrainHub = function () {
    const ov = document.getElementById('mfSecondBrainOverlay');
    if (ov) ov.style.display = 'none';
  };

  window.setSecondBrainFilterTag = function (tag) {
    activeBrainTag = tag || 'ALL';
    renderSecondBrainContent();
  };

  window.addSecondBrainNote = function () {
    const txtEl = document.getElementById('mfBrainNoteInput');
    const bookEl = document.getElementById('mfBrainBookSel');
    const tagEl = document.getElementById('mfBrainTagInput');
    const pgEl = document.getElementById('mfBrainPageInput');

    const text = txtEl ? txtEl.value.trim() : '';
    if (!text) {
      if (typeof window.showToast === 'function') window.showToast('Pehle koi note/idea likhein!');
      return;
    }
    let tag = (tagEl ? tagEl.value.trim() : '') || '#Focus';
    if (!tag.startsWith('#')) tag = '#' + tag;

    const arr = safeParse(BRAIN_KEY, []);
    arr.unshift({
      id: 'sb_' + Date.now(),
      text: text,
      tag: tag,
      bookTitle: bookEl ? bookEl.value : 'General Reading',
      page: pgEl && pgEl.value ? parseInt(pgEl.value, 10) : 0,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(BRAIN_KEY, JSON.stringify(arr.slice(0, 500)));

    if (txtEl) txtEl.value = '';
    activeBrainTag = tag;
    renderSecondBrainContent();
    refreshSmartHubCounts();
    if (typeof window.showToast === 'function') window.showToast(`Saved under ${tag} 🔗`);
  };

  window.deleteSecondBrainNote = function (id) {
    const arr = safeParse(BRAIN_KEY, []).filter(function (n) { return n.id !== id; });
    localStorage.setItem(BRAIN_KEY, JSON.stringify(arr));
    renderSecondBrainContent();
    refreshSmartHubCounts();
  };

  window.copyTextQuick = function (txt) {
    try {
      navigator.clipboard.writeText(txt);
      if (typeof window.showToast === 'function') window.showToast('📋 Copied!');
    } catch (e) {}
  };

  function renderSecondBrainContent() {
    const pillsEl = document.getElementById('mfBrainTagPills');
    const bodyEl = document.getElementById('mfBrainNotesBody');
    if (!pillsEl || !bodyEl) return;

    const all = collectAllTaggedNotes();
    const counts = {};
    all.forEach(function (it) {
      const t = it.tag || '#Notes';
      counts[t] = (counts[t] || 0) + 1;
    });

    const tags = Object.keys(counts).sort();
    pillsEl.innerHTML = [
      `<button type="button" class="mf-smart-pill ${activeBrainTag === 'ALL' ? 'active' : ''}" onclick="window.setSecondBrainFilterTag('ALL')">All (${all.length})</button>`,
      ...tags.map(function (t) {
        return `<button type="button" class="mf-smart-pill ${activeBrainTag.toLowerCase() === t.toLowerCase() ? 'active' : ''}" onclick="window.setSecondBrainFilterTag('${esc(t)}')">${esc(t)} (${counts[t]})</button>`;
      })
    ].join('');

    const filtered = activeBrainTag === 'ALL'
      ? all
      : all.filter(function (it) { return (it.tag || '').toLowerCase() === activeBrainTag.toLowerCase(); });

    if (filtered.length === 0) {
      bodyEl.innerHTML = `
        <div style="text-align:center; padding:30px 14px; color:#94a3b8; font-size:13px;">
          🔗 Abhi koi tagged note nahi hai.<br/>Upar se apna pehla <strong>#Focus</strong> ya <strong>#Mindset</strong> insight add karein!
        </div>`;
      return;
    }

    bodyEl.innerHTML = filtered.map(function (it) {
      const delBtn = it.source === 'brain'
        ? `<button type="button" class="mf-lend-btn" style="padding:3px 8px;color:#f87171;" onclick="event.stopPropagation(); window.deleteSecondBrainNote('${esc(it.id)}')">🗑️</button>`
        : '';
      return `
        <div class="mf-result-card" onclick="window.copyTextQuick('${esc(it.text)}')">
          <div class="mf-result-top">
            <span class="mf-result-kind brain">${esc(it.tag)}</span>
            <div style="display:flex; gap:6px; align-items:center;">
              <span style="font-size:11px; color:#fbbf24; font-weight:600;">📖 ${esc(String(it.bookTitle).slice(0, 26))}${it.page ? ' • p.' + it.page : ''}</span>
              ${delBtn}
            </div>
          </div>
          <div class="mf-result-title" style="font-weight:500; line-height:1.45;">${esc(it.text)}</div>
        </div>
      `;
    }).join('');
  }

  /* ==========================================================================
     #5 UNIVERSAL 1-BOX SEARCH (Books + Notes/#Tags + Quotes + Dict + Lent)
     ========================================================================== */
  let searchFilter = 'ALL';

  window.openUniversalSearchModal = function () {
    let ov = document.getElementById('mfUniversalSearchOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mfUniversalSearchOverlay';
      ov.className = 'mf-smart-modal-overlay';
      ov.addEventListener('click', function (e) {
        if (e.target === ov) window.closeUniversalSearchModal();
      });
      document.body.appendChild(ov);
    }

    ov.innerHTML = `
      <div class="mf-smart-modal-card" onclick="event.stopPropagation()">
        <div class="mf-smart-modal-head">
          <div class="mf-smart-modal-title">🔍 Universal Smart Search</div>
          <button type="button" class="mf-smart-close-btn" onclick="window.closeUniversalSearchModal()">&times;</button>
        </div>

        <div class="mf-smart-search-box">
          <input id="mfUniSearchInput" class="mf-smart-search-input" type="text" placeholder="Book, #tag, note, quote, dost ya shabd likhein..." oninput="window.runUniversalSearch(this.value)" />
        </div>

        <div class="mf-smart-pills-scroll" id="mfUniSearchPills">
          <button type="button" class="mf-smart-pill ${searchFilter==='ALL'?'active':''}" onclick="window.setUniSearchFilter('ALL')">All</button>
          <button type="button" class="mf-smart-pill ${searchFilter==='books'?'active':''}" onclick="window.setUniSearchFilter('books')">📚 Books</button>
          <button type="button" class="mf-smart-pill ${searchFilter==='brain'?'active':''}" onclick="window.setUniSearchFilter('brain')">🔗 Notes & #Tags</button>
          <button type="button" class="mf-smart-pill ${searchFilter==='quotes'?'active':''}" onclick="window.setUniSearchFilter('quotes')">✨ Quotes</button>
          <button type="button" class="mf-smart-pill ${searchFilter==='dict'?'active':''}" onclick="window.setUniSearchFilter('dict')">📖 Dictionary</button>
          <button type="button" class="mf-smart-pill ${searchFilter==='lent'?'active':''}" onclick="window.setUniSearchFilter('lent')">🤝 Lent</button>
        </div>

        <div class="mf-smart-body" id="mfUniSearchResults"></div>
      </div>
    `;

    ov.style.display = 'flex';
    const inp = document.getElementById('mfUniSearchInput');
    if (inp) {
      setTimeout(function () { inp.focus(); }, 60);
    }
    window.runUniversalSearch('');
  };

  window.closeUniversalSearchModal = function () {
    const ov = document.getElementById('mfUniversalSearchOverlay');
    if (ov) ov.style.display = 'none';
  };

  window.setUniSearchFilter = function (f) {
    searchFilter = f || 'ALL';
    document.querySelectorAll('#mfUniSearchPills .mf-smart-pill').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('onclick').includes("'" + searchFilter + "'"));
    });
    const inp = document.getElementById('mfUniSearchInput');
    window.runUniversalSearch(inp ? inp.value : '');
  };

  window.runUniversalSearch = function (query) {
    const body = document.getElementById('mfUniSearchResults');
    if (!body) return;
    const q = (query || '').trim().toLowerCase();
    const results = [];

    // 1. Books
    if (searchFilter === 'ALL' || searchFilter === 'books') {
      const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
      books.forEach(function (b, idx) {
        const hay = `${b.title || ''} ${b.author || ''} ${b.category || ''} ${b.takeaway || ''}`.toLowerCase();
        if (!q || hay.includes(q)) {
          if (results.length < 35) {
            results.push({
              kind: 'Book',
              cls: '',
              title: b.title || 'Untitled',
              sub: `${b.author || 'Unknown'} • ${b.status || ''} • p.${b.current_page || 0}/${b.pages || b.total_pages || 200}`,
              action: `window.closeUniversalSearchModal(); if(typeof openBookDetailViewByIndex==='function') openBookDetailViewByIndex(${idx});`
            });
          }
        }
      });
    }

    // 2. Second Brain + Notes
    if (searchFilter === 'ALL' || searchFilter === 'brain') {
      collectAllTaggedNotes().forEach(function (it) {
        const hay = `${it.text} ${it.tag} ${it.bookTitle}`.toLowerCase();
        if (!q || hay.includes(q)) {
          results.push({
            kind: it.tag,
            cls: 'brain',
            title: it.text.slice(0, 120),
            sub: `📖 ${it.bookTitle}${it.page ? ' • p.' + it.page : ''}`,
            action: `window.closeUniversalSearchModal(); window.openSecondBrainHub('${esc(it.tag)}');`
          });
        }
      });
    }

    // 3. Saved Quotes
    if (searchFilter === 'ALL' || searchFilter === 'quotes') {
      const quotes = safeParse('mf_saved_quotes', []);
      if (Array.isArray(quotes)) {
        quotes.forEach(function (qt) {
          const text = (qt && (qt.text || qt.quote)) || (typeof qt === 'string' ? qt : '');
          const author = (qt && (qt.author || qt.book)) || 'Saved Quote';
          if (text && (!q || text.toLowerCase().includes(q) || author.toLowerCase().includes(q))) {
            results.push({
              kind: 'Quote',
              cls: 'brain',
              title: `"${text.slice(0, 120)}"`,
              sub: `✨ ${author}`,
              action: `window.copyTextQuick('${esc(text)}');`
            });
          }
        });
      }
    }

    // 4. Dictionary Words (English + Hindi)
    if (searchFilter === 'ALL' || searchFilter === 'dict') {
      const words = (typeof window.DICTIONARY_WORDS !== 'undefined' && Array.isArray(window.DICTIONARY_WORDS))
        ? window.DICTIONARY_WORDS
        : (typeof DICTIONARY_WORDS !== 'undefined' && Array.isArray(DICTIONARY_WORDS) ? DICTIONARY_WORDS : []);
      let dictCount = 0;
      for (let i = 0; i < words.length && dictCount < 12; i++) {
        const w = words[i];
        const hay = `${w.word || ''} ${w.hindi || ''} ${w.definition || ''}`.toLowerCase();
        if ((q && hay.includes(q)) || (!q && searchFilter === 'dict')) {
          dictCount++;
          results.push({
            kind: 'Dictionary',
            cls: 'dict',
            title: `${w.word} — ${w.hindi || ''}`,
            sub: `${w.phonetic || ''} (${w.type || ''}) • ${w.definition || ''}`,
            action: `if(typeof speakDictionaryWord==='function') speakDictionaryWord('${esc(w.word)}');`
          });
        }
      }
    }

    // 5. Lent Books
    if (searchFilter === 'ALL' || searchFilter === 'lent') {
      const recs = safeParse('mf_lending_records', []);
      if (Array.isArray(recs)) {
        recs.filter(function (r) { return r && !r.returned; }).forEach(function (r) {
          const hay = `${r.bookTitle || ''} ${r.borrower || ''}`.toLowerCase();
          if (!q || hay.includes(q)) {
            results.push({
              kind: 'Lent Out',
              cls: 'lent',
              title: `${r.bookTitle} → ${r.borrower}`,
              sub: `🤝 Given on ${r.lendDate || 'Earlier'} • Tap to send WhatsApp reminder`,
              action: `window.sendLendingWhatsAppReminder('${esc(r.id)}');`
            });
          }
        });
      }
    }

    const shown = results.slice(0, 35);
    if (shown.length === 0) {
      body.innerHTML = `
        <div style="text-align:center; padding:32px 12px; color:#94a3b8; font-size:13px;">
          🔍 "${esc(query)}" se milta julta koi result nahi mila.
        </div>`;
      return;
    }

    body.innerHTML = shown.map(function (r) {
      return `
        <div class="mf-result-card" onclick="${r.action}">
          <div class="mf-result-top">
            <span class="mf-result-kind ${r.cls}">${esc(r.kind)}</span>
          </div>
          <div class="mf-result-title">${esc(r.title)}</div>
          <div class="mf-result-sub">${esc(r.sub)}</div>
        </div>
      `;
    }).join('');
  };

  /* ==========================================================================
     #6 LENDING DUE ALERT + 1-TAP WHATSAPP REMINDER
     ========================================================================== */
  function daysSince(dateStr) {
    if (!dateStr) return 0;
    const t = new Date(dateStr).getTime();
    if (isNaN(t)) return 0;
    return Math.max(0, Math.floor((Date.now() - t) / 86400000));
  }

  window.sendLendingWhatsAppReminder = function (recId) {
    const recs = safeParse('mf_lending_records', []);
    const rec = recs.find(function (r) { return r && r.id === recId; });
    if (!rec) return;

    const days = daysSince(rec.lendDate);
    const userName = (window.state && window.state.profile && window.state.profile.name) || 'Ankit';
    const msg = `Namaste ${rec.borrower || 'Dost'}! 🙏 Meri kitab "${rec.bookTitle}" aapke paas ${days > 0 ? days + ' din' : 'kuch dino'} se hai. Jab aapki reading complete ho jaye to bata dena, main wapas le lunga 😊 — ${userName}`;

    const cleanPhone = String(rec.phone || '').replace(/\D/g, '');
    if (cleanPhone.length >= 10) {
      const fullPhone = cleanPhone.length === 10 ? ('91' + cleanPhone) : cleanPhone;
      window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(msg)}`, '_blank');
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
    }
    if (typeof window.showToast === 'function') window.showToast('💬 WhatsApp reminder khul raha hai!');
  };

  window.setLendingDueModal = function (recId) {
    const recs = safeParse('mf_lending_records', []);
    const idx = recs.findIndex(function (r) { return r && r.id === recId; });
    if (idx < 0) return;

    const curDue = recs[idx].dueDays || 14;
    const daysAns = prompt(`"${recs[idx].bookTitle}" kitne din me wapas chahiye? (Days):`, String(curDue));
    if (daysAns === null) return;
    const dNum = Math.max(1, parseInt(daysAns, 10) || 14);
    recs[idx].dueDays = dNum;

    const phoneAns = prompt(`${recs[idx].borrower || 'Friend'} ka WhatsApp number daalein (Optional, 10 digit):`, recs[idx].phone || '');
    if (phoneAns !== null) {
      recs[idx].phone = phoneAns.trim();
    }

    localStorage.setItem('mf_lending_records', JSON.stringify(recs));
    if (typeof window.loadLendingRecords === 'function') window.loadLendingRecords();
    renderLendingAlertCard();
    if (typeof window.showToast === 'function') window.showToast(`📅 Due alert set: ${dNum} din!`);
  };

  window.quickMarkLendReturned = function (recId) {
    const recs = safeParse('mf_lending_records', []);
    const idx = recs.findIndex(function (r) { return r && r.id === recId; });
    if (idx < 0) return;
    recs[idx].returned = true;
    recs[idx].returnDate = new Date().toISOString().slice(0, 10);
    localStorage.setItem('mf_lending_records', JSON.stringify(recs));

    // Also update state.books status if matching book was marked LENT
    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    const matching = books.find(function (b) {
      return b && (b.id === recs[idx].bookId || b.title === recs[idx].bookTitle) && b.status === 'LENT';
    });
    if (matching) {
      matching.status = 'DONE';
      if (typeof window.saveBooks === 'function') window.saveBooks();
    }

    if (typeof window.loadLendingRecords === 'function') window.loadLendingRecords();
    if (typeof window.renderBookLendingView === 'function') window.renderBookLendingView();
    renderLendingAlertCard();
    if (typeof window.showToast === 'function') window.showToast('✅ Kitab returned mark ho gayi!');
  };

  function renderLendingAlertCard() {
    const home = document.getElementById('viewHome');
    if (!home) return;

    const recs = safeParse('mf_lending_records', []).filter(function (r) { return r && !r.returned; });
    let card = document.getElementById('mfLendingAlertCard');

    if (recs.length === 0) {
      if (card) card.style.display = 'none';
      return;
    }

    if (!card) {
      card = document.createElement('div');
      card.id = 'mfLendingAlertCard';
      card.className = 'mf-lending-alert-card';
      card.setAttribute('data-home-sec', 'lendingAlert');
      home.appendChild(card);
    }

    card.innerHTML = `
      <div class="mf-lending-alert-head">
        <div class="mf-lending-alert-title">🤝 Udhaar Di Hui Kitabein (${recs.length})</div>
        <button type="button" class="mf-lend-btn" style="padding:4px 9px;" onclick="if(typeof navigateToSubView==='function') navigateToSubView('bookLending')">View All</button>
      </div>
      ${recs.slice(0, 3).map(function (r) {
        const d = daysSince(r.lendDate);
        const due = r.dueDays || 14;
        const isOverdue = d >= due;
        return `
          <div class="mf-lending-item-row">
            <div class="mf-lending-item-info">
              <div>
                <div class="mf-lending-book-name">📖 ${esc(r.bookTitle)}</div>
                <div class="mf-lending-borrower-sub">👤 ${esc(r.borrower || 'Friend')} ke paas hai</div>
              </div>
              <span class="mf-lending-days-badge ${isOverdue ? 'overdue' : ''}">
                ${isOverdue ? '⚠️ ' : ''}${d} din (Due: ${due}d)
              </span>
            </div>
            <div class="mf-lending-btn-row">
              <button type="button" class="mf-lend-btn wa" onclick="window.sendLendingWhatsAppReminder('${esc(r.id)}')">💬 WhatsApp</button>
              <button type="button" class="mf-lend-btn" onclick="window.setLendingDueModal('${esc(r.id)}')">📅 Due</button>
              <button type="button" class="mf-lend-btn done" onclick="window.quickMarkLendReturned('${esc(r.id)}')">✅ Wapas Mili</button>
            </div>
          </div>
        `;
      }).join('')}
    `;

    applySmartHomeSectionsOrder();
  }

  /* ==========================================================================
     HOME BAR + HEADER SHORTCUT + HOME FEED DISPLAY REGISTRATION
     ========================================================================== */
  function refreshSmartHubCounts() {
    const brainSub = document.getElementById('mfHubBrainCountSub');
    if (brainSub) {
      const count = collectAllTaggedNotes().length;
      brainSub.innerText = count > 0 ? `${count} tagged insights` : 'Topic-wise notes (#Focus)';
    }
  }

  function ensureSmartHubBarMounted() {
    const home = document.getElementById('viewHome');
    if (!home) return;
    if (!document.getElementById('mfSmartHubBar')) {
      const bar = document.createElement('div');
      bar.id = 'mfSmartHubBar';
      bar.className = 'mf-smart-hub-bar';
      bar.setAttribute('data-home-sec', 'smartTools');
      bar.innerHTML = `
        <button type="button" class="mf-hub-pill-btn" onclick="window.openUniversalSearchModal()">
          <div class="mf-hub-pill-icon search">🔍</div>
          <div class="mf-hub-pill-meta">
            <div class="mf-hub-pill-title">Sab Khojo</div>
            <div class="mf-hub-pill-sub">Books, Notes, Shabd</div>
          </div>
        </button>
        <button type="button" class="mf-hub-pill-btn" onclick="window.openSecondBrainHub('ALL')">
          <div class="mf-hub-pill-icon brain">🔗</div>
          <div class="mf-hub-pill-meta">
            <div class="mf-hub-pill-title">#Tags Brain</div>
            <div class="mf-hub-pill-sub" id="mfHubBrainCountSub">Topic-wise notes</div>
          </div>
        </button>
      `;
      home.appendChild(bar);
    }
    refreshSmartHubCounts();
  }

  function injectHeaderSmartSearchTrigger() {
    const headerRight = document.querySelector('.header-right');
    if (headerRight && !document.getElementById('headerSmartBrainBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'headerSmartBrainBtn';
      btn.className = 'header-icon-btn';
      btn.title = 'Universal Search & #Tags (Ctrl+K)';
      btn.innerHTML = `<span style="font-size:15px;">🧠</span>`;
      btn.onclick = function () {
        window.openUniversalSearchModal();
      };
      const searchBtn = document.getElementById('headerSearchBtn');
      if (searchBtn) headerRight.insertBefore(btn, searchBtn);
      else headerRight.prepend(btn);
    }
  }

  function ensureSmartSectionsInHomeFeedDisplay() {
    const extras = [
      { id: 'smartTools', name: 'Smart Search & #Tags', icon: '🔍', desc: 'Universal Search & Second Brain quick bar', visible: true },
      { id: 'lendingAlert', name: 'Lending Due Alerts', icon: '🤝', desc: 'Udhaar kitabon ke WhatsApp reminders', visible: true }
    ];

    try {
      if (typeof DEFAULT_HOME_SECTIONS !== 'undefined' && Array.isArray(DEFAULT_HOME_SECTIONS)) {
        extras.forEach(function (ex) {
          if (!DEFAULT_HOME_SECTIONS.some(function (s) { return s.id === ex.id; })) {
            DEFAULT_HOME_SECTIONS.push(Object.assign({}, ex));
          }
        });
      }
      if (window.state && Array.isArray(window.state.homeSections)) {
        let added = false;
        extras.forEach(function (ex) {
          if (!window.state.homeSections.some(function (s) { return s.id === ex.id; })) {
            const dgIdx = window.state.homeSections.findIndex(function (s) { return s.id === 'dailyGoal'; });
            if (ex.id === 'smartTools' && dgIdx >= 0) {
              window.state.homeSections.splice(dgIdx + 1, 0, Object.assign({}, ex));
            } else {
              window.state.homeSections.push(Object.assign({}, ex));
            }
            added = true;
          }
        });
        if (added) {
          localStorage.setItem('mf_home_sections_config', JSON.stringify(window.state.homeSections));
        }
      }
    } catch (e) {}
  }

  function applySmartHomeSectionsOrder() {
    const homeView = document.getElementById('viewHome');
    if (!homeView || !window.state || !Array.isArray(window.state.homeSections)) return;

    const map = {
      greeting: document.getElementById('secHomeGreeting'),
      dailyGoal: document.getElementById('mfDailyGoalCard'),
      smartTools: document.getElementById('mfSmartHubBar'),
      lendingAlert: document.getElementById('mfLendingAlertCard'),
      currentlyReading: document.getElementById('secHomeCurrentlyReading'),
      kpiBar: document.getElementById('secHomeKpiBar'),
      statsGrid: document.getElementById('secHomeStatsGrid'),
      featured: document.getElementById('secHomeFeatured')
    };

    const hasLent = safeParse('mf_lending_records', []).some(function (r) { return r && !r.returned; });

    window.state.homeSections.forEach(function (sec) {
      const el = map[sec.id];
      if (el) {
        if (sec.id === 'lendingAlert' && !hasLent) {
          el.style.display = 'none';
        } else {
          el.style.display = sec.visible ? '' : 'none';
        }
        homeView.appendChild(el);
      }
    });
  }

  function wireSmartHubHooks() {
    if (window.__MF_SMART_HUB_WIRED__) return;
    window.__MF_SMART_HUB_WIRED__ = true;

    if (typeof window.applyHomeSectionsConfig === 'function') {
      const origApply = window.applyHomeSectionsConfig;
      window.applyHomeSectionsConfig = function () {
        ensureSmartHubBarMounted();
        ensureSmartSectionsInHomeFeedDisplay();
        try { origApply.apply(this, arguments); } catch (e) {}
        applySmartHomeSectionsOrder();
      };
    }

    if (typeof window.renderHomeSectionsAdjustView === 'function') {
      const origRenderAdj = window.renderHomeSectionsAdjustView;
      window.renderHomeSectionsAdjustView = function () {
        ensureSmartSectionsInHomeFeedDisplay();
        return origRenderAdj.apply(this, arguments);
      };
    }

    if (typeof window.resetHomeSectionsToDefault === 'function') {
      const origResetSmart = window.resetHomeSectionsToDefault;
      window.resetHomeSectionsToDefault = function () {
        ensureSmartSectionsInHomeFeedDisplay();
        const r = origResetSmart.apply(this, arguments);
        ensureSmartSectionsInHomeFeedDisplay();
        applySmartHomeSectionsOrder();
        return r;
      };
    }

    if (typeof window.renderBookLendingView === 'function') {
      const origLend = window.renderBookLendingView;
      window.renderBookLendingView = function () {
        const r = origLend.apply(this, arguments);
        renderLendingAlertCard();
        return r;
      };
    }

    // Ctrl+K shortcut on Desktop/Laptop for Universal Search
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        window.openUniversalSearchModal();
      }
    });
  }

  window.MindFocusSmartHub = {
    refresh: function () {
      refreshSmartHubCounts();
      renderLendingAlertCard();
    }
  };

  function boot() {
    ensureSmartHubBarMounted();
    injectHeaderSmartSearchTrigger();
    wireSmartHubHooks();
    ensureSmartSectionsInHomeFeedDisplay();
    renderLendingAlertCard();
    applySmartHomeSectionsOrder();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 160); });
  } else {
    setTimeout(boot, 160);
  }
})();
