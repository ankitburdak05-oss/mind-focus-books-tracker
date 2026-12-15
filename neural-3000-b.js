/**
 * ============================================================================
 * Mind Focus Books - Year 3000 Singularity Lab (Features 11-20 + Hub) (v0.1.08)
 * Mounted strictly inside Progress (#viewProgress) — Zero impact on Home/existing UI.
 *
 * Features 11-20:
 *  11. 🧭 Akashic Quote Time-Line (500 BCE -> 3000 CE)
 *  12. 🛡️ Dopamine Detox Shield (60s Emergency Lockdown)
 *  13. 🌠 Meteor Shower Reading Vow
 *  14. 🪞 Holo-Mirror (Future Self 3000 Transmission + Audio)
 *  15. 📊 Knowledge Constellation Radar (Hexagonal Category Radar)
 *  16. 🧩 Memory Matrix Lock (3x3 Cyber Brain Warmup Game)
 *  17. 🎨 Biometric Aura Kaleidoscope Paint (+ Save PNG)
 *  18. ⏱️ Quantum Pomodoro Chrono-Ring
 *  19. 📜 Cosmic Shayari Generator (+ 1-Tap Save to Reels)
 *  20. 🏆 Intergalactic Reader Passport (HD PNG)
 * ============================================================================
 */

