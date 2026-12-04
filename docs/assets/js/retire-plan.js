// Retirement planner: how much do I need, am I on track, and how should I save and invest?
(function () {
  var F = window.Fin, el = F.el;
  var root = document.getElementById('calc'), out = document.getElementById('results');
  if (!root || !out) return;
  var PORT = (document.body.getAttribute('data-portfolio') || '../portfolio-calculator/');

  // ---- engine ----------------------------------------------------------------------------
  function fv(p, retAge, start, monthly) {
    var n = retAge - p.age, r = p.retBefore / 100 / 12, g = p.contribGrowth / 100, bal = start, path = [[p.age, start]];
    for (var m = 0; m < n * 12; m++) {
      bal = bal * (1 + r) + monthly * Math.pow(1 + g, Math.floor(m / 12));
      if ((m + 1) % 12 === 0) path.push([p.age + (m + 1) / 12, bal]);
    }
    return { bal: bal, path: path };
  }
  function need(p, retAge) {
    var n = retAge - p.age, L = p.planAge - retAge, i = p.inflation / 100, rr = p.retAfter / 100;
    var gap = Math.max(0, p.spend - p.ss - p.pension) * 12;
    var w1 = (gap * Math.pow(1 + i, n)) / (1 - p.tax / 100), pv = 0;
    for (var t = 0; t < L; t++) pv += (w1 * Math.pow(1 + i, t)) / Math.pow(1 + rr, t);
    return { nominal: pv, w1: w1 };
  }
  function analyze(p, retAge) {
    var start = p.deferred + p.roth + p.taxable;
    var monthly = p.contribDeferred + p.match + p.contribRoth + p.contribTaxable;
    var proj = fv(p, retAge, start, monthly), nd = need(p, retAge);
    var factor = fv(p, retAge, 0, 1).bal;
    var gap = nd.nominal - proj.bal;
    return { projected: proj.bal, path: proj.path, needed: nd.nominal, w1: nd.w1, gap: gap, extra: gap > 0 && factor > 0 ? gap / factor : 0, factor: factor, onTrack: gap <= 0, n: retAge - p.age };
  }
  function drawdown(p, retAge, startBal, w1) {
    var i = p.inflation / 100, rr = p.retAfter / 100, pts = [], bal = startBal;
    for (var t = 0; retAge + t <= p.planAge; t++) {
      pts.push([retAge + t, bal]);
      bal = Math.max(0, bal - w1 * Math.pow(1 + i, t)) * (1 + rr);
    }
    return pts;
  }
  window.FinCalc = window.FinCalc || {};
  window.FinCalc.plan = { analyze: analyze, need: need, fv: fv };

  // ---- view ------------------------------------------------------------------------------
  var groups = [
    { title: 'About you', fields: [
      { id: 'age', label: 'Your age today', value: 40, min: 18, max: 80, unit: 'yrs' },
      { id: 'retAge', label: 'Age you plan to retire', value: 67, min: 40, max: 80, unit: 'yrs' },
      { id: 'planAge', label: 'Plan to make the money last until age', value: 95, min: 70, max: 110, unit: 'yrs' },
      { id: 'income', label: 'Current yearly income (optional)', value: 90000, unit: '$', min: 0, step: 1000, help: 'Used only to show your savings rate and a spending guide.' },
      { id: 'risk', label: 'Your comfort with ups and downs', value: 'moderate', options: [['conservative', 'Conservative'], ['moderate', 'Moderate'], ['growth', 'Moderately growth-focused']] }] },
    { title: 'Retirement goal (today’s dollars)', fields: [
      { id: 'spend', label: 'Spending you want each month in retirement', value: 6000, unit: '$', min: 0, step: 100, help: 'A common guide is 70% to 80% of pre-retirement income.' },
      { id: 'ss', label: 'Expected Social Security per month', value: 2500, unit: '$', min: 0, step: 50, help: 'See your estimate at ssa.gov.' },
      { id: 'pension', label: 'Expected pension per month', value: 0, unit: '$', min: 0, step: 50 }] },
    { title: 'Saved so far', fields: [
      { id: 'deferred', label: 'Tax-deferred (traditional 401(k), 403(b), IRA)', value: 80000, unit: '$', min: 0, step: 1000 },
      { id: 'roth', label: 'Tax-free (Roth 401(k), Roth IRA)', value: 20000, unit: '$', min: 0, step: 1000 },
      { id: 'taxable', label: 'Taxable investments (brokerage)', value: 10000, unit: '$', min: 0, step: 1000 }] },
    { title: 'What you save each month', fields: [
      { id: 'contribDeferred', label: 'Your tax-deferred contributions', value: 700, unit: '$', min: 0, step: 50 },
      { id: 'match', label: 'Employer match', value: 200, unit: '$', min: 0, step: 50 },
      { id: 'contribRoth', label: 'Roth contributions', value: 200, unit: '$', min: 0, step: 50 },
      { id: 'contribTaxable', label: 'Taxable account contributions', value: 0, unit: '$', min: 0, step: 50 },
      { id: 'contribGrowth', label: 'Yearly increase in what you save', value: 2, unit: '%', min: 0, max: 15, step: 0.5, help: 'For example, raising contributions with each pay raise.' }] },
    { title: 'Assumptions', note: 'Estimates only. Real returns vary and are not guaranteed.', fields: [
      { id: 'inflation', label: 'Inflation', value: 2.5, unit: '%', min: 0, max: 10, step: 0.1 },
      { id: 'retBefore', label: 'Investment return before retirement', value: 6.5, unit: '%', min: 0, max: 15, step: 0.1 },
      { id: 'retAfter', label: 'Investment return during retirement', value: 5, unit: '%', min: 0, max: 12, step: 0.1, help: 'Usually lower because you hold more bonds.' },
      { id: 'tax', label: 'Average tax rate on retirement withdrawals', value: 12, unit: '%', min: 0, max: 40, step: 0.5 }] }
  ];

  function allocTable(title, a) {
    return el('div', {}, [el('h3', { text: title }), el('ul', { class: 'tip-list' }, [
      el('li', { text: a.stocksTotal + '% stocks (' + a.usStocks + '% US, ' + a.intlStocks + '% international' + (a.reits ? ', ' + a.reits + '% real estate' : '') + ')' }),
      el('li', { text: a.bondsTotal + '% bonds' + (a.tips ? ' (' + a.tips + '% inflation-protected)' : '') }),
      el('li', { text: a.cash + '% cash & short-term' })])]);
  }

  function render(p) {
    out.innerHTML = '';
    if (p.retAge <= p.age) { out.appendChild(el('div', { class: 'notice error', text: 'Your retirement age is not after your current age. If you are already retired, use the retirement income calculator instead.' })); return; }
    if (p.planAge <= p.retAge) { out.appendChild(el('div', { class: 'notice error', text: 'Plan age must be greater than your retirement age.' })); return; }
    var a = analyze(p, p.retAge), i = p.inflation / 100, defl = Math.pow(1 + i, a.n);
    var projT = a.projected / defl, needT = a.needed / defl, ratio = a.needed > 0 ? a.projected / a.needed : 1;
    var status = ratio >= 1 ? ['You are on track', ''] : ratio >= 0.8 ? ['Close: a small boost gets you there', ''] : ratio >= 0.5 ? ['Behind: worth acting on now', ''] : ['Well behind: start closing the gap', ''];

    out.appendChild(el('div', { class: 'result-hero' }, [
      el('p', { class: 'eyebrow', style: 'color:#c9c2ff', text: 'Retirement at ' + p.retAge + ' · in today’s dollars' }),
      el('div', { class: 'type', style: 'font-size:clamp(2rem,6vw,3.2rem);letter-spacing:0', text: F.pct(ratio, 0) + ' of your goal' }),
      el('h2', { text: status[0] }),
      el('p', { text: a.onTrack ? 'You are projected to have about ' + F.usdShort(projT) + ' against about ' + F.usdShort(needT) + ' needed.' : 'You are projected to have about ' + F.usdShort(projT) + ' against about ' + F.usdShort(needT) + ' needed, a gap of about ' + F.usdShort(needT - projT) + '.' })]));

    var contribYear = (p.contribDeferred + p.match + p.contribRoth + p.contribTaxable) * 12;
    var stats = el('div', { class: 'stat-grid' }, [
      F.stat('Needed at ' + p.retAge, F.usdShort(needT)), F.stat('Projected at ' + p.retAge, F.usdShort(projT)),
      F.stat(a.onTrack ? 'Surplus' : 'Gap', F.usdShort(Math.abs(needT - projT))),
      F.stat('Extra to save per month', a.onTrack ? '$0' : F.usd(a.extra)),
      F.stat('You save per year', F.usd(contribYear)),
      p.income > 0 ? F.stat('Savings rate', F.pct(contribYear / p.income, 1)) : null]);
    var notes = [];
    if (p.income > 0) notes.push('A common guide is to save about 15% of income for retirement, including employer contributions. A guide for spending in retirement is 70% to 80% of income, about ' + F.usd((p.income * 0.7) / 12) + ' to ' + F.usd((p.income * 0.8) / 12) + ' per month today.');
    notes.push('The amount needed covers spending of ' + F.usd(p.spend) + ' per month in today’s dollars, less Social Security and pension, grossed up for taxes, rising with inflation until age ' + p.planAge + '.');
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'Your plan at a glance' }), stats].concat(notes.map(function (n) { return el('p', { class: 'muted', style: 'margin-top:.7rem', text: n }); }))));

    // chart (today's dollars)
    var toToday = function (pts) { return pts.map(function (pt) { return [pt[0], pt[1] / Math.pow(1 + i, pt[0] - p.age)]; }); };
    var s1 = a.path.concat(drawdown(p, p.retAge, a.projected, a.w1).slice(1));
    var aIdeal = analyze(p, p.retAge), extra = aIdeal.extra;
    var monthly2 = p.contribDeferred + p.match + p.contribRoth + p.contribTaxable + extra;
    var proj2 = fv(p, p.retAge, p.deferred + p.roth + p.taxable, monthly2);
    var series = [{ label: 'Your current plan', color: '#5b4bdb', points: toToday(s1) }];
    if (!a.onTrack) series.push({ label: 'Saving ' + F.usd(extra) + ' more per month', color: '#15803d', points: toToday(proj2.path.concat(drawdown(p, p.retAge, proj2.bal, a.w1).slice(1))), dash: '6 5' });
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'Your savings over time' }),
      F.chart({ title: 'Projected savings by age', xLabel: 'Age', yFormat: F.usdShort, series: series, markers: [{ x: p.retAge, label: 'Retire' }] }),
      el('p', { class: 'muted', text: 'Before retirement the line grows with your contributions and returns. After retirement it shows the balance as you draw the spending shown above, in today’s dollars.' })]));

    // recommendations
    var recs = [];
    if (!a.onTrack) {
      recs.push('Save about ' + F.usd(a.extra) + ' more per month, rising ' + p.contribGrowth + '% a year, to close the gap at age ' + p.retAge + '.');
      recs.push('Other levers: work a year or two longer, spend a little less in retirement, or delay Social Security for a larger benefit.');
    } else {
      recs.push('You are on track under these assumptions. Keep contributions rising with your pay, and recheck every year.');
    }
    if (p.match <= 0) recs.push('If your employer offers a match, contribute at least enough to receive all of it. It is an immediate return.');
    recs.push('Mix account types for tax flexibility: tax-deferred now for the deduction, Roth for tax-free growth, and taxable for flexibility before retirement age.');
    recs.push('Automate contributions and increase them with each raise so saving does not depend on willpower.');
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'How to close the gap' }), el('ul', { class: 'checklist' }, recs.map(function (r) { return el('li', { text: r }); }))]));

    // retirement-age comparison
    var ages = {}; [60, 62, 65, 67, 70, p.retAge].forEach(function (x) { if (x > p.age && x < p.planAge) ages[x] = 1; });
    var tb = el('tbody');
    Object.keys(ages).map(Number).sort(function (x, y) { return x - y; }).forEach(function (ra) {
      var r = analyze(p, ra), d = Math.pow(1 + i, r.n);
      tb.appendChild(el('tr', { class: ra === p.retAge ? 'current' : '' }, [
        el('td', { class: 'first', text: ra + (ra === p.retAge ? ' (your plan)' : '') }), el('td', { text: F.usdShort(r.needed / d) }), el('td', { text: F.usdShort(r.projected / d) }),
        el('td', { text: r.onTrack ? 'On track' : 'Short ' + F.usdShort((r.needed - r.projected) / d) }), el('td', { text: r.onTrack ? '$0' : F.usd(r.extra) })]));
    });
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'What if you retire at a different age?' }),
      el('div', { class: 'table-wrap' }, [el('table', { class: 'ref-table' }, [el('thead', {}, [el('tr', {}, ['Retire at', 'Needed', 'Projected', 'Result', 'Extra per month'].map(function (h) { return el('th', { text: h }); }))]), tb])]),
      el('p', { class: 'muted', text: 'Amounts are in today’s dollars. This keeps the same Social Security estimate for each age, which is not exactly right: claiming earlier lowers the benefit, and waiting raises it.' })]));

    // allocation
    var tilt = F.TILTS[p.risk];
    var now = F.allocation(p.age, p.retAge, tilt), atRet = F.allocation(p.retAge, p.retAge, tilt);
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'How to invest' }),
      el('p', { text: 'A moderate, diversified mix for your age and plan, not an extreme one. Stocks stay between 30% and 80%, and you shift toward bonds and cash as retirement approaches.' }),
      el('div', { class: 'rec-cols' }, [allocTable('Today (age ' + p.age + ')', now), allocTable('At retirement (age ' + p.retAge + ')', atRet)]),
      el('p', { style: 'margin-top:1rem' }, [document.createTextNode('To see which accounts should hold which investments, use the '), el('a', { href: PORT, text: 'portfolio diversification calculator' }), document.createTextNode('.')])]));
  }

  F.form(root, groups, 'calc.retire-plan.v1', render);
})();
