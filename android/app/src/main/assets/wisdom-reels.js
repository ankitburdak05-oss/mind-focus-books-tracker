/**
 * ============================================================================
 * Mind Focus Books - Instagram Reels Style "Book Wisdom & Shayari" Feed (v0.1.06)
 * Features:
 *   - Vertical Swipe-Up Scroll-Snap Fullscreen Cards (22 Curated + User Reels)
 *   - Full Save Persistence to Profile (mf_saved_reels + mf_saved_quotes + #Tags)
 *   - Built-in User Created Reels Integration ("✍️ Meri Reels" & "❤️ Saved")
 *   - 1-Tap HD 1080x1920 WhatsApp Status Card Exporter
 *   - 1-Tap Hindi/English Voice Read-Aloud ("🔊 Suno")
 *   - 1-Tap "Add Book to Library" / "Open Book" & WhatsApp/Copy Share
 * ============================================================================
 */

(function () {
  'use strict';

  const QUOTES_KEY = 'mf_saved_quotes';
  const SAVED_REELS_KEY = 'mf_saved_reels';
  const USER_REELS_KEY = 'mf_user_reels';
  const BRAIN_KEY = 'mf_second_brain_notes';

  const CURATED_REELS = [
    {
      id: 'reel_1',
      cat: 'wisdom',
      badge: '🔥 Book Wisdom • Habits',
      quote: 'Aap apne goals ke level tak upar nahi uthte,\naap apne systems ke level tak neeche girte hain.',
      sub: 'Roz sirf 1% behtar banne par dhyan do — saal bhar me 37 guna badlav khud aayega.',
      book: 'Atomic Habits',
      author: 'James Clear',
      tag: '#Habits',
      bg: 'linear-gradient(160deg, #0f172a 0%, #1e1b4b 55%, #31102f 100%)',
      orb: '#f59e0b'
    },
    {
      id: 'reel_2',
      cat: 'shayari',
      badge: '🥀 Jaun Elia • Shayari',
      quote: 'कितनी दिलकश हो तुम कितना दिल-जू हूँ मैं,\nक्या सितम है कि हम लोग मर जाएंगे।',
      sub: 'Jaun Elia ki sabse gehri aur pasandida ghazalon me se ek — waqt aur ehsas ki nazakat.',
      book: 'Jaun Elia: Ek Ajab Ghazab Shayar',
      author: 'Jaun Elia',
      tag: '#Shayari',
      bg: 'linear-gradient(160deg, #180912 0%, #3b0a24 55%, #0f0714 100%)',
      orb: '#ec4899'
    },
    {
      id: 'reel_3',
      cat: 'focus',
      badge: '⚡ Deep Focus • Mindset',
      quote: 'Jo kaam aapko sach me aage badhata hai,\nwo shor me nahi — shanti aur gehri ekagrata me hota hai.',
      sub: 'Din ke sirf 90 minute bina phone aur notifications ke kaam karna 8 ghante ke bhatkav se bada hai.',
      book: 'Deep Work',
      author: 'Cal Newport',
      tag: '#Focus',
      bg: 'linear-gradient(160deg, #07131d 0%, #0c2a3e 55%, #070b14 100%)',
      orb: '#38bdf8'
    },
    {
      id: 'reel_4',
      cat: 'shayari',
      badge: '🌙 Jaun Elia • Ehsas',
      quote: 'एक ही हादसा तो है और वो ये कि आज तक,\nबात नहीं कही गई बात नहीं सुनी गई।',
      sub: 'Khamoshi aur unsuni baaton ka dard — Hindi/Urdu adab ki anmol pankti.',
      book: 'Main Jo Hoon Jon Elia Hoon',
      author: 'Jaun Elia',
      tag: '#Shayari',
      bg: 'linear-gradient(160deg, #111827 0%, #2e1065 55%, #090d16 100%)',
      orb: '#a855f7'
    },
    {
      id: 'reel_5',
      cat: 'wisdom',
      badge: '💰 Money & Peace',
      quote: 'Ameeri dikhane ki cheez nahi hai,\nasli daulat wo hai jo aapko apna waqt kharidne ki azaadi de.',
      sub: 'Apne kharch control me rakhna aur shanti se invest karna hi asli financial freedom hai.',
      book: 'The Psychology of Money',
      author: 'Morgan Housel',
      tag: '#Money',
      bg: 'linear-gradient(160deg, #051b14 0%, #064e3b 55%, #070d0b 100%)',
      orb: '#10b981'
    },
    {
      id: 'reel_6',
      cat: 'focus',
      badge: '🧠 Mind Mastery',
      quote: 'Aapka dhyaan jahaan jayega,\naapki zindagi aur energy bhi wahin bahne lagegi.',
      sub: 'Subah uthte hi phone dekhne ke bajay 15 minute apni sabse zaroori kitab padhein.',
      book: 'Hyperfocus',
      author: 'Chris Bailey',
      tag: '#Focus',
      bg: 'linear-gradient(160deg, #1a1205 0%, #451a03 55%, #0c0905 100%)',
      orb: '#fbbf24'
    },
    {
      id: 'reel_7',
      cat: 'shayari',
      badge: '✨ Classic Hindi Literature',
      quote: 'प्रेम में समर्पण बड़ा होता है,\nपर बिना सम्मान के कोई रिश्ता हमेशा जीवित नहीं रहता।',
      sub: 'Chander aur Sudha ki amar kahani se zindagi aur bhavnaon ka sach.',
      book: 'Gunahon Ka Devta',
      author: 'Dharamvir Bharati',
      tag: '#HindiClassics',
      bg: 'linear-gradient(160deg, #190d0a 0%, #431407 55%, #0a0808 100%)',
      orb: '#f97316'
    },
    {
      id: 'reel_8',
      cat: 'wisdom',
      badge: '🔥 Bhagavad Gita Wisdom',
      quote: 'Karm par aapka adhikar hai, phal ki chinta par nahi —\nshaant mann se kiya gaya kaam hi sarvashreshtha hota hai.',
      sub: 'Jab aap natije ka darr chhod kar aaj ke 20 minute par dhyan dete hain, tabhi jeet shuru hoti hai.',
      book: 'Bhagavad Gita',
      author: 'Ved Vyas',
      tag: '#Mindset',
      bg: 'linear-gradient(160deg, #1f1406 0%, #78350f 52%, #0d0905 100%)',
      orb: '#f59e0b'
    },
    {
      id: 'reel_9',
      cat: 'shayari',
      badge: '🌧️ Cozy Hindi Novel',
      quote: 'हर मुसाफ़िर को एक ऐसे कैफ़े की तलाश होती है,\nजहाँ बिना कुछ कहे भी दिल का बोझ हल्का हो जाए।',
      sub: 'Nayi Hindi kahaniyon ka sukoon aur safar ka ehsas.',
      book: 'Musafir Cafe',
      author: 'Divya Prakash Dubey',
      tag: '#HindiNovels',
      bg: 'linear-gradient(160deg, #0b1623 0%, #1e3a5f 55%, #060b12 100%)',
      orb: '#60a5fa'
    },
    {
      id: 'reel_10',
      cat: 'wisdom',
      badge: '🚀 Courage & Growth',
      quote: 'Log kya sochenge — ye bojh utarna hi\naapki asli azaadi aur khushi ka pehla kadam hai.',
      sub: 'Apne kaam aur kirdar se khush rehna seekho, doosron ki approval ke peeche mat bhago.',
      book: 'The Courage to Be Disliked',
      author: 'Ichiro Kishimi',
      tag: '#Mindset',
      bg: 'linear-gradient(160deg, #170d24 0%, #4c1d95 55%, #0b0714 100%)',
      orb: '#c084fc'
    },
    {
      id: 'reel_11',
      cat: 'shayari',
      badge: '🥀 Jaun Elia • Waqt',
      quote: 'बहुत नज़दीक आती जा रही हो,\nबिछड़ने का इरादा कर लिया क्या?',
      sub: 'Sirf do misron me poori dastan keh dene ka hunar — Jaun Elia.',
      book: 'Jaun Elia: Ek Ajab Ghazab Shayar',
      author: 'Jaun Elia',
      tag: '#Shayari',
      bg: 'linear-gradient(160deg, #1c0b17 0%, #500724 55%, #0b060a 100%)',
      orb: '#f43f5e'
    },
    {
      id: 'reel_12',
      cat: 'focus',
      badge: '📖 Consistency Rule',
      quote: 'Din me 20 minute roz padhna,\nhafte me ek baar 3 ghante padhne se 10 guna zyada taqatwar hai.',
      sub: 'Apni daily streak bachaye rakho — yahi chhoti aadat aapko bheed se alag banayegi.',
      book: 'The Compound Effect',
      author: 'Darren Hardy',
      tag: '#Focus',
      bg: 'linear-gradient(160deg, #08181f 0%, #115e59 55%, #050c0f 100%)',
      orb: '#2dd4bf'
    },
    {
      id: 'reel_13',
      cat: 'shayari',
      badge: '🕯️ Mirza Ghalib • Sukoon',
      quote: 'हज़ारों ख़्वाहिशें ऐसी कि हर ख़्वाहिश पे दम निकले,\nबहुत निकले मेरे अरमान लेकिन फिर भी कम निकले।',
      sub: 'Insani khwahishon aur zindagi ki sachai par Ghalib ka sabse mashhoor sher.',
      book: 'Diwan-e-Ghalib',
      author: 'Mirza Ghalib',
      tag: '#Shayari',
      bg: 'linear-gradient(160deg, #1b1026 0%, #4a044e 55%, #09060f 100%)',
      orb: '#e879f9'
    },
    {
      id: 'reel_14',
      cat: 'wisdom',
      badge: '🧘 Stoic Calm',
      quote: 'Aapke control me sirf aapke vichar aur aapke faisle hain;\nbahari duniya par nahi, khud par kabu paana seekhein.',
      sub: 'Har subah aur raat sirf 5 minute shaant chintan aapko kisi bhi tufan se bacha sakta hai.',
      book: 'Meditations',
      author: 'Marcus Aurelius',
      tag: '#Mindset',
      bg: 'linear-gradient(160deg, #0c1420 0%, #1e293b 55%, #04070d 100%)',
      orb: '#94a3b8'
    },
    {
      id: 'reel_15',
      cat: 'shayari',
      badge: '🌧️ Gulzar • Zindagi',
      quote: 'थोड़ा है थोड़े की ज़रूरत है,\nज़िंदगी फिर भी यहाँ ख़ूबसूरत है।',
      sub: 'Bina zyada shor ke chhoti-chhoti khushiyon me sukoon dhundhne ki kala.',
      book: 'Raat Pashmine Ki',
      author: 'Gulzar',
      tag: '#Shayari',
      bg: 'linear-gradient(160deg, #0a1f1c 0%, #134e4a 55%, #050e0c 100%)',
      orb: '#34d399'
    },
    {
      id: 'reel_16',
      cat: 'focus',
      badge: '📵 Digital Minimalism',
      quote: 'Har sasti notification aapke keemti dhyan ki chori hai;\nphone silent rakho, sapne loud rakho.',
      sub: 'Reading ke waqt Focus Mode chalu karna aapki yaaddasht ko 2x tez banata hai.',
      book: 'Digital Minimalism',
      author: 'Cal Newport',
      tag: '#Focus',
      bg: 'linear-gradient(160deg, #0a1026 0%, #1d4ed8 55%, #060916 100%)',
      orb: '#3b82f6'
    },
    {
      id: 'reel_17',
      cat: 'wisdom',
      badge: '🌸 Ikigai • Purpose',
      quote: 'Kabhi retire mat ho — hamesha aisa kaam aur shauk zinda rakho\njo subah aapko muskurakar uthne ki wajah de.',
      sub: 'Kitabein padhna, seekhna aur achhe logon ke saath rehna hi lambi khushhaal umr ka raaz hai.',
      book: 'Ikigai',
      author: 'Hector Garcia',
      tag: '#Mindset',
      bg: 'linear-gradient(160deg, #240f19 0%, #831843 55%, #0f070b 100%)',
      orb: '#fb7185'
    },
    {
      id: 'reel_18',
      cat: 'shayari',
      badge: '🖤 Jaun Elia • Khudari',
      quote: 'मैं भी बहुत अजीब हूँ इतना अजीब हूँ कि बस,\nख़ुद को तबाह कर लिया और मलाल भी नहीं।',
      sub: 'Beparwah andaz aur gehri aatmik sachai — Jaun ki shayari ki pehchan.',
      book: 'Shayad',
      author: 'Jaun Elia',
      tag: '#Shayari',
      bg: 'linear-gradient(160deg, #16161a 0%, #3f1d28 55%, #070709 100%)',
      orb: '#fda4af'
    },
    {
      id: 'reel_19',
      cat: 'wisdom',
      badge: '🎯 Essentialism',
      quote: 'Agar jawab clear "Haan!" nahi hai,\nto samajh lo uska matlab "Bilkul Nahi!" hai.',
      sub: 'Kam kitabein chuno, lekin unhe poori gehrai aur imaandari se khatam karo.',
      book: 'Essentialism',
      author: 'Greg McKeown',
      tag: '#Productivity',
      bg: 'linear-gradient(160deg, #1e1308 0%, #713f12 55%, #0a0704 100%)',
      orb: '#eab308'
    },
    {
      id: 'reel_20',
      cat: 'focus',
      badge: '🌅 5 AM Club',
      quote: 'Subah ka pehla ek ghanta jab duniya so rahi hoti hai,\nwo aapko poore din par vijay dila sakta hai.',
      sub: '20 min kasrat, 20 min chintan, aur 20 min kitab — zindagi badalne ka 20/20/20 sutra.',
      book: 'The 5 AM Club',
      author: 'Robin Sharma',
      tag: '#Focus',
      bg: 'linear-gradient(160deg, #1f0e06 0%, #9a3412 55%, #0b0503 100%)',
      orb: '#fb923c'
    },
    {
      id: 'reel_21',
      cat: 'shayari',
      badge: '📜 Dushyant Kumar • Hausla',
      quote: 'हो गई है पीर पर्वत-सी पिघलनी चाहिए,\nइस हिमालय से कोई गंगा निकलनी चाहिए।',
      sub: 'Jab bhi haar maan-ne ka mann kare, Dushyant Kumar ki ye panktiyan aag bhar deti hain.',
      book: 'Saaye Mein Dhoop',
      author: 'Dushyant Kumar',
      tag: '#HindiPoetry',
      bg: 'linear-gradient(160deg, #1c0b09 0%, #7f1d1d 55%, #0c0505 100%)',
      orb: '#ef4444'
    },
    {
      id: 'reel_22',
      cat: 'wisdom',
      badge: '🧠 Almanac of Naval',
      quote: 'Khushi ek aadat aur skill hai,\nise aap kisi badi jeet ke intezaar me kal par mat taalo.',
      sub: 'Read what you love until you love to read — phir har din aapka guru khud aapke paas hoga.',
      book: 'The Almanack of Naval Ravikant',
      author: 'Eric Jorgenson',
      tag: '#Wisdom',
      bg: 'linear-gradient(160deg, #071921 0%, #0e7490 55%, #040d12 100%)',
      orb: '#22d3ee'
    }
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

  function copyFallback(txt) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt);
        return;
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) {}
  }

  function getUserReels() {
    const arr = safeParse(USER_REELS_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function getSavedReels() {
    const savedReels = safeParse(SAVED_REELS_KEY, []);
    const quotes = safeParse(QUOTES_KEY, []);
    const map = new Map();

    if (Array.isArray(savedReels)) {
      savedReels.forEach(function (r) {
        if (r && r.quote) map.set(String(r.quote).trim(), r);
      });
    }

    // Also include legacy quotes from mf_saved_quotes so nothing older is ever lost
    if (Array.isArray(quotes)) {
      quotes.forEach(function (q, i) {
        const txt = String((q && (q.text || q.quote)) || (typeof q === 'string' ? q : '')).trim();
        if (txt && !map.has(txt)) {
          map.set(txt, {
            id: (q && q.id) || ('legacy_sq_' + i),
            cat: 'wisdom',
            badge: (q && q.badge) || '❤️ Saved Quote',
            quote: txt,
            sub: (q && q.sub) || 'Saved in your Personal Wisdom Collection.',
            book: (q && q.book) || 'Personal Collection',
            author: (q && q.author) || 'Author',
            tag: (q && q.tag) || '#Wisdom',
            bg: (q && q.bg) || 'linear-gradient(160deg, #0f172a 0%, #1e1b4b 55%, #31102f 100%)',
            orb: (q && q.orb) || '#f59e0b',
            savedAt: (q && q.savedAt) || new Date().toISOString()
          });
        }
      });
    }

    return Array.from(map.values());
  }

  function isBookInLibrary(title) {
    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    const t = String(title || '').trim().toLowerCase();
    return books.findIndex(function (b) { return b && String(b.title || '').trim().toLowerCase() === t; });
  }

  function isReelSaved(quoteText) {
    const q = String(quoteText || '').trim();
    if (!q) return false;
    const savedReels = safeParse(SAVED_REELS_KEY, []);
    if (Array.isArray(savedReels) && savedReels.some(function (it) { return it && String(it.quote || '').trim() === q; })) {
      return true;
    }
    const quotes = safeParse(QUOTES_KEY, []);
    return Array.isArray(quotes) && quotes.some(function (it) {
      const txt = (it && (it.text || it.quote)) || (typeof it === 'string' ? it : '');
      return String(txt).trim() === q;
    });
  }

  function toggleSaveReelObject(r, forceSave) {
    if (!r || !r.quote) return false;
    const qClean = String(r.quote).trim();
    let savedReels = safeParse(SAVED_REELS_KEY, []);
    if (!Array.isArray(savedReels)) savedReels = [];
    let quotes = safeParse(QUOTES_KEY, []);
    if (!Array.isArray(quotes)) quotes = [];

    const existingSRIdx = savedReels.findIndex(function (it) { return it && String(it.quote || '').trim() === qClean; });
    const existingQIdx = quotes.findIndex(function (it) {
      const txt = (it && (it.text || it.quote)) || (typeof it === 'string' ? it : '');
      return String(txt).trim() === qClean;
    });

    const already = existingSRIdx >= 0 || existingQIdx >= 0;
    let nowSaved = false;

    if (already && !forceSave) {
      if (existingSRIdx >= 0) savedReels.splice(existingSRIdx, 1);
      if (existingQIdx >= 0) quotes.splice(existingQIdx, 1);
      nowSaved = false;
    } else {
      const fullObj = {
        id: r.id || ('sr_' + Date.now()),
        cat: r.cat || 'wisdom',
        badge: r.badge || '✨ Wisdom Reel',
        quote: r.quote,
        sub: r.sub || '',
        book: r.book || 'Mind Focus Collection',
        author: r.author || 'Author',
        tag: r.tag || '#Wisdom',
        bg: r.bg || 'linear-gradient(160deg, #0f172a 0%, #1e1b4b 55%, #31102f 100%)',
        orb: r.orb || '#f59e0b',
        isUserReel: !!r.isUserReel,
        savedAt: new Date().toISOString()
      };
      if (existingSRIdx < 0) savedReels.unshift(fullObj);
      if (existingQIdx < 0) {
        quotes.unshift({
          id: 'rq_' + Date.now(),
          text: r.quote,
          quote: r.quote,
          sub: r.sub || '',
          author: fullObj.author,
          book: fullObj.book,
          tag: fullObj.tag,
          bg: fullObj.bg,
          orb: fullObj.orb,
          savedAt: fullObj.savedAt
        });
      }
      nowSaved = true;

      if (!already) {
        try {
          const brain = safeParse(BRAIN_KEY, []);
          brain.unshift({
            id: 'sb_' + Date.now(),
            text: r.quote.replace(/\n/g, ' '),
            tag: fullObj.tag || '#Wisdom',
            bookTitle: fullObj.book,
            page: 0,
            createdAt: fullObj.savedAt
          });
          safeSet(BRAIN_KEY, brain.slice(0, 500));
        } catch (e) {}
      }
    }

    safeSet(SAVED_REELS_KEY, savedReels);
    safeSet(QUOTES_KEY, quotes);

    refreshPillsAndHooks();
    return nowSaved;
  }

  function refreshPillsAndHooks() {
    const scroller = document.getElementById('mfReelsCatPills');
    if (scroller) {
      const savedCount = getSavedReels().length;
      const myCount = getUserReels().length;
      const savedBtn = scroller.querySelector('[data-cat="saved"]');
      const mineBtn = scroller.querySelector('[data-cat="mine"]');
      if (savedBtn) savedBtn.textContent = `❤️ Saved (${savedCount})`;
      if (mineBtn) mineBtn.textContent = `✍️ Meri Reels (${myCount})`;
    }
    if (typeof window.MindFocusSmartHub?.refresh === 'function') window.MindFocusSmartHub.refresh();
    if (typeof window.MindFocusWrappedXP?.refresh === 'function') window.MindFocusWrappedXP.refresh();
    if (typeof window.MindFocusReelsStudio?.refresh === 'function') window.MindFocusReelsStudio.refresh();
    if (typeof window.renderQuotesView === 'function') {
      const qv = document.getElementById('viewQuotesInspiration');
      if (qv && qv.classList.contains('active')) window.renderQuotesView();
    }
  }

  function getMergedReelsList(cat, shuffle) {
    const userReels = getUserReels();
    if (cat === 'saved') {
      return getSavedReels();
    }
    if (cat === 'mine') {
      return userReels.slice();
    }

    let list = userReels.concat(CURATED_REELS);

    // Also include high-value book takeaways from user library
    const books = (window.state && Array.isArray(window.state.books)) ? window.state.books : [];
    books.forEach(function (b, idx) {
      if (b && b.takeaway && b.takeaway.trim().length > 24 && !b.isDictionary) {
        list.push({
          id: 'bk_reel_' + idx,
          cat: 'wisdom',
          badge: '📚 Aapki Library Se',
          quote: b.takeaway.trim().slice(0, 180),
          sub: `${b.category || 'Personal Collection'} • ${b.status === 'DONE' ? 'Completed ✅' : 'In Library 📖'}`,
          book: b.title || 'Untitled Book',
          author: b.author || 'Author',
          tag: '#MyLibrary',
          bg: 'linear-gradient(160deg, #0f172a 0%, #312e81 55%, #090d16 100%)',
          orb: '#fbbf24'
        });
      }
    });

    if (cat && cat !== 'ALL') {
      list = list.filter(function (r) { return r.cat === cat; });
    }

    if (shuffle) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = list[i];
        list[i] = list[j];
        list[j] = tmp;
      }
    }
    return list;
  }

  /* ==========================================================================
     AUDIO VOICE READER ("🔊 Suno" Feature)
     ========================================================================== */
  let speakingIdx = -1;

  function stopReelSpeech() {
    speakingIdx = -1;
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch (e) {}
    document.querySelectorAll('.mf-reel-speak-circle').forEach(function (el) {
      el.classList.remove('speaking');
      el.textContent = '🔊';
    });
    document.querySelectorAll('.mf-reel-speak-lbl').forEach(function (el) {
      el.textContent = 'Suno';
    });
  }

  function speakReelObj(r, idxForUI) {
    if (!r || !r.quote) return;
    if (!('speechSynthesis' in window)) {
      if (typeof window.showToast === 'function') window.showToast('🔇 Voice feature is device par supported nahi hai');
      return;
    }

    if (typeof idxForUI === 'number' && speakingIdx === idxForUI) {
      stopReelSpeech();
      return;
    }

    stopReelSpeech();
    const spokenText = `${r.quote.replace(/\n/g, '. ')}. ${r.sub ? r.sub + '.' : ''} — Kitab: ${r.book || ''}`;
    const hasDevanagari = /[\u0900-\u097F]/.test(spokenText);

    try {
      const utt = new SpeechSynthesisUtterance(spokenText);
      utt.lang = hasDevanagari ? 'hi-IN' : 'en-IN';
      utt.rate = 0.94;
      utt.pitch = 1.0;

      if (typeof idxForUI === 'number') {
        speakingIdx = idxForUI;
        const circle = document.getElementById('mfReelSpeakCircle_' + idxForUI);
        const lbl = document.getElementById('mfReelSpeakLbl_' + idxForUI);
        if (circle) {
          circle.classList.add('speaking');
          circle.textContent = '⏹️';
        }
        if (lbl) lbl.textContent = 'Stop';
      }

      utt.onend = function () { stopReelSpeech(); };
      utt.onerror = function () { stopReelSpeech(); };
      window.speechSynthesis.speak(utt);
    } catch (e) {
      stopReelSpeech();
    }
  }

  /* ==========================================================================
     HD WHATSAPP STATUS / STORY PNG EXPORTER (1080 x 1920)
     ========================================================================== */
  function extractGradientColors(bgStr) {
    const matches = String(bgStr || '').match(/#[0-9a-fA-F]{3,8}/g);
    if (matches && matches.length >= 2) {
      return [matches[0], matches[1], matches[2] || matches[0]];
    }
    return ['#0f172a', '#1e1b4b', '#31102f'];
  }

  function wrapCanvasLines(ctx, text, maxWidth) {
    const paragraphs = String(text || '').split('\n');
    const lines = [];
    paragraphs.forEach(function (para) {
      const words = para.trim().split(/\s+/);
      let line = '';
      words.forEach(function (w) {
        const test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = w;
        } else {
          line = test;
        }
      });
      if (line) lines.push(line);
    });
    return lines;
  }

  function downloadReelStatusPNG(r) {
    if (!r || !r.quote) return;
    if (typeof window.showToast === 'function') window.showToast('🖼️ HD Status card ban raha hai...');

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    const cols = extractGradientColors(r.bg);
    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, cols[0]);
    grad.addColorStop(0.55, cols[1]);
    grad.addColorStop(1, cols[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Glow Orb
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = r.orb || '#f59e0b';
    ctx.beginPath();
    ctx.arc(300, 480, 340, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(820, 1460, 280, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtle frame card
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(70, 240, 940, 1440, 48);
    ctx.fill();
    ctx.stroke();

    // Top Badge
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(String(r.badge || '✨ WISDOM REEL').toUpperCase(), 130, 360);

    // Quote Text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 58px system-ui, sans-serif';
    const qLines = wrapCanvasLines(ctx, `“${r.quote}”`, 820);
    let y = 520;
    const lineH = 82;
    qLines.slice(0, 10).forEach(function (ln) {
      ctx.fillText(ln, 130, y);
      y += lineH;
    });

    // Sub-lesson box
    if (r.sub) {
      y += 46;
      ctx.font = '400 36px system-ui, sans-serif';
      const subLines = wrapCanvasLines(ctx, r.sub, 770).slice(0, 4);
      const boxH = Math.max(110, subLines.length * 52 + 48);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.fillRect(130, y, 820, boxH);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(130, y, 10, boxH);

      ctx.fillStyle = '#e2e8f0';
      let sy = y + 60;
      subLines.forEach(function (sln) {
        ctx.fillText(sln, 166, sy);
        sy += 52;
      });
      y += boxH;
    }

    // Book & Author Footer
    const footY = Math.max(y + 110, 1440);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText(`📖 ${String(r.book || 'Personal Wisdom').slice(0, 34)}`, 130, footY);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 32px system-ui, sans-serif';
    ctx.fillText(`by ${r.author || 'Mind Focus'} • ${r.tag || '#Wisdom'}`, 130, footY + 54);

    // App Watermark
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('Mind Focus Books • Wisdom & Shayari Studio', 540, 1790);

    canvas.toBlob(async function (blob) {
      if (!blob) return;
      const fname = 'MindFocus_Reel_Status_' + Date.now() + '.png';
      try {
        const file = new File([blob], fname, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: r.book || 'Wisdom Status' });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }

      const dataUrl = canvas.toDataURL('image/png');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fname;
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
              <div class="mf-smart-modal-title">🖼️ Status Card Taiyaar!</div>
              <button type="button" class="mf-smart-close-btn" onclick="document.getElementById('mfPngPreviewOverlay').style.display='none'">&times;</button>
            </div>
            <div class="mf-smart-body" style="align-items:center; text-align:center;">
              <img src="${dataUrl}" alt="Status Card" style="width:100%; max-height:62vh; object-fit:contain; border-radius:12px; border:1px solid rgba(255,255,255,0.16);" />
              <div style="font-size:12px; color:#fde68a; font-weight:700;">👇 Image par 2 second Press (Hold) karke "Save Image" dabaye ya Screenshot lein!</div>
            </div>
          </div>
        `;
        piv.style.display = 'flex';
      }
    }, 'image/png');
  }

  /* ==========================================================================
     FULLSCREEN REELS FEED UI & INTERACTION
     ========================================================================== */
  let activeCat = 'ALL';
  let activeReels = [];
  let lastTapTime = 0;
  let lastTapIdx = -1;

  window.openWisdomReelsFeed = function (initialCat, focusMatch) {
    activeCat = initialCat || 'ALL';
    let ov = document.getElementById('mfWisdomReelsOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'mfWisdomReelsOverlay';
      ov.className = 'mf-reels-overlay';
      document.body.appendChild(ov);
    }

    const savedCount = getSavedReels().length;
    const myCount = getUserReels().length;

    ov.innerHTML = `
      <div class="mf-reels-top-bar">
        <div class="mf-reels-top-row">
          <div class="mf-reels-brand">🎬 Wisdom &amp; Shayari Reels</div>
          <div class="mf-reels-top-actions">
            <button type="button" class="mf-reels-create-pill" onclick="window.openCreateReelModal && window.openCreateReelModal()">➕ Create</button>
            <button type="button" class="mf-reels-icon-btn" title="Shuffle Feed" onclick="window.refreshWisdomReels(true)">🔀</button>
            <button type="button" class="mf-reels-icon-btn" title="Close" onclick="window.closeWisdomReelsFeed()">&times;</button>
          </div>
        </div>
        <div class="mf-reels-cat-pills" id="mfReelsCatPills">
          <button type="button" data-cat="ALL" class="mf-reels-cat-pill ${activeCat==='ALL'?'active':''}" onclick="window.filterWisdomReels('ALL')">✨ All</button>
          <button type="button" data-cat="saved" class="mf-reels-cat-pill ${activeCat==='saved'?'active':''}" onclick="window.filterWisdomReels('saved')">❤️ Saved (${savedCount})</button>
          <button type="button" data-cat="mine" class="mf-reels-cat-pill ${activeCat==='mine'?'active':''}" onclick="window.filterWisdomReels('mine')">✍️ Meri Reels (${myCount})</button>
          <button type="button" data-cat="wisdom" class="mf-reels-cat-pill ${activeCat==='wisdom'?'active':''}" onclick="window.filterWisdomReels('wisdom')">🔥 Book Wisdom</button>
          <button type="button" data-cat="shayari" class="mf-reels-cat-pill ${activeCat==='shayari'?'active':''}" onclick="window.filterWisdomReels('shayari')">🥀 Shayari &amp; Novels</button>
          <button type="button" data-cat="focus" class="mf-reels-cat-pill ${activeCat==='focus'?'active':''}" onclick="window.filterWisdomReels('focus')">⚡ Focus Mindset</button>
        </div>
      </div>
      <div class="mf-reels-scroller" id="mfReelsScroller"></div>
    `;

    ov.style.display = 'flex';
    window.refreshWisdomReels(false, focusMatch);
  };

  window.closeWisdomReelsFeed = function () {
    stopReelSpeech();
    const ov = document.getElementById('mfWisdomReelsOverlay');
    if (ov) ov.style.display = 'none';
    if (typeof window.MindFocusReelsStudio?.refresh === 'function') {
      window.MindFocusReelsStudio.refresh();
    }
  };

  window.filterWisdomReels = function (cat) {
    stopReelSpeech();
    activeCat = cat || 'ALL';
    document.querySelectorAll('#mfReelsCatPills .mf-reels-cat-pill').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-cat') === activeCat);
    });
    window.refreshWisdomReels(false);
  };

  window.refreshWisdomReels = function (shuffle, focusMatch) {
    stopReelSpeech();
    const scroller = document.getElementById('mfReelsScroller');
    if (!scroller) return;
    activeReels = getMergedReelsList(activeCat, !!shuffle);

    if (!activeReels.length) {
      const emptyMsg = activeCat === 'saved'
        ? { title: 'Abhi koi Reel Save nahi hai ❤️', sub: 'Kisi bhi Reel par 🤍 Save button dabaye ya Double-Tap karein — sab aapke Profile aur yahaan Save ho jayega!', btn: '✨ All Reels Dekhein', fn: "window.filterWisdomReels('ALL')" }
        : { title: 'Aapne abhi apni koi Reel nahi daali ✍️', sub: 'Apni pasandida Shayari, kitab ki line ya khud ka vichar likh kar feed me daalein!', btn: '➕ Pehli Reel Daalein', fn: 'window.openCreateReelModal && window.openCreateReelModal()' };

      scroller.innerHTML = `
        <div class="mf-reel-slide" style="background:linear-gradient(160deg,#0f172a,#1e1b4b); padding:28px; text-align:center;">
          <div style="font-size:46px; margin-bottom:12px;">${activeCat === 'saved' ? '💝' : '✍️'}</div>
          <div style="font-size:19px; font-weight:800; color:#fff; margin-bottom:8px;">${emptyMsg.title}</div>
          <div style="font-size:13px; color:#cbd5e1; max-width:300px; line-height:1.5; margin-bottom:18px;">${emptyMsg.sub}</div>
          <button type="button" onclick="${emptyMsg.fn}" style="background:#f59e0b;color:#090d16;border:none;border-radius:999px;padding:11px 20px;font-weight:800;font-size:13px;cursor:pointer;">${emptyMsg.btn}</button>
        </div>
      `;
      return;
    }

    scroller.innerHTML = activeReels.map(function (r, idx) {
      const saved = isReelSaved(r.quote);
      const libIdx = isBookInLibrary(r.book);
      const inLib = libIdx >= 0;

      return `
        <div class="mf-reel-slide" id="mfReelSlide_${idx}" style="background:${r.bg || 'linear-gradient(160deg,#0f172a,#1e1b4b)'};" onclick="window.handleReelSlideTap(${idx}, event)">
          <div class="mf-reel-glow-orb" style="background:${r.orb || '#f59e0b'};"></div>
          <div class="mf-reel-heart-burst" id="mfReelHeartBurst_${idx}">❤️</div>

          <div class="mf-reel-card-body">
            <div class="mf-reel-tag-badge ${r.isUserReel ? 'mf-reel-user-badge' : ''}">${esc(r.badge)}</div>
            <div class="mf-reel-quote">“${esc(r.quote)}”</div>
            ${r.sub ? `<div class="mf-reel-sublesson">${esc(r.sub)}</div>` : ''}
            <div class="mf-reel-book-footer">
              <div class="mf-reel-book-pill">
                <div class="mf-reel-book-title">📖 ${esc(r.book)}</div>
                <div class="mf-reel-book-author">by ${esc(r.author)} • ${esc(r.tag)}</div>
              </div>
            </div>
          </div>

          <div class="mf-reel-action-rail" onclick="event.stopPropagation()">
            <button type="button" class="mf-reel-rail-btn" onclick="window.toggleSaveReelQuote(${idx})">
              <span class="mf-reel-rail-circle ${saved ? 'liked' : ''}" id="mfReelLikeCircle_${idx}">${saved ? '❤️' : '🤍'}</span>
              <span class="mf-reel-rail-lbl" id="mfReelLikeLbl_${idx}">${saved ? 'Saved' : 'Save'}</span>
            </button>

            <button type="button" class="mf-reel-rail-btn" onclick="window.speakReelSlide(${idx})">
              <span class="mf-reel-rail-circle mf-reel-speak-circle" id="mfReelSpeakCircle_${idx}">🔊</span>
              <span class="mf-reel-rail-lbl mf-reel-speak-lbl" id="mfReelSpeakLbl_${idx}">Suno</span>
            </button>

            <button type="button" class="mf-reel-rail-btn" onclick="window.downloadReelSlidePNG(${idx})">
              <span class="mf-reel-rail-circle">🖼️</span>
              <span class="mf-reel-rail-lbl">Status</span>
            </button>

            <button type="button" class="mf-reel-rail-btn" onclick="window.addOrOpenReelBook(${idx})">
              <span class="mf-reel-rail-circle ${inLib ? 'in-lib' : ''}" id="mfReelLibCircle_${idx}">${inLib ? '📖' : '➕'}</span>
              <span class="mf-reel-rail-lbl" id="mfReelLibLbl_${idx}">${inLib ? 'Open' : 'Library'}</span>
            </button>

            <button type="button" class="mf-reel-rail-btn" onclick="window.shareReelToWhatsApp(${idx})">
              <span class="mf-reel-rail-circle">💬</span>
              <span class="mf-reel-rail-lbl">Share</span>
            </button>

            <button type="button" class="mf-reel-rail-btn" onclick="window.copyReelText(${idx})">
              <span class="mf-reel-rail-circle">📋</span>
              <span class="mf-reel-rail-lbl">Copy</span>
            </button>
          </div>

          <div class="mf-reel-swipe-hint">${idx < activeReels.length - 1 ? '⬆️ Agle card ke liye swipe up karein' : '✨ Feed complete — shuffle dabayein'}</div>
        </div>
      `;
    }).join('');

    scroller.scrollTop = 0;
    if (focusMatch) {
      const targetIdx = activeReels.findIndex(function (it) {
        return it.id === focusMatch || String(it.quote).trim() === String(focusMatch).trim();
      });
      if (targetIdx > 0) {
        const el = document.getElementById('mfReelSlide_' + targetIdx);
        if (el) el.scrollIntoView({ behavior: 'auto' });
      }
    }
  };

  window.handleReelSlideTap = function (idx, ev) {
    if (ev && ev.target && ev.target.closest && ev.target.closest('.mf-reel-action-rail')) return;
    const now = Date.now();
    if (lastTapIdx === idx && now - lastTapTime < 360) {
      const burst = document.getElementById('mfReelHeartBurst_' + idx);
      if (burst) {
        burst.classList.remove('pop');
        void burst.offsetWidth;
        burst.classList.add('pop');
      }
      if (!isReelSaved(activeReels[idx]?.quote)) {
        window.toggleSaveReelQuote(idx, true);
      } else if (typeof window.showToast === 'function') {
        window.showToast('❤️ Pehle se Profile Saved Reels me hai!');
      }
      lastTapTime = 0;
      lastTapIdx = -1;
    } else {
      lastTapTime = now;
      lastTapIdx = idx;
    }
  };

  window.toggleSaveReelQuote = function (idx, forceSave) {
    const r = activeReels[idx];
    if (!r) return;
    const nowSaved = toggleSaveReelObject(r, forceSave);

    const circle = document.getElementById('mfReelLikeCircle_' + idx);
    const lbl = document.getElementById('mfReelLikeLbl_' + idx);
    if (circle) {
      circle.classList.toggle('liked', nowSaved);
      circle.innerText = nowSaved ? '❤️' : '🤍';
    }
    if (lbl) lbl.innerText = nowSaved ? 'Saved' : 'Save';

    if (typeof window.showToast === 'function') {
      window.showToast(nowSaved ? '❤️ Reel Profile me Save ho gayi!' : 'Saved Reels se hata diya gaya');
    }
  };

  window.speakReelSlide = function (idx) {
    const r = activeReels[idx];
    if (r) speakReelObj(r, idx);
  };

  window.downloadReelSlidePNG = function (idx) {
    const r = activeReels[idx];
    if (r) downloadReelStatusPNG(r);
  };

  window.addOrOpenReelBook = function (idx) {
    const r = activeReels[idx];
    if (!r) return;
    const existingIdx = isBookInLibrary(r.book);
    if (existingIdx >= 0) {
      window.closeWisdomReelsFeed();
      if (typeof window.openBookDetailViewByIndex === 'function') {
        window.openBookDetailViewByIndex(existingIdx);
      }
      return;
    }

    if (window.state && Array.isArray(window.state.books)) {
      window.state.books.unshift({
        id: 'book_reel_' + Date.now(),
        no: 'book ' + (window.state.books.length + 1),
        title: r.book,
        author: r.author,
        category: r.cat === 'shayari' ? 'Shayari / Literature' : 'Self-Help & Mindset',
        language: r.cat === 'shayari' ? 'HINDI' : 'ENGLISH',
        status: 'WISHLIST',
        current_page: 0,
        pages: 220,
        takeaway: r.sub || r.quote,
        cover: 'cover_placeholder.jpg'
      });
      if (typeof window.saveBooks === 'function') window.saveBooks();
      if (typeof window.renderLibraryView === 'function') window.renderLibraryView();
      if (typeof window.renderHomeStats === 'function') window.renderHomeStats();

      const circle = document.getElementById('mfReelLibCircle_' + idx);
      const lbl = document.getElementById('mfReelLibLbl_' + idx);
      if (circle) {
        circle.classList.add('in-lib');
        circle.innerText = '📖';
      }
      if (lbl) lbl.innerText = 'Open';
      if (typeof window.showToast === 'function') {
        window.showToast(`📚 "${r.book}" Library me add ho gayi!`);
      }
    }
  };

  window.copyReelText = function (idx) {
    const r = activeReels[idx];
    if (!r) return;
    const txt = `"${r.quote}"\n\n— ${r.book} (${r.author})`;
    copyFallback(txt);
    if (typeof window.showToast === 'function') window.showToast('📋 Quote copied!');
  };

  window.shareReelToWhatsApp = function (idx) {
    const r = activeReels[idx];
    if (!r) return;
    const txt = `✨ *${r.book}* (${r.author})\n\n"${r.quote}"\n\n${r.sub ? '💡 ' + r.sub + '\n\n' : ''}— Shared via Mind Focus Books`;
    if (window.Android && typeof window.Android.shareTextToWhatsApp === 'function') {
      try {
        window.Android.shareTextToWhatsApp(txt);
        return;
      } catch (e) {}
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
  };

  function injectExploreReelsBanner() {
    const expView = document.getElementById('viewExplore');
    if (!expView || document.getElementById('mfExploreReelsBanner')) return;
    const b = document.createElement('div');
    b.id = 'mfExploreReelsBanner';
    b.className = 'mf-explore-reels-banner';
    b.onclick = function () { window.openWisdomReelsFeed('ALL'); };
    b.innerHTML = `
      <div>
        <div style="font-size:14.5px; font-weight:800; color:#ffffff;">🎬 Swipe-Up Wisdom &amp; Shayari Reels</div>
        <div style="font-size:11.5px; color:#d8b4fe; margin-top:2px;">Save karein, Voice Suno &amp; Apni khud ki Reel daalein</div>
      </div>
      <div style="background:#f59e0b; color:#090d16; padding:7px 12px; border-radius:999px; font-size:12px; font-weight:800; white-space:nowrap;">
        Open Feed &rsaquo;
      </div>
    `;
    const firstHeader = expView.querySelector('.view-header-block');
    if (firstHeader && firstHeader.nextSibling) {
      expView.insertBefore(b, firstHeader.nextSibling);
    } else {
      expView.prepend(b);
    }
  }

  // Shared API for Profile Reels Studio
  window.MindFocusWisdomReels = {
    CURATED_REELS: CURATED_REELS,
    getUserReels: getUserReels,
    getSavedReels: getSavedReels,
    isReelSaved: isReelSaved,
    toggleSaveReelObject: toggleSaveReelObject,
    downloadReelStatusPNG: downloadReelStatusPNG,
    speakReel: speakReelObj,
    stopSpeech: stopReelSpeech,
    copyText: copyFallback,
    refreshFeedIfOpen: function () {
      const ov = document.getElementById('mfWisdomReelsOverlay');
      if (ov && ov.style.display === 'flex') {
        window.refreshWisdomReels(false);
      }
      refreshPillsAndHooks();
    }
  };

  function boot() {
    injectExploreReelsBanner();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 180); });
  } else {
    setTimeout(boot, 180);
  }
})();
