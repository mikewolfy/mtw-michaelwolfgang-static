// News briefing: relative times, a stale-data warning and a headline filter. The headlines themselves are built into the page.
(function () {
  var q = document.getElementById('news-q');
  var items = Array.prototype.slice.call(document.querySelectorAll('.news-item'));
  var cats = Array.prototype.slice.call(document.querySelectorAll('.news-cat'));
  var none = document.getElementById('news-none');

  function ago(iso) {
    var t = Date.parse(iso); if (isNaN(t)) return '';
    var m = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (m < 60) return (m < 2 ? 'just now' : m + ' min ago');
    var h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    var d = Math.round(h / 24); return d + (d === 1 ? ' day ago' : ' days ago');
  }
  Array.prototype.forEach.call(document.querySelectorAll('.news-meta time'), function (t) {
    var s = ago(t.getAttribute('datetime')); if (s) { t.title = t.textContent; t.textContent = s; }
  });

  var upd = document.getElementById('news-updated');
  if (upd && upd.getAttribute('data-generated')) {
    var t = Date.parse(upd.getAttribute('data-generated'));
    if (!isNaN(t)) {
      upd.textContent = 'Updated ' + ago(upd.getAttribute('data-generated')) + '. The page refreshes itself about every three hours.';
      if (Date.now() - t > 12 * 3600 * 1000) { var st = document.getElementById('news-stale'); if (st) st.hidden = false; }
    }
  }

  function apply() {
    var terms = (q.value || '').toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
    var res = terms.map(function (w) { return new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); });
    items.forEach(function (li) {
      var hay = li.getAttribute('data-text') || '', ok = res.every(function (r) { return r.test(hay); });
      li.hidden = !ok; if (ok) shown++;
    });
    cats.forEach(function (c) {
      var vis = c.querySelectorAll('.news-item:not([hidden])').length;
      c.hidden = terms.length > 0 && vis === 0;
      var d = c.querySelector('details'); if (d && terms.length) d.open = true;
    });
    if (none) none.hidden = !(terms.length && shown === 0);
  }
  if (q) q.addEventListener('input', apply);
})();
