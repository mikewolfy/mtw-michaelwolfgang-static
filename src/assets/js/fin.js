// Shared helpers for the money calculators: formatting, form builder, SVG line chart, allocation model.
(function () {
  var Fin = (window.Fin = {});

  Fin.el = function (tag, attrs, children) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  };
  var el = Fin.el;

  // Persistent store: localStorage, falling back to a cookie when storage is blocked.
  Fin.store = {
    get: function (key) {
      try { var v = localStorage.getItem(key); if (v != null) return JSON.parse(v); } catch (e) { /* fall through */ }
      try {
        var m = document.cookie.split('; ').filter(function (c) { return c.indexOf(encodeURIComponent(key) + '=') === 0; })[0];
        if (m) return JSON.parse(decodeURIComponent(m.slice(m.indexOf('=') + 1)));
      } catch (e) { /* ignore */ }
      return null;
    },
    set: function (key, val) {
      var json = JSON.stringify(val), ok = false;
      try { localStorage.setItem(key, json); ok = true; } catch (e) { /* fall through */ }
      if (!ok) {
        try { document.cookie = encodeURIComponent(key) + '=' + encodeURIComponent(json) + '; max-age=31536000; path=/; SameSite=Lax'; } catch (e) { /* ignore */ }
      }
    },
    remove: function (key) {
      try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
      try { document.cookie = encodeURIComponent(key) + '=; max-age=0; path=/; SameSite=Lax'; } catch (e) { /* ignore */ }
    }
  };

  Fin.usd = function (n) {
    if (!isFinite(n)) return '—';
    var s = Math.round(Math.abs(n)).toLocaleString('en-US');
    return (n < 0 ? '-$' : '$') + s;
  };
  Fin.usdShort = function (n) {
    if (!isFinite(n)) return '—';
    var a = Math.abs(n), sign = n < 0 ? '-' : '';
    if (a >= 1e6) return sign + '$' + (a / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M';
    if (a >= 1e4) return sign + '$' + Math.round(a / 1e3) + 'K';
    return sign + '$' + Math.round(a).toLocaleString('en-US');
  };
  Fin.pct = function (n, d) { return isFinite(n) ? (n * 100).toFixed(d == null ? 0 : d) + '%' : '—'; };

  // groups: [{ title, note, fields: [{ id, label, value, min, max, step, unit, help, options }] }]
  Fin.form = function (container, groups, storageKey, onChange) {
    var defaults = {}, inputs = {}, timer = null;
    groups.forEach(function (g) { g.fields.forEach(function (f) { defaults[f.id] = f.value; }); });
    var saved = Fin.store.get(storageKey);
    var values = {};
    Object.keys(defaults).forEach(function (k) { values[k] = saved && saved[k] != null ? saved[k] : defaults[k]; });

    function read() {
      var v = {};
      Object.keys(inputs).forEach(function (k) {
        var i = inputs[k];
        if (i.tagName === 'SELECT') v[k] = i.value;
        else { var n = parseFloat(i.value); v[k] = isFinite(n) ? n : 0; }
      });
      return v;
    }
    function persist() { Fin.store.set(storageKey, read()); }
    function changed() {
      persist(); // save right away so nothing is lost if the tab is closed
      clearTimeout(timer);
      timer = setTimeout(function () { onChange(read()); }, 80);
    }
    // Save again when the tab is hidden or closed, and pick up edits made in another tab.
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') persist(); });
    window.addEventListener('pagehide', persist);
    window.addEventListener('storage', function (e) {
      if (e.key !== storageKey || !e.newValue) return;
      try {
        var v = JSON.parse(e.newValue);
        Object.keys(inputs).forEach(function (k) { if (v[k] != null) inputs[k].value = String(v[k]); });
        onChange(read());
      } catch (err) { /* ignore */ }
    });

    groups.forEach(function (g) {
      var card = el('div', { class: 'card calc-group' }, [el('h2', { text: g.title })]);
      if (g.note) card.appendChild(el('p', { class: 'muted calc-note', text: g.note }));
      var grid = el('div', { class: 'calc-fields' });
      g.fields.forEach(function (f) {
        var id = 'f-' + f.id, input;
        if (f.options) {
          input = el('select', { id: id });
          f.options.forEach(function (o) { input.appendChild(el('option', { value: o[0], text: o[1] })); });
          input.value = String(values[f.id]);
        } else {
          input = el('input', { id: id, type: 'number', inputmode: 'decimal', step: String(f.step || 1), value: String(values[f.id]) });
          if (f.min != null) input.min = String(f.min);
          if (f.max != null) input.max = String(f.max);
        }
        inputs[f.id] = input;
        input.addEventListener('input', changed);
        input.addEventListener('change', changed);
        var wrap = el('div', { class: 'input-wrap' }, [
          f.unit === '$' ? el('span', { class: 'pre', text: '$' }) : null,
          input,
          f.unit && f.unit !== '$' ? el('span', { class: 'suf', text: f.unit }) : null
        ]);
        grid.appendChild(el('div', { class: 'field' }, [el('label', { for: id, text: f.label }), wrap, f.help ? el('small', { class: 'muted', text: f.help }) : null]));
      });
      card.appendChild(grid);
      container.appendChild(card);
    });
    var reset = el('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Reset to defaults' });
    reset.addEventListener('click', function () {
      Object.keys(inputs).forEach(function (k) { inputs[k].value = String(defaults[k]); });
      Fin.store.remove(storageKey);
      onChange(read());
    });
    container.appendChild(el('div', { class: 'center' }, [reset]));
    onChange(read());
  };

  // opts: { series: [{ label, color, points: [[x, y], ...], dash }], xLabel, yFormat, markers: [{ x, label }] }
  Fin.chart = function (opts) {
    var NS = 'http://www.w3.org/2000/svg';
    var W = 720, H = 320, m = { l: 62, r: 16, t: 14, b: 34 };
    var xs = [], ys = [];
    opts.series.forEach(function (s) { s.points.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
    var xmin = Math.min.apply(null, xs), xmax = Math.max.apply(null, xs);
    var ymax = Math.max.apply(null, ys.concat([1])) * 1.05, ymin = Math.min(0, Math.min.apply(null, ys));
    if (xmax === xmin) xmax = xmin + 1;
    function sx(x) { return m.l + ((x - xmin) / (xmax - xmin)) * (W - m.l - m.r); }
    function sy(y) { return H - m.b - ((y - ymin) / (ymax - ymin)) * (H - m.t - m.b); }
    function s(tag, attrs, text) { var n = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); if (text != null) n.textContent = text; return n; }
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'fin-chart', role: 'img', 'aria-label': opts.title || 'Chart' });
    for (var i = 0; i <= 4; i++) {
      var yv = ymin + ((ymax - ymin) * i) / 4, y = sy(yv);
      svg.appendChild(s('line', { x1: m.l, x2: W - m.r, y1: y, y2: y, class: 'grid' }));
      svg.appendChild(s('text', { x: m.l - 8, y: y + 4, 'text-anchor': 'end', class: 'tick' }, opts.yFormat ? opts.yFormat(yv) : Math.round(yv)));
    }
    var step = Math.max(1, Math.round((xmax - xmin) / 8));
    for (var x = Math.ceil(xmin); x <= xmax; x += step) {
      svg.appendChild(s('text', { x: sx(x), y: H - 10, 'text-anchor': 'middle', class: 'tick' }, String(x)));
    }
    if (opts.xLabel) svg.appendChild(s('text', { x: W - m.r, y: H - 1, 'text-anchor': 'end', class: 'tick' }, opts.xLabel));
    (opts.markers || []).forEach(function (mk) {
      if (mk.x < xmin || mk.x > xmax) return;
      svg.appendChild(s('line', { x1: sx(mk.x), x2: sx(mk.x), y1: m.t, y2: H - m.b, class: 'marker' }));
      svg.appendChild(s('text', { x: sx(mk.x) + 4, y: m.t + 11, class: 'tick' }, mk.label));
    });
    opts.series.forEach(function (ser) {
      var d = ser.points.map(function (p, k) { return (k ? 'L' : 'M') + sx(p[0]).toFixed(1) + ' ' + sy(p[1]).toFixed(1); }).join(' ');
      var attrs = { d: d, fill: 'none', stroke: ser.color, 'stroke-width': 2.6, 'stroke-linejoin': 'round' };
      if (ser.dash) attrs['stroke-dasharray'] = ser.dash;
      svg.appendChild(s('path', attrs));
    });
    var legend = el('div', { class: 'chart-legend' }, opts.series.map(function (ser) {
      return el('span', {}, [el('i', { style: 'background:' + ser.color }), document.createTextNode(ser.label)]);
    }));
    return el('div', { class: 'chart-box' }, [svg, legend]);
  };

  Fin.stat = function (label, value, cls) {
    return el('div', { class: 'stat ' + (cls || '') }, [el('div', { class: 'k', text: label }), el('div', { class: 'v', text: value })]);
  };

  // ---- Moderate, diversified allocation model --------------------------------------------
  // tilt: -10 conservative, 0 moderate, +10 moderately growth. Stocks are capped at 80% and floored at 30%.
  Fin.TILTS = { conservative: -10, moderate: 0, growth: 10 };
  Fin.allocation = function (age, retAge, tilt) {
    var yrs = retAge - age;
    var stocks = Math.max(30, Math.min(80, 110 - age + tilt));
    var cash = yrs > 10 ? 2 : yrs > 5 ? 5 : yrs > 0 ? 8 : 10;
    var reit = stocks >= 50 ? 5 : 0;
    var bonds = 100 - stocks - cash;
    if (bonds < 0) { cash += bonds; bonds = 0; }
    var tips = age >= 50 ? Math.round(bonds * 0.2) : 0;
    var raw = [
      ['usStocks', (stocks - reit) * 0.65],
      ['intlStocks', (stocks - reit) * 0.35],
      ['reits', reit],
      ['coreBonds', bonds - tips],
      ['tips', tips],
      ['cash', cash]
    ];
    var out = {}, used = 0, rem = [];
    raw.forEach(function (r) { var f = Math.floor(r[1]); out[r[0]] = f; used += f; rem.push([r[0], r[1] - f]); });
    rem.sort(function (a, b) { return b[1] - a[1]; });
    for (var i = 0; used < 100 && i < rem.length; i++, used++) out[rem[i][0]]++;
    out.stocksTotal = out.usStocks + out.intlStocks + out.reits;
    out.bondsTotal = out.coreBonds + out.tips;
    return out;
  };
  Fin.CLASSES = [
    ['usStocks', 'US stocks', 'Total US stock market index fund'],
    ['intlStocks', 'International stocks', 'Total international (developed and emerging) stock index fund'],
    ['reits', 'Real estate (REITs)', 'US real estate investment trust index fund'],
    ['coreBonds', 'Core bonds', 'Total bond market or aggregate bond index fund'],
    ['tips', 'Inflation-protected bonds (TIPS)', 'TIPS index fund'],
    ['cash', 'Cash & short-term', 'Money market fund, high-yield savings or short-term Treasuries']
  ];
})();
