/**
 * ============================================================================
 * Mind Focus Books - Real XP Level & Rank Arena + Reading Wrapped Story +
 * Top Bookshelf Visual Collage Maker (v0.1.05)
 * Zero bloat to app.js - Self-contained modular component
 * ============================================================================
 */

(function () {
  'use strict';

  const RANK_TIERS = [
    { level: 1, minXP: 0, icon: '🌱', title: 'Shuruwat', sub: 'Nayi aadat ki shuruwat' },
    { level: 2, minXP: 200, icon: '📖', title: 'Panna Premi', sub: 'Har din naye panne' },
    { level: 3, minXP: 500, icon: '🔥', title: 'Niyamit Pathak', sub: 'Consistent daily reader' },
    { level: 4, minXP: 1000, icon: '⚡', title: 'Focus Yoddha', sub: 'Bina bhatke padhai' },
    { level: 5, minXP: 1800, icon: '🧠', title: 'Gyaani', sub: 'Gehre vicharon ka sangrah' },
    { level: 6, minXP: 3000, icon: '📚', title: 'Pustak Samrat', sub: 'Library par poora kabza' },
    { level: 7, minXP: 5000, icon: '🏛️', title: 'Vidwaan', sub: 'Deep knowledge master' },
    { level: 8, minXP: 8000, icon: '👑', title: 'Mahagyani', sub: 'Top 1% focused mind' },
    { level: 9, minXP: 12000, icon: '🌟', title: 'Sahitya Ratna', sub: 'True lover of wisdom' },
    { level: 10, minXP: 20000, icon: '🏆', title: 'Book Legend', sub: 'Amar Pathak • Ultimate Rank' }
  ];

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function safeParse(k, fb) {
    try { return JSON.parse(localStorage.getItem(k) || 'null') || fb; } catch (e) { return fb; }
  }

  /* ==========================================================================
     #9 REAL XP & RANK ENGINE (100% Real Effort — Zero Fake XP)
     ========================================================================== */
  function computeXPData() {
    const dgStats = (window.MindFocusDailyGoal && typeof window.MindFocusDailyGoal.stats === 'function')
      ? window.MindFocusDailyGoal.stats()
      : { minutes: 0, minutesToday: 0, streak: { streak: 0, active: false } };

    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    const doneBooks = books.filter(function (b) { return b && b.status === 'DONE'; });
    const quotesCount = (safeParse('mf_saved_quotes', []) || []).length;
    const brainCount = (safeParse('mf_second_brain_notes', []) || []).length;

    const mins = Math.max(0, Number(dgStats.minutes) || 0);
    const streakDays = Math.max(0, Number(dgStats.streak && dgStats.streak.streak) || 0);

    const minutesXP = mins * 10;
    const booksXP = doneBooks.length * 150;
    const streakXP = streakDays * 50;
    const notesXP = (quotesCount + brainCount) * 25;
    const totalXP = minutesXP + booksXP + streakXP + notesXP;

    let currentRank = RANK_TIERS[0];
    let nextRank = RANK_TIERS[1];
    for (let i = 0; i < RANK_TIERS.length; i++) {
      if (totalXP >= RANK_TIERS[i].minXP) {
        currentRank = RANK_TIERS[i];
        nextRank = RANK_TIERS[i + 1] || null;
      }
    }

    let pct = 100;
    let xpToNext = 0;
    if (nextRank) {
      const span = Math.max(1, nextRank.minXP - currentRank.minXP);
      pct = Math.min(100, Math.max(0, Math.round(((totalXP - currentRank.minXP) / span) * 100)));
      xpToNext = Math.max(0, nextRank.minXP - totalXP);
    }

    return {
      totalXP: totalXP,
      breakdown: { minutesXP, booksXP, streakXP, notesXP, mins, doneCount: doneBooks.length, streakDays, notesCount: quotesCount + brainCount },
      currentRank: currentRank,
      nextRank: nextRank,
      pct: pct,
      xpToNext: xpToNext,
      dgStats: dgStats
    };
  }

  function renderXPRankCard() {
    const home = document.getElementById('viewHome');
    if (!home) return;
    let card = document.getElementById('mfXpRankCard');
    if (!card) {
      card = document.createElement('div');
      card.id = 'mfXpRankCard';
      card.className = 'mf-xp-rank-card';
      card.setAttribute('data-home-sec', 'xpRank');
      card.onclick = function () { window.openXPRankArenaModal(); };
      home.appendChild(card);
    }

    const xp = computeXPData();
    const r = xp.currentRank;
    card.innerHTML = `
      <div class="mf-xp-top">
        <div class="mf-xp-left">
          <div class="mf-xp-lvl-hex">
            <small>LVL</small>
            <span>${r.level}</span>
          </div>
          <div>
            <div class="mf-xp-rank-title">${r.icon} ${esc(r.title)}</div>
            <div class="mf-xp-sub">${xp.nextRank ? `${xp.xpToNext} XP aur • Next: ${esc(xp.nextRank.title)}` : '🏆 Highest Rank Unlocked!'}</div>
          </div>
        </div>
        <div class="mf-xp-pill">${xp.totalXP.toLocaleString()} XP</div>
      </div>
      <div class="mf-xp-bar-track">
        <div class="mf-xp-bar-fill" style="width:${xp.pct}%;"></div>
      </div>
    `;
  }

  window.openXPRankArenaModal = function () {
    let ov = document.getElementById('mfXpArenaOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mfXpArenaOverlay';
      ov.className = 'mf-smart-modal-overlay';
      ov.addEventListener('click', function (e) { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }

    const xp = computeXPData();
    const b = xp.breakdown;

    ov.innerHTML = `
      <div class="mf-smart-modal-card" onclick="event.stopPropagation()">
        <div class="mf-smart-modal-head">
          <div class="mf-smart-modal-title">⚔️ XP Level &amp; Reader Rank Arena</div>
          <button type="button" class="mf-smart-close-btn" onclick="document.getElementById('mfXpArenaOverlay').style.display='none'">&times;</button>
        </div>
        <div class="mf-smart-body">
          <div style="text-align:center; padding:12px; border-radius:16px; background:rgba(168,85,247,0.12); border:1px solid rgba(168,85,247,0.3);">
            <div style="font-size:36px;">${xp.currentRank.icon}</div>
            <div style="font-size:18px; font-weight:900; color:#fff; margin-top:4px;">Level ${xp.currentRank.level}: ${esc(xp.currentRank.title)}</div>
            <div style="font-size:12px; color:#d8b4fe; margin-top:2px;">Total Earned: <strong>${xp.totalXP.toLocaleString()} XP</strong></div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <div class="mf-result-card" style="cursor:default;"><div class="mf-result-sub">⏱️ Minutes (${b.mins}m × 10)</div><div class="mf-result-title" style="color:#fbbf24;">+${b.minutesXP} XP</div></div>
            <div class="mf-result-card" style="cursor:default;"><div class="mf-result-sub">📚 Done Books (${b.doneCount} × 150)</div><div class="mf-result-title" style="color:#34d399;">+${b.booksXP} XP</div></div>
            <div class="mf-result-card" style="cursor:default;"><div class="mf-result-sub">🔥 Streak (${b.streakDays}d × 50)</div><div class="mf-result-title" style="color:#f87171;">+${b.streakXP} XP</div></div>
            <div class="mf-result-card" style="cursor:default;"><div class="mf-result-sub">🔗 Notes/Quotes (${b.notesCount} × 25)</div><div class="mf-result-title" style="color:#c084fc;">+${b.notesXP} XP</div></div>
          </div>

          <div style="font-size:12px; font-weight:800; color:#94a3b8; margin-top:6px;">ALL 10 READER RANKS</div>
          ${RANK_TIERS.map(function (t) {
            const unlocked = xp.totalXP >= t.minXP;
            const isCur = t.level === xp.currentRank.level;
            return `
              <div class="mf-xp-ladder-row ${isCur ? 'current' : (unlocked ? 'unlocked' : '')}">
                <div style="display:flex; align-items:center; gap:10px;">
                  <span style="font-size:20px;">${t.icon}</span>
                  <div>
                    <div style="font-size:13px; font-weight:800; color:#fff;">Lvl ${t.level}: ${esc(t.title)}</div>
                    <div style="font-size:11px; color:#94a3b8;">${esc(t.sub)}</div>
                  </div>
                </div>
                <span style="font-size:11.5px; font-weight:800; color:${unlocked ? '#34d399' : '#64748b'};">
                  ${isCur ? '⭐ Active' : (unlocked ? '✅' : t.minXP + ' XP')}
                </span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    ov.style.display = 'flex';
  };

  /* ==========================================================================
     #7 "MY READING WRAPPED" (Spotify Wrapped Style Animated Story + HD PNG)
     ========================================================================== */
  let wrapSlideIdx = 0;
  let wrapTimerId = null;
  let wrapPaused = false;
  let wrapSlidesData = [];

  function buildWrappedSlides() {
    const xp = computeXPData();
    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    const done = books.filter(function (b) { return b && b.status === 'DONE'; });
    const pagesRead = books.reduce(function (a, b) { return a + (Number(b.current_page) || 0); }, 0);
    const mins = xp.breakdown.mins;
    const hoursStr = mins >= 60 ? `${(mins / 60).toFixed(1)} Hours` : `${mins} Minutes`;
    const userName = (window.state && window.state.profile && window.state.profile.name) || 'Ankit';

    const topBook = done.slice().sort(function (a, b) { return (Number(b.rating) || 0) - (Number(a.rating) || 0); })[0]
      || (window.state && window.state.currentBook)
      || books[0];

    const quotes = safeParse('mf_saved_quotes', []);
    const favQuote = (Array.isArray(quotes) && quotes[0])
      ? ((quotes[0].text || quotes[0].quote) || '')
      : '“Roz 20 minute padhna zindagi badal sakta hai.”';

    const year = new Date().getFullYear();

    return {
      userName, year, mins, hoursStr, doneCount: done.length, totalBooks: books.length, pagesRead,
      streak: xp.breakdown.streakDays, rank: xp.currentRank, topBook, favQuote, totalXP: xp.totalXP,
      slides: [
        {
          bg: 'linear-gradient(155deg, #0f172a 0%, #312e81 55%, #090d16 100%)',
          kicker: `✨ ${year} READING WRAPPED`,
          big: `Hello, ${userName}!`,
          desc: `Aapne is saal Mind Focus Books par apni ${books.length} kitabon ki yatra shuru ki. Chaliye dekhte hain aapke asli stats!`
        },
        {
          bg: 'linear-gradient(155deg, #042f2e 0%, #0f766e 55%, #061215 100%)',
          kicker: '⏱️ AAPKA FOCUS TIME',
          big: hoursStr,
          desc: `Kul ${mins} asli reading minutes logged! Har ek minute ne aapke dimag ko aur tez banaya hai.`
        },
        {
          bg: 'linear-gradient(155deg, #451a03 0%, #92400e 55%, #120804 100%)',
          kicker: '📚 PAGES & BOOKS CONQUERED',
          big: `${pagesRead.toLocaleString()} Pages`,
          desc: `${done.length} poori kitabein khatam ki ja chuki hain — knowledge hamesha aapke saath rahegi!`
        },
        {
          bg: 'linear-gradient(155deg, #3b0764 0%, #6b21a8 55%, #0d0517 100%)',
          kicker: '🔥 STREAK & XP RANK',
          big: `${xp.currentRank.icon} ${xp.currentRank.title}`,
          desc: `Level ${xp.currentRank.level} (${xp.totalXP.toLocaleString()} XP) • Current Streak: ${xp.breakdown.streakDays} Din 🔥`
        },
        {
          bg: 'linear-gradient(155deg, #172554 0%, #1e40af 55%, #080d1e 100%)',
          kicker: '🏆 TOP PICK & FAVORITE LINE',
          big: topBook ? String(topBook.title).slice(0, 28) : 'Mind Focus Reader',
          desc: `“${String(favQuote).slice(0, 125)}”`
        },
        {
          bg: 'linear-gradient(155deg, #090d16 0%, #1e1b4b 50%, #451a03 100%)',
          isSummary: true,
          kicker: `🎬 ${year} SUMMARY CARD`,
          big: 'Ready to Share!',
          desc: 'Neeche diye button se apna HD Story Card save karein ya WhatsApp Status lagayein!'
        }
      ]
    };
  }

  function renderWrappedSlideUI() {
    const ov = document.getElementById('mfWrappedOverlay');
    if (!ov || !wrapSlidesData.slides) return;

    const s = wrapSlidesData.slides[wrapSlideIdx];
    const barsHTML = wrapSlidesData.slides.map(function (_, i) {
      const cls = i < wrapSlideIdx ? 'done' : (i === wrapSlideIdx ? ('active' + (wrapPaused ? ' paused' : '')) : '');
      return `<div class="mf-wrapped-seg ${cls}"><div class="mf-wrapped-seg-fill"></div></div>`;
    }).join('');

    const summaryGrid = s.isSummary ? `
      <div class="mf-wrapped-summary-box">
        <div class="mf-wrapped-stat-cell"><div class="mf-wrapped-stat-val">${esc(wrapSlidesData.hoursStr)}</div><div class="mf-wrapped-stat-lbl">Focus Time</div></div>
        <div class="mf-wrapped-stat-cell"><div class="mf-wrapped-stat-val">${wrapSlidesData.pagesRead}</div><div class="mf-wrapped-stat-lbl">Pages Read</div></div>
        <div class="mf-wrapped-stat-cell"><div class="mf-wrapped-stat-val">${wrapSlidesData.doneCount} Books</div><div class="mf-wrapped-stat-lbl">Completed</div></div>
        <div class="mf-wrapped-stat-cell"><div class="mf-wrapped-stat-val">${wrapSlidesData.streak} Days 🔥</div><div class="mf-wrapped-stat-lbl">${esc(wrapSlidesData.rank.title)}</div></div>
      </div>
    ` : '';

    ov.innerHTML = `
      <div class="mf-wrapped-progress-bars">${barsHTML}</div>
      <div class="mf-wrapped-header">
        <div style="font-size:12.5px; font-weight:800; color:#fde68a;">📖 MIND FOCUS WRAPPED</div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="mf-reels-icon-btn" onclick="event.stopPropagation(); window.toggleWrappedPause()">${wrapPaused ? '▶' : '⏸'}</button>
          <button type="button" class="mf-reels-icon-btn" onclick="event.stopPropagation(); window.closeReadingWrapped()">&times;</button>
        </div>
      </div>

      <div class="mf-wrapped-slide" style="background:${s.bg};" onclick="window.handleWrappedTap(event)">
        <div class="mf-wrapped-kicker">${esc(s.kicker)}</div>
        <div class="mf-wrapped-big">${esc(s.big)}</div>
        <div class="mf-wrapped-desc">${esc(s.desc)}</div>
        ${summaryGrid}
      </div>

      <div class="mf-wrapped-footer" onclick="event.stopPropagation()">
        <button type="button" class="mf-dg-btn" onclick="window.prevWrappedSlide()">◀ Prev</button>
        <button type="button" class="mf-dg-btn primary" onclick="window.downloadWrappedStoryPNG()">📥 Save HD Story</button>
        <button type="button" class="mf-dg-btn" style="background:rgba(37,211,102,0.2);color:#25D366;border-color:rgba(37,211,102,0.4);" onclick="window.shareWrappedWhatsApp()">💬 WhatsApp</button>
      </div>
    `;

    clearTimeout(wrapTimerId);
    if (!wrapPaused && wrapSlideIdx < wrapSlidesData.slides.length - 1) {
      wrapTimerId = setTimeout(function () {
        window.nextWrappedSlide();
      }, 5500);
    }
  }

  window.openReadingWrapped = function () {
    wrapSlidesData = buildWrappedSlides();
    wrapSlideIdx = 0;
    wrapPaused = false;
    let ov = document.getElementById('mfWrappedOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mfWrappedOverlay';
      ov.className = 'mf-wrapped-overlay';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderWrappedSlideUI();
  };

  window.closeReadingWrapped = function () {
    clearTimeout(wrapTimerId);
    const ov = document.getElementById('mfWrappedOverlay');
    if (ov) ov.style.display = 'none';
  };

  window.nextWrappedSlide = function () {
    if (wrapSlideIdx < wrapSlidesData.slides.length - 1) {
      wrapSlideIdx++;
      renderWrappedSlideUI();
    } else {
      wrapPaused = true;
      renderWrappedSlideUI();
    }
  };

  window.prevWrappedSlide = function () {
    if (wrapSlideIdx > 0) {
      wrapSlideIdx--;
      renderWrappedSlideUI();
    }
  };

  window.toggleWrappedPause = function () {
    wrapPaused = !wrapPaused;
    renderWrappedSlideUI();
  };

  window.handleWrappedTap = function (e) {
    const x = e.clientX || 0;
    const w = window.innerWidth || 360;
    if (x < w * 0.35) window.prevWrappedSlide();
    else window.nextWrappedSlide();
  };

  function exportCanvasPNG(canvas, fileName, shareTitle) {
    canvas.toBlob(async function (blob) {
      if (!blob) return;
      // 1. Web Share API (Mobile Share Sheet / WhatsApp / Gallery)
      try {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: shareTitle });
          if (typeof window.showToast === 'function') window.showToast('✅ HD Poster shared / saved!');
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }

      // 2. Fallback: Direct Download link + Preview popup (especially helpful in Android WebView)
      const dataUrl = canvas.toDataURL('image/png');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1500);

      if (window.Android) {
        let piv = document.getElementById('mfPngPreviewOverlay');
        if (!piv) {
          piv = document.createElement('div');
          piv.id = 'mfPngPreviewOverlay';
          piv.className = 'mf-smart-modal-overlay';
          piv.addEventListener('click', function (e) { if (e.target === piv) piv.style.display = 'none'; });
          document.body.appendChild(piv);
        }
        piv.innerHTML = `
          <div class="mf-smart-modal-card" onclick="event.stopPropagation()" style="max-width:400px;">
            <div class="mf-smart-modal-head">
              <div class="mf-smart-modal-title">🖼️ HD Poster Taiyaar Hai!</div>
              <button type="button" class="mf-smart-close-btn" onclick="document.getElementById('mfPngPreviewOverlay').style.display='none'">&times;</button>
            </div>
            <div class="mf-smart-body" style="align-items:center; text-align:center;">
              <img src="${dataUrl}" alt="${esc(shareTitle)}" style="width:100%; border-radius:12px; border:1px solid rgba(255,255,255,0.16);" />
              <div style="font-size:12px; color:#fde68a; font-weight:700;">👇 Image par 2 second Press (Hold) karke "Save Image" dabaye ya Screenshot lein!</div>
            </div>
          </div>
        `;
        piv.style.display = 'flex';
      }
      if (typeof window.showToast === 'function') window.showToast(`📥 ${fileName} taiyaar hai!`);
    }, 'image/png');
  }

  window.downloadWrappedStoryPNG = function () {
    const d = wrapSlidesData || buildWrappedSlides();
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#090d16');
    grad.addColorStop(0.5, '#1e1b4b');
    grad.addColorStop(1, '#451a03');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Glow circle
    ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
    ctx.beginPath();
    ctx.arc(540, 480, 360, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(`MIND FOCUS BOOKS • ${d.year} WRAPPED`, 540, 190);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px system-ui, sans-serif';
    ctx.fillText(`${d.userName}'s Reading Year`, 540, 300);

    // Draw 4 stat cards
    const cards = [
      { lbl: 'FOCUS TIME', val: d.hoursStr, x: 100, y: 450 },
      { lbl: 'PAGES READ', val: `${d.pagesRead}`, x: 560, y: 450 },
      { lbl: 'COMPLETED', val: `${d.doneCount} Books`, x: 100, y: 780 },
      { lbl: 'STREAK & RANK', val: `${d.streak}d • ${d.rank.title}`, x: 560, y: 780 }
    ];
    cards.forEach(function (c) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, 420, 280, 32);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText(c.lbl, c.x + 210, c.y + 95);

      ctx.fillStyle = '#fbbf24';
      ctx.font = '900 44px system-ui, sans-serif';
      ctx.fillText(String(c.val).slice(0, 18), c.x + 210, c.y + 185);
    });

    // Top Book Box
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.roundRect(100, 1140, 880, 340, 36);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('🏆 TOP BOOK & XP EARNED', 540, 1225);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 46px system-ui, sans-serif';
    ctx.fillText(d.topBook ? String(d.topBook.title).slice(0, 30) : 'Mind Focus Reader', 540, 1315);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(`${d.rank.icon} Level ${d.rank.level} (${d.totalXP.toLocaleString()} XP)`, 540, 1405);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.fillText('Mind Focus Books App • Focus. Read. Grow.', 540, 1780);

    exportCanvasPNG(canvas, `MindFocus_Wrapped_${d.year}.png`, 'My Reading Wrapped');
  };

  window.shareWrappedWhatsApp = function () {
    const d = wrapSlidesData || buildWrappedSlides();
    const txt = `🎬 *My ${d.year} Reading Wrapped (Mind Focus Books)*\n\n` +
      `⏱️ *Focus Time:* ${d.hoursStr}\n` +
      `📄 *Pages Read:* ${d.pagesRead}\n` +
      `📚 *Completed:* ${d.doneCount} Books\n` +
      `🔥 *Streak:* ${d.streak} Days\n` +
      `${d.rank.icon} *Rank:* Level ${d.rank.level} — ${d.rank.title} (${d.totalXP} XP)\n` +
      `🏆 *Top Book:* ${d.topBook ? d.topBook.title : 'Mind Focus Reader'}`;
    if (window.Android && typeof window.Android.shareTextToWhatsApp === 'function') {
      try { window.Android.shareTextToWhatsApp(txt); return; } catch (e) {}
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
  };

  /* ==========================================================================
     #10 "MY TOP BOOKSHELF" VISUAL COLLAGE MAKER (6 / 9 Books 3D Poster)
     ========================================================================== */
  let shelfTheme = 'wood'; // 'wood' | 'obsidian' | 'netflix'
  let shelfCount = 6; // 6 | 9
  let selectedShelfBookTitles = [];

  function getDefaultShelfBooks() {
    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    const filtered = books.filter(function (b) { return b && !b.isDictionary; });
    const sorted = filtered.slice().sort(function (a, b) {
      const scoreA = (a.status === 'DONE' ? 10 : (a.status === 'READING' ? 5 : 0)) + (Number(a.rating) || 0);
      const scoreB = (b.status === 'DONE' ? 10 : (b.status === 'READING' ? 5 : 0)) + (Number(b.rating) || 0);
      return scoreB - scoreA;
    });
    return sorted.slice(0, shelfCount).map(function (b) { return b.title; });
  }

  window.openTopBookshelfMaker = function () {
    if (selectedShelfBookTitles.length === 0) {
      selectedShelfBookTitles = getDefaultShelfBooks();
    }
    let ov = document.getElementById('mfTopShelfOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mfTopShelfOverlay';
      ov.className = 'mf-smart-modal-overlay';
      ov.addEventListener('click', function (e) { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }

    const userName = (window.state && window.state.profile && window.state.profile.name) || 'Ankit';

    ov.innerHTML = `
      <div class="mf-smart-modal-card" onclick="event.stopPropagation()">
        <div class="mf-smart-modal-head">
          <div class="mf-smart-modal-title">🖼️ My Top Bookshelf Collage</div>
          <button type="button" class="mf-smart-close-btn" onclick="document.getElementById('mfTopShelfOverlay').style.display='none'">&times;</button>
        </div>

        <div class="mf-smart-body">
          <div style="display:grid; grid-template-columns:1fr auto; gap:8px;">
            <input id="mfShelfTitleInput" class="mf-dg-input" type="text" value="${esc(userName)}'s Top Bookshelf" oninput="window.renderShelfPreview()" />
            <div style="display:flex; gap:4px;">
              <button type="button" class="mf-smart-pill ${shelfCount===6?'active':''}" id="mfShelfCnt6" onclick="window.setShelfCount(6)">6 Books</button>
              <button type="button" class="mf-smart-pill ${shelfCount===9?'active':''}" id="mfShelfCnt9" onclick="window.setShelfCount(9)">9 Books</button>
            </div>
          </div>

          <div style="display:flex; gap:6px;">
            <button type="button" class="mf-smart-pill ${shelfTheme==='wood'?'active':''}" id="mfShelfThWood" onclick="window.setShelfTheme('wood')">🪵 Royal Wood</button>
            <button type="button" class="mf-smart-pill ${shelfTheme==='obsidian'?'active':''}" id="mfShelfThObs" onclick="window.setShelfTheme('obsidian')">✨ Obsidian Gold</button>
            <button type="button" class="mf-smart-pill ${shelfTheme==='netflix'?'active':''}" id="mfShelfThNet" onclick="window.setShelfTheme('netflix')">🎬 Netflix Dark</button>
          </div>

          <div id="mfShelfPreviewContainer"></div>

          <div style="font-size:11.5px; font-weight:700; color:#94a3b8; margin-top:4px;">
            Apni Top ${shelfCount} Kitabein Chunein (Tap to toggle):
          </div>
          <div class="mf-shelf-picker-chips" id="mfShelfBookPicker"></div>

          <button type="button" class="mf-dg-submit-btn" onclick="window.downloadTopBookshelfPNG()">
            📥 Download HD Collage Poster (PNG)
          </button>
        </div>
      </div>
    `;

    ov.style.display = 'flex';
    window.renderShelfPreview();
  };

  window.setShelfCount = function (cnt) {
    shelfCount = cnt;
    document.getElementById('mfShelfCnt6')?.classList.toggle('active', cnt === 6);
    document.getElementById('mfShelfCnt9')?.classList.toggle('active', cnt === 9);
    selectedShelfBookTitles = getDefaultShelfBooks();
    window.renderShelfPreview();
  };

  window.setShelfTheme = function (th) {
    shelfTheme = th;
    document.getElementById('mfShelfThWood')?.classList.toggle('active', th === 'wood');
    document.getElementById('mfShelfThObs')?.classList.toggle('active', th === 'obsidian');
    document.getElementById('mfShelfThNet')?.classList.toggle('active', th === 'netflix');
    window.renderShelfPreview();
  };

  window.toggleShelfBookPick = function (title) {
    const idx = selectedShelfBookTitles.indexOf(title);
    if (idx >= 0) {
      selectedShelfBookTitles.splice(idx, 1);
    } else {
      if (selectedShelfBookTitles.length >= shelfCount) {
        selectedShelfBookTitles.shift();
      }
      selectedShelfBookTitles.push(title);
    }
    window.renderShelfPreview();
  };

  window.renderShelfPreview = function () {
    const preview = document.getElementById('mfShelfPreviewContainer');
    const picker = document.getElementById('mfShelfBookPicker');
    const titleInp = document.getElementById('mfShelfTitleInput');
    if (!preview || !picker) return;

    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    const validBooks = books.filter(function (b) { return b && !b.isDictionary; });
    const chosenBooks = selectedShelfBookTitles.map(function (t) {
      return validBooks.find(function (b) { return b.title === t; });
    }).filter(Boolean).slice(0, shelfCount);

    let gridRows = '';
    for (let i = 0; i < chosenBooks.length; i += 3) {
      const rowBooks = chosenBooks.slice(i, i + 3);
      gridRows += rowBooks.map(function (b) {
        const cov = b.cover || 'cover_placeholder.jpg';
        return `
          <div class="mf-shelf-book-card">
            <img class="mf-shelf-book-cover" src="${esc(cov)}" alt="${esc(b.title)}" onerror="this.src='cover_placeholder.jpg'" />
          </div>
        `;
      }).join('');
      gridRows += `<div class="mf-shelf-plank"></div>`;
    }

    const titleText = titleInp ? titleInp.value : "My Top Bookshelf";
    preview.innerHTML = `
      <div class="mf-shelf-preview-stage ${shelfTheme}">
        <div class="mf-shelf-preview-title">📚 ${esc(titleText)}</div>
        <div class="mf-shelf-grid">${gridRows || '<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:12px;">Neeche se kitabein chunein</div>'}</div>
      </div>
    `;

    picker.innerHTML = validBooks.slice(0, 45).map(function (b) {
      const sel = selectedShelfBookTitles.includes(b.title);
      return `<button type="button" class="mf-shelf-book-chip ${sel ? 'selected' : ''}" onclick="window.toggleShelfBookPick('${esc(b.title)}')">${sel ? '✓ ' : ''}${esc(String(b.title).slice(0, 28))}</button>`;
    }).join('');
  };

  function loadImageSafe(src) {
    return new Promise(function (resolve) {
      if (!src) return resolve(null);
      const img = new Image();
      if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  window.downloadTopBookshelfPNG = async function () {
    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    const chosen = selectedShelfBookTitles.map(function (t) {
      return books.find(function (b) { return b && b.title === t; });
    }).filter(Boolean).slice(0, shelfCount);

    if (chosen.length === 0) {
      if (typeof window.showToast === 'function') window.showToast('Pehle kam se kam 1 kitab chunein!');
      return;
    }
    if (typeof window.showToast === 'function') window.showToast('🎨 HD Collage ban raha hai...');

    const rows = Math.ceil(chosen.length / 3);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = rows <= 2 ? 1200 : 1580;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (shelfTheme === 'wood') {
      grad.addColorStop(0, '#2b1810');
      grad.addColorStop(1, '#140905');
    } else if (shelfTheme === 'netflix') {
      grad.addColorStop(0, '#180509');
      grad.addColorStop(0.5, '#3b0712');
      grad.addColorStop(1, '#070709');
    } else {
      grad.addColorStop(0, '#090d16');
      grad.addColorStop(1, '#1e1b4b');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const titleInp = document.getElementById('mfShelfTitleInput');
    const shelfTitle = (titleInp ? titleInp.value : 'My Top Bookshelf').trim();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '900 46px system-ui, sans-serif';
    ctx.fillText(shelfTitle, 540, 95);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText(`Curated ${chosen.length} Masterpieces • Mind Focus Books`, 540, 140);

    const imgs = await Promise.all(chosen.map(function (b) { return loadImageSafe(b.cover || 'cover_placeholder.jpg'); }));

    const coverW = 240;
    const coverH = 345;
    const gapX = 70;
    const startX = (1080 - (3 * coverW + 2 * gapX)) / 2;

    for (let idx = 0; idx < chosen.length; idx++) {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = startX + col * (coverW + gapX);
      const y = 195 + row * 420;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(x + 10, y + 12, coverW, coverH);

      const img = imgs[idx];
      let drewImage = false;
      if (img) {
        try {
          ctx.drawImage(img, x, y, coverW, coverH);
          drewImage = true;
        } catch (e) {}
      }

      if (!drewImage) {
        // Stylized typography cover fallback
        const cGrad = ctx.createLinearGradient(x, y, x + coverW, y + coverH);
        cGrad.addColorStop(0, '#1e293b');
        cGrad.addColorStop(1, '#312e81');
        ctx.fillStyle = cGrad;
        ctx.fillRect(x, y, coverW, coverH);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 8, y + 8, coverW - 16, coverH - 16);

        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 24px system-ui, sans-serif';
        ctx.fillText(String(chosen[idx].title).slice(0, 16), x + coverW / 2, y + 155);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '18px system-ui, sans-serif';
        ctx.fillText(String(chosen[idx].author || '').slice(0, 18), x + coverW / 2, y + 205);
      }

      // Draw shelf plank at end of row
      if (col === 2 || idx === chosen.length - 1) {
        const plankY = y + coverH + 4;
        ctx.fillStyle = shelfTheme === 'wood' ? '#78350f' : (shelfTheme === 'netflix' ? '#7f1d1d' : '#b45309');
        ctx.fillRect(65, plankY, 950, 22);
      }
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Mind Focus Books • Personal Library Poster', 540, canvas.height - 42);

    exportCanvasPNG(canvas, 'MindFocus_Top_Bookshelf.png', shelfTitle);
  };

  /* ==========================================================================
     HOME SHOWCASE BAR + HOME FEED DISPLAY REGISTRATION
     ========================================================================== */
  function ensureShowcaseBarMounted() {
    const home = document.getElementById('viewHome');
    if (!home) return;
    if (!document.getElementById('mfCreatorShowcaseBar')) {
      const bar = document.createElement('div');
      bar.id = 'mfCreatorShowcaseBar';
      bar.className = 'mf-showcase-bar';
      bar.setAttribute('data-home-sec', 'showcaseBar');
      bar.innerHTML = `
        <button type="button" class="mf-showcase-tile" onclick="window.openWisdomReelsFeed && window.openWisdomReelsFeed('ALL')">
          <span class="mf-showcase-emoji">🎬</span>
          <span class="mf-showcase-name">Wisdom Reels</span>
          <span class="mf-showcase-tag">Swipe Shayari</span>
        </button>
        <button type="button" class="mf-showcase-tile" onclick="window.openReadingWrapped()">
          <span class="mf-showcase-emoji">🎁</span>
          <span class="mf-showcase-name">2026 Wrapped</span>
          <span class="mf-showcase-tag">Animated Story</span>
        </button>
        <button type="button" class="mf-showcase-tile" onclick="window.openTopBookshelfMaker()">
          <span class="mf-showcase-emoji">🖼️</span>
          <span class="mf-showcase-name">Top Bookshelf</span>
          <span class="mf-showcase-tag">3D Collage</span>
        </button>
      `;
      home.appendChild(bar);
    }
  }

  function ensureWrappedXPInHomeFeedDisplay() {
    const extras = [
      { id: 'xpRank', name: 'XP Level & Rank Card', icon: '⚔️', desc: 'Real XP, Level 1-10 & Rank progress', visible: true },
      { id: 'showcaseBar', name: 'Reels, Wrapped & Shelf', icon: '🎬', desc: 'Wisdom Reels, 2026 Wrapped & Top Shelf Poster', visible: true }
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
            const stIdx = window.state.homeSections.findIndex(function (s) { return s.id === 'smartTools'; });
            if (stIdx >= 0) {
              window.state.homeSections.splice(stIdx + 1, 0, Object.assign({}, ex));
            } else {
              window.state.homeSections.push(Object.assign({}, ex));
            }
            added = true;
          }
        });
        if (added) localStorage.setItem('mf_home_sections_config', JSON.stringify(window.state.homeSections));
      }
    } catch (e) {}
  }

  function applyWrappedXPHomeOrder() {
    const homeView = document.getElementById('viewHome');
    if (!homeView || !window.state || !Array.isArray(window.state.homeSections)) return;

    const map = {
      greeting: document.getElementById('secHomeGreeting'),
      dailyGoal: document.getElementById('mfDailyGoalCard'),
      smartTools: document.getElementById('mfSmartHubBar'),
      xpRank: document.getElementById('mfXpRankCard'),
      showcaseBar: document.getElementById('mfCreatorShowcaseBar'),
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
        if (sec.id === 'lendingAlert' && !hasLent) el.style.display = 'none';
        else el.style.display = sec.visible ? '' : 'none';
        homeView.appendChild(el);
      }
    });
  }

  function wireHooks() {
    if (window.__MF_WRAPPED_XP_WIRED__) return;
    window.__MF_WRAPPED_XP_WIRED__ = true;

    if (typeof window.applyHomeSectionsConfig === 'function') {
      const origApply = window.applyHomeSectionsConfig;
      window.applyHomeSectionsConfig = function () {
        renderXPRankCard();
        ensureShowcaseBarMounted();
        ensureWrappedXPInHomeFeedDisplay();
        try { origApply.apply(this, arguments); } catch (e) {}
        applyWrappedXPHomeOrder();
      };
    }

    if (typeof window.renderHomeSectionsAdjustView === 'function') {
      const origAdj = window.renderHomeSectionsAdjustView;
      window.renderHomeSectionsAdjustView = function () {
        ensureWrappedXPInHomeFeedDisplay();
        return origAdj.apply(this, arguments);
      };
    }

    if (typeof window.resetHomeSectionsToDefault === 'function') {
      const origReset = window.resetHomeSectionsToDefault;
      window.resetHomeSectionsToDefault = function () {
        ensureWrappedXPInHomeFeedDisplay();
        const r = origReset.apply(this, arguments);
        ensureWrappedXPInHomeFeedDisplay();
        applyWrappedXPHomeOrder();
        return r;
      };
    }

    if (typeof window.renderHomeStats === 'function') {
      const origStats = window.renderHomeStats;
      window.renderHomeStats = function () {
        const r = origStats.apply(this, arguments);
        renderXPRankCard();
        return r;
      };
    }
  }

  window.MindFocusWrappedXP = {
    computeXPData: computeXPData,
    RANK_TIERS: RANK_TIERS,
    refresh: function () {
      renderXPRankCard();
      ensureShowcaseBarMounted();
    }
  };

  function boot() {
    renderXPRankCard();
    ensureShowcaseBarMounted();
    wireHooks();
    ensureWrappedXPInHomeFeedDisplay();
    applyWrappedXPHomeOrder();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 220); });
  } else {
    setTimeout(boot, 220);
  }
})();