(function () {
  'use strict';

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

  function getShell(title) {
    if (window.MindFocus2080 && typeof window.MindFocus2080.getShellOverlay === 'function') {
      return window.MindFocus2080.getShellOverlay(title);
    }
    return null;
  }

  function regCleanup(fn) {
    if (window.MindFocus2080 && typeof window.MindFocus2080.registerCleanup === 'function') {
      window.MindFocus2080.registerCleanup(fn);
    }
  }

  function exportCanvas(canvas, fileName, title) {
    canvas.toBlob(async function (blob) {
      if (!blob) return;
      try {
        const f = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], title: title });
          return;
        }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      const dataUrl = canvas.toDataURL('image/png');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = fileName;
      document.body.appendChild(a); a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
      if (window.Android) {
        let piv = document.getElementById('mfPngPreviewOverlay');
        if (!piv) {
          piv = document.createElement('div');
          piv.id = 'mfPngPreviewOverlay';
          piv.className = 'mf-smart-modal-overlay';
          piv.addEventListener('click', function (e) { if (e.target === piv) piv.style.display = 'none'; });
          document.body.appendChild(piv);
        }
        piv.innerHTML = `<div class="mf-smart-modal-card" onclick="event.stopPropagation()" style="max-width:390px;"><div class="mf-smart-modal-head"><div class="mf-smart-modal-title">🏆 ${esc(title)}</div><button type="button" class="mf-smart-close-btn" onclick="document.getElementById('mfPngPreviewOverlay').style.display='none'">&times;</button></div><div class="mf-smart-body" style="align-items:center;text-align:center;"><img src="${dataUrl}" style="width:100%;max-height:60vh;object-fit:contain;border-radius:12px;" /><div style="font-size:12px;color:#fde68a;">👇 Image par 2 sec Hold karke Save karein!</div></div></div>`;
        piv.style.display = 'flex';
      }
    }, 'image/png');
  }

  /* ==========================================================================
     HUB MOUNT INSIDE #viewProgress (ALL 20 YEAR-3000 FEATURES)
     ========================================================================== */
  function inject3000Hub() {
    const progView = document.getElementById('viewProgress');
    if (!progView || document.getElementById('mf3000ProgressHub')) return;

    const tiles = [
      { ic: '🪐', name: '1. Book Solar System', sub: 'Planets orbiting Sun', fn: 'openSolarBooks3000' },
      { ic: '🌀', name: '2. Deep-Focus Vortex', sub: '3D Hypnosis Tunnel', fn: 'openVortex3000' },
      { ic: '⚡', name: '3. Zero-G Wisdom Orbs', sub: 'Phone Tilt Physics', fn: 'openZeroGOrbs3000' },
      { ic: '📡', name: '4. Solfeggio Harmonics', sub: '432/528/963Hz Cymatics', fn: 'openSolfeggio3000' },
      { ic: '🔮', name: '5. Cyber Oracle Tarot', sub: 'Flip 3000 Holo Cards', fn: 'openOracleDeck3000' },
      { ic: '🔥', name: '6. Plasma Burn Vault', sub: 'Stress & Worries Burn', fn: 'openBurnVault3000' },
      { ic: '🧬', name: '7. Book Mashup Reactor', sub: '2 Books Hybrid Formula', fn: 'openMashup3000' },
      { ic: '🌌', name: '8. Multiverse Timeline', sub: 'Parallel Self 1-10 Yrs', fn: 'openMultiverse3000' },
      { ic: '👁️', name: '9. Subconscious Flash', sub: '80ms Neuro Imprint', fn: 'openFlashImprint3000' },
      { ic: '🎹', name: '10. Plasma BGM Pad', sub: 'Zen Space Synth Grid', fn: 'openPlasmaPad3000' },
      { ic: '🧭', name: '11. Akashic Time-Line', sub: '500 BCE to 3000 CE', fn: 'openAkashic3000' },
      { ic: '🛡️', name: '12. Dopamine Detox', sub: '60s Urge Lockdown', fn: 'openDetox3000' },
      { ic: '🌠', name: '13. Meteor Reading Vow', sub: 'Launch Wish in Sky', fn: 'openMeteorVow3000' },
      { ic: '🪞', name: '14. Holo-Mirror 3000', sub: 'Future Self Audio Msg', fn: 'openHoloMirror3000' },
      { ic: '📊', name: '15. Knowledge Radar', sub: 'Category Mind Hexagon', fn: 'openRadar3000' },
      { ic: '🧩', name: '16. Memory Matrix Lock', sub: 'Brain Warmup Pattern', fn: 'openMatrixWarmup3000' },
      { ic: '🎨', name: '17. Aura Kaleidoscope', sub: 'Mandala Neon Canvas', fn: 'openAuraPaint3000' },
      { ic: '⏱️', name: '18. Quantum Chrono', sub: 'Orbital Focus Timer', fn: 'openChrono3000' },
      { ic: '📜', name: '19. Cosmic Shayari AI', sub: '2-Line Shayari Reactor', fn: 'openCosmicShayari3000' },
      { ic: '🏆', name: '20. Galactic Passport', sub: '3000 Reader ID PNG', fn: 'openPassport3000' }
    ];

    const hub = document.createElement('div');
    hub.id = 'mf3000ProgressHub';
    hub.className = 'mf-2080-hub-card';
    hub.style.borderColor = 'rgba(192, 132, 252, 0.45)';
    hub.innerHTML = `
      <div class="mf-2080-head">
        <div class="mf-2080-title">🛸 3000 Singularity Lab (20 Features)</div>
        <span class="mf-2080-year-pill" style="color:#c084fc;border-color:rgba(192,132,252,0.5);">YEAR 3000</span>
      </div>
      <div class="mf-2080-grid">
        ${tiles.map(function (t) {
          return `
            <button type="button" class="mf-2080-tile" onclick="window.${t.fn} && window.${t.fn}()">
              <span class="mf-2080-tile-ic">${t.ic}</span>
              <span class="mf-2080-tile-name">${t.name}</span>
              <span class="mf-2080-tile-sub">${t.sub}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
    progView.appendChild(hub);
  }

  /* ==========================================================================
     11. 🧭 AKASHIC QUOTE TIME-LINE (500 BCE -> 3000 CE)
     ========================================================================== */
  window.openAkashic3000 = function () {
    const stage = getShell('🧭 3000 Akashic Time-Line');
    if (!stage) return;
    const ERAS = [
      { era: '500 BCE', title: 'Bhagavad Gita • Kurukshetra', q: 'Karmanye vadhikaraste ma phaleshu kadachana — aaj ke karm par dhyan do.' },
      { era: '1850 CE', title: 'Mirza Ghalib • Delhi', q: 'हज़ारों ख़्वाहिशें ऐसी कि हर ख़्वाहिश पे दम निकले — Zindagi ki gahrai.' },
      { era: '1990 CE', title: 'Jaun Elia • Amroha/Karachi', q: 'एक ही हादसा तो है और वो ये कि आज तक — baat nahi kahi gayi.' },
      { era: '2026 CE', title: 'Hyperfocus & Atomic Habits', q: 'Phone door rakho aur roz 1% behtar bano — saal bhar me 37x badlav.' },
      { era: '3000 CE', title: 'Post-Human Neural Era', q: 'Jab duniya AI shor me doobi hai, shaant dimaag aur gehra padhne wala insaan hi asli Raja hai!' }
    ];
    stage.innerHTML = `
      <div class="mf-2080-box">
        <div style="font-size:12px;color:#22d3ee;font-weight:800;margin-bottom:8px;">🕰️ Time Warp Slider (500 BCE ↔ 3000 CE):</div>
        <input type="range" min="0" max="4" value="4" style="width:100%;" oninput="window.renderAkashicEra(this.value)" />
      </div>
      <div id="mfAkashicBox" class="mf-2080-box" style="border-color:#fbbf24;"></div>
    `;
    window.renderAkashicEra = function (i) {
      const e = ERAS[Number(i) || 0];
      const box = document.getElementById('mfAkashicBox');
      if (box && e) {
        box.innerHTML = `<div style="font-size:12px;font-weight:900;color:#fbbf24;">ERA: ${e.era}</div><div style="font-size:16px;font-weight:900;color:#fff;margin-top:3px;">${e.title}</div><div style="font-size:14px;color:#e2e8f0;margin-top:8px;line-height:1.5;">“${e.q}”</div>`;
      }
    };
    window.renderAkashicEra(4);
  };

  /* ==========================================================================
     12. 🛡️ DOPAMINE DETOX SHIELD (60s EMERGENCY LOCKDOWN)
     ========================================================================== */
  window.openDetox3000 = function () {
    const stage = getShell('🛡️ 3000 Dopamine Detox Shield');
    if (!stage) return;
    let sec = 60, tId = 0;
    stage.innerHTML = `
      <div class="mf-2080-box" style="text-align:center;padding:24px;border-color:#f43f5e;">
        <div style="font-size:12px;font-weight:900;color:#fb7185;letter-spacing:1px;">URGENT URGE RESET PROTOCOL</div>
        <div id="mfDetoxTimer" style="font-size:56px;font-weight:900;color:#22d3ee;margin:14px 0;">60s</div>
        <div id="mfDetoxMsg" style="font-size:14px;color:#e2e8f0;line-height:1.5;">Social media / scrolling ki talab sirf 60 second rehti hai. Saans lo aur ye timer poora hone do.</div>
        <button type="button" class="mf-2080-btn cyber" style="margin-top:16px;width:100%;" onclick="window.startDetox60()">🛡️ Start 60-Sec Reset</button>
      </div>
    `;
    window.startDetox60 = function () {
      clearInterval(tId);
      sec = 60;
      const el = document.getElementById('mfDetoxTimer');
      const mEl = document.getElementById('mfDetoxMsg');
      tId = setInterval(function () {
        sec--;
        if (el) el.textContent = sec + 's';
        if (sec <= 0) {
          clearInterval(tId);
          if (el) el.textContent = '✅ CLEAR!';
          if (mEl) mEl.textContent = 'Shabaash! Dopamine spike khatam ho gaya — ab apni kitab ya 10 min focus shuru karo!';
        }
      }, 1000);
    };
    regCleanup(function () { clearInterval(tId); });
  };

  /* ==========================================================================
     13. 🌠 METEOR SHOWER READING VOW
     ========================================================================== */
  window.openMeteorVow3000 = function () {
    const stage = getShell('🌠 3000 Meteor Reading Vow');
    if (!stage) return;
    const KEY = 'mf_3000_vows';
    stage.innerHTML = `
      <div class="mf-2080-box">
        <div style="font-size:12.5px;font-weight:800;color:#fbbf24;margin-bottom:6px;">🌠 Aaj Ka Reading Sankalp (Vow) Antariksh Me Bhejo:</div>
        <div style="display:flex;gap:7px;">
          <input id="mfVowInp" type="text" placeholder="e.g. Aaj 25 pages bina phone dekhe padhunga" style="flex:1;padding:10px;border-radius:10px;background:#020617;color:#fff;border:1px solid rgba(251,191,36,0.35);font-size:12.5px;" />
          <button type="button" class="mf-2080-btn gold" onclick="window.launchVowMeteor()">🌠 Launch</button>
        </div>
      </div>
      <div id="mfVowList" style="display:flex;flex-direction:column;gap:8px;"></div>
    `;

    function renderVows() {
      const list = safeParse(KEY, []);
      const wrap = document.getElementById('mfVowList');
      if (!wrap) return;
      wrap.innerHTML = list.length ? list.map(function (v, i) {
        return `<div class="mf-2080-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><span style="font-size:13px;${v.done ? 'text-decoration:line-through;color:#94a3b8;' : 'color:#fff;'}">🌠 ${esc(v.text)}</span><button type="button" class="mf-2080-btn" onclick="window.toggleVowDone(${i})">${v.done ? '✅ Done' : 'Mark Done'}</button></div>`;
      }).join('') : '<div style="font-size:12px;color:#94a3b8;text-align:center;">Abhi koi Meteor Vow nahi launch kiya hai.</div>';
    }

    window.launchVowMeteor = function () {
      const inp = document.getElementById('mfVowInp');
      const txt = String(inp ? inp.value : '').trim();
      if (!txt) return;
      inp.value = '';
      const list = safeParse(KEY, []);
      list.unshift({ text: txt, done: false, at: new Date().toISOString() });
      safeSet(KEY, list.slice(0, 30));
      renderVows();
      if (typeof window.showToast === 'function') window.showToast('🌠 Sankalp antariksh me lock ho gaya!');
    };

    window.toggleVowDone = function (i) {
      const list = safeParse(KEY, []);
      if (list[i]) list[i].done = !list[i].done;
      safeSet(KEY, list);
      renderVows();
    };
    renderVows();
  };

  /* ==========================================================================
     14. 🪞 HOLO-MIRROR ("FUTURE ANKIT 3000 TRANSMISSION")
     ========================================================================== */
  window.openHoloMirror3000 = function () {
    const stage = getShell('🪞 3000 Holo-Mirror Transmission');
    if (!stage) return;
    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books.filter(function (b) { return b && !b.isDictionary; }) : [];
    const done = books.filter(function (b) { return b.status === 'DONE'; }).length;
    const userName = (window.state && window.state.profile && window.state.profile.name) || 'Ankit';
    const msg = `Transmission from Year 3000...\n\nHello ${userName}! Main tumhara Future Self bol raha hoon.\nTumne ab tak ${books.length} kitabein collect ki hain aur ${done} poori kar li hain. Yaad rakhna: aaj jo 20 minute tum mobile chhod kar kitaab ko de rahe ho, wahi kal tumhe bheed se bilkul alag khada karega. Rukna mat!`;

    stage.innerHTML = `
      <div class="mf-2080-box" style="border-color:#22d3ee;background:radial-gradient(circle at top, rgba(34,211,238,0.18), #020617);">
        <div style="font-size:11px;font-weight:900;color:#22d3ee;">📡 ENCRYPTED SIGNAL • YEAR 3000</div>
        <div style="font-size:14px;color:#f8fafc;line-height:1.6;margin:10px 0;white-space:pre-line;">${esc(msg)}</div>
        <button type="button" class="mf-2080-btn cyber" style="width:100%;" onclick="window.speakHoloMirror()">🔊 Transmission Suno</button>
      </div>
    `;
    window.speakHoloMirror = function () {
      if (window.MindFocusWisdomReels) {
        window.MindFocusWisdomReels.speakReel({ quote: msg, book: 'Year 3000 Holo-Mirror' });
      }
    };
    regCleanup(function () { if (window.MindFocusWisdomReels) window.MindFocusWisdomReels.stopSpeech(); });
  };

  /* ==========================================================================
     15. 📊 KNOWLEDGE CONSTELLATION RADAR
     ========================================================================== */
  window.openRadar3000 = function () {
    const stage = getShell('📊 3000 Knowledge Radar');
    if (!stage) return;
    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books.filter(function (b) { return b && !b.isDictionary; }) : [];
    const axes = ['Self-Help', 'Hindi / Shayari', 'Focus', 'Money', 'Philosophy', 'Fiction'];
    const counts = axes.map(function (ax) {
      const k = ax.split(' ')[0].toLowerCase();
      return Math.max(1, books.filter(function (b) {
        const hay = `${b.category || ''} ${b.title || ''}`.toLowerCase();
        return hay.includes(k) || (k === 'hindi' && (b.language === 'HINDI' || hay.includes('shayari') || hay.includes('jaun')));
      }).length);
    });
    const maxV = Math.max.apply(null, counts.concat([4]));

    stage.innerHTML = `
      <canvas id="mfRadarCanvas" width="380" height="340" style="width:100%;height:330px;border-radius:18px;background:#020617;border:1px solid rgba(56,189,248,0.35);display:block;"></canvas>
      <div class="mf-2080-box" style="font-size:12px;color:#cbd5e1;">
        Aapki Library ke <strong>${books.length}</strong> books ka real-time hexagonal mind scan.
      </div>
    `;
    const canvas = document.getElementById('mfRadarCanvas');
    const ctx = canvas.getContext('2d');
    const cx = 190, cy = 170, R = 112;

    [0.33, 0.66, 1].forEach(function (f) {
      ctx.strokeStyle = 'rgba(148,163,184,0.2)';
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * R * f, y = cy + Math.sin(a) * R * f;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(34,211,238,0.28)';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    axes.forEach(function (ax, i) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const r = (counts[i] / maxV) * R;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px system-ui';
    ctx.textAlign = 'center';
    axes.forEach(function (ax, i) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(`${ax} (${counts[i]})`, cx + Math.cos(a) * (R + 24), cy + Math.sin(a) * (R + 18));
    });
  };

  /* ==========================================================================
     16. 🧩 MEMORY MATRIX LOCK (BRAIN WARMUP GAME)
     ========================================================================== */
  window.openMatrixWarmup3000 = function () {
    const stage = getShell('🧩 3000 Memory Matrix Warmup');
    if (!stage) return;
    let seq = [], userSeq = [], locked = true;
    stage.innerHTML = `
      <div class="mf-2080-box" style="text-align:center;">
        <div id="mfMxStatus" style="font-size:13.5px;font-weight:800;color:#22d3ee;margin-bottom:10px;">Padhai se pehle 5-sec Brain Warmup!</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:260px;margin:0 auto;">
          ${Array.from({ length: 9 }, function (_, i) {
            return `<button type="button" id="mfMx_${i}" onclick="window.tapMatrixNode(${i})" style="height:70px;border-radius:14px;border:1px solid rgba(56,189,248,0.35);background:#0f172a;color:#fff;font-size:18px;font-weight:900;cursor:pointer;">●</button>`;
          }).join('')}
        </div>
        <button type="button" class="mf-2080-btn cyber" style="margin-top:14px;width:100%;" onclick="window.startMatrixRound()">▶ Start Pattern</button>
      </div>
    `;

    window.startMatrixRound = function () {
      seq = Array.from({ length: 4 }, function () { return Math.floor(Math.random() * 9); });
      userSeq = [];
      locked = true;
      const st = document.getElementById('mfMxStatus');
      if (st) st.textContent = '👀 Pattern Dhyan Se Dekho...';
      seq.forEach(function (node, idx) {
        setTimeout(function () {
          const el = document.getElementById('mfMx_' + node);
          if (el) { el.style.background = '#fbbf24'; el.style.color = '#000'; }
          setTimeout(function () {
            if (el) { el.style.background = '#0f172a'; el.style.color = '#fff'; }
            if (idx === seq.length - 1) {
              locked = false;
              if (st) st.textContent = '👆 Ab Wahi Nodes Tap Karein!';
            }
          }, 420);
        }, idx * 600);
      });
    };

    window.tapMatrixNode = function (n) {
      if (locked) return;
      userSeq.push(n);
      const step = userSeq.length - 1;
      const st = document.getElementById('mfMxStatus');
      if (seq[step] !== n) {
        locked = true;
        if (st) st.textContent = '❌ Galat node! Phir se Start karein.';
        return;
      }
      if (userSeq.length === seq.length) {
        locked = true;
        if (st) st.textContent = '✅ NEURAL WARMUP COMPLETE! Dimaag Ready Hai!';
      }
    };
  };

  /* ==========================================================================
     17. 🎨 BIOMETRIC AURA KALEIDOSCOPE PAINT
     ========================================================================== */
  window.openAuraPaint3000 = function () {
    const stage = getShell('🎨 3000 Aura Kaleidoscope');
    if (!stage) return;
    stage.innerHTML = `
      <div style="font-size:12px;color:#94a3b8;text-align:center;">Ungli ghumao — stress-relief 8-way Mandala Neon Art banega!</div>
      <canvas id="mfAuraCanvas" width="360" height="360" style="width:100%;height:48dvh;border-radius:18px;background:#020617;border:1px solid rgba(236,72,153,0.4);display:block;touch-action:none;"></canvas>
      <div style="display:flex;gap:8px;">
        <button type="button" class="mf-2080-btn" style="flex:1;" onclick="window.clearAuraCanvas()">🧹 Clear</button>
        <button type="button" class="mf-2080-btn gold" style="flex:1;" onclick="window.saveAuraCanvas()">📥 Save Art</button>
      </div>
    `;
    const c = document.getElementById('mfAuraCanvas');
    const ctx = c.getContext('2d');
    let drawOn = false, hue = 0;

    function dot(ev) {
      const r = c.getBoundingClientRect();
      const x = (ev.clientX - r.left) * (c.width / r.width) - c.width / 2;
      const y = (ev.clientY - r.top) * (c.height / r.height) - c.height / 2;
      hue = (hue + 4) % 360;
      ctx.fillStyle = `hsl(${hue}, 95%, 65%)`;
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.translate(c.width / 2, c.height / 2);
        ctx.rotate((i * Math.PI) / 4);
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    c.addEventListener('pointerdown', function (e) { drawOn = true; dot(e); });
    c.addEventListener('pointermove', function (e) { if (drawOn) dot(e); });
    c.addEventListener('pointerup', function () { drawOn = false; });

    window.clearAuraCanvas = function () { ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, c.width, c.height); };
    window.saveAuraCanvas = function () { exportCanvas(c, 'MindFocus_Aura_3000.png', 'Aura Mandala'); };
    window.clearAuraCanvas();
  };

  /* ==========================================================================
     18. ⏱️ QUANTUM POMODORO CHRONO-RING
     ========================================================================== */
  window.openChrono3000 = function () {
    const stage = getShell('⏱️ 3000 Quantum Chrono-Ring');
    if (!stage) return;
    let total = 25 * 60, left = 25 * 60, tid = 0, running = false;

    stage.innerHTML = `
      <div class="mf-2080-box" style="text-align:center;">
        <div class="mf-2080-chips" style="justify-content:center;margin-bottom:14px;">
          <button type="button" class="mf-2080-chip" onclick="window.setChronoMin(5)">5 Min</button>
          <button type="button" class="mf-2080-chip" onclick="window.setChronoMin(15)">15 Min</button>
          <button type="button" class="mf-2080-chip active" onclick="window.setChronoMin(25)">25 Min</button>
          <button type="button" class="mf-2080-chip" onclick="window.setChronoMin(50)">50 Min</button>
        </div>
        <div id="mfChronoDisp" style="font-size:52px;font-weight:900;color:#fbbf24;">25:00</div>
        <div style="display:flex;gap:8px;margin-top:16px;">
          <button type="button" class="mf-2080-btn cyber" style="flex:2;" id="mfChronoBtn" onclick="window.toggleChrono()">▶ Start Focus</button>
          <button type="button" class="mf-2080-btn" style="flex:1;" onclick="window.setChronoMin(Math.round(total/60))">↺ Reset</button>
        </div>
      </div>
    `;

    function fmt(s) {
      const m = String(Math.floor(s / 60)).padStart(2, '0');
      const r = String(s % 60).padStart(2, '0');
      return `${m}:${r}`;
    }

    window.setChronoMin = function (m) {
      running = false; clearInterval(tid);
      total = m * 60; left = total;
      const d = document.getElementById('mfChronoDisp');
      const b = document.getElementById('mfChronoBtn');
      if (d) d.textContent = fmt(left);
      if (b) b.textContent = '▶ Start Focus';
    };

    window.toggleChrono = function () {
      const b = document.getElementById('mfChronoBtn');
      const d = document.getElementById('mfChronoDisp');
      if (running) {
        running = false; clearInterval(tid);
        if (b) b.textContent = '▶ Resume';
        return;
      }
      running = true;
      if (b) b.textContent = '⏸ Pause';
      tid = setInterval(function () {
        left--;
        if (d) d.textContent = fmt(Math.max(0, left));
        if (left <= 0) {
          running = false; clearInterval(tid);
          if (b) b.textContent = '✅ Complete!';
          if (typeof window.showToast === 'function') window.showToast('⏱️ Quantum Chrono Session Complete!');
        }
      }, 1000);
    };
    regCleanup(function () { clearInterval(tid); });
  };

  /* ==========================================================================
     19. 📜 COSMIC SHAYARI GENERATOR (+ 1-TAP SAVE TO REELS)
     ========================================================================== */
  window.openCosmicShayari3000 = function () {
    const stage = getShell('📜 3000 Cosmic Shayari Reactor');
    if (!stage) return;
    const LINES = [
      { q: 'ख़ुद की ख़ामोशी से जो दोस्ती कर लेता है,\nवह भीड़ के शोर में भी अपनी मंज़िल ढूंढ लेता है।', m: 'Sukoon & Focus' },
      { q: 'आज के छोटे पन्ने ही कल का इतिहास लिखेंगे,\nबस तुम रोज़ थोड़ा पढ़ना मत छोड़ना।', m: 'Junoon' },
      { q: 'तन्हाई बोझ नहीं, एक तोहफ़ा है यारों,\nयहीं तो इंसान ख़ुद से पहली बार मिलता है।', m: 'Tanhayi' },
      { q: 'जिसने अपने मन के भटकाव को जीत लिया,\nउसने बिना तलवार के पूरी दुनिया जीत ली।', m: 'Jeet' }
    ];
    let cur = LINES[0];
    stage.innerHTML = `
      <div class="mf-2080-box" style="text-align:center;border-color:#ec4899;">
        <div id="mfCosmQuote" style="font-size:17px;font-weight:800;color:#fff;line-height:1.5;white-space:pre-line;">“${esc(cur.q)}”</div>
        <div id="mfCosmMood" style="font-size:11.5px;color:#f472b6;margin-top:8px;">Mood: ${cur.m}</div>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="mf-2080-btn cyber" style="flex:1;" onclick="window.nextCosmicShayari()">⚡ Synthesize New</button>
        <button type="button" class="mf-2080-btn gold" style="flex:1;" onclick="window.saveCosmicShayariReel()">❤️ Save as Reel</button>
      </div>
    `;
    window.nextCosmicShayari = function () {
      cur = LINES[Math.floor(Math.random() * LINES.length)];
      const q = document.getElementById('mfCosmQuote');
      const m = document.getElementById('mfCosmMood');
      if (q) q.textContent = `“${cur.q}”`;
      if (m) m.textContent = `Mood: ${cur.m}`;
    };
    window.saveCosmicShayariReel = function () {
      if (window.MindFocusWisdomReels) {
        window.MindFocusWisdomReels.toggleSaveReelObject({
          quote: cur.q, sub: `3000 Cosmic Shayari • ${cur.m}`, book: 'Cosmic Shayari 3000', author: 'Ankit Neural', tag: '#Shayari', badge: '📜 Cosmic Shayari'
        }, true);
        if (typeof window.showToast === 'function') window.showToast('❤️ Profile Saved Reels me Save ho gayi!');
      }
    };
  };

  /* ==========================================================================
     20. 🏆 INTERGALACTIC READER PASSPORT (3000 ID PNG)
     ========================================================================== */
  window.openPassport3000 = function () {
    const stage = getShell('🏆 3000 Galactic Reader Passport');
    if (!stage) return;
    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books.filter(function (b) { return b && !b.isDictionary; }) : [];
    const done = books.filter(function (b) { return b.status === 'DONE'; }).length;
    const saved = safeParse('mf_saved_reels', []).length;
    const userName = (window.state && window.state.profile && window.state.profile.name) || 'Ankit Burdak';
    const tier = done >= 15 ? 'ETERNAL OMEGA' : (done >= 5 ? 'STAR NAVIGATOR' : 'GALACTIC CADET');

    stage.innerHTML = `
      <div class="mf-2080-box" style="border-color:#fbbf24;background:linear-gradient(145deg,#090d16,#1e1b4b);">
        <div style="font-size:11px;font-weight:900;color:#fbbf24;">GALACTIC CITIZEN PASSPORT • 3000</div>
        <div style="font-size:21px;font-weight:900;color:#fff;margin-top:4px;">${esc(userName)}</div>
        <div style="font-size:13px;font-weight:800;color:#22d3ee;margin-top:2px;">CLEARANCE: ${tier}</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;text-align:center;">
          <div style="background:rgba(255,255,255,0.06);padding:8px;border-radius:10px;"><strong style="color:#fff;">${books.length}</strong><div style="font-size:10px;color:#94a3b8;">Books</div></div>
          <div style="background:rgba(255,255,255,0.06);padding:8px;border-radius:10px;"><strong style="color:#10b981;">${done}</strong><div style="font-size:10px;color:#94a3b8;">Completed</div></div>
          <div style="background:rgba(255,255,255,0.06);padding:8px;border-radius:10px;"><strong style="color:#f472b6;">${saved}</strong><div style="font-size:10px;color:#94a3b8;">Reels</div></div>
        </div>
        <button type="button" class="mf-2080-btn gold" style="width:100%;margin-top:14px;" onclick="window.exportPassport3000()">📥 Download Passport PNG</button>
      </div>
    `;

    window.exportPassport3000 = function () {
      const c = document.createElement('canvas');
      c.width = 1080; c.height = 720;
      const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 1080, 720);
      g.addColorStop(0, '#020617'); g.addColorStop(1, '#1e1b4b');
      x.fillStyle = g; x.fillRect(0, 0, 1080, 720);
      x.strokeStyle = '#fbbf24'; x.lineWidth = 5; x.strokeRect(30, 30, 1020, 660);
      x.fillStyle = '#fbbf24'; x.font = 'bold 30px system-ui'; x.fillText('MIND FOCUS GALACTIC PASSPORT • YEAR 3000', 70, 95);
      x.fillStyle = '#ffffff'; x.font = '900 64px system-ui'; x.fillText(userName, 70, 210);
      x.fillStyle = '#22d3ee'; x.font = 'bold 36px system-ui'; x.fillText(`CLEARANCE TIER: ${tier}`, 70, 275);
      x.fillStyle = '#e2e8f0'; x.font = 'bold 34px system-ui';
      x.fillText(`LIBRARY: ${books.length} Books   •   COMPLETED: ${done}   •   SAVED REELS: ${saved}`, 70, 420);
      x.fillStyle = '#94a3b8'; x.font = 'bold 24px system-ui'; x.fillText('VERIFIED NEURAL READER • 3000 SINGULARITY LAB', 70, 630);
      exportCanvas(c, 'MindFocus_Passport_3000.png', 'Galactic Passport 3000');
    };
  };

  function boot() {
    inject3000Hub();
    window.addEventListener('click', function () {
      setTimeout(inject3000Hub, 200);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); });
  } else {
    setTimeout(boot, 300);
  }
})();
