// Retirement income & spending check for people already in retirement.
(function () {
  var F = window.Fin, el = F.el;
  var root = document.getElementById('calc'), out = document.getElementById('results');
  if (!root || !out) return;

  // ---- engine ----------------------------------------------------------------------------
  function simulate(p, o) {
    o = o || {};
    var retAdj = (o.retAdj || 0) / 100, mult = o.spendMult == null ? 1 : o.spendMult;
    var ssStart = o.ssStart != null ? o.ssStart : p.ssStart, ssMonthly = o.ssMonthly != null ? o.ssMonthly : p.ss;
    var inf = p.inflation / 100, hinf = p.healthInf / 100;
    var rCash = Math.max(-0.5, p.cashRet / 100 + retAdj * 0.3), rInv = p.invRet / 100 + retAdj;
    var tt = p.taxTaxable / 100, td = p.taxDeferred / 100, ti = p.taxInc / 100;
    var bal = { cash: p.cash, taxable: p.taxable, deferred: p.deferred, roth: p.roth };
    var rows = [], depleted = null;
    for (var age = p.age, t = 0; age <= p.planAge; age++, t++) {
      var infl = Math.pow(1 + inf, t), hi = Math.pow(1 + hinf, t);
      var expenses = ((p.essential + p.discretionary) * 12 * infl + p.health * 12 * hi) * mult;
      var ss = age >= ssStart ? ssMonthly * 12 * infl : 0;
      var pen = p.pension * 12 * (p.pensionCola === 'yes' ? infl : 1);
      var oth = p.other * 12 * infl;
      var grossInc = ss + pen + oth, incTax = grossInc * ti, netInc = grossInc - incTax;
      var start = bal.cash + bal.taxable + bal.deferred + bal.roth;
      var need = expenses - netInc, took = { cash: 0, taxable: 0, deferred: 0, roth: 0 }, wTax = 0, short = 0;
      if (need < 0) { bal.cash += -need; need = 0; }
      [['cash', 0], ['taxable', tt], ['deferred', td], ['roth', 0]].forEach(function (a) {
        if (need <= 0) return;
        var k = a[0], rate = a[1], avail = bal[k] * (1 - rate), net = Math.min(need, avail);
        var gross = rate < 1 ? net / (1 - rate) : 0;
        bal[k] -= gross; took[k] = net; wTax += gross - net; need -= net;
      });
      if (need > 0.5) { short = need; if (depleted == null) depleted = age; }
      var grossW = took.cash + took.taxable / (1 - tt) + took.deferred / (1 - td) + took.roth;
      bal.cash *= 1 + rCash; bal.taxable *= 1 + rInv; bal.deferred *= 1 + rInv; bal.roth *= 1 + rInv;
      rows.push({ age: age, t: t, infl: infl, expenses: expenses, ss: ss, pension: pen, other: oth, incTax: incTax, netInc: netInc, took: took, grossW: grossW, wTax: wTax, short: short, start: start, end: bal.cash + bal.taxable + bal.deferred + bal.roth });
    }
    return { rows: rows, depleted: depleted };
  }
  function lasts(p, o) { return simulate(p, o).depleted == null; }
  function sustainableMult(p) {
    var lo = 0, hi = 4;
    for (var i = 0; i < 40; i++) { var mid = (lo + hi) / 2; if (lasts(p, { spendMult: mid })) lo = mid; else hi = mid; }
    return lo;
  }
  window.FinCalc = window.FinCalc || {};
  window.FinCalc.income = { simulate: simulate, sustainableMult: sustainableMult };

  // ---- view ------------------------------------------------------------------------------
  var groups = [
    { title: 'About you', fields: [
      { id: 'age', label: 'Your age today', value: 65, min: 40, max: 100, unit: 'yrs' },
      { id: 'planAge', label: 'Plan to make the money last until age', value: 95, min: 70, max: 110, unit: 'yrs', help: 'Planning to 95 is a common, cautious choice.' }] },
    { title: 'Savings & investments today', note: 'Enter current balances. They are used in this order for spending: cash, taxable, tax-deferred, then tax-free.', fields: [
      { id: 'cash', label: 'Cash & savings accounts', value: 60000, unit: '$', min: 0, step: 1000 },
      { id: 'taxable', label: 'Taxable investments (brokerage)', value: 150000, unit: '$', min: 0, step: 1000 },
      { id: 'deferred', label: 'Tax-deferred (traditional 401(k), 403(b), IRA)', value: 400000, unit: '$', min: 0, step: 1000, help: 'Withdrawals are taxed as income.' },
      { id: 'roth', label: 'Tax-free (Roth 401(k), Roth IRA)', value: 100000, unit: '$', min: 0, step: 1000, help: 'Qualified withdrawals are tax-free.' }] },
    { title: 'Income each month (today’s dollars)', fields: [
      { id: 'ss', label: 'Social Security', value: 2400, unit: '$', min: 0, step: 50, help: 'Check your estimate at ssa.gov.' },
      { id: 'ssStart', label: 'Social Security starts at age', value: 67, min: 62, max: 70, unit: 'yrs' },
      { id: 'pension', label: 'Pension', value: 0, unit: '$', min: 0, step: 50 },
      { id: 'pensionCola', label: 'Pension rises with inflation?', value: 'no', options: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'other', label: 'Other income (rental, part-time work)', value: 0, unit: '$', min: 0, step: 50 },
      { id: 'taxInc', label: 'Average tax rate on that income', value: 8, unit: '%', min: 0, max: 50, step: 0.5 }] },
    { title: 'Expected spending each month (today’s dollars)', fields: [
      { id: 'essential', label: 'Essentials (housing, food, utilities, insurance)', value: 2800, unit: '$', min: 0, step: 50 },
      { id: 'discretionary', label: 'Lifestyle (travel, dining, gifts, hobbies)', value: 800, unit: '$', min: 0, step: 50 },
      { id: 'health', label: 'Healthcare (premiums and out-of-pocket)', value: 500, unit: '$', min: 0, step: 50, help: 'Grows faster than general inflation.' }] },
    { title: 'Assumptions', note: 'These are estimates, not guarantees. Try different values to see how sensitive your plan is.', fields: [
      { id: 'inflation', label: 'General inflation', value: 2.5, unit: '%', min: 0, max: 10, step: 0.1 },
      { id: 'healthInf', label: 'Healthcare inflation', value: 4, unit: '%', min: 0, max: 12, step: 0.1 },
      { id: 'invRet', label: 'Investment return per year', value: 5.5, unit: '%', min: -5, max: 15, step: 0.1, help: 'Before inflation, after fees.' },
      { id: 'cashRet', label: 'Interest on cash & savings', value: 3, unit: '%', min: 0, max: 10, step: 0.1 },
      { id: 'taxDeferred', label: 'Tax rate on tax-deferred withdrawals', value: 15, unit: '%', min: 0, max: 50, step: 0.5 },
      { id: 'taxTaxable', label: 'Tax rate on taxable account withdrawals', value: 8, unit: '%', min: 0, max: 40, step: 0.5, help: 'Mostly gains, so usually lower.' },
      { id: 'downside', label: 'Weaker-markets test: returns this many points lower', value: 3, unit: 'pts', min: 0, max: 10, step: 0.5 },
      { id: 'display', label: 'Show amounts in', value: 'today', options: [['today', 'Today’s dollars'], ['future', 'Future dollars']] }] }
  ];

  function render(p) {
    out.innerHTML = '';
    if (p.planAge <= p.age) { out.appendChild(el('div', { class: 'notice error', text: 'Plan age must be greater than your current age.' })); return; }
    var base = simulate(p), down = simulate(p, { retAdj: -p.downside });
    var r0 = base.rows[0], total0 = p.cash + p.taxable + p.deferred + p.roth;
    var baseLast = base.depleted == null, downLast = down.depleted == null;
    var status = baseLast && downLast ? ['On track', 'ok'] : baseLast ? ['On track, but sensitive to weak markets', 'warn'] : ['At risk of running short', 'error'];
    var wr = total0 > 0 ? r0.grossW / total0 : 0;
    var mult = sustainableMult(p), totalSpend = p.essential + p.discretionary + p.health;
    var fut = p.display === 'future';
    var cv = function (row, v) { return fut ? v : v / row.infl; };

    out.appendChild(el('div', { class: 'result-hero' }, [
      el('p', { class: 'eyebrow', style: 'color:#c9c2ff', text: 'Your retirement income check' }),
      el('div', { class: 'type', style: 'font-size:clamp(1.8rem,5vw,2.8rem);letter-spacing:0', text: status[0] }),
      el('p', { text: baseLast
        ? 'Your money is projected to last through age ' + p.planAge + (downLast ? ', even if markets are weaker.' : '. In the weaker-markets test it runs out around age ' + down.depleted + '.')
        : 'Your money is projected to run out around age ' + base.depleted + ' (before your plan age of ' + p.planAge + ').' })]));

    var stats = el('div', { class: 'stat-grid' }, [
      F.stat('Total saved today', F.usdShort(total0)),
      F.stat('Money lasts to', baseLast ? 'Age ' + p.planAge + '+' : 'Age ' + (base.depleted - 1)),
      F.stat('Weaker markets', downLast ? 'Age ' + p.planAge + '+' : 'Age ' + (down.depleted - 1)),
      F.stat('Starting withdrawal rate', F.pct(wr, 1)),
      F.stat('Spending you could sustain', F.usd(totalSpend * mult) + '/mo')]);
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'At a glance' }), stats,
      el('p', { class: 'muted', style: 'margin-top:.8rem', text: wr <= 0.04 ? 'A starting withdrawal rate of 4% or less is generally considered sustainable over a long retirement.' : wr <= 0.05 ? 'A withdrawal rate between 4% and 5% is workable but leaves less room for weak markets or high inflation.' : 'A withdrawal rate above 5% is elevated and puts your savings at greater risk of running out early.' }),
      el('p', { class: 'muted', text: 'Sustainable spending is the most you could spend each month, in today’s dollars and growing with inflation, and still last until age ' + p.planAge + ' under these assumptions.' })]));

    // chart
    var ser = function (res) { return res.rows.map(function (r) { return [r.age, cv(r, r.end)]; }); };
    var chart = F.chart({ title: 'Projected total savings by age', xLabel: 'Age', yFormat: F.usdShort, series: [
      { label: 'Base case', color: '#5b4bdb', points: ser(base) },
      { label: 'Weaker markets (−' + p.downside + ' pts)', color: '#d9534f', points: ser(down), dash: '6 5' }] });
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'Projected savings over time' }), chart,
      el('p', { class: 'muted', text: 'Amounts are in ' + (fut ? 'future' : 'today’s') + ' dollars. Money spent each year is taken from cash first, then taxable, tax-deferred and tax-free accounts.' })]));

    // first year picture
    var rows = [
      ['Social Security (after tax)', r0.ss * (1 - p.taxInc / 100)],
      ['Pension (after tax)', r0.pension * (1 - p.taxInc / 100)],
      ['Other income (after tax)', r0.other * (1 - p.taxInc / 100)],
      ['From cash & savings', r0.took.cash], ['From taxable investments', r0.took.taxable],
      ['From tax-deferred accounts', r0.took.deferred], ['From tax-free accounts', r0.took.roth]];
    var tb = el('tbody');
    rows.forEach(function (r) { if (r[1] > 0.5) tb.appendChild(el('tr', {}, [el('td', { class: 'first', text: r[0] }), el('td', { text: F.usd(r[1] / 12) }), el('td', { text: F.usd(r[1]) })])); });
    tb.appendChild(el('tr', { class: 'total' }, [el('td', { class: 'first', text: 'Total available' }), el('td', { text: F.usd((r0.netInc + r0.took.cash + r0.took.taxable + r0.took.deferred + r0.took.roth) / 12) }), el('td', { text: F.usd(r0.netInc + r0.took.cash + r0.took.taxable + r0.took.deferred + r0.took.roth) })]));
    tb.appendChild(el('tr', { class: 'total' }, [el('td', { class: 'first', text: 'Expected spending' }), el('td', { text: F.usd(r0.expenses / 12) }), el('td', { text: F.usd(r0.expenses) })]));
    var firstTaxes = r0.wTax + r0.incTax;
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'How this year balances' }),
      el('div', { class: 'table-wrap' }, [el('table', { class: 'ref-table' }, [el('thead', {}, [el('tr', {}, [el('th', { text: 'Where the money comes from' }), el('th', { text: 'Per month' }), el('th', { text: 'Per year' })])]), tb])]),
      el('p', { class: 'muted', text: 'Estimated income and withdrawal taxes this year: ' + F.usd(firstTaxes) + '. ' + (r0.short > 0.5 ? 'You come up ' + F.usd(r0.short) + ' short this year.' : '') })]));

    // recommendations
    var recs = [];
    if (!baseLast) {
      recs.push('To make the money last until age ' + p.planAge + ', you could trim spending to about ' + F.usd(totalSpend * mult) + ' per month (' + F.pct(1 - mult, 0) + ' less than planned).');
    } else if (mult > 1.05) {
      recs.push('You may have room to spend more. You could sustain about ' + F.usd(totalSpend * mult) + ' per month and still last to age ' + p.planAge + ', but keep a cushion for surprises.');
    }
    if (p.ssStart >= 67 && p.ssStart < 70) {
      var d = simulate(p, { ssStart: 70, ssMonthly: p.ss * (1 + 0.08 * (70 - p.ssStart)) });
      recs.push('Delaying Social Security to age 70 raises the monthly benefit by roughly 8% per year of delay after full retirement age. In this model that ' + (d.depleted == null ? 'lets your money last through age ' + p.planAge : (baseLast ? 'changes' : 'moves') + ' the age your savings run out to ' + d.depleted) + '. It only helps if you can cover spending until then.');
    }
    var yearExp = (p.essential + p.discretionary + p.health) * 12;
    if (p.cash < yearExp) recs.push('Keep one to two years of spending (about ' + F.usd(yearExp) + ' to ' + F.usd(yearExp * 2) + ') in cash or short-term bonds so you are not forced to sell investments in a downturn.');
    if (p.deferred > 0) recs.push('Tax-deferred accounts have required minimum distributions starting in your 70s. Ask a tax professional whether partial Roth conversions in lower-income years make sense.');
    recs.push('Healthcare is among the largest costs in retirement. Review Medicare coverage and supplement options each year, and consider a health savings account if you are still eligible.');
    recs.push('Revisit this check once a year, and after any big change in markets, health or spending.');
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'What you can do' }), el('ul', { class: 'checklist' }, recs.map(function (r) { return el('li', { text: r }); }))]));

    // year by year
    var th = el('thead', {}, [el('tr', {}, ['Age', 'Spending', 'Income (after tax)', 'Taken from savings', 'Taxes', 'Ending savings', ''].map(function (h) { return el('th', { text: h }); }))]);
    var body = el('tbody');
    base.rows.forEach(function (r) {
      body.appendChild(el('tr', { class: r.short > 0.5 ? 'short' : '' }, [
        el('td', { class: 'first', text: String(r.age) }), el('td', { text: F.usdShort(cv(r, r.expenses)) }), el('td', { text: F.usdShort(cv(r, r.netInc)) }),
        el('td', { text: F.usdShort(cv(r, r.grossW)) }), el('td', { text: F.usdShort(cv(r, r.wTax + r.incTax)) }), el('td', { text: F.usdShort(cv(r, r.end)) }),
        el('td', { text: r.short > 0.5 ? 'Shortfall ' + F.usdShort(cv(r, r.short)) : '' })]));
    });
    var det = el('details', { class: 'qa' }, [el('summary', {}, [el('span', { class: 'num', 'aria-hidden': 'true', text: '📋' }), el('span', { text: 'Year-by-year table (base case)' })]),
      el('div', { class: 'answer' }, [el('div', { class: 'table-wrap' }, [el('table', { class: 'ref-table' }, [th, body])])])]);
    out.appendChild(det);
  }

  F.form(root, groups, 'calc.retire-income.v1', render);
})();
