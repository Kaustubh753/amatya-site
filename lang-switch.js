// Languages. Carries the #hash to the other language's page and remembers the reader's choice.
// First visit (nothing stored): a chooser card after first paint. Returning reader on a page in another
// language than the one they chose: a slim one-tap bar. Never redirects, so every address stays shareable.
// Storage can throw (private mode, blocked site data): every access is wrapped and the page works without it.
(function () {
  var KEY = 'amatya.lang', BAR = 'amatya.lang.bar';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: choice lasts this page view */ } }
  var card = document.getElementById('lang-card');
  var bar = document.getElementById('lang-bar');
  if (!card) return;
  var current = card.getAttribute('data-current');
  var grid = card.querySelector('.lc-grid');
  var opener = null;
  var chose = false;

  function hrefFor(code) {
    var a = grid.querySelector('a[data-lang-switch="' + code + '"]');
    return a ? a.getAttribute('href').split('#')[0] + location.hash : null;
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[data-lang-switch]') : null;
    if (!a) return;
    var code = a.getAttribute('data-lang-switch');
    chose = true;
    set(KEY, code);
    if (code === current) { e.preventDefault(); var d = a.closest('details'); if (d) d.open = false; if (card.open) closeCard(); return; }
    a.href = a.getAttribute('href').split('#')[0] + location.hash;
  });

  // ---------- first-visit card ----------
  function preferred() {
    var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < langs.length; i++) {
      var c = String(langs[i]).toLowerCase().split('-')[0];
      if (grid.querySelector('[data-lang="' + c + '"]')) return c;
    }
    return 'en';
  }
  function links() { return [].slice.call(card.querySelectorAll('a[href], button')); }
  function openCard() {
    var pref = preferred();
    // Same order as the header menu (registry order); the reader's browser language is highlighted and focused.
    var li = grid.querySelector('[data-lang="' + pref + '"]');
    if (li) li.classList.add('pref');
    opener = document.activeElement;
    if (card.showModal) card.showModal(); else card.setAttribute('open', '');
    var first = (li && li.querySelector('a')) || grid.querySelector('a');
    if (first) first.focus();
  }
  function closeCard() {
    if (!chose) set(KEY, current); // × and Esc keep the language of this page
    if (card.open) { if (card.close) card.close(); else card.removeAttribute('open'); }
    if (opener && opener.focus && opener !== document.body) opener.focus();
  }
  card.querySelector('[data-lc-close]').addEventListener('click', closeCard);
  card.addEventListener('cancel', function (e) { e.preventDefault(); closeCard(); });
  card.addEventListener('close', function () { if (!chose) set(KEY, current); });
  card.addEventListener('click', function (e) {
    if (e.target !== card) return; // a click on the backdrop lands on the dialog itself
    var r = card.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeCard();
  });
  card.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = links(), i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });

  // ---------- returning reader: one-tap bar ----------
  function showBar(code) {
    var go = bar.querySelector('[data-lang-bar-go]');
    var src = grid.querySelector('[data-lang="' + code + '"] .auto');
    var href = hrefFor(code);
    if (!go || !src || !href) return;
    var parts = (bar.getAttribute('data-suggest') || '{lang}').split('{lang}');
    var name = document.createElement('span');
    name.className = 'auto';
    name.lang = src.parentNode.getAttribute('lang');
    name.textContent = src.textContent;
    go.textContent = '';
    go.appendChild(document.createTextNode(parts[0] || ''));
    go.appendChild(name);
    go.appendChild(document.createTextNode(parts.slice(1).join('') || ''));
    go.href = href;
    go.setAttribute('data-lang-switch', code);
    bar.hidden = false;
    bar.querySelector('[data-lang-bar-close]').addEventListener('click', function () { set(BAR, code); bar.hidden = true; });
  }

  function decide() {
    var stored = get(KEY);
    if (!stored) { openCard(); return; }
    if (bar && stored !== current && get(BAR) !== stored && grid.querySelector('[data-lang="' + stored + '"]')) showBar(stored);
  }
  // After first paint and once the main thread is quiet, so the card never competes with the landing image.
  function later() { (window.requestIdleCallback || function (f) { return setTimeout(f, 300); })(decide, { timeout: 2500 }); }
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
})();
