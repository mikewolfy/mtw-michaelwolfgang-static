// Shared attempt history for the assessments. Stores up to MAX attempts per assessment in localStorage.
(function () {
  var MAX = 25;
  function read(key) { try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return Array.isArray(v) ? v : null; } catch (e) { return null; } }
  function write(key, arr) { try { localStorage.setItem(key, JSON.stringify(arr)); } catch (e) { /* storage unavailable */ } }
  function fmt(iso) {
    try { return new Date(iso).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
    catch (e) { return ''; }
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  window.QuizHistory = {
    // Returns attempts oldest -> newest. Seeds from a legacy single saved result if there is no history yet.
    load: function (historyKey, legacy) {
      var h = read(historyKey);
      if (h) return h;
      h = [];
      if (legacy && legacy.dateTaken && legacy.answers) h.push(legacy);
      return h;
    },
    add: function (historyKey, current, entry) {
      var h = this.load(historyKey, null);
      if (!h.length && current && current.dateTaken && current.answers) h.push(current);
      h.push(entry);
      if (h.length > MAX) h = h.slice(h.length - MAX);
      write(historyKey, h);
      return h;
    },
    clear: function (historyKey) { write(historyKey, []); },
    // opts: { label(entry) -> string, score(entry) -> number|null, unit, view(entry), clear() }
    render: function (history, opts) {
      if (!history || history.length < 1) return null;
      var card = el('div', 'card history');
      card.appendChild(el('h2', null, 'Your history (' + history.length + (history.length === 1 ? ' attempt)' : ' attempts)')));
      var ul = el('ul', 'history-list');
      for (var i = history.length - 1; i >= 0; i--) {
        (function (idx) {
          var entry = history[idx], li = el('li');
          var main = el('div', 'h-main');
          main.appendChild(el('span', 'h-date', fmt(entry.dateTaken)));
          main.appendChild(el('strong', 'h-label', opts.label(entry)));
          if (opts.score && idx > 0) {
            var a = opts.score(entry), b = opts.score(history[idx - 1]);
            if (a != null && b != null) {
              var d = a - b;
              main.appendChild(el('span', 'h-delta ' + (d > 0 ? 'up' : d < 0 ? 'down' : 'same'), (d > 0 ? '▲ +' : d < 0 ? '▼ ' : '= ') + d + (opts.unit || '') + ' vs previous'));
            }
          }
          li.appendChild(main);
          var b = el('button', 'btn btn-ghost btn-sm', 'View');
          b.type = 'button';
          b.addEventListener('click', function () { opts.view(entry); });
          li.appendChild(b);
          ul.appendChild(li);
        })(i);
      }
      card.appendChild(ul);
      if (opts.clear) {
        var c = el('button', 'btn btn-ghost btn-sm', 'Clear history');
        c.type = 'button';
        c.addEventListener('click', function () { if (window.confirm('Delete your saved attempts from this browser?')) opts.clear(); });
        card.appendChild(c);
      }
      return card;
    }
  };
})();
