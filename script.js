/* =========================================================
   a little secret — for Lanya 🤍
   ========================================================= */
'use strict';

const PASSCODE_HASH = '736e537f0f664a3d8208e88c114f2c5a16fff5800e5c146b0b83b1c43213d003';
const ANNIVERSARY = new Date('2026-05-20T20:00:00');
const BLOOM_CAPTION = 'I wore your favorite today.';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  initLockScreen();
  initGiftBox();
  initWaxSeal();
  initSongCard();
  initHiddenDuck();
  initRevealOnScroll();
  initPhoneTaps();
  initCountdown();
  initFallbackChecks();

  if (sessionStorage.getItem('unlocked') === '1') {
    unlockImmediate();
  }
});

/* ---------------------------------------------------------
   LOCK SCREEN
   --------------------------------------------------------- */
function initLockScreen() {
  const lock = $('#lock-screen');
  const dots = $$('.pin-dot', lock);
  const hint = $('#pin-hint');
  let buffer = '';
  let wrongAttempts = 0;

  function renderDots() {
    dots.forEach((d, i) => d.classList.toggle('filled', i < buffer.length));
  }

  function shakeReset(message) {
    lock.classList.add('shake');
    setTimeout(() => lock.classList.remove('shake'), 500);
    wrongAttempts++;
    hint.textContent = message;
    hint.classList.add('wrong');
    buffer = '';
    renderDots();
    setTimeout(() => hint.classList.remove('wrong'), 1800);
  }

  async function press(key) {
    if (buffer.length >= 4) return;
    buffer += key;
    renderDots();

    if (buffer.length === 4) {
      const h = await sha256(buffer);
      if (h === PASSCODE_HASH) {
        unlock();
      } else {
        const msg = wrongAttempts === 0
          ? 'the day the world got lucky 🤍'
          : 'try again, my baby — i made it for you.';
        shakeReset(msg);
      }
    }
  }

  function backspace() {
    buffer = buffer.slice(0, -1);
    renderDots();
  }

  $$('.pin-key', lock).forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      const key = btn.dataset.key;
      if (action === 'back') backspace();
      else if (key) press(key);
    }, { passive: true });
  });

  document.addEventListener('keydown', (e) => {
    if (lock.classList.contains('hidden')) return;
    if (e.key >= '0' && e.key <= '9') press(e.key);
    else if (e.key === 'Backspace') backspace();
  });
}

function unlock() {
  const lock = $('#lock-screen');
  const content = $('#content');
  lock.classList.add('unlocking');
  setTimeout(() => {
    lock.classList.add('hidden');
    content.removeAttribute('aria-hidden');
    sessionStorage.setItem('unlocked', '1');
    startBloom();
  }, 900);
}

function unlockImmediate() {
  const lock = $('#lock-screen');
  const content = $('#content');
  lock.classList.add('hidden');
  content.removeAttribute('aria-hidden');
  startBloom();
}

/* ---------------------------------------------------------
   BLOOM CAPTION (typewriter)
   --------------------------------------------------------- */
function startBloom() {
  const caption = $('#bloom-caption');
  if (!caption) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    caption.textContent = BLOOM_CAPTION;
    caption.classList.add('done');
    return;
  }

  caption.textContent = '';
  let i = 0;
  const delay = 4400;
  setTimeout(() => {
    const tick = () => {
      caption.textContent = BLOOM_CAPTION.slice(0, i + 1);
      i++;
      if (i < BLOOM_CAPTION.length) {
        setTimeout(tick, 70);
      } else {
        caption.classList.add('done');
      }
    };
    tick();
  }, delay);
}

/* ---------------------------------------------------------
   GIFT BOX
   --------------------------------------------------------- */
