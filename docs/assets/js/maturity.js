// AI maturity assessment (5-point agreement scale, 20 questions, 5 dimensions, 5 levels).
// All statements are shown on one page; the score and level update live as each one is answered.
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
  var N = questions.length;


  var scoreBox, results, planBox, countEl, bigEl, nameEl, sumEl, segEls = [], fillEls = [], dimVals = [], statusEl, resetBtn, saveEl;

  // Score over the answered statements only, so the estimate is meaningful while the form is partly filled in.
  function score(a) {
    var dims = data.dimensions.map(function (d, i) { return { dim: d, sum: 0, count: 0, idx: i }; });
    var answered = 0, total = 0, max = 0;
    a.forEach(function (v, i) {
      if (!v) return;
      answered++;
      var d = dims[questions[i].dim];
      d.sum += v - 1; d.count++; total += v - 1; max += 4;
    });
    dims.forEach(function (d) { d.pct = d.count ? Math.round((d.sum / (d.count * 4)) * 100) : 0; });
    var pct = max ? Math.round((total / max) * 100) : 0;
    var level = !answered ? 0 : pct < 20 ? 1 : pct < 40 ? 2 : pct < 60 ? 3 : pct < 80 ? 4 : 5;
    return { pct: pct, answered: answered, complete: answered === questions.length, levelN: level, level: level ? data.levels[level - 1] : null, dims: dims };
  }

  function save(a) {
    try {
      if (a.some(function (v) { return v; })) localStorage.setItem(storageKey, JSON.stringify({ answers: a, dateTaken: new Date().toISOString() }));
      else localStorage.removeItem(storageKey);
    } catch (e) { /* ignore */ }
  }

  function render() {
    var s = score(answers);
    var pctDone = Math.round((s.answered / N) * 100);
    countEl.textContent = s.answered + ' of ' + N + ' answered';
    bigEl.textContent = s.answered ? s.pct + ' / 100' : '— / 100';
    nameEl.textContent = s.level ? 'Level ' + s.level.n + ': ' + s.level.name : 'Answer a statement to see your level';
    sumEl.textContent = !s.answered ? '' : s.complete ? s.level.summary : 'Estimate so far. It will keep updating as you answer the remaining ' + (N - s.answered) + '.';
    statusEl.style.width = pctDone + '%';
    statusEl.parentNode.setAttribute('aria-valuenow', String(pctDone));
    segEls.forEach(function (sg, k) { sg.classList.toggle('on', s.levelN === k + 1); sg.classList.toggle('reached', s.levelN > k + 1); });
    s.dims.forEach(function (d, i) {
      fillEls[i].style.width = d.pct + '%';
      dimVals[i].textContent = d.count ? d.pct + '%' : '—';
    });
    Array.prototype.forEach.call(document.querySelectorAll('.level-card'), function (c) {
      c.classList.toggle('current', !!s.levelN && Number(c.getAttribute('data-level')) === s.levelN);
    });
    resetBtn.hidden = !s.answered;
    renderPlan(s);
  }

  function renderPlan(s) {
    var results = planBox;
    results.innerHTML = '';
    if (!s.complete) {
      results.appendChild(el('div', { class: 'card muted-card' }, [
        el('h2', { text: 'Your tailored next steps' }),
        el('p', { class: 'muted', text: s.answered ? 'Answer the remaining ' + (N - s.answered) + ' statement' + (N - s.answered === 1 ? '' : 's') + ' to unlock tips, tools and actions for your weakest areas.' : 'Answer the statements above and your tips, tools and actions will appear here.' })
      ]));
      return;
    }
    var sorted = s.dims.slice().sort(function (a, b) { return a.pct - b.pct || a.idx - b.idx; });
    var strongest = sorted[sorted.length - 1];
    var focus = sorted.slice(0, 2);
    results.appendChild(el('div', { class: 'card' }, [
      el('h2', { text: 'Your next steps' }),
      el('p', { class: 'muted', text: 'Strongest area: ' + strongest.dim.name + ' (' + strongest.pct + '%). Biggest opportunities: ' + focus.map(function (f) { return f.dim.name; }).join(' and ') + '.' }),
      el('h3', { text: s.level.n < 5 ? 'To reach Level ' + (s.level.n + 1) + ': ' + data.levels[s.level.n].name : 'To stay at the leading edge' }),
      list(s.level.next)
    ]));
    focus.forEach(function (f) {
      var r = f.dim.rec;
      results.appendChild(el('div', { class: 'card' }, [
        el('h2', { text: 'Improve: ' + f.dim.name + ' (' + f.pct + '%)' }),
        el('div', { class: 'rec-cols' }, [
          el('div', {}, [el('h3', { text: '💡 Tips & tricks' }), list(r.tips)]),
          el('div', {}, [el('h3', { text: '🧰 Tools to try' }), list(r.tools)]),
          el('div', {}, [el('h3', { text: '✅ Things to do this week' }), list(r.actions)])
        ])
      ]));
    });
    results.appendChild(el('p', { class: 'muted', text: 'Change any answer above and everything updates. Retake the assessment in a month to see your progress. Your highest-scoring areas are your foundation, so keep using them as you improve the others.' }));
  }

  function build() {
    root.innerHTML = '';
    var wrap = el('div', { class: 'mq' });

    // Live score panel (sticks to the top while scrolling through the statements)
    scoreBox = el('div', { class: 'mq-score', role: 'region', 'aria-label': 'Your live score' });
    countEl = el('span', { class: 'mq-count' });
    bigEl = el('div', { class: 'mq-big' });
    nameEl = el('div', { class: 'mq-level' });
    sumEl = el('p', { class: 'mq-sum' });
    var track = el('div', { class: 'mq-track', role: 'progressbar', 'aria-label': 'Statements answered', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' });
    statusEl = el('div', { class: 'mq-bar' });
    track.appendChild(statusEl);
    var seg = el('div', { class: 'mq-levels', 'aria-hidden': 'true' });
    for (var k = 1; k <= 5; k++) { var sg = el('span', { text: String(k) }); segEls.push(sg); seg.appendChild(sg); }
    scoreBox.appendChild(el('div', { class: 'mq-top' }, [
      el('div', { class: 'mq-main' }, [bigEl, nameEl]),
      el('div', { class: 'mq-side' }, [countEl, seg])
    ]));
    scoreBox.appendChild(track);
    scoreBox.appendChild(sumEl);
    var live = el('div', { class: 'sr-only', 'aria-live': 'polite' });
    live.id = 'mq-live';
    scoreBox.appendChild(live);

    var dimMini = el('div', { class: 'mq-dims' });
    data.dimensions.forEach(function (d, i) {
      var fill = el('div', { class: 'meter-fill' });
      var val = el('span', { class: 'meter-val', text: '—' });
      fillEls.push(fill); dimVals.push(val);
      dimMini.appendChild(el('div', { class: 'mq-dim' }, [el('span', { class: 'mq-dim-name', text: d.name }), el('div', { class: 'meter-track' }, [fill]), val]));
    });
    wrap.appendChild(scoreBox);

    var legend = el('p', { class: 'muted small mq-legend' });
    legend.textContent = 'Rate each statement: ' + data.scale.map(function (l, i) { return (i + 1) + ' = ' + l; }).join(' · ') + '.';
    wrap.appendChild(legend);

    // Statements, grouped by area
    var qi = 0;
    data.dimensions.forEach(function (d, di) {
      var group = el('section', { class: 'mq-group' }, [
        el('h2', { text: d.name }),
        el('p', { class: 'muted', text: d.blurb })
      ]);
      d.questions.forEach(function (text) {
        var idx = qi++;
        var fs = el('div', { class: 'mq-item', role: 'group', 'aria-labelledby': 'mq-q' + idx, 'data-q': String(idx) });
        var ql = el('div', { class: 'mq-q', id: 'mq-q' + idx }, [el('span', { class: 'mq-num', text: String(idx + 1) + '.' }), el('span', { text: ' ' + text })]);
        fs.appendChild(ql);
        var scale = el('div', { class: 'mq-scale' });
        data.scale.forEach(function (label, k) {
          var id = 'mq-' + idx + '-' + (k + 1);
          var input = el('input', { type: 'radio', name: 'mq-' + idx, id: id, value: String(k + 1) });
          if (answers[idx] === k + 1) input.checked = true;
          input.addEventListener('change', function () {
            answers[idx] = k + 1;
            fs.classList.add('answered');
            save(answers);
            render();
            live.textContent = 'Score ' + score(answers).pct + ' out of 100.';
          });
          var lab = el('label', { for: id }, [el('b', { text: String(k + 1) }), el('span', { class: 'mq-lab', text: label })]);
          scale.appendChild(input); scale.appendChild(lab);
        });
        fs.appendChild(scale);
        if (answers[idx]) fs.classList.add('answered');
        group.appendChild(fs);
      });
      wrap.appendChild(group);
    });

    results = el('div', { class: 'stack mq-results' });
    results.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'Your scores by area' }), dimMini]));
    planBox = el('div', { class: 'stack' });
    results.appendChild(planBox);
    wrap.appendChild(results);

    saveEl = el('p', { class: 'muted small', text: 'Your answers are saved in this browser as you go, so you can leave and come back.' });
    resetBtn = btn('Clear answers and start over', 'btn btn-ghost', function () {
      if (answers.some(Boolean) && !window.confirm('Clear all your answers?')) return;
      answers = new Array(N).fill(0);
      save(answers);
      build();
      root.scrollIntoView({ block: 'start' });
    });
    wrap.appendChild(el('div', { class: 'center stack' }, [saveEl, resetBtn]));
    root.appendChild(wrap);
    render();
  }

  segEls = []; fillEls = []; dimVals = [];
  answers = valid(saved && saved.answers) ? saved.answers.map(function (v) { return v >= 1 && v <= 5 ? v : 0; }) : new Array(N).fill(0);
  build();
})();
