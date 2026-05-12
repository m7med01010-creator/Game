/* ============================================
   For Lanya 🤍  — Cute Cat Anniversary Game
   ============================================ */
(() => {
  'use strict';

  // ---------- Constants ----------
  const ANNIVERSARY_START = new Date(2026, 0, 20); // Jan 20, 2026 (month is 0-indexed)
  const STORAGE_KEY = 'lanya-cat-game-v1';

  const CATS = {
    mila:  { name: 'Mila',  hint: 'tap and hold to pet 💕',   game: 'pet'    },
    gurpa: { name: 'Gurpa', hint: 'drag the fish to her 🐟',   game: 'feed'   },
    pamo:  { name: 'Pamo',  hint: 'drag the yarn — she\'ll chase 🧶', game: 'yarn' },
    mica:  { name: 'Mica',  hint: 'swipe to brush her fur ✨',  game: 'brush'  },
    luna:  { name: 'Luna',  hint: 'tap her gently 🤍',          game: 'luna'   },
  };

  const MEMORIES = {
    mila: {
      date: 'a day at So Delicious',
      title: 'our first time seeing each other',
      text: 'black tank top, leather jacket. you came out pretending to film a tiktok. i almost got hit by a car thinking about you. best day of my life.',
      cat: 'mila',
    },
    gurpa: {
      date: 'february 14',
      title: 'valentine\'s park',
      text: 'i brought you nugget and a cat headband that reminded me of luna. your dad was praying nearby. that hug — my hand on your waist — i\'ll never forget it.',
      cat: 'gurpa',
    },
    pamo: {
      date: 'the coffee shop',
      title: 'time stopped',
      text: 'you sat next to me. i pulled you close, and your head landed on my chest. that hug felt like home.',
      cat: 'pamo',
    },
    mica: {
      date: 'every day',
      title: 'things about you',
      text: 'you are soft, sentimental, and the most loving person i know. you feel everything deeply. you are my fishy, my love, my darling, my wife.',
      cat: 'mica',
    },
  };

  // ---------- State (loaded / persisted) ----------
  const defaultState = {
    seen: false,
    met: { mila: false, gurpa: false, pamo: false, mica: false, luna: false },
    memories: { mila: false, gurpa: false, pamo: false, mica: false },
    audio: false,
  };
  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return { ...defaultState, ...parsed, met: { ...defaultState.met, ...(parsed.met||{}) }, memories: { ...defaultState.memories, ...(parsed.memories||{}) } };
    } catch { return { ...defaultState }; }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  // ---------- Helpers ----------
  const $  = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const dist = (x1, y1, x2, y2) => Math.hypot(x2-x1, y2-y1);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Scene routing ----------
  const SCENES = ['scene-opening', 'scene-hub', 'scene-cat', 'scene-memory', 'scene-book', 'scene-final'];
  function showScene(id, { keepTopBar = true } = {}) {
    SCENES.forEach(s => {
      const el = document.getElementById(s);
      if (!el) return;
      const isTarget = (s === id);
      el.classList.toggle('active', isTarget);
      el.hidden = !isTarget;
    });
    const topBar = $('#topBar');
    if (topBar) {
      topBar.hidden = !keepTopBar || (id === 'scene-opening');
    }
    // Scroll to top on scene change
    const el = document.getElementById(id);
    if (el) el.scrollTop = 0;
  }

  // ---------- Top bar / love meter ----------
  function refreshLoveMeter(animateCat) {
    $$('.meter-slot').forEach(slot => {
      const cat = slot.dataset.cat;
      const filled = !!state.met[cat];
      const wasFilled = slot.classList.contains('filled');
      slot.classList.toggle('filled', filled);
      if (filled && !wasFilled && cat === animateCat) {
        slot.classList.add('just-filled');
        setTimeout(() => slot.classList.remove('just-filled'), 700);
      }
    });
  }

  function refreshMemoryBadge() {
    const count = Object.values(state.memories).filter(Boolean).length;
    $('#memoryCount').textContent = count;
  }

  function refreshHub() {
    const allOthersMet = ['mila', 'gurpa', 'pamo', 'mica'].every(c => state.met[c]);
    $$('.cat-card').forEach(card => {
      const cat = card.dataset.cat;
      card.classList.toggle('met', !!state.met[cat]);
      if (cat === 'luna') {
        card.classList.toggle('locked', !allOthersMet && !state.met.luna);
        card.classList.toggle('ready', allOthersMet && !state.met.luna);
      }
    });
    const remaining = ['mila', 'gurpa', 'pamo', 'mica'].filter(c => !state.met[c]).length;
    const hubSub = $('#hubSub');
    if (state.met.luna) {
      hubSub.textContent = 'visit them any time you miss them 🤍';
    } else if (allOthersMet) {
      hubSub.textContent = 'luna is ready for you 🤍';
    } else if (remaining < 4) {
      hubSub.textContent = `${4 - remaining} of 4 said hi — keep going 💕`;
    } else {
      hubSub.textContent = 'tap a kitty to say hi 🤍';
    }
  }

  // ---------- Particles ----------
  const particleLayer = $('#particleLayer');

  function spawnHeart(x, y, color) {
    if (reducedMotion) return;
    const el = document.createElement('div');
    el.className = 'particle heart';
    if (color) el.style.color = color;
    const size = 14 + Math.random() * 14;
    el.style.left = (x - size/2) + 'px';
    el.style.top  = (y - size/2) + 'px';
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.setProperty('--dx', (Math.random()*120 - 60) + 'px');
    el.style.setProperty('--dy', -(80 + Math.random()*80) + 'px');
    el.style.setProperty('--rot', (Math.random()*60 - 30) + 'deg');
    el.innerHTML = '<svg viewBox="0 0 32 32"><use href="#heart"/></svg>';
    particleLayer.appendChild(el);
    setTimeout(() => el.remove(), 1500);
  }

  function spawnSparkle(x, y) {
    if (reducedMotion) return;
    const el = document.createElement('div');
    el.className = 'particle sparkle';
    const size = 10 + Math.random() * 8;
    el.style.left = (x - size/2) + 'px';
    el.style.top  = (y - size/2) + 'px';
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.setProperty('--dx', (Math.random()*80 - 40) + 'px');
    el.style.setProperty('--dy', -(40 + Math.random()*40) + 'px');
    el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/></svg>';
    particleLayer.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  function spawnFur(x, y, color = '#c2bec6') {
    if (reducedMotion) return;
    const el = document.createElement('div');
    el.className = 'particle fur';
    el.style.background = color;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.setProperty('--dx', (Math.random()*120 - 60) + 'px');
    el.style.setProperty('--dy', -(60 + Math.random()*60) + 'px');
    particleLayer.appendChild(el);
    setTimeout(() => el.remove(), 1700);
  }

  function burstHearts(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => spawnHeart(x + (Math.random()*40-20), y + (Math.random()*20-10)), i * 50);
    }
  }

  // ---------- Audio (Web Audio API, generated) ----------
  let audioCtx = null;
  let purrNodes = null;

  function ensureAudio() {
    if (!state.audio) return null;
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch { return null; }
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playMeow() {
    const ctx = ensureAudio(); if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    const now = ctx.currentTime;
    o.frequency.setValueAtTime(620, now);
    o.frequency.exponentialRampToValueAtTime(820, now + 0.12);
    o.frequency.exponentialRampToValueAtTime(540, now + 0.35);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.18, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.5);
  }

  function playSparkle() {
    const ctx = ensureAudio(); if (!ctx) return;
    const now = ctx.currentTime;
    [880, 1320, 1760].forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, now + i*0.06);
      g.gain.setValueAtTime(0.0001, now + i*0.06);
      g.gain.exponentialRampToValueAtTime(0.08, now + i*0.06 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i*0.06 + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(now + i*0.06);
      o.stop(now + i*0.06 + 0.35);
    });
  }

  function startPurr() {
    const ctx = ensureAudio(); if (!ctx) return;
    if (purrNodes) return;
    const o = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = 60;
    lfo.frequency.value = 20;
    lfoGain.gain.value = 18;
    lfo.connect(lfoGain).connect(o.frequency);
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.3);
    o.connect(g).connect(ctx.destination);
    o.start(); lfo.start();
    purrNodes = { o, lfo, g };
  }
  function stopPurr() {
    if (!purrNodes || !audioCtx) return;
    const { o, lfo, g } = purrNodes;
    const now = audioCtx.currentTime;
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(g.gain.value, now);
    g.gain.linearRampToValueAtTime(0, now + 0.2);
    o.stop(now + 0.3); lfo.stop(now + 0.3);
    purrNodes = null;
  }

  function playPad() {
    const ctx = ensureAudio(); if (!ctx) return;
    const now = ctx.currentTime;
    [261.63, 329.63, 392, 523.25].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + i*0.15);
      g.gain.exponentialRampToValueAtTime(0.05, now + i*0.15 + 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i*0.15 + 2.5);
      o.connect(g).connect(ctx.destination);
      o.start(now + i*0.15);
      o.stop(now + i*0.15 + 2.6);
    });
  }

  // ---------- Toggle audio ----------
  function setAudio(on) {
    state.audio = on;
    saveState();
    $('#audioOn').style.display  = on ? 'block' : 'none';
    $('#audioOff').style.display = on ? 'none'  : 'block';
    if (!on) { stopPurr(); }
    else { ensureAudio(); }
  }

  // ---------- Opening ----------
  $('#beginBtn').addEventListener('click', () => {
    state.seen = true; saveState();
    showScene('scene-hub');
    refreshHub();
    refreshLoveMeter();
    refreshMemoryBadge();
  });

  // ---------- Hub: cat selection ----------
  $$('.cat-card').forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.dataset.cat;
      if (card.classList.contains('locked')) {
        // tiny shake to indicate locked
        card.animate(
          [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }],
          { duration: 250 }
        );
        return;
      }
      openCat(cat);
    });
  });

  $('#backToHub').addEventListener('click', () => {
    cleanupCatScene();
    showScene('scene-hub');
    refreshHub();
  });

  // ---------- Memory book ----------
  $('#memoryBookBtn').addEventListener('click', openBook);
  $('#closeBookBtn').addEventListener('click', () => {
    // return to whatever was last meaningful — default to hub
    showScene(lastMainScene);
  });

  let lastMainScene = 'scene-hub';
  function rememberMain(id) { lastMainScene = id; }

  function openBook() {
    rememberMain(currentSceneId());
    const pages = $('#bookPages');
    pages.innerHTML = '';
    const unlocked = Object.keys(MEMORIES).filter(k => state.memories[k]);
    if (unlocked.length === 0) {
      pages.innerHTML = '<div class="book-empty">no memories yet 💭<br/>play with a kitty to unlock one</div>';
    } else {
      unlocked.forEach(key => {
        const m = MEMORIES[key];
        const page = document.createElement('div');
        page.className = 'book-page';
        page.innerHTML = `
          <div class="book-page-photo"><svg viewBox="0 0 200 220"><use href="#cat-${m.cat}"/></svg></div>
          <div>
            <div class="book-page-date">${m.date}</div>
            <div class="book-page-text">${m.text}</div>
          </div>
        `;
        pages.appendChild(page);
      });
    }
    showScene('scene-book');
  }

  function currentSceneId() {
    return SCENES.find(s => {
      const el = document.getElementById(s);
      return el && el.classList.contains('active');
    }) || 'scene-hub';
  }

  // ---------- Polaroid popup ----------
  let polaroidAfter = null;
  function showPolaroid(key, after) {
    const m = MEMORIES[key];
    if (!m) { if (after) after(); return; }
    polaroidAfter = after || null;
    $('#polaroidPhoto').innerHTML = `<svg viewBox="0 0 200 220"><use href="#cat-${m.cat}"/></svg><div class="photo-overlay">${m.title}</div>`;
    $('#polaroidDate').textContent = m.date;
    $('#polaroidText').textContent = m.text;
    showScene('scene-memory');
    playSparkle();
  }
  $('#closePolaroidBtn').addEventListener('click', () => {
    const cb = polaroidAfter; polaroidAfter = null;
    if (cb) cb();
    else showScene('scene-hub');
  });

  // ---------- Per-cat interactions ----------
  let activeCat = null;
  let cleanupFns = [];

  function cleanupCatScene() {
    stopPurr();
    cleanupFns.forEach(fn => { try { fn(); } catch {} });
    cleanupFns = [];
    activeCat = null;
    const big = $('#bigCat');
    big.className = 'big-cat';
    $('#yarnProp').hidden = true;
    $('#fishProp').hidden = true;
    $('#brushProp').hidden = true;
    $('#miniProgressFill').style.width = '0%';
  }

  function openCat(catKey) {
    cleanupCatScene();
    activeCat = catKey;
    const cfg = CATS[catKey];
    $('#catStageTitle').textContent = cfg.name;
    $('#catStageHint').textContent = cfg.hint;
    $('#bigCatUse').setAttribute('href', `#cat-${catKey}`);
    showScene('scene-cat');
    setTimeout(() => setupGame(catKey), 60);
  }

  function setupGame(catKey) {
    const cfg = CATS[catKey];
    switch (cfg.game) {
      case 'pet':   return setupPet();
      case 'feed':  return setupFeed();
      case 'yarn':  return setupYarn();
      case 'brush': return setupBrush();
      case 'luna':  return setupLuna();
    }
  }

  // -- Helpers for per-cat games --
  function getRect(el) { return el.getBoundingClientRect(); }
  function setProgress(p) {
    $('#miniProgressFill').style.width = clamp(p, 0, 100) + '%';
  }

  function completeCat(catKey, opts = {}) {
    if (state.met[catKey]) {
      // already done — just go back to hub
      cleanupCatScene();
      showScene('scene-hub');
      refreshHub();
      return;
    }
    state.met[catKey] = true;
    if (MEMORIES[catKey]) state.memories[catKey] = true;
    saveState();
    refreshLoveMeter(catKey);
    refreshMemoryBadge();

    const stage = $('#catStageArea');
    const r = getRect(stage);
    burstHearts(r.left + r.width/2, r.top + r.height/2, 14);
    playSparkle();

    setTimeout(() => {
      if (catKey === 'luna') {
        // Luna goes straight to final scene
        cleanupCatScene();
        showScene('scene-final');
        runFinale();
      } else if (MEMORIES[catKey]) {
        showPolaroid(catKey, () => {
          cleanupCatScene();
          showScene('scene-hub');
          refreshHub();
        });
      } else {
        cleanupCatScene();
        showScene('scene-hub');
        refreshHub();
      }
    }, opts.delay ?? 900);
  }

  // ---- Game 1: Mila — pet & purr ----
  function setupPet() {
    const big = $('#bigCat');
    setProgress(0);
    let love = 0;
    let holding = false;
    let interval = null;
    let purrTimer = null;

    const onDown = (e) => {
      e.preventDefault();
      holding = true;
      big.classList.add('purring', 'eyes-closed');
      startPurr();
      const pt = (e.touches ? e.touches[0] : e);
      spawnHeart(pt.clientX, pt.clientY);
      interval = setInterval(() => {
        love += 4;
        setProgress(love);
        const rect = getRect(big);
        spawnHeart(rect.left + rect.width/2 + (Math.random()*60-30), rect.top + 40);
        if (love >= 100) {
          clearInterval(interval); interval = null;
          stopPurr();
          big.classList.remove('purring');
          completeCat('mila');
        }
      }, 220);
    };
    const onUp = () => {
      if (!holding) return;
      holding = false;
      big.classList.remove('purring', 'eyes-closed');
      stopPurr();
      if (interval) { clearInterval(interval); interval = null; }
    };

    big.addEventListener('pointerdown', onDown, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    cleanupFns.push(() => {
      big.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (interval) clearInterval(interval);
      if (purrTimer) clearTimeout(purrTimer);
      stopPurr();
    });
  }

  // ---- Game 2: Gurpa — drag fish to mouth ----
  function setupFeed() {
    const big = $('#bigCat');
    const fish = $('#fishProp');
    fish.hidden = false;
    setProgress(0);
    let fed = 0;
    const needed = 3;

    function placeFish() {
      const stage = $('#catStageArea');
      const sr = getRect(stage);
      // Random corner, bottom area
      const side = Math.random() < 0.5 ? 'left' : 'right';
      fish.style.left = (side === 'left' ? 24 : sr.width - 100) + 'px';
      fish.style.top  = (sr.height - 90) + 'px';
      fish.style.right = 'auto';
      fish.style.bottom = 'auto';
      fish.style.transform = '';
      fish.style.opacity = '1';
    }
    placeFish();

    let drag = null;
    const onDown = (e) => {
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      const r = getRect(fish);
      drag = { dx: pt.clientX - r.left, dy: pt.clientY - r.top };
      fish.classList.add('dragging');
      fish.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!drag) return;
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      const stage = $('#catStageArea');
      const sr = getRect(stage);
      const x = pt.clientX - sr.left - drag.dx;
      const y = pt.clientY - sr.top  - drag.dy;
      fish.style.left = x + 'px';
      fish.style.top  = y + 'px';
    };
    const onUp = (e) => {
      if (!drag) return;
      drag = null;
      fish.classList.remove('dragging');
      // Check overlap with cat mouth area
      const fr = getRect(fish);
      const br = getRect(big);
      const fishCx = fr.left + fr.width/2;
      const fishCy = fr.top + fr.height/2;
      const mouthX = br.left + br.width/2;
      const mouthY = br.top + br.height * 0.55;
      if (dist(fishCx, fishCy, mouthX, mouthY) < 70) {
        // Munch!
        fed++;
        fish.style.opacity = '0';
        big.classList.add('bounce');
        setTimeout(() => big.classList.remove('bounce'), 500);
        spawnHeart(mouthX, mouthY);
        spawnHeart(mouthX-10, mouthY-10);
        playMeow();
        setProgress((fed / needed) * 100);
        if (fed >= needed) {
          completeCat('gurpa');
        } else {
          setTimeout(placeFish, 400);
        }
      } else {
        // Snap back
        fish.style.transition = 'left 0.3s, top 0.3s';
        placeFish();
        setTimeout(() => fish.style.transition = '', 350);
      }
    };

    fish.addEventListener('pointerdown', onDown, { passive: false });
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    cleanupFns.push(() => {
      fish.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    });
  }

  // ---- Game 3: Pamo — yarn chase ----
  function setupYarn() {
    const big = $('#bigCat');
    const yarn = $('#yarnProp');
    yarn.hidden = false;
    setProgress(0);
    let pounces = 0;
    const needed = 3;
    let drag = null;
    let isMoving = false;
    let stopTimer = null;

    function place(x, y) {
      const stage = $('#catStageArea');
      const sr = getRect(stage);
      yarn.style.left = clamp(x, 0, sr.width - 70) + 'px';
      yarn.style.top  = clamp(y, 0, sr.height - 70) + 'px';
      yarn.style.right = 'auto';
      yarn.style.bottom = 'auto';
    }
    const stage = $('#catStageArea');
    const sr0 = getRect(stage);
    place(sr0.width - 90, sr0.height - 90);

    function trackYarn() {
      // Subtle tilt toward yarn — CSS can't reach into <use> shadow tree
      // for individual head rotation, so we tilt the whole cat slightly.
      const br = getRect(big);
      const yr = getRect(yarn);
      const cx = br.left + br.width/2;
      const dx = yr.left + yr.width/2 - cx;
      const tilt = clamp(dx * 0.04, -6, 6);
      big.style.transform = `rotate(${tilt}deg) translateY(-2px)`;
      big.classList.add('happy');
    }

    function pounceIfStill() {
      if (!isMoving) return;
      isMoving = false;
      // Cat pounces toward yarn
      big.classList.add('bounce');
      setTimeout(() => big.classList.remove('bounce'), 500);
      const yr = getRect(yarn);
      spawnHeart(yr.left + yr.width/2, yr.top + yr.height/2);
      spawnSparkle(yr.left + yr.width/2 + 12, yr.top + 6);
      pounces++;
      setProgress((pounces / needed) * 100);
      playMeow();
      if (pounces >= needed) {
        big.classList.remove('happy');
        completeCat('pamo');
      }
    }

    const onDown = (e) => {
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      const r = getRect(yarn);
      drag = { dx: pt.clientX - r.left, dy: pt.clientY - r.top };
      yarn.classList.add('dragging');
      isMoving = true;
      yarn.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!drag) return;
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      const sr = getRect(stage);
      place(pt.clientX - sr.left - drag.dx, pt.clientY - sr.top - drag.dy);
      lastMove = Date.now();
      isMoving = true;
      trackYarn();
      if (stopTimer) clearTimeout(stopTimer);
      stopTimer = setTimeout(pounceIfStill, 280);
    };
    const onUp = () => {
      if (!drag) return;
      drag = null;
      yarn.classList.remove('dragging');
      if (stopTimer) clearTimeout(stopTimer);
      stopTimer = setTimeout(pounceIfStill, 200);
    };

    yarn.addEventListener('pointerdown', onDown, { passive: false });
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    cleanupFns.push(() => {
      yarn.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (stopTimer) clearTimeout(stopTimer);
      big.style.transform = '';
      big.classList.remove('happy');
    });
  }

  // ---- Game 4: Mica — brushing ----
  function setupBrush() {
    const big = $('#bigCat');
    const brush = $('#brushProp');
    brush.hidden = false;
    setProgress(0);
    let love = 0;
    let drag = null;
    let lastFur = 0;

    const stage = $('#catStageArea');
    const sr0 = getRect(stage);
    brush.style.left = (sr0.width - 90) + 'px';
    brush.style.top  = (sr0.height - 90) + 'px';
    brush.style.right = 'auto';
    brush.style.bottom = 'auto';

    const onDown = (e) => {
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      const r = getRect(brush);
      drag = { dx: pt.clientX - r.left, dy: pt.clientY - r.top };
      brush.classList.add('dragging');
      brush.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!drag) return;
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      const sr = getRect(stage);
      brush.style.left = (pt.clientX - sr.left - drag.dx) + 'px';
      brush.style.top  = (pt.clientY - sr.top  - drag.dy) + 'px';

      // Check overlap with cat body
      const br = getRect(big);
      const ber = getRect(brush);
      const overlap = !(ber.right < br.left || ber.left > br.right || ber.bottom < br.top || ber.top > br.bottom);
      if (overlap) {
        const now = Date.now();
        if (now - lastFur > 90) {
          lastFur = now;
          love += 3;
          setProgress(love);
          const fx = ber.left + ber.width/2 + (Math.random()*40-20);
          const fy = ber.top  + ber.height/2;
          spawnFur(fx, fy, '#d6d2da');
          if (Math.random() < 0.4) spawnHeart(fx, fy);
          big.classList.add('happy-stretch');
          setTimeout(() => big.classList.remove('happy-stretch'), 1200);
          if (love >= 100) {
            completeCat('mica');
          }
        }
      }
    };
    const onUp = () => {
      if (!drag) return;
      drag = null;
      brush.classList.remove('dragging');
    };

    brush.addEventListener('pointerdown', onDown, { passive: false });
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    cleanupFns.push(() => {
      brush.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    });
  }

  // ---- Game 5: Luna — heart finale ----
  function setupLuna() {
    const big = $('#bigCat');
    setProgress(0);
    let love = 0;
    big.classList.add('heart-pulse');

    const onDown = (e) => {
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      love += 18;
      setProgress(love);
      spawnHeart(pt.clientX, pt.clientY, '#FF6B8B');
      spawnHeart(pt.clientX + 10, pt.clientY - 10, '#FF9DB5');
      spawnSparkle(pt.clientX - 10, pt.clientY + 10);
      playSparkle();
      if (love >= 100) {
        // Big finale moment
        big.style.transition = 'transform 1.5s cubic-bezier(.6,-0.2,.3,1.4)';
        big.style.transform = 'scale(8)';
        const heart = big.querySelector('.heart-marking');
        if (heart) {
          heart.style.transition = 'transform 1.4s ease-in, filter 1.4s';
          heart.style.transform = 'scale(1.4)';
          heart.style.filter = 'drop-shadow(0 0 40px #FF6B8B)';
        }
        setTimeout(() => completeCat('luna', { delay: 0 }), 1400);
      }
    };
    big.addEventListener('pointerdown', onDown, { passive: false });
    cleanupFns.push(() => {
      big.removeEventListener('pointerdown', onDown);
      big.classList.remove('heart-pulse');
      big.style.transform = '';
      big.style.transition = '';
      const heart = big.querySelector('.heart-marking');
      if (heart) { heart.style.transform = ''; heart.style.filter = ''; heart.style.transition = ''; }
    });
  }

  // ---------- Finale ----------
  function runFinale() {
    // Update days counter
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(ANNIVERSARY_START); start.setHours(0,0,0,0);
    const ms = today - start;
    const days = Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
    const el = $('#dayCount');
    el.textContent = '0';
    // Animate counter
    const dur = 1200;
    const t0 = performance.now();
    function step(t) {
      const p = clamp((t - t0) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * days);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = days;
    }
    requestAnimationFrame(step);

    // Confetti + hearts
    playPad();
    setTimeout(playSparkle, 600);
    const colors = ['#FF6B8B', '#FFB088', '#F2C94C', '#C77DFF', '#7EC8E3', '#FAF6F0'];
    for (let i = 0; i < 60; i++) {
      setTimeout(() => {
        const c = document.createElement('div');
        c.className = 'confetti';
        c.style.left = Math.random()*100 + 'vw';
        c.style.background = colors[Math.floor(Math.random()*colors.length)];
        c.style.setProperty('--dx', (Math.random()*200-100) + 'px');
        c.style.animationDuration = (3 + Math.random()*2) + 's';
        particleLayer.appendChild(c);
        setTimeout(() => c.remove(), 5500);
      }, i * 80);
    }
    // Heart shower
    if (!reducedMotion) {
      for (let i = 0; i < 20; i++) {
        setTimeout(() => spawnHeart(Math.random()*window.innerWidth, window.innerHeight - 40), 800 + i*120);
      }
    }
  }

  $('#replayHubBtn').addEventListener('click', () => {
    showScene('scene-hub');
    refreshHub();
  });
  $('#replayAllBtn').addEventListener('click', () => {
    if (!confirm('start over from the beginning? your memories stay saved 🤍')) return;
    state.met = { ...defaultState.met };
    // keep memories unlocked so the book stays full
    state.seen = false;
    saveState();
    refreshLoveMeter();
    refreshHub();
    showScene('scene-opening', { keepTopBar: false });
  });

  // ---------- Audio toggle ----------
  $('#audioToggle').addEventListener('click', () => setAudio(!state.audio));

  // ---------- Boot ----------
  function boot() {
    setAudio(state.audio);
    refreshLoveMeter();
    refreshMemoryBadge();
    refreshHub();
    if (state.seen) {
      // Skip opening for returning visitors
      if (state.met.luna) {
        // Player completed — show hub by default (final is reachable via Luna replay)
        showScene('scene-hub');
      } else {
        showScene('scene-hub');
      }
    } else {
      showScene('scene-opening', { keepTopBar: false });
    }
  }

  // Prevent context menu / long-press menus on touch
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.cat-stage-area, .cat-card, .big-cat, .prop')) e.preventDefault();
  });

  boot();
})();
