// Moderate, diversified portfolio builder with simple asset location across account types.
(function () {
  var F = window.Fin, el = F.el;
  var root = document.getElementById('calc'), out = document.getElementById('results');
  if (!root || !out) return;
  var ACCTS = [['taxable', 'Taxable'], ['deferred', 'Tax-deferred'], ['roth', 'Tax-free (Roth)']];
  var KEYS = F.CLASSES.map(function (c) { return c[0]; });

  // Place each asset class in the account where it is generally most tax-efficient.
  function place(alloc, bal) {
    var total = bal.taxable + bal.deferred + bal.roth;
    var want = {}, cap = { taxable: bal.taxable, deferred: bal.deferred, roth: bal.roth };
    var grid = {}; KEYS.forEach(function (k) { want[k] = (alloc[k] / 100) * total; grid[k] = { taxable: 0, deferred: 0, roth: 0 }; });
    function put(k, acct) { var x = Math.min(want[k], cap[acct]); grid[k][acct] += x; want[k] -= x; cap[acct] -= x; }
    put('cash', 'taxable');
    ['coreBonds', 'tips', 'reits'].forEach(function (k) { put(k, 'deferred'); });
    ['usStocks', 'intlStocks'].forEach(function (k) { put(k, 'roth'); });
    ['intlStocks', 'usStocks'].forEach(function (k) { put(k, 'taxable'); });
    KEYS.forEach(function (k) { ['deferred', 'roth', 'taxable'].forEach(function (a) { put(k, a); }); });
    return { grid: grid, total: total };
  }
  window.FinCalc = window.FinCalc || {};
  window.FinCalc.portfolio = { place: place };

  var groups = [
    { title: 'About you', fields: [
      { id: 'age', label: 'Your age today', value: 45, min: 18, max: 100, unit: 'yrs' },
      { id: 'retAge', label: 'Age you plan to retire (or retired at)', value: 67, min: 40, max: 80, unit: 'yrs' },
      { id: 'risk', label: 'Your comfort with ups and downs', value: 'moderate', options: [['conservative', 'Conservative: I dislike big drops'], ['moderate', 'Moderate: a balanced approach'], ['growth', 'Moderately growth-focused: I can ride out drops']], help: 'Stocks always stay between 30% and 80%.' }] },
    { title: 'Your investment balances', note: 'Enter what you hold in each account type. Leave blank or 0 if you do not have one. Keep your emergency fund separate.', fields: [
      { id: 'taxable', label: 'Taxable investments (brokerage)', value: 60000, unit: '$', min: 0, step: 1000 },
      { id: 'deferred', label: 'Tax-deferred (traditional 401(k), 403(b), IRA)', value: 250000, unit: '$', min: 0, step: 1000 },
      { id: 'roth', label: 'Tax-free (Roth 401(k), Roth IRA)', value: 90000, unit: '$', min: 0, step: 1000 }] }
  ];

  function pctCell(v) { return el('td', { text: v ? v + '%' : '–' }); }

  function render(p) {
    out.innerHTML = '';
    var tilt = F.TILTS[p.risk], a = F.allocation(p.age, p.retAge, tilt);
    var total = p.taxable + p.deferred + p.roth;
    var retired = p.age >= p.retAge;

    out.appendChild(el('div', { class: 'result-hero' }, [
      el('p', { class: 'eyebrow', style: 'color:#c9c2ff', text: 'Your moderate, diversified mix' }),
      el('div', { class: 'type', style: 'font-size:clamp(2rem,6vw,3.4rem);letter-spacing:0', text: a.stocksTotal + '% stocks · ' + a.bondsTotal + '% bonds · ' + a.cash + '% cash' }),
      el('p', { text: (retired ? 'You are at or past your retirement age, so this mix favors stability and keeps a cash cushion.' : 'This mix suits age ' + p.age + ' with about ' + (p.retAge - p.age) + ' years to retirement.') + ' It is diversified across six asset classes and avoids extremes.' })]));

    // target table
    var tb = el('tbody');
    F.CLASSES.forEach(function (c) {
      var v = a[c[0]];
      tb.appendChild(el('tr', {}, [el('td', { class: 'first', text: c[1] }), pctCell(v), el('td', { text: total > 0 ? F.usd((v / 100) * total) : '–' }), el('td', { class: 'muted', text: c[2] })]));
    });
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'Target allocation' }),
      el('div', { class: 'table-wrap' }, [el('table', { class: 'ref-table' }, [el('thead', {}, [el('tr', {}, ['Asset class', 'Target', total > 0 ? 'Of ' + F.usd(total) : 'Amount', 'What to look for'].map(function (h) { return el('th', { text: h }); }))]), tb])]),
      el('p', { class: 'muted', text: 'Low-cost index funds or ETFs are a simple way to own each class. A target-date fund for your retirement year can hold a similar mix in one fund.' })]));

    // asset location
    if (total > 0) {
      var pl = place(a, p), head = ['Asset class'].concat(ACCTS.map(function (x) { return x[1]; })).concat(['Total']);
      var body = el('tbody');
      F.CLASSES.forEach(function (c) {
        var g = pl.grid[c[0]], sum = g.taxable + g.deferred + g.roth;
        if (sum < 0.5) return;
        body.appendChild(el('tr', {}, [el('td', { class: 'first', text: c[1] })].concat(ACCTS.map(function (x) { return el('td', { text: g[x[0]] > 0.5 ? F.usd(g[x[0]]) : '–' }); })).concat([el('td', { text: F.usd(sum) })])));
      });
      body.appendChild(el('tr', { class: 'total' }, [el('td', { class: 'first', text: 'Account total' })].concat(ACCTS.map(function (x) { return el('td', { text: F.usd(p[x[0]]) }); })).concat([el('td', { text: F.usd(total) })])));
      out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'Which accounts should hold what' }),
        el('div', { class: 'table-wrap' }, [el('table', { class: 'ref-table' }, [el('thead', {}, [el('tr', {}, head.map(function (h) { return el('th', { text: h }); }))]), body])]),
        el('ul', { class: 'checklist' }, [
          el('li', { text: 'Bonds and real estate funds throw off taxable income, so they fit best in tax-deferred accounts.' }),
          el('li', { text: 'Stocks with the most growth fit best in Roth accounts, where gains are tax-free.' }),
          el('li', { text: 'Tax-efficient stock index funds and international funds (which can claim a foreign tax credit) work well in taxable accounts. Cash you may need soon is easy to reach there too.' }),
          el('li', { text: 'This is one reasonable way to place investments. The overall mix matters more than perfect placement.' })])]));
    } else {
      out.appendChild(el('div', { class: 'notice', text: 'Enter your account balances to see which accounts should hold which investments.' }));
    }

    // glide path
    var gb = el('tbody');
    [25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85].forEach(function (age) {
      var g = F.allocation(age, p.retAge, tilt);
      gb.appendChild(el('tr', { class: Math.abs(age - p.age) < 3 ? 'current' : '' }, [el('td', { class: 'first', text: String(age) }), el('td', { text: g.stocksTotal + '%' }), el('td', { text: g.bondsTotal + '%' }), el('td', { text: g.cash + '%' })]));
    });
    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'How the mix changes with age' }),
      el('div', { class: 'table-wrap' }, [el('table', { class: 'ref-table' }, [el('thead', {}, [el('tr', {}, ['Age', 'Stocks', 'Bonds', 'Cash'].map(function (h) { return el('th', { text: h }); }))]), gb])]),
      el('p', { class: 'muted', text: 'The shift to bonds and cash is gradual. It lowers the chance that a market drop right before or after retirement forces you to sell at a loss.' })]));

    out.appendChild(el('div', { class: 'card' }, [el('h2', { text: 'Keeping it on track' }), el('ul', { class: 'checklist' }, [
      el('li', { text: 'Rebalance once a year, or when any class drifts about 5 points from its target. Directing new contributions to the underweight class is the cheapest way.' }),
      el('li', { text: 'Choose low-cost funds. Fees compound against you just as returns compound for you.' }),
      el('li', { text: 'Adjust the mix when your plans change, such as a new retirement age, rather than when markets move.' }),
      el('li', { text: 'Avoid extremes: all stocks risks large losses at the wrong time, and all cash risks losing buying power to inflation.' })])]));
  }

  F.form(root, groups, 'calc.portfolio.v1', render);
})();
