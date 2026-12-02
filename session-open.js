// Links to #session-N must land on an open <details> row.
(function () {
  function openHash() {
    var el = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView(); }
  }
  addEventListener('hashchange', openHash);
  openHash();
})();
