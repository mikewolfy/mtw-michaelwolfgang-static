// Money Life: a life-simulation game that teaches financial decisions from childhood to retirement.
// Needs fin.js and life-money-events.js. All figures are simplified and in today's dollars.
(function () {
  var root = document.getElementById('lm-root');
  if (!root || !window.Fin || !window.LM_DEF) return;
  var el = Fin.el, usd = Fin.usd;
  var SAVE_KEY = 'game.life-money.save', RUNS_KEY = 'game.life-money.runs';

  var BACKGROUNDS = {
    tight: { name: 'Tight budget', blurb: 'Your family lives paycheck to paycheck. Help with college will be limited.', help: 10000, emoji: '🏠' },
    steady: { name: 'Steady middle', blurb: 'Your family is comfortable but careful. They can help with part of college.', help: 18000, emoji: '🏡' },
    comfortable: { name: 'Comfortable', blurb: 'Your family has savings and can help a lot with college. Habits still matter.', help: 55000, emoji: '🏘️' }
  };
  var TOPICS = ['Earning', 'Saving', 'Spending', 'Debt & credit', 'Investing', 'Housing', 'Protection', 'Retirement'];

  // ------------------------------------------------------------------ helpers
  var LM = {};
  LM.usd = usd;
  LM.rand = function () { return Math.random(); };
  var clamp = function (n, lo, hi) { return Math.max(lo, Math.min(hi, n)); };
  function gauss() { var u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  LM.pmt = function (bal, rate, years) { return rate === 0 ? bal / years : (bal * rate) / (1 - Math.pow(1 + rate, -years)); };
  LM.netWorth = function (s) { return s.cash + s.invest + s.home - s.debt.student - s.debt.card - s.debt.car - s.debt.mortgage; };
  LM.totalDebt = function (s) { return s.debt.student + s.debt.card + s.debt.car + s.debt.mortgage; };
  LM.mortRate = function (s) { return clamp(0.055 + Math.max(0, 760 - s.credit) / 20 * 0.005, 0.055, 0.09); };
  LM.curHH = function (s) { if (s.retired) return s.lastHH || s.income; if (s.age < s.careerAge) return s.partTime || 0; return s.income + (s.married ? s.partnerIncome : 0); };
  LM.housePrice = function (s) { return clamp(Math.round((3.1 * (s.income + (s.married ? s.partnerIncome : 0))) / 5000) * 5000, 150000, 480000); };
  LM.health = function (age) { return age < 65 ? 10000 : 6500 + 250 * (age - 65); };
  LM.kidsAt = function (s, age) { return s.kids.filter(function (b) { return age - b >= 0 && age - b < 18; }).length; };

  // yearly living costs (not counting debt payments)
  LM.living = function (s, age) {
    var kids = LM.kidsAt(s, age);
    if (!s.retired && age < s.careerAge) return 8000;
    var base = s.married ? 42000 : 27000;
    if (s.home) base -= s.married ? 15000 : 13000;
    base += s.car ? 5500 : 1500;
    var ref = s.married ? 85000 : 52000;
    var scale = clamp(0.45 + 0.55 * (LM.curHH(s) / ref), 0.75, 2.4);
    var living = base * s.lifestyle * scale + (s.home ? s.home * 0.026 : 0);
    if (s.retired) return living * 0.9 + LM.health(age);
    return living + kids * 11000;
  };
  LM.expenses = function (s) { return LM.living(s, s.age); };
  LM.retireNeed = function (s) { return LM.living({ retired: true, married: s.married, home: s.home, car: s.car, lifestyle: s.lifestyle, lastHH: LM.curHH(s), careerAge: s.careerAge, kids: [], age: 65, income: s.income, partnerIncome: s.partnerIncome, partTime: s.partTime }, 65); };
  LM.savingsRate = function (s) { return s.lastSaved || 0; };
  LM.ssFactor = function (age) { return age < 67 ? 1 - (67 - age) * 0.06 : 1 + Math.min(3, age - 67) * 0.08; };
  LM.ssEstimate = function (s, claimAge) { var base = Math.max(14000, 0.38 * Math.min(s.peak || s.income, 120000)); if (s.married) base *= 1.3; return base * LM.ssFactor(claimAge); };

  LM.borrow = function (s, type, amount, rate, years) {
    s.debt[type] += amount;
    if (type === 'car') { s.carPay = (s.carPay || 0) + LM.pmt(amount, rate, years); s.carRate = rate; }
    if (type === 'mortgage') { var old = s.mortPay || 0; s.mortPay = old + LM.pmt(amount, rate, years); s.mortRate = rate; }
  };
  // pay an expense: cash first, then (optionally) investments, otherwise a credit card
  LM.spend = function (s, amt, fromInvest) {
    var fromCash = Math.min(Math.max(0, s.cash), amt); s.cash -= fromCash; var rest = amt - fromCash, msg = 'You paid ' + usd(fromCash) + ' from cash';
    if (rest > 0 && fromInvest && s.invest > 0) { var inv = Math.min(s.invest, rest); s.invest -= inv; rest -= inv; msg += ' and ' + usd(inv) + ' from investments'; }
    if (rest > 0) { s.debt.card += rest; s.credit -= 12; msg += ' and put ' + usd(rest) + ' on a credit card at 22%'; }
    return msg + '.';
  };
  LM.buyHome = function (s, down, mult) {
    mult = mult || 1;
    var price = LM.housePrice(s) * mult, dp = price * down, closing = price * 0.03;
    var cashNeeded = dp + closing; s.cash -= cashNeeded;
    var loan = price - dp, rate = LM.mortRate(s);
    s.home = price; s.homePrice0 = price; s.pmi = down < 0.2; s.debt.mortgage = loan; s.mortRate = rate; s.mortPay = LM.pmt(loan, rate, 30);
    s.hap += 7;
    return 'You bought a ' + usd(price) + ' home. Down payment and closing costs: ' + usd(cashNeeded) + '. Mortgage: ' + usd(loan) + ' at ' + (rate * 100).toFixed(1) + '% for 30 years, about ' + usd(s.mortPay / 12) + ' a month' + (s.pmi ? ', plus mortgage insurance until you have 20% equity' : '') + '.';
  };
  LM.accident = function (s, factor, intro, onCard) {
    var bill = (s.health === 'none' ? 38000 : s.health === 'hsa' ? 9000 : 6000) * factor;
    var lost = s.disab ? s.income * 0.33 * 0.4 : s.income * 0.33;
    var msg = intro + ' Medical bill: ' + usd(bill) + '. ' + (s.disab ? 'Disability insurance softened the lost pay to ' + usd(lost) + '.' : 'You lost ' + usd(lost) + ' in pay.') + ' ';
    if (onCard) { s.debt.card += bill; s.credit -= 15; msg += 'The bill went on a credit card. '; } else { msg += LM.spend(s, bill + 0, false) + ' '; }
    var lostMsg = LM.spend(s, lost, false);
    s.hap -= 6;
    return msg + lostMsg;
  };

  var EVENTS = window.LM_DEF(LM);
  window.__LM_EVENTS = EVENTS;

  // ------------------------------------------------------------------ state
  var S = null;

  function newState(bg) {
    var b = BACKGROUNDS[bg];
    return {
      v: 1, bg: bg, age: 6, idx: 0, view: 'event', lifespan: 82 + Math.floor(Math.random() * 14),
      cash: 20, invest: 0, home: 0, five29: 0, five29bal: 0, cashRate: 0.01,
      debt: { student: 0, card: 0, car: 0, mortgage: 0 },
      income: 0, partnerIncome: 0, peak: 0, lastHH: 0, partTime: 0, careerAge: 22, incomeAtStart: 0, growth: 0.025, inSchool: false,
      help: b.help, scholar: 0, married: false, kids: [], car: false, health: 'std', life: false, disab: false, estate: 'none',
      k401: 0, invPct: 0.2, efMonths: 1, extra: 0, mortExtra: 0, strat: 'index', lifestyle: 1, recover: 0,
      studentPay: 0, carPay: 0, carRate: 0.07, mortPay: 0, mortRate: 0.065, pmi: false, homePrice0: 0,
      hap: 65, credit: 650, retired: false, retireAge: null, claimAge: null, lastSaved: 0,
      iq: { total: 0, max: 0, by: {} }, log: [], hist: [], hapSum: 0, hapN: 0, brokeAge: null, retDebt: null, retNW: null,
      interlude: null, result: null, final: null, intro: true
    };
  }

  // ------------------------------------------------------------------ yearly simulation
  function returnFor(s) {
    var st = s.strat, r;
    if (st === 'cash') r = 0.02;
    else if (st === 'balanced') r = clamp(0.04 + gauss() * 0.08, -0.2, 0.2);
    else if (st === 'picks') r = clamp(0.03 + gauss() * 0.3, -0.65, 0.8);
    else r = clamp(0.055 + gauss() * 0.13, -0.4, 0.35);
    if (s.recover > 0 && st !== 'cash' && st !== 'picks') { r += 0.06; }
    return r;
  }
  function payDebts(s, sum) {
    var mand = 0;
    function amort(type, rate, pay) {
      var bal = s.debt[type]; if (bal <= 0) return 0;
      var int = bal * rate, p = Math.min(bal + int, pay); s.debt[type] = bal + int - p; sum.interest += int; return p;
    }
    if (s.age >= s.careerAge) { if (s.debt.student > 0 && !s.studentPay) s.studentPay = LM.pmt(s.debt.student, 0.055, 10); mand += amort('student', 0.055, s.studentPay); }
    mand += amort('car', s.carRate, s.carPay);
    mand += amort('mortgage', s.mortRate, s.mortPay);
    var cb = s.debt.card; if (cb > 0) { var ci = cb * 0.22; var cp = Math.min(cb + ci, ci + 0.1 * cb); s.debt.card = cb + ci - cp; sum.interest += ci; mand += cp; }
    Object.keys(s.debt).forEach(function (k) { if (s.debt[k] < 1) s.debt[k] = 0; });
    return mand;
  }
  function highestDebt(s) {
    var order = [['card', 0.22], ['car', s.carRate], ['mortgage', s.mortRate], ['student', 0.055]].filter(function (d) { return s.debt[d[0]] > 0; });
    order.sort(function (a, b) { return b[1] - a[1]; });
    return order.length ? order[0][0] : null;
  }

  function tick(s, sum) {
    var age = s.age;
    if (age < 18) { s.age++; return; }
    var retired = s.retired, inSchool = !retired && age < s.careerAge;
    var gross = 0, pInc = 0, contrib = 0, match = 0;
    if (!retired) {
      gross = inSchool ? s.partTime : s.income;
      if (!inSchool && s.income > s.peak) s.peak = s.income;
      if (s.married && !inSchool) pInc = s.partnerIncome;
      if (!inSchool) { contrib = gross * s.k401; match = gross * Math.min(s.k401, 0.04); }
    }
    var hh = gross + pInc; if (!retired) s.lastHH = hh || s.lastHH;
    var taxable = Math.max(0, hh - contrib), tax = inSchool ? 0 : taxable * (0.15 + Math.min(0.15, taxable / 800000));
    var net = hh - contrib - tax;
    if (retired && age >= (s.claimAge || 67)) net += LM.ssEstimate(s, s.claimAge || 67) * 0.92;
    var living = LM.living(s, age);
    var c529 = 0;
    if (s.five29 && s.kids.length && LM.kidsAt(s, age) > 0) c529 = s.five29;
    var debtPay = payDebts(s, sum);
    var pmi = 0; if (s.pmi && s.debt.mortgage > 0) { if (s.debt.mortgage > 0.78 * s.homePrice0) pmi = 0.007 * s.debt.mortgage; else s.pmi = false; }
    var mand = living + debtPay + pmi + c529;
    var surplus = net - mand;

    // surprise bills
    if (age >= 20 && Math.random() < 0.13) {
      var opts = [['A big medical bill', s.health === 'none' ? 7000 : s.health === 'hsa' ? 600 : 900], ['An appliance dies', 900]];
      if (s.car) opts.push(['Your car needs a major repair', 2400]);
      if (s.home) opts.push(['The roof needs repairs', 5500]);
      var o = opts[Math.floor(Math.random() * opts.length)];
      surplus -= o[1]; sum.notes.push('Age ' + age + ': ' + o[0] + ' (' + usd(o[1]) + ').' + (o[1] >= 5000 && s.cash < o[1] ? ' Without a bigger emergency fund, this hurt.' : ''));
    }

    var saved = 0;
    if (surplus < 0) {
      var need = -surplus;
      if (retired) {
        var floor = living * 0.5;
        if (s.cash < floor && s.invest > 0) { var mv = Math.min(s.invest, floor - s.cash); s.invest -= mv; s.cash += mv * 0.9; }
        var fc = Math.min(s.cash, need); s.cash -= fc; need -= fc;
        if (need > 0 && s.invest > 0) { var g = Math.min(s.invest, need / 0.9); s.invest -= g; need -= g * 0.9; }
        if (need > 1 && s.home > 0) {
          var eq = Math.max(0, s.home * 0.94 - s.debt.mortgage); s.home = 0; s.debt.mortgage = 0; s.mortPay = 0; s.hap -= 4;
          sum.notes.push('Age ' + age + ': You sold your home to fund retirement and moved to a rental, freeing about ' + usd(eq) + '.');
          var use = Math.min(eq, need); need -= use; s.cash += eq - use;
        }
        if (need > 1) { if (s.brokeAge == null) { s.brokeAge = age; sum.notes.push('Age ' + age + ': Your savings ran out. You must cut spending to what Social Security covers.'); } s.hap -= 7; }
      } else {
        var cc = Math.min(Math.max(0, s.cash), need); s.cash -= cc; need -= cc;
        if (need > 1) {
          var limit = Math.max(3000, 0.4 * Math.max(hh, s.lastHH)), room = Math.max(0, limit - s.debt.card), take = Math.min(need, room);
          if (take > 1) { s.debt.card += take; s.credit -= 10; sum.notes.push('Age ' + age + ': You came up ' + usd(take) + ' short and used a credit card.'); }
          if (need - take > 1) { s.credit -= 20; s.hap -= 7; sum.notes.push('Age ' + age + ': Your credit cards were maxed out and you could not cover every bill. You had to cut back hard.'); }
        }
      }
    } else if (!retired) {
      var rem = surplus;
      var x = rem * s.extra; if (x > 0) { var t = highestDebt(s); if (t) { var pay = Math.min(x, s.debt[t]); s.debt[t] -= pay; rem -= pay; } }
      if (s.mortExtra > 0 && s.debt.mortgage > 0) { var pm = Math.min(rem * s.mortExtra, s.debt.mortgage); s.debt.mortgage -= pm; rem -= pm; }
      var target = (s.efMonths * mand) / 12, toCash = Math.max(0, Math.min(rem, target - s.cash)); s.cash += toCash; rem -= toCash;
      var inv = rem * s.invPct; s.invest += inv; s.cash += rem - inv; saved = inv + (toCash > 0 ? toCash : 0);
    } else { s.cash += surplus; }

    s.invest += contrib + match; saved += contrib + match; s.lastSaved = saved;
    // growth
    var r = returnFor(s);
    if (s.invest > 0) { var before = s.invest; s.invest *= 1 + r; sum.gain += s.invest - before; if (r < -0.18) sum.notes.push('Age ' + age + ': A rough market year: investments fell ' + Math.round(-r * 100) + '%.'); if (r > 0.25) sum.notes.push('Age ' + age + ': A booming market year: investments grew ' + Math.round(r * 100) + '%.'); }
    if (s.recover > 0) s.recover--;
    if (s.cash > 0) s.cash *= 1 + s.cashRate;
    if (s.home) s.home *= 1.02;
    if (c529 || s.five29bal) s.five29bal = s.five29bal * 1.04 + c529;
    if (!retired && !inSchool) s.lifestyle *= 1.004;
    if (!retired && !inSchool) { var gr = age < 45 ? s.growth : age < 58 ? 0.008 : 0; s.income *= 1 + gr; s.partnerIncome *= 1 + gr; }

    // happiness and credit drift
    var hhRef = Math.max(hh, s.lastHH, 20000);
    s.hap += (60 - s.hap) * 0.12;
    if (s.debt.card > 0.15 * hhRef) s.hap -= 2.5;
    if (saved > 0.08 * Math.max(net, 1) && s.debt.card < 1) s.hap += 1;
    s.hap = clamp(s.hap, 0, 100); s.hapSum += s.hap; s.hapN++;
    s.credit += s.debt.card > 0 ? (s.debt.card > 0.25 * hhRef ? -6 : -2) : 4; s.credit = clamp(s.credit, 450, 820);
    s.age++;
    s.hist.push({ age: s.age, nw: LM.netWorth(s), invest: s.invest, debt: LM.totalDebt(s) });
  }

  function evAge(ev) { if (typeof ev.age === 'function') { var a = ev.age(S); return a == null || isNaN(a) ? (ev.id === 'r1' || ev.id === 'r2' ? 67 : 30) : a; } return ev.age; }
  function advanceTo(age) {
    var sum = S.interlude;
    while (S.age < age && S.age < S.lifespan) { tick(S, sum); }
    sum.to = S.age; sum.nwTo = LM.netWorth(S);
  }
  // choose the next event the player will see, simulating the years in between
  function prepare() {
    while (S.idx < EVENTS.length) {
      var ev = EVENTS[S.idx], age = evAge(ev);
      if (age >= S.lifespan) return false;
      advanceTo(Math.max(age, S.age));
      if (ev.when && !ev.when(S)) { S.idx++; continue; }
      if (ev.onStart) ev.onStart(S);
      if (S.retired && S.retNW == null) { S.retNW = LM.netWorth(S); S.retDebt = LM.totalDebt(S); }
      return true;
    }
    return false;
  }
  function freshInterlude() { return { from: S.age, to: S.age, nwFrom: LM.netWorth(S), nwTo: LM.netWorth(S), interest: 0, gain: 0, notes: [] }; }

  // ------------------------------------------------------------------ flow
  function start(bg) {
    S = newState(bg); S.intro = true; S.interlude = freshInterlude();
    S.hist.push({ age: 6, nw: 0, invest: 0, debt: 0 });
    S.idx = 0; S.view = 'event';
    if (!prepare()) finish(); else { save(); render(); }
  }
  function choose(i) {
    if (S.view !== 'event') return;
    var ev = EVENTS[S.idx], ch = ev.choices[i];
    if (ch.can && ch.can(S) !== true) return;
    var before = snap();
    var smart = typeof ch.smart === 'function' ? ch.smart(S) : ch.smart;
    var text = ch.do(S);
    var label = typeof ch.label === 'function' ? ch.label(S) : ch.label;
    var by = S.iq.by[ev.topic] || (S.iq.by[ev.topic] = [0, 0]);
    by[0] += smart; by[1] += 2; S.iq.total += smart; S.iq.max += 2;
    S.hap = clamp(S.hap, 0, 100);
    S.log.push({ age: S.age, title: ev.title, choice: label, smart: smart, topic: ev.topic });
    S.result = { outcome: text, lesson: ch.lesson, smart: smart, label: label, deltas: deltas(before, snap()) };
    S.view = 'result'; save(); render();
  }
  function snap() { return { cash: S.cash, invest: S.invest, debt: LM.totalDebt(S), home: S.home, income: S.income + (S.married ? S.partnerIncome : 0), hap: S.hap, credit: S.credit }; }
  function deltas(a, b) {
    var out = [];
    function add(k, label, fmt, good) { var d = b[k] - a[k]; if (Math.abs(d) >= 1 && (k !== 'hap' && k !== 'credit' || Math.abs(d) >= 1)) out.push({ label: label, text: fmt(d), good: good ? d > 0 : d < 0 }); }
    var m = function (d) { return (d > 0 ? '+' : '−') + usd(Math.abs(d)); }, p = function (d) { return (d > 0 ? '+' : '−') + Math.round(Math.abs(d)); };
    add('cash', 'Cash', m, true); add('invest', 'Invested', m, true); add('debt', 'Debt', m, false); add('home', 'Home value', m, true); add('income', 'Income', m, true); add('hap', 'Happiness', p, true); add('credit', 'Credit score', p, true);
    return out;
  }
  function next() {
    if (S.view !== 'result') return;
    S.idx++; S.view = 'event'; S.result = null; S.intro = false; S.interlude = freshInterlude();
    if (!prepare()) finish(); else { save(); render(); }
  }
  function finish() {
    advanceTo(S.lifespan);
    var s = S, retNW = s.retNW;
    var estate = LM.netWorth(s), fee = s.estate === 'full' ? 0.01 : s.estate === 'basic' ? 0.025 : 0.06;
    var legacy = Math.max(0, estate * (1 - fee));
    var retYears = Math.max(1, s.lifespan - (s.retireAge || 65));
    var secure = s.brokeAge == null ? 1 : clamp((s.brokeAge - (s.retireAge || 65)) / retYears, 0, 1) * 0.8;
    var smarts = s.iq.max ? s.iq.total / s.iq.max : 0;
    var hap = s.hapN ? s.hapSum / s.hapN / 100 : 0.6;
    var debtFree = (s.retDebt == null ? LM.totalDebt(s) : s.retDebt);
    var debtScore = debtFree < 1 ? 1 : debtFree < 0.25 * Math.max(1, s.peak) ? 0.5 : 0;
    var parts = { security: 40 * secure, smarts: 30 * smarts, happiness: 20 * clamp(hap / 0.75, 0, 1), debt: 10 * debtScore };
    var score = Math.round(parts.security + parts.smarts + parts.happiness + parts.debt);
    var grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';
    var titles = { A: 'Financial freedom', B: 'Comfortable and secure', C: 'Getting by', D: 'Hanging on', F: 'A hard road' };
    s.final = { score: score, grade: grade, title: titles[grade], parts: parts, estate: estate, legacy: legacy, fee: fee, retNW: retNW, retireAge: s.retireAge, lifespan: s.lifespan, brokeAge: s.brokeAge, smarts: smarts, hap: hap, date: new Date().toISOString() };
    s.view = 'end';
    var runs = loadRuns(); runs.unshift({ d: s.final.date, g: grade, sc: score, nw: Math.round(estate), bg: s.bg, sm: Math.round(smarts * 100) }); runs = runs.slice(0, 12);
    Fin.store.set(RUNS_KEY, { runs: runs });
    save(); render();
  }
  function loadRuns() { var r = Fin.store.get(RUNS_KEY); return r && Array.isArray(r.runs) ? r.runs : []; }
  function save() { Fin.store.set(SAVE_KEY, S); }
  function loadSave() { var v = Fin.store.get(SAVE_KEY); return v && v.v === 1 && v.view ? v : null; }
  function quit() { Fin.store.remove(SAVE_KEY); S = null; render(); }

  // ------------------------------------------------------------------ rendering
  function h(tag, cls, text, kids) { var a = {}; if (cls) a['class'] = cls; if (text != null) a.text = text; return el(tag, a, kids); }
  function stageOf(s) {
    if (s.view === 'end') return 'The end';
    var a = s.age;
    if (a < 13) return 'Childhood'; if (a < 18) return 'Teen years'; if (a < (s.careerAge || 22) && !s.retired) return 'Getting started';
    if (s.retired) return 'Retirement'; if (a < 30) return 'Early career'; if (a < 45) return 'Building a life'; return 'Peak years';
  }
  function stat(label, value, cls) { return h('div', 'lm-stat ' + (cls || ''), null, [h('div', 'k', label), h('div', 'v', value)]); }
  function dashboard(s) {
    var adult = s.age >= 18, nw = LM.netWorth(s), debt = LM.totalDebt(s);
    var kids = [];
    kids.push(h('div', 'lm-age', null, [h('div', 'lm-age-n', String(s.age)), h('div', 'lm-age-l', stageOf(s))]));
    var grid = h('div', 'lm-stats', null, [
      stat('Net worth', usd(nw), nw < 0 ? 'neg' : ''),
      stat('Cash', usd(s.cash)),
      stat(adult ? 'Invested' : 'Savings goal', adult ? usd(s.invest) : 'Start early'),
      stat('Debt', usd(debt), debt > 0 ? 'neg' : ''),
      stat(s.retired ? 'Social Security' : 'Income', adult ? usd(s.retired ? (s.age >= (s.claimAge || 67) ? LM.ssEstimate(s, s.claimAge || 67) : 0) : (s.age < s.careerAge ? s.partTime : s.income + (s.married ? s.partnerIncome : 0))) + '/yr' : '—'),
      stat('Credit score', adult ? String(Math.round(s.credit)) : '—')
    ]);
    kids.push(grid);
    var mood = h('div', 'lm-meters', null, [
      meter('Happiness', s.hap, 'hap'),
      meter('Money smarts', s.iq.max ? (s.iq.total / s.iq.max) * 100 : 0, 'iq')
    ]);
    kids.push(mood);
    return h('section', 'card lm-dash', null, kids);
  }
  function meter(label, pct, cls) {
    var bar = h('div', 'lm-bar', null, [el('i', { style: 'width:' + clamp(pct, 0, 100).toFixed(0) + '%' })]);
    return h('div', 'lm-meter ' + cls, null, [h('div', 'lm-meter-top', null, [h('span', null, label), h('span', null, Math.round(pct) + '%')]), bar]);
  }
  function interludeCard(s) {
    var it = s.interlude;
    if (!it || s.intro || it.to <= it.from || it.to < 18) return null;
    var up = it.nwTo >= it.nwFrom;
    var kids = [h('h3', 'card-title', 'Time passes: ages ' + it.from + ' to ' + it.to)];
    if (it.from >= 18) {
      kids.push(h('p', null, 'Your net worth went from ' + usd(it.nwFrom) + ' to ' + usd(it.nwTo) + (up ? '.' : ', a step backward.')));
      var facts = [];
      if (it.interest > 50) facts.push('You paid ' + usd(it.interest) + ' in interest on debt.');
      if (it.gain > 50) facts.push('Your investments earned ' + usd(it.gain) + ' over that stretch.');
      else if (it.gain < -50) facts.push('Your investments lost ' + usd(-it.gain) + ' over that stretch.');
      facts.concat(it.notes.slice(0, 5)).forEach(function (t) { kids.push(h('p', 'lm-note', t)); });
    } else kids.push(h('p', null, 'The years go by.'));
    return h('section', 'card lm-interlude', null, kids);
  }

  function clear() { while (root.firstChild) root.removeChild(root.firstChild); }
  function render() {
    clear();
    if (!S) return renderStart();
    root.appendChild(dashboard(S));
    if (S.view === 'event') renderEvent();
    else if (S.view === 'result') renderResult();
    else renderEnd();
    var rt = root.getBoundingClientRect().top;
    if (rt < 0) window.scrollTo({ top: window.scrollY + rt - 70, behavior: 'auto' });
  }

  function renderStart() {
    var saved = loadSave();
    var intro = h('section', 'card lm-start', null, [
      h('h2', 'card-title', 'Live a whole life, one money decision at a time'),
      h('p', null, 'You start as a kid and live through the big moments: your first job, college, a car, a home, a family, a layoff, retirement. At each step you make the financial call. There are no right-or-wrong answers, but there are smart and costly ones, and the consequences carry forward.'),
      h('p', 'muted', 'About 15 to 20 minutes. Your game saves automatically in this browser.')
    ]);
    root.appendChild(intro);
    if (saved) {
      var info = 'Age ' + saved.age + (saved.view === 'end' ? ' (finished)' : '') + ' · net worth ' + usd(LM.netWorth(saved));
      var rb = h('button', 'btn', saved.view === 'end' ? 'See your results' : 'Continue your life');
      rb.type = 'button'; rb.addEventListener('click', function () { S = saved; render(); });
      var nb = h('button', 'btn btn-ghost', 'Discard and start over'); nb.type = 'button';
      nb.addEventListener('click', function () { Fin.store.remove(SAVE_KEY); render(); });
      root.appendChild(h('section', 'card', null, [h('h3', 'card-title', 'Saved game'), h('p', null, info), h('div', 'btn-row', null, [rb, nb])]));
    }
    var opts = Object.keys(BACKGROUNDS).map(function (k) {
      var b = BACKGROUNDS[k], btn = h('button', 'lm-bg', null, [h('span', 'lm-bg-e', b.emoji), h('strong', null, b.name), h('span', 'muted', b.blurb)]);
      btn.type = 'button'; btn.addEventListener('click', function () { start(k); }); return btn;
    });
    root.appendChild(h('section', 'card', null, [h('h3', 'card-title', saved ? 'Or start a new life: where do you begin?' : 'Where do you begin?'), h('div', 'lm-bgs', null, opts)]));
    var runs = loadRuns();
    if (runs.length) {
      var rows = runs.slice(0, 6).map(function (r) {
        var d = new Date(r.d); return h('li', null, null, [h('span', 'lm-grade g-' + r.g, r.g), h('span', null, usd(r.nw) + ' legacy · ' + r.sc + '/100 · ' + r.sm + '% smart · ' + (BACKGROUNDS[r.bg] ? BACKGROUNDS[r.bg].name : '')), h('span', 'muted', isNaN(d) ? '' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))]);
      });
      root.appendChild(h('section', 'card', null, [h('h3', 'card-title', 'Past lives'), h('ul', 'lm-runs', null, rows)]));
    }
  }

  function renderEvent() {
    var ev = EVENTS[S.idx], il = interludeCard(S);
    if (il) root.appendChild(il);
    var text = typeof ev.text === 'function' ? ev.text(S) : ev.text;
    var choices = ev.choices.map(function (ch, i) {
      var label = typeof ch.label === 'function' ? ch.label(S) : ch.label;
      var ok = ch.can ? ch.can(S) : true, disabled = ok !== true;
      var kids = [h('span', 'lm-choice-t', label)];
      if (ch.hint) kids.push(h('span', 'lm-choice-h muted', ch.hint));
      if (disabled) kids.push(h('span', 'lm-choice-h muted', ok));
      var b = h('button', 'lm-choice', null, kids); b.type = 'button'; b.disabled = disabled;
      b.addEventListener('click', function () { choose(i); }); return b;
    });
    root.appendChild(h('section', 'card lm-event', null, [
      h('div', 'lm-event-top', null, [h('span', 'lm-emoji', ev.emoji), h('span', 'chip', ev.topic), h('span', 'muted', 'Age ' + S.age)]),
      h('h2', 'lm-event-title', ev.title), h('p', 'lm-event-text', text), h('div', 'lm-choices', null, choices)
    ]));
    var quitB = h('button', 'linklike', 'Quit and discard this life'); quitB.type = 'button';
    quitB.addEventListener('click', function () { if (window.confirm('Discard this life and return to the start?')) quit(); });
    root.appendChild(h('p', 'lm-foot muted', null, [document.createTextNode('Simplified figures, in today\'s dollars. '), quitB]));
  }

  function renderResult() {
    var r = S.result, ev = EVENTS[S.idx];
    var badge = r.smart === 2 ? ['Smart move', 'good', '✅'] : r.smart === 1 ? ['Decent move', 'ok', '👍'] : ['Costly move', 'bad', '⚠️'];
    var chips = r.deltas.map(function (d) { return h('span', 'lm-delta ' + (d.good ? 'up' : 'down'), d.label + ' ' + d.text); });
    var btn = h('button', 'btn', 'Continue'); btn.type = 'button'; btn.addEventListener('click', next);
    root.appendChild(h('section', 'card lm-result', null, [
      h('div', 'lm-event-top', null, [h('span', 'lm-badge ' + badge[1], badge[2] + ' ' + badge[0]), h('span', 'muted', ev.title)]),
      h('p', 'lm-chosen', 'You chose: ' + r.label),
      h('p', null, r.outcome),
      chips.length ? h('div', 'lm-deltas', null, chips) : null,
      h('div', 'lm-lesson', null, [h('strong', null, '💡 The lesson: '), document.createTextNode(r.lesson)]),
      h('div', 'btn-row', null, [btn])
    ]));
    btn.focus({ preventScroll: true });
  }

  function renderEnd() {
    var f = S.final, s = S;
    var sc = h('section', 'card lm-final', null, [
      h('div', 'lm-final-top', null, [h('div', 'lm-grade-big g-' + f.grade, f.grade), h('div', null, null, [h('h2', 'card-title', f.title), h('p', 'muted', 'Score ' + f.score + ' out of 100. You lived to ' + f.lifespan + ' and retired at ' + (f.retireAge || '—') + '.')])]),
      h('p', null, f.brokeAge != null ? 'Your savings ran out at age ' + f.brokeAge + ', and you lived on Social Security alone for the final ' + (f.lifespan - f.brokeAge) + ' years.' : 'Your money lasted the rest of your life.'),
      h('div', 'lm-stats', null, [
        stat('At retirement', f.retNW == null ? '—' : usd(f.retNW)), stat('Final net worth', usd(f.estate)), stat('Left to family (after estate costs)', usd(f.legacy)), stat('Lived to', String(f.lifespan))
      ])
    ]);
    root.appendChild(sc);
    var bars = [['Financial security in retirement', f.parts.security, 40], ['Smart money choices', f.parts.smarts, 30], ['Happiness along the way', f.parts.happiness, 20], ['Debt-free at retirement', f.parts.debt, 10]].map(function (p) { return meter(p[0] + ' (' + Math.round(p[1]) + '/' + p[2] + ')', (p[1] / p[2]) * 100, 'sc'); });
    root.appendChild(h('section', 'card', null, [h('h3', 'card-title', 'How your score breaks down'), h('div', 'lm-meters', null, bars)]));
    var tp = TOPICS.map(function (t) { var b = s.iq.by[t]; return b && b[1] ? [t, (b[0] / b[1]) * 100] : null; }).filter(Boolean);
    var worst = tp.slice().sort(function (a, b) { return a[1] - b[1]; })[0];
    var topicBars = tp.map(function (t) { return meter(t[0], t[1], 'topic'); });
    root.appendChild(h('section', 'card', null, [h('h3', 'card-title', 'Report card by topic'), h('div', 'lm-meters', null, topicBars), worst && worst[1] < 80 ? h('p', null, 'Your biggest chance to grow: ' + worst[0].toLowerCase() + '. Replay and try other choices to see how they change your life.') : h('p', null, 'Strong across the board. Try a different background to see how the same choices play out.')]));
    if (window.Fin && s.hist.length > 3) {
      var pts = function (k) { return s.hist.filter(function (p) { return p.age >= 18; }).map(function (p) { return [p.age, p[k]]; }); };
      var chart = Fin.chart({ title: 'Your finances over time', series: [{ label: 'Net worth', color: '#6d5bd0', points: pts('nw') }, { label: 'Invested', color: '#16a34a', points: pts('invest') }, { label: 'Debt', color: '#dc2626', points: pts('debt'), dash: '5 4' }], yFormat: Fin.usdShort, xLabel: 'age', markers: s.retireAge ? [{ x: s.retireAge, label: 'Retired' }] : [] });
      root.appendChild(h('section', 'card', null, [h('h3', 'card-title', 'Your finances over time'), chart]));
    }
    var items = s.log.map(function (l) { return h('li', null, null, [h('span', 'lm-log-age', 'Age ' + l.age), h('span', null, null, [h('strong', null, l.title + ': '), document.createTextNode(l.choice)]), h('span', 'lm-log-s s' + l.smart, l.smart === 2 ? 'Smart' : l.smart === 1 ? 'Decent' : 'Costly')]); });
    var det = el('details', { class: 'card lm-log' }, [h('summary', null, 'Every decision you made'), h('ol', 'lm-log-list', null, items)]);
    root.appendChild(det);
    var again = h('button', 'btn', 'Play again'); again.type = 'button'; again.addEventListener('click', quit);
    root.appendChild(h('div', 'btn-row', null, [again]));
  }

  // ------------------------------------------------------------------ boot
  S = null;
  render();
  window.__lm = { get: function () { return S; }, start: start, choose: choose, next: next, events: EVENTS, quit: quit };
})();
