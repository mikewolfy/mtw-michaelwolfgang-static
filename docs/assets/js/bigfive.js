// Big Five (OCEAN) personality test: 30 items, 6 per trait, reverse-scored where marked.
(function () {
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function btn(label, cls, fn) { var b = el('button', { type: 'button', class: cls, text: label }); b.addEventListener('click', fn); return b; }
  function list(items) { var ul = el('ul', { class: 'tip-list' }); items.forEach(function (t) { ul.appendChild(el('li', { text: t })); }); return ul; }
  function fmtDate(iso) { try { return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return ''; } }

  var root = document.getElementById('quiz'), node = document.getElementById('quiz-data');
  if (!root || !node) return;
  var data;
  try { data = JSON.parse(node.textContent); } catch (e) { root.innerHTML = '<div class="notice error">Couldn’t load the test. Please refresh.</div>'; return; }
  var items = data.items, N = items.length, key = 'ocean.v1';
  var answers = [], saved = null;
  try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { saved = null; }
  var valid = function (a) { return a && a.length === N; };
  var historyKey = key + '.history';
  var history = (window.QuizHistory ? QuizHistory.load(historyKey, saved) : []).filter(function (h) { return valid(h.answers); });
  function setView(n) { root.innerHTML = ''; root.appendChild(n); root.scrollIntoView({ block: 'nearest' }); }

  function score(a) {
    return data.traits.map(function (t) {
      var sum = 0, count = 0;
      items.forEach(function (it, i) { if (it.t === t.id) { sum += it.rev ? 6 - a[i] : a[i]; count++; } });
      var pct = Math.round(((sum - count) / (count * 4)) * 100);
      return { trait: t, pct: pct, band: pct < 35 ? 'low' : pct > 65 ? 'high' : 'mid' };
    });
  }
  var BAND = { low: 'Low', mid: 'Moderate', high: 'High' };

  function showIntro() {
    var card = el('div', { class: 'card prev-card' });
    if (valid(saved && saved.answers)) {
      card.appendChild(el('p', { class: 'eyebrow', text: 'Previous result found' }));
      card.appendChild(el('h2', { text: 'You took this on ' + fmtDate(saved.dateTaken) }));
      card.appendChild(el('div', { class: 'btn-row', style: 'justify-content:center;margin-top:1rem' }, [
        btn('View previous results', 'btn', function () { answers = saved.answers.slice(); showResults(false); }),
        btn('Take the test again', 'btn btn-ghost', start)]));
    } else {
      card.appendChild(el('h2', { text: 'Ready when you are' }));
      card.appendChild(el('p', { class: 'muted', text: N + ' statements · about 5 minutes · results stay in this browser.' }));
      card.appendChild(el('div', { class: 'btn-row', style: 'justify-content:center;margin-top:1rem' }, [btn('Start the test', 'btn', start)]));
    }
    var wrap = el('div', { class: 'quiz' }, [card]);
    var hist = window.QuizHistory && QuizHistory.render(history, {
      label: function (h) { return score(h.answers).map(function (r) { return r.trait.id + ' ' + r.pct; }).join(' · '); },
      view: function (h) { answers = h.answers.slice(); showResults(false); },
      clear: function () { QuizHistory.clear(historyKey); history = []; try { localStorage.removeItem(key); } catch (e) { /* ignore */ } saved = null; showIntro(); }
    });
    if (hist) wrap.appendChild(hist);
    setView(wrap);
  }
  function start() { answers = []; showQuestion(); }

  function showQuestion() {
    var i = answers.length, pct = Math.round(((i + 1) / N) * 100);
    var wrap = el('div', { class: 'quiz' });
    wrap.appendChild(el('div', { class: 'progress' }, [
      el('div', { class: 'progress-meta' }, [el('span', { text: 'Statement ' + (i + 1) + ' of ' + N }), el('span', { text: pct + '%' })]),
      el('div', { class: 'progress-track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct) }, [el('div', { class: 'progress-bar', style: 'width:' + pct + '%' })])]));
    wrap.appendChild(el('h2', { class: 'question', text: items[i].q }));
    var opts = el('div', { class: 'options' });
    data.scale.forEach(function (label, k) {
      var b = el('button', { type: 'button', class: 'option' }, [el('span', { class: 'key', text: String(k + 1) }), el('span', { text: label })]);
      b.addEventListener('click', function () { answers.push(k + 1); if (answers.length >= N) showResults(true); else showQuestion(); });
      opts.appendChild(b);
    });
    wrap.appendChild(opts);
    if (i > 0) wrap.appendChild(el('div', { class: 'quiz-nav' }, [btn('← Go back', 'btn btn-ghost btn-sm', function () { answers.pop(); showQuestion(); })]));
    setView(wrap);
  }

  function showResults(persist) {
    var res = score(answers);
    if (persist) {
      var entry = { answers: answers, dateTaken: new Date().toISOString() };
      try { localStorage.setItem(key, JSON.stringify(entry)); } catch (e) { /* ignore */ }
      if (window.QuizHistory) history = QuizHistory.add(historyKey, saved, entry);
      saved = entry;
    }
    var wrap = el('div', { class: 'stack' });
    var top = res.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
    wrap.appendChild(el('div', { class: 'result-hero' }, [
      el('p', { class: 'eyebrow', style: 'color:#c9c2ff', text: 'Your Big Five profile' }),
      el('div', { class: 'type', style: 'font-size:clamp(2.2rem,7vw,3.4rem);letter-spacing:0.12em', text: 'OCEAN' }),
      el('p', { text: 'Your highest trait is ' + top.trait.name.split(' (')[0] + ' (' + top.pct + '%). Scores show where you fall on each trait, from low to high. None is better or worse.' })]));

    var bars = el('div', { class: 'card' }, [el('h2', { text: 'Your five traits' })]);
    res.forEach(function (r) {
      bars.appendChild(el('div', { class: 'dim-row' }, [
        el('div', { class: 'dim-head' }, [el('strong', { text: r.trait.name }), el('span', { class: 'muted', text: BAND[r.band] })]),
        el('div', { class: 'meter' }, [el('div', { class: 'meter-track' }, [el('div', { class: 'meter-fill', style: 'width:' + r.pct + '%' })]), el('span', { class: 'meter-val', text: r.pct + '%' })])]));
    });
    wrap.appendChild(bars);

    res.forEach(function (r) {
      var kids = [el('h2', { text: r.trait.name + ': ' + BAND[r.band].toLowerCase() }), el('p', { class: 'muted', text: r.trait.blurb }), el('p', { text: r.trait[r.band] })];
      var tipSet = r.band === 'low' ? r.trait.tips.low : r.band === 'high' ? r.trait.tips.high : r.trait.tips.low.slice(0, 1).concat(r.trait.tips.high.slice(0, 1));
      kids.push(el('h3', { text: '💡 Ideas for you' }), list(tipSet));
      wrap.appendChild(el('div', { class: 'card' }, kids));
    });
    wrap.appendChild(el('p', { class: 'muted', text: 'The Big Five is the personality model most used in psychology research. This is a short, informal version for self-reflection, not a clinical or hiring assessment.' }));
    wrap.appendChild(el('div', { class: 'center' }, [btn('Take the test again', 'btn', start)]));
    setView(wrap);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  showIntro();
})();