function initGiftBox() {
  const gift = $('#gift');
  const hint = $('#gift-hint');
  if (!gift) return;

  gift.addEventListener('click', () => {
    if (gift.classList.contains('opened')) return;
    gift.classList.add('opened');
    hint.classList.add('fading');
    setTimeout(() => {
      const letter = $('#page-letter');
      if (letter) letter.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 1700);
  }, { passive: true });
}

/* ---------------------------------------------------------
   WAX SEAL → LETTER
   --------------------------------------------------------- */
function initWaxSeal() {
  const seal = $('#wax-seal');
  const envelope = $('#envelope');
  const letter = $('#letter');
  if (!seal || !envelope || !letter) return;

  seal.addEventListener('click', () => {
    if (envelope.classList.contains('opened')) return;
    envelope.classList.add('opened');
    setTimeout(() => {
      envelope.classList.add('hidden-out');
      letter.classList.add('visible');
      requestAnimationFrame(() => letter.classList.add('shown'));
    }, 700);
  }, { passive: true });
}

/* ---------------------------------------------------------
   SONG CARD
   --------------------------------------------------------- */
function initSongCard() {
  const card = $('#song-card');
  if (!card) return;
  card.addEventListener('click', () => {
    card.classList.remove('pulsing');
    void card.offsetWidth;
    card.classList.add('pulsing');
  }, { passive: true });
}

/* ---------------------------------------------------------
   HIDDEN DUCK
   --------------------------------------------------------- */
function initHiddenDuck() {
  const duck = $('#hidden-duck');
  const msg = $('#duck-found');
  if (!duck || !msg) return;

  const messages = [
    'quack 🦆 (it\'s Nugget. he says hi.)',
    'Nugget remembers you. always.',
    'he\'s on your nightstand, waiting.',
  ];
  let i = 0;

  function reveal() {
    duck.classList.add('found');
    msg.textContent = messages[i % messages.length];
    msg.classList.add('shown');
    i++;
    setTimeout(() => duck.classList.remove('found'), 800);
  }

  duck.addEventListener('click', reveal);
  duck.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); }
  });
}

/* ---------------------------------------------------------
   REVEAL ON SCROLL
   --------------------------------------------------------- */
function initRevealOnScroll() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = $$('.memory-card, .sticker, .cat-card, .little-list li, .phone, .promise-card, .signoff');
  targets.forEach(el => el.classList.add('reveal'));

  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('in'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        const i = entries.indexOf(entry);
        setTimeout(() => entry.target.classList.add('in'), i * 70);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, root: $('#content') });

  targets.forEach(el => io.observe(el));
}

/* ---------------------------------------------------------
   PHONE GALLERY — tap to zoom
   --------------------------------------------------------- */
function initPhoneTaps() {
  $$('.phone').forEach(phone => {
    phone.addEventListener('click', () => {
      phone.style.transition = 'transform 0.4s ease';
      const isZoomed = phone.classList.toggle('zoomed');
      if (isZoomed) {
        phone.style.transform = 'rotate(0deg) scale(1.4)';
        phone.style.zIndex = '20';
      } else {
        phone.style.transform = '';
        phone.style.zIndex = '';
      }
    }, { passive: true });
  });
}

/* ---------------------------------------------------------
   COUNTDOWN
   --------------------------------------------------------- */
function initCountdown() {
  const page = $('#page-countdown');
  if (!page) return;

  const unitEls = {
    days: $('[data-unit="days"]', page),
    hours: $('[data-unit="hours"]', page),
    minutes: $('[data-unit="minutes"]', page),
    seconds: $('[data-unit="seconds"]', page),
  };
  const targetText = page.querySelector('.countdown-target');

  function tick() {
    const now = new Date();
    const diff = ANNIVERSARY - now;

    if (diff <= 0) {
      page.classList.add('reached');
      targetText.innerHTML = 'happy four months, dli mn 🤍';
      if (!page.dataset.celebrated) {
        page.dataset.celebrated = '1';
        spawnConfetti();
      }
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    unitEls.days.textContent = String(days).padStart(2, '0');
    unitEls.hours.textContent = String(hours).padStart(2, '0');
    unitEls.minutes.textContent = String(minutes).padStart(2, '0');
    unitEls.seconds.textContent = String(seconds).padStart(2, '0');
  }

  tick();
  setInterval(tick, 1000);
}

function spawnConfetti() {
  const page = $('#page-countdown');
  const colors = ['#ffd1de', '#ff8db5', '#ec5683', '#ff7ba0', '#d4406b'];
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('span');
    c.className = 'confetti';
    c.style.left = (Math.random() * 100) + '%';
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = (Math.random() * 1.5) + 's';
    c.style.animationDuration = (4 + Math.random() * 3) + 's';
    page.appendChild(c);
  }
}

/* ---------------------------------------------------------
   FALLBACK CHECKS — mark photo containers as missing
   if the <img> failed to load (handled inline in HTML too)
   --------------------------------------------------------- */
function initFallbackChecks() {
  $$('img').forEach(img => {
    if (img.complete && img.naturalWidth === 0) {
      const parent = img.parentElement;
      if (parent && !parent.classList.contains('photo-missing')) {
        parent.classList.add('photo-missing');
        img.style.display = 'none';
      }
    }
  });
}
