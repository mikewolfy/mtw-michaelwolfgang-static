// Multiple-choice knowledge/reasoning quiz with categories, score bands and answer review.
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
  try { data = JSON.parse(node.textContent); } catch (e) { root.innerHTML = '<div class="notice error">Couldn’t load the quiz. Please refresh.</div>'; return; }

  var Q = data.questions, N = Q.length;
  var key = data.storagePrefix + '.' + data.slug + '.v1';
  var answers = [], saved = null;
  try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { saved = null; }
  var valid = function (a) { return a && a.length === N; };
  var historyKey = key + '.history';
  var history = (window.QuizHistory ? QuizHistory.load(historyKey, saved) : []).filter(function (h) { return valid(h.answers); });
  function setView(n) { root.innerHTML = ''; root.appendChild(n); root.scrollIntoView({ block: 'nearest' }); }

  function score(a) {
    var cats = data.categories.map(function (c, i) { return { cat: c, right: 0, total: 0, idx: i }; });
    var right = 0;
    a.forEach(function (v, i) { var c = cats[Q[i].cat]; c.total++; if (v === Q[i].answer) { right++; c.right++; } });
    cats.forEach(function (c) { c.pct = c.total ? Math.round((c.right / c.total) * 100) : 0; });
    var band = data.bands[0];
    data.bands.forEach(function (b) { if (right >= b.min) band = b; });
    return { right: right, cats: cats, band: band };
  }

  function showIntro() {
    var card = el('div', { class: 'card prev-card' });
    if (valid(saved && saved.answers)) {
      var s = score(saved.answers);
      card.appendChild(el('p', { class: 'eyebrow', text: 'Previous result found' }));
      card.appendChild(el('h2', { text: 'You took this on ' + fmtDate(saved.dateTaken) }));
      card.appendChild(el('div', { class: 'big', text: s.right + '/' + N + ' · ' + s.band.name }));
      card.appendChild(el('div', { class: 'btn-row', style: 'justify-content:center;margin-top:1rem' }, [
        btn('View previous results', 'btn', function () { answers = saved.answers.slice(); showResults(false); }),
        btn('Take it again', 'btn btn-ghost', start)]));
    } else {
      card.appendChild(el('h2', { text: 'Ready when you are' }));
      card.appendChild(el('p', { class: 'muted', text: N + ' questions · about ' + Math.ceil(N / 4) + ' minutes · results stay in this browser.' }));
      card.appendChild(el('div', { class: 'btn-row', style: 'justify-content:center;margin-top:1rem' }, [btn('Start', 'btn', start)]));
    }
    var wrap = el('div', { class: 'quiz' }, [card]);
    var hist = window.QuizHistory && QuizHistory.render(history, {
      label: function (h) { var r = score(h.answers); return r.right + '/' + N + ' · ' + r.band.name; },
      score: function (h) { return score(h.answers).right; }, unit: ' correct',
      view: function (h) { answers = h.answers.slice(); showResults(false); },
      clear: function () { QuizHistory.clear(historyKey); history = []; try { localStorage.removeItem(key); } catch (e) { /* ignore */ } saved = null; showIntro(); }
    });
    if (hist) wrap.appendChild(hist);
    setView(wrap);
  }

  function start() { answers = []; showQuestion(); }

  function showQuestion() {
    var i = answers.length, q = Q[i], pct = Math.round(((i + 1) / N) * 100);
    var wrap = el('div', { class: 'quiz' });
    wrap.appendChild(el('div', { class: 'progress' }, [
      el('div', { class: 'progress-meta' }, [el('span', { text: 'Question ' + (i + 1) + ' of ' + N + ' · ' + data.categories[q.cat].name }), el('span', { text: pct + '%' })]),
      el('div', { class: 'progress-track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct) }, [el('div', { class: 'progress-bar', style: 'width:' + pct + '%' })])]));
    wrap.appendChild(el('h2', { class: 'question', text: q.q }));
    var opts = el('div', { class: 'options' });
    var feedback = el('div', { class: 'feedback' });
    q.options.forEach(function (o, k) {
      var b = el('button', { type: 'button', class: 'option' }, [el('span', { class: 'key', text: 'ABCD'.charAt(k) }), el('span', { text: o })]);
      b.addEventListener('click', function () {
        answers.push(k);
        if (!data.instantFeedback) { next(); return; }
        Array.prototype.forEach.call(opts.children, function (c, ci) {
          c.disabled = true;
          if (ci === q.answer) c.classList.add('correct');
          else if (ci === k) c.classList.add('wrong');
        });
        feedback.appendChild(el('div', { class: 'notice ' + (k === q.answer ? 'ok' : 'error') }, [el('strong', { text: k === q.answer ? 'Correct. ' : 'Not quite. ' }), el('span', { text: q.explain })]));
        feedback.appendChild(el('div', { class: 'quiz-nav' }, [btn(answers.length >= N ? 'See my results' : 'Next question →', 'btn', next)]));
      });
      opts.appendChild(b);
    });
    wrap.appendChild(opts);
    wrap.appendChild(feedback);
    if (i > 0 && !data.instantFeedback) wrap.appendChild(el('div', { class: 'quiz-nav' }, [btn('← Go back', 'btn btn-ghost btn-sm', function () { answers.pop(); showQuestion(); })]));
    setView(wrap);
  }

  function next() { if (answers.length >= N) showResults(true); else showQuestion(); }

  function showResults(persist) {
    var s = score(answers);
    if (persist) {
      var entry = { answers: answers, dateTaken: new Date().toISOString() };
      try { localStorage.setItem(key, JSON.stringify(entry)); } catch (e) { /* ignore */ }
      if (window.QuizHistory) history = QuizHistory.add(historyKey, saved, entry);
      saved = entry;
    }
    var wrap = el('div', { class: 'stack' });
    wrap.appendChild(el('div', { class: 'result-hero' }, [
      el('p', { class: 'eyebrow', style: 'color:#c9c2ff', text: data.heroLabel }),
      el('div', { class: 'type', style: 'font-size:clamp(2.4rem,7vw,3.8rem);letter-spacing:0', text: s.right + ' / ' + N }),
      el('h2', { text: s.band.name }),
      s.band.range ? el('p', { text: s.band.range.charAt(0).toUpperCase() + s.band.range.slice(1) + '.' }) : null,
      el('p', { text: s.band.summary })]));

    var catCard = el('div', { class: 'card' }, [el('h2', { text: 'Your scores by topic' })]);
    s.cats.forEach(function (c) {
      catCard.appendChild(el('div', { class: 'dim-row' }, [
        el('div', { class: 'dim-head' }, [el('strong', { text: c.cat.name }), el('span', { class: 'muted', text: c.cat.blurb })]),
        el('div', { class: 'meter' }, [el('div', { class: 'meter-track' }, [el('div', { class: 'meter-fill', style: 'width:' + c.pct + '%' })]), el('span', { class: 'meter-val', text: c.right + ' / ' + c.total })])]));
    });
    wrap.appendChild(catCard);

    var withRec = s.cats.filter(function (c) { return c.cat.rec; }).sort(function (a, b) { return a.pct - b.pct || a.idx - b.idx; }).slice(0, 2);
    withRec.forEach(function (c) {
      var r = c.cat.rec;
      wrap.appendChild(el('div', { class: 'card' }, [
        el('h2', { text: 'Strengthen: ' + c.cat.name }),
        el('div', { class: 'rec-cols' }, [
          el('div', {}, [el('h3', { text: '💡 What to know' }), list(r.tips)]),
          el('div', {}, [el('h3', { text: '✅ Things to do' }), list(r.actions)])])]));
    });

    var missed = [];
    answers.forEach(function (v, i) { if (v !== Q[i].answer) missed.push(i); });
    var rev = el('div', { class: 'card' }, [el('h2', { text: missed.length ? 'Review the ones you missed (' + missed.length + ')' : 'You got every question right' })]);
    missed.forEach(function (i) {
      var q = Q[i];
      var d = el('details', { class: 'qa' }, [
        el('summary', {}, [el('span', { class: 'num', text: String(i + 1) }), el('span', { text: q.q })]),
        el('div', { class: 'answer' }, [
          el('p', {}, [el('strong', { text: 'Your answer: ' }), el('span', { text: q.options[answers[i]] })]),
          el('p', {}, [el('strong', { text: 'Correct answer: ' }), el('span', { text: q.options[q.answer] })]),
          el('p', { text: q.explain })])]);
      rev.appendChild(d);
    });
    wrap.appendChild(rev);
    if (data.disclaimer) wrap.appendChild(el('p', { class: 'muted', text: data.disclaimer }));
    wrap.appendChild(el('div', { class: 'center' }, [btn('Take it again', 'btn', start)]));
    setView(wrap);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  showIntro();
})();
