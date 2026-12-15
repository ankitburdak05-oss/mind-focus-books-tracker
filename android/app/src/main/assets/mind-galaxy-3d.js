/**
 * ============================================================================
 * Mind Focus Books - Realistic 3D Solar System & Spaceship Flight Mode (v0.1.12)
 * Features:
 *   - Orbit View: Real Sun, Mercury, Venus, Earth + Moon, Mars, Asteroid Belt,
 *     Jupiter (+ moons), Saturn (3D Rings), Uranus, Neptune, Pinch Zoom & Search
 *   - Spaceship Flight Mode ("🚀 Fly Ship"):
 *       * Virtual Thumb Joystick (touch/mouse) + WASD/Arrows (Desktop EXE)
 *       * 🔥 BOOST Thruster (warp speed + star-streaks), 🚀 Cruise & 🛑 Brake
 *       * Cockpit HUD + Target Lock when flying close to Planets or Book Stars!
 *       * Autopilot turn toward any selected Planet when flying in 3D space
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

  function drawPlanetRingHalf(ctx, px, py, r, p, isBack) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(p.ringTilt || -0.32);
    ctx.beginPath();
    if (isBack) ctx.rect(-r * 2.6, -r * 1.2, r * 5.2, r * 1.2);
    else ctx.rect(-r * 2.6, 0, r * 5.2, r * 1.2);
    ctx.clip();

    const rings = p.kind === 'saturn'
      ? [
          { ir: 1.35, w: r * 0.24, c: 'rgba(253, 230, 138, 0.55)' },
          { ir: 1.72, w: r * 0.32, c: 'rgba(217, 179, 130, 0.65)' },
          { ir: 2.15, w: r * 0.16, c: 'rgba(254, 243, 199, 0.38)' }
        ]
      : [{ ir: 1.55, w: r * 0.12, c: 'rgba(165, 243, 252, 0.38)' }];

    rings.forEach(function (rg) {
      ctx.strokeStyle = rg.c;
      ctx.lineWidth = Math.max(1.2, rg.w);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * rg.ir, r * rg.ir * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawRealisticPlanet(ctx, px, py, r, p, sunScreenX, sunScreenY, rotPhase) {
    if (r < 1.5 || r > 1400) return;
    if (p.hasRings) drawPlanetRingHalf(ctx, px, py, r, p, true);

    ctx.save();
    if (p.atmo) {
      const ag = ctx.createRadialGradient(px, py, r * 0.85, px, py, r * 1.42);
      ag.addColorStop(0, p.atmo);
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(px, py, r * 1.42, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = p.baseColor;
    ctx.fillRect(px - r, py - r, r * 2, r * 2);

    if (p.kind === 'sun') {
      const sg = ctx.createRadialGradient(px - r * 0.2, py - r * 0.2, r * 0.1, px, py, r);
      sg.addColorStop(0, '#fffbeb');
      sg.addColorStop(0.35, '#fde047');
      sg.addColorStop(0.75, '#f97316');
      sg.addColorStop(1, '#c2410c');
      ctx.fillStyle = sg;
      ctx.fillRect(px - r, py - r, r * 2, r * 2);
    } else if (p.kind === 'earth') {
      ctx.fillStyle = '#15803d';
      const shift = ((rotPhase * 0.6) % 2) - 1;
      for (let c = 0; c < 4; c++) {
        const cx = px + ((shift + c * 0.65) % 1.8 - 0.9) * r * 1.1;
        const cy = py + Math.sin(c * 2.1) * r * 0.42;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.36, r * 0.24, c * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      ctx.fillRect(px - r, py - r, r * 2, r * 0.22);
      ctx.fillRect(px - r, py + r * 0.8, r * 2, r * 0.22);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
      ctx.beginPath();
      ctx.ellipse(px - r * 0.2, py - r * 0.25, r * 0.65, r * 0.12, 0.2, 0, Math.PI * 2);
      ctx.ellipse(px + r * 0.25, py + r * 0.3, r * 0.5, r * 0.1, -0.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'jupiter') {
      const bands = ['#d6b68a', '#9a4d24', '#ebd6b9', '#b45309', '#d6b68a', '#7c2d12'];
      bands.forEach(function (bc, bi) {
        ctx.fillStyle = bc;
        ctx.fillRect(px - r, py - r + (bi / bands.length) * r * 2, r * 2, (r * 2) / bands.length + 1);
      });
      const spotX = px + Math.sin(rotPhase * 0.7) * r * 0.55;
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.ellipse(spotX, py + r * 0.24, r * 0.26, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'saturn' || p.kind === 'venus') {
      const bands = p.kind === 'saturn'
        ? ['#fef3c7', '#d4b483', '#fde68a', '#b6915c']
        : ['#fde68a', '#eab308', '#f59e0b', '#fef08a'];
      bands.forEach(function (bc, bi) {
        ctx.fillStyle = bc;
        ctx.fillRect(px - r, py - r + (bi / bands.length) * r * 2, r * 2, (r * 2) / bands.length + 1);
      });
    } else if (p.kind === 'mars') {
      ctx.fillStyle = '#9a3412';
      ctx.beginPath();
      ctx.arc(px - r * 0.25, py + r * 0.15, r * 0.38, 0, Math.PI * 2);
      ctx.arc(px + r * 0.3, py - r * 0.2, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(px - r, py - r, r * 2, r * 0.16);
    } else if (p.kind === 'mercury' || p.kind === 'moon') {
      ctx.fillStyle = 'rgba(30, 41, 59, 0.38)';
      [[-0.3, -0.2, 0.18], [0.28, 0.24, 0.22], [-0.1, 0.42, 0.14], [0.35, -0.35, 0.12]].forEach(function (cr) {
        ctx.beginPath();
        ctx.arc(px + cr[0] * r, py + cr[1] * r, r * cr[2], 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (p.kind !== 'sun') {
      const dx = sunScreenX - px;
      const dy = sunScreenY - py;
      const len = Math.max(1, Math.hypot(dx, dy));
      const lx = px + (dx / len) * r * 0.42;
      const ly = py + (dy / len) * r * 0.42;
      const shade = ctx.createRadialGradient(lx, ly, r * 0.18, px - (dx / len) * r * 0.35, py - (dy / len) * r * 0.35, r * 1.45);
      shade.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
      shade.addColorStop(0.5, 'rgba(0, 0, 0, 0.08)');
      shade.addColorStop(1, 'rgba(2, 6, 23, 0.88)');
      ctx.fillStyle = shade;
      ctx.fillRect(px - r, py - r, r * 2, r * 2);
    }

    ctx.restore();
    if (p.hasRings) drawPlanetRingHalf(ctx, px, py, r, p, false);
  }

  window.openMindGalaxy2080 = function () {
    if (!window.MindFocus2080 || typeof window.MindFocus2080.getShellOverlay !== 'function') return;
    const stage = window.MindFocus2080.getShellOverlay('🌌 3D Solar Galaxy & Spaceship');
    if (!stage) return;

    const books = (window.state && Array.isArray(window.state.books))
      ? window.state.books.filter(function (b) { return b && !b.isDictionary; })
      : [];
    const reels = safeParse('mf_saved_reels', []).concat(safeParse('mf_user_reels', []));
    const notes = safeParse('mf_second_brain_notes', []);

    const PLANETS = [
      { id: 'sun', kind: 'sun', name: '☀️ The Sun', dist: 0, rad: 34, speed: 0, angle: 0, baseColor: '#f59e0b', atmo: 'rgba(251, 146, 60, 0.45)', fact: 'Solar Core: 15,000,000°C • Hamari Galaxy ka Energy Heart!' },
      { id: 'mercury', kind: 'mercury', name: '☿️ Mercury', dist: 58, rad: 6, speed: 0.017, angle: 0.5, baseColor: '#9ca3af', atmo: null, fact: 'Sabse chhota aur Sun ke sabse kareeb planet (88 days orbit).' },
      { id: 'venus', kind: 'venus', name: '♀️ Venus', dist: 84, rad: 9.5, speed: 0.012, angle: 2.1, baseColor: '#eab308', atmo: 'rgba(253, 224, 71, 0.25)', fact: 'Sabse chamkila aur garam planet — thick golden clouds.' },
      { id: 'earth', kind: 'earth', name: '🌍 Earth & Moon', dist: 120, rad: 12, speed: 0.009, angle: 3.9, baseColor: '#1d4ed8', atmo: 'rgba(56, 189, 248, 0.38)', hasMoon: true, fact: 'Hamari Prithvi — Oceans, Continents aur orbiting Moon ke saath!' },
      { id: 'mars', kind: 'mars', name: '♂️ Mars', dist: 158, rad: 8.5, speed: 0.007, angle: 5.1, baseColor: '#dc2626', atmo: 'rgba(248, 113, 113, 0.22)', fact: 'The Red Planet — Olympus Mons (Solar System ka sabse bada pahad).' },
      { id: 'jupiter', kind: 'jupiter', name: '♃ Jupiter', dist: 218, rad: 22, speed: 0.0042, angle: 1.2, baseColor: '#d6b68a', atmo: 'rgba(251, 191, 36, 0.2)', hasMoons: 2, fact: 'Sabse bada Gas Giant — Great Red Spot storm aur orbiting moons!' },
      { id: 'saturn', kind: 'saturn', name: '♄ Saturn', dist: 282, rad: 17, speed: 0.0031, angle: 4.4, baseColor: '#fde68a', atmo: 'rgba(253, 230, 138, 0.18)', hasRings: true, ringTilt: -0.34, fact: 'Jewel of the Solar System — Ice & Rock ki 3D Rings!' },
      { id: 'uranus', kind: 'uranus', name: '♅ Uranus', dist: 334, rad: 12, speed: 0.0022, angle: 0.9, baseColor: '#67e8f9', atmo: 'rgba(103, 232, 249, 0.25)', hasRings: true, ringTilt: 1.1, fact: 'Sideways tilted Ice Giant (-224°C).' },
      { id: 'neptune', kind: 'neptune', name: '♆ Neptune', dist: 382, rad: 11.5, speed: 0.0016, angle: 2.9, baseColor: '#2563eb', atmo: 'rgba(59, 130, 246, 0.35)', fact: 'Sabse door Supersonic Wind Blue Giant (2,100 km/h winds).' }
    ];

    const bookStars = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const totalB = books.length;
    books.forEach(function (b, i) {
      const y = totalB > 1 ? 1 - (i / (totalB - 1)) * 2 : 0;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const rad = 240 + (i % 4) * 48;
      const isDone = b.status === 'DONE';
      const isRead = b.status === 'READING';
      bookStars.push({
        type: 'Book Star',
        label: String(b.title || 'Book').slice(0, 24),
        fullTitle: String(b.title || ''),
        detail: `${b.author || 'Author'} • ${isDone ? 'Completed ✅' : (isRead ? 'Reading 📖' : b.status || 'Library')}`,
        takeaway: b.takeaway || '',
        color: isRead ? '#fbbf24' : (isDone ? '#10b981' : '#38bdf8'),
        size: isRead ? 6.5 : 4.2,
        bookIdx: window.state.books.indexOf(b),
        x: Math.cos(theta) * rAtY * rad,
        y: y * rad * 0.45,
        z: Math.sin(theta) * rAtY * rad
      });
    });

    reels.forEach(function (r, i) {
      const th = i * 1.9;
      const rad = 290 + (i % 3) * 35;
      bookStars.push({
        type: 'Shayari Nebula',
        label: String(r.quote || '').split('\n')[0].slice(0, 22),
        fullTitle: String(r.quote || '') + ' ' + String(r.book || ''),
        detail: `${r.book || 'Wisdom'} (${r.author || 'User'})`,
        takeaway: r.quote,
        color: '#f472b6',
        size: 4.0,
        reelObj: r,
        x: Math.cos(th) * rad,
        y: ((i % 5) - 2) * 35,
        z: Math.sin(th) * rad
      });
    });

    notes.slice(0, 30).forEach(function (n, i) {
      const th = i * 2.7;
      const rad = 180 + (i % 3) * 32;
      bookStars.push({
        type: '#Tag Satellite',
        label: n.tag || '#Tag',
        fullTitle: String(n.tag || '') + ' ' + String(n.bookTitle || ''),
        detail: n.bookTitle || 'Second Brain',
        takeaway: n.text || '',
        color: '#c084fc',
        size: 3.4,
        x: Math.cos(th) * rad,
        y: ((i % 4) - 1.5) * 28,
        z: Math.sin(th) * rad
      });
    });

    const asteroids = Array.from({ length: 130 }, function (_, i) {
      return {
        dist: 178 + (i % 18) * 1.4,
        angle: (i / 130) * Math.PI * 2 + Math.random() * 0.2,
        speed: 0.0052 + Math.random() * 0.001,
        sz: Math.random() * 1.6 + 0.7
      };
    });

    const bgStars = Array.from({ length: 340 }, function () {
      const tintRoll = Math.random();
      const color = tintRoll > 0.8 ? '#93c5fd' : (tintRoll > 0.6 ? '#fde68a' : '#ffffff');
      return {
        x: Math.random(), y: Math.random(),
        r: Math.random() * 1.5 + 0.3, a: Math.random() * 0.7 + 0.25, c: color
      };
    });

    stage.innerHTML = `
      <div style="display:flex;gap:6px;align-items:center;">
        <button type="button" id="mfGalModeOrbit" class="mf-2080-btn cyber" style="padding:7px 11px;font-size:11.5px;" onclick="window.setGalaxyFlightMode(false)">🌌 Orbit</button>
        <button type="button" id="mfGalModeFly" class="mf-2080-btn gold" style="padding:7px 11px;font-size:11.5px;" onclick="window.setGalaxyFlightMode(true)">🚀 Fly Ship</button>
        <input id="mfGalaxySearch" type="text" placeholder="🔍 Planet / Kitab (${books.length})..." style="flex:1;min-width:0;padding:7px 10px;border-radius:11px;border:1px solid rgba(56,189,248,0.35);background:#020617;color:#fff;font-size:11.5px;" oninput="window.searchRealGalaxy(this.value)" />
        <span id="mfGalaxyZoomLbl" style="font-size:11px;font-weight:900;color:#22d3ee;min-width:40px;text-align:right;">1.0x</span>
      </div>

      <div class="mf-2080-chips">
        <button type="button" class="mf-2080-chip active" onclick="window.focusGalaxyTarget('all', this)">🌌 Galaxy</button>
        <button type="button" class="mf-2080-chip" onclick="window.focusGalaxyTarget('sun', this)">☀️ Sun</button>
        <button type="button" class="mf-2080-chip" onclick="window.focusGalaxyTarget('earth', this)">🌍 Earth</button>
        <button type="button" class="mf-2080-chip" onclick="window.focusGalaxyTarget('mars', this)">♂️ Mars</button>
        <button type="button" class="mf-2080-chip" onclick="window.focusGalaxyTarget('jupiter', this)">♃ Jupiter</button>
        <button type="button" class="mf-2080-chip" onclick="window.focusGalaxyTarget('saturn', this)">♄ Saturn</button>
      </div>

      <div style="position:relative;border-radius:18px;overflow:hidden;border:1px solid rgba(56,189,248,0.38);background:#01040d;">
        <canvas id="mf2080GalaxyCanvas" width="380" height="400" style="width:100%;height:50dvh;display:block;touch-action:none;"></canvas>

        <!-- Orbit HUD -->
        <div id="mfOrbitHudBtns" style="position:absolute;top:10px;right:10px;display:flex;flex-direction:column;gap:6px;z-index:4;">
          <button type="button" class="mf-2080-btn cyber" style="padding:6px 10px;font-size:13px;" onclick="window.zoomGalaxy(0.32)">➕</button>
          <button type="button" class="mf-2080-btn" style="padding:6px 10px;font-size:13px;" onclick="window.zoomGalaxy(-0.32)">➖</button>
          <button type="button" class="mf-2080-btn" style="padding:6px 10px;font-size:12px;" onclick="window.focusGalaxyTarget('all')">🎯</button>
          <button type="button" class="mf-2080-btn" style="padding:6px 10px;font-size:12px;" id="mfGalaxySpinBtn" onclick="window.toggleGalaxySpin()">⏸️</button>
        </div>

        <!-- Spaceship Flight HUD (Joystick + Thrusters) -->
        <div id="mfFlightHud" style="display:none;position:absolute;inset:0;pointer-events:none;z-index:5;">
          <div style="position:absolute;top:10px;left:10px;background:rgba(2,6,23,0.72);border:1px solid rgba(34,211,238,0.4);border-radius:10px;padding:5px 9px;font-size:10.5px;color:#22d3ee;font-weight:800;">
            🚀 SPEED: <span id="mfShipSpeedVal">0.0</span> KM/S
          </div>
          <div id="mfShipProxTag" style="display:none;position:absolute;top:10px;right:10px;background:rgba(245,158,11,0.22);border:1px solid #fbbf24;border-radius:10px;padding:5px 9px;font-size:10.5px;color:#fde68a;font-weight:800;"></div>

          <!-- Virtual Left Thumb Joystick -->
          <div id="mfShipJoystick" style="pointer-events:auto;position:absolute;bottom:14px;left:14px;width:96px;height:96px;border-radius:50%;background:rgba(15,23,42,0.55);border:2px solid rgba(34,211,238,0.45);touch-action:none;display:flex;align-items:center;justify-content:center;">
            <div id="mfShipJoyKnob" style="width:38px;height:38px;border-radius:50%;background:radial-gradient(circle,#67e8f9,#0284c7);border:2px solid #fff;box-shadow:0 0 12px rgba(34,211,238,0.8);transform:translate(0,0);pointer-events:none;"></div>
          </div>

          <!-- Right Thruster Buttons -->
          <div style="pointer-events:auto;position:absolute;bottom:14px;right:14px;display:flex;flex-direction:column;gap:7px;align-items:flex-end;">
            <button type="button" id="mfShipBoostBtn" style="padding:10px 14px;border-radius:14px;border:1px solid #fbbf24;background:linear-gradient(135deg,#f97316,#eab308);color:#090d16;font-size:12px;font-weight:900;cursor:pointer;box-shadow:0 0 14px rgba(249,115,22,0.55);">🔥 BOOST</button>
            <div style="display:flex;gap:6px;">
              <button type="button" id="mfShipCruiseBtn" style="padding:7px 10px;border-radius:11px;border:1px solid rgba(34,211,238,0.5);background:rgba(6,182,212,0.22);color:#e0f2fe;font-size:11px;font-weight:800;cursor:pointer;">🚀 Fly</button>
              <button type="button" onclick="window.shipBrake()" style="padding:7px 10px;border-radius:11px;border:1px solid rgba(244,63,94,0.5);background:rgba(244,63,94,0.22);color:#fecdd3;font-size:11px;font-weight:800;cursor:pointer;">🛑 Brake</button>
            </div>
          </div>
        </div>
      </div>

      <div class="mf-2080-box" id="mf2080StarDossier">
        <div style="font-size:13px;font-weight:800;color:#fbbf24;">☀️ Real Solar &amp; Mind Galaxy (${books.length} Books)</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">Upar <strong>🚀 Fly Ship</strong> dabakar Joystick + Boost se Earth, Moon, Mars, Saturn ke rings aur apni Book Stars ke paas udein!</div>
      </div>
    `;

    const canvas = document.getElementById('mf2080GalaxyCanvas');
    const ctx = canvas.getContext('2d');
    const dossier = document.getElementById('mf2080StarDossier');

    function fitCanvas() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(320, Math.floor(rect.height * dpr));
    }
    fitCanvas();

    // Orbit state
    let rotY = 0.25, rotX = 0.58, zoom = 1.0, panX = 0, panY = 0;
    let autoOrbit = true, followPlanetId = null;
    let dragging = false, lx = 0, ly = 0, downX = 0, downY = 0, pinchDist = 0;

    // Spaceship Flight state
    let flightMode = false;
    let shipX = 0, shipY = 26, shipZ = -230;
    let shipYaw = 0, shipPitch = -0.08, shipSpeed = 0;
    let joyX = 0, joyY = 0, joyActive = false;
    let boostHeld = false, cruiseHeld = false;
    let autopilotTarget = null;
    let keysDown = {};
    let lastNearestId = null;

    let selectedStar = null, searchQuery = '', simTime = 0, rafId = 0, hitItems = [];

    function updateZoomLabel() {
      const lbl = document.getElementById('mfGalaxyZoomLbl');
      if (lbl) lbl.textContent = flightMode ? 'SHIP' : zoom.toFixed(1) + 'x';
    }

    function showPlanetInfo(p) {
      dossier.innerHTML = `
        <div style="font-size:11px;font-weight:800;color:#fbbf24;text-transform:uppercase;">🪐 REAL PLANET TELEMETRY</div>
        <div style="font-size:16px;font-weight:900;color:#fff;margin-top:2px;">${esc(p.name)}</div>
        <div style="font-size:12.5px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${esc(p.fact)}</div>
      `;
    }

    function showStarInfo(s) {
      let actionBtn = '';
      if (typeof s.bookIdx === 'number' && s.bookIdx >= 0) {
        actionBtn = `<button type="button" class="mf-2080-btn gold" style="margin-top:8px;" onclick="window.close2080Modal(); window.openBookDetailViewByIndex && window.openBookDetailViewByIndex(${s.bookIdx});">📖 Open Book</button>`;
      } else if (s.reelObj) {
        actionBtn = `<button type="button" class="mf-2080-btn cyber" style="margin-top:8px;" onclick="window.close2080Modal(); window.openWisdomReelsFeed && window.openWisdomReelsFeed('saved');">🎬 Open in Reels</button>`;
      }
      dossier.innerHTML = `
        <div style="font-size:11px;font-weight:800;color:${s.color};text-transform:uppercase;">★ ${esc(s.type)}</div>
        <div style="font-size:15.5px;font-weight:900;color:#fff;margin-top:2px;">${esc(s.label)}</div>
        <div style="font-size:12px;color:#94a3b8;margin-top:2px;">${esc(s.detail)}</div>
        ${s.takeaway ? `<div style="font-size:12.5px;color:#e2e8f0;margin-top:7px;padding-left:8px;border-left:2px solid ${s.color};white-space:pre-line;">${esc(s.takeaway.slice(0, 180))}</div>` : ''}
        ${actionBtn}
      `;
    }

    window.setGalaxyFlightMode = function (on) {
      flightMode = !!on;
      const oBtns = document.getElementById('mfOrbitHudBtns');
      const fHud = document.getElementById('mfFlightHud');
      const mO = document.getElementById('mfGalModeOrbit');
      const mF = document.getElementById('mfGalModeFly');
      if (oBtns) oBtns.style.display = flightMode ? 'none' : 'flex';
      if (fHud) fHud.style.display = flightMode ? 'block' : 'none';
      if (mO) mO.className = flightMode ? 'mf-2080-btn' : 'mf-2080-btn cyber';
      if (mF) mF.className = flightMode ? 'mf-2080-btn cyber' : 'mf-2080-btn gold';

      if (flightMode) {
        shipX = 0; shipY = 26; shipZ = -230;
        shipYaw = 0; shipPitch = -0.08; shipSpeed = 0.8;
        autopilotTarget = null;
        followPlanetId = null;
      }
      updateZoomLabel();
    };

    window.shipBrake = function () {
      shipSpeed = 0;
      boostHeld = false;
      cruiseHeld = false;
      autopilotTarget = null;
    };

    window.zoomGalaxy = function (delta) {
      zoom = Math.max(0.35, Math.min(4.0, zoom + delta));
      updateZoomLabel();
    };

    window.toggleGalaxySpin = function () {
      autoOrbit = !autoOrbit;
      const sb = document.getElementById('mfGalaxySpinBtn');
      if (sb) sb.textContent = autoOrbit ? '⏸️' : '▶️';
    };

    window.focusGalaxyTarget = function (targetId, btnEl) {
      if (btnEl) {
        stage.querySelectorAll('.mf-2080-chip').forEach(function (c) { c.classList.remove('active'); });
        btnEl.classList.add('active');
      }
      if (flightMode) {
        if (targetId === 'all') {
          window.setGalaxyFlightMode(false);
          return;
        }
        const p = PLANETS.find(function (pl) { return pl.id === targetId; });
        if (p) {
          autopilotTarget = p;
          shipSpeed = 2.6;
          showPlanetInfo(p);
        }
        return;
      }

      if (targetId === 'all') {
        followPlanetId = null; selectedStar = null; zoom = 1.0; panX = 0; panY = 0; rotX = 0.58;
        updateZoomLabel();
        return;
      }
      const p = PLANETS.find(function (pl) { return pl.id === targetId; });
      if (p) {
        followPlanetId = p.id;
        zoom = p.id === 'sun' ? 1.85 : (p.id === 'earth' ? 2.4 : 2.1);
        updateZoomLabel();
        showPlanetInfo(p);
      }
    };

    window.searchRealGalaxy = function (q) {
      searchQuery = String(q || '').trim().toLowerCase();
      if (!searchQuery) return;
      const pMatch = PLANETS.find(function (p) { return p.name.toLowerCase().includes(searchQuery) || p.id.includes(searchQuery); });
      if (pMatch) {
        window.focusGalaxyTarget(pMatch.id);
        return;
      }
      const sMatch = bookStars.find(function (s) { return (s.fullTitle || s.label || '').toLowerCase().includes(searchQuery); });
      if (sMatch) {
        if (flightMode) {
          autopilotTarget = { wx: sMatch.x, wy: sMatch.y, wz: sMatch.z, rad: 12 };
          shipSpeed = 2.8;
        } else {
          followPlanetId = null;
          zoom = Math.max(zoom, 1.6);
          updateZoomLabel();
        }
        selectedStar = sMatch;
        showStarInfo(sMatch);
      }
    };

    // Projection for Orbit Mode
    function projectOrbit3D(x, y, z, w, h, fov, cosY, sinY, cosX, sinX) {
      const x1 = x * cosY - z * sinY;
      const z1 = z * cosY + x * sinY;
      const y2 = y * cosX - z1 * sinX;
      const z2 = z1 * cosX + y * sinX;
      const scale = (fov / (fov + z2 + 460)) * zoom;
      return { sx: w / 2 + panX + x1 * scale, sy: h / 2 + panY + y2 * scale, scale: scale, z: z2 };
    }

    // Projection for Spaceship First-Person Flight Mode
    function projectShip3D(wx, wy, wz, w, h, fov, cosY, sinY, cosX, sinX) {
      const dx = wx - shipX;
      const dy = wy - shipY;
      const dz = wz - shipZ;
      // Rotate by -shipYaw around Y, then -shipPitch around X
      const x1 = dx * cosY - dz * sinY;
      const z1 = dz * cosY + dx * sinY;
      const y2 = dy * cosX - z1 * sinX;
      const z2 = z1 * cosX + dy * sinX;
      if (z2 <= 8) return { visible: false, z: z2, sx: -999, sy: -999, scale: 0 };
      const scale = fov / z2;
      return { visible: true, sx: w / 2 + x1 * scale, sy: h / 2 - y2 * scale, scale: scale, z: z2 };
    }

    function updateShipPhysics() {
      // Steering from virtual joystick or keyboard
      let steerYaw = joyActive ? joyX : 0;
      let steerPitch = joyActive ? -joyY : 0;
      if (keysDown.ArrowLeft || keysDown.KeyA) steerYaw -= 0.9;
      if (keysDown.ArrowRight || keysDown.KeyD) steerYaw += 0.9;
      if (keysDown.ArrowUp || keysDown.KeyW) steerPitch += 0.8;
      if (keysDown.ArrowDown || keysDown.KeyS) steerPitch -= 0.8;

      if (Math.abs(steerYaw) > 0.05 || Math.abs(steerPitch) > 0.05) {
        autopilotTarget = null;
        shipYaw += steerYaw * 0.04;
        shipPitch = Math.max(-1.1, Math.min(1.1, shipPitch + steerPitch * 0.032));
      } else if (autopilotTarget) {
        const tx = (autopilotTarget.wx || 0) - shipX;
        const ty = (autopilotTarget.wy || 0) - shipY;
        const tz = (autopilotTarget.wz || 0) - shipZ;
        const dist = Math.hypot(tx, ty, tz);
        const targetYaw = Math.atan2(tx, tz);
        const targetPitch = Math.atan2(ty, Math.max(1, Math.hypot(tx, tz)));
        let dyaw = targetYaw - shipYaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw < -Math.PI) dyaw += Math.PI * 2;
        shipYaw += dyaw * 0.08;
        shipPitch += (targetPitch - shipPitch) * 0.08;
        if (dist < (autopilotTarget.rad || 15) + 46) {
          shipSpeed *= 0.7;
          if (dist < (autopilotTarget.rad || 15) + 32) {
            shipSpeed = 0;
            autopilotTarget = null;
          }
        }
      }

      if (boostHeld || keysDown.ShiftLeft || keysDown.Space) {
        shipSpeed = Math.min(8.5, shipSpeed + 0.25);
      } else if (cruiseHeld) {
        shipSpeed = Math.min(2.6, Math.max(shipSpeed, 2.0));
      } else if (!autopilotTarget) {
        shipSpeed *= 0.96;
      }

      const fwdX = Math.sin(shipYaw) * Math.cos(shipPitch);
      const fwdY = Math.sin(shipPitch);
      const fwdZ = Math.cos(shipYaw) * Math.cos(shipPitch);
      shipX += fwdX * shipSpeed;
      shipY += fwdY * shipSpeed;
      shipZ += fwdZ * shipSpeed;

      const spEl = document.getElementById('mfShipSpeedVal');
      if (spEl) spEl.textContent = shipSpeed.toFixed(1);
    }

    function drawCockpitOverlay(w, h) {
      ctx.save();
      // Reticle crosshair
      ctx.strokeStyle = boostHeld ? 'rgba(251, 191, 36, 0.75)' : 'rgba(34, 211, 238, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 18, 0, Math.PI * 2);
      ctx.moveTo(w / 2 - 28, h / 2); ctx.lineTo(w / 2 - 12, h / 2);
      ctx.moveTo(w / 2 + 12, h / 2); ctx.lineTo(w / 2 + 28, h / 2);
      ctx.moveTo(w / 2, h / 2 - 28); ctx.lineTo(w / 2, h / 2 - 12);
      ctx.moveTo(w / 2, h / 2 + 12); ctx.lineTo(w / 2, h / 2 + 28);
      ctx.stroke();

      // Subtle ship wing nose struts at bottom center
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h); ctx.lineTo(w * 0.36, h - 42); ctx.lineTo(w * 0.64, h - 42); ctx.lineTo(w * 0.84, h);
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      simTime += 0.016;

      ctx.fillStyle = '#01040d';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(-0.42);
      const mw = ctx.createLinearGradient(0, -h * 0.25, 0, h * 0.25);
      mw.addColorStop(0, 'rgba(0,0,0,0)');
      mw.addColorStop(0.5, 'rgba(56, 189, 248, 0.09)');
      mw.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mw;
      ctx.fillRect(-w, -h * 0.25, w * 2, h * 0.5);
      ctx.restore();

      // Background stars + warp streaks when boosting
      bgStars.forEach(function (st) {
        const sx = st.x * w, sy = st.y * h;
        ctx.fillStyle = st.c;
        ctx.globalAlpha = st.a * (0.65 + 0.35 * Math.sin(simTime * 2 + st.x * 40));
        if (flightMode && shipSpeed > 3.2) {
          const dx = sx - w / 2, dy = sy - h / 2;
          const len = Math.max(1, Math.hypot(dx, dy));
          ctx.strokeStyle = st.c;
          ctx.lineWidth = st.r;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + (dx / len) * shipSpeed * 3.5, sy + (dy / len) * shipSpeed * 3.5);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;

      if (flightMode) {
        updateShipPhysics();
      } else if (autoOrbit && !dragging) {
        rotY += 0.0018;
      }

      PLANETS.forEach(function (p) {
        if (autoOrbit) p.angle += p.speed;
        p.wx = Math.cos(p.angle) * p.dist;
        p.wy = 0;
        p.wz = Math.sin(p.angle) * p.dist;
      });

      const cosY = flightMode ? Math.cos(-shipYaw) : Math.cos(rotY);
      const sinY = flightMode ? Math.sin(-shipYaw) : Math.sin(rotY);
      const cosX = flightMode ? Math.cos(-shipPitch) : Math.cos(rotX);
      const sinX = flightMode ? Math.sin(-shipPitch) : Math.sin(rotX);
      const fov = Math.min(w, h) * (flightMode ? 0.92 : 1.1);

      if (!flightMode) {
        if (followPlanetId) {
          const fp = PLANETS.find(function (p) { return p.id === followPlanetId; });
          if (fp) {
            const x1 = fp.wx * cosY - fp.wz * sinY;
            const z1 = fp.wz * cosY + fp.wx * sinY;
            const y2 = fp.wy * cosX - z1 * sinX;
            const z2 = z1 * cosX + fp.wy * sinX;
            const sc = (fov / (fov + z2 + 460)) * zoom;
            panX += (-x1 * sc - panX) * 0.14;
            panY += (-y2 * sc - panY) * 0.14;
          }
        } else {
          panX += (0 - panX) * 0.12;
          panY += (0 - panY) * 0.12;
        }
      }

      function proj(x, y, z) {
        return flightMode
          ? projectShip3D(x, y, z, w, h, fov, cosY, sinY, cosX, sinX)
          : Object.assign({ visible: true }, projectOrbit3D(x, y, z, w, h, fov, cosY, sinY, cosX, sinX));
      }

      // Draw Orbits
      PLANETS.forEach(function (p) {
        if (p.dist <= 0) return;
        ctx.strokeStyle = p.id === 'earth' ? 'rgba(56, 189, 248, 0.28)' : 'rgba(148, 163, 184, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        let started = false;
        for (let a = 0; a <= Math.PI * 2 + 0.12; a += 0.14) {
          const pt = proj(Math.cos(a) * p.dist, 0, Math.sin(a) * p.dist);
          if (!pt.visible || pt.sx < -400 || pt.sx > w + 400) { started = false; continue; }
          if (!started) { ctx.moveTo(pt.sx, pt.sy); started = true; }
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
      });

      // Draw Asteroid Belt
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      asteroids.forEach(function (ast) {
        if (autoOrbit) ast.angle += ast.speed;
        const pt = proj(Math.cos(ast.angle) * ast.dist, 0, Math.sin(ast.angle) * ast.dist);
        if (pt.visible && pt.scale > 0) {
          ctx.fillRect(pt.sx, pt.sy, ast.sz * Math.min(3, pt.scale), ast.sz * Math.min(3, pt.scale));
        }
      });

      const sunPt = proj(0, 0, 0);
      const renderQueue = [];
      hitItems = [];

      let nearestBody = null, nearestDist = 55;

      PLANETS.forEach(function (p) {
        if (flightMode) {
          const dShip = Math.hypot(p.wx - shipX, p.wy - shipY, p.wz - shipZ);
          if (dShip < nearestDist + p.rad) { nearestDist = dShip; nearestBody = { kind: 'planet', obj: p }; }
        }
        const pt = proj(p.wx, p.wy, p.wz);
        if (pt.visible) renderQueue.push({ type: 'planet', p: p, pt: pt, z: pt.z });

        if (p.hasMoon) {
          const ma = simTime * 2.4;
          const mPt = proj(p.wx + Math.cos(ma) * 21, Math.sin(ma) * 4, p.wz + Math.sin(ma) * 21);
          if (mPt.visible) {
            renderQueue.push({
              type: 'planet',
              p: { id: 'moon', kind: 'moon', name: '🌙 Moon', rad: 3.8, baseColor: '#cbd5e1', fact: 'Prithvi ka natural satellite — Chandrama!' },
              pt: mPt, z: mPt.z
            });
          }
        }

        if (p.hasMoons) {
          for (let mi = 0; mi < p.hasMoons; mi++) {
            const ma = simTime * (1.8 + mi * 0.9) + mi * 3;
            const mDist = 30 + mi * 10;
            const mPt = proj(p.wx + Math.cos(ma) * mDist, 0, p.wz + Math.sin(ma) * mDist);
            if (mPt.visible) {
              renderQueue.push({
                type: 'planet',
                p: { id: 'jmoon_' + mi, kind: 'mercury', name: mi === 0 ? 'Io' : 'Europa', rad: 2.6, baseColor: mi === 0 ? '#fde047' : '#e2e8f0', fact: 'Jupiter Galilean Moon!' },
                pt: mPt, z: mPt.z
              });
            }
          }
        }
      });

      bookStars.forEach(function (s) {
        if (flightMode) {
          const dShip = Math.hypot(s.x - shipX, s.y - shipY, s.z - shipZ);
          if (dShip < 38 && dShip < nearestDist) { nearestDist = dShip; nearestBody = { kind: 'star', obj: s }; }
        }
        const pt = proj(s.x, s.y, s.z);
        if (pt.visible) renderQueue.push({ type: 'star', s: s, pt: pt, z: pt.z });
      });

      renderQueue.sort(function (a, b) { return b.z - a.z; });

      renderQueue.forEach(function (item) {
        if (item.pt.scale <= 0.05) return;
        if (item.type === 'planet') {
          const pr = Math.max(2, item.p.rad * item.pt.scale);
          drawRealisticPlanet(ctx, item.pt.sx, item.pt.sy, pr, item.p, sunPt.sx, sunPt.sy, simTime);
          if (flightMode || zoom >= 1.2 || ['sun', 'earth', 'jupiter', 'saturn'].includes(item.p.id)) {
            ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
            ctx.font = 'bold 10px system-ui';
            ctx.fillText(item.p.name.replace(/^[^\w]+/, '').trim(), item.pt.sx + pr + 4, item.pt.sy + 3);
          }
          hitItems.push({ kind: 'planet', obj: item.p, sx: item.pt.sx, sy: item.pt.sy, r: pr + 14 });
        } else {
          const s = item.s;
          const isMatched = searchQuery && (s.fullTitle || s.label || '').toLowerCase().includes(searchQuery);
          const isSel = selectedStar === s || isMatched;
          const rad = Math.max(2, s.size * Math.min(2.6, item.pt.scale));
          ctx.save();
          ctx.globalAlpha = searchQuery && !isMatched ? 0.22 : Math.max(0.35, Math.min(1, item.pt.scale * 1.1));
          ctx.fillStyle = s.color;
          ctx.shadowColor = s.color;
          ctx.shadowBlur = isSel ? 20 : 8;
          ctx.beginPath();
          ctx.arc(item.pt.sx, item.pt.sy, rad, 0, Math.PI * 2);
          ctx.fill();
          if (isSel || item.pt.scale > (flightMode ? 0.9 : 1.25)) {
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#ffffff';
            ctx.font = `${isSel ? 'bold 12px' : '10px'} system-ui`;
            ctx.fillText(s.label, item.pt.sx + rad + 4, item.pt.sy + 3);
          }
          ctx.restore();
          hitItems.push({ kind: 'star', obj: s, sx: item.pt.sx, sy: item.pt.sy, r: rad + 18 });
        }
      });

      if (flightMode) {
        drawCockpitOverlay(w, h);
        const proxTag = document.getElementById('mfShipProxTag');
        if (nearestBody) {
          const nid = nearestBody.kind === 'planet' ? nearestBody.obj.id : nearestBody.obj.label;
          if (proxTag) {
            proxTag.style.display = 'block';
            proxTag.textContent = '🎯 NEAR: ' + (nearestBody.kind === 'planet' ? nearestBody.obj.name : nearestBody.obj.label);
          }
          if (lastNearestId !== nid) {
            lastNearestId = nid;
            if (nearestBody.kind === 'planet') showPlanetInfo(nearestBody.obj);
            else showStarInfo(nearestBody.obj);
          }
        } else {
          if (proxTag) proxTag.style.display = 'none';
          lastNearestId = null;
        }
      }

      rafId = requestAnimationFrame(draw);
    }

    // Virtual Joystick Event Handling
    const joyEl = document.getElementById('mfShipJoystick');
    const knobEl = document.getElementById('mfShipJoyKnob');
    function updateJoy(clientX, clientY) {
      if (!joyEl || !knobEl) return;
      const r = joyEl.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const maxR = r.width / 2 - 14;
      let dx = clientX - cx, dy = clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      joyX = dx / maxR;
      joyY = dy / maxR;
      knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    function resetJoy() {
      joyActive = false; joyX = 0; joyY = 0;
      if (knobEl) knobEl.style.transform = 'translate(0, 0)';
    }
    if (joyEl) {
      joyEl.addEventListener('pointerdown', function (e) { joyActive = true; updateJoy(e.clientX, e.clientY); });
      window.addEventListener('pointermove', function (e) { if (joyActive) updateJoy(e.clientX, e.clientY); });
      window.addEventListener('pointerup', resetJoy);
    }

    const boostBtn = document.getElementById('mfShipBoostBtn');
    const cruiseBtn = document.getElementById('mfShipCruiseBtn');
    if (boostBtn) {
      boostBtn.addEventListener('pointerdown', function () { boostHeld = true; });
      window.addEventListener('pointerup', function () { boostHeld = false; });
    }
    if (cruiseBtn) {
      cruiseBtn.addEventListener('click', function () {
        cruiseHeld = !cruiseHeld;
        cruiseBtn.style.background = cruiseHeld ? 'rgba(34,211,238,0.55)' : 'rgba(6,182,212,0.22)';
      });
    }

    function onKeyDown(e) { keysDown[e.code] = true; }
    function onKeyUp(e) { keysDown[e.code] = false; }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    function pickAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const cx = (clientX - rect.left) * (canvas.width / rect.width);
      const cy = (clientY - rect.top) * (canvas.height / rect.height);
      for (let i = hitItems.length - 1; i >= 0; i--) {
        const it = hitItems[i];
        if (Math.hypot(it.sx - cx, it.sy - cy) <= it.r) {
          if (it.kind === 'planet') {
            selectedStar = null;
            if (!flightMode) followPlanetId = it.obj.id;
            showPlanetInfo(it.obj);
          } else {
            followPlanetId = null;
            selectedStar = it.obj;
            showStarInfo(it.obj);
          }
          return;
        }
      }
    }

    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (!flightMode) window.zoomGalaxy(e.deltaY < 0 ? 0.22 : -0.22);
    }, { passive: false });

    canvas.addEventListener('touchstart', function (e) {
      if (!flightMode && e.touches.length === 2) {
        dragging = false;
        pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    canvas.addEventListener('touchmove', function (e) {
      if (!flightMode && e.touches.length === 2) {
        e.preventDefault();
        const nd = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (pinchDist > 0) {
          zoom = Math.max(0.35, Math.min(4.0, zoom * (nd / pinchDist)));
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
      if (flightMode) {
        shipYaw += (e.clientX - lx) * 0.005;
        shipPitch = Math.max(-1.1, Math.min(1.1, shipPitch - (e.clientY - ly) * 0.005));
      } else {
        rotY += (e.clientX - lx) * 0.007;
        rotX = Math.max(-1.3, Math.min(1.3, rotX + (e.clientY - ly) * 0.007));
      }
      lx = e.clientX; ly = e.clientY;
    });
    canvas.addEventListener('pointerup', function (e) {
      if (dragging && Math.hypot(e.clientX - downX, e.clientY - downY) < 8) pickAt(e.clientX, e.clientY);
      dragging = false;
    });

    draw();
    window.MindFocus2080.registerCleanup(function () {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', resetJoy);
    });
  };
})();
