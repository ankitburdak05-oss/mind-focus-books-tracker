/**
 * ============================================================================
 * Mind Focus Books - Year 2080 Neural Lab (Features 5-8) (v0.1.07)
 * Standalone modular features triggered from 2080 Hub inside Progress/Profile:
 *   5. 2080 "Holo-Reel" Particle Cinema Studio (Matrix / Starfield / Rain / Pulse)
 *   6. "Zinda Author Simulator" (Jaun Elia, Krishna, Bailey, Clear, Housel)
 *   7. Biometric "Mind DNA & Archetype Scanner" (Rotating 3D DNA + Cyber ID PNG)
 *   8. "Neural Antidote Scanner" (Diagnostic Sliders -> Exact Book + Shayari Cure)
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

  function getShellOverlay(titleHtml) {
    if (window.MindFocus2080 && typeof window.MindFocus2080.getShellOverlay === 'function') {
      return window.MindFocus2080.getShellOverlay(titleHtml);
    }
    return null;
  }

  function registerCleanup(fn) {
    if (window.MindFocus2080 && typeof window.MindFocus2080.registerCleanup === 'function') {
      window.MindFocus2080.registerCleanup(fn);
    }
  }

  function shareOrDownloadCanvas(canvas, fileName, title) {
    canvas.toBlob(async function (blob) {
      if (!blob) return;
      try {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: title });
          return;
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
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
          <div class="mf-smart-modal-card" onclick="event.stopPropagation()" style="max-width:390px;">
            <div class="mf-smart-modal-head">
              <div class="mf-smart-modal-title">🪩 2080 Holo Snapshot Taiyaar!</div>
              <button type="button" class="mf-smart-close-btn" onclick="document.getElementById('mfPngPreviewOverlay').style.display='none'">&times;</button>
            </div>
            <div class="mf-smart-body" style="align-items:center; text-align:center;">
              <img src="${dataUrl}" alt="${esc(title)}" style="width:100%; max-height:60vh; object-fit:contain; border-radius:12px;" />
              <div style="font-size:12px; color:#fde68a; font-weight:700;">👇 Image ko 2 sec Hold karke Save karein!</div>
            </div>
          </div>
        `;
        piv.style.display = 'flex';
      }
    }, 'image/png');
  }

  /* ==========================================================================
     FEATURE 5: 2080 "HOLO-REEL" PARTICLE CINEMA STUDIO
     ========================================================================== */
  window.openHoloReel2080 = function (initialReel) {
    const stage = getShellOverlay('🪩 2080 Holo-Reel Particle Cinema');
    if (!stage) return;

    const pool = [].concat(
      safeParse('mf_user_reels', []),
      safeParse('mf_saved_reels', []),
      (window.MindFocusWisdomReels && window.MindFocusWisdomReels.CURATED_REELS) || []
    );

    let activeReel = initialReel || pool[0] || {
      quote: 'ख़ामोशी भी एक जवाब होती है,\nहर बात लफ़्ज़ों में कही जाए ज़रूरी तो नहीं।',
      book: '2080 Neural Shayari',
      author: 'Jaun Soul'
    };
    let fxMode = 'sparks'; // sparks | starfield | rain | pulse
    let revealTime = 0;
    let rafId = 0;

    stage.innerHTML = `
      <div class="mf-2080-chips">
        <button type="button" class="mf-2080-chip active" onclick="window.setHoloFx('sparks', this)">✨ Golden Matrix</button>
        <button type="button" class="mf-2080-chip" onclick="window.setHoloFx('starfield', this)">🌌 Warp Starfield</button>
        <button type="button" class="mf-2080-chip" onclick="window.setHoloFx('rain', this)">🌧️ Neon Rain</button>
        <button type="button" class="mf-2080-chip" onclick="window.setHoloFx('pulse', this)">💓 Sonic Pulse</button>
      </div>

      <div style="border-radius:18px;overflow:hidden;border:1px solid rgba(56,189,248,0.35);background:#020617;">
        <canvas id="mfHoloCanvas" width="380" height="440" style="width:100%;height:50dvh;display:block;"></canvas>
      </div>

      <div class="mf-2080-box">
        <label style="font-size:11.5px;font-weight:800;color:#22d3ee;display:block;margin-bottom:5px;">✍️ Holo Text Badlein (Ya Neeche Se Pick Karein):</label>
        <textarea id="mfHoloTextInp" style="width:100%;min-height:60px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(2,6,23,0.7);color:#fff;padding:8px;font-size:12.5px;box-sizing:border-box;" oninput="window.setHoloCustomText(this.value)">${esc(activeReel.quote)}</textarea>
        <div style="display:flex;gap:8px;margin-top:9px;">
          <button type="button" class="mf-2080-btn" style="flex:1;" onclick="window.nextHoloPreset()">🔀 Next Reel</button>
          <button type="button" class="mf-2080-btn" style="flex:1;" onclick="window.replayHoloAnim()">▶ Replay VFX</button>
          <button type="button" class="mf-2080-btn gold" style="flex:1.2;" onclick="window.snapHoloPng()">📸 HD Card</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('mfHoloCanvas');
    const ctx = canvas.getContext('2d');
    let poolIdx = 0;

    // Particles pool
    const particles = Array.from({ length: 75 }, function () {
      return {
        x: Math.random(),
        y: Math.random(),
        z: Math.random(),
        vx: (Math.random() - 0.5) * 0.002,
        vy: Math.random() * 0.004 + 0.0015,
        sz: Math.random() * 2.5 + 1
      };
    });

    function wrapLines(text, maxW) {
      const paras = String(text || '').split('\n');
      const lines = [];
      paras.forEach(function (para) {
        const words = para.trim().split(/\s+/);
        let ln = '';
        words.forEach(function (w) {
          const test = ln ? ln + ' ' + w : w;
          if (ctx.measureText(test).width > maxW && ln) {
            lines.push(ln);
            ln = w;
          } else ln = test;
        });
        if (ln) lines.push(ln);
      });
      return lines;
    }

    function drawFrame() {
      const w = canvas.width, h = canvas.height;
      revealTime += 0.03;

      ctx.fillStyle = fxMode === 'rain' ? '#040a16' : (fxMode === 'pulse' ? '#120518' : '#030612');
      ctx.fillRect(0, 0, w, h);

      // Background VFX Engine
      ctx.save();
      if (fxMode === 'sparks') {
        particles.forEach(function (p) {
          p.y -= p.vy;
          p.x += Math.sin(revealTime + p.z * 10) * 0.001;
          if (p.y < 0) { p.y = 1; p.x = Math.random(); }
          ctx.fillStyle = `rgba(251, 191, 36, ${0.25 + p.z * 0.7})`;
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, p.sz, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (fxMode === 'starfield') {
        particles.forEach(function (p) {
          p.z -= 0.012;
          if (p.z <= 0.05) { p.z = 1; p.x = Math.random(); p.y = Math.random(); }
          const sx = w / 2 + ((p.x - 0.5) / p.z) * w * 0.45;
          const sy = h / 2 + ((p.y - 0.5) / p.z) * h * 0.45;
          const r = (1 - p.z) * 3.2;
          ctx.fillStyle = `rgba(56, 189, 248, ${1 - p.z})`;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.5, r), 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (fxMode === 'rain') {
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
        ctx.lineWidth = 1.4;
        particles.forEach(function (p) {
          p.y += p.vy * 3.2;
          if (p.y > 1) { p.y = 0; p.x = Math.random(); }
          ctx.beginPath();
          ctx.moveTo(p.x * w, p.y * h);
          ctx.lineTo(p.x * w - 2, p.y * h + 14);
          ctx.stroke();
        });
      } else {
        for (let r = 0; r < 4; r++) {
          const prog = ((revealTime * 0.4 + r * 0.25) % 1);
          ctx.strokeStyle = `rgba(236, 72, 153, ${1 - prog})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, prog * w * 0.55, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Kinetic Word Reveal
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText('HOLO-REEL 2080', w / 2, 42);

      ctx.font = 'bold 20px system-ui, sans-serif';
      const lines = wrapLines(`“${activeReel.quote || ''}”`, w - 48);
      const totalH = lines.length * 29;
      let y = Math.max(90, (h - totalH) / 2);

      lines.forEach(function (ln, li) {
        const alpha = Math.max(0, Math.min(1, (revealTime - li * 0.45) * 1.4));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = fxMode === 'pulse' ? '#ec4899' : '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.fillText(ln, w / 2, y);
        y += 29;
      });

      ctx.globalAlpha = Math.max(0.25, Math.min(1, revealTime - 0.6));
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(`📖 ${String(activeReel.book || 'Mind Focus').slice(0, 28)} • ${activeReel.author || ''}`, w / 2, h - 28);
      ctx.restore();

      rafId = requestAnimationFrame(drawFrame);
    }

    window.setHoloFx = function (mode, el) {
      fxMode = mode;
      stage.querySelectorAll('.mf-2080-chip').forEach(function (c) { c.classList.remove('active'); });
      if (el) el.classList.add('active');
    };

    window.setHoloCustomText = function (txt) {
      activeReel = Object.assign({}, activeReel, { quote: txt });
    };

    window.nextHoloPreset = function () {
      if (!pool.length) return;
      poolIdx = (poolIdx + 1) % pool.length;
      activeReel = pool[poolIdx];
      revealTime = 0;
      const ta = document.getElementById('mfHoloTextInp');
      if (ta) ta.value = activeReel.quote || '';
    };

    window.replayHoloAnim = function () { revealTime = 0; };
    window.snapHoloPng = function () { shareOrDownloadCanvas(canvas, 'MindFocus_Holo2080.png', 'Holo Reel 2080'); };

    drawFrame();
    registerCleanup(function () { cancelAnimationFrame(rafId); });
  };

  /* ==========================================================================
     FEATURE 6: "ZINDA AUTHOR SIMULATOR" (JAUN ELIA / KRISHNA / BAILEY / CLEAR / HOUSEL)
     ========================================================================== */
  window.openAuthorSim2080 = function () {
    const stage = getShellOverlay('🤖 2080 Zinda Author Simulator');
    if (!stage) return;

    const PERSONAS = [
      {
        id: 'jaun',
        name: '🥀 Jaun Elia',
        book: 'Shayad / Ek Ajab Ghazab Shayar',
        greeting: 'Aadaab Ankit! Zindagi, tanhayi, ishq ya bechaini — jo dil me dard hai seedha poocho. Lafzon se marham rakhte hain.',
        replies: [
          { keys: ['udaas', 'sad', 'dard', 'dil', 'akela', 'pyar', 'breakup', 'love'], ans: 'Suno aziz:\n"बहुत नज़दीक आती जा रही हो,\nबिछड़ने का इरादा कर लिया क्या?"\n\nDard ko chhupao mat — use kagaz par utaro ya shaant baith kar mehsoos karo. Jo chala gaya wo sabak tha, jo bacha hai wo tumhara kirdar hai.' },
          { keys: ['time', 'waqt', 'focus', 'kaam', 'neend'], ans: 'Waqt kisi ka intezaar nahi karta dost.\n"एक ही हादसा तो है और वो ये कि आज तक,\nबात नहीं कही गई बात नहीं सुनी गई।"\n\nApne aap se sach bolo aur aaj ke 30 minute sirf apne kaam aur kitab ko do.' }
        ],
        fallback: 'Zindagi me bheed se zyada apni khudari aur khamoshi zaroori hoti hai. Ek sher yaad rakhna:\n"मैं भी बहुत अजीब हूँ इतना अजीब हूँ कि बस,\nख़ुद को तबाह कर लिया और मलाल भी नहीं।"\n\nKhud par bharosa rakho aur phir se shuru karo!'
      },
      {
        id: 'krishna',
        name: '🕉️ Shri Krishna',
        book: 'Bhagavad Gita',
        greeting: 'Shant ho jao Parth! Chinta, confusion ya kartavya — jo uljhan mann ko ghere hue hai, wo batao.',
        replies: [
          { keys: ['darr', 'fear', 'overthink', 'tension', 'stress', 'future', 'result'], ans: 'Parth! Jab tum phal ki chinta me ulajhte ho tabhi mann bhatakta hai.\n\n"कर्मण्येवाधिकारस्ते मा फलेषु कदाचन" — Tumhara adhikar sirf aaj ke karm par hai. Agle 20 minute bina natije soche apna kartavya poora karo!' },
          { keys: ['lazy', 'mann', 'focus', 'mobile', 'habit'], ans: 'Mann chanchal hai, par abhyas (daily practice) aur vairagya (distraction se doori) se wo kaabu me aata hai. Har roz thoda-thoda dhyan hi tufan ko shant karta hai.' }
        ],
        fallback: 'Sthitaprajna bano — na sukh me ahamkar, na dukh me haar. Apna dhyan vartaman pal aur aaj ke target par tikao!'
      },
      {
        id: 'bailey',
        name: '🎯 Chris Bailey',
        book: 'Hyperfocus',
        greeting: 'Hey Ankit! Hyperfocus neural core online. Dhyan bhatak raha hai ya phone ki lat pareshan kar rahi hai? Poocho!',
        replies: [
          { keys: ['phone', 'insta', 'reels', 'distract', 'focus', 'attention'], ans: 'Tumhare "Attention Space" me sirf limited RAM hoti hai! Jab tum har 5 min me phone dekhte ho, to "Attention Residue" dimaag ko slow kar deta hai.\n\nProtocol:\n1. Phone doosre kamre me rakho\n2. Sirf 1 intention chuno ("20 pages padhna")\n3. Timer ON karo!' },
          { keys: ['creative', 'idea', 'thak', 'tired'], ans: 'Har waqt Hyperfocus mat karo — kabhi "Scatterfocus" me jao: bina phone ke 15 min walk par niklo, naye ideas khud dimaag me pop honge!' }
        ],
        fallback: 'Quality of Attention = Quality of Life! Din ki 3 sabse zaroori cheezein subah hi likh lo aur baaki shor band kar do.'
      },
      {
        id: 'clear',
        name: '🔥 James Clear',
        book: 'Atomic Habits',
        greeting: 'Hello! Main James Clear hoon. Kaunsi aadat banani hai ya kaunsi buri aadat todni hai?',
        replies: [
          { keys: ['aadat', 'habit', 'lazy', 'roz', 'consistency', 'kal'], ans: '2-Minute Rule lagao! Poori kitab padhne ka pressure mat lo — bas niyam banao: "Main roz raat sone se pehle sirf 2 pages padhunga."\n\nChhota shuru karo, aur "Never Miss Twice" rule follow karo!' }
        ],
        fallback: 'You do not rise to the level of your goals; you fall to the level of your systems. Apna mahol (environment) badlo — kitab takiye ke paas rakho aur charger door!'
      },
      {
        id: 'housel',
        name: '💰 Morgan Housel',
        book: 'The Psychology of Money',
        greeting: 'Namaste! Paisa, career patience aur freedom par kuch poochna ho to likho.',
        replies: [
          { keys: ['paisa', 'money', 'rich', 'ameer', 'job', 'career'], ans: 'Asli ameeri gaadi ya dikhawe me nahi, "Freedom of Time" me hai — subah uth kar yeh kehna ki "Aaj main apni marzi ka kaam karunga." Compounding ko waqt do aur kharche shant rakho.' }
        ],
        fallback: 'Money returns are emotional, not just mathematical. Patience aur "Enough" jaanna hi aapko duniya ke 90% logon se aage rakhta hai!'
      }
    ];

    let activeP = 0;
    let messages = [{ role: 'ai', text: PERSONAS[0].greeting }];

    stage.innerHTML = `
      <div class="mf-2080-chips" id="mfAuthorChips">
        ${PERSONAS.map(function (p, i) {
          return `<button type="button" class="mf-2080-chip ${i===0?'active':''}" onclick="window.selectAuthorPersona(${i}, this)">${p.name}</button>`;
        }).join('')}
      </div>

      <div class="mf-2080-box" style="flex:1;display:flex;flex-direction:column;gap:10px;min-height:50dvh;">
        <div id="mfAuthorMeta" style="font-size:11px;color:#38bdf8;font-weight:800;">📖 Persona Core: ${esc(PERSONAS[0].book)}</div>
        <div class="mf-chat-log" id="mfAuthorChatLog"></div>
        <div class="mf-2080-chips" style="margin-top:auto;">
          <button type="button" class="mf-2080-chip" onclick="window.askAuthorQuick('Phone ki lat aur distraction kaise chhodu?')">📵 Phone lat</button>
          <button type="button" class="mf-2080-chip" onclick="window.askAuthorQuick('Overthinking aur stress bahut zyada hai')">😰 Stress/Overthinking</button>
          <button type="button" class="mf-2080-chip" onclick="window.askAuthorQuick('Dil udaas hai kuch gahra batao')">🥀 Dil Udaas</button>
        </div>
        <div style="display:flex;gap:7px;">
          <input id="mfAuthorInput" type="text" placeholder="Apna sawaal ya dil ki baat likhein..." style="flex:1;padding:10px 12px;border-radius:12px;border:1px solid rgba(56,189,248,0.3);background:#020617;color:#fff;font-size:13px;" onkeydown="if(event.key==='Enter')window.sendAuthorChat()" />
          <button type="button" class="mf-2080-btn cyber" onclick="window.sendAuthorChat()">Send</button>
        </div>
      </div>
    `;

    function renderChat() {
      const log = document.getElementById('mfAuthorChatLog');
      if (!log) return;
      log.innerHTML = messages.map(function (m, mi) {
        return `
          <div class="mf-chat-msg ${m.role}">
            ${esc(m.text)}
            ${m.role === 'ai' && mi > 0 ? `<div style="margin-top:6px;"><button type="button" onclick="window.saveAuthorReplyAsReel(${mi})" style="background:rgba(245,158,11,0.2);color:#fbbf24;border:1px solid rgba(245,158,11,0.4);border-radius:8px;padding:3px 8px;font-size:10.5px;font-weight:700;cursor:pointer;">🎬 Save Reply as Reel</button></div>` : ''}
          </div>
        `;
      }).join('');
      log.scrollTop = log.scrollHeight;
    }

    function generateReply(persona, userText) {
      const low = String(userText || '').toLowerCase();
      for (let i = 0; i < persona.replies.length; i++) {
        if (persona.replies[i].keys.some(function (k) { return low.includes(k); })) {
          return persona.replies[i].ans;
        }
      }
      return persona.fallback;
    }

    window.selectAuthorPersona = function (i, el) {
      activeP = i;
      stage.querySelectorAll('#mfAuthorChips .mf-2080-chip').forEach(function (c) { c.classList.remove('active'); });
      if (el) el.classList.add('active');
      const meta = document.getElementById('mfAuthorMeta');
      if (meta) meta.textContent = `📖 Persona Core: ${PERSONAS[i].book}`;
      messages = [{ role: 'ai', text: PERSONAS[i].greeting }];
      renderChat();
    };

    window.askAuthorQuick = function (q) {
      const inp = document.getElementById('mfAuthorInput');
      if (inp) inp.value = q;
      window.sendAuthorChat();
    };

    window.sendAuthorChat = function () {
      const inp = document.getElementById('mfAuthorInput');
      const q = String(inp ? inp.value : '').trim();
      if (!q) return;
      inp.value = '';
      messages.push({ role: 'user', text: q });
      const ans = generateReply(PERSONAS[activeP], q);
      messages.push({ role: 'ai', text: ans });
      renderChat();
    };

    window.saveAuthorReplyAsReel = function (mi) {
      const m = messages[mi];
      const p = PERSONAS[activeP];
      if (!m || !window.MindFocusWisdomReels) return;
      window.MindFocusWisdomReels.toggleSaveReelObject({
        quote: m.text.slice(0, 190),
        sub: `2080 Simulator Reply (${p.book})`,
        book: p.book,
        author: p.name.replace(/^[^\w]+/, '').trim(),
        tag: '#AuthorSim',
        badge: `🤖 ${p.name}`
      }, true);
      if (typeof window.showToast === 'function') window.showToast('🎬 Author ka jawab Profile Saved Reels me save ho gaya!');
    };

    renderChat();
  };

  /* ==========================================================================
     FEATURE 7: BIOMETRIC "MIND DNA & ARCHETYPE SCANNER"
     ========================================================================== */
  window.openMindDNA2080 = function () {
    const stage = getShellOverlay('🧬 Biometric Mind DNA Scanner');
    if (!stage) return;

    const books = (window.state && Array.isArray(window.state.books))
      ? window.state.books.filter(function (b) { return b && !b.isDictionary; })
      : [];
    const saved = safeParse('mf_saved_reels', []);
    const mine = safeParse('mf_user_reels', []);
    const notes = safeParse('mf_second_brain_notes', []);
    const xpData = (window.MindFocusWrappedXP && window.MindFocusWrappedXP.computeXPData) ? window.MindFocusWrappedXP.computeXPData() : { xp: 100, streak: 0 };
    const userName = (window.state && window.state.profile && window.state.profile.name) || 'Ankit Burdak';

    const shayariRatio = Math.min(92, Math.max(24, (saved.length + mine.length) * 9 + 25));
    const focusRatio = Math.min(98, Math.max(30, (xpData.streak || 1) * 10 + books.filter(function (b) { return b.status === 'DONE'; }).length * 8 + 32));
    const brainScore = Math.round(xpData.xp + books.length * 40 + saved.length * 35 + notes.length * 25);

    const archetype = shayariRatio >= focusRatio
      ? { title: 'QUANTUM SHAYAR & THINKER', code: 'DNA-SHY-80', color: '#ec4899' }
      : { title: 'CYBER HYPER-STRATEGIST', code: 'DNA-FOC-80', color: '#22d3ee' };

    stage.innerHTML = `
      <div class="mf-2080-box" style="text-align:center;border-color:${archetype.color};">
        <div style="font-size:10.5px;font-weight:900;letter-spacing:1.2px;color:#fbbf24;">BIOMETRIC SIGNATURE • ${archetype.code}</div>
        <div style="font-size:19px;font-weight:900;color:#fff;margin-top:3px;">${esc(userName)}</div>
        <div style="font-size:13px;font-weight:800;color:${archetype.color};margin-top:2px;">🧬 ${archetype.title}</div>
        <canvas id="mfDnaCanvas" width="360" height="220" style="width:100%;height:210px;display:block;margin:10px 0;border-radius:14px;background:#020617;"></canvas>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
          <div style="background:rgba(255,255,255,0.05);border-radius:10px;padding:8px;">
            <div style="font-size:15px;font-weight:900;color:#22d3ee;">${focusRatio}%</div>
            <div style="font-size:10px;color:#94a3b8;">Focus Power</div>
          </div>
          <div style="background:rgba(255,255,255,0.05);border-radius:10px;padding:8px;">
            <div style="font-size:15px;font-weight:900;color:#f472b6;">${shayariRatio}%</div>
            <div style="font-size:10px;color:#94a3b8;">Poetic Soul</div>
          </div>
          <div style="background:rgba(255,255,255,0.05);border-radius:10px;padding:8px;">
            <div style="font-size:15px;font-weight:900;color:#fbbf24;">${brainScore}</div>
            <div style="font-size:10px;color:#94a3b8;">Neural Score</div>
          </div>
        </div>
        <button type="button" class="mf-2080-btn gold" style="width:100%;margin-top:12px;" onclick="window.downloadDnaCard2080()">📥 Save 2080 Cyber DNA ID</button>
      </div>
    `;

    const canvas = document.getElementById('mfDnaCanvas');
    const ctx = canvas.getContext('2d');
    let t = 0, rafId = 0;

    function drawHelix() {
      const w = canvas.width, h = canvas.height;
      t += 0.045;
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);

      // Subtle scanner beam
      const scanX = ((Math.sin(t * 0.45) + 1) / 2) * w;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(scanX, 0);
      ctx.lineTo(scanX, h);
      ctx.stroke();

      const strands = 22;
      for (let i = 0; i < strands; i++) {
        const x = 35 + (i / (strands - 1)) * (w - 70);
        const angle = t + i * 0.45;
        const y1 = h / 2 + Math.sin(angle) * 52;
        const y2 = h / 2 - Math.sin(angle) * 52;
        const depth = Math.cos(angle);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();

        ctx.fillStyle = depth > 0 ? '#22d3ee' : '#ec4899';
        ctx.beginPath();
        ctx.arc(x, y1, 4.5 + depth * 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = depth > 0 ? '#ec4899' : '#fbbf24';
        ctx.beginPath();
        ctx.arc(x, y2, 4.5 - depth * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(drawHelix);
    }

    window.downloadDnaCard2080 = function () {
      const c = document.createElement('canvas');
      c.width = 1080; c.height = 1350;
      const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 1080, 1350);
      g.addColorStop(0, '#020617');
      g.addColorStop(0.5, '#0f172a');
      g.addColorStop(1, '#2e1065');
      x.fillStyle = g;
      x.fillRect(0, 0, 1080, 1350);

      x.strokeStyle = archetype.color;
      x.lineWidth = 5;
      x.strokeRect(50, 50, 980, 1250);

      x.textAlign = 'center';
      x.fillStyle = '#fbbf24';
      x.font = 'bold 34px system-ui, sans-serif';
      x.fillText(`YEAR 2080 BIOMETRIC MIND ID • ${archetype.code}`, 540, 145);

      x.fillStyle = '#ffffff';
      x.font = '900 72px system-ui, sans-serif';
      x.fillText(userName, 540, 260);

      x.fillStyle = archetype.color;
      x.font = 'bold 42px system-ui, sans-serif';
      x.fillText(archetype.title, 540, 340);

      // Copy live helix snapshot into poster
      x.drawImage(canvas, 120, 420, 840, 480);

      x.fillStyle = '#e2e8f0';
      x.font = 'bold 44px system-ui, sans-serif';
      x.fillText(`Focus: ${focusRatio}%   •   Poetic Soul: ${shayariRatio}%`, 540, 1020);
      x.fillStyle = '#fbbf24';
      x.font = '900 54px system-ui, sans-serif';
      x.fillText(`NEURAL SCORE: ${brainScore}`, 540, 1110);

      x.fillStyle = '#94a3b8';
      x.font = 'bold 28px system-ui, sans-serif';
      x.fillText('Mind Focus Books • 2080 Neural Lab', 540, 1245);

      shareOrDownloadCanvas(c, 'MindFocus_2080_DNA_ID.png', 'Mind DNA ID 2080');
    };

    drawHelix();
    registerCleanup(function () { cancelAnimationFrame(rafId); });
  };

  /* ==========================================================================
     FEATURE 8: "NEURAL ANTIDOTE SCANNER" (MENTAL STATE -> BOOK PRESCRIPTION)
     ========================================================================== */
  window.openAntidote2080 = function () {
    const stage = getShellOverlay('🔮 Neural Antidote Scanner');
    if (!stage) return;

    stage.innerHTML = `
      <div class="mf-2080-box">
        <div style="font-size:13px;font-weight:800;color:#22d3ee;margin-bottom:10px;">📊 Apni Abhi Ki Haalat Sliders Se Set Karein:</div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12px;"><span>🌀 Overthinking</span><strong id="mfAdV1">50%</strong></div>
            <input type="range" id="mfAdS1" min="0" max="100" value="50" style="width:100%;" oninput="document.getElementById('mfAdV1').textContent=this.value+'%'" />
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12px;"><span>📱 Phone Distraction</span><strong id="mfAdV2">70%</strong></div>
            <input type="range" id="mfAdS2" min="0" max="100" value="70" style="width:100%;" oninput="document.getElementById('mfAdV2').textContent=this.value+'%'" />
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12px;"><span>😔 Stress / Udaasi</span><strong id="mfAdV3">40%</strong></div>
            <input type="range" id="mfAdS3" min="0" max="100" value="40" style="width:100%;" oninput="document.getElementById('mfAdV3').textContent=this.value+'%'" />
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12px;"><span>🦥 Laziness / Kal Par Taalna</span><strong id="mfAdV4">35%</strong></div>
            <input type="range" id="mfAdS4" min="0" max="100" value="35" style="width:100%;" oninput="document.getElementById('mfAdV4').textContent=this.value+'%'" />
          </div>
        </div>
        <button type="button" class="mf-2080-btn cyber" style="width:100%;margin-top:14px;padding:12px;" onclick="window.runAntidoteScan()">⚡ Scan &amp; Prescribe Antidote</button>
      </div>

      <div id="mfAdResultBox" class="mf-2080-box" style="display:none;border-color:#fbbf24;"></div>
    `;

    const PROTOCOLS = [
      {
        key: 'overthink',
        title: '🌀 Antidote: Bhagavad Gita + Stoic Reset',
        book: 'Bhagavad Gita / Meditations',
        steps: [
          '1. Kagaz par likho: "Kya ye cheez 6 mahine baad matter karegi?"',
          '2. 10Hz Alpha Brainwave audio 5 minute suno (neeche button hai)',
          '3. Sirf aaj ke agle 1 ghante ka kaam decide karke baaki bhool jao'
        ],
        shayari: 'Karm par aapka adhikar hai, phal ki chinta par nahi — shaant mann se kiya gaya kaam hi sarvashreshtha hai.'
      },
      {
        key: 'distract',
        title: '📱 Antidote: Hyperfocus Attention Shield',
        book: 'Hyperfocus (Chris Bailey) / Deep Work',
        steps: [
          '1. Phone ko 20 minute ke liye Airplane Mode ya doosre kamre me rakho',
          '2. Screen par sirf 1 task chuno aur Quantum Speed-Reader kholo',
          '3. Pehle 10 minute bina uthe shuru kar do — flow apne aap banega'
        ],
        shayari: 'Aapka dhyaan jahaan jayega, aapki zindagi aur energy bhi wahin bahne lagegi.'
      },
      {
        key: 'stress',
        title: '😔 Antidote: Sukoon & Ikigai Healing',
        book: 'Ikigai & Raat Pashmine Ki (Gulzar)',
        steps: [
          '1. 4 second saans andar, 6 second dheere bahar — 5 baar repeat karein',
          '2. Chai/Paani ke saath 2 Jaun/Gulzar Shayari Reels suno bina screen ghure',
          '3. Khud ko yaad dilao: har tufan waqt ke saath shaant hota hai'
        ],
        shayari: 'थोड़ा है थोड़े की ज़रूरत है, ज़िंदगी फिर भी यहाँ ख़ूबसूरत है।'
      },
      {
        key: 'lazy',
        title: '🦥 Antidote: Atomic Habits 2-Minute Spark',
        book: 'Atomic Habits (James Clear)',
        steps: [
          '1. Poora chapter mat padho — sirf 2 pages ka goal set karo!',
          '2. Abhi 1 second me kitaab kholo aur pehli line padh lo',
          '3. Shuru karne ke baad +Log karke 20 XP collect karo'
        ],
        shayari: 'हो गई है पीर पर्वत-सी पिघलनी चाहिए, इस हिमालय से कोई गंगा निकलनी चाहिए।'
      }
    ];

    window.runAntidoteScan = function () {
      const vals = [
        Number(document.getElementById('mfAdS1')?.value || 0),
        Number(document.getElementById('mfAdS2')?.value || 0),
        Number(document.getElementById('mfAdS3')?.value || 0),
        Number(document.getElementById('mfAdS4')?.value || 0)
      ];
      let maxI = 0;
      for (let i = 1; i < vals.length; i++) {
        if (vals[i] > vals[maxI]) maxI = i;
      }
      const p = PROTOCOLS[maxI];
      const out = document.getElementById('mfAdResultBox');
      if (!out) return;
      out.style.display = 'block';
      out.innerHTML = `
        <div style="font-size:10.5px;font-weight:900;color:#fbbf24;letter-spacing:0.6px;">✅ DIAGNOSTIC PRESCRIPTION READY</div>
        <div style="font-size:16px;font-weight:900;color:#fff;margin-top:4px;">${p.title}</div>
        <div style="font-size:12px;color:#22d3ee;font-weight:700;margin-top:2px;">📖 Recommended: ${p.book}</div>
        <div style="margin:10px 0;padding:10px;border-radius:12px;background:rgba(2,6,23,0.65);font-size:12.5px;line-height:1.55;color:#e2e8f0;">
          ${p.steps.map(function (s) { return `<div>${esc(s)}</div>`; }).join('')}
        </div>
        <div style="font-size:12.5px;color:#fbcfe8;border-left:3px solid #ec4899;padding-left:9px;margin-bottom:12px;">
          “${esc(p.shayari)}”
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="mf-2080-btn cyber" style="flex:1;" onclick="window.openBrainwaveSync2080()">🧠 40Hz Sync</button>
          <button type="button" class="mf-2080-btn gold" style="flex:1;" onclick="window.openQuantumReader2080()">⚡ Speed Read</button>
        </div>
      `;
    };
  };
})();
