/**
 * ============================================================================
 * Mind Focus Books - Year 3000 Singularity Lab (Features 1-10) (v0.1.08)
 * Standalone modular features mounted ONLY inside Progress (#viewProgress).
 * Existing Home/Library/Explore/Reels/Profile layouts stay untouched.
 *
 * Features 1-10:
 *   1. 🪐 Orbital Book Solar System
 *   2. 🌀 Neural Hypnosis & Deep-Focus Vortex
 *   3. ⚡ Telekinetic Gyro Tilt-Sphere (Zero-G Orbs)
 *   4. 📡 Solfeggio Quantum Harmonics (432Hz / 528Hz / 963Hz + Cymatics)
 *   5. 🔮 3000 Cyber Tarot / Wisdom Oracle Deck
 *   6. 🔥 Neural Burn Vault (Plasma Disintegration of Worries)
 *   7. 🧬 AI Book Mashup Reactor (2 Kitabon Ka Naya Formula)
 *   8. 🌌 Multiverse Timeline ("Parallel Universe Ankit")
 *   9. 👁️ Subconscious Tachistoscope Flash Trainer (0.1s Imprint)
 *  10. 🎹 Touch-Plasma Cymatic Instrument (Pentatonic Zen BGM Pad)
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

  /* ==========================================================================
     1. 🪐 ORBITAL BOOK SOLAR SYSTEM
     ========================================================================== */
  window.openSolarBooks3000 = function () {
    const stage = getShell('🪐 3000 Orbital Book Solar System');
    if (!stage) return;
    const books = (window.state && Array.isArray(window.state.books))
      ? window.state.books.filter(function (b) { return b && !b.isDictionary; })
      : [];

    stage.innerHTML = `
      <div style="font-size:12px;color:#94a3b8;">☀️ Aapke Sun Core ke charon taraf aapki ${books.length} kitabein orbit kar rahi hain — kisi bhi Planet par tap karein!</div>
      <canvas id="mf3000SolarCanvas" width="380" height="400" style="width:100%;height:52dvh;border-radius:18px;background:#020617;border:1px solid rgba(251,191,36,0.3);display:block;"></canvas>
      <div class="mf-2080-box" id="mfSolarInfo">
        <div style="font-size:13px;font-weight:800;color:#fbbf24;">☀️ Ankit Solar Core Active</div>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px;">Inner Orbit = Currently Reading • Mid = Completed • Outer = Library</div>
      </div>
    `;

    const canvas = document.getElementById('mf3000SolarCanvas');
    const ctx = canvas.getContext('2d');
    const info = document.getElementById('mfSolarInfo');

    const planets = books.slice(0, 28).map(function (b, i) {
      const isRead = b.status === 'READING';
      const isDone = b.status === 'DONE';
      const ring = isRead ? 55 + (i % 2) * 18 : (isDone ? 92 + (i % 4) * 18 : 138 + (i % 3) * 18);
      return {
        book: b,
        idx: window.state.books.indexOf(b),
        ring: ring,
        angle: (i * 2.4) % (Math.PI * 2),
        speed: (isRead ? 0.015 : (isDone ? 0.008 : 0.005)) * (i % 2 === 0 ? 1 : -1),
        color: isRead ? '#fbbf24' : (isDone ? '#10b981' : '#38bdf8'),
        r: isRead ? 9 : 6,
        sx: 0, sy: 0
      };
    });

    let rafId = 0;
    function draw() {
      const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2;
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);

      // Sun Core
      const sun = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
      sun.addColorStop(0, '#fef08a');
      sun.addColorStop(0.5, '#f59e0b');
      sun.addColorStop(1, 'rgba(245,158,11,0)');
      ctx.fillStyle = sun;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();

      [60, 105, 150].forEach(function (rr) {
        ctx.strokeStyle = 'rgba(148,163,184,0.14)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rr, rr * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      planets.forEach(function (p) {
        p.angle += p.speed;
        p.sx = cx + Math.cos(p.angle) * p.ring;
        p.sy = cy + Math.sin(p.angle) * p.ring * 0.72;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.book.status === 'READING') {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px system-ui';
          ctx.fillText(String(p.book.title || '').slice(0, 14), p.sx + 10, p.sy + 3);
        }
      });

      rafId = requestAnimationFrame(draw);
    }

    canvas.addEventListener('click', function (e) {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * (canvas.width / r.width);
      const y = (e.clientY - r.top) * (canvas.height / r.height);
      const hit = planets.find(function (p) { return Math.hypot(p.sx - x, p.sy - y) < 22; });
      if (hit && info) {
        info.innerHTML = `
          <div style="font-size:14px;font-weight:900;color:${hit.color};">🪐 ${esc(hit.book.title)}</div>
          <div style="font-size:11.5px;color:#cbd5e1;">${esc(hit.book.author || 'Author')} • ${esc(hit.book.status)}</div>
          <button type="button" class="mf-2080-btn gold" style="margin-top:8px;" onclick="window.close2080Modal(); window.openBookDetailViewByIndex && window.openBookDetailViewByIndex(${hit.idx});">📖 Open Book</button>
        `;
      }
    });

    draw();
    regCleanup(function () { cancelAnimationFrame(rafId); });
  };

  /* ==========================================================================
     2. 🌀 NEURAL HYPNOSIS & DEEP-FOCUS VORTEX
     ========================================================================== */
  window.openVortex3000 = function () {
    const stage = getShell('🌀 3000 Deep-Focus Vortex');
    if (!stage) return;
    stage.innerHTML = `
      <canvas id="mfVortexCanvas" width="380" height="390" style="width:100%;height:56dvh;border-radius:18px;background:#000;border:1px solid rgba(34,211,238,0.35);display:block;"></canvas>
      <div class="mf-2080-box" style="text-align:center;">
        <div id="mfVortexBreath" style="font-size:18px;font-weight:900;color:#22d3ee;">INHALE • 4s</div>
        <div style="font-size:11.5px;color:#94a3b8;margin-top:4px;">Center dot par 30 second dekhein — bhatakta dimaag turant shaant hoga.</div>
        <input type="range" min="1" max="8" value="3" style="width:100%;margin-top:10px;" oninput="window._vortexSpeed=Number(this.value)" />
      </div>
    `;
    window._vortexSpeed = 3;
    const canvas = document.getElementById('mfVortexCanvas');
    const ctx = canvas.getContext('2d');
    let t = 0, rafId = 0;

    function draw() {
      const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2;
      t += 0.02 * (window._vortexSpeed || 3);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.25)';
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 16; i++) {
        const p = ((t * 0.35 + i / 16) % 1);
        const rad = p * p * w * 0.72;
        ctx.strokeStyle = i % 2 === 0 ? `rgba(34,211,238,${1 - p})` : `rgba(168,85,247,${1 - p})`;
        ctx.lineWidth = 2 + p * 3;
        ctx.beginPath();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.4 + i * 0.25);
        ctx.rect(-rad / 2, -rad / 2, rad, rad);
        ctx.restore();
        ctx.stroke();
      }

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();

      const sec = Math.floor(Date.now() / 1000) % 12;
      const bEl = document.getElementById('mfVortexBreath');
      if (bEl) {
        bEl.textContent = sec < 4 ? '🌬️ SAANS ANDAR (4s)' : (sec < 8 ? '⏸️ HOLD (4s)' : '🍃 DHEERE BAHAR (4s)');
      }
      rafId = requestAnimationFrame(draw);
    }
    draw();
    regCleanup(function () { cancelAnimationFrame(rafId); });
  };

  /* ==========================================================================
     3. ⚡ TELEKINETIC GYRO TILT-SPHERE
     ========================================================================== */
  window.openZeroGOrbs3000 = function () {
    const stage = getShell('⚡ 3000 Zero-Gravity Wisdom Orbs');
    if (!stage) return;
    const quotes = safeParse('mf_saved_reels', []).concat((window.MindFocusWisdomReels && window.MindFocusWisdomReels.CURATED_REELS) || []);

    stage.innerHTML = `
      <div style="font-size:12px;color:#94a3b8;">📱 Phone ko Left/Right/Up tilt karein (ya ungli se dhakka dein) — Orbs takrane par Naya Wisdom niklega!</div>
      <canvas id="mfOrbCanvas" width="380" height="360" style="width:100%;height:46dvh;border-radius:18px;background:#020617;border:1px solid rgba(56,189,248,0.3);display:block;touch-action:none;"></canvas>
      <div class="mf-2080-box" id="mfOrbUnlockBox">
        <div style="font-size:12px;color:#22d3ee;font-weight:800;">⚡ Zero-G Chamber Active</div>
        <div style="font-size:12.5px;color:#e2e8f0;margin-top:4px;">Orbs ko takrao ya kisi Orb par tap karo!</div>
      </div>
    `;

    const canvas = document.getElementById('mfOrbCanvas');
    const ctx = canvas.getContext('2d');
    let gx = 0, gy = 0.08, rafId = 0;
    const orbs = Array.from({ length: 8 }, function (_, i) {
      return {
        x: 60 + (i % 4) * 80,
        y: 80 + Math.floor(i / 4) * 120,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        r: 20 + (i % 3) * 5,
        c: ['#22d3ee', '#fbbf24', '#ec4899', '#10b981', '#a855f7'][i % 5],
        q: quotes[i % Math.max(1, quotes.length)] || { quote: 'Stay Focused!', book: 'Mind Focus' }
      };
    });

    function onOrient(ev) {
      if (typeof ev.gamma === 'number') gx = Math.max(-0.4, Math.min(0.4, ev.gamma / 75));
      if (typeof ev.beta === 'number') gy = Math.max(-0.4, Math.min(0.4, (ev.beta - 35) / 75));
    }
    window.addEventListener('deviceorientation', onOrient);

    function showOrbQuote(qObj) {
      const box = document.getElementById('mfOrbUnlockBox');
      if (box && qObj) {
        box.innerHTML = `
          <div style="font-size:11px;font-weight:800;color:#fbbf24;">✨ ORB UNLOCKED • ${esc(qObj.book || 'Wisdom')}</div>
          <div style="font-size:13.5px;font-weight:700;color:#fff;margin-top:4px;">“${esc(qObj.quote)}”</div>
        `;
      }
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.32)';
      ctx.fillRect(0, 0, w, h);

      orbs.forEach(function (o, i) {
        o.vx = (o.vx + gx) * 0.992;
        o.vy = (o.vy + gy) * 0.992;
        o.x += o.vx;
        o.y += o.vy;
        if (o.x - o.r < 0) { o.x = o.r; o.vx *= -0.88; }
        if (o.x + o.r > w) { o.x = w - o.r; o.vx *= -0.88; }
        if (o.y - o.r < 0) { o.y = o.r; o.vy *= -0.88; }
        if (o.y + o.r > h) { o.y = h - o.r; o.vy *= -0.88; }

        for (let j = i + 1; j < orbs.length; j++) {
          const b = orbs[j];
          const dx = b.x - o.x, dy = b.y - o.y;
          const dist = Math.hypot(dx, dy);
          if (dist < o.r + b.r && dist > 0) {
            const nx = dx / dist, ny = dy / dist;
            const overlap = (o.r + b.r - dist) / 2;
            o.x -= nx * overlap; o.y -= ny * overlap;
            b.x += nx * overlap; b.y += ny * overlap;
            const tx = o.vx; o.vx = b.vx; b.vx = tx;
            const ty = o.vy; o.vy = b.vy; b.vy = ty;
          }
        }

        ctx.fillStyle = o.c;
        ctx.shadowColor = o.c;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      rafId = requestAnimationFrame(draw);
    }

    canvas.addEventListener('pointerdown', function (e) {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * (canvas.width / r.width);
      const y = (e.clientY - r.top) * (canvas.height / r.height);
      let picked = orbs[0];
      orbs.forEach(function (o) {
        if (Math.hypot(o.x - x, o.y - y) < o.r + 18) {
          o.vx += (Math.random() - 0.5) * 14;
          o.vy -= 9;
          picked = o;
        }
      });
      showOrbQuote(picked.q);
    });

    draw();
    regCleanup(function () {
      cancelAnimationFrame(rafId);
      window.removeEventListener('deviceorientation', onOrient);
    });
  };

  /* ==========================================================================
     4. 📡 SOLFEGGIO QUANTUM HARMONICS (432Hz / 528Hz / 963Hz + CYMATICS)
     ========================================================================== */
  window.openSolfeggio3000 = function () {
    const stage = getShell('📡 3000 Quantum Frequency Harmonics');
    if (!stage) return;
    const FREQS = [
      { hz: 432, name: '432 Hz Cosmic Peace', color: '#22d3ee' },
      { hz: 528, name: '528 Hz DNA Transformation', color: '#10b981' },
      { hz: 639, name: '639 Hz Heart Harmony', color: '#ec4899' },
      { hz: 963, name: '963 Hz Crown Clarity', color: '#fbbf24' }
    ];
    let cur = 0, ac = null, osc = null, gNode = null, playing = false, rafId = 0, t = 0;

    stage.innerHTML = `
      <canvas id="mfCymaticCanvas" width="360" height="240" style="width:100%;height:230px;border-radius:16px;background:#020617;border:1px solid rgba(56,189,248,0.3);display:block;"></canvas>
      <div class="mf-2080-grid">
        ${FREQS.map(function (f, i) {
          return `<button type="button" class="mf-2080-tile" onclick="window.setSolfeggioFreq(${i})"><span class="mf-2080-tile-name" style="color:${f.color};">${f.name}</span></button>`;
        }).join('')}
      </div>
      <button type="button" class="mf-2080-btn cyber" id="mfSolfBtn" onclick="window.toggleSolfeggio()">▶ Play Quantum Tone</button>
    `;

    function stop() {
      playing = false;
      try { if (osc) osc.stop(); if (ac) ac.close(); } catch (e) {}
      ac = osc = gNode = null;
      const b = document.getElementById('mfSolfBtn');
      if (b) b.textContent = '▶ Play Quantum Tone';
    }

    window.setSolfeggioFreq = function (i) {
      cur = i;
      if (playing && osc && ac) osc.frequency.setTargetAtTime(FREQS[cur].hz, ac.currentTime, 0.05);
    };

    window.toggleSolfeggio = function () {
      if (playing) { stop(); return; }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ac = new AC();
        gNode = ac.createGain();
        gNode.gain.value = 0.08;
        osc = ac.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = FREQS[cur].hz;
        osc.connect(gNode);
        gNode.connect(ac.destination);
        osc.start();
        playing = true;
        const b = document.getElementById('mfSolfBtn');
        if (b) b.textContent = `⏹️ Stop ${FREQS[cur].hz} Hz`;
      } catch (e) {}
    };

    const canvas = document.getElementById('mfCymaticCanvas');
    const ctx = canvas.getContext('2d');
    function draw() {
      const w = canvas.width, h = canvas.height, f = FREQS[cur];
      t += playing ? 0.06 : 0.015;
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 1.6;
      const petals = 4 + cur * 2;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.04) {
        const r = 68 + Math.sin(a * petals + t) * (playing ? 26 : 10);
        const x = w / 2 + Math.cos(a) * r;
        const y = h / 2 + Math.sin(a) * r;
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      rafId = requestAnimationFrame(draw);
    }
    draw();
    regCleanup(function () { cancelAnimationFrame(rafId); stop(); });
  };

  /* ==========================================================================
     5. 🔮 3000 CYBER TAROT / WISDOM ORACLE DECK
     ========================================================================== */
  window.openOracleDeck3000 = function () {
    const stage = getShell('🔮 3000 Cyber Wisdom Oracle');
    if (!stage) return;
    const CARDS = [
      { name: 'The Silent Monk', msg: 'Aaj shor se door 20 min sirf apni kitab ke saath raho — jawab khud dikhega.' },
      { name: 'The Neon Phoenix', msg: 'Jo kal chhoot gaya use bhoolo; aaj ke 10 pages aapki nayi shuruat hain.' },
      { name: 'The Shayari Ghost', msg: 'Dil ki uljhan ko shabdon me likh lo — bojh aadha ho jayega.' },
      { name: 'The Quantum Monk', msg: 'Phone 30 min door rakhne se aaj ka sabse bada kaam poora hoga.' },
      { name: 'The Golden Strategist', msg: 'Paisa aur waqt dono ko patience chahiye — jaldbaazi mat karo.' },
      { name: 'The Star Navigator', msg: 'Aaj koi ek purana saved quote dubara padho, wahi rasta dikhayega.' }
    ];

    stage.innerHTML = `
      <div style="font-size:12.5px;color:#cbd5e1;text-align:center;">Kisi bhi 3000 Holo Card par tap karke apna Aaj Ka Oracle Paigam kholein:</div>
      <div class="mf-2080-grid">
        ${CARDS.map(function (c, i) {
          return `
            <button type="button" class="mf-2080-tile" id="mfOracle_${i}" onclick="window.flipOracleCard(${i})" style="min-height:110px;justify-content:center;align-items:center;text-align:center;background:linear-gradient(145deg,#1e1b4b,#090d16);border-color:rgba(192,132,252,0.4);">
              <span style="font-size:26px;">🔮</span>
              <span style="font-size:11.5px;font-weight:800;color:#c084fc;">Tap to Reveal #${i + 1}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    window.flipOracleCard = function (i) {
      const el = document.getElementById('mfOracle_' + i);
      const c = CARDS[i];
      if (!el || !c) return;
      el.style.background = 'linear-gradient(145deg, #31102f, #0f172a)';
      el.style.borderColor = '#fbbf24';
      el.innerHTML = `
        <span style="font-size:11.5px;font-weight:900;color:#fbbf24;">✨ ${c.name}</span>
        <span style="font-size:11px;color:#f8fafc;line-height:1.4;margin-top:4px;">${c.msg}</span>
      `;
    };
  };

  /* ==========================================================================
     6. 🔥 NEURAL BURN VAULT (PLASMA DISINTEGRATION OF WORRIES)
     ========================================================================== */
  window.openBurnVault3000 = function () {
    const stage = getShell('🔥 3000 Plasma Burn Vault');
    if (!stage) return;
    stage.innerHTML = `
      <div class="mf-2080-box">
        <div style="font-size:12.5px;font-weight:800;color:#fb7185;margin-bottom:6px;">Jo chinta, aalas ya bhatkav padhai rok raha hai, use yahaan likh kar Jala Do:</div>
        <textarea id="mfBurnText" placeholder="e.g. Aaj bahut overthinking ho rahi hai / Instagram par time waste..." style="width:100%;min-height:70px;border-radius:12px;border:1px solid rgba(244,63,94,0.35);background:#020617;color:#fff;padding:10px;font-size:13px;box-sizing:border-box;"></textarea>
        <button type="button" class="mf-2080-btn gold" style="width:100%;margin-top:9px;background:linear-gradient(135deg,#f43f5e,#f59e0b);color:#fff;" onclick="window.igniteBurnVault()">🔥 Vaporize in Plasma</button>
      </div>
      <canvas id="mfBurnCanvas" width="380" height="270" style="width:100%;height:260px;border-radius:16px;background:#020617;border:1px solid rgba(244,63,94,0.25);display:block;"></canvas>
    `;

    const canvas = document.getElementById('mfBurnCanvas');
    const ctx = canvas.getContext('2d');
    let embers = [], rafId = 0;

    window.igniteBurnVault = function () {
      const ta = document.getElementById('mfBurnText');
      const txt = (ta ? ta.value : '').trim() || 'Negative Stress';
      if (ta) ta.value = '';
      embers = Array.from({ length: 140 }, function () {
        return {
          x: 40 + Math.random() * 300,
          y: 120 + Math.random() * 80,
          vx: (Math.random() - 0.5) * 3,
          vy: -(Math.random() * 4 + 1.5),
          life: 1.0,
          sz: Math.random() * 4 + 2,
          c: Math.random() > 0.4 ? '#fb923c' : '#fbbf24'
        };
      });
      if (typeof window.showToast === 'function') window.showToast(`🔥 "${txt.slice(0, 22)}" bhasm ho gaya! Mann halka karo.`);
    };

    function draw() {
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.25)';
      ctx.fillRect(0, 0, w, h);
      embers.forEach(function (e) {
        if (e.life <= 0) return;
        e.x += e.vx;
        e.y += e.vy;
        e.life -= 0.015;
        ctx.globalAlpha = Math.max(0, e.life);
        ctx.fillStyle = e.c;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.sz, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    }
    draw();
    regCleanup(function () { cancelAnimationFrame(rafId); });
  };

  /* ==========================================================================
     7. 🧬 AI BOOK MASHUP REACTOR (2 KITABON KA NAYA FORMULA)
     ========================================================================== */
  window.openMashup3000 = function () {
    const stage = getShell('🧬 3000 Book Mashup Reactor');
    if (!stage) return;
    const books = (window.state && Array.isArray(window.state.books))
      ? window.state.books.filter(function (b) { return b && !b.isDictionary && b.title; })
      : [{ title: 'Hyperfocus' }, { title: 'Atomic Habits' }, { title: 'Bhagavad Gita' }];

    const opts = books.slice(0, 25).map(function (b, i) {
      return `<option value="${i}">${esc(b.title)}</option>`;
    }).join('');

    stage.innerHTML = `
      <div class="mf-2080-box">
        <div style="font-size:12.5px;font-weight:800;color:#22d3ee;margin-bottom:8px;">Apni Library ki 2 Kitabein Takrao — Naya Hybrid Sutra Pao:</div>
        <select id="mfMashA" style="width:100%;padding:10px;border-radius:10px;background:#020617;color:#fff;border:1px solid rgba(56,189,248,0.3);margin-bottom:8px;">${opts}</select>
        <select id="mfMashB" style="width:100%;padding:10px;border-radius:10px;background:#020617;color:#fff;border:1px solid rgba(168,85,247,0.3);margin-bottom:10px;">${opts}</select>
        <button type="button" class="mf-2080-btn cyber" style="width:100%;" onclick="window.runMashupFusion()">⚛️ Fuse Books Now</button>
      </div>
      <div id="mfMashOut" class="mf-2080-box" style="display:none;border-color:#fbbf24;"></div>
    `;
    const sb = document.getElementById('mfMashB');
    if (sb && books.length > 1) sb.selectedIndex = 1;

    window.runMashupFusion = function () {
      const a = books[Number(document.getElementById('mfMashA')?.value || 0)] || { title: 'Focus' };
      const b = books[Number(document.getElementById('mfMashB')?.value || 0)] || { title: 'Wisdom' };
      const out = document.getElementById('mfMashOut');
      if (!out) return;
      out.style.display = 'block';
      out.innerHTML = `
        <div style="font-size:11px;font-weight:900;color:#fbbf24;">⚛️ FUSION COMPLETE</div>
        <div style="font-size:15px;font-weight:900;color:#fff;margin-top:4px;">${esc(a.title)} × ${esc(b.title)}</div>
        <div style="font-size:12.5px;color:#e2e8f0;margin-top:8px;line-height:1.5;">
          <strong>Hybrid Formula:</strong> "${esc(a.title)}" ki gehri ekagrata aur "${esc(b.title)}" ki daily consistency ko milakar aaj sirf <strong>25 minute bina phone ke</strong> kaam karein — yahi 3000-era ka compound mastery rule hai!
        </div>
      `;
    };
  };

  /* ==========================================================================
     8. 🌌 MULTIVERSE TIMELINE ("PARALLEL UNIVERSE ANKIT")
     ========================================================================== */
  window.openMultiverse3000 = function () {
    const stage = getShell('🌌 3000 Multiverse Timeline');
    if (!stage) return;
    stage.innerHTML = `
      <div class="mf-2080-box">
        <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:800;">
          <span>⏳ Time Horizon:</span>
          <span id="mfMvYearLbl" style="color:#fbbf24;">5 Years Ahead</span>
        </div>
        <input type="range" min="1" max="10" value="5" style="width:100%;margin-top:8px;" oninput="window.renderMultiverse(this.value)" />
      </div>
      <div id="mfMvCards" style="display:flex;flex-direction:column;gap:10px;"></div>
    `;

    window.renderMultiverse = function (yrs) {
      const y = Number(yrs) || 5;
      const lbl = document.getElementById('mfMvYearLbl');
      if (lbl) lbl.textContent = `${y} Year${y > 1 ? 's' : ''} Ahead`;
      const cards = document.getElementById('mfMvCards');
      if (!cards) return;
      const lines = [
        { name: '🌑 Timeline A: Zero Reading', mins: 0, books: 0, color: '#94a3b8', desc: 'Roz sirf scrolling — wahi purane vichar aur bhatka hua focus.' },
        { name: '⚡ Timeline B: 20 Min/Day (Current)', mins: Math.round(y * 365 * 20 / 60), books: y * 14, color: '#22d3ee', desc: 'Shant mann, sharp decisions aur strong personality.' },
        { name: '👑 Timeline C: Year-3000 Legend (45 Min/Day)', mins: Math.round(y * 365 * 45 / 60), books: y * 32, color: '#fbbf24', desc: 'Top 1% Clarity, deep wisdom vault aur unstoppable confidence!' }
      ];
      cards.innerHTML = lines.map(function (l) {
        return `
          <div class="mf-2080-box" style="border-color:${l.color};">
            <div style="font-size:14px;font-weight:900;color:${l.color};">${l.name}</div>
            <div style="font-size:13px;font-weight:800;color:#fff;margin-top:4px;">📚 ~${l.books} Books • ⏱️ ${l.mins} Hours Focus</div>
            <div style="font-size:11.5px;color:#cbd5e1;margin-top:3px;">${l.desc}</div>
          </div>
        `;
      }).join('');
    };
    window.renderMultiverse(5);
  };

  /* ==========================================================================
     9. 👁️ SUBCONSCIOUS FLASH TRAINER (0.1s NEURO-IMPRINT)
     ========================================================================== */
  window.openFlashImprint3000 = function () {
    const stage = getShell('👁️ 3000 Subconscious Flash Imprinter');
    if (!stage) return;
    let running = false, timer = 0;

    stage.innerHTML = `
      <div class="mf-2080-box" style="min-height:170px;display:flex;align-items:center;justify-content:center;background:#020617;border-color:#c084fc;text-align:center;">
        <div id="mfFlashText" style="font-size:21px;font-weight:900;color:#fff;opacity:1;">MAIN HAR DIN BEHTAR HO RAHA HOON</div>
      </div>
      <div class="mf-2080-box">
        <input id="mfFlashInp" type="text" value="Main shaant, focused aur unstoppable hoon" style="width:100%;padding:10px;border-radius:10px;background:#020617;color:#fff;border:1px solid rgba(192,132,252,0.35);font-size:13px;box-sizing:border-box;margin-bottom:10px;" />
        <button type="button" class="mf-2080-btn cyber" id="mfFlashBtn" style="width:100%;" onclick="window.toggleFlashImprint()">⚡ Start 80ms Subliminal Pulse</button>
      </div>
    `;

    window.toggleFlashImprint = function () {
      const btn = document.getElementById('mfFlashBtn');
      const txtEl = document.getElementById('mfFlashText');
      if (running) {
        running = false;
        clearInterval(timer);
        if (txtEl) txtEl.style.opacity = '1';
        if (btn) btn.textContent = '⚡ Start 80ms Subliminal Pulse';
        return;
      }
      running = true;
      if (btn) btn.textContent = '⏹️ Stop Flash Imprint';
      const phrase = (document.getElementById('mfFlashInp')?.value || '').trim() || 'FOCUS LOCKED';
      if (txtEl) txtEl.textContent = phrase.toUpperCase();
      timer = setInterval(function () {
        if (!txtEl) return;
        txtEl.style.opacity = '1';
        setTimeout(function () { if (running && txtEl) txtEl.style.opacity = '0.06'; }, 90);
      }, 650);
    };

    regCleanup(function () { running = false; clearInterval(timer); });
  };

  /* ==========================================================================
     10. 🎹 TOUCH-PLASMA CYMATIC INSTRUMENT (SHAYARI BGM PAD)
     ========================================================================== */
  window.openPlasmaPad3000 = function () {
    const stage = getShell('🎹 3000 Plasma Shayari BGM Pad');
    if (!stage) return;
    // Peaceful Pentatonic frequencies (always harmonious!)
    const NOTES = [220, 261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0, 880.0, 1046.5];
    const NAMES = ['A3', 'C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'];
    let ac = null;

    stage.innerHTML = `
      <div style="font-size:12px;color:#94a3b8;text-align:center;">Kisi bhi Neon Pad par tap karein — shayari padhne ke liye shaant space music bajega!</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
        ${NOTES.map(function (hz, i) {
          return `<button type="button" class="mf-2080-tile" style="height:76px;justify-content:center;align-items:center;border-color:rgba(56,189,248,0.4);background:linear-gradient(145deg,#0f172a,#1e1b4b);" onclick="window.playPlasmaNote(${hz}, this)">
            <span style="font-size:15px;font-weight:900;color:#22d3ee;">${NAMES[i]}</span>
            <span style="font-size:10px;color:#94a3b8;">${Math.round(hz)} Hz</span>
          </button>`;
        }).join('')}
      </div>
    `;

    window.playPlasmaNote = function (hz, el) {
      try {
        if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o.frequency.value = hz;
        g.gain.setValueAtTime(0.14, ac.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0005, ac.currentTime + 1.4);
        o.connect(g);
        g.connect(ac.destination);
        o.start();
        o.stop(ac.currentTime + 1.45);
        if (el) {
          el.style.borderColor = '#fbbf24';
          setTimeout(function () { el.style.borderColor = 'rgba(56,189,248,0.4)'; }, 300);
        }
      } catch (e) {}
    };

    regCleanup(function () { try { if (ac) ac.close(); } catch (e) {} });
  };
})();
