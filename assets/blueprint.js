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
