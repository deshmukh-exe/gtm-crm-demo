/* Small progressive enhancements; every page works without them. */
(function () {
  // Mobile navigation
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-nav-toggle]')) document.body.classList.toggle('nav-open');
    else if (e.target.closest('.scrim')) document.body.classList.remove('nav-open');
  });
  // Sortable and searchable tables: <table data-table> with <th data-sort="text|num">, an <input data-filter="tableId">
  function cellVal(td, kind) {
    var v = td ? (td.getAttribute('data-v') || td.textContent.trim()) : '';
    if (kind === 'num') { var n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? -Infinity : n; }
    return v.toLowerCase();
  }
  document.querySelectorAll('table[data-table]').forEach(function (table) {
    var tbody = table.tBodies[0]; if (!tbody) return;
    table.querySelectorAll('th[data-sort]').forEach(function (th) {
      th.setAttribute('tabindex', '0');
      function go() {
        var idx = Array.prototype.indexOf.call(th.parentNode.children, th);
        var cur = th.getAttribute('data-dir'), first = th.getAttribute('data-sort') === 'num' ? 'desc' : 'asc';
        var dir = cur ? (cur === 'asc' ? 'desc' : 'asc') : first;
        table.querySelectorAll('th[data-sort]').forEach(function (o) { o.removeAttribute('data-dir'); });
        th.setAttribute('data-dir', dir);
        var kind = th.getAttribute('data-sort');
        var rows = Array.prototype.slice.call(tbody.rows).filter(function (r) { return !r.hasAttribute('data-empty'); });
        rows.sort(function (a, b) {
          var x = cellVal(a.cells[idx], kind), y = cellVal(b.cells[idx], kind);
          return (x > y ? 1 : x < y ? -1 : 0) * (dir === 'asc' ? 1 : -1);
        });
        rows.forEach(function (r) { tbody.appendChild(r); });
      }
      th.addEventListener('click', go);
      th.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    });
  });
  document.querySelectorAll('input[data-filter]').forEach(function (input) {
    var table = document.getElementById(input.getAttribute('data-filter'));
    var counter = document.querySelector('[data-count-for="' + input.getAttribute('data-filter') + '"]');
    function apply() {
      var q = input.value.trim().toLowerCase(), shown = 0;
      Array.prototype.forEach.call(table.tBodies[0].rows, function (r) {
        if (r.hasAttribute('data-empty')) return;
        var hit = !q || r.textContent.toLowerCase().indexOf(q) > -1;
        r.style.display = hit ? '' : 'none'; if (hit) shown++;
      });
      if (counter) counter.textContent = shown + (shown === 1 ? ' row' : ' rows');
    }
    input.addEventListener('input', apply); apply();
  });
  // Loading state and double-submit guard on forms; confirm on destructive buttons
  document.addEventListener('submit', function (e) {
    var btn = e.submitter;
    if (btn && btn.hasAttribute('data-confirm') && !window.confirm(btn.getAttribute('data-confirm'))) { e.preventDefault(); return; }
    if (e.defaultPrevented) return;
    var f = e.target;
    if (f.method && f.method.toLowerCase() === 'post' && !f.hasAttribute('data-no-busy')) {
      setTimeout(function () { f.classList.add('busy'); if (btn) { btn.dataset.label = btn.textContent; btn.textContent = 'Working…'; } }, 0);
    }
  });
})();
