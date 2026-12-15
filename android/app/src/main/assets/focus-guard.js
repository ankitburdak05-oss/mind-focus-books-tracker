/**
 * ============================================================================
 * Mind Focus Books - Focus Guard, Speed/ETA, Resume Marks & 1-Tap Combo Logger
 * Modular Component (v0.1.05) - Zero bloat to app.js / index.html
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

  function getDB() {
    if (window.MindFocusDailyGoal && typeof window.MindFocusDailyGoal.getDB === 'function') {
      const db = window.MindFocusDailyGoal.getDB();
      if (!db.bookSpeeds || typeof db.bookSpeeds !== 'object') db.bookSpeeds = {};
      if (!db.resumeMarks || typeof db.resumeMarks !== 'object') db.resumeMarks = {};
      return db;
    }
    try {
      const raw = JSON.parse(localStorage.getItem('mindfocus.db') || '{}');
      raw.prefs = raw.prefs || { minuteGoal: 20 };
      raw.readLog = raw.readLog || {};
      raw.sessions = raw.sessions || [];
      raw.bookSpeeds = raw.bookSpeeds || {};
      raw.resumeMarks = raw.resumeMarks || {};
      return raw;
    } catch (e) {
      return { prefs: { minuteGoal: 20 }, readLog: {}, sessions: [], bookSpeeds: {}, resumeMarks: {} };
    }
  }

  function persistDB(db) {
    try {
      localStorage.setItem('mindfocus.db', JSON.stringify(db));
    } catch (e) {}
    if (window.MindFocusDailyGoal && typeof window.MindFocusDailyGoal.render === 'function') {
      window.MindFocusDailyGoal.render();
    }
  }

  function bookKeyOf(book) {
    if (!book) return '';
    return String(book.id || book.no || book.title || '').trim();
  }

  function findBookByKeyOrId(val) {
    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    if (!val) return null;
    return books.find(function (b) {
      return b && (String(b.id) === val || String(b.no) === val || String(b.title) === val);
    }) || null;
  }

  /* ==========================================================================
     #2 READING SPEED (Pages/Hr) + EXACT TIME LEFT ("Kitne ghante aur?")
     ========================================================================== */
  function computeBookETA(book) {
    if (!book) return null;
    const total = Number(book.pages || book.total_pages || 0) || 200;
    const current = Number(book.current_page || 0);
    const remaining = Math.max(0, total - current);
    if (remaining === 0) return { done: true, remaining: 0, pph: 0, text: '🎉 Book complete!' };

    const db = getDB();
    const key = bookKeyOf(book);
    const bookSpd = db.bookSpeeds[key];

    let pph = 0;
    let isMeasured = false;
    if (bookSpd && bookSpd.minutes > 0 && bookSpd.pages > 0) {
      pph = Math.round((bookSpd.pages / bookSpd.minutes) * 60);
      isMeasured = true;
    } else {
      // Global average from any measured book speeds
      let sumP = 0, sumM = 0;
      Object.values(db.bookSpeeds || {}).forEach(function (entry) {
        if (entry && entry.pages > 0 && entry.minutes > 0) {
          sumP += entry.pages;
          sumM += entry.minutes;
        }
      });
      if (sumM > 0 && sumP > 0) {
        pph = Math.round((sumP / sumM) * 60);
        isMeasured = true;
      }
    }

    if (!isMeasured || pph < 1) {
      return {
        done: false,
        measured: false,
        remaining: remaining,
        pph: 0,
        text: `⏱️ ${remaining} pages bache • +Log me pages daalein speed dekhne ko`
      };
    }

    pph = Math.max(5, Math.min(180, pph));
    const totalMinsLeft = Math.round((remaining / pph) * 60);
    const h = Math.floor(totalMinsLeft / 60);
    const m = totalMinsLeft % 60;
    const timeStr = h > 0 ? `${h}h ${m}m` : `${m}m`;

    return {
      done: false,
      measured: true,
      remaining: remaining,
      pph: pph,
      text: `⏱️ ~${timeStr} aur lagenge (${pph} p/hr)`
    };
  }

  /* ==========================================================================
     #3 QUICK RESUME MEMORY LINE ("Last Time Kahaan Ruka Tha?")
     ========================================================================== */
  function getResumeMark(book) {
    if (!book) return null;
    const db = getDB();
    const key = bookKeyOf(book);
    return (db.resumeMarks && db.resumeMarks[key]) ? db.resumeMarks[key] : null;
  }

  window.editResumeMarkPrompt = function (event, optionalBookKey) {
    if (event && event.stopPropagation) event.stopPropagation();
    const book = optionalBookKey
      ? findBookByKeyOrId(optionalBookKey)
      : (window.state && window.state.currentBook);
    if (!book) return;

    const existing = getResumeMark(book);
    const curLine = existing ? existing.line : '';
    const ans = prompt(
      `🔖 "${book.title}" me last kahaan ruke the? (1 line yaad rakhne ke liye):`,
      curLine
    );
    if (ans === null) return;

    const db = getDB();
    const key = bookKeyOf(book);
    const trimmed = ans.trim();
    if (!trimmed) {
      delete db.resumeMarks[key];
    } else {
      db.resumeMarks[key] = {
        page: book.current_page || 0,
        line: trimmed,
        updatedAt: new Date().toISOString()
      };
    }
    persistDB(db);
    renderCurrentlyReadingInsights();
    if (typeof window.showToast === 'function') {
      window.showToast(trimmed ? '🔖 Resume bookmark saved!' : 'Resume bookmark cleared');
    }
  };

  function renderCurrentlyReadingInsights() {
    const hero = document.getElementById('secHomeCurrentlyReading');
    const crInfo = hero ? hero.querySelector('.cr-info') : null;
    const book = window.state && window.state.currentBook;
    if (!crInfo || !book) return;

    let wrap = document.getElementById('mfCrInsightsWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'mfCrInsightsWrap';
      wrap.className = 'mf-cr-insights-wrap';
      crInfo.appendChild(wrap);
    }

    const eta = computeBookETA(book);
    const mark = getResumeMark(book);
    const key = bookKeyOf(book);

    const markHTML = mark && mark.line
      ? `<div class="mf-resume-pill" onclick="window.editResumeMarkPrompt(event, '${esc(key)}')" title="Tap to update bookmark">
           <span class="mf-resume-pill-text">🔖 <strong>p.${mark.page || book.current_page || 0}:</strong> ${esc(mark.line)}</span>
           <span class="mf-resume-edit-tag">✏️</span>
         </div>`
      : `<div class="mf-resume-pill" onclick="window.editResumeMarkPrompt(event, '${esc(key)}')" style="opacity:0.82;">
           <span class="mf-resume-pill-text">🔖 + Last line save karein ("kahaan tak padha?")</span>
           <span class="mf-resume-edit-tag">✏️</span>
         </div>`;

    wrap.innerHTML = `
      <div class="mf-cr-pill-row">
        <span class="mf-eta-pill">${eta ? esc(eta.text) : ''}</span>
      </div>
      ${markHTML}
    `;
  }

  /* ==========================================================================
     #7 "1-TAP COMBO LOGGER" (Minutes + Page Progress + Resume Line + #Tag)
     ========================================================================== */
  function saveTaggedIdeaToSecondBrain(noteText, book, pageNo, tag) {
    if (!noteText || !tag) return;
    try {
      const arr = JSON.parse(localStorage.getItem(BRAIN_KEY) || '[]');
      const cleanTag = tag.startsWith('#') ? tag : ('#' + tag);
      arr.unshift({
        id: 'sb_' + Date.now(),
        text: noteText,
        tag: cleanTag,
        bookTitle: book ? book.title : 'General Reading',
        bookId: book ? bookKeyOf(book) : '',
        page: pageNo || 0,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem(BRAIN_KEY, JSON.stringify(arr.slice(0, 500)));
    } catch (e) {}
  }

  function getBooksForComboDropdown() {
    const all = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    const reading = all.filter(function (b) { return (b.status || '').toUpperCase() === 'READING'; });
    const rest = all.filter(function (b) { return (b.status || '').toUpperCase() !== 'READING'; });
    return reading.concat(rest.slice(0, 45));
  }

  window.onComboBookSelectChange = function () {
    const sel = document.getElementById('lg_book');
    const pageHint = document.getElementById('lg_page_hint');
    const pageInp = document.getElementById('lg_new_page');
    if (!sel) return;
    const book = findBookByKeyOrId(sel.value);
    if (book) {
      const cur = Number(book.current_page || 0);
      const tot = Number(book.pages || book.total_pages || 0) || 200;
      if (pageHint) pageHint.innerText = `Abhi: p.${cur} / ${tot}`;
      if (pageInp) {
        pageInp.value = String(cur);
        pageInp.max = String(tot);
      }
    } else {
      if (pageHint) pageHint.innerText = 'Optional';
      if (pageInp) pageInp.value = '';
    }
  };

  window.bumpComboPage = function (delta) {
    const inp = document.getElementById('lg_new_page');
    if (!inp) return;
    const cur = parseInt(inp.value || '0', 10) || 0;
    const maxV = parseInt(inp.max || '99999', 10) || 99999;
    inp.value = String(Math.min(maxV, Math.max(0, cur + delta)));
  };

  window.selectComboTag = function (btn, tagVal) {
    const inp = document.getElementById('lg_tag');
    const already = btn.classList.contains('active');
    document.querySelectorAll('#mfComboTagChips .mf-tag-chip').forEach(function (c) {
      c.classList.remove('active');
    });
    if (!already) {
      btn.classList.add('active');
      if (inp) inp.value = tagVal;
    } else if (inp) {
      inp.value = '';
    }
  };

  function installComboLogger() {
    window.openDailyLogSheet = function () {
      let overlay = document.getElementById('mfDailyLogSheetOverlay');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'mfDailyLogSheetOverlay';
        overlay.className = 'mf-dg-sheet-overlay';
        overlay.addEventListener('click', function (e) {
          if (e.target === overlay && typeof window.closeDailyLogSheet === 'function') {
            window.closeDailyLogSheet();
          }
        });
        document.body.appendChild(overlay);
      }

      const db = getDB();
      const goal = Math.max(1, Number((db.prefs && db.prefs.minuteGoal) || 20));
      const curBook = window.state && window.state.currentBook;
      const curBookKey = curBook ? bookKeyOf(curBook) : '';
      const booksList = getBooksForComboDropdown();

      const optionsHTML = [
        `<option value="">General reading (koi bhi)</option>`,
        ...booksList.map(function (b) {
          const k = bookKeyOf(b);
          const selected = k === curBookKey ? 'selected' : '';
          const tagIcon = (b.status || '').toUpperCase() === 'READING' ? '📖 ' : '';
          return `<option value="${esc(k)}" ${selected}>${tagIcon}${esc(String(b.title || 'Untitled').slice(0, 44))}</option>`;
        })
      ].join('');

      overlay.innerHTML = `
        <div class="mf-dg-sheet" onclick="event.stopPropagation()" style="max-height:88vh; overflow-y:auto;">
          <div class="mf-dg-sheet-head">
            <div class="mf-dg-sheet-title">⚡ Combo Reading Logger</div>
            <button type="button" class="mf-dg-sheet-close" onclick="window.closeDailyLogSheet()">&times;</button>
          </div>

          <div class="mf-dg-field">
            <label for="lg_min">1. Kitne minute padha? (Streak + Goal)</label>
            <input id="lg_min" class="mf-dg-input" type="number" min="1" max="1440" value="${goal}" />
            <div class="mf-dg-chips">
              <button type="button" class="mf-dg-chip" onclick="document.getElementById('lg_min').value=10">10m</button>
              <button type="button" class="mf-dg-chip" onclick="document.getElementById('lg_min').value=20">20m</button>
              <button type="button" class="mf-dg-chip" onclick="document.getElementById('lg_min').value=30">30m</button>
              <button type="button" class="mf-dg-chip" onclick="document.getElementById('lg_min').value=45">45m</button>
              <button type="button" class="mf-dg-chip" onclick="document.getElementById('lg_min').value=60">60m</button>
            </div>
          </div>

          <div class="mf-combo-grid">
            <div class="mf-dg-field">
              <label for="lg_book">2. Book</label>
              <select id="lg_book" class="mf-dg-select" onchange="window.onComboBookSelectChange()">${optionsHTML}</select>
            </div>
            <div class="mf-dg-field">
              <label for="lg_new_page">3. Page <span id="lg_page_hint" style="color:#38bdf8;font-weight:600;"></span></label>
              <div style="display:flex; gap:5px; align-items:center;">
                <input id="lg_new_page" class="mf-dg-input" type="number" min="0" placeholder="Page #" />
                <button type="button" class="mf-dg-chip" onclick="window.bumpComboPage(10)">+10</button>
              </div>
            </div>
          </div>

          <div class="mf-dg-field">
            <label for="lg_resume_line">4. Kahaan ruka / Khaas baat? (Optional)</label>
            <input id="lg_resume_line" class="mf-dg-input" type="text" placeholder="e.g. Page 118 — Dopamine detox ke 3 niyam..." />
          </div>

          <div class="mf-dg-field">
            <label for="lg_tag">5. Topic #Tag (Second Brain me save karein - Optional)</label>
            <div class="mf-tag-chips-row" id="mfComboTagChips">
              <button type="button" class="mf-tag-chip" onclick="window.selectComboTag(this, '#Focus')">#Focus</button>
              <button type="button" class="mf-tag-chip" onclick="window.selectComboTag(this, '#Mindset')">#Mindset</button>
              <button type="button" class="mf-tag-chip" onclick="window.selectComboTag(this, '#Money')">#Money</button>
              <button type="button" class="mf-tag-chip" onclick="window.selectComboTag(this, '#Habits')">#Habits</button>
              <button type="button" class="mf-tag-chip" onclick="window.selectComboTag(this, '#Shayari')">#Shayari</button>
            </div>
            <input id="lg_tag" class="mf-dg-input" type="text" placeholder="Ya apna #Tag likhein (e.g. #Career)" style="margin-top:4px;" />
          </div>

          <button type="button" class="mf-dg-submit-btn" data-act="save-log" onclick="window.saveDailyReadingLog()">
            ✅ Log karo (Minutes + Page + Streak)
          </button>
        </div>
      `;

      overlay.style.display = 'flex';
      window.onComboBookSelectChange();
    };

    window.saveDailyReadingLog = function () {
      const minEl = document.getElementById('lg_min');
      const bookEl = document.getElementById('lg_book');
      const pageEl = document.getElementById('lg_new_page');
      const lineEl = document.getElementById('lg_resume_line');
      const tagEl = document.getElementById('lg_tag');

      const m = Math.max(1, parseInt(minEl ? minEl.value : '20', 10) || 1);
      const bookKey = bookEl ? bookEl.value : '';
      const book = findBookByKeyOrId(bookKey);
      const resumeLine = lineEl ? lineEl.value.trim() : '';
      const tagVal = tagEl ? tagEl.value.trim() : '';

      let pagesDelta = 0;
      let startPage = book ? Number(book.current_page || 0) : 0;
      let endPage = startPage;

      if (book && pageEl && pageEl.value !== '') {
        const parsedPage = Math.max(0, parseInt(pageEl.value, 10) || 0);
        const total = Number(book.pages || book.total_pages || 99999);
        endPage = Math.min(total, parsedPage);
        if (endPage > startPage) {
          pagesDelta = endPage - startPage;
        }
        book.current_page = endPage;
        if (endPage > 0 && book.status !== 'DONE' && book.status !== 'READING') {
          book.status = 'READING';
        }
        if (total < 99999 && endPage >= total) {
          book.status = 'DONE';
        }
        window.state.currentBook = book;
        if (typeof window.saveBooks === 'function') window.saveBooks();
      }

      const db = getDB();
      db.sessions.push({
        id: 'fs_' + Date.now().toString(36),
        bookId: bookKey || null,
        minutes: m,
        pagesDelta: pagesDelta,
        startPage: startPage,
        endPage: endPage,
        at: new Date().toISOString(),
        mode: 'manual'
      });

      // Log into readLog via MindFocusDailyGoal or directly
      const todayD = new Date();
      const todayKey = `${todayD.getFullYear()}-${String(todayD.getMonth() + 1).padStart(2, '0')}-${String(todayD.getDate()).padStart(2, '0')}`;
      db.readLog[todayKey] = (Number(db.readLog[todayKey]) || 0) + m;

      // Update reading speed stats if pages increased
      if (book && pagesDelta > 0) {
        const k = bookKeyOf(book);
        const curSpd = db.bookSpeeds[k] || { pages: 0, minutes: 0 };
        curSpd.pages += pagesDelta;
        curSpd.minutes += m;
        db.bookSpeeds[k] = curSpd;
      }

      // Save Quick Resume Memory Line
      if (book && (resumeLine || pagesDelta > 0)) {
        const k = bookKeyOf(book);
        const oldMark = db.resumeMarks[k] || {};
        db.resumeMarks[k] = {
          page: endPage,
          line: resumeLine || oldMark.line || '',
          updatedAt: new Date().toISOString()
        };
      }

      // Save into Second Brain if tag & note present
      if (resumeLine && tagVal) {
        saveTaggedIdeaToSecondBrain(resumeLine, book, endPage, tagVal);
      }

      persistDB(db);
      if (typeof window.closeDailyLogSheet === 'function') window.closeDailyLogSheet();

      if (typeof window.renderHomeCurrentlyReading === 'function') window.renderHomeCurrentlyReading();
      if (typeof window.renderHomeStats === 'function') window.renderHomeStats();
      if (typeof window.renderLibraryView === 'function') window.renderLibraryView();
      renderCurrentlyReadingInsights();
      if (typeof window.MindFocusSmartHub?.refresh === 'function') window.MindFocusSmartHub.refresh();

      if (typeof window.showToast === 'function') {
        const msg = pagesDelta > 0
          ? `+${m} min aur +${pagesDelta} pages logged! 🔥`
          : `+${m} min logged ✅`;
        window.showToast(msg);
      }
    };
  }

  /* ==========================================================================
     #1 REAL "PHONE MAT CHHUO" FOCUS GUARD (OLED + WakeLock + Distractions)
     ========================================================================== */
  const guardState = {
    active: false,
    distractions: 0,
    leftAt: 0,
    wakeLock: null
  };

  async function requestScreenWakeLock() {
    try {
      if ('wakeLock' in navigator && !guardState.wakeLock) {
        guardState.wakeLock = await navigator.wakeLock.request('screen');
      }
    } catch (e) {}
  }

  function releaseScreenWakeLock() {
    try {
      if (guardState.wakeLock) {
        guardState.wakeLock.release();
        guardState.wakeLock = null;
      }
    } catch (e) {}
  }

  function ensureGuardOverlay() {
    let ov = document.getElementById('mfOledGuardOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mfOledGuardOverlay';
      ov.className = 'mf-oled-guard-overlay';
      ov.innerHTML = `
        <div class="mf-oled-top">
          <div class="mf-oled-shield-pill" id="mfOledShieldBadge">🛡️ 0 Distractions</div>
          <button type="button" class="mf-oled-exit-btn" onclick="window.closeOledFocusGuard()">Minimize</button>
        </div>

        <div class="mf-oled-center">
          <div class="mf-oled-book-badge" id="mfOledBookTitle">Reading Focus Mode</div>
          <div class="mf-oled-clock" id="mfOledClock">25:00</div>
          <div class="mf-oled-status-msg" id="mfOledStatusMsg">
            🔒 Phone lock/wake mode ON hai. Mobile mat chhuo — aaram se apni kitab padho!
          </div>
          <div class="mf-oled-resume-box" id="mfOledResumeBox" style="display:none;"></div>
        </div>

        <div class="mf-oled-controls">
          <button type="button" class="mf-oled-btn" id="mfOledPlayPauseBtn" onclick="window.toggleFocusTimer && window.toggleFocusTimer()">⏸️ Pause</button>
          <button type="button" class="mf-oled-btn" onclick="window.editResumeMarkPrompt(event)">🔖 Resume Note</button>
          <button type="button" class="mf-oled-btn gold" onclick="window.finishGuardAndLog()">✅ Session Poora Hua — Log Karein</button>
        </div>
      `;
      document.body.appendChild(ov);
    }
    return ov;
  }

  function syncOledOverlayUI() {
    const ov = document.getElementById('mfOledGuardOverlay');
    if (!ov || ov.style.display === 'none') return;

    const srcClock = document.getElementById('focusTimeDisplay');
    const oledClock = document.getElementById('mfOledClock');
    if (srcClock && oledClock) oledClock.innerText = srcClock.innerText;

    const srcBtn = document.getElementById('focusPlayBtn');
    const oledBtn = document.getElementById('mfOledPlayPauseBtn');
    if (srcBtn && oledBtn) {
      const isPaused = srcBtn.innerHTML.includes('25b6') || srcBtn.innerText.includes('▶');
      oledBtn.innerText = isPaused ? '▶ Resume' : '⏸️ Pause';
    }

    const shield = document.getElementById('mfOledShieldBadge');
    if (shield) {
      if (guardState.distractions === 0) {
        shield.className = 'mf-oled-shield-pill';
        shield.innerText = '🛡️ 0 Distractions';
      } else {
        shield.className = 'mf-oled-shield-pill warn';
        shield.innerText = `⚠️ ${guardState.distractions}x App Chhoda`;
      }
    }

    const book = window.state && window.state.currentBook;
    const bookEl = document.getElementById('mfOledBookTitle');
    if (bookEl) bookEl.innerText = book ? `📖 ${book.title}` : '📖 Deep Reading Session';

    const resumeEl = document.getElementById('mfOledResumeBox');
    const mark = getResumeMark(book);
    if (resumeEl) {
      if (mark && mark.line) {
        resumeEl.style.display = 'block';
        resumeEl.innerText = `🔖 Last stop (p.${mark.page || book?.current_page || 0}): ${mark.line}`;
      } else {
        resumeEl.style.display = 'none';
      }
    }
  }

  window.openOledFocusGuard = function () {
    const ov = ensureGuardOverlay();
    guardState.active = true;
    guardState.distractions = 0;
    ov.style.display = 'flex';
    requestScreenWakeLock();

    // Auto-start timer if not already running
    const playBtn = document.getElementById('focusPlayBtn');
    const isStopped = playBtn && (playBtn.innerHTML.includes('25b6') || playBtn.innerText.includes('▶'));
    if (isStopped && typeof window.toggleFocusTimer === 'function') {
      window.toggleFocusTimer();
    }
    syncOledOverlayUI();
  };

  window.closeOledFocusGuard = function () {
    const ov = document.getElementById('mfOledGuardOverlay');
    if (ov) ov.style.display = 'none';
    guardState.active = false;
    releaseScreenWakeLock();
  };

  window.finishGuardAndLog = function () {
    const dCount = guardState.distractions;
    window.closeOledFocusGuard();
    if (typeof window.finishAndLogFocusSession === 'function') {
      window.finishAndLogFocusSession();
    }
    if (dCount === 0 && typeof window.showToast === 'function') {
      setTimeout(function () {
        window.showToast('🛡️ Shaandar! 0 Distractions — Pure Focus!');
      }, 600);
    }
  };

  function injectFocusGuardLaunchButton() {
    const screen = document.querySelector('#viewFocusTimer .focus-timer-screen');
    if (!screen || document.getElementById('mfFocusGuardLaunchBar')) return;

    const bar = document.createElement('div');
    bar.id = 'mfFocusGuardLaunchBar';
    bar.className = 'mf-focus-guard-launch-bar';
    bar.innerHTML = `
      <button type="button" class="mf-focus-guard-toggle-btn" onclick="window.openOledFocusGuard()">
        <span>🔒</span>
        <span>OLED Anti-Distraction Screen Chalayein</span>
      </button>
    `;
    const quote = screen.querySelector('.focus-quote-box');
    if (quote) screen.insertBefore(bar, quote);
    else screen.appendChild(bar);
  }

  // Distraction detector when user switches apps during Focus Guard
  document.addEventListener('visibilitychange', function () {
    if (!guardState.active) return;
    if (document.hidden) {
      guardState.leftAt = Date.now();
    } else {
      if (guardState.leftAt && Date.now() - guardState.leftAt > 900) {
        guardState.distractions += 1;
        syncOledOverlayUI();
        const msgEl = document.getElementById('mfOledStatusMsg');
        if (msgEl) {
          msgEl.innerHTML = `<span style="color:#f87171;font-weight:700;">⚠️ Dhyaan bhatka! (${guardState.distractions} baar phone chalaya)</span> — Mobile rakho, wapas kitab par aao 📖`;
        }
        if (typeof window.showToast === 'function') {
          window.showToast(`⚠️ Distraction #${guardState.distractions}: Phone mat chalao, padhai par dhyan do!`);
        }
      }
      requestScreenWakeLock();
    }
  });

  function wireFocusGuardHooks() {
    if (window.__MF_FOCUS_GUARD_WIRED__) return;
    window.__MF_FOCUS_GUARD_WIRED__ = true;

    installComboLogger();

    if (typeof window.renderHomeCurrentlyReading === 'function') {
      const origCr = window.renderHomeCurrentlyReading;
      window.renderHomeCurrentlyReading = function () {
        const r = origCr.apply(this, arguments);
        renderCurrentlyReadingInsights();
        return r;
      };
    }

    if (typeof window.updateFocusTimerDisplay === 'function') {
      const origUpd = window.updateFocusTimerDisplay;
      window.updateFocusTimerDisplay = function () {
        const r = origUpd.apply(this, arguments);
        injectFocusGuardLaunchButton();
        syncOledOverlayUI();
        return r;
      };
    }

    // Wrap getMasterExportBundle so bookSpeeds, resumeMarks & secondBrainNotes are backed up too!
    if (typeof window.getMasterExportBundle === 'function') {
      const origBundle = window.getMasterExportBundle;
      window.getMasterExportBundle = function () {
        const b = origBundle.apply(this, arguments) || {};
        try { b.secondBrainNotes = JSON.parse(localStorage.getItem(BRAIN_KEY) || '[]'); } catch (e) {}
        return b;
      };
    }
  }

  window.MindFocusCompanion = {
    computeBookETA: computeBookETA,
    getResumeMark: getResumeMark,
    refresh: function () {
      renderCurrentlyReadingInsights();
      injectFocusGuardLaunchButton();
    }
  };

  function boot() {
    wireFocusGuardHooks();
    renderCurrentlyReadingInsights();
    injectFocusGuardLaunchButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 120); });
  } else {
    setTimeout(boot, 120);
  }
})();
