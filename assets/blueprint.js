/*
 * QuoFast — "A+ Blueprint Pro+" shared behaviour.
 * Spec: docs/website-redesign/HANDOFF.md §4 (download modal) and §1.8 (accessibility).
 *
 * Deliberately small and dependency-free: the site has no build step, and every byte here is
 * parsed before a visitor can tap "Download free". Nothing is stored on the visitor's device
 * except the language choice, which the privacy policy already covers as a preference, not a
 * tracker. No cookies, no network calls.
 */
(function () {
  'use strict';

  var STORE = {
    ios: 'https://apps.apple.com/my/app/quofast-quote-invoice/id6797022510',
    android: 'https://play.google.com/store/apps/details?id=com.quofast.app'
  };

  /* ── Mobile nav ─────────────────────────────────────────────────────────── */
  var header = document.querySelector('.bp-header');
  var menuBtn = document.querySelector('.bp-menu-btn');
  if (header && menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = header.getAttribute('data-open') === 'true';
      header.setAttribute('data-open', open ? 'false' : 'true');
      menuBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  }

  /* ── Download modal ─────────────────────────────────────────────────────── */
  var modal = document.getElementById('bp-download');
  if (!modal) return;

  var card = modal.querySelector('.bp-modal');
  var lastFocus = null;

  /* On a phone the modal is pointless — it exists to get the page off a desktop and onto a
     handset, and the visitor is already holding one. Send them straight to their own store.
     Coarse pointer AND narrow viewport, so a small desktop window still gets the QR codes. */
  function onPhone() {
    var narrow = window.matchMedia('(max-width: 767px)').matches;
    var coarse = window.matchMedia('(pointer: coarse)').matches;
    return narrow && coarse;
  }

  function phoneStore() {
    var ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) return STORE.ios;
    if (/Android/i.test(ua)) return STORE.android;
    return null;
  }

  function focusables() {
    return Array.prototype.filter.call(
      card.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      function (el) { return el.offsetParent !== null; }
    );
  }

  function open() {
    var direct = onPhone() && phoneStore();
    if (direct) { window.location.href = direct; return; }
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var first = focusables()[0];
    if (first) first.focus();
    document.addEventListener('keydown', onKey);
  }

  function close() {
    modal.hidden = true;
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* Esc closes; Tab cycles inside the card. Without the trap, tabbing walks the page behind a
     dimmed backdrop, which for a screen-reader or keyboard user is the same as the modal having
     swallowed the site. */
  function onKey(e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    var items = focusables();
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* Every "Download free" / "Start 7-day free trial" button on every page opts in with
     data-download, so a new page needs no new JS. */
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-download]');
    if (trigger) { e.preventDefault(); open(); return; }
    if (e.target.closest('[data-download-close]')) { e.preventDefault(); close(); return; }
    /* Backdrop click, but not a click that started inside the card. */
    if (e.target === modal) close();
  });
})();

/*
 * FAQ search (HANDOFF §3): filters the questions already on the page. No index, no network —
 * every answer is in the HTML, which is also why they all start open and stay crawlable.
 */
(function () {
  'use strict';
  var box = document.querySelector('[data-faq-search]');
  if (!box) return;
  var groups = Array.prototype.slice.call(document.querySelectorAll('[data-faq]'));
  if (!groups.length) return;

  function section(el) { return el.closest('section'); }

  box.addEventListener('input', function () {
    var q = box.value.trim().toLowerCase();
    var total = 0;
    groups.forEach(function (g) {
      var shown = 0;
      Array.prototype.forEach.call(g.children, function (item) {
        var hit = !q || (item.textContent || '').toLowerCase().indexOf(q) !== -1;
        item.hidden = !hit;
        if (hit) shown++;
      });
      total += shown;
      /* Hide a whole category when nothing in it matches, so the headings do not float alone. */
      var sec = section(g);
      if (sec) sec.hidden = shown === 0;
    });
    var note = document.getElementById('faq-none');
    if (!note) {
      note = document.createElement('p');
      note.id = 'faq-none';
      note.className = 'bp-wrap qa-empty';
      note.style.padding = '0 24px 60px';
      note.setAttribute('role', 'status');
      groups[0].closest('section').parentNode.insertBefore(note, groups[0].closest('section'));
    }
    note.textContent = total ? '' : 'No question matches “' + box.value.trim() + '”. Email support@quofast.app and we will answer it.';
    note.hidden = total > 0;
  });
})();

/* Legal-page language switch: the three translations are all in the page, one shown at a time. */
(function () {
  'use strict';
  var box = document.querySelector('.legal-switch');
  if (!box) return;
  function show(code) {
    document.querySelectorAll('[data-legal]').forEach(function (el) {
      el.hidden = el.getAttribute('data-legal') !== code;
    });
    box.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-legal-lang') === code ? 'true' : 'false');
    });
    document.documentElement.lang = code === 'zh' ? 'zh-Hans' : code;
    try { localStorage.setItem('qf-lang', code); } catch (e) { /* private mode */ }
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-legal-lang]');
    if (b) show(b.getAttribute('data-legal-lang'));
  });
  var saved = null;
  try { saved = localStorage.getItem('qf-lang'); } catch (e) { saved = null; }
  /* 'bm' is what the home page calls Malay; the legal pages call it 'ms'. */
  if (saved === 'bm') saved = 'ms';
  if (saved && document.querySelector('[data-legal="' + saved + '"]')) show(saved);
})();
