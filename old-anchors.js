// Links shared before 2026-11-22 point at fellowship sections on the front page (/#apply, /hi#who).
// Those sections are on /fellowship now, so send such a visit there before the film starts.
(function () {
  if (!/^#(call-h|why-h|obj-h|who|who-h|programme|prog-h|out-h|partners|partners-h|apply|apply-h|apply-soon|faq-h|session-\d+)$/.test(location.hash)) return;
  location.replace(location.pathname.replace(/\/$/, '') + '/fellowship' + location.search + location.hash);
})();
