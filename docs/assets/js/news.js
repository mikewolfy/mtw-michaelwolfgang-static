// News briefing. The page ships with headlines saved at build time. On every load this script checks the
// live feeds (through the rss2json.com CORS-friendly gateway, since browsers cannot read most feeds directly),
// swaps in fresher headlines, and falls back to the saved ones for any feed it cannot reach.
(function () {
  var cfgEl = document.getElementById('news-config');
  var q = document.getElementById('news-q');
  var none = document.getElementById('news-none');
  var statusEl = document.getElementById('news-status');
  var updEl = document.getElementById('news-updated');
  var cfg = null;
  try { cfg = cfgEl ? JSON.parse(cfgEl.textContent) : null; } catch (e) { cfg = null; }

  function ago(iso) {
    var t = Date.parse(iso); if (isNaN(t)) return '';
    var m = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (m < 60) return (m < 2 ? 'just now' : m + ' min ago');
    var h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    var d = Math.round(h / 24); return d + (d === 1 ? ' day ago' : ' days ago');
  }
  function stamp() {
    Array.prototype.forEach.call(document.querySelectorAll('.news-meta time'), function (t) {
      var iso = t.getAttribute('datetime'), s = ago(iso); if (s) { t.title = iso.slice(0, 16).replace('T', ' ') + ' UTC'; t.textContent = s; }
    });
  }
  function status(msg) { if (statusEl) statusEl.textContent = msg; }

  // ---------- rendering (DOM APIs only, so feed text can never inject markup) ----------
  function node(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function itemEl(i) {
    var li = node('li', 'news-item');
    li.setAttribute('data-text', (i.title + ' ' + i.source + ' ' + (i.summary || '')).toLowerCase());
    var a = node('a', 'news-title', i.title); a.href = i.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.appendChild(a);
    var meta = node('div', 'news-meta'); meta.appendChild(node('span', 'chip', i.source));
    if (i.date) { var t = node('time', null, i.date.slice(0, 10)); t.setAttribute('datetime', i.date); meta.appendChild(t); }
    li.appendChild(meta);
    if (i.summary) li.appendChild(node('p', 'news-sum', i.summary));
    return li;
  }
  function listEl(items) { var ul = node('ul', 'news-list'); items.forEach(function (i) { ul.appendChild(itemEl(i)); }); return ul; }
  function renderCategory(cat, items) {
    var sec = document.getElementById(cat.id); if (!sec) return;
    var h2 = sec.querySelector('h2'), count = h2 && h2.querySelector('.news-count'); if (count) count.textContent = String(items.length);
    Array.prototype.slice.call(sec.children).forEach(function (c) { if (c !== h2) sec.removeChild(c); });
    if (!items.length) { sec.appendChild(node('p', 'muted', 'No headlines are available right now. Check back soon.')); return; }
    sec.appendChild(listEl(items.slice(0, 10)));
    if (items.length > 10) {
      var d = node('details', 'news-more'); d.appendChild(node('summary', null, 'Show ' + (items.length - 10) + ' more')); d.appendChild(listEl(items.slice(10))); sec.appendChild(d);
    }
  }

  // ---------- live fetching ----------
  function clean(html) {
    try { return (new DOMParser().parseFromString(String(html || ''), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim(); } catch (e) { return ''; }
  }
  function cut(s, n) { if (s.length <= n) return s; var c = s.slice(0, n), k = c.lastIndexOf(' '); return c.slice(0, k > 60 ? k : n).replace(/[\s,;:.\u2013\u2014-]+$/, '') + '\u2026'; }
  function toIso(s) { if (!s) return null; var d = new Date(/\d{4}-\d\d-\d\d \d\d:\d\d/.test(s) ? s.replace(' ', 'T') + 'Z' : s); return isNaN(d) ? null : d.toISOString(); }
  function fromGateway(json, feed) {
    if (!json || json.status !== 'ok' || !Array.isArray(json.items)) return [];
    var out = [];
    json.items.forEach(function (it) {
      var title = clean(it.title), link = String(it.link || '').trim();
      if (!title || !/^https?:\/\//i.test(link)) return;
      var sum = feed.noSummary ? '' : clean(it.description || it.content);
      if (sum.length < 30 || sum.toLowerCase() === title.toLowerCase()) sum = '';
      out.push({ title: cut(title, 200), link: link, source: feed.name, date: toIso(it.pubDate), summary: cut(sum, 200) });
    });
    return out;
  }
  function fetchFeed(feed) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 12000) : null;
    return fetch(cfg.proxy + encodeURIComponent(feed.url), ctl ? { signal: ctl.signal } : {})
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return fromGateway(j, feed); })
      .catch(function () { return []; })
      .then(function (r) { if (timer) clearTimeout(timer); return r; });
  }
  function pool(tasks, limit) {
    var results = new Array(tasks.length), next = 0;
    function worker() { var i = next++; if (i >= tasks.length) return Promise.resolve(); return tasks[i]().then(function (r) { results[i] = r; return worker(); }); }
    var ws = []; for (var k = 0; k < Math.min(limit, tasks.length); k++) ws.push(worker());
    return Promise.all(ws).then(function () { return results; });
  }
  var CACHE_KEY = 'news.briefing.live.v1';
  function readCache() { try { var c = JSON.parse(sessionStorage.getItem(CACHE_KEY)); if (c && Date.now() - c.t < cfg.cacheMinutes * 60000) return c; } catch (e) { /* ignore */ } return null; }
  function writeCache(data) { try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data: data })); } catch (e) { /* ignore */ } }
  function sortNew(list) { return list.slice().sort(function (a, b) { return (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0); }); }

  function merge(cat, liveByFeed) {
    var cutoff = Date.now() - cfg.maxAgeDays * 864e5, seen = {}, pooled = [];
    cat.feeds.forEach(function (f) {
      var live = liveByFeed[f.name];
      var list = live && live.length ? live : cat.items.filter(function (i) { return i.source === f.name; });
      sortNew(list.filter(function (i) { return !i.date || Date.parse(i.date) >= cutoff; })).slice(0, cfg.perFeed).forEach(function (i) { pooled.push(i); });
    });
    return sortNew(pooled).filter(function (i) {
      var k = i.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (seen[k] || seen[i.link]) return false; seen[k] = seen[i.link] = true; return true;
    }).slice(0, cfg.perCategory);
  }

  function applyLive(liveByFeed, okCount, total, fromCache) {
    cfg.categories.forEach(function (cat) { renderCategory(cat, merge(cat, liveByFeed[cat.id] || {})); });
    stamp(); applyFilter();
    if (updEl) updEl.textContent = 'Live headlines checked ' + (fromCache ? 'a few minutes ago' : 'just now') + '.';
    status(okCount === total ? 'Checked all ' + total + ' sources.' : 'Checked ' + okCount + ' of ' + total + ' sources. The rest are showing headlines saved at the last site build.');
  }
  function loadLive() {
    if (!cfg || !window.fetch) return;
    var cached = readCache();
    if (cached) { applyLive(cached.data.by, cached.data.ok, cached.data.total, true); return; }
    var feeds = []; cfg.categories.forEach(function (c) { c.feeds.forEach(function (f) { feeds.push({ cat: c.id, feed: f }); }); });
    status('Checking ' + feeds.length + ' news sources\u2026');
    pool(feeds.map(function (x) { return function () { return fetchFeed(x.feed); }; }), 5).then(function (results) {
      var by = {}, ok = 0;
      results.forEach(function (items, i) { var x = feeds[i]; (by[x.cat] = by[x.cat] || {})[x.feed.name] = items; if (items.length) ok++; });
      if (!ok) { status('Could not reach the live feeds, so these are the headlines saved at the last site build.'); return; }
      writeCache({ by: by, ok: ok, total: feeds.length });
      applyLive(by, ok, feeds.length, false);
    });
  }

  // ---------- filter ----------
  function applyFilter() {
    if (!q) return;
    var terms = (q.value || '').toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
    var res = terms.map(function (w) { return new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); });
    Array.prototype.forEach.call(document.querySelectorAll('.news-item'), function (li) {
      var hay = li.getAttribute('data-text') || '', ok = res.every(function (r) { return r.test(hay); });
      li.hidden = !ok; if (ok) shown++;
    });
    Array.prototype.forEach.call(document.querySelectorAll('.news-cat'), function (c) {
      var vis = c.querySelectorAll('.news-item:not([hidden])').length;
      c.hidden = terms.length > 0 && vis === 0;
      var d = c.querySelector('details'); if (d && terms.length) d.open = true;
    });
    if (none) none.hidden = !(terms.length && shown === 0);
  }
  if (q) q.addEventListener('input', applyFilter);

  stamp();
  loadLive();
})();
