// Share row: reveals the buttons that need JavaScript and wires them up. Without JS the plain links still work.
(function () {
  var rows = document.querySelectorAll('[data-share]');
  Array.prototype.forEach.call(rows, function (row) {
    var url = row.getAttribute('data-url');
    var title = row.getAttribute('data-title');
    var native = row.querySelector('[data-native]');
    var copy = row.querySelector('[data-copy]');
    var status = row.querySelector('[data-status]');
    if (native && navigator.share) {
      native.hidden = false;
      native.addEventListener('click', function () {
        navigator.share({ title: title, url: url }).catch(function () {});
      });
    }
    if (copy && navigator.clipboard && navigator.clipboard.writeText) {
      copy.hidden = false;
      var timer;
      copy.addEventListener('click', function () {
        navigator.clipboard.writeText(url).then(function () {
          status.textContent = row.getAttribute('data-copied');
          clearTimeout(timer);
          timer = setTimeout(function () { status.textContent = ''; }, 2000);
        }).catch(function () {});
      });
    }
  });
})();
