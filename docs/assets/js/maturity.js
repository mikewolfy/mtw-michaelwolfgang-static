// AI maturity assessment (5-point agreement scale, 20 questions, 5 dimensions, 5 levels).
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
  function btn(label, cls, fn) {
    var b = el('button', { type: 'button', class: cls, text: label });
    b.addEventListener('click', fn);
    return b;
  }
  function list(items, cls) {
    var ul = el('ul', { class: cls || 'tip-list' });
    items.forEach(function (t) { ul.appendChild(el('li', { text: t })); });
    return ul;
  }
  function fmtDate(iso) {
    try { return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); }
    catch (e) { return ''; }
  }

  var root = document.getElementById('quiz');
  var node = document.getElementById('quiz-data');
  if (!root || !node) return;
  var data;
  try { data = JSON.parse(node.textContent); } catch (e) { root.innerHTML = '<div class="notice error">Couldn’t load the assessment. Please refresh.</div>'; return; }

  var questions = [];
  data.dimensions.forEach(function (d, di) { d.questions.forEach(function (q) { questions.push({ text: q, dim: di }); }); });
  var storageKey = (data.storagePrefix || 'aiMaturity') + '.' + data.slug + '.v1';
  var answers = [];
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(storageKey) || 'null'); } catch (e) { saved = null; }
  var valid = function (a) { return a && a.length === questions.length; };
  var historyKey = storageKey + '.history';
  var history = (window.QuizHistory ? QuizHistory.load(historyKey, saved) : []).filter(function (h) { return valid(h.answers); });

  function setView(n) { root.innerHTML = ''; root.appendChild(n); root.scrollIntoView({ block: 'nearest' }); }

  function score(a) {
    var dims = data.dimensions.map(function (d, i) { return { dim: d, sum: 0, count: 0, idx: i }; });
    a.forEach(function (v, i) { var d = dims[questions[i].dim]; d.sum += v - 1; d.count++; });
    var total = 0, max = 0;
    dims.forEach(function (d) { d.pct = Math.round((d.sum / (d.count * 4)) * 100); total += d.sum; max += d.count * 4; });
    var pct = Math.round((total / max) * 100);
    var level = pct < 20 ? 1 : pct < 40 ? 2 : pct < 60 ? 3 : pct < 80 ? 4 : 5;
    return { pct: pct, level: data.levels[level - 1], dims: dims };
  }

  function showIntro() {
    var wrap = el('div', { class: 'quiz' });
    var card = el('div', { class: 'card prev-card' });
    if (valid(saved && saved.answers)) {
      var s = score(saved.answers);
      card.appendChild(el('p', { class: 'eyebrow', text: 'Previous result found' }));
      card.appendChild(el('h2', { text: 'You took this on ' + fmtDate(saved.dateTaken) }));
      card.appendChild(el('div', { class: 'big', text: s.pct + '/100 · Level ' + s.level.n + ': ' + s.level.name }));
      card.appendChild(el('div', { class: 'btn-row', style: 'justify-content:center;margin-top:1rem' }, [
        btn('View previous results', 'btn', function () { answers = saved.answers.slice(); showResults(false); }),
        btn('Take it again', 'btn btn-ghost', start)
      ]));
    } else {
      card.appendChild(el('h2', { text: 'Ready when you are' }));
      card.appendChild(el('p', { class: 'muted', text: questions.length + ' statements · about 5 minutes · results stay in this browser.' }));
      card.appendChild(el('div', { class: 'btn-row', style: 'justify-content:center;margin-top:1rem' }, [btn('Start the assessment', 'btn', start)]));
    }
    wrap.appendChild(card);
    var hist = window.QuizHistory && QuizHistory.render(history, {
      label: function (h) { var r = score(h.answers); return r.pct + '/100 · Level ' + r.level.n + ': ' + r.level.name; },
      score: function (h) { return score(h.answers).pct; }, unit: ' pts',
      view: function (h) { answers = h.answers.slice(); showResults(false); },
      clear: function () { QuizHistory.clear(historyKey); history = []; try { localStorage.removeItem(storageKey); } catch (e) { /* ignore */ } saved = null; showIntro(); }
    });
    if (hist) wrap.appendChild(hist);
    setView(wrap);
  }

  function start() { answers = []; showQuestion(); }

  function showQuestion() {
    var i = answers.length, q = questions[i];
    var pct = Math.round(((i + 1) / questions.length) * 100);
    var wrap = el('div', { class: 'quiz' });
    wrap.appendChild(el('div', { class: 'progress' }, [
      el('div', { class: 'progress-meta' }, [
        el('span', { text: 'Statement ' + (i + 1) + ' of ' + questions.length + ' · ' + data.dimensions[q.dim].name }),
        el('span', { text: pct + '%' })
      ]),
      el('div', { class: 'progress-track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct) }, [
        el('div', { class: 'progress-bar', style: 'width:' + pct + '%' })
      ])
    ]));
    wrap.appendChild(el('h2', { class: 'question', text: q.text }));
    var opts = el('div', { class: 'options' });
    data.scale.forEach(function (label, k) {
      var b = el('button', { type: 'button', class: 'option' }, [el('span', { class: 'key', text: String(k + 1) }), el('span', { text: label })]);
      b.addEventListener('click', function () {
        answers.push(k + 1);
        if (answers.length >= questions.length) showResults(true); else showQuestion();
      });
      opts.appendChild(b);
    });
    wrap.appendChild(opts);
    if (i > 0) wrap.appendChild(el('div', { class: 'quiz-nav' }, [btn('← Go back', 'btn btn-ghost btn-sm', function () { answers.pop(); showQuestion(); })]));
    setView(wrap);
  }

  function showResults(persist) {
    var s = score(answers);
    if (persist) {
      var entry = { answers: answers, dateTaken: new Date().toISOString() };
      try { localStorage.setItem(storageKey, JSON.stringify(entry)); } catch (e) { /* ignore */ }
      if (window.QuizHistory) history = QuizHistory.add(historyKey, saved, entry);
      saved = entry;
    }
    var wrap = el('div', { class: 'stack' });

    wrap.appendChild(el('div', { class: 'result-hero' }, [
      el('p', { class: 'eyebrow', style: 'color:#c9c2ff', text: (data.heroLabel || (data.short + ' AI maturity')) + ' · Level ' + s.level.n + ' of 5' }),
      el('div', { class: 'type', style: 'font-size:clamp(2.4rem,7vw,3.8rem);letter-spacing:0', text: s.pct + ' / 100' }),
      el('h2', { text: s.level.name }),
      el('p', { text: s.level.summary })
    ]));

    var dimCard = el('div', { class: 'card' }, [el('h2', { text: 'Your scores by area' })]);
    var sorted = s.dims.slice().sort(function (a, b) { return a.pct - b.pct || a.idx - b.idx; });
    s.dims.forEach(function (d) {
      dimCard.appendChild(el('div', { class: 'dim-row' }, [
        el('div', { class: 'dim-head' }, [el('strong', { text: d.dim.name }), el('span', { class: 'muted', text: d.dim.blurb })]),
        el('div', { class: 'meter' }, [
          el('div', { class: 'meter-track' }, [el('div', { class: 'meter-fill', style: 'width:' + d.pct + '%' })]),
          el('span', { class: 'meter-val', text: d.pct + '%' })
        ])
      ]));
    });
    wrap.appendChild(dimCard);

    var strongest = sorted[sorted.length - 1];
    var focus = sorted.slice(0, 2);
    var plan = el('div', { class: 'card' }, [
      el('h2', { text: 'Your next steps' }),
      el('p', { class: 'muted', text: 'Strongest area: ' + strongest.dim.name + ' (' + strongest.pct + '%). Biggest opportunities: ' + focus.map(function (f) { return f.dim.name; }).join(' and ') + '.' }),
      el('h3', { text: s.level.n < 5 ? 'To reach Level ' + (s.level.n + 1) + ': ' + data.levels[s.level.n].name : 'To stay at the leading edge' }),
      list(s.level.next)
    ]);
    wrap.appendChild(plan);

    focus.forEach(function (f) {
      var r = f.dim.rec;
      wrap.appendChild(el('div', { class: 'card' }, [
        el('h2', { text: 'Improve: ' + f.dim.name + ' (' + f.pct + '%)' }),
        el('div', { class: 'rec-cols' }, [
          el('div', {}, [el('h3', { text: '💡 Tips & tricks' }), list(r.tips)]),
          el('div', {}, [el('h3', { text: '🧰 Tools to try' }), list(r.tools)]),
          el('div', {}, [el('h3', { text: '✅ Things to do this week' }), list(r.actions)])
        ])
      ]));
    });

    wrap.appendChild(el('p', { class: 'muted', text: 'Retake the assessment in a month to see your progress. Your highest-scoring areas are your foundation, so keep using them as you improve the others.' }));
    wrap.appendChild(el('div', { class: 'center' }, [btn('Take it again', 'btn', start)]));
    setView(wrap);

    Array.prototype.forEach.call(document.querySelectorAll('.level-card'), function (c) {
      c.classList.toggle('current', Number(c.getAttribute('data-level')) === s.level.n);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  showIntro();
})();
