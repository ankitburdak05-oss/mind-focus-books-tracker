/**
 * ============================================================================
 * Mind Focus Books - Gmail Cloud Backup Module (v0.0.98)
 * Modular Component: Gmail & Cloud Auto-Backup System
 * Independent file - Zero bloat to app.js or index.html
 * ============================================================================
 */

(function () {
  'use strict';

  const GMAIL_KEY = 'mf_gmail_backup_email';
  const AUTO_BACKUP_KEY = 'mf_auto_backup_enabled';
  const LAST_BACKUP_TS_KEY = 'mf_last_gmail_backup_ts';
  const BACKUP_FREQ_DAYS_KEY = 'mf_gmail_backup_freq_days';

  // SVG Icons
  const GMAIL_SVG = `<svg viewBox="0 0 24 24" style="width:13px;height:13px;fill:currentColor;vertical-align:-1px;"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>`;
  const CLOUD_SVG = `<svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`;

  /**
   * Helper: Get Master Backup Data
   */
  function getBackupData() {
    if (typeof window.getMasterExportBundle === 'function') {
      try {
        return window.getMasterExportBundle();
      } catch (e) {
        console.warn('getMasterExportBundle error:', e);
      }
    }
    // Fallback: build bundle from window.state or localStorage
    const st = window.state || {};
    return {
      app: 'Mind Focus Books Tracker',
      version: typeof window.APP_VERSION !== 'undefined' ? window.APP_VERSION : '0.0.98',
      exportedAt: new Date().toISOString(),
      profile: st.profile || {},
      stats: st.stats || {},
      books: st.books || [],
      shelves: (() => { try { return JSON.parse(localStorage.getItem('mf_shelves') || '[]'); } catch(e) { return []; } })(),
      readingGoals: (() => { try { return JSON.parse(localStorage.getItem('mf_reading_goal_2026') || '{}'); } catch(e) { return {}; } })()
    };
  }

  /**
   * Helper: Get formatted date string
   */
  function getTodayString() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  /**
   * Generate Full Beautiful Email Report Body
   */
  function generateEmailReport(bundle, userEmail, fileName) {
    const today = new Date().toLocaleDateString('hi-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const books = bundle.books || [];
    const booksCount = books.length;
    const completedCount = books.filter(b => (b.status || '').toLowerCase() === 'completed' || (b.progress || 0) >= 100).length;
    const currentReading = books.find(b => (b.status || '').toLowerCase() === 'reading' || ((b.progress || 0) > 0 && (b.progress || 0) < 100));
    const currentReadingTitle = currentReading ? `${currentReading.title || 'Untitled'} (Page ${currentReading.currentPage || 0}/${currentReading.totalPages || 0})` : 'Koi nahi (Library browse karein)';
    const streak = (bundle.stats && bundle.stats.readingStreak) || (bundle.profile && bundle.profile.streak) || 0;
    const shelvesCount = (bundle.shelves || []).length;

    return `======================================================
📖 MIND FOCUS BOOKS - PERSONAL READING CLOUD BACKUP
======================================================
App: Mind Focus Books Reader (v0.0.98)
Date: ${today}
Target Email: ${userEmail || 'Aapka Gmail'}
Sender: Mind Focus Books Personal Reading Vault

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 YOUR READING STATS & PROGRESS SNAPSHOT:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Total Books in Library: ${booksCount}
• Currently Reading: ${currentReadingTitle}
• Completed Books: ${completedCount}
• Reading Streak: ${streak} Days 🔥
• Custom Shelves Created: ${shelvesCount}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📎 BACKUP ATTACHMENT INFO:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
File Name: ${fileName}
Data Types: All books, reading progress, custom shelves, quotes, bookmarks, and user profile data.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔄 HOW TO RESTORE THIS BACKUP (KAISE RESTORE KAREIN):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Is email ke sath aayi backup file (${fileName}) ko apne phone/laptop me download karein.
2. 'Mind Focus Books' app kholein.
3. Profile / Vault me 'Restore from Gmail Backup' par click karein.
4. Download ki gayi file select karein.
   Bas 1 second me aapki sari kitabein, progress aur notes wapas aa jayenge!

======================================================
Mind Focus Books - Focus. Read. Grow.
======================================================`;
  }

  /**
   * Core: Trigger Send Backup to Gmail
   */
  window.sendBackupToGmail = async function (optionalEmail) {
    try {
      const savedEmail = optionalEmail || localStorage.getItem(GMAIL_KEY) || '';
      const emailToUse = (savedEmail && savedEmail.trim()) ? savedEmail.trim() : '';

      const bundle = getBackupData();
      const dateStr = getTodayString();
      const fileName = `MindFocusBooks_Backup_${dateStr}.json`;
      const jsonStr = JSON.stringify(bundle, null, 2);

      const subject = `📚 [Mind Focus Books] Reading Backup & Activity Report (${dateStr})`;
      const body = generateEmailReport(bundle, emailToUse, fileName);

      // Record backup timestamp
      const nowStr = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      localStorage.setItem(LAST_BACKUP_TS_KEY, String(Date.now()));
      localStorage.setItem('mf_last_gmail_backup_time', nowStr);
      localStorage.setItem('mf_last_backup_time', nowStr);
      localStorage.setItem('mf_last_backup_ts', String(Date.now()));

      // Update UI displays if present
      if (typeof window.updateLastBackupDisplay === 'function') window.updateLastBackupDisplay();
      if (typeof window.updateBackupStatusUI === 'function') window.updateBackupStatusUI();
      updateGmailCardStatus();

      // Create Blob file
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const file = new File([blob], fileName, { type: 'application/json' });

      // Method 1: Web Share API with File (Works on Android Mobile & Chrome)
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'Mind Focus Books Backup',
            text: body
          });
          if (typeof window.showToast === 'function') {
            window.showToast('✅ Mind Focus Books backup Gmail/Apps me share ho gaya!');
          }
          return;
        } catch (shareErr) {
          if (shareErr.name !== 'AbortError') {
            console.warn('Share API error, falling back to Gmail Web:', shareErr);
          } else {
            return; // User cancelled share sheet
          }
        }
      }

      // Method 2: Native Android Interface
      if (window.Android && typeof window.Android.shareBackup === 'function') {
        try {
          window.Android.shareBackup(jsonStr, fileName);
          if (typeof window.showToast === 'function') {
            window.showToast('✅ Android Share khul raha hai... Gmail chuniye!');
          }
          return;
        } catch (e) {
          console.warn('Android.shareBackup error:', e);
        }
      }

      // Method 3: Desktop / Standard Web Fallback
      // A) Download the JSON backup file automatically
      const downloadUrl = URL.createObjectURL(blob);
      const dlLink = document.createElement('a');
      dlLink.href = downloadUrl;
      dlLink.download = fileName;
      document.body.appendChild(dlLink);
      dlLink.click();
      setTimeout(() => {
        document.body.removeChild(dlLink);
        URL.revokeObjectURL(downloadUrl);
      }, 1000);

      // B) Open Gmail Web Compose with prefilled Subject & Report
      const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1${emailToUse ? '&to=' + encodeURIComponent(emailToUse) : ''}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      
      const gmailWin = window.open(gmailComposeUrl, '_blank');
      if (!gmailWin) {
        // Pop-up blocked fallback: mailto
        window.location.href = `mailto:${encodeURIComponent(emailToUse)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      }

      if (typeof window.showToast === 'function') {
        window.showToast('✅ Mind Focus Books backup file download ho gayi aur Gmail Compose khul gaya!');
      }

      // Close modal if open
      window.closeGmailBackupModal();
    } catch (err) {
      console.error('sendBackupToGmail error:', err);
      alert('Backup send karne me dikkat aayi: ' + (err.message || err));
    }
  };

  /**
   * Helper: Update Gmail Card Status Text
   */
  function updateGmailCardStatus() {
    const el = document.getElementById('mfGmailLastBackupStatus');
    if (el) {
      const lastTime = localStorage.getItem('mf_last_gmail_backup_time');
      const email = localStorage.getItem(GMAIL_KEY) || '';
      if (lastTime) {
        el.innerText = `Backed up: ${lastTime} • ${email ? email : 'Gmail Ready'}`;
      } else {
        el.innerText = email ? `Connected: ${email} • Tap 'Send to Gmail'` : 'Tap to setup 1-click Gmail Backup';
      }
    }
  }

  /**
   * Restore from Gmail Backup File Picker
   */
  window.restoreFromGmailBackup = function () {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = function (event) {
      if (typeof window.importDataJSON === 'function') {
        window.importDataJSON(event);
      } else {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (e) {
          try {
            const data = JSON.parse(e.target.result);
            if (data.books && window.state) {
              window.state.books = data.books;
              if (data.profile) window.state.profile = data.profile;
              if (data.stats) window.state.stats = data.stats;
              if (typeof window.saveBooks === 'function') window.saveBooks();
              if (typeof window.renderLibrary === 'function') window.renderLibrary();
              alert('✅ Mind Focus Books backup successfully restore ho gaya!');
            }
          } catch (err) {
            alert('File read karne me error: ' + err.message);
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  /**
   * Modal Management
   */
  window.openGmailBackupModal = function () {
    let overlay = document.getElementById('gmailBackupModalOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'gmailBackupModalOverlay';
      overlay.className = 'mf-gmail-modal-overlay';
      overlay.innerHTML = buildModalHTML();
      document.body.appendChild(overlay);

      // Event listener to close on backdrop click
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) window.closeGmailBackupModal();
      });
    }

    // Populate fields
    const emailInput = document.getElementById('mfGmailInput');
    const autoSwitch = document.getElementById('mfAutoBackupSwitch');
    const savedEmail = localStorage.getItem(GMAIL_KEY) || '';
    const autoEnabled = localStorage.getItem(AUTO_BACKUP_KEY) !== 'false';

    if (emailInput) emailInput.value = savedEmail;
    if (autoSwitch) autoSwitch.checked = autoEnabled;

    // Refresh live stats preview
    const bundle = getBackupData();
    const books = bundle.books || [];
    const countEl = document.getElementById('mfModalBooksCount');
    const streakEl = document.getElementById('mfModalStreak');
    if (countEl) countEl.innerText = `${books.length} Books`;
    if (streakEl) streakEl.innerText = `${(bundle.stats && bundle.stats.readingStreak) || 0} Days 🔥`;

    overlay.style.display = 'flex';
  };

  window.closeGmailBackupModal = function () {
    const overlay = document.getElementById('gmailBackupModalOverlay');
    if (overlay) overlay.style.display = 'none';
  };

  window.saveGmailSettingsAndSend = function () {
    const emailInput = document.getElementById('mfGmailInput');
    const autoSwitch = document.getElementById('mfAutoBackupSwitch');
    const emailVal = emailInput ? emailInput.value.trim() : '';

    if (emailVal) {
      localStorage.setItem(GMAIL_KEY, emailVal);
    }
    if (autoSwitch) {
      localStorage.setItem(AUTO_BACKUP_KEY, autoSwitch.checked ? 'true' : 'false');
    }

    updateGmailCardStatus();
    window.sendBackupToGmail(emailVal);
  };

  function buildModalHTML() {
    return `
      <div class="mf-gmail-modal">
        <button type="button" class="mf-modal-close-btn" onclick="window.closeGmailBackupModal()">&times;</button>
        
        <div class="mf-modal-brand">
          <div class="mf-modal-brand-badge">MIND FOCUS BOOKS</div>
          <span style="font-size:12px;color:#9ca3af;">• Cloud Vault</span>
        </div>

        <div>
          <div class="mf-modal-title">✉️ Gmail Auto & 1-Tap Backup</div>
          <div class="mf-modal-desc">
            Apna reading data, streaks, bookmarks aur notes apne Gmail inbox me surakshit bhejein.
          </div>
        </div>

        <div class="mf-preview-pill">
          <div class="mf-preview-item">
            <span>Library Status:</span>
            <strong id="mfModalBooksCount">...</strong>
          </div>
          <div class="mf-preview-item">
            <span>Reading Streak:</span>
            <strong id="mfModalStreak">...</strong>
          </div>
          <div class="mf-preview-item">
            <span>Sender Name:</span>
            <span style="color:#38bdf8;font-weight:600;">Mind Focus Books Vault</span>
          </div>
        </div>

        <div class="mf-form-group">
          <label class="mf-form-label" for="mfGmailInput">
            <span>Aapka Gmail Address:</span>
            <span style="font-size:10px;color:#9ca3af;">(Jisme backup jayega)</span>
          </label>
          <input type="email" id="mfGmailInput" class="mf-form-input" placeholder="apna_email@gmail.com" />
        </div>

        <div class="mf-toggle-row">
          <div>
            <div class="mf-toggle-label">Auto-Backup Reminder</div>
            <div class="mf-toggle-sub">Har 7 din me Gmail backup ka gentle reminder</div>
          </div>
          <label class="mf-switch">
            <input type="checkbox" id="mfAutoBackupSwitch" checked />
            <span class="mf-slider"></span>
          </label>
        </div>

        <div style="display:flex; flex-direction:column; gap:8px; margin-top:6px;">
          <button type="button" class="btn-gmail-primary" onclick="window.saveGmailSettingsAndSend()">
            ✉️ Send Backup to Gmail (1-Tap)
          </button>
          
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn-gmail-secondary" style="flex:1;" onclick="window.restoreFromGmailBackup()">
              📥 Restore Backup
            </button>
            <button type="button" class="btn-gmail-secondary" style="flex:1;" onclick="window.closeGmailBackupModal()">
              Close
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Inject UI elements into the live DOM
   */
  function injectGmailBackupUI() {
    // 1. Inject Mini Gmail Buttons into profile / vault action bars
    const miniActionBars = document.querySelectorAll('.profile-backup-card div[style*="display:flex"], #profileView div[style*="display:flex; gap:6px;"]');
    miniActionBars.forEach(bar => {
      if (!bar.querySelector('.btn-backup-gmail')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-backup-mini btn-backup-gmail';
        btn.title = 'Send Backup to Gmail';
        btn.innerHTML = `${GMAIL_SVG} Gmail`;
        btn.onclick = function (e) {
          e.stopPropagation();
          window.openGmailBackupModal();
        };

        // Insert before Restore button if exists, or append
        const restoreBtn = bar.querySelector('button[title*="Restore"]');
        if (restoreBtn) {
          bar.insertBefore(btn, restoreBtn);
        } else {
          bar.appendChild(btn);
        }
      }
    });

    // 2. Inject Dedicated Gmail Backup Card into Backup Sub-Screen / Vault
    const backupCard = document.querySelector('.backup-card');
    if (backupCard && !document.getElementById('mfDedicatedGmailCard')) {
      const card = document.createElement('div');
      card.id = 'mfDedicatedGmailCard';
      card.className = 'mf-gmail-card';
      card.innerHTML = `
        <div class="mf-gmail-header">
          <div class="mf-gmail-title-box">
            <div class="mf-gmail-icon-badge">✉️</div>
            <div>
              <div class="mf-gmail-title">Gmail Cloud Backup & Vault</div>
              <div class="mf-gmail-sub" id="mfGmailLastBackupStatus">Tap to setup 1-click Gmail Backup</div>
            </div>
          </div>
        </div>
        <div class="mf-gmail-actions">
          <button type="button" class="btn-gmail-primary" onclick="window.openGmailBackupModal()">
            ✉️ Send to Gmail (1-Tap)
          </button>
          <button type="button" class="btn-gmail-secondary" onclick="window.restoreFromGmailBackup()" title="Select JSON file from Gmail">
            📥 Restore from Gmail
          </button>
        </div>
      `;
      backupCard.parentNode.insertBefore(card, backupCard.nextSibling);
      updateGmailCardStatus();
    }
  }

  /**
   * Auto-Backup Checker (Runs on app startup)
   */
  function checkAutoBackupSchedule() {
    const autoEnabled = localStorage.getItem(AUTO_BACKUP_KEY) !== 'false';
    if (!autoEnabled) return;

    const lastTs = parseInt(localStorage.getItem(LAST_BACKUP_TS_KEY) || '0', 10);
    const freqDays = parseInt(localStorage.getItem(BACKUP_FREQ_DAYS_KEY) || '7', 10);
    const now = Date.now();
    const daysPassed = (now - lastTs) / (1000 * 60 * 60 * 24);

    // If never backed up or > freqDays passed
    if (lastTs > 0 && daysPassed >= freqDays) {
      setTimeout(() => {
        showAutoBackupToast(Math.floor(daysPassed));
      }, 3000);
    }
  }

  function showAutoBackupToast(days) {
    if (document.getElementById('mfAutoBackupToast')) return;
    const toast = document.createElement('div');
    toast.id = 'mfAutoBackupToast';
    toast.className = 'mf-auto-backup-toast';
    toast.innerHTML = `
      <div>
        <div class="mf-toast-title">📅 Mind Focus Books: Auto-Backup</div>
        <div class="mf-toast-sub">Aapka ${days} dino se backup nahi hua. Gmail par 1-tap backup bhejein?</div>
      </div>
      <div style="display:flex; align-items:center; gap:6px;">
        <button type="button" class="mf-toast-btn" onclick="window.openGmailBackupModal(); document.getElementById('mfAutoBackupToast').remove();">
          Backup Now
        </button>
        <button type="button" class="mf-toast-close" onclick="document.getElementById('mfAutoBackupToast').remove();">&times;</button>
      </div>
    `;
    document.body.appendChild(toast);
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      injectGmailBackupUI();
      checkAutoBackupSchedule();
    });
  } else {
    setTimeout(() => {
      injectGmailBackupUI();
      checkAutoBackupSchedule();
    }, 500);
  }

  // Re-check UI injection when profile / backup views switch
  window.addEventListener('click', () => {
    setTimeout(injectGmailBackupUI, 200);
  });

})();
