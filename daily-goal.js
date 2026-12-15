/**
 * ============================================================================
 * Mind Focus Books - "Aaj ka goal" & Strict Reading/Streak Engine (v0.1.01)
 * Single source of truth: DB.readLog ("YYYY-MM-DD": minutes) + DB.sessions
 * Rules:
 *   1. Streak ONLY increments when minutes are logged (+Log -> "Log karo" or
 *      Focus timer / stopwatch 1+ min session saved).
 *   2. App open, browsing, viewing Home, notes, book status, or page progress
 *      NEVER auto-log minutes or inflate streak.
 *   3. Silent by default (no "tak" click sounds).
 * ============================================================================
 */

(function () {
  'use strict';

  const DB_KEY = 'mindfocus.db';

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function isoDate(d) {
    const dt = d ? new Date(d) : new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayISO() {
    return isoDate(new Date());
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function fmtMinutes(min) {
    const m = Math.max(0, Math.round(Number(min) || 0));
    if (m < 60) return String(m);
    const h = Math.floor(m / 60);
    const r = m % 60;
    return r ? `${h}h ${r}m (${m})` : `${h}h (${m})`;
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object') {
        parsed.prefs = parsed.prefs || { minuteGoal: 20, yearlyGoal: 12 };
        if (!parsed.prefs.minuteGoal || parsed.prefs.minuteGoal < 1) parsed.prefs.minuteGoal = 20;
        parsed.readLog = parsed.readLog && typeof parsed.readLog === 'object' ? parsed.readLog : {};
        parsed.sessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
        return parsed;
      }
    } catch (e) {
      console.warn('daily-goal loadDb error:', e);
    }
    return {
      prefs: { minuteGoal: 20, yearlyGoal: 12 },
      readLog: {},
      sessions: [],
      legacyMinutes: 0
    };
  }

  let DB = loadDb();

  function saveDb() {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(DB));
    } catch (e) {
      console.warn('daily-goal saveDb error:', e);
    }
    syncAppStateFromDb();
  }

  /**
   * Core Logging Engine: single source of truth for reading minutes & streak
   */
  function logRead(minutes, dateKey) {
    const m = Math.max(0, Math.round(Number(minutes) || 0));
    if (m <= 0) return;
    const k = dateKey || todayISO();
    DB.readLog[k] = (Number(DB.readLog[k]) || 0) + m;
  }

  /**
   * Convert an ISO timestamp string to local YYYY-MM-DD key
   */
  function sessionDateKey(atStr) {
    if (!atStr) return '';
    const d = new Date(atStr);
    if (!isNaN(d.getTime())) return isoDate(d);
    return String(atStr).slice(0, 10);
  }

  /**
   * Strict Streak Calculation:
   * - Collects dates with DB.readLog[date] > 0 or valid session minutes > 0
   * - If today is logged, count consecutive days back from today (active: true)
   * - Else if yesterday is logged, count consecutive days back from yesterday (active: false, not broken yet)
   * - Else streak = 0
   */
  function streakInfo() {
    const keys = new Set(
      Object.keys(DB.readLog).filter(function (k) {
        return (Number(DB.readLog[k]) || 0) > 0;
      })
    );
    DB.sessions.forEach(function (s) {
      if (s && (Number(s.minutes) || 0) > 0) {
        const sk = sessionDateKey(s.at);
        if (sk) keys.add(sk);
      }
    });

    const d = new Date();
    let streak = 0;
    const today = todayISO();

    if (!keys.has(today)) {
      d.setDate(d.getDate() - 1); // aaj nahi padha to kal se dekho
      if (!keys.has(isoDate(d))) {
        const sorted = Array.from(keys).sort();
        return { streak: 0, last: sorted.pop() || null, active: false };
      }
    }

    while (keys.has(isoDate(d))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }

    const sortedKeys = Array.from(keys).sort();
    return {
      streak: streak,
      last: sortedKeys.pop() || null,
      active: keys.has(today)
    };
  }

  function stats() {
    const loggedTotal = Object.values(DB.readLog).reduce(function (a, v) {
      return a + (Number(v) || 0);
    }, 0);
    const todayMin = Number(DB.readLog[todayISO()]) || 0;
    return {
      minutes: loggedTotal + (Number(DB.legacyMinutes) || 0),
      minutesToday: todayMin,
      streak: streakInfo()
    };
  }

  /**
   * Sync true DB stats back into existing Mind Focus Books state & DOM displays
   * so Home KPI bar, Profile streak, and Reading Time reflect real logged data.
   */
  function syncAppStateFromDb() {
    const st = stats();
    try {
      if (window.state && window.state.stats) {
        window.state.stats.readingStreak = st.streak.streak;
        window.state.stats.totalMinutesRead = st.minutes;
        if (st.streak.last) {
          window.state.stats.lastReadDate = st.streak.last;
        }
        if (typeof window.saveStats === 'function') {
          window.saveStats();
        }
      }
    } catch (e) {}
    applyStrictStatsToDOM(st);
  }

  function applyStrictStatsToDOM(st) {
    const cur = st || stats();
    const kpiStrk = document.getElementById('kpiStreakVal');
    if (kpiStrk) kpiStrk.innerText = `${cur.streak.streak} Days`;

    const statStreak = document.getElementById('statReadingStreak');
    if (statStreak) statStreak.innerText = `${cur.streak.streak} days`;

    const profStreak = document.getElementById('profileStatStreak');
    if (profStreak) profStreak.innerText = String(cur.streak.streak);

    const statTime = document.getElementById('statReadingTime');
    if (statTime) {
      const h = Math.floor(cur.minutes / 60);
      const m = cur.minutes % 60;
      statTime.innerText = `${h}h ${m}m`;
    }
  }

  /**
   * Render / Update "Aaj ka goal" Card inside #viewHome
   */
  function ensureGoalCardMounted() {
    const home = document.getElementById('viewHome');
    if (!home) return null;

    let card = document.getElementById('mfDailyGoalCard');
    if (!card) {
      card = document.createElement('div');
      card.id = 'mfDailyGoalCard';
      card.className = 'mf-daily-goal-card';
      card.setAttribute('data-home-sec', 'dailyGoal');

      const crHero = document.getElementById('secHomeCurrentlyReading');
      const updateBanner = document.getElementById('homeUpdateCard');
      const greeting = document.getElementById('secHomeGreeting');

      if (crHero && crHero.parentNode === home) {
        home.insertBefore(card, crHero);
      } else if (updateBanner && updateBanner.parentNode === home) {
        home.insertBefore(card, updateBanner.nextSibling);
      } else if (greeting && greeting.parentNode === home) {
        home.insertBefore(card, greeting.nextSibling);
      } else {
        home.prepend(card);
      }
    }
    return card;
  }

  function renderGoalCard() {
    const card = ensureGoalCardMounted();
    if (!card) return;

    const s = stats();
    const goal = Math.max(1, Number(DB.prefs.minuteGoal) || 20);
    const todayPct = clamp((s.minutesToday / goal) * 100, 0, 100);
    const isComplete = s.minutesToday >= goal;

    card.innerHTML = `
      <div class="mf-dg-top">
        <div class="mf-dg-title-wrap">
          <div class="mf-dg-title-row">
            <span class="mf-dg-title">Aaj ka goal</span>
            <span class="mf-dg-streak-pill ${s.streak.active ? 'active' : ''}" id="mfDgStreakBadge">
              🔥 ${s.streak.streak} din
            </span>
            <button type="button" class="mf-dg-edit-goal-btn" title="Daily goal minutes badlein" onclick="window.editDailyMinuteGoal()">⚙️</button>
          </div>
          <div class="mf-dg-sub" id="mfDgGoalText">
            ${fmtMinutes(s.minutesToday)} / ${goal} min ${s.streak.active ? '· aaj padh liya ✅' : '· abhi baaki hai'}
          </div>
        </div>
        <div class="mf-dg-actions">
          <button type="button" class="mf-dg-btn" data-act="log-minutes" onclick="window.openDailyLogSheet()">+ Log</button>
          <button type="button" class="mf-dg-btn primary" data-act="nav" data-route="focus" onclick="window.openFocusFromGoalCard()">Focus</button>
        </div>
      </div>
      <div class="mf-dg-bar-track">
        <i class="mf-dg-bar-fill ${isComplete ? 'complete' : ''}" id="mfDgGoalBar" style="width:${todayPct.toFixed(1)}%"></i>
      </div>
      ${isComplete ? `<div class="mf-dg-complete-msg">🎉 Aaj ka goal complete — streak safe hai!</div>` : ''}
    `;

    applyStrictStatsToDOM(s);
  }

  /**
   * "+ Log" -> "Reading log karo" Sheet
   */
  function getBooksListForSelect() {
    const all = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    const reading = all.filter(function (b) { return (b.status || '').toUpperCase() === 'READING'; });
    const rest = all.filter(function (b) { return (b.status || '').toUpperCase() !== 'READING'; });
    return { reading: reading, others: rest.slice(0, 40) };
  }

  window.openDailyLogSheet = function () {
    let overlay = document.getElementById('mfDailyLogSheetOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'mfDailyLogSheetOverlay';
      overlay.className = 'mf-dg-sheet-overlay';
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) window.closeDailyLogSheet();
      });
      document.body.appendChild(overlay);
    }

    const goal = Math.max(1, Number(DB.prefs.minuteGoal) || 20);
    const lists = getBooksListForSelect();
    const bookOptions = [
      `<option value="">General reading</option>`,
      ...lists.reading.map(function (b, i) {
        const bid = b.id || b.no || b.title || ('r_' + i);
        return `<option value="${esc(bid)}">📖 ${esc(String(b.title || 'Untitled').slice(0, 46))}</option>`;
      }),
      ...lists.others.map(function (b, i) {
        const bid = b.id || b.no || b.title || ('o_' + i);
        return `<option value="${esc(bid)}">${esc(String(b.title || 'Untitled').slice(0, 46))}</option>`;
      })
    ].join('');

    overlay.innerHTML = `
      <div class="mf-dg-sheet" onclick="event.stopPropagation()">
        <div class="mf-dg-sheet-head">
          <div class="mf-dg-sheet-title">Reading log karo</div>
          <button type="button" class="mf-dg-sheet-close" onclick="window.closeDailyLogSheet()">&times;</button>
        </div>

        <div class="mf-dg-field">
          <label for="lg_min">Kitne minute padha?</label>
          <input id="lg_min" class="mf-dg-input" type="number" min="1" max="1440" value="${goal}" />
          <div class="mf-dg-chips">
            <button type="button" class="mf-dg-chip" onclick="document.getElementById('lg_min').value=10">10 min</button>
            <button type="button" class="mf-dg-chip" onclick="document.getElementById('lg_min').value=20">20 min</button>
            <button type="button" class="mf-dg-chip" onclick="document.getElementById('lg_min').value=30">30 min</button>
            <button type="button" class="mf-dg-chip" onclick="document.getElementById('lg_min').value=45">45 min</button>
            <button type="button" class="mf-dg-chip" onclick="document.getElementById('lg_min').value=60">60 min</button>
          </div>
        </div>

        <div class="mf-dg-field">
          <label for="lg_book">Book</label>
          <select id="lg_book" class="mf-dg-select">${bookOptions}</select>
        </div>

        <div style="font-size:12px; color:#94a3b8;">
          Session aaj ke streak aur stats me add hoga.
        </div>

        <button type="button" class="mf-dg-submit-btn" data-act="save-log" onclick="window.saveDailyReadingLog()">
          Log karo
        </button>
      </div>
    `;

    overlay.style.display = 'flex';
  };

  window.closeDailyLogSheet = function () {
    const overlay = document.getElementById('mfDailyLogSheetOverlay');
    if (overlay) overlay.style.display = 'none';
  };

  window.saveDailyReadingLog = function () {
    const minEl = document.getElementById('lg_min');
    const bookEl = document.getElementById('lg_book');
    const m = Math.max(1, parseInt(minEl ? minEl.value : '20', 10) || 1);
    const bid = bookEl ? bookEl.value : '';

    DB.sessions.push({
      id: uid('fs'),
      bookId: bid || null,
      minutes: m,
      at: new Date().toISOString(),
      mode: 'manual'
    });
    logRead(m);
    saveDb();
    window.closeDailyLogSheet();
    renderGoalCard();

    if (typeof window.showToast === 'function') {
      window.showToast(`+${m} min logged ✅`);
    }
  };

  window.editDailyMinuteGoal = function () {
    const cur = Math.max(1, Number(DB.prefs.minuteGoal) || 20);
    const ans = prompt('Rozana kitne minute padhne ka target rakhna hai?', String(cur));
    if (ans === null) return;
    const val = parseInt(ans, 10);
    if (!isNaN(val) && val >= 1 && val <= 600) {
      DB.prefs.minuteGoal = val;
      saveDb();
      renderGoalCard();
      if (typeof window.showToast === 'function') {
        window.showToast(`Daily goal updated: ${val} min 🎯`);
      }
    }
  };

  /**
   * Focus Timer + Stopwatch Engine (wired to DB.sessions & logRead!)
   */
  const timerState = {
    mode: 'pomodoro', // 'pomodoro' | 'deepwork' | 'shortbreak' | 'longbreak' | 'stopwatch'
    totalSec: 25 * 60,
    remainSec: 25 * 60,
    elapsedSec: 0,
    running: false,
    intervalId: null,
    startAt: 0
  };

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function ensureStopwatchModeButton() {
    const grid = document.querySelector('#viewFocusTimer .focus-modes-grid');
    if (grid && !document.getElementById('modeStopwatch')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'focus-mode-btn';
      btn.id = 'modeStopwatch';
      btn.innerText = '⏱️ Stopwatch';
      btn.onclick = function () {
        window.setFocusMode('stopwatch', 0);
      };
      grid.appendChild(btn);
    }

    const screen = document.querySelector('#viewFocusTimer .focus-timer-screen');
    if (screen && !document.getElementById('mfFocusFinishSaveBtn')) {
      const wrap = document.createElement('div');
      wrap.className = 'mf-focus-extra-bar';
      wrap.innerHTML = `
        <button type="button" id="mfFocusFinishSaveBtn" class="mf-dg-btn primary" style="width:100%;padding:10px;display:none;" onclick="window.finishAndLogFocusSession()">
          ✅ Stop &amp; Log Session
        </button>
      `;
      const quote = screen.querySelector('.focus-quote-box');
      if (quote) screen.insertBefore(wrap, quote);
      else screen.appendChild(wrap);
    }
  }

  window.updateFocusTimerDisplay = function () {
    ensureStopwatchModeButton();
    const disp = document.getElementById('focusTimeDisplay');
    const playBtn = document.getElementById('focusPlayBtn');
    const dial = document.getElementById('focusDialFill');
    const saveBtn = document.getElementById('mfFocusFinishSaveBtn');

    if (timerState.mode === 'stopwatch') {
      if (disp) disp.innerText = formatMMSS(timerState.elapsedSec);
      if (dial) dial.style.strokeDashoffset = '0';
    } else {
      if (disp) disp.innerText = formatMMSS(timerState.remainSec);
      if (dial && timerState.totalSec > 0) {
        const ratio = 1 - (timerState.remainSec / timerState.totalSec);
        dial.style.strokeDashoffset = String((263.89 * ratio).toFixed(2));
      }
    }

    if (playBtn) playBtn.innerHTML = timerState.running ? '&#x23f8;' : '&#x25b6;';
    if (saveBtn) {
      const elapsed = timerState.mode === 'stopwatch'
        ? timerState.elapsedSec
        : (timerState.totalSec - timerState.remainSec);
      saveBtn.style.display = (elapsed >= 60 || timerState.running) ? 'block' : 'none';
    }
  };

  window.setFocusMode = function (mode, mins) {
    if (timerState.intervalId) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
    }
    timerState.running = false;
    timerState.mode = mode || 'pomodoro';
    timerState.elapsedSec = 0;

    if (timerState.mode === 'stopwatch') {
      timerState.totalSec = 0;
      timerState.remainSec = 0;
    } else {
      const m = Math.max(1, Number(mins) || 25);
      timerState.totalSec = m * 60;
      timerState.remainSec = timerState.totalSec;
    }

    document.querySelectorAll('#viewFocusTimer .focus-mode-btn').forEach(function (b) {
      b.classList.remove('active');
    });
    const map = {
      pomodoro: 'modePomodoro',
      deepwork: 'modeDeepWork',
      shortbreak: 'modeShortBreak',
      longbreak: 'modeLongBreak',
      stopwatch: 'modeStopwatch'
    };
    const activeBtn = document.getElementById(map[timerState.mode]);
    if (activeBtn) activeBtn.classList.add('active');

    window.updateFocusTimerDisplay();
  };

  function commitFocusSession(mins, mode) {
    if (mins < 1) {
      if (typeof window.showToast === 'function') {
        window.showToast('1 minute se zyada padho tab log hoga');
      }
      return false;
    }
    const curBook = window.state && window.state.currentBook;
    const bookId = curBook ? (curBook.id || curBook.no || curBook.title || null) : null;
    DB.sessions.push({
      id: uid('fs'),
      bookId: bookId,
      minutes: mins,
      at: new Date().toISOString(),
      mode: mode || 'focus'
    });
    logRead(mins);
    saveDb();
    renderGoalCard();
    return true;
  }

  window.finishAndLogFocusSession = function () {
    if (timerState.intervalId) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
    }
    timerState.running = false;

    const elapsedSec = timerState.mode === 'stopwatch'
      ? timerState.elapsedSec
      : (timerState.totalSec - timerState.remainSec);
    const mins = Math.round(elapsedSec / 60);

    if (commitFocusSession(mins, timerState.mode === 'stopwatch' ? 'stopwatch' : 'focus')) {
      if (typeof window.showToast === 'function') {
        window.showToast(`⏱ ${mins} min logged ✅`);
      }
    }

    timerState.elapsedSec = 0;
    timerState.remainSec = timerState.totalSec;
    window.updateFocusTimerDisplay();
  };

  window.toggleFocusTimer = function () {
    if (timerState.running) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
      timerState.running = false;

      if (timerState.mode === 'stopwatch') {
        const mins = Math.round(timerState.elapsedSec / 60);
        if (mins >= 1) {
          commitFocusSession(mins, 'stopwatch');
          if (typeof window.showToast === 'function') {
            window.showToast(`⏱ ${mins} min logged ✅`);
          }
          timerState.elapsedSec = 0;
        } else {
          if (typeof window.showToast === 'function') {
            window.showToast('1 minute se zyada padho tab log hoga');
          }
        }
      }
      window.updateFocusTimerDisplay();
      return;
    }

    timerState.running = true;
    timerState.startAt = Date.now();
    window.updateFocusTimerDisplay();

    timerState.intervalId = setInterval(function () {
      if (!timerState.running) return;
      if (timerState.mode === 'stopwatch') {
        timerState.elapsedSec += 1;
        window.updateFocusTimerDisplay();
        return;
      }

      if (timerState.remainSec > 0) {
        timerState.remainSec -= 1;
        window.updateFocusTimerDisplay();
      }
      if (timerState.remainSec <= 0) {
        clearInterval(timerState.intervalId);
        timerState.intervalId = null;
        timerState.running = false;

        const isBreak = timerState.mode === 'shortbreak' || timerState.mode === 'longbreak';
        if (!isBreak) {
          const mins = Math.max(1, Math.round(timerState.totalSec / 60));
          commitFocusSession(mins, 'focus');
          if (typeof window.showToast === 'function') {
            window.showToast(`🎉 ${mins} min focus complete!`);
          }
        } else if (typeof window.showToast === 'function') {
          window.showToast('☕ Break complete!');
        }

        timerState.remainSec = timerState.totalSec;
        window.updateFocusTimerDisplay();
      }
    }, 1000);
  };

  window.resetFocusTimer = function () {
    if (timerState.intervalId) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
    }
    timerState.running = false;
    timerState.elapsedSec = 0;
    timerState.remainSec = timerState.totalSec;
    window.updateFocusTimerDisplay();
  };

  window.openFocusFromGoalCard = function () {
    if (typeof window.navigateToSubView === 'function') {
      window.navigateToSubView('focusTimer');
      window.updateFocusTimerDisplay();
    } else {
      window.openDailyLogSheet();
    }
  };

  /**
   * Wire Hooks cleanly without modifying app.js core functions
   */
  function wireAppIntegrations() {
    if (window.__DAILY_GOAL_WIRED__) return;
    window.__DAILY_GOAL_WIRED__ = true;

    // 1. Suppress auto-streak from Quick Page Update (saveQuickLogPages)
    if (typeof window.saveQuickLogPages === 'function') {
      const origQuick = window.saveQuickLogPages;
      window.saveQuickLogPages = function () {
        window.__MF_SUPPRESS_SESSION_LOG__ = true;
        try {
          return origQuick.apply(this, arguments);
        } finally {
          window.__MF_SUPPRESS_SESSION_LOG__ = false;
        }
      };
    }

    // 2. Intercept recordReadingSession so only genuine reading sessions log to DB
    if (typeof window.recordReadingSession === 'function') {
      const origRec = window.recordReadingSession;
      window.recordReadingSession = function (minutes) {
        if (window.__MF_SUPPRESS_SESSION_LOG__) return;
        const m = Math.round(Number(minutes) || 0);
        if (m < 1) return;
        DB.sessions.push({
          id: uid('fs'),
          bookId: (window.state && window.state.currentBook)
            ? (window.state.currentBook.id || window.state.currentBook.no || null)
            : null,
          minutes: m,
          at: new Date().toISOString(),
          mode: 'timer'
        });
        logRead(m);
        saveDb();
        renderGoalCard();
        try { origRec.apply(this, arguments); } catch (e) {}
        applyStrictStatsToDOM();
      };
    }

    // 3. Keep Home KPI streak & Reading Time synced to strict DB (never fake activeDays)
    if (typeof window.renderHomeStats === 'function') {
      const origRenderStats = window.renderHomeStats;
      window.renderHomeStats = function () {
        const res = origRenderStats.apply(this, arguments);
        applyStrictStatsToDOM();
        return res;
      };
    }

    // 4. Re-render goal card whenever Home view renders
    if (typeof window.renderHomeView === 'function') {
      const origHome = window.renderHomeView;
      window.renderHomeView = function () {
        const res = origHome.apply(this, arguments);
        renderGoalCard();
        return res;
      };
    }

    // 5. Preserve mindfocus.db inside Master Backup Export / Restore
    if (typeof window.getMasterExportBundle === 'function') {
      const origBundle = window.getMasterExportBundle;
      window.getMasterExportBundle = function () {
        const b = origBundle.apply(this, arguments) || {};
        b.dailyGoalDb = DB;
        return b;
      };
    }

    // 6. Register "Aaj ka goal" in Home Feed Display (Profile -> Settings -> Home Feed Display)
    if (typeof window.applyHomeSectionsConfig === 'function') {
      const origApplyHomeSections = window.applyHomeSectionsConfig;
      window.applyHomeSectionsConfig = function () {
        ensureGoalCardMounted();
        ensureDailyGoalInHomeSections();
        try { origApplyHomeSections.apply(this, arguments); } catch (e) {}
        applyAllHomeSectionsWithDailyGoal();
      };
    }

    if (typeof window.renderHomeSectionsAdjustView === 'function') {
      const origRenderAdjust = window.renderHomeSectionsAdjustView;
      window.renderHomeSectionsAdjustView = function () {
        ensureDailyGoalInHomeSections();
        return origRenderAdjust.apply(this, arguments);
      };
    }

    if (typeof window.resetHomeSectionsToDefault === 'function') {
      const origResetHome = window.resetHomeSectionsToDefault;
      window.resetHomeSectionsToDefault = function () {
        ensureDailyGoalInHomeSections();
        const res = origResetHome.apply(this, arguments);
        ensureDailyGoalInHomeSections();
        applyAllHomeSectionsWithDailyGoal();
        return res;
      };
    }
  }

  function ensureDailyGoalInHomeSections() {
    const defObj = {
      id: 'dailyGoal',
      name: 'Aaj ka goal',
      icon: '🎯',
      desc: 'Daily reading minutes goal, streak & quick log',
      visible: true
    };

    try {
      if (typeof DEFAULT_HOME_SECTIONS !== 'undefined' && Array.isArray(DEFAULT_HOME_SECTIONS)) {
        if (!DEFAULT_HOME_SECTIONS.some(function (s) { return s.id === 'dailyGoal'; })) {
          DEFAULT_HOME_SECTIONS.splice(1, 0, Object.assign({}, defObj));
        }
      }
    } catch (e) {}

    try {
      if (window.state) {
        if (!Array.isArray(window.state.homeSections) || window.state.homeSections.length === 0) {
          const savedRaw = localStorage.getItem('mf_home_sections_config');
          if (savedRaw) {
            window.state.homeSections = JSON.parse(savedRaw);
          } else if (typeof DEFAULT_HOME_SECTIONS !== 'undefined' && Array.isArray(DEFAULT_HOME_SECTIONS)) {
            window.state.homeSections = JSON.parse(JSON.stringify(DEFAULT_HOME_SECTIONS));
          } else {
            window.state.homeSections = [];
          }
        }
        if (Array.isArray(window.state.homeSections) && !window.state.homeSections.some(function (s) { return s.id === 'dailyGoal'; })) {
          const gIdx = window.state.homeSections.findIndex(function (s) { return s.id === 'greeting'; });
          const insertAt = gIdx >= 0 ? gIdx + 1 : 0;
          window.state.homeSections.splice(insertAt, 0, Object.assign({}, defObj));
          localStorage.setItem('mf_home_sections_config', JSON.stringify(window.state.homeSections));
        }
      }
    } catch (e) {}
  }

  function applyAllHomeSectionsWithDailyGoal() {
    const homeView = document.getElementById('viewHome');
    if (!homeView || !window.state || !Array.isArray(window.state.homeSections)) return;

    const map = {
      greeting: document.getElementById('secHomeGreeting'),
      dailyGoal: document.getElementById('mfDailyGoalCard'),
      currentlyReading: document.getElementById('secHomeCurrentlyReading'),
      kpiBar: document.getElementById('secHomeKpiBar'),
      statsGrid: document.getElementById('secHomeStatsGrid'),
      featured: document.getElementById('secHomeFeatured')
    };

    window.state.homeSections.forEach(function (sec) {
      const el = map[sec.id];
      if (el) {
        el.style.display = sec.visible ? '' : 'none';
        homeView.appendChild(el);
      }
    });
  }

  // Expose minimal public API for debugging/testing
  window.MindFocusDailyGoal = {
    getDB: function () { return DB; },
    logRead: function (min, dateKey) { logRead(min, dateKey); saveDb(); renderGoalCard(); },
    streakInfo: streakInfo,
    stats: stats,
    render: renderGoalCard
  };

  function boot() {
    wireAppIntegrations();
    ensureDailyGoalInHomeSections();
    syncAppStateFromDb();
    renderGoalCard();
    if (typeof window.applyHomeSectionsConfig === 'function') {
      window.applyHomeSectionsConfig();
    } else {
      applyAllHomeSectionsWithDailyGoal();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(boot, 50);
    });
  } else {
    setTimeout(boot, 50);
  }
})();
