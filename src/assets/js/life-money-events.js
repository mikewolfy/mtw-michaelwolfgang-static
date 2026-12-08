// Money Life: the life events. Each event is a decision point. Choices carry a "smart" rating (0-2),
// an effect function, and the lesson shown afterwards. Loaded before life-money.js.
window.LM_DEF = function (LM) {
  var M = LM.usd;
  var cap = function (n, lo, hi) { return Math.max(lo, Math.min(hi, n)); };

  // ---- helpers shared by several events ----
  function pathInfo(id) {
    return {
      state: { name: 'State university', base: 40000, careerAge: 22, income: 52000, part: 9000, growth: 0.016 },
      cc: { name: 'Community college, then transfer', base: 18000, careerAge: 22, income: 52000, part: 11000, growth: 0.016 },
      private: { name: 'Private university', base: 95000, careerAge: 22, income: 62000, part: 8000, growth: 0.02 },
      trade: { name: 'Trade apprenticeship', base: 5000, careerAge: 20, income: 46000, part: 26000, growth: 0.018 },
      work: { name: 'Start working right away', base: 0, careerAge: 18, income: 34000, part: 0, growth: 0.012 }
    }[id];
  }
  function pickPath(id, label, hint, smart, lesson) {
    return {
      label: label, hint: hint, smart: smart, lesson: lesson,
      do: function (s) {
        var p = pathInfo(id), help = s.help + (s.scholar || 0);
        var loan = Math.max(0, p.base - help);
        s.path = id; s.careerAge = p.careerAge; s.inSchool = p.careerAge > 18; s.partTime = p.part; s.incomeAtStart = p.income; s.growth = p.growth;
        s.debt.student += loan;
        if (id === 'work') { s.income = p.income; s.inSchool = false; }
        return p.name + '. ' + (loan > 0 ? 'You borrowed ' + M(loan) + ' in student loans.' : (p.base > 0 ? 'Your family and scholarships covered the cost, so you borrowed nothing.' : 'No tuition and no loans.')) + ' You expect to start your career around age ' + p.careerAge + ' earning about ' + M(p.income) + '.';
      }
    };
  }

  return [
    // =========================== CHILDHOOD ===========================
    {
      id: 'c1', age: 7, topic: 'Saving', emoji: '🎂', title: 'Birthday money',
      text: function (s) { return 'Grandma gives you ' + M(40) + ' for your birthday. The toy aisle is calling. What do you do with it?'; },
      choices: [
        { label: 'Spend it all on toys', smart: 0, do: function (s) { s.hap += 6; return 'You had a great afternoon. The toys were mostly forgotten by Friday.'; }, lesson: 'Spending everything leaves nothing for later, and the fun fades fast. A little saved each time adds up.' },
        { label: 'Save every dollar', smart: 1, do: function (s) { s.cash += 40; return 'Your jar is growing, though you did not enjoy any of it.'; }, lesson: 'Saving is great, but money is also for living. Good money habits balance today and tomorrow.' },
        { label: 'Save $20, spend $15, give $5', smart: 2, do: function (s) { s.cash += 20; s.hap += 4; s.gave = true; return 'You saved, you enjoyed some, and you gave to a food drive. It felt good.'; }, lesson: 'Save, spend and share is a classic starter plan: it builds saving, enjoyment and generosity at once.' }
      ]
    },
    {
      id: 'c2', age: 9, topic: 'Spending', emoji: '🎮', title: 'The thing you really want',
      text: function (s) { return 'A game console costs ' + M(60) + ' and you have ' + M(s.cash) + '. Your friends already have one. How do you get it?'; },
      choices: [
        { label: 'Be patient: save a little each week', smart: 2, do: function (s) { s.cash += 0; s.hap += 5; return 'It took four months of allowance, but you bought it yourself and took great care of it.'; }, lesson: 'Delayed gratification is the root of almost every financial skill. Things you work for are valued more.' },
        { label: 'Borrow from a friend and pay back extra', smart: 0, do: function (s) { s.cash -= 0; s.hap += 1; return 'You got it right away, then spent months paying back more than you borrowed.'; }, lesson: 'Borrowing costs more than the sticker price. The interest you pay is the price of impatience.' },
        { label: 'Ask a parent to advance it, repaid with chores', smart: 1, do: function (s) { s.hap += 3; return 'You got it now and paid it off in chores. A fair deal, with no interest.'; }, lesson: 'A zero-interest advance from family is the cheapest loan there is. Treat it seriously and repay on time.' }
      ]
    },
    {
      id: 'c3', age: 11, topic: 'Earning', emoji: '🍋', title: 'Lemonade stand',
      text: function (s) { return 'You open a stand. Supplies cost ' + M(12) + '. You can charge $1, $2 or $4 per cup. Your price decides how many cups you sell.'; },
      choices: [
        { label: '$1 per cup', smart: 1, do: function (s) { s.cash += 48; return 'You sold 60 cups: $60 in sales, $12 in supplies, ' + M(48) + ' profit. Busy day, but low margin.'; }, lesson: 'Revenue is not profit. Profit is what is left after costs, and price affects both sales and margin.' },
        { label: '$2 per cup', smart: 2, do: function (s) { s.cash += 58; return 'You sold 35 cups: $70 in sales, $12 in supplies, ' + M(58) + ' profit. A solid sweet spot.'; }, lesson: 'The best price is rarely the cheapest or the most expensive. Test and find the point where customers still say yes.' },
        { label: '$4 per cup', smart: 0, do: function (s) { s.cash += 36; return 'You sold 12 cups: $48 in sales, $12 in supplies, ' + M(36) + ' profit. Most people walked past.'; }, lesson: 'Charging too much can cost you more than it earns. Price has to match what customers will actually pay.' }
      ]
    },
    {
      id: 'c4', age: 13, topic: 'Spending', emoji: '👟', title: 'The sneaker problem',
      text: function (s) { return 'Everyone at school has the $140 brand-name sneakers. A basic pair that fits you costs $60. You have ' + M(s.cash) + ' saved.'; },
      choices: [
        { label: 'Buy the brand-name pair', smart: 0, do: function (s) { s.cash = Math.max(0, s.cash - 90); s.hap += 3; return 'You fit in for a few weeks. Your savings took a big hit.'; }, lesson: 'Marketing is designed to turn wants into needs. Ask who is really paying for the logo.' },
        { label: 'Buy the $60 pair and save the difference', smart: 2, do: function (s) { s.cash += 20; s.hap += 1; return 'Good shoes, a little extra saved, and nobody remembered what you wore.'; }, lesson: 'Needs versus wants: a need is the shoe, a want is the logo. Separating them is the heart of budgeting.' },
        { label: 'Wait for a sale or buy them used', smart: 2, do: function (s) { s.cash += 40; s.hap += 3; return 'You found the brand-name pair used for $45. You got what you wanted and kept most of your money.'; }, lesson: 'Patience and comparison shopping can get you both. Never pay full price for something that is not urgent.' }
      ]
    },
    {
      id: 'c5', age: 15, topic: 'Saving', emoji: '🏦', title: 'Your first bank account',
      text: 'You have saved up some money and a parent offers to help you open an account. You compare three options.',
      choices: [
        { label: 'Online high-yield savings account (about 3%, no fees)', smart: 2, do: function (s) { s.cashRate = 0.03; return 'Your balance earns interest every month without you lifting a finger.'; }, lesson: 'Interest means your money earns money. Look for accounts with no fees and a competitive rate.' },
        { label: 'Checking account with a $8 monthly fee', smart: 0, do: function (s) { s.cashRate = 0.002; s.cash = Math.max(0, s.cash - 24); return 'The monthly fee ate a chunk of your balance and the account barely earned anything.'; }, lesson: 'Fees quietly drain small balances. Always read the fee schedule before opening an account.' },
        { label: 'Keep cash in a shoebox at home', smart: 0, do: function (s) { s.cashRate = 0; s.cash = Math.max(0, s.cash - 10); return 'You lost track of a ten-dollar bill and your money earned nothing.'; }, lesson: 'Cash at home earns nothing, can be lost or stolen, and is easy to spend. Insured accounts are safer and pay interest.' }
      ]
    },
    {
      id: 'c6', age: 16, topic: 'Earning', emoji: '🧾', title: 'First paycheck',
      text: 'You get a part-time job. Your first paycheck is for $380 even though you earned $440. The stub shows taxes taken out.',
      choices: [
        { label: 'Save half, spend half', smart: 2, do: function (s) { s.cash += 190; s.hap += 4; return 'You enjoyed some of your first earnings and put half in the bank.'; }, lesson: 'Taxes and payroll deductions are taken before you see the money, so gross pay is not take-home pay. Splitting your pay is a habit worth starting with the very first check.' },
        { label: 'Spend it all, it is your money', smart: 0, do: function (s) { s.hap += 6; return 'It was fun, and it was gone by Sunday night.'; }, lesson: 'Every raise and paycheck is a chance to build a habit. Spending 100% is the habit that is hardest to break later.' },
        { label: 'Save it all, no spending', smart: 1, do: function (s) { s.cash += 380; s.hap -= 2; return 'Your account grew fast, but you skipped all the fun.'; }, lesson: 'Saving everything is better than nothing, but being too extreme is hard to sustain. Balance lasts longer.' }
      ]
    },
    {
      id: 'c7', age: 17, topic: 'Earning', emoji: '🎓', title: 'Scholarship season',
      text: 'Senior year. College is expensive and a counselor says there are dozens of scholarships most students never apply for. Applications take hours.',
      choices: [
        { label: 'Spend a few weekends applying to 10 scholarships', smart: 2, do: function (s) { s.scholar = 4000; s.hap -= 2; return 'It was tedious, but you won two awards worth ' + M(4000) + ' total.'; }, lesson: 'Few hours of effort can be worth more than any part-time job. Free money for college rewards persistence.' },
        { label: 'Apply to one or two', smart: 1, do: function (s) { s.scholar = 1000; return 'You won one small award worth ' + M(1000) + '.'; }, lesson: 'Odds improve with volume. Each application is a lottery ticket you control.' },
        { label: 'Skip it, you will take loans', smart: 0, do: function (s) { s.scholar = 0; s.hap += 1; return 'More free time this spring, and a bigger loan balance later.'; }, lesson: 'Loans are the most expensive way to pay: you repay the principal plus interest. Grants and scholarships never need repaying.' }
      ]
    },

    // =========================== YOUNG ADULT ===========================
    {
      id: 'a1', age: 18, topic: 'Earning', emoji: '🚪', title: 'The big decision: what comes after high school?',
      text: function (s) { return 'You are 18. Your family can help with about ' + M(s.help + (s.scholar || 0)) + ' toward your next step. Anything beyond that, you borrow. Careers differ in how soon you earn and how much.'; },
      choices: [
        pickPath('state', 'In-state university (4 years)', 'Typical cost, solid earnings later', 2, 'A degree can pay off, but how you pay matters. Borrowing a manageable amount for an in-demand degree is generally reasonable.'),
        pickPath('cc', 'Community college, then transfer (2+2)', 'Same degree, far lower cost', 2, 'Starting at community college can cut the cost of the same degree by half. The diploma at the end looks the same.'),
        pickPath('private', 'Prestigious private university', 'High cost, modest salary bump', 0, 'The price tag matters. A huge loan for a modest pay premium can take decades to recover.'),
        pickPath('trade', 'Trade apprenticeship (earn while you learn)', 'Paid training, start earning at 20', 2, 'Skilled trades often pay while you train, so you start with no debt and an early head start on savings.'),
        pickPath('work', 'Start working right away', 'Earn now, lower pay ceiling', 1, 'Starting early gives a head start on saving, but pay tends to grow more slowly without added skills. Keep learning.')
      ]
    },
    {
      id: 'a2', age: 18, topic: 'Debt & credit', emoji: '💳', title: 'Your first credit card',
      text: 'A bank offers you a starter credit card with a $1,500 limit. A card can build your credit history, or wreck it.',
      choices: [
        { label: 'Get it, use it for one bill, and pay in full every month', smart: 2, do: function (s) { s.credit = 690; s.hasCard = true; return 'You never paid a cent in interest, and your credit score is building.'; }, lesson: 'Paying the full balance every month is the key. You get credit history, rewards and fraud protection with no interest.' },
        { label: 'Get it and carry a balance for fun spending', smart: 0, do: function (s) { s.credit = 640; s.hasCard = true; s.debt.card += 1500; s.hap += 4; return 'You maxed it out on gadgets and concerts. At 22% interest, the balance is growing.'; }, lesson: 'Credit card interest of 20% or more is among the most expensive money you can borrow. Never use a card to spend money you do not have.' },
        { label: 'Skip credit cards for now', smart: 1, do: function (s) { s.credit = 600; return 'No debt, but you have no credit history, which can make renting and borrowing harder later.'; }, lesson: 'Avoiding cards is safe, but a thin credit file has its own costs. You can build credit responsibly with a tiny recurring bill.' }
      ]
    },
    {
      id: 'a3', age: function (s) { return s.careerAge; }, topic: 'Retirement', emoji: '💼', title: 'Your first real job',
      text: function (s) { return 'Your career begins. You start at ' + M(s.incomeAtStart) + ' a year. HR says your employer matches 100% of what you put in your 401(k), up to 4% of your pay. How much do you contribute?'; },
      choices: [
        { label: 'Nothing, I need every dollar right now', smart: 0, do: function (s) { s.k401 = 0; return 'More in each paycheck, and you turned down free money.'; }, lesson: 'An employer match is an instant 100% return. Skipping it is like declining part of your salary.' },
        { label: '2%', smart: 1, do: function (s) { s.k401 = 0.02; return 'You get half the match. Better, but you are still leaving money on the table.'; }, lesson: 'Contributing less than the match leaves free money behind. Always get the whole match.' },
        { label: '4%, enough to get the whole match', smart: 2, do: function (s) { s.k401 = 0.04; return 'Your 4% plus the employer match means 8% of your pay is going to retirement.'; }, lesson: 'Capture the full match first. Contributions also lower your taxable income, and the earlier you start, the more time compounding has.' },
        { label: '10%', smart: 2, do: function (s) { s.k401 = 0.10; return 'Your paychecks are smaller, but your future self is thanking you. With the match you are saving 14% of your pay.'; }, lesson: 'A common guideline is to save 15% of pay for retirement, including the match. Starting at 10% is a strong start.' }
      ],
      onStart: function (s) {
        s.income = s.incomeAtStart; s.inSchool = false;
        var b = s.debt.student;
        s.studentPay = b > 0 ? LM.pmt(b, 0.055, 10) : 0;
      }
    },
    {
      id: 'a4', age: function (s) { return s.careerAge; }, topic: 'Protection', emoji: '🩺', title: 'Benefits enrollment',
      text: 'It is open enrollment. You must pick a health plan. Health insurance costs money every month, and you feel perfectly healthy.',
      choices: [
        { label: 'Skip it and save about $2,400 a year', smart: 0, do: function (s) { s.health = 'none'; return 'Your paycheck is a little bigger. You are now one accident away from a very large bill.'; }, lesson: 'Insurance is for the rare, catastrophic bill, not the routine one. A single ER visit can cost more than years of premiums.' },
        { label: 'Standard plan with low deductible', smart: 1, do: function (s) { s.health = 'std'; return 'Predictable costs and good coverage, at a higher monthly premium.'; }, lesson: 'A standard plan is a safe choice. Compare the premium, deductible and out-of-pocket maximum, not just the monthly price.' },
        { label: 'High-deductible plan with an HSA', smart: 2, do: function (s) { s.health = 'hsa'; s.invest += 1500; return 'You pick the plan and put ' + M(1500) + ' in the Health Savings Account. It is pre-tax, grows tax-free, and covers medical costs tax-free.'; }, lesson: 'An HSA has a triple tax advantage: pre-tax in, tax-free growth, tax-free out for medical costs. It works best when you are healthy and can afford the deductible.' }
      ]
    },
    {
      id: 'a5', age: function (s) { return s.careerAge + 1; }, topic: 'Saving', emoji: '📒', title: 'Budget day',
      text: 'After a year of work you are not sure where your money goes. A coworker says to try the 50/30/20 rule: 50% for needs, 30% for wants, 20% for saving and debt. How do you handle your spending?',
      choices: [
        { label: 'Pay yourself first: automate savings and build an emergency fund', smart: 2, do: function (s) { s.invPct = 0.5; s.efMonths = 4; return 'Savings leave your account automatically on payday. You aim for four months of expenses in the bank before investing the rest.'; }, lesson: 'Automating savings removes willpower from the equation. A starter emergency fund of 3 to 6 months of expenses is your first line of defense.' },
        { label: 'Save whatever is left at the end of the month', smart: 1, do: function (s) { s.invPct = 0.2; s.efMonths = 1; return 'Some months you save, some you do not.'; }, lesson: 'What is left at the end of the month is usually less than you think. Saving first beats saving last.' },
        { label: 'Do not track anything, just live', smart: 0, do: function (s) { s.invPct = 0; s.efMonths = 0; s.lifestyle += 0.08; s.hap += 3; return 'Life feels easy, and your lifestyle quietly expands to match your income.'; }, lesson: 'Money you do not track disappears. People who spend with no plan are often surprised by where it went.' }
      ]
    },
    {
      id: 'a6', age: 24, topic: 'Spending', emoji: '🚗', title: 'Wheels',
      text: function (s) { return 'You need a way to get around. A new car is about $34,000. A reliable used car is about $13,000. Or you could go without a car and rely on transit and the occasional rental. You have ' + M(s.cash) + ' in cash.'; },
      choices: [
        { label: 'Brand-new car on a 6-year, 8% loan', smart: 0, do: function (s) { LM.borrow(s, 'car', 34000, 0.08, 6); s.car = true; s.hap += 5; return 'It smells great and loses about a fifth of its value the moment you drive it off the lot.'; }, lesson: 'New cars lose value fast. A long loan can leave you owing more than the car is worth. A common guide is to keep your total car costs under about 10 to 15 percent of your take-home pay.' },
        {
          label: function (s) { return s.cash >= 13000 ? 'Reliable used car, paid in cash' : 'Reliable used car, 4-year 7% loan'; }, smart: 2,
          do: function (s) { s.car = true; if (s.cash >= 13000) { s.cash -= 13000; return 'You paid cash for a dependable used car. No payment, cheap insurance.'; } LM.borrow(s, 'car', 13000, 0.07, 4); return 'A modest loan on a dependable used car with low costs.'; },
          lesson: 'A well-chosen used car lets someone else absorb the biggest depreciation. Paying cash or borrowing a small amount keeps your budget flexible.'
        },
        { label: 'No car, use transit and a bike', smart: 1, do: function (s) { s.car = false; s.cash += 5000; s.hap -= 2; return 'You saved thousands per year in car costs, though it limited some of your plans.'; }, lesson: 'A car is often the second-largest expense after housing. Going without can free thousands a year if where you live allows it.' }
      ]
    },
    {
      id: 'a7', age: 25, topic: 'Debt & credit', emoji: '📱', title: 'Suspicious text message',
      text: 'A text arrives: "Your bank account is locked. Click here to verify your identity within 24 hours." It looks official, with a logo and everything.',
      choices: [
        { label: 'Click the link and enter your details', smart: 0, do: function (s) { var loss = Math.min(s.cash, 2400); s.cash -= loss; s.credit -= 30; s.hap -= 8; return 'It was a phishing scam. Thieves drained ' + M(loss) + ' and you spent weeks cleaning up the damage to your credit.'; }, lesson: 'Banks do not ask you to log in through text links. Urgency is the scammer\'s favorite tool. Slow down.' },
        { label: 'Ignore it', smart: 1, do: function (s) { return 'Nothing happened this time, but you did not report the scam to anyone.'; }, lesson: 'Ignoring is fine, but reporting phishing and blocking the number helps protect you and others.' },
        { label: 'Delete it, then call the number on the back of your card', smart: 2, do: function (s) { s.hap += 1; return 'The bank confirmed your account was fine. You also turned on two-factor login for good measure.'; }, lesson: 'Verify through a channel you already trust, never the one the message gives you. Use two-factor authentication on financial accounts.' }
      ]
    },
    {
      id: 'a8', age: 26, topic: 'Investing', emoji: '📈', title: 'Time to invest',
      text: function (s) { return 'You have ' + M(s.cash) + ' in cash and a coworker keeps talking about investing. You have never done it. How do you start?'; },
      choices: [
        { label: 'Open a Roth IRA and buy a low-cost index fund', smart: 2, do: function (s) { var x = Math.min(3000, Math.max(0, s.cash - 1000)); s.cash -= x; s.invest += x; s.strat = 'index'; return 'You moved ' + M(x) + ' into a broad, low-fee index fund. It will grow tax-free and you will keep adding to it.'; }, lesson: 'Broad index funds give instant diversification at very low cost. A Roth IRA grows tax-free, and time in the market beats timing the market.' },
        { label: 'Put it all into a hot stock tip and some crypto', smart: 0, do: function (s) { var x = Math.min(3000, Math.max(0, s.cash - 1000)); s.cash -= x; s.invest += x; s.strat = 'picks'; return 'You moved ' + M(x) + ' into a handful of risky picks. The ride will be bumpy.'; }, lesson: 'Concentrated bets can win big or lose big, and most individual stock pickers trail the market over time. Diversify.' },
        { label: 'Keep everything in a savings account to be safe', smart: 1, do: function (s) { s.strat = 'cash'; return 'Your money is safe, but over decades it will barely outrun the rising cost of living.'; }, lesson: 'Safety has a price. Long-term goals need growth, and cash alone tends to lose ground to inflation over time.' }
      ]
    },
    {
      id: 'a9', age: 27, topic: 'Debt & credit', emoji: '⛓️', title: 'Tackling debt',
      when: function (s) { return s.debt.student + s.debt.card > 0; },
      text: function (s) { return 'You owe ' + M(s.debt.student + s.debt.card) + ' in student loans and credit cards (credit cards at about 22%, student loans at about 5.5%). Each month you have some extra cash. What is your strategy?'; },
      choices: [
        { label: 'Just make the minimum payments', smart: 0, do: function (s) { s.extra = 0; return 'You stay current, but the interest keeps piling up for years.'; }, lesson: 'Minimum payments are designed to keep you in debt as long as possible. High-interest debt is a guaranteed negative return.' },
        { label: 'Send half of your extra cash to the highest-interest debt first', smart: 2, do: function (s) { s.extra = 0.5; return 'You attack the credit card balance first, then the loans. Called the avalanche method.'; }, lesson: 'Paying off the highest-interest debt first saves the most money. Eliminating a 22% balance is a guaranteed 22% return.' },
        { label: 'Ignore the extra payments and invest instead', smart: 1, do: function (s) { s.extra = 0; return 'Investing is good, but you are earning about 5% while paying much more on your cards.'; }, lesson: 'Rule of thumb: pay off debt that costs more than you could reasonably earn investing, and capture any employer match first.' }
      ]
    },
    {
      id: 'a10', age: 28, topic: 'Earning', emoji: '🤝', title: 'A job offer',
      text: 'A recruiter offers you a similar job at another company with a 12% raise. You have never negotiated a salary. What do you do?',
      choices: [
        { label: 'Stay put and hope for a raise', smart: 0, do: function (s) { s.income *= 1.03; return 'A cost-of-living bump of 3% arrived the next year.'; }, lesson: 'Staying silent is rarely rewarded. Job changes are often the fastest way to raise your pay.' },
        { label: 'Accept the first offer', smart: 1, do: function (s) { s.income *= 1.12; return 'You took the 12% raise. A good outcome, though you never asked for more.'; }, lesson: 'A raise is a raise, but companies expect a counteroffer and usually have room.' },
        {
          label: 'Negotiate, using market data', smart: 2,
          do: function (s) { var win = LM.rand() < 0.7; s.income *= win ? 1.2 : 1.12; return win ? 'They countered with a 20% raise.' : 'They would not budge beyond the original 12%, but the respectful ask cost you nothing.'; },
          lesson: 'Negotiating is low-risk and high-reward. A bigger starting salary compounds with every future raise and every 401(k) contribution.'
        }
      ]
    },
    {
      id: 'a11', age: 29, topic: 'Spending', emoji: '🏝️', title: 'The dream vacation',
      text: 'Friends invite you on a $4,000 trip. It looks amazing. You could put it on a credit card, pay from your budget, or skip it.',
      choices: [
        { label: 'Put it on a credit card and figure it out later', smart: 0, do: function (s) { s.debt.card += 4000; s.hap += 8; s.credit -= 8; return 'Great memories. The card balance will follow you for a long time.'; }, lesson: 'Pay for experiences with money you already have. A trip paid for in credit card debt can cost 25% more by the time you pay it off.' },
        { label: 'Save for it first, and go next year', smart: 2, do: function (s) { s.hap += 7; s.cash = Math.max(0, s.cash - 4000); return 'You treated it as a savings goal. The trip was even more fun with no debt.'; }, lesson: 'Sinking funds, saving in advance for planned expenses, let you enjoy life without breaking your budget.' },
        { label: 'Skip it, it is not worth the cost', smart: 1, do: function (s) { s.hap -= 5; return 'You kept your cash, but you watched the photos roll in.'; }, lesson: 'Being frugal is fine, but money exists to be used. A balanced plan includes some spending on what you love.' }
      ]
    },

    // =========================== ADULTHOOD ===========================
    {
      id: 'b1', age: 30, topic: 'Spending', emoji: '💍', title: 'A big milestone',
      text: 'Your long-term partner proposes. A wedding can cost anything from a few hundred dollars to six figures. (You can also decide marriage is not your path.)',
      choices: [
        { label: 'Big wedding, $35,000, partly on credit', smart: 0, do: function (s) { s.married = true; s.partnerIncome = Math.round(s.income * 0.55); s.hap += 8; return 'A beautiful day. ' + LM.spend(s, 35000); }, lesson: 'The average wedding costs far more than most couples can comfortably afford. Starting a marriage in debt is a heavy burden.' },
        { label: 'Meaningful wedding for about $12,000, paid from savings', smart: 2, do: function (s) { s.married = true; s.partnerIncome = Math.round(s.income * 0.55); s.hap += 8; return 'Just as lovely and a fraction of the cost. ' + LM.spend(s, 12000); }, lesson: 'A smaller budget can be just as meaningful. Agree on a number together before you plan.' },
        { label: 'Courthouse ceremony and a $3,000 honeymoon fund', smart: 2, do: function (s) { s.married = true; s.partnerIncome = Math.round(s.income * 0.55); s.hap += 7; return 'Low-key and joyful. ' + LM.spend(s, 3000); }, lesson: 'The marriage matters more than the party. Putting the money toward the start of your life together can matter even more.' },
        { label: 'Staying single for now and investing in myself', smart: 1, do: function (s) { s.hap += 1; return 'You focus on your career and your savings.'; }, lesson: 'Your life, your priorities. Whichever path you choose, share financial goals openly with the people in your life.' }
      ]
    },
    {
      id: 'b2', age: 32, topic: 'Housing', emoji: '🏡', title: 'Buying a home',
      text: function (s) { var p = LM.housePrice(s); return 'Time to consider buying. A home in your budget costs about ' + M(p) + '. Closing costs add about 3%. The interest rate you get depends on your credit score (yours is about ' + Math.round(s.credit) + '). You have ' + M(s.cash) + ' in cash.'; },
      choices: [
        { label: 'Keep renting and keep investing the difference', smart: 1, do: function (s) { return 'You stay flexible. Rent keeps rising a little each year and you build no equity, but you avoid repair bills.'; }, lesson: 'Renting is not wasting money. Buying makes sense when you can stay for years and afford the full cost of owning.' },
        {
          label: function (s) { var p = LM.housePrice(s); return '20% down (' + M(p * 0.23) + ' with closing), 30-year mortgage'; }, smart: 2,
          can: function (s) { var p = LM.housePrice(s); return s.cash >= p * 0.23 || ('You would need about ' + M(p * 0.23) + ' in cash.'); },
          do: function (s) { return LM.buyHome(s, 0.20); },
          lesson: 'Putting 20% down avoids private mortgage insurance and gives you a buffer if prices dip. A 15-year mortgage costs far less interest overall if the payment fits your budget.'
        },
        {
          label: function (s) { var p = LM.housePrice(s); return '5% down (' + M(p * 0.08) + ' with closing), pay mortgage insurance'; }, smart: 1,
          can: function (s) { var p = LM.housePrice(s); return s.cash >= p * 0.08 || ('You would need about ' + M(p * 0.08) + ' in cash.'); },
          do: function (s) { return LM.buyHome(s, 0.05); },
          lesson: 'A small down payment gets you in sooner but adds mortgage insurance and a larger loan. Fine if you have a healthy emergency fund left over.'
        },
        {
          label: function (s) { var p = LM.housePrice(s); return 'Stretch to a bigger house: ' + M(p * 1.3) + ', 3% down'; }, smart: 0,
          can: function (s) { var p = LM.housePrice(s) * 1.3; return s.cash >= p * 0.06 || ('You would need about ' + M(p * 0.06) + ' in cash.'); },
          do: function (s) { return LM.buyHome(s, 0.03, 1.3); },
          lesson: 'Being house-poor leaves no room for repairs, emergencies, or life. Lenders approve more than you can comfortably afford. Stay under about 28% of gross income for housing.'
        }
      ]
    },
    {
      id: 'b3', age: 33, topic: 'Saving', emoji: '👶', title: 'A growing family',
      text: 'You are thinking about children. A child costs about $11,000 a year on average, and college is expensive. A 529 plan grows tax-free for education.',
      choices: [
        { label: 'Have a child and open a 529 with automatic contributions of $200 a month', smart: 2, do: function (s) { s.kids.push(s.age); s.five29 = 2400; s.hap += 7; return 'Welcome to the world, little one. Your 529 is open from day one.'; }, lesson: 'Starting early gives college savings 18 years of growth. Even small automatic amounts add up.' },
        { label: 'Have a child and save for college when you can', smart: 1, do: function (s) { s.kids.push(s.age); s.hap += 7; return 'The baby arrives. College savings never quite make the budget.'; }, lesson: 'Good intentions are not a plan. Automate it, or it will not happen.' },
        { label: 'Have a child and assume loans will cover college', smart: 0, do: function (s) { s.kids.push(s.age); s.hap += 7; return 'You focus on the present, and kids will need loans later.'; }, lesson: 'It is not selfish to prioritize your own retirement over college funding, but doing nothing at all leaves your child with the biggest burden.' },
        { label: 'No children, and invest the difference', smart: 1, do: function (s) { s.invPct = Math.min(0.75, s.invPct + 0.1); return 'You keep your freedom and put more toward your goals.'; }, lesson: 'Your family decisions are personal. Whatever you choose, align your savings plan with it.' }
      ]
    },
    {
      id: 'b4', age: 35, topic: 'Protection', emoji: '🛡️', title: 'Protecting your family',
      text: function (s) { return s.kids.length || s.married ? 'People now depend on your income. Term life insurance and disability insurance replace income if the worst happens. Term life for a healthy 35-year-old is about $50 a month.' : 'Your income is your biggest asset. Disability insurance protects it, and term life insurance protects anyone who depends on you.'; },
      choices: [
        { label: 'Term life and long-term disability insurance', smart: 2, do: function (s) { s.life = true; s.disab = true; return 'You pay a modest premium for real peace of mind.'; }, lesson: 'You are far more likely to be disabled during your career than to die young. Term policies are cheap; whole life and fancy products are usually not worth the cost.' },
        { label: 'Only term life insurance', smart: 1, do: function (s) { s.life = true; s.disab = false; return 'Your family is protected, but your income is not.'; }, lesson: 'Do not forget disability insurance. Your ability to earn is your biggest asset.' },
        { label: 'None, I am young and healthy', smart: 0, do: function (s) { s.life = false; s.disab = false; return 'You keep your money, and gamble that nothing happens.'; }, lesson: 'Insurance is for events you cannot afford. If others depend on your income, going without is a big risk.' }
      ]
    },
    {
      id: 'b5', age: 36, topic: 'Investing', emoji: '📉', title: 'The market crashes',
      when: function (s) { return s.invest > 1000; },
      text: function (s) { return 'The stock market drops 30% in a few months. Your investments are down about ' + M(s.invest * 0.3) + '. The news is terrifying and everyone is panicking.'; },
      onStart: function (s) { s.invest *= 0.7; s.crashed = true; },
      choices: [
        { label: 'Sell everything before it falls further', smart: 0, do: function (s) { s.cash += s.invest; s.invest = 0; s.strat = 'cash'; s.hap -= 5; return 'You locked in your losses. The market recovered over the next few years, without you.'; }, lesson: 'Selling in a panic turns a temporary drop into a permanent loss. Markets have recovered from every crash so far, but you must stay invested to benefit.' },
        { label: 'Do nothing and keep contributing as usual', smart: 2, do: function (s) { s.recover = 3; return 'It was gut-wrenching, but you stuck to your plan and your regular contributions bought shares on sale.'; }, lesson: 'Staying the course is hard and effective. Regular contributions during a downturn buy more shares at lower prices.' },
        { label: 'Invest extra from your cash while stocks are cheap', smart: 2, do: function (s) { var x = Math.max(0, Math.min(s.cash - LM.expenses(s) * 0.25, 5000)); s.cash -= x; s.invest += x; s.recover = 3; return 'You put an extra ' + M(x) + ' to work, keeping a safety cushion in cash.'; }, lesson: 'Buying when others panic can pay off, as long as you keep an emergency fund and can handle more swings.' }
      ]
    },
    {
      id: 'b6', age: 38, topic: 'Saving', emoji: '📦', title: 'The layoff',
      text: function (s) { return 'Your company announces layoffs and you are out. It will take about six months to find a new job. Covering living costs in the meantime will take about ' + M(LM.expenses(s) * 0.5 * (s.married ? 0.6 : 1)) + '. You have ' + M(s.cash) + ' in cash.'; },
      choices: [
        {
          label: 'Use your emergency fund', smart: 2,
          do: function (s) { var need = LM.expenses(s) * 0.5 * (s.married ? 0.6 : 1); return 'You rely on your savings. ' + LM.spend(s, need); },
          lesson: 'This is exactly what an emergency fund is for. Households with 3 to 6 months of expenses in cash get through job loss without debt.'
        },
        {
          label: 'Put the expenses on credit cards', smart: 0,
          do: function (s) { var need = LM.expenses(s) * 0.5 * (s.married ? 0.6 : 1); LM.borrow(s, 'card', need); s.credit -= 25; return 'You charged ' + M(need) + ' at 22% interest while you search.'; },
          lesson: 'Cards turn a short-term crisis into a long-term one. A small emergency fund beats high-interest borrowing every time.'
        },
        {
          label: 'Cash out part of your 401(k) early', smart: 0,
          do: function (s) { var need = LM.expenses(s) * 0.5 * (s.married ? 0.6 : 1); var take = Math.min(s.invest, need / 0.65); s.invest -= take; s.cash += take * 0.65; return 'Taxes and a 10% early-withdrawal penalty cost you about 35 cents on the dollar, and you lost years of growth.'; },
          lesson: 'Early withdrawals are heavily penalized and cost you decades of compounding. It should be a last resort.'
        },
        {
          label: 'Take the first lower-paying job you find', smart: 1,
          do: function (s) { s.income *= 0.92; var need = LM.expenses(s) * 0.12 * (s.married ? 0.6 : 1); return 'You stayed employed with a pay cut of 8%. ' + LM.spend(s, need); },
          lesson: 'Any income stops the bleeding, but a rushed decision can cost you for years. A strong emergency fund buys time to choose well.'
        }
      ]
    },
    {
      id: 'b7', age: 40, topic: 'Spending', emoji: '🎁', title: 'A big raise and a bonus',
      text: 'You get a 12% raise and a $15,000 bonus. Friends are upgrading their cars and homes. Your lifestyle could easily expand to match.',
      choices: [
        { label: 'Upgrade your lifestyle, you earned it', smart: 0, do: function (s) { s.income *= 1.12; s.lifestyle += 0.22; s.cash += 15000; s.hap += 5; return 'More comfort, and expenses that grew as fast as your pay. Called lifestyle creep.'; }, lesson: 'Lifestyle creep quietly erases raises. The gap between what you earn and what you spend is what builds wealth.' },
        { label: 'Invest the raise and the bonus', smart: 2, do: function (s) { s.income *= 1.12; s.invest += 15000; s.invPct = Math.min(0.75, s.invPct + 0.1); return 'You kept your lifestyle the same and invested the bonus. A big boost to your future.'; }, lesson: 'Saving a raise before you get used to it is painless. The extra comes in and goes straight to your goals.' },
        { label: 'Split it: enjoy half, invest half', smart: 1, do: function (s) { s.income *= 1.12; s.lifestyle += 0.1; s.invest += 7500; s.cash += 7500; s.hap += 3; return 'A little more fun and a little more future.'; }, lesson: 'A balanced split is sustainable. Decide the split before the money arrives.' }
      ]
    },
    {
      id: 'b8', age: 41, topic: 'Investing', emoji: '🕵️', title: 'A guaranteed investment',
      text: 'A friend of a friend offers an "exclusive" investment: guaranteed 20% returns every year, low risk, limited spots. The returns have been amazing for others, he says. You have to decide by Friday.',
      choices: [
        { label: 'Put in $20,000', smart: 0, do: function (s) { var x = Math.min(20000, s.cash + s.invest); var fromCash = Math.min(s.cash, x); s.cash -= fromCash; s.invest -= (x - fromCash); s.hap -= 10; return 'It was a Ponzi scheme. The founder disappeared and your ' + M(x) + ' is gone.'; }, lesson: 'Guaranteed high returns do not exist. Pressure to hurry and promises of no risk are classic fraud warning signs.' },
        { label: 'Try $2,000 first to test it', smart: 0, do: function (s) { var x = Math.min(2000, s.cash); s.cash -= x; s.hap -= 4; return 'The early "returns" looked real, but the scheme collapsed and your ' + M(x) + ' was lost.'; }, lesson: 'Scammers often pay small early returns to build trust. Small tests prove nothing about whether it is legitimate.' },
        { label: 'Decline and check the company with regulators', smart: 2, do: function (s) { s.hap += 2; return 'Regulators had no record of the firm. Months later the news broke about the fraud.'; }, lesson: 'If it sounds too good to be true, it is. Verify registrations through regulators and talk to an independent advisor.' }
      ]
    },
    {
      id: 'b9', age: 42, topic: 'Protection', emoji: '🚑', title: 'An accident',
      text: function (s) {
        var bill = s.health === 'none' ? 38000 : s.health === 'hsa' ? 9000 : 6000;
        return 'You break your leg in a bad fall and cannot work for four months. The medical bill is ' + M(bill) + (s.health === 'none' ? ' with no insurance' : ' after your insurance') + '. ' + (s.disab ? 'Your disability insurance will replace part of your paycheck.' : 'You have no disability insurance, so your paycheck stops.');
      },
      choices: [
        { label: 'Ask for an itemized bill and negotiate a payment plan', smart: 2, do: function (s) { return LM.accident(s, 0.6, 'You found billing errors and negotiated the bill down by 40%.'); }, lesson: 'Hospital bills are often negotiable and often contain errors. Always ask for an itemized bill and a payment plan.' },
        { label: 'Pay the whole bill right away', smart: 1, do: function (s) { return LM.accident(s, 1, 'You paid the bill in full.'); }, lesson: 'Paying is responsible, but you could have asked for review and a discount.' },
        { label: 'Put it on a credit card', smart: 0, do: function (s) { return LM.accident(s, 1, 'You financed the bill at 22%.', true); }, lesson: 'Medical bills can often be paid over time at 0% interest. Putting it on a credit card costs far more.' }
      ]
    },
    {
      id: 'b10', age: 45, topic: 'Retirement', emoji: '👵', title: 'Aging parents',
      text: 'Your parents are getting older and have not saved much. Care costs are rising. Money is tight on all sides, and nobody wants to have the conversation.',
      choices: [
        { label: 'Have an honest family meeting and share the costs with siblings', smart: 2, do: function (s) { LM.spend(s, 6000); s.hap += 2; return 'You made a plan, shared the costs, and you chip in ' + M(6000) + ' without draining your own goals.'; }, lesson: 'Talk early, plan together and split responsibilities. Helping parents is generous, but protect your own retirement first.' },
        { label: 'Quietly pay for everything yourself', smart: 0, do: function (s) { LM.spend(s, 22000); s.hap -= 4; return 'You covered ' + M(22000) + ' in care costs and fell behind on your own savings.'; }, lesson: 'You can borrow for college, but not for retirement. Covering everything alone can jeopardize your own security.' },
        { label: 'Avoid the topic and hope for the best', smart: 0, do: function (s) { LM.spend(s, 14000); s.hap -= 6; return 'A crisis forced rushed, expensive decisions. It cost ' + M(14000) + ' and a lot of stress.'; }, lesson: 'Avoiding the conversation makes it more expensive. Planning ahead gives everyone better options.' }
      ]
    },
    {
      id: 'b11', age: 47, topic: 'Retirement', emoji: '🧮', title: 'Retirement check-in',
      text: function (s) { return 'You are about 20 years from a typical retirement. You have ' + M(s.invest) + ' invested. A common rule is to have 10 times your salary by 60 (' + M(s.income * 10) + ' for you). Kids are growing up and costs are high.'; },
      choices: [
        { label: 'Max out your 401(k) and add catch-up contributions', smart: 2, do: function (s) { s.k401 = Math.max(s.k401, 0.15); s.invPct = Math.min(0.75, s.invPct + 0.15); return 'You raised your contribution to 15% and invested more of every surplus dollar.'; }, lesson: 'Your peak earning years are your best chance to catch up. Increase contributions with each raise.' },
        { label: 'Keep doing what you are doing', smart: 1, do: function (s) { return 'You hold steady and hope it is enough.'; }, lesson: 'Staying the course is OK if you are on track. Check your numbers, not just your instincts.' },
        { label: 'Coast: spend more now since you are working hard', smart: 0, do: function (s) { s.lifestyle += 0.12; s.invPct = Math.max(0, s.invPct - 0.2); s.hap += 4; return 'More travel and dining out now, less in the bank for later.'; }, lesson: 'The years before retirement matter the most because your savings are largest. Short-term spending costs a lot of future growth.' }
      ]
    },
    {
      id: 'b12', age: 50, topic: 'Saving', emoji: '🎓', title: 'College bills arrive',
      when: function (s) { return s.kids.length > 0; },
      text: function (s) { var bal = Math.round(s.five29bal); return 'Your oldest is heading to college. The cost is about $45,000 for the first years. ' + (bal > 0 ? 'Your 529 plan has ' + M(bal) + '.' : 'You have no 529 savings.'); },
      choices: [
        { label: 'Use the 529, and the student works and borrows a small amount', smart: 2, do: function (s) { var cost = 45000, use = Math.min(cost, s.five29bal); s.five29bal -= use; var rest = cost - use; var kid = Math.min(rest, 12000); var rem = rest - kid; return 'The 529 covered ' + M(use) + ', your child took ' + M(kid) + ' in loans and worked, and you paid ' + M(rem) + '. ' + (rem > 0 ? LM.spend(s, rem) : ''); }, lesson: 'A 529 plan is a great tool. It is fine for students to share the cost: some skin in the game helps them value their education.' },
        { label: 'Pay everything yourself from retirement savings', smart: 1, do: function (s) { var cost = 45000, use = Math.min(cost, s.five29bal); s.five29bal -= use; var rest = cost - use; var take = Math.min(s.invest, rest); s.invest -= take; return 'You covered it all, taking ' + M(take) + ' from your retirement savings.'; }, lesson: 'Your child can borrow for college. You cannot borrow for retirement. Do not sacrifice your own future to fund theirs.' },
        { label: 'Co-sign large private loans', smart: 0, do: function (s) { LM.borrow(s, 'student', 30000, 0.075, 10); s.studentPay += LM.pmt(30000, 0.075, 10); s.hap -= 3; return 'You co-signed $30,000 of private loans, which are now partly your responsibility.'; }, lesson: 'Co-signing makes you legally responsible for the debt. It can damage your credit and drain your retirement.' }
      ]
    },
    {
      id: 'b13', age: 54, topic: 'Protection', emoji: '📜', title: 'Estate planning',
      text: 'A friend\'s family has been tangled in court for years after he died without a will. A basic estate plan covers a will, beneficiary designations, a power of attorney and a healthcare directive.',
      choices: [
        { label: 'See an attorney and set up the full package ($2,500)', smart: 2, do: function (s) { LM.spend(s, 2500); s.estate = 'full'; return 'Your wishes are legally documented and your loved ones know exactly what to do.'; }, lesson: 'Beneficiary designations override wills, so keep them up to date. A power of attorney and a healthcare directive prevent costly court guardianship.' },
        { label: 'Use an online will for $150', smart: 1, do: function (s) { LM.spend(s, 150); s.estate = 'basic'; return 'A decent start, though it does not cover everything.'; }, lesson: 'Something is better than nothing, but make sure powers of attorney and beneficiaries are covered too.' },
        { label: 'Put it off', smart: 0, do: function (s) { s.estate = 'none'; return 'Nothing changed. Everyone assumed they would know what to do.'; }, lesson: 'Without documents, state law and the courts decide. It is slower, costlier, and rarely what you would have chosen.' }
      ]
    },
    {
      id: 'b14', age: 57, topic: 'Debt & credit', emoji: '🔑', title: 'The mortgage and retirement',
      when: function (s) { return s.debt.mortgage > 0; },
      text: function (s) { return 'You owe ' + M(s.debt.mortgage) + ' on your home. Retirement is getting close. You could pay it down faster, keep your regular payments, or tap your home equity.'; },
      choices: [
        { label: 'Put half of your surplus toward paying it off before retirement', smart: 2, do: function (s) { s.mortExtra = 0.5; return 'You aim for no mortgage in retirement. Lower fixed costs means less money you need to withdraw.'; }, lesson: 'Entering retirement without debt makes your savings last longer. Fixed housing costs are the biggest risk in retirement.' },
        { label: 'Keep the regular payments', smart: 1, do: function (s) { return 'You keep your cash flow flexible and keep investing.'; }, lesson: 'Keeping a low-rate mortgage can be sensible. The right answer depends on your rate and your other goals.' },
        { label: 'Borrow against your home equity for a renovation', smart: 0, do: function (s) { LM.borrow(s, 'mortgage', 60000, 0.07, 15); s.home += 25000; s.hap += 4; return 'A beautiful kitchen, a larger mortgage, and a few more years of payments.'; }, lesson: 'Renovations rarely return all of their cost. Borrowing against your home near retirement adds risk when your income is about to drop.' }
      ]
    },
    {
      id: 'b15', age: 60, topic: 'Retirement', emoji: '🗓️', title: 'When to retire',
      text: function (s) {
        var need = LM.retireNeed(s);
        return 'You are 60. Retiring costs about ' + M(need) + ' a year to live (a bit less than now, plus healthcare). A common guide is that your savings can safely give you about 4% a year. Today your investments and cash total ' + M(s.invest + s.cash) + '. Social Security will help, but you must also bridge the years before it and before Medicare at 65.';
      },
      choices: [62, 65, 67, 70].map(function (ra) {
        return {
          label: function (s) { var yrs = ra - s.age; var proj = (s.invest + s.cash) * Math.pow(1.045, yrs) + LM.savingsRate(s) * yrs; var sustain = proj * (0.04 - (67 - ra) * 0.0007); var need = LM.retireNeed(s) - LM.ssEstimate(s, Math.max(ra, 67)) * 0.9; return 'Retire at ' + ra + (' (your savings could support about ' + M(sustain) + ' a year; you would need about ' + M(Math.max(0, need)) + ' of that from savings)'); },
          smart: function (s) { var yrs = ra - s.age; var proj = (s.invest + s.cash) * Math.pow(1.045, yrs) + LM.savingsRate(s) * yrs; var sustain = proj * (0.04 - (67 - ra) * 0.0007); var need = Math.max(1, LM.retireNeed(s) - LM.ssEstimate(s, Math.max(ra, 67)) * 0.9); var r = sustain / need; return r >= 1 ? 2 : r >= 0.7 ? 1 : 0; },
          do: function (s) { s.retireAge = ra; return ra === 62 ? 'You plan to retire at 62. That is early.' : 'You plan to retire at ' + ra + '.'; },
          lesson: 'Retiring even a few years later helps three ways: more years of savings, fewer years of withdrawals, and a larger Social Security check. Run your numbers before you pick a date.'
        };
      })
    },

    // =========================== RETIREMENT ===========================
    {
      id: 'r1', age: function (s) { return s.retireAge; }, topic: 'Retirement', emoji: '🏖️', title: 'Retirement day',
      onStart: function (s) { s.retired = true; s.invPct = 0; s.extra = 0; s.mortExtra = 0; s.hap += 6; },
      text: function (s) { return 'You retire at ' + s.age + '. Your first big choice is when to claim Social Security. Estimated annual benefit: ' + M(LM.ssEstimate(s, 62)) + ' at 62, ' + M(LM.ssEstimate(s, 67)) + ' at 67, and ' + M(LM.ssEstimate(s, 70)) + ' at 70 (in today\'s dollars). Waiting means drawing on savings in the meantime.'; },
      choices: [
        { label: 'Claim as early as possible', smart: 1, do: function (s) { s.claimAge = Math.max(62, s.age); return 'You start receiving a permanently smaller check at ' + s.claimAge + '.'; }, lesson: 'Claiming at 62 permanently cuts your benefit by roughly 30% compared to full retirement age. It can make sense if you need the money or have health concerns.' },
        { label: 'Wait until 67, full retirement age', smart: 2, do: function (s) { s.claimAge = Math.max(67, s.age); return 'You wait for your full benefit at ' + s.claimAge + '.'; }, lesson: 'Full retirement age gives you 100% of your earned benefit.' },
        { label: 'Delay until 70 for the biggest check', smart: 2, do: function (s) { s.claimAge = Math.max(70, s.age); return 'You bridge the gap from savings and lock in the largest possible benefit at ' + s.claimAge + '.'; }, lesson: 'Each year you wait past full retirement age adds about 8%. Waiting is like buying inflation-adjusted lifetime income at a good price, and it is the best protection against outliving your money.' }
      ]
    },
    {
      id: 'r2', age: function (s) { return s.retireAge; }, topic: 'Investing', emoji: '🧭', title: 'Making your savings last',
      text: 'You now live off your savings. Withdrawing a steady 4% of your balance each year, adjusted for inflation, has historically lasted about 30 years. How should your savings be invested?',
      choices: [
        { label: 'A balanced mix of stocks and bonds, withdraw as needed', smart: 2, do: function (s) { s.strat = 'balanced'; return 'You shift to roughly 60% stocks and 40% bonds. A smoother ride for your savings.'; }, lesson: 'Balanced portfolios reduce the risk of a market crash early in retirement, which hurts the most because you are withdrawing money.' },
        { label: 'Stay 100% in stocks for growth', smart: 1, do: function (s) { s.strat = 'index'; return 'Higher growth potential, with the risk of big swings while you are spending the money.'; }, lesson: 'A bad market in the first years of retirement can permanently damage your plan. Stocks still matter, since retirement can last 30 years.' },
        { label: 'Move everything to cash and CDs to be safe', smart: 0, do: function (s) { s.strat = 'cash'; return 'Your balance will not fall in a crash. It also will not keep up with the cost of living.'; }, lesson: 'Safe is not risk-free: inflation and living a long time are real risks. Moving everything to cash can drain savings faster than you expect.' }
      ]
    },
    {
      id: 'r3', age: 76, topic: 'Protection', emoji: '🏥', title: 'Needing care',
      when: function (s) { return s.retired; },
      text: 'A health event means you need daily help for the next couple of years. Professional care can cost $60,000 or more a year. Medicare does not cover most long-term care.',
      choices: [
        { label: 'Pay for care out of your savings', smart: 1, do: function (s) { return 'You pay the bills yourself. ' + LM.spend(s, 90000, true); }, lesson: 'Long-term care is one of the largest retirement risks. Planning options include savings, long-term care insurance, and family support.' },
        { label: 'Sell the house, downsize and use the equity', smart: 2, do: function (s) { if (s.home > 0) { var eq = s.home - s.debt.mortgage; s.cash += Math.max(0, eq * 0.9); s.debt.mortgage = 0; s.home = 0; s.hap -= 3; return 'You sold, freed up ' + M(Math.max(0, eq * 0.9)) + ' and moved to a smaller, accessible place. ' + LM.spend(s, 90000, true); } return 'You have no home to sell, so you pay from savings. ' + LM.spend(s, 90000, true); }, lesson: 'Home equity can be a retirement asset. Downsizing can fund care and cut upkeep.' },
        { label: 'Combine at-home help and family support', smart: 2, do: function (s) { s.hap += 1; return 'Family pitches in and part-time home help covers the rest. ' + LM.spend(s, 40000, true); }, lesson: 'Mixing care options can cost much less than full-time facilities. Talk through preferences early and write them in a directive.' }
      ]
    },
    {
      id: 'r4', age: 82, topic: 'Retirement', emoji: '💝', title: 'Your legacy',
      when: function (s) { return s.retired; },
      text: function (s) { return 'You have ' + M(LM.netWorth(s)) + ' in total net worth at 82. You think about what you want to leave behind and how to enjoy your later years.'; },
      choices: [
        { label: 'Give some now while you can see it, within what you can afford', smart: 2, do: function (s) { var g = Math.max(0, Math.min(15000, s.cash + s.invest - 100000)); if (g > 0) LM.spend(s, g, true); s.hap += 8; s.gave2 = true; return g > 0 ? 'You gave ' + M(g) + ' to family and a cause you love. Giving felt great.' : 'You cannot spare much, but you share your time and stories.'; }, lesson: 'Giving while alive can be the most rewarding use of money. Only give what your own security can afford.' },
        { label: 'Hold everything for now and plan to leave what remains', smart: 1, do: function (s) { return 'You keep your cushion in case care costs rise.'; }, lesson: 'Keeping a cushion for long life and health costs is reasonable. A clear plan and updated beneficiaries make the transfer simple.' },
        { label: 'Spend freely on experiences while you still can', smart: 1, do: function (s) { LM.spend(s, 12000, true); s.hap += 10; return 'Travel, family dinners and joy: ' + M(12000) + ' well spent.'; }, lesson: 'Money is a tool for a good life. Spending on experiences with people you love is not a waste, as long as you can sustain it.' }
      ]
    }
  ];
};
