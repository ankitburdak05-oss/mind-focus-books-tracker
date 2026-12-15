/**
 * ============================================================================
 * Mind Focus Books - Profile Reels Studio & Custom Reel Creator (v0.1.06)
 * Features:
 *   - Profile me Dedicated "Mera Reels Studio" (Saved Reels + My Reels + Create)
 *   - Create / Edit / Delete Your Own Reels (Quotes, Shayari, Library Takeaways)
 *   - Live Card Preview + 8 Gradient Themes + Quick Pick from Library Books
 *   - Working Quotes & Inspiration View (fixes broken renderQuotesView)
 *   - Night Eye-Care Warm Dimmer & 1-Tap Random Khas Paigam
 * ============================================================================
 */

(function () {
  'use strict';

  const USER_REELS_KEY = 'mf_user_reels';
  const SAVED_REELS_KEY = 'mf_saved_reels';
  const QUOTES_KEY = 'mf_saved_quotes';
  const EYE_CARE_KEY = 'mf_eye_care_mode';

  const REEL_THEMES = [
    { id: 'gold', name: 'Midnight Gold', bg: 'linear-gradient(160deg, #0f172a 0%, #1e1b4b 55%, #31102f 100%)', orb: '#f59e0b' },
    { id: 'rose', name: 'Jaun Rose', bg: 'linear-gradient(160deg, #180912 0%, #4c0519 55%, #0f0714 100%)', orb: '#ec4899' },
    { id: 'emerald', name: 'Emerald Calm', bg: 'linear-gradient(160deg, #051b14 0%, #064e3b 55%, #070d0b 100%)', orb: '#10b981' },
    { id: 'ocean', name: 'Deep Ocean', bg: 'linear-gradient(160deg, #07131d 0%, #0c2a3e 55%, #070b14 100%)', orb: '#38bdf8' },
    { id: 'plum', name: 'Royal Plum', bg: 'linear-gradient(160deg, #170d24 0%, #4c1d95 55%, #0b0714 100%)', orb: '#c084fc' },
    { id: 'sunset', name: 'Gita Amber', bg: 'linear-gradient(160deg, #1f1406 0%, #78350f 52%, #0d0905 100%)', orb: '#fbbf24' },
    { id: 'crimson', name: 'Hausla Red', bg: 'linear-gradient(160deg, #1c0b09 0%, #7f1d1d 55%, #0c0505 100%)', orb: '#ef4444' },
    { id: 'ink', name: 'AMOLED Ink', bg: 'linear-gradient(160deg, #09090b 0%, #18181b 60%, #27272a 100%)', orb: '#94a3b8' }
  ];

  const EXTRA_QUOTES_LIST = [
    { text: 'Books are the quietest and most constant friends.', author: 'Charles W. Eliot' },
    { text: 'Din ke sirf 20 minute padhna saal me 15+ kitabein poori karwa deta hai.', author: 'Mind Focus Rule' },
    { text: 'Jo vyakti padhta nahi, uske paas us vyakti se koi faayda nahi jo padhna jaanta hi nahi.', author: 'Mark Twain' },
    { text: 'Kitabein humein un logon se milwati hain jinse hum kabhi mil nahi sakte.', author: 'A.P.J. Abdul Kalam' },
    { text: 'Aaj ki ek achhi line aapke poore hafte ki soch badal sakti hai.', author: 'Ankit Reading Note' }
  ];

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function safeParse(k, fb) {
    try { return JSON.parse(localStorage.getItem(k) || 'null') || fb; } catch (e) { return fb; }
  }

  function safeSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  function getSavedReels() {
    if (window.MindFocusWisdomReels && typeof window.MindFocusWisdomReels.getSavedReels === 'function') {
      return window.MindFocusWisdomReels.getSavedReels();
    }
    return safeParse(SAVED_REELS_KEY, []);
  }

  function getUserReels() {
    if (window.MindFocusWisdomReels && typeof window.MindFocusWisdomReels.getUserReels === 'function') {
      return window.MindFocusWisdomReels.getUserReels();
    }
    return safeParse(USER_REELS_KEY, []);
  }

  /* ==========================================================================
     NIGHT EYE-CARE WARM FILTER
     ========================================================================== */
  function applyEyeCareMode(mode) {
    let ov = document.getElementById('mfEyeCareOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mfEyeCareOverlay';
      ov.className = 'mf-eye-care-overlay';
      document.body.appendChild(ov);
    }
    const m = mode || localStorage.getItem(EYE_CARE_KEY) || 'off';
    localStorage.setItem(EYE_CARE_KEY, m);
    if (m === 'soft') ov.style.background = 'rgba(255, 145, 0, 0.11)';
    else if (m === 'deep') ov.style.background = 'rgba(255, 125, 0, 0.22)';
    else ov.style.background = 'rgba(255, 140, 0, 0)';

    const btn = document.getElementById('mfEyeCareToggleBtn');
    if (btn) {
      btn.textContent = m === 'soft' ? '🌙 Eye Care: Soft' : (m === 'deep' ? '🧡 Eye Care: Deep' : '🌙 Eye Care: Off');
    }
  }

  window.cycleEyeCareMode = function () {
    const cur = localStorage.getItem(EYE_CARE_KEY) || 'off';
    const next = cur === 'off' ? 'soft' : (cur === 'soft' ? 'deep' : 'off');
    applyEyeCareMode(next);
    if (typeof window.showToast === 'function') {
      window.showToast(next === 'off' ? 'Eye-Care filter band kiya gaya' : `🌙 Eye-Care Warm Filter: ${next.toUpperCase()} ON`);
    }
  };

  window.openRandomKhasPaigam = function () {
    const all = [].concat(
      getUserReels(),
      (window.MindFocusWisdomReels && window.MindFocusWisdomReels.CURATED_REELS) || []
    );
    if (!all.length) return;
    const pick = all[Math.floor(Math.random() * all.length)];
    if (typeof window.openWisdomReelsFeed === 'function') {
      window.openWisdomReelsFeed('ALL', pick.id || pick.quote);
    }
  };

  /* ==========================================================================
     1. PROFILE STUDIO CARD INJECTION
     ========================================================================== */
  function injectProfileReelsStudio() {
    const profView = document.getElementById('viewProfile');
    if (!profView) return;

    let card = document.getElementById('mfProfileReelsStudioCard');
    if (!card) {
      card = document.createElement('div');
      card.id = 'mfProfileReelsStudioCard';
      card.className = 'mf-profile-reels-card';
      const quoteCard = document.getElementById('profileDailyQuoteCard');
      if (quoteCard && quoteCard.parentNode === profView) {
        quoteCard.insertAdjacentElement('afterend', card);
      } else {
        const hero = profView.querySelector('.profile-hero-v5');
        if (hero && hero.parentNode === profView) hero.insertAdjacentElement('afterend', card);
        else profView.prepend(card);
      }
    }

    const savedCount = getSavedReels().length;
    const myCount = getUserReels().length;
    const eyeMode = localStorage.getItem(EYE_CARE_KEY) || 'off';
    const eyeLbl = eyeMode === 'soft' ? '🌙 Eye Care: Soft' : (eyeMode === 'deep' ? '🧡 Eye Care: Deep' : '🌙 Eye Care: Off');

    card.innerHTML = `
      <div class="mf-prs-head">
        <div class="mf-prs-title">🎬 Mera Reels Studio</div>
        <div class="mf-prs-badges">
          <span class="mf-prs-pill love">❤️ ${savedCount} Saved</span>
          <span class="mf-prs-pill">✍️ ${myCount} Meri</span>
        </div>
      </div>

      <div class="mf-prs-actions">
        <button type="button" class="mf-prs-btn saved" onclick="window.openProfileSavedReelsModal('saved')">
          ❤️ Saved Reels (${savedCount})
        </button>
        <button type="button" class="mf-prs-btn primary" onclick="window.openCreateReelModal()">
          ➕ Apni Reel Daalein
        </button>
      </div>

      <div class="mf-prs-subrow">
        <button type="button" class="mf-prs-mini-btn" onclick="window.openProfileSavedReelsModal('mine')">
          ✍️ Meri Daali Reels (${myCount})
        </button>
        <button type="button" class="mf-prs-mini-btn" onclick="window.openWisdomReelsFeed && window.openWisdomReelsFeed('ALL')">
          🎬 Swipe Feed Kholen
        </button>
      </div>

      <div class="mf-prs-extras-bar">
        <button type="button" id="mfEyeCareToggleBtn" class="mf-prs-chip-btn" onclick="window.cycleEyeCareMode()">${eyeLbl}</button>
        <button type="button" class="mf-prs-chip-btn" onclick="window.openRandomKhasPaigam()">🎲 Aaj Ka Khas Paigam</button>
      </div>
    `;
  }

  /* ==========================================================================
     2. SAVED REELS & MERI REELS MANAGER MODAL
     ========================================================================== */
  let modalTab = 'saved';
  let modalSearch = '';

  window.openProfileSavedReelsModal = function (tab) {
    modalTab = tab || 'saved';
    modalSearch = '';
    let ov = document.getElementById('mfProfileReelsModalOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mfProfileReelsModalOverlay';
      ov.className = 'mf-rs-overlay';
      ov.addEventListener('click', function (e) { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    renderProfileReelsModal();
    ov.style.display = 'flex';
  };

  window.switchProfileReelsTab = function (tab) {
    modalTab = tab || 'saved';
    renderProfileReelsModal();
  };

  window.filterProfileReelsList = function (val) {
    modalSearch = String(val || '').toLowerCase();
    renderModalItemsOnly();
  };

  function getFilteredItems() {
    const raw = modalTab === 'mine' ? getUserReels() : getSavedReels();
    if (!modalSearch) return raw;
    return raw.filter(function (r) {
      const hay = `${r.quote || ''} ${r.book || ''} ${r.author || ''} ${r.sub || ''} ${r.tag || ''}`.toLowerCase();
      return hay.includes(modalSearch);
    });
  }

  function renderProfileReelsModal() {
    const ov = document.getElementById('mfProfileReelsModalOverlay');
    if (!ov) return;
    const savedCount = getSavedReels().length;
    const myCount = getUserReels().length;

    ov.innerHTML = `
      <div class="mf-rs-modal" onclick="event.stopPropagation()">
        <div class="mf-rs-head">
          <div class="mf-rs-title">🎬 Saved &amp; Meri Reels Vault</div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" onclick="window.openCreateReelModal()" style="background:#f59e0b;color:#090d16;border:none;border-radius:999px;padding:6px 11px;font-size:11.5px;font-weight:800;cursor:pointer;">➕ Daalein</button>
            <button type="button" class="mf-rs-close" onclick="document.getElementById('mfProfileReelsModalOverlay').style.display='none'">&times;</button>
          </div>
        </div>
        <div class="mf-rs-body">
          <div class="mf-rs-tabs">
            <button type="button" class="mf-rs-tab ${modalTab==='saved'?'active':''}" onclick="window.switchProfileReelsTab('saved')">❤️ Saved Reels (${savedCount})</button>
            <button type="button" class="mf-rs-tab ${modalTab==='mine'?'active':''}" onclick="window.switchProfileReelsTab('mine')">✍️ Meri Reels (${myCount})</button>
          </div>
          <input type="text" class="mf-rs-search" placeholder="🔍 Quote, kitab, shayar ya #tag khojein..." value="${esc(modalSearch)}" oninput="window.filterProfileReelsList(this.value)" />
          <div id="mfProfileReelsListWrap" style="display:flex;flex-direction:column;gap:10px;"></div>
        </div>
      </div>
    `;
    renderModalItemsOnly();
  }

  function renderModalItemsOnly() {
    const wrap = document.getElementById('mfProfileReelsListWrap');
    if (!wrap) return;
    const items = getFilteredItems();

    if (!items.length) {
      wrap.innerHTML = `
        <div style="text-align:center; padding:26px 14px; background:rgba(255,255,255,0.03); border-radius:16px; border:1px dashed rgba(255,255,255,0.16);">
          <div style="font-size:34px; margin-bottom:8px;">${modalTab === 'mine' ? '✍️' : '💝'}</div>
          <div style="font-size:14.5px; font-weight:800; color:#fff; margin-bottom:5px;">
            ${modalTab === 'mine' ? 'Abhi aapki koi Reel nahi hai' : 'Abhi koi Saved Reel nahi hai'}
          </div>
          <div style="font-size:12px; color:#94a3b8; line-height:1.45; margin-bottom:14px;">
            ${modalTab === 'mine'
              ? 'Apni pasandida Shayari, kitab ka sabak ya apna vichar Reel card ke roop me daalein!'
              : 'Wisdom Reels dekhte waqt 🤍 Save button dabaye ya Double-Tap karein — sab yahaan save milega.'}
          </div>
          <button type="button" onclick="${modalTab === 'mine' ? 'window.openCreateReelModal()' : "document.getElementById('mfProfileReelsModalOverlay').style.display='none'; window.openWisdomReelsFeed && window.openWisdomReelsFeed('ALL');"}" style="background:#f59e0b;color:#090d16;border:none;border-radius:999px;padding:9px 16px;font-weight:800;font-size:12.5px;cursor:pointer;">
            ${modalTab === 'mine' ? '➕ Pehli Reel Daalein' : '🎬 Reels Kholen'}
          </button>
        </div>
      `;
      return;
    }

    wrap.innerHTML = items.map(function (r, idx) {
      return `
        <div class="mf-rs-item" style="background:${r.bg || 'linear-gradient(145deg,#111827,#1e1b4b)'};">
          <div class="mf-rs-item-badge">${esc(r.badge || '✨ Wisdom Reel')}</div>
          <div class="mf-rs-item-quote">“${esc(r.quote)}”</div>
          ${r.sub ? `<div style="font-size:11.5px;color:#e2e8f0;opacity:0.9;">${esc(r.sub)}</div>` : ''}
          <div class="mf-rs-item-meta">📖 ${esc(r.book)} • ${esc(r.author)} • ${esc(r.tag || '#Wisdom')}</div>
          <div class="mf-rs-item-acts">
            <button type="button" class="mf-rs-mini-act play" onclick="window.playStudioReelItem('${modalTab}', ${idx})">▶️ Feed me Dekhein</button>
            <button type="button" class="mf-rs-mini-act" onclick="window.statusStudioReelItem('${modalTab}', ${idx})">🖼️ Status</button>
            <button type="button" class="mf-rs-mini-act" onclick="window.speakStudioReelItem('${modalTab}', ${idx})">🔊 Suno</button>
            <button type="button" class="mf-rs-mini-act" onclick="window.copyStudioReelItem('${modalTab}', ${idx})">📋 Copy</button>
            ${modalTab === 'mine'
              ? `<button type="button" class="mf-rs-mini-act" onclick="window.openCreateReelModal('${esc(r.id)}')">✏️ Edit</button>
                 <button type="button" class="mf-rs-mini-act del" onclick="window.deleteUserReelItem('${esc(r.id)}')">🗑️ Delete</button>`
              : `<button type="button" class="mf-rs-mini-act del" onclick="window.unsaveStudioReelItem('${modalTab}', ${idx})">💔 Remove</button>`}
          </div>
        </div>
      `;
    }).join('');
  }

  function resolveStudioItem(tab, idx) {
    modalTab = tab;
    const items = getFilteredItems();
    return items[idx] || null;
  }

  window.playStudioReelItem = function (tab, idx) {
    const r = resolveStudioItem(tab, idx);
    if (!r) return;
    const ov = document.getElementById('mfProfileReelsModalOverlay');
    if (ov) ov.style.display = 'none';
    if (typeof window.openWisdomReelsFeed === 'function') {
      window.openWisdomReelsFeed(tab === 'mine' ? 'mine' : 'saved', r.quote);
    }
  };

  window.statusStudioReelItem = function (tab, idx) {
    const r = resolveStudioItem(tab, idx);
    if (r && window.MindFocusWisdomReels) window.MindFocusWisdomReels.downloadReelStatusPNG(r);
  };

  window.speakStudioReelItem = function (tab, idx) {
    const r = resolveStudioItem(tab, idx);
    if (r && window.MindFocusWisdomReels) window.MindFocusWisdomReels.speakReel(r);
  };

  window.copyStudioReelItem = function (tab, idx) {
    const r = resolveStudioItem(tab, idx);
    if (!r) return;
    const txt = `"${r.quote}"\n\n— ${r.book} (${r.author})`;
    if (window.MindFocusWisdomReels) window.MindFocusWisdomReels.copyText(txt);
    if (typeof window.showToast === 'function') window.showToast('📋 Copied!');
  };

  window.unsaveStudioReelItem = function (tab, idx) {
    const r = resolveStudioItem(tab, idx);
    if (!r || !window.MindFocusWisdomReels) return;
    window.MindFocusWisdomReels.toggleSaveReelObject(r, false);
    renderProfileReelsModal();
    injectProfileReelsStudio();
    if (typeof window.showToast === 'function') window.showToast('Saved Reels se hata diya');
  };

  window.deleteUserReelItem = function (id) {
    let list = getUserReels().filter(function (x) { return x && x.id !== id; });
    safeSet(USER_REELS_KEY, list);
    renderProfileReelsModal();
    injectProfileReelsStudio();
    if (window.MindFocusWisdomReels) window.MindFocusWisdomReels.refreshFeedIfOpen();
    if (typeof window.showToast === 'function') window.showToast('🗑️ Reel delete ho gayi');
  };

  /* ==========================================================================
     3. CREATE / PUBLISH OWN REEL MODAL (PROFILE & REELS FEED)
     ========================================================================== */
  let editingReelId = null;
  let creatorState = {
    quote: '',
    sub: '',
    book: '',
    author: '',
    cat: 'shayari',
    themeId: 'gold',
    autoSave: true
  };

  function getCreatorBooks() {
    if (!window.state || !Array.isArray(window.state.books)) return [];
    return window.state.books
      .filter(function (b) { return b && !b.isDictionary && b.title; })
      .slice()
      .sort(function (a, b) {
        const ra = a.status === 'READING' ? 0 : 1;
        const rb = b.status === 'READING' ? 0 : 1;
        return ra - rb;
      })
      .slice(0, 12);
  }

  window.openCreateReelModal = function (reelIdToEdit) {
    editingReelId = reelIdToEdit || null;
    const userName = (window.state && window.state.profile && window.state.profile.name) || 'Ankit';

    if (editingReelId) {
      const existing = getUserReels().find(function (r) { return r && r.id === editingReelId; });
      if (existing) {
        creatorState = {
          quote: existing.quote || '',
          sub: existing.sub || '',
          book: existing.book || '',
          author: existing.author || userName,
          cat: existing.cat || 'shayari',
          themeId: existing.themeId || 'gold',
          autoSave: true
        };
      }
    } else {
      creatorState = {
        quote: '',
        sub: '',
        book: '',
        author: userName,
        cat: 'shayari',
        themeId: 'gold',
        autoSave: true
      };
    }

    let ov = document.getElementById('mfCreateReelOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mfCreateReelOverlay';
      ov.className = 'mf-rs-overlay';
      ov.style.zIndex = '1000000';
      ov.addEventListener('click', function (e) { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }

    const books = getCreatorBooks();

    ov.innerHTML = `
      <div class="mf-rs-modal" onclick="event.stopPropagation()">
        <div class="mf-rs-head">
          <div class="mf-rs-title">${editingReelId ? '✏️ Meri Reel Edit Karein' : '➕ Apni Khud Ki Reel Daalein'}</div>
          <button type="button" class="mf-rs-close" onclick="document.getElementById('mfCreateReelOverlay').style.display='none'">&times;</button>
        </div>
        <div class="mf-rs-body">
          <!-- Live Preview Card -->
          <div class="mf-rc-preview" id="mfRcLivePreview"></div>

          <!-- Quick Format Starters -->
          <div class="mf-rc-chips">
            <button type="button" class="mf-rc-chip" onclick="window.applyReelTemplate('shayari')">🥀 Shayari Sample</button>
            <button type="button" class="mf-rc-chip" onclick="window.applyReelTemplate('wisdom')">📖 Book Lesson Sample</button>
            <button type="button" class="mf-rc-chip" onclick="window.applyReelTemplate('focus')">⚡ Focus Rule Sample</button>
          </div>

          <div>
            <label class="mf-rc-field-lbl">Quote / Shayari / Kitab Ki Line *</label>
            <textarea id="mfRcQuoteInput" class="mf-rc-textarea" placeholder="Yahaan apni pasandida shayari ya kitab ki anmol line likhein..." oninput="window.updateCreateReelField('quote', this.value)">${esc(creatorState.quote)}</textarea>
          </div>

          <div>
            <label class="mf-rc-field-lbl">Chhota Matlab / Takeaway (Optional)</label>
            <input id="mfRcSubInput" type="text" class="mf-rc-input" placeholder="e.g. Roz 20 minute bina distraction padhne ka niyam" value="${esc(creatorState.sub)}" oninput="window.updateCreateReelField('sub', this.value)" />
          </div>

          ${books.length ? `
          <div>
            <label class="mf-rc-field-lbl">📚 Apni Library se Kitab Chunein (1-Tap)</label>
            <div class="mf-rc-chips scroll-x">
              ${books.map(function (b, bi) {
                return `<button type="button" class="mf-rc-chip" onclick="window.pickLibraryBookForReel(${bi})">📖 ${esc(String(b.title).slice(0, 22))}</button>`;
              }).join('')}
            </div>
          </div>` : ''}

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <div>
              <label class="mf-rc-field-lbl">Kitab / Collection</label>
              <input id="mfRcBookInput" type="text" class="mf-rc-input" placeholder="e.g. Hyperfocus" value="${esc(creatorState.book)}" oninput="window.updateCreateReelField('book', this.value)" />
            </div>
            <div>
              <label class="mf-rc-field-lbl">Author / Aapka Naam</label>
              <input id="mfRcAuthorInput" type="text" class="mf-rc-input" placeholder="e.g. ${esc(userName)}" value="${esc(creatorState.author)}" oninput="window.updateCreateReelField('author', this.value)" />
            </div>
          </div>

          <div>
            <label class="mf-rc-field-lbl">Category Chunein</label>
            <div class="mf-rc-chips" id="mfRcCatChips">
              <button type="button" data-cat="shayari" class="mf-rc-chip ${creatorState.cat==='shayari'?'active':''}" onclick="window.setCreateReelCat('shayari', this)">🥀 Shayari</button>
              <button type="button" data-cat="wisdom" class="mf-rc-chip ${creatorState.cat==='wisdom'?'active':''}" onclick="window.setCreateReelCat('wisdom', this)">🔥 Book Wisdom</button>
              <button type="button" data-cat="focus" class="mf-rc-chip ${creatorState.cat==='focus'?'active':''}" onclick="window.setCreateReelCat('focus', this)">⚡ Focus</button>
            </div>
          </div>

          <div>
            <label class="mf-rc-field-lbl">Card Background Theme &bull; <span id="mfRcThemeNameLbl" style="color:#fbbf24;">${esc(getSelectedTheme().name)}</span></label>
            <div class="mf-rc-swatches" id="mfRcSwatches">
              ${REEL_THEMES.map(function (t) {
                const isAct = creatorState.themeId === t.id;
                return `<button type="button" class="mf-rc-swatch ${isAct?'active':''}" data-theme-id="${t.id}" title="${esc(t.name)}" onclick="window.setCreateReelTheme('${t.id}')"><span class="mf-rc-swatch-dot" style="background:${t.orb};box-shadow:0 0 8px ${t.orb};"></span><span>${esc(t.name)}</span></button>`;
              }).join('')}
            </div>
          </div>

          <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:#e2e8f0;cursor:pointer;">
            <input type="checkbox" ${creatorState.autoSave ? 'checked' : ''} onchange="window.updateCreateReelField('autoSave', this.checked)" />
            ❤️ Publish ke saath Saved Reels &amp; #Tags me bhi save karein
          </label>
        </div>
        <div class="mf-rs-foot">
          <button type="button" onclick="document.getElementById('mfCreateReelOverlay').style.display='none'" style="padding:12px 14px;border-radius:13px;border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.06);color:#cbd5e1;font-size:13px;font-weight:700;cursor:pointer;">Cancel</button>
          <button type="button" onclick="window.publishUserReel()" style="flex:1;padding:12px;border-radius:13px;border:none;background:linear-gradient(135deg,#f59e0b,#d97706);color:#090d16;font-size:14px;font-weight:900;cursor:pointer;">
            🚀 ${editingReelId ? 'Reel Update Karein' : 'Reel Publish Karein'}
          </button>
        </div>
      </div>
    `;

    ov.style.display = 'flex';
    const bodyEl = ov.querySelector('.mf-rs-body');
    if (bodyEl) bodyEl.scrollTop = 0;
    refreshLivePreview();
  };

  function getSelectedTheme() {
    return REEL_THEMES.find(function (t) { return t.id === creatorState.themeId; }) || REEL_THEMES[0];
  }

  function refreshLivePreview() {
    const pv = document.getElementById('mfRcLivePreview');
    if (!pv) return;
    const th = getSelectedTheme();
    pv.style.background = th.bg;
    const catLbl = creatorState.cat === 'shayari' ? '✍️ Meri Shayari' : (creatorState.cat === 'focus' ? '⚡ Meri Focus Reel' : '📖 Meri Book Wisdom');
    pv.innerHTML = `
      <div style="font-size:10px;font-weight:800;color:#6ee7b7;letter-spacing:0.4px;text-transform:uppercase;">${catLbl}</div>
      <div style="font-size:15px;font-weight:800;color:#fff;line-height:1.4;white-space:pre-line;">“${esc(creatorState.quote || 'Yahaan aapki shayari ya kitab ki line chamkegi...')}”</div>
      ${creatorState.sub ? `<div style="font-size:11px;color:#cbd5e1;border-left:2px solid #f59e0b;padding-left:7px;">${esc(creatorState.sub)}</div>` : ''}
      <div style="font-size:11px;color:#fbbf24;font-weight:700;">📖 ${esc(creatorState.book || 'Personal Diary')} • by ${esc(creatorState.author || 'Ankit')}</div>
    `;
  }

  window.updateCreateReelField = function (k, v) {
    creatorState[k] = v;
    refreshLivePreview();
  };

  function syncCreatorOptionHighlights() {
    document.querySelectorAll('#mfRcCatChips .mf-rc-chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-cat') === creatorState.cat);
    });
    document.querySelectorAll('#mfRcSwatches .mf-rc-swatch').forEach(function (s) {
      const isAct = s.getAttribute('data-theme-id') === creatorState.themeId;
      s.classList.toggle('active', isAct);
    });
    const thLbl = document.getElementById('mfRcThemeNameLbl');
    if (thLbl) thLbl.textContent = getSelectedTheme().name;
  }

  window.setCreateReelCat = function (cat) {
    creatorState.cat = cat;
    syncCreatorOptionHighlights();
    refreshLivePreview();
  };

  window.setCreateReelTheme = function (themeId) {
    creatorState.themeId = themeId;
    syncCreatorOptionHighlights();
    refreshLivePreview();
  };

  window.pickLibraryBookForReel = function (bi) {
    const books = getCreatorBooks();
    const b = books[bi];
    if (!b) return;
    creatorState.book = b.title || '';
    creatorState.author = b.author || creatorState.author;
    const bInp = document.getElementById('mfRcBookInput');
    const aInp = document.getElementById('mfRcAuthorInput');
    if (bInp) bInp.value = creatorState.book;
    if (aInp) aInp.value = creatorState.author;
    refreshLivePreview();
  };

  window.applyReelTemplate = function (kind) {
    if (kind === 'shayari') {
      creatorState.quote = 'ख़ामोशी भी एक जवाब होती है,\nहर बात लफ़्ज़ों में कही जाए ज़रूरी तो नहीं।';
      creatorState.sub = 'Khud ke ehsaas aur sukoon ki pankti';
      creatorState.cat = 'shayari';
      creatorState.themeId = 'rose';
    } else if (kind === 'wisdom') {
      creatorState.quote = 'Chhote kadam har roz chalne se hi bade pahad paar hote hain.';
      creatorState.sub = 'Consistency beats intensity — roz 20 min padhein!';
      creatorState.cat = 'wisdom';
      creatorState.themeId = 'gold';
    } else {
      creatorState.quote = 'Ek samay par sirf ek kaam — yahi gehre dhyan ka asli mantra hai.';
      creatorState.sub = 'Multitasking chhod kar deep focus apnayein.';
      creatorState.cat = 'focus';
      creatorState.themeId = 'ocean';
    }
    const q = document.getElementById('mfRcQuoteInput');
    const s = document.getElementById('mfRcSubInput');
    if (q) q.value = creatorState.quote;
    if (s) s.value = creatorState.sub;
    syncCreatorOptionHighlights();
    refreshLivePreview();
  };

  window.publishUserReel = function () {
    const qText = String(creatorState.quote || '').trim();
    if (qText.length < 4) {
      if (typeof window.showToast === 'function') window.showToast('✍️ Kam se kam ek line Quote ya Shayari likhein!');
      return;
    }

    const th = getSelectedTheme();
    const userName = (window.state && window.state.profile && window.state.profile.name) || 'Ankit';
    const catMeta = creatorState.cat === 'shayari'
      ? { badge: `✍️ ${userName} • Shayari`, tag: '#MyShayari' }
      : (creatorState.cat === 'focus'
        ? { badge: `✍️ ${userName} • Focus`, tag: '#MyFocus' }
        : { badge: `✍️ ${userName} • Book Wisdom`, tag: '#MyWisdom' });

    const newReel = {
      id: editingReelId || ('ureel_' + Date.now()),
      cat: creatorState.cat || 'wisdom',
      badge: catMeta.badge,
      quote: qText,
      sub: String(creatorState.sub || '').trim(),
      book: String(creatorState.book || '').trim() || 'Personal Diary',
      author: String(creatorState.author || '').trim() || userName,
      tag: catMeta.tag,
      themeId: th.id,
      bg: th.bg,
      orb: th.orb,
      isUserReel: true,
      createdAt: new Date().toISOString()
    };

    let list = getUserReels();
    if (editingReelId) {
      const idx = list.findIndex(function (r) { return r && r.id === editingReelId; });
      if (idx >= 0) list[idx] = newReel;
      else list.unshift(newReel);
    } else {
      list.unshift(newReel);
    }
    safeSet(USER_REELS_KEY, list);

    if (creatorState.autoSave && window.MindFocusWisdomReels) {
      window.MindFocusWisdomReels.toggleSaveReelObject(newReel, true);
    }

    const createOv = document.getElementById('mfCreateReelOverlay');
    if (createOv) createOv.style.display = 'none';

    injectProfileReelsStudio();
    if (document.getElementById('mfProfileReelsModalOverlay')?.style.display === 'flex') {
      renderProfileReelsModal();
    }
    if (window.MindFocusWisdomReels) window.MindFocusWisdomReels.refreshFeedIfOpen();

    if (typeof window.showToast === 'function') {
      window.showToast(editingReelId ? '✅ Reel update ho gayi!' : '🚀 Aapki Reel live ho gayi aur Profile me save ho gayi!');
    }
  };

  /* ==========================================================================
     4. FIX EXISTING PROFILE "QUOTES & INSPIRATION" SUB-SCREEN (#viewQuotesInspiration)
     ========================================================================== */
  let inspIdx = 0;

  window.nextInspirationQuote = function () {
    const pool = EXTRA_QUOTES_LIST.concat(getSavedReels().map(function (r) {
      return { text: r.quote, author: `${r.book} (${r.author})` };
    }));
    inspIdx = (inspIdx + 1) % Math.max(1, pool.length);
    const item = pool[inspIdx] || EXTRA_QUOTES_LIST[0];
    const tEl = document.getElementById('dailyInspirationQuoteText');
    const aEl = document.getElementById('dailyInspirationQuoteAuthor');
    if (tEl) tEl.textContent = `"${item.text}"`;
    if (aEl) aEl.innerHTML = `&mdash; ${esc(item.author)}`;
  };

  window.saveCurrentQuote = function () {
    const tEl = document.getElementById('dailyInspirationQuoteText');
    const aEl = document.getElementById('dailyInspirationQuoteAuthor');
    const text = (tEl ? tEl.textContent : '').replace(/^"|"$/g, '').trim();
    const author = (aEl ? aEl.textContent : '').replace(/^—\s*/, '').trim() || 'Wisdom';
    if (!text) return;
    if (window.MindFocusWisdomReels) {
      window.MindFocusWisdomReels.toggleSaveReelObject({
        quote: text,
        book: 'Daily Quote',
        author: author,
        tag: '#Inspiration',
        badge: '💡 Daily Quote'
      }, true);
    }
    window.renderQuotesView();
    if (typeof window.showToast === 'function') window.showToast('💾 Quote Profile me Save ho gaya!');
  };

  window.shareCurrentQuote = function () {
    const tEl = document.getElementById('dailyInspirationQuoteText');
    const aEl = document.getElementById('dailyInspirationQuoteAuthor');
    const txt = `${tEl ? tEl.textContent : ''}\n${aEl ? aEl.textContent : ''}\n\n— Mind Focus Books`;
    if (window.Android && typeof window.Android.shareTextToWhatsApp === 'function') {
      try { window.Android.shareTextToWhatsApp(txt); return; } catch (e) {}
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
  };

  window.unsaveQuoteViewItem = function (idx) {
    const raw = getSavedReels();
    const r = raw[idx];
    if (r && window.MindFocusWisdomReels) {
      window.MindFocusWisdomReels.toggleSaveReelObject(r, false);
    }
    injectProfileReelsStudio();
    window.renderQuotesView();
    if (typeof window.showToast === 'function') window.showToast('Saved collection se hata diya');
  };

  window.renderQuotesView = function () {
    const listEl = document.getElementById('savedQuotesList');
    if (!listEl) return;
    const saved = getSavedReels();
    if (!saved.length) {
      listEl.innerHTML = `<div style="text-align:center;padding:20px;color:#94a3b8;font-size:13px;">Abhi koi Saved Quote/Reel nahi hai. Wisdom Reels ya upar "Save Quote" se save karein!</div>`;
      return;
    }
    listEl.innerHTML = saved.map(function (r, idx) {
      return `
        <div class="mf-rs-item" style="background:${r.bg || 'rgba(255,255,255,0.05)'};">
          <div class="mf-rs-item-quote">“${esc(r.quote)}”</div>
          <div class="mf-rs-item-meta">📖 ${esc(r.book)} • ${esc(r.author)}</div>
          <div class="mf-rs-item-acts">
            <button type="button" class="mf-rs-mini-act play" onclick="window.openWisdomReelsFeed && window.openWisdomReelsFeed('saved', '${esc(r.id)}')">▶️ Reels me Dekhein</button>
            <button type="button" class="mf-rs-mini-act del" onclick="window.unsaveQuoteViewItem(${idx})">🗑️ Remove</button>
          </div>
        </div>
      `;
    }).join('');
  };

  /* ==========================================================================
     5. HOOK PROFILE RENDER & BACKUP BUNDLE
     ========================================================================== */
  function wireHooks() {
    if (window.__MF_REELS_STUDIO_WIRED__) return;
    window.__MF_REELS_STUDIO_WIRED__ = true;

    if (typeof window.renderProfileView === 'function') {
      const origProf = window.renderProfileView;
      window.renderProfileView = function () {
        const res = origProf.apply(this, arguments);
        injectProfileReelsStudio();
        return res;
      };
    }

    if (typeof window.getMasterExportBundle === 'function') {
      const origBundle = window.getMasterExportBundle;
      window.getMasterExportBundle = function () {
        const b = origBundle.apply(this, arguments) || {};
        b.savedReels = safeParse(SAVED_REELS_KEY, []);
        b.userReels = safeParse(USER_REELS_KEY, []);
        return b;
      };
    }

    window.addEventListener('click', function () {
      setTimeout(function () {
        const pv = document.getElementById('viewProfile');
        if (pv && pv.classList.contains('active')) injectProfileReelsStudio();
      }, 120);
    });
  }

  window.MindFocusReelsStudio = {
    refresh: injectProfileReelsStudio,
    openSaved: function () { window.openProfileSavedReelsModal('saved'); },
    openMine: function () { window.openProfileSavedReelsModal('mine'); },
    openCreator: window.openCreateReelModal
  };

  function boot() {
    applyEyeCareMode();
    injectProfileReelsStudio();
    wireHooks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 220); });
  } else {
    setTimeout(boot, 220);
  }
})();
