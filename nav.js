// Header menus: <details data-menu> opens natively without JS. This adds aria-expanded, one-open-at-a-time,
// and closing on Escape, outside click and focus leaving. Arrow keys move between the links.
(function () {
  var menus = [].slice.call(document.querySelectorAll('details[data-menu]'));
  if (!menus.length) return;
  function sync(d) { d.querySelector('summary').setAttribute('aria-expanded', d.open ? 'true' : 'false'); }
  function close(d, refocus) {
    if (!d.open) return;
    d.open = false;
    if (refocus) d.querySelector('summary').focus();
  }
  menus.forEach(function (d) {
    sync(d);
    d.addEventListener('toggle', function () {
      sync(d);
      if (d.open) menus.forEach(function (o) { if (o !== d) close(o); });
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && d.open) { e.preventDefault(); close(d, true); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var links = [].slice.call(d.querySelectorAll('.menu-panel a'));
      if (!links.length) return;
      e.preventDefault();
      if (!d.open) d.open = true;
      var i = links.indexOf(document.activeElement);
      var n = e.key === 'ArrowDown' ? (i + 1) % links.length : (i <= 0 ? links.length - 1 : i - 1);
      links[n].focus();
    });
    d.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !d.contains(e.relatedTarget)) close(d);
    });
  });
  document.addEventListener('click', function (e) {
    menus.forEach(function (d) { if (d.open && !d.contains(e.target)) close(d); });
  });
})();
