/*
 * Home page only: the hero language switch and the two-phone demo (HANDOFF §4, §4.1).
 * blueprint.js already handles the nav menu and the download modal.
 */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Hero language switch ───────────────────────────────────────────────
     Swaps the hero copy only, as the design specifies — the rest of the page stays English
     because only the hero strings were written in three languages. The choice is a preference,
     not a tracker: one localStorage key, no cookie, nothing sent anywhere. */
  var T = {
    en: {
      live: 'Now on App Store &amp; Google Play',
      h1a: 'Quote on the spot.',
      h1b: 'Invoice when it’s done.',
      sub: 'The fastest way for Malaysian businesses to send a professional, SST-ready quotation — from your phone, straight to your client’s WhatsApp.',
      seeHow: 'See how it works',
      navCta: 'Download free',
      checks: ['No card needed', 'Cancel anytime', '7 days of Pro free']
    },
    bm: {
      live: 'Kini di App Store &amp; Google Play',
      h1a: 'Sebut harga di tapak.',
      h1b: 'Invois bila siap.',
      sub: 'Cara paling pantas untuk perniagaan Malaysia menghantar sebut harga profesional yang sedia SST — dari telefon anda, terus ke WhatsApp pelanggan.',
      seeHow: 'Lihat cara ia berfungsi',
      navCta: 'Muat turun',
      checks: ['Tiada kad diperlukan', 'Batal bila-bila masa', '7 hari Pro percuma']
    },
    zh: {
      live: '已上架 App Store 与 Google Play',
      h1a: '现场报价，',
      h1b: '完工即开单。',
      sub: '马来西亚商家发出专业报价单最快的方法：自动计算 SST，用手机做好，直接发到客户的 WhatsApp。',
      seeHow: '看看怎么用',
      navCta: '免费下载',
      checks: ['无需绑卡', '随时取消', '免费试用 Pro 7 天']
    }
  };
  var LANG_KEY = 'qf-lang';
  var langBox = document.querySelector('.lang');

  function applyLang(code, replay) {
    var t = T[code];
    if (!t) return;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.innerHTML = t[el.getAttribute('data-i18n')] || el.innerHTML;
    });
    var list = document.querySelector('[data-i18n-list="checks"]');
    if (list) {
      list.innerHTML = t.checks.map(function (c) { return '<li>' + c + '</li>'; }).join('');
    }
    if (langBox) {
      var btns = langBox.querySelectorAll('button');
      var pill = langBox.querySelector('.lang-pill');
      var x = 0, w = 0;
      btns.forEach(function (b) {
        var on = b.getAttribute('data-lang') === code;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) { x = b.offsetLeft - 4; w = b.offsetWidth; }
      });
      if (pill && w) { pill.style.transform = 'translateX(' + x + 'px)'; pill.style.width = w + 'px'; }
    }
    /* Re-play the headline blur-in, which is the whole point of the switch being animated. */
    if (replay && !reduce) {
      document.querySelectorAll('.hero-h1 span').forEach(function (el) {
        el.style.animation = 'none';
        void el.offsetWidth;                       /* forces the restart */
        el.style.animation = '';
      });
    }
    try { localStorage.setItem(LANG_KEY, code); } catch (e) { /* private mode: not worth failing over */ }
  }

  if (langBox) {
    langBox.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-lang]');
      if (b) applyLang(b.getAttribute('data-lang'), true);
    });
    var saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) { saved = null; }
    applyLang(saved && T[saved] ? saved : 'en', false);
  }

  /* The hero nav has its own menu button (the shared header is not on this page). */
  var heroNav = document.querySelector('.hero-nav');
  var heroBtn = document.querySelector('.hero-menu');
  if (heroNav && heroBtn) {
    heroBtn.addEventListener('click', function () {
      var open = heroNav.getAttribute('data-open') === 'true';
      heroNav.setAttribute('data-open', open ? 'false' : 'true');
      heroBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  }

  /* ── Two-phone demo ─────────────────────────────────────────────────────
     Scene 0: the editor fills and Outstanding counts to 9,230. Scene 1: the invoice is sent,
     a new row drops in and Outstanding bumps to 11,282. Decorative, so it is aria-hidden and
     it stops entirely when the hero scrolls away or the visitor asked for less motion. */
  var phones = document.querySelector('[data-phones]');
  if (!phones) return;

  var outEl = phones.querySelector('[data-count="out"]');
  var pctEl = phones.querySelector('[data-pct]');
  var barEl = phones.querySelector('[data-bar]');
  var SCENES = [
    { out: 9230, pct: 32, hold: 4300 },
    { out: 11282, pct: 28, hold: 3800 }
  ];
  var scene = 0, raf = null, timer = null, running = false;

  function money(n) {
    return 'RM ' + n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function countTo(from, to, dur) {
    cancelAnimationFrame(raf);
    if (reduce) { outEl.textContent = money(to); return; }
    /* t0 comes from the first rAF timestamp, not performance.now(): in an iframe the two can
       sit on different time origins, and a negative elapsed time sends the eased value far
       past `from` — which is how this once rendered "RM -6,826,087.23". Clamped at both ends
       as well, so no clock can put the counter outside from..to. */
    var t0 = null;
    raf = requestAnimationFrame(function step(now) {
      if (t0 === null) t0 = now;
      var k = Math.max(0, Math.min(1, (now - t0) / dur));
      var e = 1 - Math.pow(1 - k, 3);                 /* ease-out cubic, as the spec asks */
      outEl.textContent = money(from + (to - from) * e);
      if (k < 1) raf = requestAnimationFrame(step);
    });
  }

  function enter(n) {
    var prev = SCENES[(n + 1) % 2].out;
    var s = SCENES[n];
    phones.classList.toggle('is-sent', n === 1);
    countTo(n === 0 ? 0 : prev, s.out, n === 0 ? 1000 : 900);
    if (pctEl) pctEl.textContent = s.pct + '%';
    if (barEl) barEl.style.width = s.pct + '%';
    if (outEl && n === 1 && !reduce) {
      outEl.classList.remove('bump'); void outEl.offsetWidth; outEl.classList.add('bump');
    }
    clearTimeout(timer);
    if (running) timer = setTimeout(function () { enter((n + 1) % 2); }, s.hold);
    scene = n;
  }

  function start() { if (running) return; running = true; enter(scene); }
  function stop() { running = false; clearTimeout(timer); cancelAnimationFrame(raf); }

  if (reduce) {
    /* Show the finished state and never move. */
    phones.classList.add('is-sent');
    outEl.textContent = money(SCENES[1].out);
    if (pctEl) pctEl.textContent = SCENES[1].pct + '%';
    if (barEl) barEl.style.width = SCENES[1].pct + '%';
  } else if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.isIntersecting ? start() : stop(); });
    }, { threshold: 0.15 }).observe(phones);
  } else {
    start();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else if (!reduce) start();
  });
})();
