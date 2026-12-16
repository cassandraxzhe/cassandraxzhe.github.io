// Filter buttons on the Projects page.
(function () {
  var buttons = document.querySelectorAll('[data-filter]');
  if (!buttons.length) return;
  var items = document.querySelectorAll('[data-kinds]');
  var status = document.getElementById('filter-status');

  function apply(filter) {
    var shown = 0;
    items.forEach(function (el) {
      var kinds = el.dataset.kinds.split(' ');
      var on = filter === 'all' || kinds.indexOf(filter) >= 0;
      el.hidden = !on;
      if (on) shown++;
    });
    ['now', 'earlier'].forEach(function (g) {
      var any = Array.prototype.some.call(document.querySelectorAll('[data-group="' + g + '"] [data-kinds]'), function (el) { return !el.hidden; });
      if (g === 'now') any = any || !document.querySelector('.feature[data-kinds]').hidden;
      document.querySelectorAll('[data-group="' + g + '"]').forEach(function (el) { el.hidden = !any; });
    });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === filter)); });
    status.textContent = filter === 'all' ? '' : 'Showing ' + shown + (shown === 1 ? ' project' : ' projects') + '.';
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { apply(b.dataset.filter); });
  });
})();
