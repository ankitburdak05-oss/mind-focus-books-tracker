/**
 * ============================================================================
 * Mind Focus Books - Year 2080 Neural Lab (Core & Features 1-4) (v0.1.07)
 * Standalone modular features placed inside Progress & Profile only.
 * Existing Home/App features remain 100% untouched.
 *
 * Included here:
 *   1. 3D Holographic "Mind Galaxy" Knowledge Universe
 *   2. Quantum Speed-Reader (600 WPM ORP Laser RSVP)
 *   3. Neural Brainwave Sync (40Hz Gamma / 10Hz Alpha / 6Hz Theta + 3D Wave)
 *   4. Zero-Touch "Hologram Voice & Wave Control" Reader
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

  // Cleanup registry for active animations/streams/speech recognition
  const cleanupRegistry = [];
  function registerCleanup(fn) {
    if (typeof fn === 'function') cleanupRegistry.push(fn);
  }
  function runAllCleanups() {
    while (cleanupRegistry.length) {
      const fn = cleanupRegistry.pop();
      try { fn(); } catch (e) {}
    }
  }

  function getShellOverlay(titleHtml) {
    runAllCleanups();
    let ov = document.getElementById('mf2080Overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mf2080Overlay';
      ov.className = 'mf-2080-overlay';
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="mf-2080-topbar">
        <div class="mf-2080-topbar-title">${titleHtml}</div>
        <button type="button" class="mf-2080-close" onclick="window.close2080Modal()">&times;</button>
      </div>
      <div class="mf-2080-stage" id="mf2080Stage"></div>
    `;
    ov.style.display = 'flex';
    return document.getElementById('mf2080Stage');
  }

  window.close2080Modal = function () {
    runAllCleanups();
    const ov = document.getElementById('mf2080Overlay');
    if (ov) ov.style.display = 'none';
  };

  /* ==========================================================================
     HUB MOUNT IN PROGRESS (#viewProgress) + COMPACT LINK IN PROFILE (#viewProfile)
     ========================================================================== */
  function inject2080Hub() {
    // 1. Primary 8-Tile Futuristic Grid in Progress View (#viewProgress)
    const progView = document.getElementById('viewProgress');
    if (progView && !document.getElementById('mf2080ProgressHub')) {
      const hub = document.createElement('div');
      hub.id = 'mf2080ProgressHub';
      hub.className = 'mf-2080-hub-card';
      hub.innerHTML = `
        <div class="mf-2080-head">
          <div class="mf-2080-title">🚀 2080 Neural Reading Lab</div>
          <span class="mf-2080-year-pill">YEAR 2080</span>
        </div>
        <div class="mf-2080-grid">
          <button type="button" class="mf-2080-tile" onclick="window.openMindGalaxy2080()">
            <span class="mf-2080-tile-ic">🌌</span>
            <span class="mf-2080-tile-name">3D Mind Galaxy</span>
            <span class="mf-2080-tile-sub">Books, Reels &amp; #Tags 3D Space me</span>
          </button>
          <button type="button" class="mf-2080-tile" onclick="window.openQuantumReader2080()">
            <span class="mf-2080-tile-ic">⚡</span>
            <span class="mf-2080-tile-name">Quantum Speed-Read</span>
            <span class="mf-2080-tile-sub">600 WPM Laser RSVP Download</span>
          </button>
          <button type="button" class="mf-2080-tile" onclick="window.openBrainwaveSync2080()">
            <span class="mf-2080-tile-ic">🧠</span>
            <span class="mf-2080-tile-name">40Hz Brainwave Sync</span>
            <span class="mf-2080-tile-sub">Gamma / Alpha + 3D Wave Sphere</span>
          </button>
          <button type="button" class="mf-2080-tile" onclick="window.openZeroTouch2080()">
            <span class="mf-2080-tile-ic">🪄</span>
            <span class="mf-2080-tile-name">Zero-Touch Control</span>
            <span class="mf-2080-tile-sub">Voice / Hand-Wave Swipe Mode</span>
          </button>
          <button type="button" class="mf-2080-tile" onclick="window.openHoloReel2080 && window.openHoloReel2080()">
            <span class="mf-2080-tile-ic">🪩</span>
            <span class="mf-2080-tile-name">Holo-Reel Cinema</span>
            <span class="mf-2080-tile-sub">3D Matrix &amp; Particles Shayari</span>
          </button>
          <button type="button" class="mf-2080-tile" onclick="window.openAuthorSim2080 && window.openAuthorSim2080()">
            <span class="mf-2080-tile-ic">🤖</span>
            <span class="mf-2080-tile-name">Zinda Author Chat</span>
            <span class="mf-2080-tile-sub">Jaun, Gita, Hyperfocus se Baat</span>
          </button>
          <button type="button" class="mf-2080-tile" onclick="window.openMindDNA2080 && window.openMindDNA2080()">
            <span class="mf-2080-tile-ic">🧬</span>
            <span class="mf-2080-tile-name">Mind DNA Scanner</span>
            <span class="mf-2080-tile-sub">3D DNA &amp; Cyber Archetype ID</span>
          </button>
          <button type="button" class="mf-2080-tile" onclick="window.openAntidote2080 && window.openAntidote2080()">
            <span class="mf-2080-tile-ic">🔮</span>
            <span class="mf-2080-tile-name">Neural Antidote</span>
            <span class="mf-2080-tile-sub">Haalat Daalo → Exact Ilaj Paao</span>
          </button>
        </div>
      `;
      progView.appendChild(hub);
    }

    // 2. Clean 1-line Shortcut inside Profile View (#viewProfile) without disturbing existing layout
    const profView = document.getElementById('viewProfile');
    if (profView && !document.getElementById('mf2080ProfileShortcut')) {
      const sh = document.createElement('div');
      sh.id = 'mf2080ProfileShortcut';
      sh.className = 'mf-2080-profile-banner';
      sh.onclick = function () {
        if (typeof window.switchTab === 'function') window.switchTab('progress');
        setTimeout(function () {
          const el = document.getElementById('mf2080ProgressHub');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 160);
      };
      sh.innerHTML = `
        <div>
          <div style="font-size:13.5px;font-weight:900;color:#22d3ee;">🚀 2080 Neural Lab (8 Future Features)</div>
          <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">3D Mind Galaxy, Quantum Speed-Read, 40Hz Brainwave, Holo-Reels &amp; more</div>
        </div>
        <div style="background:#22d3ee;color:#04101a;padding:6px 11px;border-radius:999px;font-size:11px;font-weight:900;white-space:nowrap;">Open &rsaquo;</div>
      `;
      const studioCard = document.getElementById('mfProfileReelsStudioCard');
      if (studioCard && studioCard.parentNode === profView) {
        studioCard.insertAdjacentElement('afterend', sh);
      } else {
        profView.appendChild(sh);
      }
    }
  }

  /* ==========================================================================
     FEATURE 1: 3D HOLOGRAPHIC "MIND GALAXY" (ALL BOOKS + PINCH/BTN ZOOM)
     ========================================================================== */
  window.openMindGalaxy2080 = function () {
    const stage = getShellOverlay('🌌 3D Holographic Mind Galaxy');
    if (!stage) return;

    const books = (window.state && Array.isArray(window.state.books))
      ? window.state.books.filter(function (b) { return b && !b.isDictionary; })
      : [];
    const reels = safeParse('mf_saved_reels', []).concat(safeParse('mf_user_reels', []));
    const notes = safeParse('mf_second_brain_notes', []);

    const nodes = [];
    const totalBooks = books.length;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    // Fibonacci sphere for ALL books so 100% of library appears evenly spaced
    books.forEach(function (b, i) {
      const y = totalBooks > 1 ? 1 - (i / (totalBooks - 1)) * 2 : 0;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const radius = 128 + (i % 3) * 24;
      const isDone = b.status === 'DONE';
      const isReading = b.status === 'READING';
      nodes.push({
        type: 'Book',
        label: String(b.title || 'Book').slice(0, 24),
        fullTitle: String(b.title || ''),
        detail: `${b.author || 'Author'} • ${isDone ? 'Completed ✅' : (isReading ? 'Reading 📖' : b.status || 'Library')}`,
        takeaway: b.takeaway || '',
        color: isReading ? '#fbbf24' : (isDone ? '#10b981' : '#38bdf8'),
        size: isReading ? 8.5 : 5.8,
        bookIdx: window.state.books.indexOf(b),
        x: Math.cos(theta) * rAtY * radius,
        y: y * radius,
        z: Math.sin(theta) * rAtY * radius
      });
    });

    function randSphere(r) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      return {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi)
      };
    }

    reels.forEach(function (r, i) {
      const p = randSphere(165 + (i % 2) * 26);
      nodes.push({
        type: 'Shayari / Reel',
        label: String(r.quote || '').split('\n')[0].slice(0, 22),
        fullTitle: String(r.quote || '') + ' ' + String(r.book || ''),
        detail: `${r.book || 'Wisdom'} (${r.author || 'User'})`,
        takeaway: r.quote,
        color: '#f472b6',
        size: 5.2,
        reelObj: r,
        x: p.x, y: p.y, z: p.z
      });
    });

    notes.slice(0, 30).forEach(function (n, i) {
      const p = randSphere(92 + (i % 3) * 22);
      nodes.push({
        type: '#Tag Neuron',
        label: n.tag || '#Note',
        fullTitle: String(n.tag || '') + ' ' + String(n.bookTitle || ''),
        detail: n.bookTitle || 'Second Brain',
        takeaway: n.text || '',
        color: '#c084fc',
        size: 4.5,
        x: p.x, y: p.y, z: p.z
      });
    });

    if (!nodes.length) {
      nodes.push({ type: 'Core', label: 'Ankit Mind Core', fullTitle: 'Ankit', detail: 'Add Books or Save Reels to grow Galaxy', takeaway: '', color: '#22d3ee', size: 9, x: 0, y: 0, z: 0 });
    }

    stage.innerHTML = `
      <div style="display:flex;gap:7px;align-items:center;">
        <input id="mfGalaxySearch" type="text" placeholder="🔍 Kitab ya Star dhoondho (${books.length} Books)..." style="flex:1;padding:8px 11px;border-radius:11px;border:1px solid rgba(56,189,248,0.3);background:#020617;color:#fff;font-size:12px;" oninput="window.searchGalaxyStar(this.value)" />
        <span id="mfGalaxyZoomLbl" style="font-size:11.5px;font-weight:900;color:#22d3ee;min-width:44px;text-align:right;">1.0x</span>
      </div>
      <div style="position:relative;border-radius:18px;overflow:hidden;border:1px solid rgba(56,189,248,0.35);background:#020617;">
        <canvas id="mf2080GalaxyCanvas" width="380" height="390" style="width:100%;height:48dvh;display:block;touch-action:none;"></canvas>
        <div style="position:absolute;top:10px;right:10px;display:flex;flex-direction:column;gap:6px;z-index:4;">
          <button type="button" class="mf-2080-btn cyber" style="padding:6px 10px;font-size:13px;" onclick="window.zoomGalaxy(0.28)" title="Zoom In">➕</button>
          <button type="button" class="mf-2080-btn" style="padding:6px 10px;font-size:13px;" onclick="window.zoomGalaxy(-0.28)" title="Zoom Out">➖</button>
          <button type="button" class="mf-2080-btn" style="padding:6px 10px;font-size:12px;" onclick="window.resetGalaxyView()" title="Reset">🎯</button>
          <button type="button" class="mf-2080-btn" style="padding:6px 10px;font-size:12px;" id="mfGalaxySpinBtn" onclick="window.toggleGalaxySpin()" title="Spin">⏸️</button>
        </div>
        <div style="position:absolute;bottom:8px;left:10px;right:10px;display:flex;gap:8px;justify-content:center;font-size:10px;pointer-events:none;">
          <span style="color:#fbbf24;">● Reading</span>
          <span style="color:#10b981;">● Done</span>
          <span style="color:#38bdf8;">● All (${books.length})</span>
          <span style="color:#f472b6;">● Reels</span>
          <span style="color:#c084fc;">● #Tags</span>
        </div>
      </div>
      <div class="mf-2080-box" id="mf2080StarDossier">
        <div style="font-size:13px;font-weight:800;color:#22d3ee;">✨ ${nodes.length} Stars Loaded (${books.length} Books)</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">2-finger se Pinch Zoom karein ya ➕/➖ buttons dabaye • Kisi bhi Star par tap karein!</div>
      </div>
    `;

    const canvas = document.getElementById('mf2080GalaxyCanvas');
    const ctx = canvas.getContext('2d');
    const dossier = document.getElementById('mf2080StarDossier');

    function fitCanvas() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(300, Math.floor(rect.height * dpr));
    }
    fitCanvas();

    let rotY = 0.4;
    let rotX = 0.2;
    let zoom = 1.0;
    let autoSpin = true;
    let dragging = false;
    let lx = 0, ly = 0, downX = 0, downY = 0;
    let pinchDist = 0;
    let projected = [];
    let selectedNode = null;
    let searchQuery = '';
    let rafId = 0;

    function updateZoomLabel() {
      const lbl = document.getElementById('mfGalaxyZoomLbl');
      if (lbl) lbl.textContent = zoom.toFixed(1) + 'x';
    }

    function selectStarNode(best) {
      if (!best) return;
      selectedNode = best;
      autoSpin = false;
      const sb = document.getElementById('mfGalaxySpinBtn');
      if (sb) sb.textContent = '▶️';
      let actionBtn = '';
      if (typeof best.bookIdx === 'number' && best.bookIdx >= 0) {
        actionBtn = `<button type="button" class="mf-2080-btn gold" style="margin-top:8px;" onclick="window.close2080Modal(); window.openBookDetailViewByIndex && window.openBookDetailViewByIndex(${best.bookIdx});">📖 Open Book</button>`;
      } else if (best.reelObj) {
        actionBtn = `<button type="button" class="mf-2080-btn cyber" style="margin-top:8px;" onclick="window.close2080Modal(); window.openWisdomReelsFeed && window.openWisdomReelsFeed('saved');">🎬 Open in Reels</button>`;
      }
      dossier.innerHTML = `
        <div style="font-size:11px;font-weight:800;color:${best.color};text-transform:uppercase;">★ ${esc(best.type)}</div>
        <div style="font-size:15.5px;font-weight:900;color:#fff;margin-top:2px;">${esc(best.label)}</div>
        <div style="font-size:12px;color:#94a3b8;margin-top:2px;">${esc(best.detail)}</div>
        ${best.takeaway ? `<div style="font-size:12.5px;color:#e2e8f0;margin-top:7px;padding-left:8px;border-left:2px solid ${best.color};white-space:pre-line;">${esc(best.takeaway.slice(0, 180))}</div>` : ''}
        ${actionBtn}
      `;
    }

    window.zoomGalaxy = function (delta) {
      zoom = Math.max(0.45, Math.min(3.5, zoom + delta));
      updateZoomLabel();
    };

    window.resetGalaxyView = function () {
      zoom = 1.0;
      rotY = 0.4;
      rotX = 0.2;
      selectedNode = null;
      autoSpin = true;
      const sb = document.getElementById('mfGalaxySpinBtn');
      if (sb) sb.textContent = '⏸️';
      updateZoomLabel();
    };

    window.toggleGalaxySpin = function () {
      autoSpin = !autoSpin;
      const sb = document.getElementById('mfGalaxySpinBtn');
      if (sb) sb.textContent = autoSpin ? '⏸️' : '▶️';
    };

    window.searchGalaxyStar = function (q) {
      searchQuery = String(q || '').trim().toLowerCase();
      if (!searchQuery) return;
      const match = nodes.find(function (n) {
        return (n.fullTitle || n.label || '').toLowerCase().includes(searchQuery);
      });
      if (match) {
        zoom = Math.max(zoom, 1.65);
        updateZoomLabel();
        selectStarNode(match);
      }
    };

    const dust = Array.from({ length: 75 }, function () {
      return { x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + 0.3, a: Math.random() * 0.6 + 0.2 };
    });

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);

      const nb = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.55);
      nb.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
      nb.addColorStop(0.5, 'rgba(139, 92, 246, 0.08)');
      nb.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = nb;
      ctx.fillRect(0, 0, w, h);

      dust.forEach(function (d) {
        ctx.fillStyle = `rgba(255,255,255,${d.a})`;
        ctx.beginPath();
        ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (autoSpin && !dragging) rotY += 0.005;

      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const fov = Math.min(w, h) * 0.95;

      projected = nodes.map(function (n) {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.z * cosY + n.x * sinY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + n.y * sinX;
        const scale = (fov / (fov + z2 + 230)) * zoom;
        return {
          node: n,
          sx: w / 2 + x1 * scale,
          sy: h / 2 + y2 * scale,
          scale: scale,
          z: z2
        };
      }).sort(function (a, b) { return b.z - a.z; });

      ctx.lineWidth = 1;
      for (let i = 0; i < projected.length - 1; i++) {
        const a = projected[i];
        const b = projected[i + 1];
        const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
        if (dist < w * 0.22) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }

      projected.forEach(function (p) {
        const isMatched = searchQuery && (p.node.fullTitle || p.node.label || '').toLowerCase().includes(searchQuery);
        const isSel = selectedNode === p.node || isMatched;
        const rad = Math.max(2.6, p.node.size * Math.min(2.2, p.scale) * 1.35);
        ctx.save();
        ctx.globalAlpha = searchQuery && !isMatched ? 0.25 : Math.max(0.32, Math.min(1, p.scale * 1.1));
        ctx.fillStyle = p.node.color;
        ctx.shadowColor = p.node.color;
        ctx.shadowBlur = isSel ? 24 : 11;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
        ctx.fill();

        if (isSel || p.scale > 0.86) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = isSel ? '#ffffff' : 'rgba(226, 232, 240, 0.85)';
          ctx.font = `${isSel ? 'bold 13px' : '11px'} system-ui, sans-serif`;
          ctx.fillText(p.node.label, p.sx + rad + 5, p.sy + 4);
        }
        ctx.restore();
      });

      rafId = requestAnimationFrame(draw);
    }

    function pickAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const cx = (clientX - rect.left) * scaleX;
      const cy = (clientY - rect.top) * scaleY;
      let best = null, bestD = 36;
      projected.forEach(function (p) {
        const d = Math.hypot(p.sx - cx, p.sy - cy);
        if (d < bestD) { bestD = d; best = p.node; }
      });
      if (best) selectStarNode(best);
    }

    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      window.zoomGalaxy(e.deltaY < 0 ? 0.18 : -0.18);
    }, { passive: false });

    canvas.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        dragging = false;
        pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    canvas.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2) {
        e.preventDefault();
        const nd = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (pinchDist > 0) {
          zoom = Math.max(0.45, Math.min(3.5, zoom * (nd / pinchDist)));
          updateZoomLabel();
        }
        pinchDist = nd;
      }
    }, { passive: false });

    canvas.addEventListener('touchend', function () { pinchDist = 0; });

    canvas.addEventListener('pointerdown', function (e) {
      if (e.isPrimary === false) return;
      dragging = true; lx = e.clientX; ly = e.clientY; downX = e.clientX; downY = e.clientY;
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging || pinchDist > 0) return;
      rotY += (e.clientX - lx) * 0.008;
      rotX += (e.clientY - ly) * 0.008;
      lx = e.clientX; ly = e.clientY;
    });
    canvas.addEventListener('pointerup', function (e) {
      if (dragging && Math.hypot(e.clientX - downX, e.clientY - downY) < 8) pickAt(e.clientX, e.clientY);
      dragging = false;
    });

    draw();
    registerCleanup(function () { cancelAnimationFrame(rafId); });
  };

  /* ==========================================================================
     FEATURE 2: QUANTUM SPEED-READER (600 WPM ORP LASER RSVP)
     ========================================================================== */
  window.openQuantumReader2080 = function (prefillText) {
    const stage = getShellOverlay('⚡ Quantum Speed-Reader (RSVP)');
    if (!stage) return;

    const presets = [
      {
        title: '🔥 Hyperfocus Protocol',
        text: 'Aapka dhyaan jahaan jayega aapki zindagi wahin bahne lagegi. Har subah uthte hi phone check karne ke bajay sirf 20 minute apni sabse zaroori kitab padhna aapke dimaag ko laser focus deta hai. Multitasking ek dhokha hai. Ek waqt par ek bada kaam chuno aur duniya ka shor band kar do.'
      },
      {
        title: '⚡ Atomic Habits 1% Rule',
        text: 'Success ek raat me nahi aati balki roz ke chhote 1% badlav se banti hai. Agar aap roz sirf ek percent behtar bante hain to ek saal baad aap 37 guna aage nikal jaate hain. Goals nahi balki apna daily system majboot banaiye.'
      },
      {
        title: '🕉️ Bhagavad Gita Saar',
        text: 'Karm karna aapke haath me hai, lekin phal ki chinta karna vyarth hai. Jab man shaant hota hai aur darr khatam hota hai tabhi insaan apna sarvashreshtha pradarshan karta hai. Aaj ke vartaman pal me poori shakti laga do.'
      }
    ];

    const books = (window.state && Array.isArray(window.state.books))
      ? window.state.books.filter(function (b) { return b && b.takeaway && b.takeaway.trim().length > 20; }).slice(0, 4)
      : [];

    stage.innerHTML = `
      <div class="mf-2080-chips">
        ${presets.map(function (p, i) {
          return `<button type="button" class="mf-2080-chip ${i===0 && !prefillText ? 'active' : ''}" onclick="window.loadRsvpPreset(${i}, this)">${p.title}</button>`;
        }).join('')}
        ${books.map(function (b, bi) {
          return `<button type="button" class="mf-2080-chip" onclick="window.loadRsvpBookText(${bi}, this)">📖 ${esc(String(b.title).slice(0, 16))}</button>`;
        }).join('')}
      </div>

      <div class="mf-rsvp-display">
        <div class="mf-rsvp-reticle"></div>
        <div class="mf-rsvp-word" id="mfRsvpWord">READY</div>
        <div style="font-size:11px;color:#94a3b8;margin-top:12px;" id="mfRsvpCounter">0 / 0 words</div>
      </div>

      <div class="mf-2080-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:12.5px;font-weight:800;color:#22d3ee;">🚀 Laser Speed</span>
          <span style="font-size:14px;font-weight:900;color:#fbbf24;" id="mfRsvpWpmLabel">380 WPM</span>
        </div>
        <input type="range" id="mfRsvpWpmSlider" min="150" max="850" step="20" value="380" style="width:100%;" oninput="window.setRsvpSpeed(this.value)" />
        <div style="display:flex;gap:8px;margin-top:12px;">
          <button type="button" class="mf-2080-btn" style="flex:1;" onclick="window.rewindRsvp10()">⏪ -10</button>
          <button type="button" class="mf-2080-btn cyber" style="flex:2;" id="mfRsvpPlayBtn" onclick="window.toggleRsvpPlay()">▶ Start Scan</button>
          <button type="button" class="mf-2080-btn" style="flex:1;" onclick="window.resetRsvp()">↺ Reset</button>
        </div>
      </div>

      <div class="mf-2080-box">
        <div style="font-size:12px;font-weight:800;color:#cbd5e1;margin-bottom:6px;">📝 Apna Text / Book Chapter Yahaan Paste Karein:</div>
        <textarea id="mfRsvpTextInput" style="width:100%;min-height:85px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(2,6,23,0.7);color:#f8fafc;padding:9px;font-size:12.5px;box-sizing:border-box;" oninput="window.loadRsvpRawText(this.value)">${esc(prefillText || presets[0].text)}</textarea>
      </div>
    `;

    let words = [];
    let idx = 0;
    let wpm = 380;
    let running = false;
    let timer = 0;

    function formatORP(word) {
      const w = String(word || '');
      if (w.length <= 1) return `<span class="mf-rsvp-pivot">${esc(w)}</span>`;
      const pivot = Math.min(w.length - 1, Math.floor(w.length * 0.35));
      return `${esc(w.slice(0, pivot))}<span class="mf-rsvp-pivot">${esc(w[pivot])}</span>${esc(w.slice(pivot + 1))}`;
    }

    function renderWord() {
      const wEl = document.getElementById('mfRsvpWord');
      const cEl = document.getElementById('mfRsvpCounter');
      if (wEl) wEl.innerHTML = words.length ? formatORP(words[Math.min(idx, words.length - 1)]) : 'EMPTY';
      if (cEl) cEl.textContent = `${Math.min(idx + 1, words.length)} / ${words.length} words`;
    }

    function step() {
      if (!running) return;
      if (idx >= words.length) {
        running = false;
        const btn = document.getElementById('mfRsvpPlayBtn');
        if (btn) btn.textContent = '▶ Replay';
        idx = 0;
        if (typeof window.showToast === 'function') window.showToast('⚡ Quantum Scan Complete!');
        return;
      }
      renderWord();
      const cur = words[idx];
      idx++;
      const baseMs = 60000 / Math.max(100, wpm);
      const extraPause = /[.!?।]$/.test(cur) ? baseMs * 1.45 : baseMs;
      timer = setTimeout(step, extraPause);
    }

    window.loadRsvpRawText = function (txt) {
      running = false;
      clearTimeout(timer);
      words = String(txt || '').trim().split(/\s+/).filter(Boolean);
      idx = 0;
      const btn = document.getElementById('mfRsvpPlayBtn');
      if (btn) btn.textContent = '▶ Start Scan';
      renderWord();
    };

    window.loadRsvpPreset = function (pi, el) {
      stage.querySelectorAll('.mf-2080-chip').forEach(function (c) { c.classList.remove('active'); });
      if (el) el.classList.add('active');
      const ta = document.getElementById('mfRsvpTextInput');
      if (ta) ta.value = presets[pi].text;
      window.loadRsvpRawText(presets[pi].text);
    };

    window.loadRsvpBookText = function (bi, el) {
      stage.querySelectorAll('.mf-2080-chip').forEach(function (c) { c.classList.remove('active'); });
      if (el) el.classList.add('active');
      const txt = books[bi] ? books[bi].takeaway : '';
      const ta = document.getElementById('mfRsvpTextInput');
      if (ta) ta.value = txt;
      window.loadRsvpRawText(txt);
    };

    window.setRsvpSpeed = function (val) {
      wpm = Number(val) || 380;
      const lbl = document.getElementById('mfRsvpWpmLabel');
      if (lbl) lbl.textContent = `${wpm} WPM`;
    };

    window.toggleRsvpPlay = function () {
      if (!words.length) return;
      running = !running;
      const btn = document.getElementById('mfRsvpPlayBtn');
      if (btn) btn.textContent = running ? '⏸ Pause' : '▶ Resume';
      if (running) step();
      else clearTimeout(timer);
    };

    window.rewindRsvp10 = function () {
      idx = Math.max(0, idx - 10);
      renderWord();
    };

    window.resetRsvp = function () {
      running = false;
      clearTimeout(timer);
      idx = 0;
      const btn = document.getElementById('mfRsvpPlayBtn');
      if (btn) btn.textContent = '▶ Start Scan';
      renderWord();
    };

    window.loadRsvpRawText(prefillText || presets[0].text);
    registerCleanup(function () { running = false; clearTimeout(timer); });
  };

  /* ==========================================================================
     FEATURE 3: NEURAL BRAINWAVE SYNC (40Hz GAMMA + LIVE HOLOGRAM WAVE)
     ========================================================================== */
  window.openBrainwaveSync2080 = function () {
    const stage = getShellOverlay('🧠 Neural Brainwave Sync (40Hz)');
    if (!stage) return;

    const MODES = [
      { id: 'gamma', name: '⚡ 40Hz Gamma', desc: 'Laser Hyperfocus & Deep Study', base: 200, beat: 40, color: '#fbbf24' },
      { id: 'alpha', name: '🌊 10Hz Alpha', desc: 'Calm Flow & Fast Reading', base: 180, beat: 10, color: '#22d3ee' },
      { id: 'theta', name: '🌙 6Hz Theta', desc: 'Midnight Shayari & Imagination', base: 150, beat: 6, color: '#c084fc' },
      { id: 'delta', name: '🕯️ 4Hz Delta', desc: 'Deep Mental Reset & Rest', base: 130, beat: 4, color: '#10b981' }
    ];

    stage.innerHTML = `
      <div class="mf-2080-box" style="padding:10px;">
        <canvas id="mf2080WaveCanvas" width="380" height="240" style="width:100%;height:230px;display:block;border-radius:14px;background:#020617;"></canvas>
      </div>

      <div class="mf-2080-grid">
        ${MODES.map(function (m, i) {
          return `
            <button type="button" class="mf-2080-tile mf-bw-mode-btn" data-idx="${i}" onclick="window.selectBrainwaveMode(${i})" style="${i===0 ? 'border-color:#fbbf24;' : ''}">
              <span class="mf-2080-tile-name" style="color:${m.color};">${m.name}</span>
              <span class="mf-2080-tile-sub">${m.desc}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="mf-2080-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:12.5px;font-weight:800;">🎧 Headphones Recommended (Binaural Sync)</span>
          <span id="mfBwStatusLbl" style="font-size:11.5px;font-weight:800;color:#94a3b8;">IDLE</span>
        </div>
        <input type="range" min="5" max="100" value="35" style="width:100%;margin-bottom:12px;" oninput="window.setBrainwaveVol(this.value)" />
        <button type="button" class="mf-2080-btn cyber" style="width:100%;padding:12px;" id="mfBwToggleBtn" onclick="window.toggleBrainwaveAudio()">▶ Start Neural Frequency</button>
      </div>
    `;

    let selectedIdx = 0;
    let isPlaying = false;
    let vol = 0.12;
    let audioCtx = null, oscL = null, oscR = null, gainNode = null, rafId = 0, phase = 0;

    function stopAudio() {
      isPlaying = false;
      try {
        if (oscL) oscL.stop();
        if (oscR) oscR.stop();
        if (audioCtx) audioCtx.close();
      } catch (e) {}
      audioCtx = oscL = oscR = gainNode = null;
      const btn = document.getElementById('mfBwToggleBtn');
      const lbl = document.getElementById('mfBwStatusLbl');
      if (btn) btn.textContent = '▶ Start Neural Frequency';
      if (lbl) { lbl.textContent = 'IDLE'; lbl.style.color = '#94a3b8'; }
    }

    function startAudio() {
      stopAudio();
      const m = MODES[selectedIdx];
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
        gainNode = audioCtx.createGain();
        gainNode.gain.value = vol;

        const merger = audioCtx.createChannelMerger(2);
        oscL = audioCtx.createOscillator();
        oscR = audioCtx.createOscillator();
        oscL.type = 'sine';
        oscR.type = 'sine';
        oscL.frequency.value = m.base;
        oscR.frequency.value = m.base + m.beat;

        oscL.connect(merger, 0, 0);
        oscR.connect(merger, 0, 1);
        merger.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscL.start();
        oscR.start();
        isPlaying = true;

        const btn = document.getElementById('mfBwToggleBtn');
        const lbl = document.getElementById('mfBwStatusLbl');
        if (btn) btn.textContent = `⏹️ Stop ${m.name}`;
        if (lbl) { lbl.textContent = `ACTIVE • ${m.beat}Hz`; lbl.style.color = m.color; }
      } catch (e) {
        if (typeof window.showToast === 'function') window.showToast('Audio device error: ' + e.message);
      }
    }

    window.selectBrainwaveMode = function (i) {
      selectedIdx = i;
      document.querySelectorAll('.mf-bw-mode-btn').forEach(function (b, idx) {
        b.style.borderColor = idx === i ? MODES[i].color : 'rgba(148, 163, 184, 0.18)';
      });
      if (isPlaying) startAudio();
    };

    window.setBrainwaveVol = function (v) {
      vol = (Number(v) || 35) / 300;
      if (gainNode && audioCtx) {
        gainNode.gain.setTargetAtTime(vol, audioCtx.currentTime, 0.05);
      }
    };

    window.toggleBrainwaveAudio = function () {
      if (isPlaying) stopAudio();
      else startAudio();
    };

    // 3D Sphere + Sine Hologram Loop
    const canvas = document.getElementById('mf2080WaveCanvas');
    const ctx = canvas.getContext('2d');
    function drawWave() {
      const m = MODES[selectedIdx];
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);

      phase += isPlaying ? (0.04 + m.beat * 0.004) : 0.02;
      const pulse = Math.sin(phase) * (isPlaying ? 16 : 6);
      const baseR = 54 + pulse;

      // Hologram energy rings
      ctx.save();
      ctx.strokeStyle = m.color;
      for (let r = 0; r < 3; r++) {
        ctx.globalAlpha = 0.25 + (isPlaying ? 0.25 : 0);
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.1) {
          const rad = baseR + r * 16 + Math.sin(a * (3 + r) + phase * (1.2 + r * 0.3)) * (isPlaying ? 9 : 3);
          const x = w / 2 + Math.cos(a) * rad;
          const y = h / 2 + Math.sin(a) * rad;
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Horizontal waveform
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const env = Math.sin((x / w) * Math.PI);
        const y = h / 2 + Math.sin(x * 0.04 + phase * 2) * (isPlaying ? 26 : 9) * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${m.beat}Hz ${m.id.toUpperCase()}`, w / 2, h - 14);
      ctx.restore();

      rafId = requestAnimationFrame(drawWave);
    }
    drawWave();
    registerCleanup(function () { cancelAnimationFrame(rafId); stopAudio(); });
  };

  /* ==========================================================================
     FEATURE 4: ZERO-TOUCH "HOLOGRAM VOICE & WAVE CONTROL" READER
     ========================================================================== */
  window.openZeroTouch2080 = function () {
    const stage = getShellOverlay('🪄 Zero-Touch Voice & Wave Control');
    if (!stage) return;

    const curated = (window.MindFocusWisdomReels && window.MindFocusWisdomReels.CURATED_REELS) || [];
    const userReels = safeParse('mf_user_reels', []);
    const deck = userReels.concat(curated);
    let ptr = 0;
    let camStream = null;
    let motionTimer = 0;
    let autoTimer = 0;
    let recog = null;
    let lastWaveAt = 0;

    stage.innerHTML = `
      <div class="mf-2080-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;">
        <div>
          <div style="font-size:12.5px;font-weight:800;color:#22d3ee;" id="mfZtStatus">⚡ Hands-Free HUD Ready</div>
          <div style="font-size:11px;color:#94a3b8;">Bolo: "Next", "Back", "Save", "Suno" ya Camera ke aage haath hilaao</div>
        </div>
        <video id="mfZtVideo" autoplay playsinline muted style="width:54px;height:54px;border-radius:12px;object-fit:cover;background:#020617;border:1px solid rgba(56,189,248,0.4);display:none;"></video>
      </div>

      <div class="mf-2080-box" id="mfZtSlideCard" style="min-height:240px;display:flex;flex-direction:column;justify-content:center;gap:10px;border-color:rgba(245,158,11,0.4);"></div>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
        <button type="button" class="mf-2080-btn" id="mfZtVoiceBtn" onclick="window.toggleZtVoice()">🎙️ Voice Mic</button>
        <button type="button" class="mf-2080-btn" id="mfZtCamBtn" onclick="window.toggleZtWaveCam()">👋 Wave Cam</button>
        <button type="button" class="mf-2080-btn cyber" id="mfZtAutoBtn" onclick="window.toggleZtAutoPilot()">🛸 Auto: OFF</button>
      </div>

      <div style="display:flex;gap:8px;">
        <button type="button" class="mf-2080-btn" style="flex:1;" onclick="window.ztStep(-1)">⬅️ Pichhla</button>
        <button type="button" class="mf-2080-btn gold" style="flex:1;" onclick="window.ztSaveCurrent()">❤️ Save</button>
        <button type="button" class="mf-2080-btn" style="flex:1;" onclick="window.ztSpeakCurrent()">🔊 Suno</button>
        <button type="button" class="mf-2080-btn cyber" style="flex:1;" onclick="window.ztStep(1)">Agla ➡️</button>
      </div>
    `;

    function renderDeckCard(flashMsg) {
      const r = deck[ptr] || { badge: '✨ Wisdom', quote: 'Add Reels to start!', book: 'Mind Focus', author: 'Ankit' };
      const card = document.getElementById('mfZtSlideCard');
      if (card) {
        card.style.background = r.bg || 'linear-gradient(145deg,#0f172a,#1e1b4b)';
        card.innerHTML = `
          <div style="font-size:10.5px;font-weight:800;color:#fbbf24;">${esc(r.badge)} (${ptr + 1}/${deck.length})</div>
          <div style="font-size:19px;font-weight:800;line-height:1.45;color:#fff;white-space:pre-line;">“${esc(r.quote)}”</div>
          ${r.sub ? `<div style="font-size:12px;color:#cbd5e1;">${esc(r.sub)}</div>` : ''}
          <div style="font-size:12px;color:#38bdf8;font-weight:700;">📖 ${esc(r.book)} • ${esc(r.author)}</div>
        `;
      }
      if (flashMsg) {
        const st = document.getElementById('mfZtStatus');
        if (st) st.textContent = flashMsg;
      }
    }

    window.ztStep = function (d, reason) {
      if (!deck.length) return;
      ptr = (ptr + d + deck.length) % deck.length;
      renderDeckCard(reason || (d > 0 ? '⚡ Next Card' : '⬅️ Previous Card'));
    };

    window.ztSaveCurrent = function () {
      const r = deck[ptr];
      if (r && window.MindFocusWisdomReels) {
        window.MindFocusWisdomReels.toggleSaveReelObject(r, true);
        renderDeckCard('❤️ Profile me Save ho gaya!');
      }
    };

    window.ztSpeakCurrent = function () {
      const r = deck[ptr];
      if (r && window.MindFocusWisdomReels) {
        window.MindFocusWisdomReels.speakReel(r);
        renderDeckCard('🔊 Voice Reading ON...');
      }
    };

    window.toggleZtAutoPilot = function () {
      const btn = document.getElementById('mfZtAutoBtn');
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = 0;
        if (btn) btn.textContent = '🛸 Auto: OFF';
        renderDeckCard('Auto-Pilot band kiya gaya');
      } else {
        autoTimer = setInterval(function () { window.ztStep(1, '🛸 Auto-Pilot Swipe'); }, 6000);
        if (btn) btn.textContent = '🛸 Auto: 6s ON';
        renderDeckCard('🛸 Auto-Pilot ON (har 6 sec me next)');
      }
    };

    window.toggleZtVoice = function () {
      const btn = document.getElementById('mfZtVoiceBtn');
      if (recog) {
        try { recog.stop(); } catch (e) {}
        recog = null;
        if (btn) btn.textContent = '🎙️ Voice Mic';
        renderDeckCard('🎙️ Voice Mic OFF');
        return;
      }
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        if (typeof window.showToast === 'function') window.showToast('🎙️ Speech Recognition is device/WebView par available nahi hai');
        return;
      }
      try {
        recog = new SR();
        recog.lang = 'en-IN';
        recog.continuous = true;
        recog.interimResults = false;
        recog.onresult = function (ev) {
          const transcript = ev.results[ev.results.length - 1][0].transcript.toLowerCase();
          if (/next|agla|aage|swipe/.test(transcript)) window.ztStep(1, `🎙️ "${transcript.trim()}" → NEXT`);
          else if (/back|pichh|prev/.test(transcript)) window.ztStep(-1, `🎙️ "${transcript.trim()}" → BACK`);
          else if (/save|like|heart/.test(transcript)) window.ztSaveCurrent();
          else if (/read|suno|speak|play/.test(transcript)) window.ztSpeakCurrent();
          else renderDeckCard(`🎙️ Sun liya: "${transcript.trim()}"`);
        };
        recog.onerror = function () {
          renderDeckCard('⚠️ Mic permission ya voice error — buttons use karein');
        };
        recog.start();
        if (btn) btn.textContent = '🔴 Mic ON';
        renderDeckCard('🎙️ Mic ON: Bolo "Next", "Save", ya "Suno"');
      } catch (e) {
        renderDeckCard('⚠️ Voice mic start nahi ho paaya');
      }
    };

    window.toggleZtWaveCam = async function () {
      const btn = document.getElementById('mfZtCamBtn');
      const vid = document.getElementById('mfZtVideo');
      if (camStream) {
        clearInterval(motionTimer);
        camStream.getTracks().forEach(function (t) { t.stop(); });
        camStream = null;
        if (vid) vid.style.display = 'none';
        if (btn) btn.textContent = '👋 Wave Cam';
        renderDeckCard('Wave Camera OFF');
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (typeof window.showToast === 'function') window.showToast('👋 Camera access is WebView me available nahi hai');
        return;
      }
      try {
        camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 160, height: 120 } });
        vid.srcObject = camStream;
        vid.style.display = 'block';
        if (btn) btn.textContent = '🟢 Cam ON';
        renderDeckCard('👋 Cam ON: Sensor ke aage haath hilaao!');

        const c = document.createElement('canvas');
        c.width = 40; c.height = 30;
        const cx = c.getContext('2d', { willReadFrequently: true });
        let prevData = null;

        motionTimer = setInterval(function () {
          if (!vid || vid.readyState < 2) return;
          cx.drawImage(vid, 0, 0, 40, 30);
          const cur = cx.getImageData(0, 0, 40, 30).data;
          if (prevData) {
            let diff = 0;
            for (let i = 0; i < cur.length; i += 4) {
              diff += Math.abs(cur[i] - prevData[i]);
            }
            const avgDiff = diff / (40 * 30);
            const now = Date.now();
            if (avgDiff > 24 && now - lastWaveAt > 1400) {
              lastWaveAt = now;
              window.ztStep(1, '👋 HAND WAVE DETECTED → NEXT!');
            }
          }
          prevData = new Uint8ClampedArray(cur);
        }, 160);
      } catch (e) {
        renderDeckCard('⚠️ Camera permission nahi mili — Auto-Pilot ya Voice try karein');
      }
    };

    renderDeckCard('⚡ Hands-Free HUD Ready');
    registerCleanup(function () {
      clearInterval(autoTimer);
      clearInterval(motionTimer);
      if (camStream) camStream.getTracks().forEach(function (t) { t.stop(); });
      if (recog) { try { recog.stop(); } catch (e) {} }
      if (window.MindFocusWisdomReels) window.MindFocusWisdomReels.stopSpeech();
    });
  };

  window.MindFocus2080 = {
    getShellOverlay: getShellOverlay,
    registerCleanup: registerCleanup,
    refreshHub: inject2080Hub
  };

  function boot() {
    inject2080Hub();
    window.addEventListener('click', function () {
      setTimeout(inject2080Hub, 180);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 260); });
  } else {
    setTimeout(boot, 260);
  }
})();
