// Page definitions. Each page: { path, title, description, body, scripts?, bare? }
// Content is carried over from the original React site (mtw-michaelwolfgang-react).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { esc, pageHead, rootFor, hrefFor } from './layout.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const readJson = (rel) => JSON.parse(readFileSync(join(here, '..', 'data', rel), 'utf8'));
const readContent = (rel) => readFileSync(join(here, 'content', rel), 'utf8');
const jsonForScript = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

const LINKEDIN = 'https://www.linkedin.com/in/michael-wolfgang/';
const GITHUB = 'https://github.com/mikewolfy';
const ATHLINKS = 'https://www.athlinks.com/athletes/109779785';
const PRUDENT = 'https://investing.prudentheed.com/';
const CARMAX = 'https://www.carmax.com';

const ext = (href, label, cls = '') => `<a href="${href}" target="_blank" rel="noopener noreferrer"${cls ? ` class="${cls}"` : ''}>${label}</a>`;
const section = (inner, cls = '') => `<div class="wrap section ${cls}">${inner}</div>`;

export function buildPages({ news = null } = {}) {
  const pages = [];
  // Standard disclaimers appended to the bottom of assessments, calculators and financial pages.
  const FIN_NOTE = '<strong>Educational only.</strong> These tools and this content are on my personal website for general education. They are not financial, tax, legal or investment advice and must not be used for actual financial or retirement planning. Results are simplified estimates based on assumptions that may not fit your situation, and rules, limits and rates change. For real decisions, talk to a qualified, licensed professional.';
  const ENT_NOTE = '<strong>For entertainment only.</strong> This is an informal quiz on my personal website, offered for fun and self-reflection. It is not a validated, clinical or professional assessment, and it should not be used for hiring, medical, career or other real-world decisions.';
  const AIM_NOTE = '<strong>Educational only.</strong> This is an informal self-assessment on my personal website, meant to start conversations about AI adoption. It is not a validated or professional assessment and should not be used for actual organizational planning or decisions.';
  const noteFor = (path) => {
    if (path === 'money' || path.startsWith('money/')) return FIN_NOTE;
    if (['myers-briggs', 'love-languages', 'ocean-test', 'iq-test'].includes(path)) return ENT_NOTE;
    if (path === 'developer/ai-maturity' || path.startsWith('developer/ai-maturity/')) return AIM_NOTE;
    return null;
  };
  const add = (p) => {
    const note = noteFor(p.path);
    if (note) p = { ...p, body: p.body + section(`<aside class="disclaimer" role="note"><p>${note}</p></aside>`, 'disclaimer-wrap') };
    pages.push(p);
  };

  // ==========================================================================
  // Home
  // ==========================================================================
  {
    const root = './';
    const u = (p) => hrefFor(root, p);
    const feature = ({ img, alt, title, body, photo = false, pos = '' }) => `
      <article class="feature">
        <div class="feature-art${photo ? ' photo-art' : ''}"><img src="images/${img}" alt="${esc(alt)}" width="400" height="400" loading="lazy"${pos ? ` style="object-position:${pos}"` : ''}></div>
        <div><h2>${title}</h2>${body}</div>
      </article>`;

    const explore = [
      ['📚', 'Book list', 'What I’ve been reading and listening to, with notes and ratings.', 'booklist'],
      ['💬', 'Quotes', 'A searchable collection of quotes I keep coming back to.', 'quotes'],
      ['🏃', 'Pace calculator', 'Work out the pace you need for your next 5K to marathon.', 'pace-calculator'],
      ['⏳', 'Life timers', 'A little perspective: countdowns to year-end, retirement and beyond.', 'life-timers'],
      ['🧠', 'Personality tests', 'Myers-Briggs and the 5 Love Languages — free and private.', 'myers-briggs'],
      ['🔤', 'Spell Press', 'Six letters, four words, beat the clock. A quick game I built.', 'games/spellpress'],
      ['🚗', 'Lot Boss', 'Start, grow and run a used car business: buy at auction, haggle with customers and build an empire.', 'https://used-cars-game.michaelwolfgang.com/'],
      ['🧩', 'Riddles & puzzles', 'The four-people bridge puzzle and other favorite logic puzzles, with hints and answers.', 'riddles'],
      ['🎈', 'Brain teasers for kids', 'Kid-friendly riddles and thinking puzzles with hints and answers.', 'kids-brain-teasers'],
      ['🧬', 'Big Five (OCEAN) test', 'A 30-statement personality profile across openness, conscientiousness, extraversion, agreeableness and neuroticism.', 'ocean-test'],
      ['🧠', 'IQ-style reasoning test', '20 questions on patterns, logic and spatial reasoning, with explanations.', 'iq-test'],
      ['💰', 'Money & financial health', 'A plain-English guide plus financial health, retirement readiness and financial awareness assessments.', 'money'],
      ['🚀', 'Space Defender', 'An arcade shooter you can play with the keyboard or on your phone.', 'games/space-defender'],
      ['🍳', 'Recipes', 'My favorite recipes, each with short, succinct instructions.', 'recipes'],
      ['💰', 'Money Life game', 'Live a whole life and make the big money decisions along the way.', 'money/life-game'],
      ['🎬', 'Favorite movies', 'The movies I never get tired of, in no particular order.', 'movies'],
      ['📰', 'News briefing', 'Fresh headlines on tech, money, the world and health, with links to the free articles.', 'news'],
      ['🦉', 'Teach365', 'My learning site: Little Learner study guides and quizzes for Virginia SOL grades 3, 5 and 7, plus a free arcade of learning games.', 'https://teach365.org'],
      ['🗺️', 'VA Family Trips', 'Family-friendly things to do around Richmond, across Virginia and in nearby states, with filters, itineraries and a seasonal calendar.', 'https://vatrips.michaelwolfgang.com/'],
    ];

    add({
      path: '',
      title: 'Home',
      description:
        'The personal site of Michael Wolfgang — husband and dad, marathon runner, Tae Kwon Do black belt, lifelong learner, investor and software architect.',
      body: `
<section class="hero">
  <div class="wrap">
    <div>
      <p class="eyebrow">Husband · Dad · Runner · Learner</p>
      <h1>Hi, I’m Michael.</h1>
      <p class="lede">Welcome to my little corner of the web. I’m a husband and dad, a marathon runner, a Tae Kwon Do black belt (right alongside my kids), someone who reads or listens to books when I can, and a big believer in getting a little better every day. By day I’m a software architect at ${ext(CARMAX, 'CarMax')}, helping teams build secure, scalable solutions.</p>
      <div class="hero-actions">
        <a class="btn btn-light" href="${u('about')}">More about me</a>
        <a class="btn btn-outline-light" href="${u('contact')}">Say hello</a>
      </div>
      <div class="hero-stats" aria-label="Highlights">
        <div><strong>20</strong><span>Marathons run</span></div>
        <div><strong>17+</strong><span>Half marathons</span></div>
        <div><strong>3:12</strong><span>Boston-qualifying time</span></div>
        <div><strong>Black belt</strong><span>Tae Kwon Do, as a family</span></div>
      </div>
    </div>
    <div class="hero-art"><img src="images/hero-sunset.jpg" alt="Sunset over the ocean from a quiet beach" width="400" height="400"></div>
  </div>
</section>

<div class="wrap section stack">
  ${feature({
    img: 'family-beach.jpg',
    photo: true,
    alt: 'Two people walking on a beach at sunset',
    title: 'Family first',
    body: `<p>My best days are spent with my beautiful wife and wonderful kids — running outdoors, training together, and enjoying a good movie or book.</p>
      <ul class="links"><li>${ext('https://vatrips.michaelwolfgang.com/', 'Our Richmond &amp; Virginia family trips guide ↗')}</li></ul>`,
  })}
  ${feature({
    img: 'runner-sunset.jpg',
    photo: true,
    alt: 'Silhouette of a runner on a beach against an orange sunset sky',
    pos: '68% 50%',
    title: 'Runner',
    body: `<p>I’m an avid runner, and running has given me some of my favorite memories — including meeting my wife. I have:</p>
      <ul class="checklist">
        <li>Run 20 marathons and over 17 half marathons.</li>
        <li>Met my beautiful wife through running.</li>
        <li>Run 50 miles along the Potomac with my wife.</li>
        <li>Run a marathon with Mickey Mouse in Disney.</li>
        <li>Run a 3:12 marathon to qualify for the Boston marathon (then run the Boston Marathon).</li>
        <li>Run plenty of 5Ks while pushing my kids in their stroller.</li>
        <li>Run a marathon to the top of Pikes Peak during a thunder storm.</li>
        <li>Run in the top 100 finishers of the local 27,000+ Ukrops Monument 10K.</li>
      </ul>
      <ul class="links">
        <li>${ext(ATHLINKS, 'All my races on Athlinks ↗')}</li>
        <li><a href="${u('running-results')}">My race results &amp; PRs →</a></li>
        <li><a href="${u('pace-calculator')}">Pace calculator →</a></li>
      </ul>
      <p class="small muted">Photo: “Lone Runner” by ${ext('https://commons.wikimedia.org/wiki/File:Lone_Runner_(8260256387).jpg', 'Damian Gadal')}, ${ext('https://creativecommons.org/licenses/by/2.0/', 'CC BY 2.0')}.</p>`,
  })}
  ${feature({
    img: 'taekwondo-belt.jpg',
    photo: true,
    alt: 'A black belt tied over a white uniform at a Tae Kwon Do board-breaking demonstration',
    title: 'Tae Kwon Do, as a family',
    body: `<p>Tae Kwon Do has been one of our family’s longest-running commitments. My kids and I have trained together for years, and every one of us has earned a black belt along the way.</p>
      <p>Getting there wasn’t quick or easy — it took years of consistent practice, showing up on the hard days, and pushing through plateaus together. That shared effort is what made it worthwhile: we didn’t just get a belt, we built a habit of discipline and perseverance as a family, and we keep training together to this day.</p>
      <ul class="links">
        <li><a href="${u('tae-kwon-do')}">Tae Kwon Do basics &amp; kids class cheat sheet →</a></li>
      </ul>`,
  })}
  ${feature({
    img: 'reading-library.jpg',
    photo: true,
    alt: 'Library bookshelves under arched windows',
    title: 'Lifelong learner',
    body: `<p>I’m a big believer in constant improvement. Learning is a habit that pays exponential dividends over time. The older I get, the less free time I seem to have, so I read or listen to books when I can, and I’m always curating the books, podcasts and articles that make the most of it — from leadership and psychology to a good Jack Reacher or Thursday Murder Club story.</p>
      <ul class="links">
        <li><a href="${u('booklist')}">My book list →</a></li>
        <li><a href="${u('quotes')}">Favorite quotes →</a></li>
        <li><a href="${u('developer/podcasts')}">Podcasts I listen to →</a></li>
        <li>${ext('https://teach365.org', 'Teach365, my learning site ↗')}</li>
      </ul>`,
  })}
  ${feature({
    img: 'investing-charts.jpg',
    photo: true,
    alt: 'Financial charts on a trading screen',
    title: 'Personal finance and investing',
    body: `<p>Personal finance is an important part of any adult’s life, especially for those of us with kids and families depending on us. The basics are pretty simple, but not very well understood — we spend more time researching our next TV than our investment options.</p>
      <h3>3 major keys to individual investing success</h3>
      <ol><li>Minimize costs (taxes and fees)</li><li>Minimize risk through diversification</li><li>Eliminate emotion by automating investing and rebalancing</li></ol>
      <p>I share more on my little investing site: ${ext(PRUDENT, 'prudentheed.com ↗')}</p>
      <ul class="links">
        <li><a href="${u('money')}">Financial health guide &amp; assessments →</a></li>
        <li><a href="${u('money/retirement-readiness')}">Retirement readiness check →</a></li>
        <li><a href="${u('money/life-game')}">Money Life game: practice the big decisions →</a></li>
      </ul>`,
  })}
  ${feature({
    img: 'cloud-datacenter.jpg',
    photo: true,
    alt: 'Aerial view of a cloud data center',
    title: 'What I do for work',
    body: `<p>Professionally, I’m an experienced software architect at ${ext(CARMAX, 'CarMax')}. I partner with teams across a Fortune 200 technology organization to design scalable solutions that keep our customers secure while delivering exceptional experiences. Part of the fun is that there’s always room to keep improving and learning (like life).</p>
      <ul class="links">
        <li><a href="${u('developer')}">Work &amp; tech corner →</a></li>
        <li>${ext('https://ai.michaelwolfgang.com/', 'MTW AI: guides &amp; tools ↗')}</li>
        <li>${ext(LINKEDIN, 'LinkedIn ↗')}</li>
      </ul>`,
  })}
</div>

<div class="wrap section tight" style="padding-top:0">
  <h2>Just for fun</h2>
  <div class="grid cols-3" style="margin-top:1.25rem">
    ${explore
      .map(
        ([icon, t, d, p]) => {
          const isExt = /^https?:/.test(p);
          return `<a class="card card-link" href="${isExt ? p : u(p)}"${isExt ? ' target="_blank" rel="noopener noreferrer"' : ''}><div class="card-icon" aria-hidden="true">${icon}</div><h3>${t}</h3><p>${d}</p><span class="more">${isExt ? 'Visit ↗' : 'Open →'}</span></a>`;
        }
      )
      .join('\n    ')}
  </div>
</div>`,
    });
  }

  // ==========================================================================
  // About / Contact / Links
  // ==========================================================================
  add({
    path: 'about',
    title: 'About',
    description: 'About Michael Wolfgang — husband and father, marathon runner, Tae Kwon Do black belt, lifelong learner and software architect.',
    body:
      pageHead({ eyebrow: 'About', title: 'About me', lede: 'Husband, dad, runner, and lifelong learner.' }) +
      section(`
      <div class="stack" style="max-width:860px">
        <div class="card">
          <div>
            <h2 class="card-title">Hi, I’m Michael</h2>
            <p>I’m a husband and father, a Tae Kwon Do black belt and an avid runner. My best days are spent with my beautiful wife and wonderful kids, running outdoors, and enjoying a good movie or book.</p>
            <p>I regularly listen to podcasts, read or listen to books when I can, and try to stay curious about self improvement, personal finance and whatever I’m learning next.</p>
          </div>
        </div>
        <div class="card">
          <h2 class="card-title">Tae Kwon Do, as a family</h2>
          <p>Tae Kwon Do has been one of our family’s longest-running commitments. My kids and I have trained together for years, and every one of us has earned a black belt along the way.</p>
          <p>Getting there wasn’t quick or easy — it took years of consistent practice, showing up on the hard days, and pushing through plateaus together. That shared effort is what made it worthwhile: we didn’t just get a belt, we built a habit of discipline and perseverance as a family, and we keep training together to this day.</p>
        </div>
        <div class="card">
          <h2 class="card-title">Running</h2>
          <p>Twenty marathons, more than seventeen half marathons, a Boston qualifier, a thunderstorm run to the top of Pikes Peak — and I met my wife through running. You can find all of my races on ${ext(ATHLINKS, 'Athlinks')}.</p>
        </div>
        <div class="card">
          <h2 class="card-title">Work</h2>
          <p>By day I’m an experienced software architect at ${ext(CARMAX, 'CarMax')}, working with teams across a Fortune 200 technology organization to build scalable solutions that keep our customers secure while delivering exceptional experiences. If that’s your thing too, take a look at my <a href="../developer/">work &amp; tech corner</a>.</p>
        </div>
      </div>`),
  });

  add({
    path: 'contact',
    title: 'Contact',
    description: 'Get in touch with Michael Wolfgang on LinkedIn or GitHub.',
    body:
      pageHead({ eyebrow: 'Contact', title: 'Let’s connect', lede: 'Feel free to reach out through any of the following channels.' }) +
      section(`
      <div class="grid cols-3">
        <div class="card contact-card"><div class="card-icon" aria-hidden="true">💼</div><div><h3>LinkedIn</h3>${ext(LINKEDIN, 'linkedin.com/in/michael-wolfgang')}</div></div>
        <div class="card contact-card"><div class="card-icon" aria-hidden="true">💻</div><div><h3>GitHub</h3>${ext(GITHUB, 'github.com/mikewolfy')}</div></div>
        <div class="card contact-card"><div class="card-icon" aria-hidden="true">🏃</div><div><h3>Running profile</h3>${ext(ATHLINKS, 'Athlinks profile')}</div></div>
      </div>`),
  });

  add({
    path: 'links',
    title: 'Useful Links',
    description: 'Quick access to Michael Wolfgang’s professional profiles and personal projects.',
    body:
      pageHead({ eyebrow: 'Links', title: 'Useful links', lede: 'Quick access to my professional profiles and projects.' }) +
      section(`
      <div class="grid cols-2">
        <div class="card"><h2 class="card-title">Professional</h2><ul class="link-list">
          <li>${ext(LINKEDIN, 'LinkedIn Profile', 'ext')}</li>
          <li>${ext(GITHUB, 'GitHub Profile', 'ext')}</li>
          <li>${ext(CARMAX, 'CarMax', 'ext')}</li>
        </ul></div>
        <div class="card"><h2 class="card-title">Personal projects</h2><ul class="link-list">
          <li>${ext(PRUDENT, 'Prudent Heed — Investing Site', 'ext')}</li>
          <li>${ext(ATHLINKS, 'Running Profile (Athlinks)', 'ext')}</li>
        </ul></div>
      </div>`),
  });

  // ==========================================================================
  // Developer hub
  // ==========================================================================
  {
    const root = rootFor('developer');
    const u = (p) => hrefFor(root, p);
    const card = (icon, title, desc, path) =>
      `<a class="card card-link" href="${u(path)}"><div class="card-icon" aria-hidden="true">${icon}</div><h3>${title}</h3><p>${desc}</p><span class="more">Open →</span></a>`;
    add({
      path: 'developer',
      title: 'Work & Tech',
      description: 'Developer resources from Michael Wolfgang: interview questions, podcasts, learning resources, JWT and RSA tools, and technical docs.',
      body:
        pageHead({ eyebrow: 'Work & Tech', title: 'Work & tech corner', lede: 'Software is how I spend my workdays. Here are the learning resources, practice questions, and handy tools from my work in cloud and identity.' }) +
        section(`
        <h2>Learn &amp; practice</h2>
        <div class="grid cols-3" style="margin:1rem 0 2.5rem">
          ${card('❓', 'Interview Questions', 'Solution architect interview questions on CIAM, Azure, AI, teamwork and delivery.', 'developer/interview-questions')}
          ${card('🎧', 'Podcasts', 'The podcasts I listen to during my commute and on runs.', 'developer/podcasts')}
          ${card('📈', 'AI Maturity Assessments', 'Score your own or your software team’s AI maturity, see your level, and get tips, tools and next steps.', 'developer/ai-maturity')}
          ${card('🔗', 'Resources', 'Helpful learning resources for Azure, .NET and software engineering.', 'developer/resources')}
          <a class="card card-link" href="https://ai.michaelwolfgang.com/" target="_blank" rel="noopener noreferrer"><div class="card-icon" aria-hidden="true">🤖</div><h3>MTW AI</h3><p>My companion site: guides, a prompt library and free tools for using AI at home and at work.</p><span class="more">Visit ↗</span></a>
        </div>
        <h2>Tools</h2>
        <div class="grid cols-3" style="margin:1rem 0 2.5rem">
          ${card('🪪', 'JWT Decoder', 'Decode and inspect JSON Web Tokens entirely in your browser.', 'developer/jwt-decoder')}
          ${card('✍️', 'RSA Signature Validator', 'Verify RSA-signed strings using a public key and the Web Crypto API.', 'developer/rsa-validator')}
        </div>
        <h2>Technical docs</h2>
        <div class="grid cols-3" style="margin:1rem 0 0">
          ${card('🔐', 'Scopes &amp; Claims', 'How OAuth 2.0 scopes and JWT claims work together to protect backend APIs.', 'tech-docs/scopes-and-claims')}
          ${card('🪙', 'CIAM Resources', 'Blogs, communities and learning paths for customer identity.', 'tech-docs/ciam-resources')}
        </div>`),
    });
  }

  // ==========================================================================
  // Interview questions
  // ==========================================================================
  {
    const root = rootFor('developer/interview-questions');
    const ps = [
      ['How would you define and drive a CIAM target architecture across a large enterprise with multiple product teams and legacy identity stacks?', 'Start with business outcomes and risk posture, then define a reference architecture and capability roadmap. Use architecture decision records, platform standards, and phased migration patterns that let teams deliver incrementally while converging on shared CIAM services.'],
      ['Describe a time you had to build consensus across security, product, and engineering teams that had conflicting CIAM priorities.', 'I align stakeholders on measurable outcomes first, such as fraud reduction, conversion, and compliance timelines. Then I facilitate trade-off decisions with transparent options, documented risks, and clear ownership so disagreement turns into an executable plan.'],
      ['How do you balance customer experience and security in CIAM, especially around MFA, step-up authentication, and account recovery?', 'I use risk-based authentication and journey-level telemetry to apply stronger controls only when needed. The goal is to reduce friction for low-risk users while protecting high-risk events with adaptive controls and resilient recovery mechanisms.'],
      ['What is your approach to delivering value through other teams rather than building everything directly yourself?', 'I treat CIAM as a platform product: publish standards, reference implementations, and reusable integration patterns. I focus on enablement, governance, and KPIs so product teams can move faster with consistency instead of waiting on a central team bottleneck.'],
      ['How would you modernize identity in an organization where multiple business units own different customer directories and login experiences?', 'I begin with identity domain mapping and data governance, then establish federation and profile-linking strategies before full consolidation. I prioritize high-impact journeys first and use coexistence patterns to reduce migration risk while improving customer continuity.'],
      ['How do you measure whether a CIAM transformation is succeeding at enterprise scale?', 'I track a balanced scorecard: authentication success rate, latency, account takeover incidents, onboarding time for teams, and release frequency. Success means better security and reliability while business teams ship faster and customer conversion improves.'],
      ['When performance or reliability issues appear in identity flows, how do you lead the response across multiple teams?', 'I establish shared incident command, define clear service ownership boundaries, and drive root-cause analysis across identity, app, and infrastructure layers. Then I convert lessons learned into architectural guardrails, SLOs, and automated regression checks.'],
    ];
    const N = {
      ciam: [
        ['How do you decide whether to buy, build, or extend a CIAM platform such as Microsoft Entra External ID, Okta, Auth0, or Ping?', 'I start with capabilities and constraints rather than vendors: journeys to support, scale, regulatory needs, integration with legacy systems, and the cost of ownership over several years. I score the options against weighted criteria with the business and security teams, run a time-boxed proof of concept on the hardest journeys, and document the decision, the trade-offs, and the exit strategy in an architecture decision record.'],
        ['How do you design authentication for customer-facing web, mobile, and API workloads using OpenID Connect and OAuth 2.0?', 'Use the authorization code flow with PKCE for apps, short-lived access tokens scoped to specific APIs, and refresh tokens only where the client can protect them. Keep authentication (who the user is, via the ID token) separate from authorization (what a client may do, via scopes and claims), and validate issuer, audience, and signature at every API. My <a href="../../tech-docs/scopes-and-claims/">scopes & claims guide</a> walks through the model.', true],
        ps[0],
        ps[2],
        ['How do you approach account recovery and passkey or passwordless adoption without increasing account takeover risk?', 'Recovery is usually the weakest link, so I design it with the same rigor as sign-in: verify through multiple signals, add friction and notifications for high-risk changes, and avoid knowledge-based fallbacks where possible. I introduce passkeys as an opt-in, low-friction upgrade first, measure completion and support-call rates, and retire weaker factors as adoption grows.'],
        ps[4],
        ['How do you handle consent, privacy, and customer data in an identity platform?', 'I treat the identity platform as a system of record for a small, well-governed set of attributes: collect only what the journey needs, store consent with a timestamp and purpose, and make export and deletion requests automatable. I partner with legal and privacy early so regulations such as GDPR and CCPA shape the data model and retention rules instead of being retrofitted.'],
      ],
      azure: [
        ['Walk me through designing a highly available, multi-region API on Azure.', 'I start from the recovery objectives (RTO and RPO) and the availability the business actually needs. Then I use Azure Front Door or Traffic Manager for global routing, zone-redundant compute (App Service, Container Apps, or AKS) in two regions, and API Management as the front door. Data uses geo-replication (for example Cosmos DB multi-region writes or SQL failover groups). Health probes, automated failover, and regular failure drills prove it works.'],
        ['How do you secure workloads on Azure by default?', 'Layered controls: managed identities instead of stored credentials, secrets and keys in Key Vault, private endpoints and network segmentation, least-privilege RBAC, and Azure Policy to enforce the baseline everywhere. Defender for Cloud and logging to a central workspace give continuous assessment, and the controls are packaged in templates so teams get them without extra effort.'],
        ['How do you choose between App Service, Azure Functions, Container Apps, and AKS?', 'I match the platform to the team and the workload. App Service or Functions for straightforward APIs and event-driven work, Container Apps when teams need containers without cluster operations, and AKS only when we need its control and have the skills to run it. I weigh operational burden, scaling pattern, cost, and portability, and prefer the simplest option that meets the requirements.'],
        ['How do you build resilient integrations between services and with legacy systems?', 'Prefer asynchronous messaging (Service Bus, Event Grid) where it fits, and design consumers to be idempotent. Apply timeouts, retries with backoff, circuit breakers, and dead-letter queues, and put an anti-corruption layer between new services and legacy models. I confirm the behavior with failure testing rather than assuming it.'],
        ['How do you provide observability for distributed identity and API flows?', 'Standardize on correlation IDs and structured logs flowing to Application Insights and Log Analytics, define SLIs and SLOs for key journeys such as sign-in success and latency, and build Workbooks and alerts around them. In past work, bringing identity logs into shared dashboards let teams see authentication health end to end.'],
        ['How do you keep cloud cost and governance under control across many teams?', 'Provide landing zones with guardrails (policy, tagging, budgets, and alerts) so teams move fast inside safe boundaries. I review architectures against the Azure Well-Architected Framework, make cost a visible design quality alongside reliability and security, and revisit sizing with real usage data.'],
      ],
      ai: [
        ['Where does AI add real value in an enterprise or CIAM setting, and where would you be cautious?', 'It adds value in fraud and risk signals, support and knowledge assistance, document and data processing, and developer productivity. I am cautious about letting a probabilistic model be the sole decision-maker for security-critical actions such as granting access. In those cases AI informs a decision that deterministic controls and humans still own.'],
        ['How would you architect a secure retrieval-augmented generation (RAG) solution on Azure?', 'Azure OpenAI or Foundry models behind private networking, Azure AI Search for retrieval, and managed identities for service-to-service access. The key design point is security trimming: retrieval must respect the signed-in user\'s permissions so the model never sees data the user could not access directly. Add content filtering, logging, and an evaluation set to track quality.'],
        ['How do you manage risks such as prompt injection, data leakage, and hallucination?', 'Treat model input and output as untrusted: validate and constrain outputs, separate instructions from data, limit what tools and data the model can reach, and use content safety filters. For high-impact actions require human approval, and test with adversarial red-team prompts before release.'],
        ['How should identity and access work for AI agents that call tools and APIs?', 'Give agents their own identities with least-privilege, narrowly scoped, short-lived credentials, and use delegated (on-behalf-of) flows so actions run with the user\'s rights rather than a broad service account. Audit every tool call, and require step-up approval for sensitive operations.'],
        ['How do you evaluate and monitor an AI feature in production?', 'Build an evaluation set from real scenarios before launch and track quality, safety, latency, and cost afterward. Collect user feedback, watch for drift when models or data change, and gate model or prompt changes behind the same testing and rollout discipline as code.'],
        ['How do you align leaders and teams on AI adoption without chasing hype?', 'Start with a specific business problem and a measurable outcome, run a small pilot with clear success criteria, and establish lightweight governance for responsible use, data handling, and review. Sharing results openly, including what did not work, builds trust and focuses investment.'],
      ],
      alignment: [
        ps[1],
        ['How do you influence and lead when you do not manage the people or teams involved?', 'I earn influence through clarity and credibility: a shared goal, a well-reasoned proposal, and a record of helping teams succeed. I listen first to understand each team\'s constraints and incentives, find the benefit for them, and make the right path the easy one with templates, examples, and support.'],
        ps[3],
        ['What do you do when a team disagrees with your proposed architecture?', 'I treat the disagreement as information. I ask what concern is behind it, test my assumptions against theirs, and use data, a prototype, or a small experiment when opinions conflict. If a better idea emerges I adopt it; if not, we agree on the decision and the reasons, then commit together.'],
        ['How do you communicate the same architecture to executives and to engineers?', 'Executives need outcomes, risk, cost, and timeline, so I lead with the problem and the business impact and keep the detail one level down. Engineers need constraints, interfaces, and the reasoning behind the design. I keep a single source of truth, such as diagrams and decision records, and tailor the story to each audience.'],
        ['How do you build the capability of the teams around you?', 'I pair on designs, run short reviews and brown-bag sessions, and share reference implementations and playbooks. The goal is for teams to own their solutions and make good decisions without me, which scales far better than being the bottleneck.'],
      ],
      decisions: [
        ['How do you analyze a vague or ambiguous problem before proposing a solution?', 'I clarify the outcome and who is affected, list constraints and quality attributes such as security, scale, and cost, and gather data on how the current system behaves. I then frame two or three viable options with their trade-offs rather than jumping to the first idea.'],
        ['Walk me through how you make and document a significant architecture decision.', 'I define the decision and its drivers, compare realistic options against agreed criteria, and consult the people affected. I record the outcome in an architecture decision record covering context, options, decision, and consequences, and I note whether it is easy or hard to reverse so the right level of rigor is applied.'],
        ['How do you decide when you have incomplete information or limited time?', 'I separate decisions that are easy to reverse from those that are not. For reversible ones I move quickly with the best available information and a way to learn from the result. For hard-to-reverse ones I invest in a spike or proof of concept to remove the biggest unknowns first.'],
        ['How do you balance technical debt against delivering new features?', 'I make the debt visible and tie it to business impact, such as slower delivery, incidents, or security exposure. Then I negotiate a sustainable allocation, address the debt that blocks priorities first, and avoid big-bang rewrites in favor of incremental improvements.'],
        ['How do you identify and manage architectural and security risk?', 'I use threat modeling early, keep a visible risk register with owners and mitigations, and validate the riskiest assumptions with prototypes and load or failure tests. Risks are reviewed regularly with stakeholders so surprises are rare.'],
        ['How do you know afterward whether a decision was the right one?', 'I define success measures up front, such as reliability, performance, cost, or delivery speed, and review them after release. When results differ from expectations, I share what we learned and adjust, so the decision history improves the next ones.'],
      ],
      execution: [
        ['How do you turn an architecture into a delivery plan that several teams can execute?', 'I break the solution into thin vertical slices, starting with a walking skeleton that proves the riskiest integrations end to end. I map dependencies between teams, agree on contracts and interfaces early, and define milestones with measurable outcomes so progress is visible.'],
        ps[5],
        ['How do you ensure consistent quality across many teams and services?', 'Shared standards and automation: contract and integration tests that run on every build, a common definition of done, and a maturity model that rates services on reliability, security, and supportability so gaps are visible. Quality is built into the pipeline instead of inspected at the end.'],
        ps[6],
        ['What do you do when a critical project is slipping?', 'First get an honest picture of scope, progress, and blockers. Then work with the team and sponsors on options: reduce scope, re-sequence work, add help, or adjust the date. I communicate early and plainly, remove obstacles, and focus the team on the most valuable outcome.'],
        ['How do you roll out a major change or migration safely?', 'Incrementally: feature flags, canary or percentage-based releases, parallel runs where possible, and a tested rollback plan. I watch agreed health metrics during each stage and keep stakeholders informed so any problem is caught while its impact is still small.'],
      ],
    };
    const groups = [
      ['ciam', 'CIAM & Identity', N.ciam],
      ['azure', 'Azure & Cloud', N.azure],
      ['ai', 'AI', N.ai],
      ['alignment', 'Teamwork & Alignment', N.alignment],
      ['decisions', 'Analysis & Decisions', N.decisions],
      ['execution', 'Execution & Delivery', N.execution],
    ];
    const list = (qs) =>
      qs
        .map(
          ([q, a, html], i) => `<details class="qa"><summary><span class="num">${i + 1}</span><span>${esc(q)}</span></summary>
        <div class="answer${a ? '' : ' empty'}"><p>${a ? (html ? a : esc(a)) : 'No answer written yet.'}</p></div></details>`
        )
        .join('\n');
    const panel = (id, qs, i) => `<div data-panel="${id}" role="tabpanel" aria-labelledby="tab-${id}"${i === 0 ? '' : ' hidden'}>${list(qs)}</div>`;
    add({
      path: 'developer/interview-questions',
      title: 'Interview Questions',
      description: 'Practice solution architect interview questions on CIAM, Azure, AI, teamwork, decision making and delivery, with concise answers.',
      scripts: ['interview.js'],
      body:
        pageHead({
          eyebrow: 'Work & Tech',
          title: 'Interview questions',
          lede: 'Practice solution architect interview questions on CIAM, Azure and AI, plus the teamwork, analysis, decision-making and execution skills it takes to gain alignment and deliver quality solutions. Tap a question to reveal the answer.',
          crumbs: [{ label: 'Work & Tech', href: hrefFor(root, 'developer') }, { label: 'Interview Questions' }],
        }) +
        section(`
        <div class="tabs" role="tablist" aria-label="Question category">
          ${groups.map(([id, label, qs], i) => `<button class="tab" role="tab" id="tab-${id}" data-tab="${id}" aria-selected="${i === 0}">${label} <span class="muted">(${qs.length})</span></button>`).join('\n          ')}
        </div>
        ${groups.map(([id, , qs], i) => panel(id, qs, i)).join('\n        ')}
        <noscript><style>[data-panel][hidden]{display:block!important}</style></noscript>`),
    });
  }

  // ==========================================================================
  // Podcasts
  // ==========================================================================
  {
    const root = rootFor('developer/podcasts');
    const podcasts = [
      ['Lex Fridman Podcast', 'Conversations about AI, science, and technology', 'lexfridman.jpg'],
      ['Freakonomics Radio', 'Discover the hidden side of everything', 'freakenomics-radio-podcast.jpeg'],
      ['The Knowledge Project', 'Master the best of what other people have figured out', 'knowledge-project-podcast.png'],
      ['Marketplace', 'Make sense of today’s business and economy', 'marketplace-podcast.jpg'],
      ['The Indicator', 'Quick daily stories about the economy from Planet Money', 'the-indicator.jpg'],
      ['Lenny’s Podcast', 'Interviews on product, career and growth', 'lennys-podcast.jpg'],
      ['Up First', 'NPR’s morning news podcast', 'upfirst.jpg'],
      ['Darknet Diaries', 'True stories from the dark side of the Internet', 'darknet-diaries.jpg'],
      ['.NET Rocks', 'The internet audio talk show for .NET developers', 'dotnetrocks.jpg'],
    ];
    add({
      path: 'developer/podcasts',
      title: 'Favorite Podcasts',
      description: 'The podcasts Michael Wolfgang listens to during his commute and runs — tech, business, ideas and news.',
      body:
        pageHead({
          eyebrow: 'Listening',
          title: 'Favorite podcasts',
          lede: 'Podcasts I listen to during my commute and on runs.',
          
        }) +
        section(`<div class="grid cols-3">${podcasts
          .map(
            ([n, d, img]) => `<article class="card podcast"><div class="img-wrap"><img src="${root}images/${img}" alt="${esc(n)}" width="400" height="190" loading="lazy"></div><div class="body"><h3>${esc(n)}</h3><p>${esc(d)}</p></div></article>`
          )
          .join('\n')}</div>`),
    });
  }

  // ==========================================================================
  // Resources
  // ==========================================================================
  {
    const root = rootFor('developer/resources');
    const groups = [
      ['Azure resources', [['Microsoft Azure Documentation', 'https://docs.microsoft.com/en-us/azure/'], ['Azure Blog', 'https://azure.microsoft.com/en-us/blog/'], ['Microsoft Learn', 'https://learn.microsoft.com/en-us/training/']]],
      ['.NET resources', [['.NET Documentation', 'https://docs.microsoft.com/en-us/dotnet/'], ['Learn .NET', 'https://dotnet.microsoft.com/en-us/learn'], ['.NET on GitHub', 'https://github.com/dotnet']]],
      ['Software engineering', [['Martin Fowler’s Blog', 'https://martinfowler.com/'], ['Stack Overflow', 'https://stackoverflow.com/'], ['GitHub', 'https://github.com/']]],
    ];
    add({
      path: 'developer/resources',
      title: 'Developer Resources',
      description: 'Essential learning resources for Azure, .NET and software engineering.',
      body:
        pageHead({
          eyebrow: 'Work & Tech',
          title: 'Developer resources',
          lede: 'Essential learning resources for Azure, .NET, and software engineering.',
          crumbs: [{ label: 'Work & Tech', href: hrefFor(root, 'developer') }, { label: 'Resources' }],
        }) +
        section(`<div class="grid cols-3">${groups
          .map(([t, items]) => `<div class="card"><h2 class="card-title">${t}</h2><ul class="link-list">${items.map(([l, h]) => `<li>${ext(h, l, 'ext')}</li>`).join('')}</ul></div>`)
          .join('')}</div>`),
    });
  }

  // ==========================================================================
  // CIAM resources
  // ==========================================================================
  {
    const root = rootFor('tech-docs/ciam-resources');
    const groups = [
      ['Blogs and industry updates', [
        ['Microsoft Entra Blog', 'https://techcommunity.microsoft.com/t5/microsoft-entra-blog/bg-p/Identity', 'Official updates on identity security, governance, and new Entra capabilities.'],
        ['Okta Developer and Product Blog', 'https://www.okta.com/blog/', 'CIAM patterns, passkeys, lifecycle practices, and product announcements.'],
        ['Ping Identity Blog', 'https://www.pingidentity.com/en/resources/blog.html', 'Architectural guidance, Zero Trust topics, and CIAM strategy perspectives.'],
        ['Auth0 Blog', 'https://auth0.com/blog/', 'Developer-focused articles on OAuth, OIDC, and secure customer identity design.'],
      ]],
      ['Practitioner communities and standards', [
        ['IDPro', 'https://idpro.org/', 'Professional association for IAM practitioners with community discussions and practical guidance.'],
        ['OpenID Foundation', 'https://openid.net/', 'Specifications and working groups for OIDC, shared signals, and identity interoperability.'],
        ['IETF OAuth Working Group', 'https://www.ietf.org/', 'Current and emerging RFCs relevant to OAuth 2.1, token security, and modern auth flows.'],
        ['FIDO Alliance', 'https://fidoalliance.org/', 'Passkey and phishing-resistant authentication standards and adoption resources.'],
      ]],
      ['Training and skill development', [
        ['Microsoft Learn: Entra Training', 'https://learn.microsoft.com/en-us/training/browse/?products=entra', 'Role-based learning paths and hands-on modules across identity and access scenarios.'],
        ['IDPro CIDPRO Certification', 'https://idpro.org/cidpro/', 'Vendor-neutral credential focused on modern IAM and CIAM practitioner competencies.'],
        ['SANS Security Courses', 'https://www.sans.org/cyber-security-courses/', 'Deep security engineering content helpful for strengthening identity threat defenses.'],
        ['Pluralsight: Identity and Security Courses', 'https://www.pluralsight.com/browse/software-development/software-security', 'Practical courses for engineering teams building secure authentication and authorization flows.'],
      ]],
    ];
    add({
      path: 'tech-docs/ciam-resources',
      title: 'CIAM Technical Resources',
      description: 'Blogs, practitioner communities and learning paths to stay current on customer identity and access management (CIAM).',
      body:
        pageHead({
          eyebrow: 'Technical docs',
          title: 'CIAM technical resources',
          lede: 'Blogs, practitioner communities, and learning paths to stay current on customer identity trends.',
          crumbs: [{ label: 'Work & Tech', href: hrefFor(root, 'developer') }, { label: 'CIAM Resources' }],
        }) +
        section(`<div class="stack" style="max-width:860px">${groups
          .map(([t, items]) => `<div class="card"><h2 class="card-title">${t}</h2><ul class="link-list">${items.map(([l, h, d]) => `<li>${ext(h, l, 'ext')}<p>${d}</p></li>`).join('')}</ul></div>`)
          .join('')}</div>`),
    });
  }

  // ==========================================================================
  // Scopes & Claims (long-form doc)
  // ==========================================================================
  {
    const root = rootFor('tech-docs/scopes-and-claims');
    add({
      path: 'tech-docs/scopes-and-claims',
      title: 'Securing APIs with Scopes & Claims',
      description: 'A practical guide to how OAuth 2.0 scopes and JWT claims work together to protect backend APIs: authorization flows, token validation and enforcement patterns.',
      body:
        pageHead({
          eyebrow: 'Technical docs',
          title: 'Securing APIs with scopes & claims',
          lede: 'A practical guide to how OAuth 2.0 scopes and JWT claims work together to protect backend APIs — covering authorization flows, token validation, and enforcement patterns.',
          crumbs: [{ label: 'Work & Tech', href: hrefFor(root, 'developer') }, { label: 'Scopes & Claims' }],
        }) + section(`<div style="max-width:880px">${readContent('scopes-and-claims.html')}
        <p class="muted small">Tip: paste a token into the <a href="${hrefFor(root, 'developer/jwt-decoder')}">JWT Decoder</a> to inspect the claims described above.</p></div>`),
    });
  }

  // ==========================================================================
  // JWT decoder
  // ==========================================================================
  {
    const root = rootFor('developer/jwt-decoder');
    add({
      path: 'developer/jwt-decoder',
      title: 'JWT Decoder',
      description: 'Decode and inspect JSON Web Tokens (JWT) locally in your browser. Nothing is sent to a server.',
      scripts: ['jwt.js'],
      body:
        pageHead({
          eyebrow: 'Developer tool',
          title: 'JWT decoder',
          lede: 'Decode and inspect JSON Web Tokens. Everything happens locally in your browser — the token is never sent anywhere.',
          crumbs: [{ label: 'Work & Tech', href: hrefFor(root, 'developer') }, { label: 'JWT Decoder' }],
        }) +
        section(`
      <div class="stack">
        <div class="card">
          <label for="jwt-input">Paste your JWT here</label>
          <textarea id="jwt-input" rows="6" spellcheck="false" autocomplete="off" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"></textarea>
          <div class="btn-row" style="margin-top:.8rem">
            <button class="btn btn-ghost btn-sm" type="button" id="jwt-sample">Load sample token</button>
            <button class="btn btn-ghost btn-sm" type="button" id="jwt-clear" hidden>Clear</button>
          </div>
        </div>
        <div id="jwt-output" aria-live="polite"></div>
        <div class="card prose">
          <h2 class="card-title">About JWT tokens</h2>
          <p>A JSON Web Token (JWT) is an open standard (RFC 7519) that defines a compact and self-contained way for securely transmitting information between parties as a JSON object.</p>
          <p><strong>Structure:</strong> A JWT consists of three parts separated by dots (.):</p>
          <ul>
            <li><strong>Header:</strong> Contains the token type (JWT) and signing algorithm</li>
            <li><strong>Payload:</strong> Contains the claims (statements about an entity and additional data)</li>
            <li><strong>Signature:</strong> Used to verify the sender and ensure the message wasn’t changed</li>
          </ul>
          <p><strong>Security note:</strong> This decoder only decodes the JWT locally in your browser. The token is never sent to any server. However, be cautious about pasting sensitive tokens into any online tool. For a deeper look at how claims are used, read <a href="${hrefFor(root, 'tech-docs/scopes-and-claims')}">Scopes &amp; Claims</a>.</p>
        </div>
      </div>`),
    });
  }

  // ==========================================================================
  // RSA validator
  // ==========================================================================
  {
    const root = rootFor('developer/rsa-validator');
    add({
      path: 'developer/rsa-validator',
      title: 'RSA Signature Validator',
      description: 'Verify RSA-signed strings with a PEM public key, entirely in your browser using the Web Crypto API.',
      scripts: ['rsa.js'],
      body:
        pageHead({
          eyebrow: 'Developer tool',
          title: 'RSA signature validator',
          lede: 'Verify RSA-signed strings using a public key. Verification runs locally with the Web Crypto API — your data and keys never leave your device.',
          crumbs: [{ label: 'Work & Tech', href: hrefFor(root, 'developer') }, { label: 'RSA Validator' }],
        }) +
        section(`
      <div class="stack">
        <div class="card">
          <div class="field" style="max-width:260px"><label for="algorithm">Hash algorithm</label>
            <select id="algorithm"><option value="SHA-256">SHA-256</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option><option value="SHA-1">SHA-1 (deprecated)</option></select></div>
          <div class="field"><label for="original-data">Original data</label><textarea id="original-data" rows="4" placeholder="Enter the original message that was signed…"></textarea></div>
          <div class="field"><label for="signature">Signature (Base64)</label><textarea id="signature" rows="4" placeholder="Enter the base64 encoded signature…"></textarea></div>
          <div class="field"><label for="public-key">Public key (PEM format)</label><textarea id="public-key" rows="8" placeholder="-----BEGIN PUBLIC KEY-----&#10;Your public key here…&#10;-----END PUBLIC KEY-----"></textarea></div>
          <div class="btn-row">
            <button class="btn" type="button" id="verify">Verify signature</button>
            <button class="btn btn-ghost" type="button" id="example">Generate working example</button>
            <button class="btn btn-ghost" type="button" id="clear">Clear all</button>
          </div>
          <div id="rsa-result" aria-live="polite"></div>
        </div>

        <div class="card prose">
          <h2 class="card-title">About RSA signature verification</h2>
          <p>RSA signature verification is a cryptographic process that confirms the authenticity and integrity of a message using asymmetric cryptography.</p>
          <div class="info-grid">
            <div><h3>How it works</h3><ul>
              <li><strong>Signing:</strong> The sender uses their private key to create a digital signature of the data</li>
              <li><strong>Verification:</strong> Anyone can use the sender’s public key to verify the signature</li>
              <li><strong>Algorithm:</strong> Uses RSASSA-PKCS1-v1_5 with various hash functions (SHA-256, SHA-384, SHA-512)</li></ul></div>
            <div><h3>Input requirements</h3><ul>
              <li><strong>Original data:</strong> The exact message that was signed (must match exactly)</li>
              <li><strong>Signature:</strong> Base64 encoded signature string</li>
              <li><strong>Public key:</strong> PEM format public key</li></ul></div>
            <div><h3>Common use cases</h3><ul>
              <li>Verifying API responses and webhooks</li>
              <li>Authenticating software updates and downloads</li>
              <li>Validating document signatures</li>
              <li>Ensuring message integrity in secure communications</li></ul></div>
          </div>
          <p><strong>Tip:</strong> The original data must match exactly (including whitespace, line breaks, etc.) for the signature verification to succeed.</p>
        </div>

        <div class="card">
          <h2 class="card-title">Example public key format</h2>
          <pre class="out">-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAu1SU1LfVLPHCozMxH2Mo
4lgOEePzNm0tRgeLezV6ffAt0gunVTLw7onLRnrq0/IzW7yWR7QkrmBL7jTKEn5u
+qKhbwKfBstIs+bMY2Zkp18gnTxKLxoS2tFczGkPLPgizskuemMghRniWaoLcyeh
kd3qqGElvW/VDL5AaWTg0nLVkjRo9z+40RQzuVaE8AkAFmxZzow3x+VJYKdjykkJ
0iT9wCS0DRTXu269V264Vf/3jvredZiKRkgwlL9xNAwxXFg0x/XFw005UWVRIkdg
cKWTjpBP2dPwVZ4WWC+9aGVd+Gyn1o0CLelf4rEjGoXbAAEgAqeGUxrcIlbjXfbc
mwIDAQAB
-----END PUBLIC KEY-----</pre>
        </div>
      </div>`),
    });
  }

  // ==========================================================================
  // Quizzes
  // ==========================================================================
  {
    const mb = readJson('myers-briggs.json');
    add({
      path: 'myers-briggs',
      title: 'Myers-Briggs Personality Test',
      description: 'Discover your Myers-Briggs personality type in 32 questions, with strengths, career paths and a guide to all 16 types.',
      scripts: ['quiz.js', 'myers-briggs.js'],
      body:
        pageHead({ eyebrow: 'Quiz', title: 'Myers-Briggs personality test', lede: 'Discover your personality type in 32 questions. Your answers stay in this browser — nothing is uploaded.' }) +
        section(`<div id="quiz"><noscript><div class="notice error">This quiz needs JavaScript enabled.</div></noscript></div>
        <script type="application/json" id="quiz-data">${jsonForScript(mb)}</script>`),
    });

    const ll = readJson('love-languages.json');
    add({
      path: 'love-languages',
      title: 'The 5 Love Languages Test',
      description: 'Discover how you prefer to give and receive love with a 30-question love languages quiz.',
      scripts: ['quiz.js', 'love-languages.js'],
      body:
        pageHead({ eyebrow: 'Quiz', title: 'The 5 love languages test', lede: 'Discover how you prefer to give and receive love. Your answers stay in this browser — nothing is uploaded.' }) +
        section(`<div id="quiz"><noscript><div class="notice error">This quiz needs JavaScript enabled.</div></noscript></div>
        <script type="application/json" id="quiz-data">${jsonForScript(ll)}</script>`),
    });
  }

  // ==========================================================================
  // Life timers & pace calculator
  // ==========================================================================
  add({
    path: 'life-timers',
    title: 'Life Timers',
    description: 'Live countdowns to the end of the year, your retirement date and an assumed life expectancy.',
    scripts: ['timers.js'],
    body:
      pageHead({ eyebrow: 'Tool', title: 'Life timers', lede: 'Live countdowns to the end of the year, your retirement, and the end of an assumed lifespan. A little perspective on the time we have.' }) +
      section(`
      <div class="stack">
        <div class="card">
          <div class="form-row" style="max-width:560px">
            <div><label for="dob">Date of birth</label><input id="dob" type="date"></div>
            <div><label for="retirement-age">Retirement age</label><input id="retirement-age" type="number" min="1" max="120" value="67"></div>
          </div>
          <p class="muted small" style="margin:1rem 0 0">Your values are saved only in this browser so they persist between visits. The end-of-life timer assumes a life expectancy of 85 years.</p>
        </div>
        <div id="timers" class="stack"></div>
      </div>`),
  });

  add({
    path: 'pace-calculator',
    title: 'Running Pace Calculator',
    description: 'Enter a target finish time for a 5K, 10K, half marathon or marathon to see the pace per mile or kilometre you need to hold.',
    scripts: ['pace.js'],
    body:
      pageHead({ eyebrow: 'Tool', title: 'Running pace calculator', lede: 'Enter a target finish time for a race distance to see the pace per mile you need to hold.' }) +
      section(`<div id="pace-grid" class="grid cols-2"></div>
      <div class="center" style="margin-top:1.5rem"><button id="pace-clear" class="btn btn-ghost" type="button" hidden>Clear all</button></div>
      <noscript><div class="notice error">This calculator needs JavaScript enabled.</div></noscript>`),
  });




  // ==========================================================================
  // Riddles & puzzles
  // ==========================================================================
  {
    const logic = [
      {
        id: 'bridge', level: 'Classic', title: 'Four people on a bridge',
        prompt: 'Four people need to cross a rickety bridge at night with one flashlight. The bridge holds only two people at a time, and anyone crossing must carry the flashlight. They walk at different speeds: <strong>1, 2, 5 and 10 minutes</strong> to cross. A pair moves at the slower person’s pace. The bridge collapses in <strong>17 minutes</strong>. Can they all get across?',
        hint: 'The fastest walker will have to make several trips back with the flashlight. Think about who should cross together so the two slowest people only cross once.',
        answer: '<strong>Yes, in exactly 17 minutes.</strong><br>1. The 1 and 2 minute walkers cross (2 min).<br>2. The 1 minute walker returns with the flashlight (1 min).<br>3. The 5 and 10 minute walkers cross together (10 min).<br>4. The 2 minute walker returns with the flashlight (2 min).<br>5. The 1 and 2 minute walkers cross again (2 min).<br>Total: 2 + 1 + 10 + 2 + 2 = <strong>17</strong>.<br>The tempting plan, where the fastest walker escorts everyone across, takes 19 minutes. The trick is to send the two slowest together so their times overlap.',
      },
      {
        id: 'ropes', level: 'Medium', title: 'Two burning ropes',
        prompt: 'You have two ropes and a lighter. Each rope takes exactly <strong>1 hour</strong> to burn from one end to the other, but they burn unevenly (half the rope does not necessarily take half an hour). How do you measure exactly <strong>45 minutes</strong>?',
        hint: 'A rope lit at both ends burns in half the time, no matter how unevenly it burns.',
        answer: 'Light rope A at <em>both</em> ends and rope B at <em>one</em> end at the same moment. Rope A burns out in 30 minutes. At that instant, light the other end of rope B. Its remaining half hour of burning now takes 15 minutes, so when B finishes, <strong>45 minutes</strong> have passed.',
      },
      {
        id: 'hourglass', level: 'Medium', title: 'Two hourglasses',
        prompt: 'You have a <strong>4-minute</strong> hourglass and a <strong>7-minute</strong> hourglass. How can you time exactly <strong>9 minutes</strong>?',
        hint: 'Start both together and flip each one the moment it runs out. Pay attention to how much sand is left in the other one.',
        answer: 'Start both hourglasses at 0:00.<br>At 4:00 the 4-minute glass runs out, so flip it again.<br>At 7:00 the 7-minute glass runs out, so flip it again.<br>At 8:00 the 4-minute glass runs out again. The 7-minute glass has been running for 1 minute, so flip it. The 1 minute of sand on the bottom now falls back, and it finishes at <strong>9:00</strong>.',
      },
      {
        id: 'wolf', level: 'Classic', title: 'Wolf, goat and cabbage',
        prompt: 'A farmer must take a wolf, a goat and a cabbage across a river in a boat that holds only the farmer and <strong>one</strong> item. If left alone together, the wolf will eat the goat, and the goat will eat the cabbage. How does everyone get across safely?',
        hint: 'The goat is the problem item. It cannot be left with either of the others, so it may need to make a return trip.',
        answer: '1. Take the <strong>goat</strong> across.<br>2. Return alone.<br>3. Take the <strong>wolf</strong> across.<br>4. Bring the <strong>goat back</strong>.<br>5. Take the <strong>cabbage</strong> across.<br>6. Return alone.<br>7. Take the <strong>goat</strong> across again.<br>That is 7 crossings, and nothing is ever left in a bad pairing.',
      },
      {
        id: 'knights', level: 'Hard', title: 'Three knights and three bandits',
        prompt: 'Three knights and three bandits must cross a river in a boat that holds <strong>two</strong>. If bandits ever outnumber the knights on a bank (with at least one knight there), the knights are robbed. At least one person must row each trip. How do they all cross?',
        hint: 'Do not try to move the knights first. Start by moving bandits, and use trips that bring someone back so neither bank is ever lopsided.',
        answer: 'It takes 11 crossings. L means the starting bank and R the far bank.<br>1. Two bandits cross (L: 3K, 1B).<br>2. One bandit returns (L: 3K, 2B).<br>3. Two bandits cross (L: 3K).<br>4. One bandit returns (L: 3K, 1B).<br>5. Two knights cross (L: 1K, 1B).<br>6. A knight and a bandit return (L: 2K, 2B).<br>7. Two knights cross (L: 2B).<br>8. One bandit returns (L: 3B).<br>9. Two bandits cross (L: 1B).<br>10. One bandit returns (L: 2B).<br>11. Two bandits cross. Everyone is across.',
      },
      {
        id: 'jugs', level: 'Medium', title: 'Measure four gallons',
        prompt: 'You have a <strong>3-gallon</strong> jug and a <strong>5-gallon</strong> jug, and a tap with unlimited water. How do you measure exactly <strong>4 gallons</strong>?',
        hint: 'Pour from one jug to the other, and notice what is left behind when the small jug is full.',
        answer: '1. Fill the 5-gallon jug.<br>2. Pour from it into the 3-gallon jug (5 now holds 2).<br>3. Empty the 3-gallon jug.<br>4. Pour the 2 gallons into the 3-gallon jug.<br>5. Fill the 5-gallon jug again.<br>6. Top off the 3-gallon jug, which takes 1 gallon. The 5-gallon jug now holds exactly <strong>4 gallons</strong>.',
      },
      {
        id: 'switches', level: 'Medium', title: 'Three switches and a bulb',
        prompt: 'Three switches outside a closed room control three bulbs inside. You may flip the switches as much as you like, but you may enter the room <strong>only once</strong>. How can you tell which switch controls which bulb?',
        hint: 'Light bulbs give off more than light.',
        answer: 'Turn switch 1 on and wait several minutes. Turn it off, then turn switch 2 on, and go into the room. The bulb that is <strong>lit</strong> belongs to switch 2. The bulb that is <strong>off but warm</strong> belongs to switch 1. The bulb that is <strong>off and cold</strong> belongs to switch 3.',
      },
      {
        id: 'balls', level: 'Medium', title: 'The heavy ball',
        prompt: 'Nine balls look identical, but one is slightly heavier. You have a balance scale and may use it only <strong>twice</strong>. How do you find the heavy ball?',
        hint: 'Split the balls into groups of three, not into halves.',
        answer: 'Weigh 3 balls against 3 balls. If they balance, the heavy ball is in the 3 you did not weigh. Otherwise it is in the heavier group. Either way you now have 3 suspects. Weigh 1 against 1. If one side is heavier, that is the ball. If they balance, the ball you left out is the heavy one.',
      },
      {
        id: 'guards', level: 'Classic', title: 'Two guards, two doors',
        prompt: 'Two doors, one to freedom and one to doom, are each guarded by a guard. One always tells the truth and the other always lies. You do not know which is which. You may ask <strong>one question</strong> to <strong>one guard</strong>. What do you ask?',
        hint: 'Make both kinds of guard give you the same kind of wrong answer.',
        answer: 'Ask either guard: <em>“If I asked the other guard which door leads to freedom, which door would he point to?”</em> The truth-teller honestly reports the liar’s false answer, and the liar lies about the truth-teller’s true answer. Either way, you hear the door that leads to doom, so you take the <strong>other door</strong>.',
      },
      {
        id: 'monty', level: 'Mind-bender', title: 'The three doors',
        prompt: 'You are on a game show with three doors. Behind one is a car, behind the other two are goats. You pick a door. The host, who knows where the car is, opens a different door and shows a goat. He then offers you the chance to switch to the remaining closed door. Should you switch?',
        hint: 'Your first pick had a 1 in 3 chance of being right. Does the host opening a door change that?',
        answer: '<strong>Yes, switch.</strong> Your first pick is right 1/3 of the time and wrong 2/3 of the time. When it is wrong, the host is forced to reveal the only other goat, so the door left is the car. Switching therefore wins whenever your first pick was wrong, which is <strong>2/3</strong> of the time.',
      },
      {
        id: 'cheryl', level: 'Hard', title: 'Cheryl’s birthday',
        prompt: 'Albert and Bernard just met Cheryl. She gives them a list of ten possible dates for her birthday: <strong>May 15, May 16, May 19, June 17, June 18, July 14, July 16, August 14, August 15, August 17</strong>. She whispers the <em>month</em> to Albert and the <em>day</em> to Bernard. Albert says: “I don’t know when Cheryl’s birthday is, but I know that Bernard doesn’t know either.” Bernard says: “At first I didn’t know when Cheryl’s birthday is, but now I do.” Albert says: “Then I also know when her birthday is.” When is Cheryl’s birthday?',
        hint: 'Start with Albert’s first sentence. Which days appear on only one date? If Albert is sure Bernard does not know, which months can Albert not be holding?',
        answer: '<strong>July 16.</strong><br>1. The days 18 and 19 each appear only once (June 18 and May 19). If Bernard had one of those, he would know the date. Albert is <em>sure</em> Bernard does not know, so Albert’s month cannot be May or June. That leaves July and August.<br>2. Remaining dates: July 14, July 16, August 14, August 15, August 17. Bernard now knows, so his day must be unique among these. The 14th appears twice, so it is 15, 16 or 17.<br>3. That leaves August 15, July 16 and August 17. Albert now knows too, so his month has just one option left: July, which means <strong>July 16</strong>.',
      },
      {
        id: 'hats', level: 'Hard', title: 'Ten prisoners and the hats',
        prompt: 'Ten prisoners stand in a line, all facing the same way, so each can see the hats of everyone <em>in front</em> of them but not their own or those behind. Each wears a hat that is randomly black or white. Starting from the back, each prisoner must call out the color of their own hat, and everyone can hear the calls. A wrong guess is bad news, a right one means freedom. They can agree on a plan beforehand. What plan saves the most prisoners?',
        hint: 'The person at the back can see nine hats. They cannot be sure of their own, but what they say can carry information for everybody else. Think about odd and even.',
        answer: 'The plan saves at least <strong>9 of 10</strong>, and the person at the back has a 50% chance too.<br>1. The prisoner at the back counts the black hats she sees. She says “black” if that number is <strong>even</strong> and “white” if it is <strong>odd</strong>. This is her only information, so she may be wrong.<br>2. Everyone now knows the parity (odd or even) of black hats in front of her.<br>3. The next prisoner counts the black hats he sees. If the parity matches what she announced, his own hat must be white. If it does not match, his hat must be black. He calls it out and is always right.<br>4. Each later prisoner does the same, but also counts the black hats called out behind them that were correct. They compare parity again, and each one is always right.',
      },
      {
        id: 'pirates', level: 'Mind-bender', title: 'Five pirates and 100 coins',
        prompt: 'Five pirates, ranked from A (most senior) to E, must split <strong>100 gold coins</strong>. The most senior pirate proposes a split, and all pirates vote, including the proposer. If at least <strong>half</strong> vote yes, the split happens. Otherwise the proposer is thrown overboard and the next most senior pirate proposes. Every pirate is perfectly logical, wants to survive, then wants as much gold as possible, and prefers throwing someone overboard when it makes no difference to their gold. What does A propose?',
        hint: 'Work backwards. Imagine only D and E are left, then add C, then B.',
        answer: '<strong>A keeps 98, B gets 0, C gets 1, D gets 0, E gets 1.</strong><br>With only D and E left, D keeps all 100: his own vote is half, which is enough.<br>With C, D and E, C needs two votes. E gets 0 if C fails, so C offers E 1 coin: C 99, D 0, E 1.<br>With B, C, D and E, B needs two votes. D gets 0 if B fails, so B offers D 1 coin: B 99, C 0, D 1, E 0.<br>With all five, A needs three votes. C and E would get 0 if A fails, so A offers each of them 1 coin: <strong>A 98, B 0, C 1, D 0, E 1</strong>. C, E and A vote yes.',
      },
      {
        id: 'doors', level: 'Medium', title: 'One hundred doors',
        prompt: 'A hallway has <strong>100 closed doors</strong>, numbered 1 to 100. A hundred people walk down it one at a time. The first person opens every door. The second person changes the state of every <strong>2nd</strong> door (opening it if it is closed, closing it if it is open). The third changes every <strong>3rd</strong> door, and so on, until the 100th person changes only door 100. Which doors are open at the end?',
        hint: 'A door is changed once for every number that divides evenly into its number. When is that count odd?',
        answer: '<strong>Doors 1, 4, 9, 16, 25, 36, 49, 64, 81 and 100: the perfect squares.</strong> Door n is changed once for each of its divisors. Divisors usually come in pairs (for 12: 1 and 12, 2 and 6, 3 and 4), so most doors are changed an even number of times and end closed. A perfect square has one divisor paired with itself (for 36, the 6), so it has an odd number of divisors and ends open. That makes ten open doors.',
      },
      {
        id: 'bee', level: 'Medium', title: 'The bee and the trains',
        prompt: 'Two trains are <strong>60 miles</strong> apart on the same track, heading toward each other, each at <strong>30 mph</strong>. A bee starts at one train and flies at <strong>60 mph</strong> to the other, then turns around and flies back, and keeps going back and forth until the trains meet. How far does the bee fly in total?',
        hint: 'You do not need to add up the back-and-forth trips. How long until the trains meet?',
        answer: '<strong>60 miles.</strong> The trains close at 30 + 30 = 60 mph over a 60 mile gap, so they meet in exactly 1 hour. The bee flies the whole time at 60 mph, so it covers 60 miles. Adding up the shrinking trips works too, but only if you sum an infinite series.',
      },
      {
        id: 'knaves', level: 'Medium', title: 'Knights and knaves',
        prompt: 'On an island, <strong>knights always tell the truth</strong> and <strong>knaves always lie</strong>. You meet three islanders. <strong>A</strong> says: “B is a knave.” <strong>B</strong> says: “A and C are the same type.” <strong>C</strong> says: “A is a knave.” Who is a knight and who is a knave?',
        hint: 'Try assuming A is a knight and follow the consequences. If that works, check whether the other possibility also could.',
        answer: '<strong>A is a knight. B and C are knaves.</strong><br>Suppose A is a knight. Then A’s statement is true, so B is a knave. B lies, so A and C are <em>not</em> the same type, which makes C a knave. C says “A is a knave,” which is false, so C really is lying. Everything fits.<br>Now suppose A is a knave. Then B is a knight (A’s statement is false). B’s statement says A and C are the same type, so C is a knave. But C says “A is a knave,” which would be true, and a knave cannot say something true. That is a contradiction, so A must be the knight.',
      },
      {
        id: 'houses', level: 'Medium', title: 'Three houses in a row',
        prompt: 'Three houses stand in a row, left to right. They are <strong>red, green and blue</strong>, and Ana, Bo and Cy each live in a different one. Each person keeps a different pet: a <strong>cat, a dog and a bird</strong>. Clues: (1) Ana lives directly to the left of the green house. (2) The dog lives in the red house. (3) Bo lives in the middle house. (4) The cat lives somewhere to the left of the blue house. Who owns the bird, and which color is each person’s house?',
        hint: 'Clues 1 and 3 together place two of the three people. Then use the green house.',
        answer: '<strong>Cy owns the bird.</strong> Ana lives in the red house with the dog, Bo lives in the green house with the cat, and Cy lives in the blue house with the bird.<br>Ana is left of the green house and Bo is in the middle, so Ana is in house 1, Bo in house 2 (the green house) and Cy in house 3. The cat must be left of the blue house, so the blue house is house 3, which leaves red for house 1. The dog lives in the red house (house 1), the cat is in house 2, and the bird is in house 3.',
      },
      {
        id: 'lily', level: 'Easy', title: 'The lily pond',
        prompt: 'Lily pads on a pond double in area every day. They would cover the whole pond in <strong>48 days</strong>. On which day is the pond half covered?',
        hint: 'Work backwards from the last day.',
        answer: '<strong>Day 47.</strong> If the pads double each day, they cover half the pond one day before they cover all of it.',
      },
      {
        id: 'handshakes', level: 'Easy', title: 'Ten handshakes',
        prompt: 'At a meeting, <strong>10 people</strong> each shake hands exactly once with every other person. How many handshakes happen?',
        hint: 'Each person shakes 9 hands, but be careful about counting each handshake twice.',
        answer: '<strong>45.</strong> Each of the 10 people shakes 9 hands, giving 10 × 9 = 90, but every handshake involves two people, so it was counted twice. 90 ÷ 2 = 45. The same idea gives n × (n − 1) ÷ 2 for any group.',
      },
      {
        id: 'monk', level: 'Mind-bender', title: 'The monk on the mountain',
        prompt: 'A monk leaves the bottom of a mountain at <strong>6 a.m.</strong> and walks up a single winding path to the top, arriving at <strong>6 p.m.</strong>, with irregular stops and different speeds along the way. He sleeps at the top. The next morning at <strong>6 a.m.</strong> he walks back down the same path and reaches the bottom at <strong>6 p.m.</strong>, again at varying speeds. Must there be a spot on the path where he is at exactly the same time of day on both days?',
        hint: 'Imagine two monks making the two trips on the same day instead of two different days.',
        answer: '<strong>Yes, always.</strong> Picture two monks: one walking up and one walking down on the <em>same</em> day, starting at 6 a.m. One begins at the bottom, the other at the top, and they are on the same path, so they must pass each other somewhere. At that moment they are at the same spot at the same time of day. Since the two trips on separate days would trace exactly the same positions at the same times of day, the one monk has a spot he passes at the same time on both days.',
      },
    ];
    const quick = [
      ['You are racing and you pass the person in second place. What place are you in?', 'Second place. You took the second-place runner’s spot.'],
      ['A farmer has 17 sheep. All but 9 run away. How many are left?', 'Nine.'],
      ['Looking at a portrait, a man says: “Brothers and sisters I have none, but that man’s father is my father’s son.” Whose portrait is it?', 'His son’s. “My father’s son” is the speaker himself, so the man in the portrait is the speaker’s son.'],
      ['A man lives on the 10th floor. Every day he takes the elevator down to the ground floor. Coming home, he takes it to the 7th floor and walks up the rest, unless it is raining. Why?', 'He is too short to reach the button for the 10th floor, except that he can press it with his umbrella on rainy days.'],
      ['What has keys but cannot open locks?', 'A piano (or a keyboard).'],
      ['The more of me you take, the more you leave behind. What am I?', 'Footsteps.'],
      ['I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?', 'An echo.'],
      ['What gets wetter the more it dries?', 'A towel.'],
      ['How many months of the year have 28 days?', 'All twelve. Every month has at least 28 days.'],
      ['What can travel around the world while staying in a corner?', 'A stamp.'],
    ];
    const chip = (l) => `<span class="chip">${l}</span>`;
    const puzzle = (z, i) => `<article class="card puzzle" id="${z.id}">
      <div class="puzzle-head"><h3 class="card-title">${i + 1}. ${z.title}</h3>${chip(z.level)}</div>
      <p>${z.prompt}</p>
      <details class="qa"><summary><span class="num" aria-hidden="true">💡</span><span>Hint</span></summary><div class="answer"><p>${z.hint}</p></div></details>
      <details class="qa"><summary><span class="num" aria-hidden="true">✅</span><span>Answer</span></summary><div class="answer"><p>${z.answer}</p></div></details>
    </article>`;
    add({
      path: 'riddles',
      title: 'Riddles & Logic Puzzles',
      description: 'Classic logic puzzles and riddles, including the four-people bridge crossing puzzle, with hints and answers.',
      body:
        pageHead({
          eyebrow: 'Brain teasers',
          title: 'Riddles & logic puzzles',
          lede: 'My favorite puzzles, starting with the four people crossing a bridge before it collapses. Try each one first, then open the hint, and finally the answer.',
        }) +
        section(`<div class="stack">
        <p class="muted">Jump to: ${logic.map((z) => `<a href="#${z.id}">${z.title}</a>`).join(' · ')} · <a href="#quick">Quick riddles</a></p>
        <section><h2>Logic puzzles</h2><div class="stack">${logic.map(puzzle).join('\n')}</div></section>
        <section id="quick"><h2>Quick riddles</h2>
        ${quick
          .map(
            ([q, a], i) => `<details class="qa"><summary><span class="num">${i + 1}</span><span>${q}</span></summary><div class="answer"><p>${a}</p></div></details>`
          )
          .join('\n')}
        </section></div>`),
    });
  }

  // ==========================================================================
  // Brain teasers for kids
  // ==========================================================================
  {
    const warm = [
      ['What has hands but cannot clap?', 'A clock.'],
      ['What has legs but cannot walk?', 'A table (or a chair).'],
      ['What can you catch but never throw?', 'A cold.'],
      ['What goes up but never comes back down?', 'Your age.'],
      ['What has an eye but cannot see?', 'A needle.'],
      ['What has teeth but cannot bite?', 'A comb.'],
      ['What building has the most stories?', 'A library.'],
      ['I am tall when I am young and short when I am old. What am I?', 'A candle.'],
      ['What begins with T, ends with T, and has T inside it?', 'A teapot.'],
      ['Which is heavier: a pound of feathers or a pound of bricks?', 'Neither. They both weigh one pound.'],
      ['What has a thumb and four fingers but is not alive?', 'A glove.'],
      ['What runs all day but never gets anywhere?', 'Water in a river (or a clock’s second hand).'],
    ];
    const teasers = [
      {
        id: 'cookies', level: 'Easy', title: 'The cookie plate',
        prompt: 'There are 5 cookies on a plate and you take away 3. How many cookies do <em>you</em> have?',
        hint: 'Read the question carefully. Who is it asking about?',
        answer: '<strong>3.</strong> The question asks how many <em>you</em> have, and you took 3 cookies.',
      },
      {
        id: 'rooster', level: 'Easy', title: 'The rooster’s egg',
        prompt: 'A rooster lays an egg on top of a pointed roof. Which way does the egg roll?',
        hint: 'Think about who lays eggs.',
        answer: 'Roosters do not lay eggs. Hens do, so there is no egg to roll!',
      },
      {
        id: 'maya', level: 'Easy', title: 'Four children',
        prompt: 'Maya’s mom has four children. The first is named April, the second is May, and the third is June. What is the name of the fourth child?',
        hint: 'Read the first sentence again: whose children are they?',
        answer: '<strong>Maya.</strong> They are Maya’s mom’s children, so Maya is one of the four.',
      },
      {
        id: 'sequence', level: 'Medium', title: 'What number comes next?',
        prompt: 'Look at this pattern: <strong>1, 1, 2, 3, 5, 8, ?</strong> What number comes next?',
        hint: 'Look at how 2, 3 and 5 relate to the numbers before them.',
        answer: '<strong>13.</strong> Each number is the two numbers before it added together: 5 + 8 = 13. This is called the Fibonacci sequence, and it shows up in sunflowers and seashells.',
      },
      {
        id: 'socks', level: 'Medium', title: 'Socks in the dark',
        prompt: 'A drawer holds 10 red socks and 10 blue socks, all mixed up. The lights are off and you cannot see. How many socks must you pull out to be <em>sure</em> you have a matching pair?',
        hint: 'What is the worst luck you could have after two socks?',
        answer: '<strong>3.</strong> The first two socks might be one red and one blue. The third sock must match one of them, because there are only two colors.',
      },
      {
        id: 'cats', level: 'Medium', title: 'Cats and mice',
        prompt: 'Three cats catch three mice in three minutes. At the same speed, how many cats does it take to catch 100 mice in 100 minutes?',
        hint: 'How many mice does one cat catch in three minutes?',
        answer: '<strong>3 cats.</strong> Each cat catches one mouse every three minutes. In 100 minutes, each cat catches 100 ÷ 3 mice, so three cats catch 100 mice together.',
      },
      {
        id: 'pancakes', level: 'Medium', title: 'Three pancakes',
        prompt: 'Two dads and two sons shared pancakes. Each of them ate exactly one pancake, and only <strong>three</strong> pancakes were eaten. How is that possible?',
        hint: 'Could one person be both a dad and a son?',
        answer: 'There were only <strong>three people</strong>: a grandfather, his son, and his grandson. The middle one is a dad <em>and</em> a son, so that counts as two dads and two sons.',
      },
      {
        id: 'ball', level: 'Tricky', title: 'The pencil and the eraser',
        prompt: 'A pencil and an eraser cost $1.10 together. The pencil costs $1.00 more than the eraser. How much does the eraser cost?',
        hint: 'It is not 10 cents. Try 10 cents and check that the pencil costs exactly $1.00 more.',
        answer: '<strong>5 cents.</strong> If the eraser is 5¢, the pencil is $1.05, which is exactly $1.00 more, and together they cost $1.10. With a 10¢ eraser the pencil would be $1.10 and the total $1.20.',
      },
      {
        id: 'clock', level: 'Tricky', title: 'The striking clock',
        prompt: 'A clock takes 6 seconds to strike 6 o’clock. How long does it take to strike 12 o’clock?',
        hint: 'Count the pauses between the strikes, not the strikes.',
        answer: '<strong>13.2 seconds.</strong> Six strikes have 5 pauses, so each pause is 6 ÷ 5 = 1.2 seconds. Twelve strikes have 11 pauses, and 11 × 1.2 = 13.2 seconds.',
      },
      {
        id: 'boxes', level: 'Tricky', title: 'The mislabeled fruit boxes',
        prompt: 'Three boxes are labeled <strong>Apples</strong>, <strong>Oranges</strong>, and <strong>Apples &amp; Oranges</strong>. Every label is wrong. You may take out one piece of fruit from one box, without looking inside. How do you fix all three labels?',
        hint: 'Since every label is wrong, one box tells you the most. Which one?',
        answer: 'Pick from the box labeled <strong>Apples &amp; Oranges</strong>. Its label is wrong, so it holds only one kind of fruit. Say you pull out an apple: that box is Apples. The box labeled Oranges cannot be oranges, and apples are taken, so it holds the mix. The last box is Oranges. If you pull out an orange, swap the roles of apples and oranges.',
      },
    ];
    const chip = (l) => `<span class="chip">${l}</span>`;
    const puzzle = (z, i) => `<article class="card puzzle" id="${z.id}">
      <div class="puzzle-head"><h3 class="card-title">${i + 1}. ${z.title}</h3>${chip(z.level)}</div>
      <p>${z.prompt}</p>
      <details class="qa"><summary><span class="num" aria-hidden="true">💡</span><span>Hint</span></summary><div class="answer"><p>${z.hint}</p></div></details>
      <details class="qa"><summary><span class="num" aria-hidden="true">✅</span><span>Answer</span></summary><div class="answer"><p>${z.answer}</p></div></details>
    </article>`;
    add({
      path: 'kids-brain-teasers',
      title: 'Brain Teasers for Kids',
      description: 'Fun riddles and brain teasers for kids, with hints and answers, from easy warm-ups to tricky thinkers.',
      body:
        pageHead({
          eyebrow: 'For kids',
          title: 'Brain teasers for kids',
          lede: 'Riddles and puzzles that are fun to solve together. Start with the warm-ups, then try the thinkers. Try each one first, then open the hint, and last the answer.',
        }) +
        section(`<div class="stack">
        <p class="muted">Jump to: <a href="#warmups">Warm-up riddles</a> · <a href="#thinkers">Thinking puzzles</a> · <a href="#together">Solving together</a> · <a href="../riddles/">Harder puzzles for grown-ups</a></p>
        <section id="warmups"><h2>Warm-up riddles</h2>
        ${warm
          .map(
            ([q, a], i) => `<details class="qa"><summary><span class="num">${i + 1}</span><span>${q}</span></summary><div class="answer"><p>${a}</p></div></details>`
          )
          .join('\n')}
        </section>
        <section id="thinkers"><h2>Thinking puzzles</h2><div class="stack">${teasers.map(puzzle).join('\n')}</div></section>
        <section id="together"><h2>Solving together</h2>
        <div class="card"><ul class="checklist">
          <li>Let kids guess out loud first. A wrong guess is part of the fun.</li>
          <li>Open the hint before the answer, and ask “why?” after each answer.</li>
          <li>Have them make up a riddle of their own and try it on a friend.</li>
        </ul></div></section></div>`),
    });
  }

  // ==========================================================================
  // Favorite movies (data/movies.json): an unranked poster wall
  // ==========================================================================
  {
    const root = rootFor('movies');
    const movies = readJson('movies.json').movies;
    add({
      path: 'movies',
      title: 'Favorite Movies',
      description: 'Michael Wolfgang’s favorite movies, in no particular order.',
      body:
        pageHead({
          eyebrow: 'Watching',
          title: 'Favorite movies',
          lede: 'The movies I never get tired of, in no particular order.',
        }) +
        section(`<div class="movie-grid">${movies
          .map(
            (m) => `<figure class="movie"><div class="movie-poster"><img src="${root}${esc(m.image)}" alt="${esc(m.title)} poster" width="200" height="300" loading="lazy"></div><figcaption><strong>${esc(m.title)}</strong><span class="muted">${esc(String(m.year))}</span></figcaption></figure>`
          )
          .join('')}</div>`),
    });
  }

  // ==========================================================================
  // Recipes (data/recipes.json): index + one short page per recipe
  // ==========================================================================
  {
    const recipes = readJson('recipes.json');
    add({
      path: 'recipes',
      title: 'Recipes',
      description: 'My favorite recipes, each with a short page of succinct instructions.',
      body:
        pageHead({
          eyebrow: 'In the kitchen',
          title: 'Favorite recipes',
          lede: 'The recipes I come back to, trimmed down to the essentials. Each one has its own short page.',
        }) +
        section(`<div class="recipe-grid">${recipes
          .map(
            (r) => `<a class="card recipe-card" href="${esc(r.slug)}/"><span class="recipe-emoji" aria-hidden="true">${r.emoji || '🍽️'}</span><h3 class="card-title">${esc(r.title)}</h3><p>${esc(r.summary)}</p><p class="muted">${esc(r.time)} · View recipe →</p></a>`
          )
          .join('')}</div>`),
    });
    for (const r of recipes) {
      add({
        path: `recipes/${r.slug}`,
        title: r.title,
        description: r.summary,
        body:
          pageHead({
            eyebrow: 'Recipe',
            title: r.title,
            lede: r.summary,
            crumbs: [{ label: 'Recipes', href: hrefFor(rootFor(`recipes/${r.slug}`), 'recipes') }, { label: r.title }],
          }) +
          section(`<div class="recipe">
          <p class="recipe-meta"><span class="chip">⏱ ${esc(r.time)}</span> <span class="chip">🍽 ${esc(r.servings)}</span></p>
          <div class="card"><h2>Ingredients</h2><ul class="checklist">${r.ingredients.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>
          <div class="card"><h2>Instructions</h2><ol class="recipe-steps">${r.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
          ${r.notes?.length ? `<div class="card"><h2>Notes</h2><ul>${r.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
          <p class="muted">${r.sourceUrl ? `Adapted from <a href="${esc(r.sourceUrl)}" target="_blank" rel="noopener">${esc(r.source)}</a>.` : `${esc(r.source || '')}.`} <a href="${hrefFor(rootFor(`recipes/${r.slug}`), 'recipes')}">← All recipes</a></p></div>`),
      });
    }
  }

  // ==========================================================================
  // AI maturity: hub + individual and team assessments (data/ai-maturity.json)
  // ==========================================================================
  {
    const ai = readJson('ai-maturity.json');
    const levelCards = (a) =>
      `<div class="level-grid">${a.levels
        .map(
          (l) => `<article class="card level-card" data-level="${l.n}">
        <div class="lvl" aria-hidden="true">${l.n}</div>
        <div><h3>${esc(l.name)}</h3><p class="tagline">${esc(l.tagline)}</p></div>
        <div class="lc-body"><p>${esc(l.summary)}</p>
        <h4>What it looks like</h4><ul>${l.signs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <h4>How to level up</h4><ul>${l.next.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      </article>`
        )
        .join('')}</div>`;
    const dimList = (a) =>
      `<ul class="checklist">${a.dimensions.map((d) => `<li><strong>${esc(d.name)}.</strong> ${esc(d.blurb)}</li>`).join('')}</ul>`;
    const hubHref = (p) => hrefFor(rootFor(p), 'developer/ai-maturity');
    const quizPage = (a) => {
      const path = `developer/ai-maturity/${a.slug}`;
      const other = a.slug === 'individual' ? 'team' : 'individual';
      add({
        path,
        title: a.title,
        description: `A 20-statement assessment of ${a.subject === 'you' ? 'your' : 'a software team’s'} AI maturity, with a score, a maturity level and tailored tips, tools and actions to improve.`,
        scripts: ['maturity.js'],
        body:
          pageHead({
            eyebrow: 'Assessment',
            title: a.title,
            lede: a.intro + ' Your answers stay in this browser — nothing is uploaded.',
            crumbs: [{ label: 'Work & Tech', href: hrefFor(rootFor(path), 'developer') }, { label: 'AI Maturity', href: hubHref(path) }, { label: a.short }],
          }) +
          section(`<div class="stack">
          <div id="quiz"><noscript><div class="notice error">This assessment needs JavaScript enabled.</div></noscript></div>
          <script type="application/json" id="quiz-data">${jsonForScript({ scale: ai.scale, ...a })}</script>
          <section><h2>What it measures</h2>${dimList(a)}</section>
          <section><h2>The five maturity levels</h2><p class="muted">From very immature (1) to very mature (5). After you finish, your level is highlighted here.</p>${levelCards(a)}</section>
          <p class="muted">Also try the <a href="${hrefFor(rootFor(path), `developer/ai-maturity/${other}`)}">${other === 'team' ? 'software team' : 'individual'} assessment</a>.</p></div>`),
      });
    };
    add({
      path: 'developer/ai-maturity',
      title: 'AI Maturity Assessments',
      description: 'Two assessments and level guides for AI maturity: one for individuals and one for software teams, with scores, recommendations, tools and next steps.',
      body:
        pageHead({
          eyebrow: 'Work & Tech',
          title: 'AI maturity assessments',
          lede: 'How mature is your use of AI, and what should you do next? Take a short assessment for yourself or your software team, get a score and a level from 1 to 5, and see tips, tools and actions to improve.',
          crumbs: [{ label: 'Work & Tech', href: hrefFor(rootFor('developer/ai-maturity'), 'developer') }, { label: 'AI Maturity' }],
        }) +
        section(`<div class="stack">
        <div class="grid cols-2">
          <a class="card recipe-card" href="individual/"><span class="recipe-emoji" aria-hidden="true">🧑‍💻</span><h3 class="card-title">Individual assessment</h3><p>20 statements about your own habits, prompting, verification, tools and responsible use.</p><p class="muted">About 5 minutes · Take it →</p></a>
          <a class="card recipe-card" href="team/"><span class="recipe-emoji" aria-hidden="true">👥</span><h3 class="card-title">Software team assessment</h3><p>20 statements about strategy, tooling, culture, engineering practices and governance.</p><p class="muted">About 5 minutes · Take it →</p></a>
        </div>
        <section><h2>How scoring works</h2>
          <p>You rate each statement from strongly disagree to strongly agree. Answers become a score from 0 to 100, split into five bands: <strong>0 to 19</strong> is Level 1, <strong>20 to 39</strong> Level 2, <strong>40 to 59</strong> Level 3, <strong>60 to 79</strong> Level 4 and <strong>80 to 100</strong> Level 5. You also see a score for each of five areas, so you know where to focus first. This is a conversation starter, not a certification.</p></section>
        <section id="individual"><h2>Maturity levels for individuals</h2><div class="lvl-scale" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>${levelCards(ai.individual)}</section>
        <section id="team"><h2>Maturity levels for software teams</h2><div class="lvl-scale" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>${levelCards(ai.team)}</section></div>`),
    });
    quizPage(ai.individual);
    quizPage(ai.team);
  }

  // ==========================================================================
  // Big Five (OCEAN) test and IQ-style reasoning test
  // ==========================================================================
  {
    const oc = readJson('ocean.json');
    add({
      path: 'ocean-test',
      title: 'Big Five (OCEAN) Personality Test',
      description: 'A free 30-statement Big Five personality test measuring openness, conscientiousness, extraversion, agreeableness and neuroticism, with tips for each trait.',
      scripts: ['bigfive.js'],
      body:
        pageHead({ eyebrow: 'Quiz', title: 'Big Five (OCEAN) personality test', lede: 'Measure the five broad traits researchers use to describe personality. It takes about five minutes, and your answers stay in this browser — nothing is uploaded.' }) +
        section(`<div class="stack"><div id="quiz"><noscript><div class="notice error">This test needs JavaScript enabled.</div></noscript></div>
        <script type="application/json" id="quiz-data">${jsonForScript(oc)}</script>
        <section><h2>The five traits</h2><ul class="checklist">${oc.traits.map((t) => `<li><strong>${esc(t.name)}.</strong> ${esc(t.blurb)}</li>`).join('')}</ul>
        <p class="muted">Unlike type systems such as Myers-Briggs, the Big Five places you on a scale for each trait, and it is the model most used in psychology research.</p></section></div>`),
    });
    const iq = readJson('iq.json');
    add({
      path: 'iq-test',
      title: 'IQ-Style Reasoning Test',
      description: 'A free 20-question reasoning quiz with number patterns, analogies, logic and spatial puzzles, with a score and answer explanations. For fun, not a clinical IQ test.',
      scripts: ['knowledge.js'],
      body:
        pageHead({ eyebrow: 'Quiz', title: 'IQ-style reasoning test', lede: '20 questions on number patterns, verbal reasoning, logic and spatial thinking. No timer, no calculator needed. For fun, not a clinical IQ test.' }) +
        section(`<div class="stack"><div id="quiz"><noscript><div class="notice error">This quiz needs JavaScript enabled.</div></noscript></div>
        <script type="application/json" id="quiz-data">${jsonForScript(iq)}</script></div>`),
    });
  }

  // ==========================================================================
  // Money: hub, financial guide, and three assessments
  // ==========================================================================
  {
    const mh = readJson('money-health.json');
    const fa = readJson('money-awareness.json');
    const levelCards = (a) =>
      `<div class="level-grid">${a.levels
        .map(
          (l) => `<article class="card level-card" data-level="${l.n}">
        <div class="lvl" aria-hidden="true">${l.n}</div>
        <div><h3>${esc(l.name)}</h3><p class="tagline">${esc(l.tagline)}</p></div>
        <div class="lc-body"><p>${esc(l.summary)}</p>
        <h4>What it looks like</h4><ul>${l.signs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <h4>How to level up</h4><ul>${l.next.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      </article>`
        )
        .join('')}</div>`;
    const disclaimer = ''; // the standard note is appended automatically by add()
    const crumbs = (path, label) => [{ label: 'Money', href: hrefFor(rootFor(path), 'money') }, { label }];
    const likert = (path, a, desc) =>
      add({
        path,
        title: a.title,
        description: desc,
        scripts: ['maturity.js'],
        body:
          pageHead({ eyebrow: 'Assessment', title: a.title, lede: `${a.intro} Your answers stay in this browser — nothing is uploaded.`, crumbs: crumbs(path, a.short) }) +
          section(`<div class="stack">
          <div id="quiz"><noscript><div class="notice error">This assessment needs JavaScript enabled.</div></noscript></div>
          <script type="application/json" id="quiz-data">${jsonForScript({ scale: mh.scale, ...a })}</script>
          <section><h2>What it measures</h2><ul class="checklist">${a.dimensions.map((d) => `<li><strong>${esc(d.name)}.</strong> ${esc(d.blurb)}</li>`).join('')}</ul></section>
          <section><h2>The five levels</h2><p class="muted">From very immature (1) to very mature (5). After you finish, your level is highlighted here.</p>${levelCards(a)}</section>
          ${disclaimer}</div>`),
      });
    likert('money/financial-health', mh.health, 'A 20-statement financial health check covering spending, savings, debt, protection and planning, with a score, a level and tips to improve.');
    likert('money/retirement-readiness', mh.retirement, 'A 20-statement retirement readiness check covering saving, your number, investing, income and risks, with a score, a level and tips to improve.');
    add({
      path: 'money/financial-awareness',
      title: fa.title,
      description: 'A 20-question quiz on money basics: saving, credit, investing, retirement and taxes, with explanations and tips on what to study next.',
      scripts: ['knowledge.js'],
      body:
        pageHead({ eyebrow: 'Quiz', title: fa.title, lede: 'How well do you know the money basics? 20 questions on saving, credit, investing and retirement. You see the explanation after every answer.', crumbs: crumbs('money/financial-awareness', 'Financial awareness') }) +
        section(`<div class="stack"><div id="quiz"><noscript><div class="notice error">This quiz needs JavaScript enabled.</div></noscript></div>
        <script type="application/json" id="quiz-data">${jsonForScript(fa)}</script>${disclaimer}</div>`),
    });

    // ---- Calculators ----
    const calcPage = ({ path, title, description, lede, script, how, short }) =>
      add({
        path,
        title,
        description,
        scripts: ['fin.js', script],
        body:
          pageHead({ eyebrow: 'Calculator', title, lede, crumbs: crumbs(path, short) }) +
          section(`<div class="stack">
          <div class="calc-layout"><div id="calc" class="calc-inputs"><noscript><div class="notice error">This calculator needs JavaScript enabled.</div></noscript></div><div id="results" class="calc-results" aria-live="polite"></div></div>
          <section><h2>How it works</h2><ul class="checklist">${how.map((i) => `<li>${i}</li>`).join('')}</ul></section>
          <p class="muted">Your entries are saved only in this browser. Nothing is uploaded.</p>
          ${disclaimer}</div>`),
      });
    calcPage({
      path: 'money/retirement-income-calculator',
      short: 'Retirement income calculator',
      title: 'Retirement Income & Spending Calculator',
      description: 'For people already in retirement: enter savings, investments and tax-protected accounts, plus income and spending, to see how long your money lasts.',
      lede: 'Already retired? Enter your accounts, income and expected spending to see how long your money should last, how this year balances, and what you can do.',
      script: 'retire-income.js',
      how: ['Enter your cash, taxable investments, tax-deferred accounts (like a traditional 401(k) or IRA) and tax-free Roth accounts.', 'Add Social Security, pension and other income, then your expected monthly spending, with healthcare shown separately because it tends to rise faster.', 'The calculator pays each year’s spending from income first, then draws from cash, taxable, tax-deferred and tax-free accounts in that order, with estimated taxes.', 'It projects your savings to your plan age, tests weaker markets, and estimates the spending you could sustain.', 'Rules like required minimum distributions and the exact taxation of Social Security are not modeled, so treat results as a guide.'],
    });
    calcPage({
      path: 'money/retirement-planner',
      short: 'Retirement planner',
      title: 'Retirement Planner & Savings Calculator',
      description: 'For people planning ahead: find out how much you need to retire, whether you are on track, how much more to save, and how to invest.',
      lede: 'Planning for retirement? Find out how much you need, whether you are on track, how much more to save each month, and a sensible way to invest.',
      script: 'retire-plan.js',
      how: ['Choose your retirement age and the monthly spending you want, in today’s dollars.', 'The calculator subtracts Social Security and pension, adjusts for taxes and inflation, and works out the savings you need on the day you retire.', 'It projects your current savings and monthly contributions, including your employer match and yearly increases, and compares the two.', 'If you fall short, it shows the extra amount to save each month, and what would happen at other retirement ages.', 'It also suggests a moderate, diversified investment mix for your age. Use the portfolio calculator to place it across your accounts.'],
    });
    calcPage({
      path: 'money/portfolio-calculator',
      short: 'Portfolio calculator',
      title: 'Diversified Portfolio Calculator',
      description: 'Build a moderate, diversified portfolio for your age and plans, with suggested placement across taxable, tax-deferred and Roth accounts.',
      lede: 'Get a moderate, diversified mix that fits your age and retirement plans, then see which of your accounts should hold which investments.',
      script: 'portfolio.js',
      how: ['The stock share starts from a simple age-based rule (about 110 minus your age) and is adjusted for your comfort with ups and downs.', 'It is kept between 30% and 80% so the mix is never extreme, and it is spread across US and international stocks, real estate, core and inflation-protected bonds, and cash.', 'As retirement gets closer the mix shifts toward bonds and cash so a market drop matters less.', 'Asset location puts investments where they are most tax-efficient: bonds in tax-deferred, high-growth stocks in Roth, and tax-efficient funds in taxable.', 'This is general guidance, not a recommendation of specific funds.'],
    });

    // ---- Guide ----
    const fv = (monthly, years, rate = 0.07) => {
      const r = rate / 12, n = years * 12;
      return Math.round(monthly * ((Math.pow(1 + r, n) - 1) / r));
    };
    const usd = (n) => '$' + n.toLocaleString('en-US');
    const rows = [10, 20, 30, 40].map((y) => `<tr><td class="first">${y} years</td><td>${usd(500 * 12 * y)}</td><td>${usd(fv(500, y))}</td></tr>`).join('');
    const block = (id, title, inner) => `<section id="${id}"><h2>${title}</h2>${inner}</section>`;
    const ul = (items) => `<ul class="checklist">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
    const sections = [
      ['pillars', 'What financial health means', `<p>Financial health is not about being rich. It is being able to handle today’s bills, absorb surprises, and move toward your goals with less stress. A useful way to think about it is four pillars:</p>
        ${ul(['<strong>Spend:</strong> live within your means and know where the money goes', '<strong>Save:</strong> hold a cushion for emergencies and set money aside for goals', '<strong>Borrow:</strong> use debt carefully and protect your credit', '<strong>Plan:</strong> insure the big risks, invest for the long term and prepare for retirement'])}
        <p>Small, automatic habits beat big, occasional efforts. The rest of this guide takes the pillars one at a time.</p>`],
      ['numbers', 'Know your numbers', `<p>You cannot manage what you cannot see. Start with three numbers:</p>
        ${ul(['<strong>Net worth:</strong> everything you own minus everything you owe. The trend matters more than the starting point.', '<strong>Monthly cash flow:</strong> income minus spending. It should be positive.', '<strong>Savings rate:</strong> the share of your income you save and invest. Many planners suggest aiming for 15% or more toward retirement alone, and 20% overall is a common target.'])}
        <p>Pull three months of bank and card statements, sort spending into needs, wants and savings, and write the totals down. That one hour is the best first step you can take.</p>`],
      ['budget', 'A budget that works', `<p>A budget is a plan for your money, not a punishment. Pick the simplest approach you will actually follow:</p>
        ${ul(['<strong>50/30/20:</strong> about 50% to needs, 30% to wants, 20% to saving and debt payoff. Adjust the numbers for your cost of living.', '<strong>Pay yourself first:</strong> automate savings on payday and spend what is left.', '<strong>Zero-based:</strong> give every dollar a job each month so nothing is left unassigned.'])}
        <p>Plan for irregular costs such as car repairs, holidays and annual fees by setting aside a little each month, so they stop feeling like emergencies.</p>`],
      ['emergency', 'Your emergency fund', `<p>An emergency fund is cash set aside for job loss, medical bills and repairs. It keeps surprises from becoming debt.</p>
        ${ul(['Start with a first goal of $1,000 or one month of essential expenses', 'Build toward three to six months of essential expenses. Aim higher if your income is irregular or you support others.', 'Keep it in an insured, easy-to-reach savings account, ideally a high-yield one', 'Refill it after you use it'])}`],
      ['debt', 'Debt and credit', `<p>Not all debt is equal. A mortgage at a moderate rate is very different from a credit card at 25%.</p>
        ${ul(['<strong>Avalanche:</strong> pay minimums on everything, then put extra money on the highest-interest debt. It minimizes total interest.', '<strong>Snowball:</strong> pay the smallest balance first for quick wins. It costs more interest but can keep you motivated.', '<strong>Credit score basics:</strong> payment history and credit utilization matter most, followed by the age of your accounts. Pay on time and keep card balances well below your limits.', 'Check your free credit reports at AnnualCreditReport.com at least once a year and dispute errors'])}`],
      ['protect', 'Protect what you have', `<p>Insurance is for losses you could not afford to cover yourself.</p>
        ${ul(['<strong>Health:</strong> an unexpected medical bill is one of the most common causes of debt', '<strong>Disability and life:</strong> if anyone depends on your income, term life and disability coverage are usually the most cost-effective ways to protect them', '<strong>Home, renters and auto:</strong> make sure liability limits are high enough, and use a higher deductible to lower your premium if you have a cushion', '<strong>Estate basics:</strong> a will, named beneficiaries on accounts, and powers of attorney. Beneficiary designations override a will, so keep them current.'])}`],
      ['investing', 'Investing basics', `<p>Investing is how savings outgrow inflation. A few ideas do most of the work:</p>
        ${ul(['<strong>Compound growth:</strong> returns earn returns. Time is the strongest lever you have, so start early, even with small amounts.', '<strong>Rule of 72:</strong> divide 72 by your annual return to estimate how many years it takes money to double. At 6%, about 12 years.', '<strong>Diversify:</strong> own many companies and asset types through broad index funds instead of a few individual stocks.', '<strong>Watch fees:</strong> a 1% annual fee versus 0.1% can cost a large share of your final balance over decades.', '<strong>Match risk to time horizon:</strong> money you need within a few years belongs in safer places, and long-term money can take more stock exposure.', '<strong>Stay the course:</strong> markets fall sometimes. Selling in a panic locks in the loss. Regular investing and rebalancing help you avoid it.'])}
        <h3>What steady investing can do</h3>
        <p class="muted">Illustration only: $500 per month at a constant 7% annual return. Real returns vary and are not guaranteed.</p>
        <div class="table-wrap"><table class="ref-table"><thead><tr><th>Time</th><th>You contributed</th><th>It could grow to</th></tr></thead><tbody>${rows}</tbody></table></div>`],
      ['retirement', 'Retirement basics', `<p>Retirement saving is a long game, and the tax-advantaged accounts do a lot of the work.</p>
        ${ul(['<strong>Employer plan (401(k) or 403(b)):</strong> contribute at least enough to get any employer match, which is an immediate return on your money', '<strong>IRA:</strong> an individual account you open yourself. <strong>Traditional</strong> contributions may be deductible now and are taxed on withdrawal. <strong>Roth</strong> contributions are taxed now and qualified withdrawals are tax-free. Income and contribution limits change, so check the current rules.', '<strong>How much:</strong> a common target is 15% of income including employer contributions, and a rough retirement number is about 25 times your annual spending (the 4% rule of thumb)', '<strong>Social Security:</strong> benefits rise the longer you wait to claim, up to age 70. Check your estimate at ssa.gov.', '<strong>Healthcare:</strong> plan for premiums and out-of-pocket costs, which are among the largest retirement expenses'])}`],
      ['habits', 'A 30-day starter plan', `<p>You do not need to fix everything at once. Work through one item a few days at a time:</p>
        ${ul(['<strong>Week 1:</strong> total three months of spending and list every account, asset and debt to find your net worth', '<strong>Week 2:</strong> open a separate high-yield savings account and automate a transfer on payday', '<strong>Week 3:</strong> list all debts with rates, pick a payoff order and set up automatic minimum payments', '<strong>Week 4:</strong> confirm your employer match, check beneficiaries on all accounts and book a yearly money review on your calendar'])}`],
      ['mistakes', 'Common mistakes to avoid', ul(['Not capturing a free employer match', 'Carrying high-interest card debt while saving at low interest', 'Having no emergency fund, then borrowing when something breaks', 'Chasing hot tips or timing the market', 'Ignoring fees on funds and accounts', 'Cashing out retirement accounts when changing jobs', 'Lifestyle creep: letting spending rise with every raise', 'Putting off insurance and estate basics until it is too late'])],
      ['glossary', 'Quick glossary', `<dl class="glossary">${[
        ['APR', 'Annual percentage rate: the yearly cost of borrowing, including fees.'],
        ['Asset allocation', 'How your investments are split among stocks, bonds and cash.'],
        ['Expense ratio', 'The yearly fee a fund charges, as a percent of your investment.'],
        ['Index fund', 'A fund that tracks a market index, usually at very low cost.'],
        ['Net worth', 'Assets minus liabilities.'],
        ['Rebalancing', 'Adjusting your investments back to your target mix.'],
        ['Utilization', 'The share of your credit limit you are using.'],
      ].map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`],
    ];
    add({
      path: 'money/guide',
      title: 'Financial Health Guide',
      description: 'A plain-English guide to financial health: budgeting, emergency funds, debt and credit, insurance, investing basics, retirement, and a 30-day starter plan.',
      body:
        pageHead({ eyebrow: 'Money', title: 'Financial health guide', lede: 'The essentials of personal finance in plain English, from budgeting and debt to investing and retirement.', crumbs: crumbs('money/guide', 'Guide') }) +
        section(`<div class="stack">
        <p class="muted">On this page: ${sections.map(([id, t]) => `<a href="#${id}">${t}</a>`).join(' · ')}</p>
        ${sections.map(([id, t, inner]) => block(id, t, inner)).join('\n')}
        <div class="card"><h2 class="card-title">Check where you stand</h2>
          <ul class="link-list"><li><a href="../financial-health/">Financial Health Check</a></li><li><a href="../retirement-readiness/">Retirement Readiness Check</a></li><li><a href="../life-game/">Practice with the Money Life game</a></li><li><a href="../financial-awareness/">Financial Awareness Quiz</a></li></ul></div>
        ${disclaimer}</div>`),
    });

    add({
      path: 'money',
      title: 'Money & Financial Health',
      description: 'Financial health guide, three short assessments, retirement and portfolio calculators, and the Money Life game for learning by playing.',
      body:
        pageHead({ eyebrow: 'Money', title: 'Money & financial health', lede: 'Learn the basics, check where you stand, run the numbers and practice by playing. A plain-English guide, three short assessments, retirement calculators and a life game.' }) +
        section(`<div class="stack">
        <div class="grid cols-2">
          <a class="card recipe-card" href="guide/"><span class="recipe-emoji" aria-hidden="true">📘</span><h3 class="card-title">Financial health guide</h3><p>Budgeting, emergency funds, debt, insurance, investing, retirement and a 30-day starter plan.</p><p class="muted">Read the guide →</p></a>
          <a class="card recipe-card" href="financial-health/"><span class="recipe-emoji" aria-hidden="true">💚</span><h3 class="card-title">Financial health check</h3><p>20 statements across spending, savings, debt, protection and planning. Get a score and level from Fragile to Thriving.</p><p class="muted">About 5 minutes · Take it →</p></a>
          <a class="card recipe-card" href="retirement-readiness/"><span class="recipe-emoji" aria-hidden="true">🏖️</span><h3 class="card-title">Retirement readiness</h3><p>20 statements on saving, your number, investing, income and risks. Get a score and level from Not Started to Well Prepared.</p><p class="muted">About 5 minutes · Take it →</p></a>
          <a class="card recipe-card" href="financial-awareness/"><span class="recipe-emoji" aria-hidden="true">🧠</span><h3 class="card-title">Financial awareness quiz</h3><p>20 questions on saving, credit, investing, retirement and taxes, with an explanation after each answer.</p><p class="muted">About 5 minutes · Take it →</p></a>
        </div>
        <section><h2>Retirement calculators</h2><div class="grid cols-2">
          <a class="card recipe-card" href="retirement-planner/"><span class="recipe-emoji" aria-hidden="true">🧮</span><h3 class="card-title">Retirement planner</h3><p>Planning ahead? See how much you need, whether you are on track, and how much more to save each month.</p><p class="muted">Open the calculator →</p></a>
          <a class="card recipe-card" href="retirement-income-calculator/"><span class="recipe-emoji" aria-hidden="true">🪑</span><h3 class="card-title">Retirement income calculator</h3><p>Already retired? Enter your accounts, income and spending to see how long your money lasts.</p><p class="muted">Open the calculator →</p></a>
          <a class="card recipe-card" href="portfolio-calculator/"><span class="recipe-emoji" aria-hidden="true">🥧</span><h3 class="card-title">Diversified portfolio calculator</h3><p>A moderate, diversified mix for your age, and which accounts should hold what.</p><p class="muted">Open the calculator →</p></a>
        </div></section>
        <section><h2>Learn by playing</h2><div class="grid cols-2">
          <a class="card recipe-card" href="life-game/"><span class="recipe-emoji" aria-hidden="true">🎲</span><h3 class="card-title">Money Life game</h3><p>Live a whole life from childhood to retirement and make the big money decisions along the way: college, credit, a home, a family, a layoff and retirement. Every choice teaches a lesson.</p><p class="muted">About 15 to 20 minutes · Play →</p></a>
        </div></section>
        <section><h2>Five habits that move the needle</h2>${ul(['Spend less than you earn and know where the money goes', 'Automate savings so it happens first', 'Keep three to six months of expenses for emergencies', 'Pay off high-interest debt and protect your credit', 'Invest early and steadily in low-cost, diversified funds, starting with any employer match'])}</section>
        ${disclaimer}</div>`),
    });
  }

  // ==========================================================================
  // News briefing: headlines from free RSS feeds, collected at build time (src/news.mjs)
  // ==========================================================================
  {
    const cats = news ? news.categories : [];
    const total = cats.reduce((n, c) => n + c.items.length, 0);
    const item = (i) => `<li class="news-item" data-text="${esc((i.title + ' ' + i.source + ' ' + i.summary).toLowerCase())}">
        <a class="news-title" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer">${esc(i.title)}</a>
        <div class="news-meta"><span class="chip">${esc(i.source)}</span>${i.date ? `<time datetime="${esc(i.date)}">${esc(i.date.slice(0, 10))}</time>` : ''}</div>
        ${i.summary ? `<p class="news-sum">${esc(i.summary)}</p>` : ''}</li>`;
    const catBlock = (c) => {
      const first = c.items.slice(0, 10), more = c.items.slice(10);
      return `<section class="news-cat" id="${c.id}" data-cat="${c.id}">
        <h2><span aria-hidden="true">${c.emoji}</span> ${esc(c.title)} <span class="muted news-count">${c.items.length}</span></h2>
        ${c.items.length ? `<ul class="news-list">${first.map(item).join('')}</ul>${more.length ? `<details class="news-more"><summary>Show ${more.length} more</summary><ul class="news-list">${more.map(item).join('')}</ul></details>` : ''}` : '<p class="muted">No headlines are available right now. Check back soon.</p>'}
      </section>`;
    };
    const sources = cats.flatMap((c) => c.feeds);
    add({
      path: 'news',
      title: 'News Briefing',
      description: 'Current headlines on tech and AI, business and personal finance, world news and health, collected from free news sources with links to the full articles.',
      scripts: ['news.js'],
      body:
        pageHead({ eyebrow: 'Stay current', title: 'News briefing', lede: 'Fresh headlines from free news sources, grouped by topic. Every link opens the publisher’s own article.' }) +
        section(`<div class="news-wrap">
          <div class="news-tools">
            <label class="sr-only" for="news-q">Filter headlines</label>
            <input id="news-q" type="search" placeholder="Filter headlines (for example AI, retirement, running)" autocomplete="off">
            <nav class="news-jump" aria-label="Jump to a topic">${cats.map((c) => `<a class="chip" href="#${c.id}">${c.emoji} ${esc(c.title)}</a>`).join('')}</nav>
            <p class="muted news-updated" id="news-updated" data-generated="${esc(news ? news.generated : '')}">${news ? `Showing headlines saved ${esc(news.generated.slice(0, 16).replace('T', ' '))} UTC.` : ''}</p>
            <p class="muted news-status" id="news-status" role="status" aria-live="polite"></p>
          </div>
          <script type="application/json" id="news-config">${jsonForScript({ proxy: 'https://api.rss2json.com/v1/api.json?rss_url=', cacheMinutes: 5, perFeed: 6, perCategory: 24, maxAgeDays: 10, categories: cats.map((c) => ({ id: c.id, title: c.title, emoji: c.emoji, feeds: c.feeds, items: c.items })) })}</script>
          ${total ? cats.map(catBlock).join('') : '<div class="card"><p>The news feeds could not be reached on the last refresh. Please check back soon.</p></div>'}
          <p class="muted" id="news-none" hidden>No headlines match your filter.</p>
          <div class="card news-sources"><h2 class="card-title">Where the headlines come from</h2>
            <p>Free public feeds. Each time this page loads, a small script checks them for the latest headlines (browsers cannot read most news feeds directly, so the requests go through the free rss2json.com service). If that service is unavailable, you see the headlines saved when the site was last built. Headlines, summaries and articles belong to their publishers; I do not control or endorse their content, and some sites may ask for sign-in or cookies.</p>
            <p class="news-source-list">${sources.map((f) => ext(f.home, esc(f.name) + ' ↗')).join(' · ')}</p>
          </div>
        </div>`),
    });
  }

  // ==========================================================================
  // Money Life (financial literacy life-simulation game)
  // ==========================================================================
  {
    const root = rootFor('money/life-game');
    add({
      path: 'money/life-game',
      title: 'Money Life: The Financial Literacy Game',
      description: 'A free life-simulation game that teaches money skills. Grow up, work, buy a home, raise a family and retire, making the big financial decisions along the way.',
      scripts: ['fin.js', 'life-money-events.js', 'life-money.js'],
      body:
        pageHead({ eyebrow: 'Money · Game', title: 'Money Life', lede: 'Grow up, build a career, raise a family and retire, making the big financial decisions along the way. See how your choices play out over a lifetime.', crumbs: [{ label: 'Money', href: hrefFor(root, 'money') }, { label: 'Money Life game' }] }) +
        section(`<div class="lm-wrap">
          <div id="lm-root" class="lm" aria-live="polite"></div>
          <noscript><div class="card"><p>This game needs JavaScript. Please enable it to play.</p></div></noscript>
          <div class="card lm-about"><h2 class="card-title">How it works</h2>
            <ul class="checklist">
              <li>Each decision is rated as a <strong>smart</strong>, <strong>decent</strong> or <strong>costly</strong> move, and you learn why right away.</li>
              <li>Every choice carries forward. Debt grows, savings compound, and emergencies hit harder if you are not prepared.</li>
              <li>Your final grade blends retirement security, smart money choices, happiness and being debt-free.</li>
              <li>It is a simplified model with figures in today’s dollars. Prices, rates, tax rules and returns vary in real life.</li>
            </ul>
            <p class="muted">Want to go deeper? Read the <a href="${hrefFor(root, 'money/guide')}">Financial Health Guide</a>, or try the <a href="${hrefFor(root, 'money/retirement-planner')}">Retirement Planner</a> and <a href="${hrefFor(root, 'money/financial-awareness')}">Financial Awareness Quiz</a>.</p>
          </div>
        </div>`),
    });
  }

  // ==========================================================================
  // Space Defender (arcade shooter)
  // ==========================================================================
  add({
    path: 'games/space-defender',
    title: 'Space Defender',
    description: 'A free browser arcade shooter in the spirit of the classics. Play with the arrow keys and space bar, or with touch controls on your phone.',
    scripts: ['fin.js', 'space-defender.js'],
    body:
      pageHead({ eyebrow: 'Game', title: 'Space Defender', lede: 'Hold off the alien fleet. Shoot them all before they reach the ground, and hide behind the shields.' }) +
      section(`<div class="sd-wrap">
        <canvas id="sd-canvas" class="sd-canvas" width="480" height="640" role="img" aria-label="Space Defender game board"></canvas>
        <div class="sd-controls" aria-label="On-screen controls">
          <button type="button" class="sd-btn" data-sd="left" aria-label="Move left">◀</button>
          <button type="button" class="sd-btn sd-fire" data-sd="fire" aria-label="Fire">FIRE</button>
          <button type="button" class="sd-btn" data-sd="right" aria-label="Move right">▶</button>
        </div>
        <div class="sd-bar">
          <button type="button" id="sd-pause" class="btn btn-ghost btn-sm">▶ Start</button>
          <button type="button" id="sd-sound" class="btn btn-ghost btn-sm">🔇 Sound off</button>
          <label class="sd-auto"><input type="checkbox" id="sd-auto"> Auto-fire</label>
        </div>
        <form id="sd-entry" class="card sd-entry" hidden>
          <p id="sd-entry-msg" class="sd-entry-msg"></p>
          <div class="sd-entry-row">
            <label class="sr-only" for="sd-name">Your name</label>
            <input id="sd-name" type="text" maxlength="12" autocomplete="off" placeholder="Your name">
            <button type="submit" class="btn btn-sm">Save score</button>
            <button type="button" id="sd-skip" class="btn btn-ghost btn-sm">Skip</button>
          </div>
        </form>
        <div class="card sd-lb"><h2 class="card-title">Leaderboard</h2>
          <ol id="sd-board" class="sd-board"></ol>
          <p class="sd-lb-note muted">Top 10 scores, saved in this browser only. <button type="button" id="sd-clear" class="linklike" hidden>Clear scores</button></p>
        </div>
        <div class="card sd-help"><h2 class="card-title">How to play</h2>
          <ul class="checklist">
            <li><strong>Keyboard:</strong> left and right arrows (or A and D) to move, space bar to fire, P to pause, M for sound.</li>
            <li><strong>Phone or tablet:</strong> use the on-screen buttons, or drag on the playfield to steer. Turn on auto-fire if holding the fire button is awkward.</li>
            <li><strong>Scoring:</strong> the bottom aliens are worth 10 points, the middle 20 and the top 30. The red mystery ship is worth up to 300. You earn an extra life every 1,500 points.</li>
            <li>The aliens speed up as their numbers drop, and each new wave starts faster. Don’t let them reach the ground.</li>
          </ul></div>
      </div>
      <noscript><div class="notice error">This game needs JavaScript enabled.</div></noscript>`),
  });

  // ==========================================================================
  // Tae Kwon Do basics + kids class helper cheat sheet
  // ==========================================================================
  {
    const t = (head, rows, cls = '') =>
      `<div class="table-wrap"><table class="ref-table ${cls}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
        .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<td class="first">${c}</td>` : `<td>${c}</td>`)).join('')}</tr>`)
        .join('')}</tbody></table></div>`;
    const ul = (items) => `<ul class="checklist">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
    const card = (title, inner) => `<div class="card"><h3 class="card-title">${title}</h3>${inner}</div>`;
    add({
      path: 'tae-kwon-do',
      title: 'Tae Kwon Do Basics & Kids Class Cheat Sheet',
      description: 'Tae Kwon Do basics (belts, terms, kicks, stances) and a cheat sheet for helping an instructor run kids’ classes.',
      body:
        pageHead({
          eyebrow: 'Tae Kwon Do',
          title: 'Tae Kwon Do basics & class helper cheat sheet',
          lede: 'The essentials of Tae Kwon Do, plus a quick reference for the things I should know when I’m helping the instructor with kids’ classes.',
        }) +
        section(`<div class="stack">
        <div class="callout callout-info"><p class="callout-title">Every school does things a little differently</p><div>Terms, belt colors, patterns and class routines vary by school and federation (Kukkiwon/World Taekwondo, ITF and others). Treat this as a starting point, and always follow my instructor’s lead and the school’s own rules.</div></div>
        <p class="muted">Jump to: <a href="#basics">Basics</a> · <a href="#terms">Korean terms</a> · <a href="#techniques">Kicks, stances &amp; targets</a> · <a href="#forms">Forms</a> · <a href="#cheat-sheet">Kids class cheat sheet</a> · <a href="#safety">Safety</a> · <a href="#situations">Common situations</a></p>

        <section id="basics"><h2>The basics</h2>
        <div class="grid cols-2">
          ${card('What it is', `<p><strong>Tae Kwon Do</strong> is a Korean martial art best known for its kicks. The name breaks down as <em>tae</em> (foot), <em>kwon</em> (fist) and <em>do</em> (the way, or path). It is practiced for self-defense, fitness, discipline and sport, and has been an Olympic sport since 2000.</p><p>Training usually covers basics (stances, kicks, punches, blocks), <strong><a href="#forms">forms</a></strong> (poomsae or hyung/tul), <strong>sparring</strong> (kyorugi) and <strong>breaking</strong> (kyokpa).</p>`)}
          ${card('The five tenets', `<p>Many schools (especially ITF-style) teach five tenets:</p>${ul(['<strong>Courtesy</strong> (Ye Ui)', '<strong>Integrity</strong> (Yom Chi)', '<strong>Perseverance</strong> (In Nae)', '<strong>Self-control</strong> (Guk Gi)', '<strong>Indomitable spirit</strong> (Baekjul Boolgool)'])}`)}
          ${card('Belts (typical order)', `<p>White → yellow → green → blue → red → black. Many schools add in-between colors or stripes, especially for kids. Black belts are ranked in degrees (<em>dan</em>); students under about 15 often wear a junior black belt called a <em>poom</em> until they are old enough for dan rank.</p>`)}
          ${card('Dojang etiquette', ul(['Bow when entering and leaving the training floor.', 'Address instructors as <strong>Sabumnim</strong> (instructor) or as the school prefers, with “sir” or “ma’am.”', 'Uniform (<strong>dobok</strong>) clean, belt tied properly, shoes off the mat.', 'Be on time, stay quiet when the instructor is speaking, and ask before leaving the floor.', 'Respect partners: control your kicks and punches.']))}
        </div></section>

        <section id="terms"><h2>Korean terms</h2>
        <div class="grid cols-2">
          <div><h3>Class commands</h3>${t(['Korean', 'Meaning'], [
            ['Charyeot', 'Attention'],
            ['Kyeongnye', 'Bow'],
            ['Joonbi', 'Ready position'],
            ['Shijak', 'Begin / start'],
            ['Geuman', 'Stop'],
            ['Barro', 'Return to the ready position'],
            ['Swieo', 'Rest / at ease'],
            ['Kihap', 'Spirit shout (used when striking)'],
            ['Sabumnim', 'Instructor'],
            ['Kwanjangnim', 'Head of the school'],
            ['Dojang', 'Training hall'],
            ['Dobok', 'Uniform'],
          ])}</div>
          <div><h3>Counting (Korean)</h3>${t(['Number', 'Korean'], [
            ['1', 'Hana'], ['2', 'Dul'], ['3', 'Set'], ['4', 'Net'], ['5', 'Dasot'], ['6', 'Yeoseot'], ['7', 'Ilgop'], ['8', 'Yeodeol'], ['9', 'Ahop'], ['10', 'Yeol'],
          ])}</div>
        </div></section>

        <section id="techniques"><h2>Kicks, stances &amp; targets</h2>
        <div class="grid cols-2">
          <div><h3>Kicks (chagi)</h3>${t(['Korean', 'English'], [
            ['Ap chagi', 'Front kick'],
            ['Dollyo chagi', 'Roundhouse kick'],
            ['Yeop chagi', 'Side kick'],
            ['Dwi chagi', 'Back kick'],
            ['Naeryeo chagi', 'Axe kick'],
            ['Bandae dollyo chagi', 'Turning (spinning) kick'],
          ])}</div>
          <div><h3>Stances (seogi)</h3>${t(['Korean', 'English'], [
            ['Joonbi seogi', 'Ready stance'],
            ['Moa seogi', 'Attention stance (feet together)'],
            ['Ap seogi', 'Walking stance'],
            ['Ap kubi', 'Front stance'],
            ['Dwit kubi', 'Back stance'],
            ['Juchum seogi', 'Horse-riding stance'],
          ])}</div>
          <div><h3>Hand techniques</h3>${t(['Korean', 'English'], [
            ['Jirugi', 'Punch'],
            ['Makki', 'Block'],
            ['Arae makki', 'Low block'],
            ['Momtong makki', 'Middle block'],
            ['Eolgul makki', 'High block'],
          ])}</div>
          <div><h3>Target areas</h3>${t(['Korean', 'English'], [
            ['Eolgul', 'Face / head'],
            ['Momtong', 'Trunk / body'],
            ['Arae', 'Low section'],
          ])}</div>
        </div></section>

        <section id="forms"><h2>Forms (poomsae)</h2>
        <div class="grid cols-2">
          ${card('What a form is', `<p>A <strong>form</strong> is a set sequence of stances, blocks, strikes and kicks performed against imaginary opponents. Different traditions use different names: <strong>poomsae</strong> (Kukkiwon and World Taekwondo), <strong>hyung</strong> (used by some schools) and <strong>tul</strong> or “patterns” (ITF). Students learn forms to build balance, power, focus and memory, and they are usually required for belt tests.</p>`)}
          ${card('What instructors look for', ul(['Correct <strong>order</strong> of moves and turning in the right directions.', 'Strong, balanced <strong>stances</strong> with the right foot placement.', '<strong>Power and speed</strong> in the right places, with smooth rhythm and flow.', 'Eyes up and focused, with a sharp <strong>kihap</strong> where the form calls for it.', 'Finishing on the <strong>starting spot</strong>, then a bow and the return to ready.']))}
        </div>
        <p class="muted">Which set of forms a school teaches depends on its style, so I should ask my instructor which list and which belt order we follow.</p>
        <div class="grid cols-2">
          <div><h3>Taegeuk forms (Kukkiwon / World Taekwondo)</h3>${t(['Form', 'Meaning'], [
            ['Taegeuk Il Jang (1)', 'Heaven'],
            ['Taegeuk I Jang (2)', 'Joy'],
            ['Taegeuk Sam Jang (3)', 'Fire'],
            ['Taegeuk Sa Jang (4)', 'Thunder'],
            ['Taegeuk O Jang (5)', 'Wind'],
            ['Taegeuk Yuk Jang (6)', 'Water'],
            ['Taegeuk Chil Jang (7)', 'Mountain'],
            ['Taegeuk Pal Jang (8)', 'Earth'],
          ])}
          <p class="muted small">Black belt (dan) forms follow: Koryo, Keumgang, Taebaek, Pyongwon, Sipjin, Jitae, Cheonkwon, Hansu and Ilyeo.</p></div>
          <div><h3>ITF patterns (colored belts)</h3>${t(['Pattern', 'Moves'], [
            ['Chon-Ji', '19'],
            ['Dan-Gun', '21'],
            ['Do-San', '24'],
            ['Won-Hyo', '28'],
            ['Yul-Gok', '38'],
            ['Joong-Gun', '32'],
            ['Toi-Gye', '37'],
            ['Hwa-Rang', '29'],
            ['Choong-Moo', '30'],
          ])}
          <p class="muted small">ITF black belt patterns continue from Kwang-Gae onward, and the order above is the usual belt order.</p></div>
        </div>
        <div class="grid cols-2">
          ${card('How I can help kids learn a form', ul(['Teach it in <strong>chunks</strong> (a few moves at a time), then link the chunks together.', 'Say the move names or count out loud while they practice slowly.', 'Demonstrate facing the <strong>same direction</strong> as the kids so they don’t have to mirror me.', 'Use floor markers or tape to show the starting spot and the turning points.', 'Stagger the line so every child can see the front, and let them follow a confident partner.', 'Slow first, then at speed. Accuracy matters before power.']))}
          ${card('Common form mistakes', ul(['Forgetting the next move or doing moves out of order.', 'Turning the wrong way or ending off the starting spot.', 'Rushing, so stances are shallow and blocks are sloppy.', 'Missing or mistimed kihaps, or being too quiet.', 'Looking at the floor instead of where the technique is aimed.']))}
        </div>
        <h3>Quick form reminders for kids</h3>
        ${t(['Cue', 'What to say'], [
          ['Start', '“Bow, then ready stance. Take a breath and picture your first move.”'],
          ['Stance', '“Tall back, strong legs, feet planted before you block.”'],
          ['Eyes', '“Eyes up. Look where you’re about to go.”'],
          ['Pace', '“Slow is smooth, and smooth gets fast.”'],
          ['Finish', '“Come back to the exact spot you started on, then bow.”'],
        ])}
        </section>

        <section id="cheat-sheet"><h2>Kids class cheat sheet</h2>
        <p class="muted">What I should know when helping the instructor with kids’ classes.</p>
        <div class="grid cols-2">
          ${card('Before class', ul(['Arrive early; check in with the instructor for the day’s plan and my role.', 'Look over the roster: new students, birthdays, belt tests, allergies or medical notes.', 'Check the mat is clean and clear, and set out pads, targets and cones.', 'Know where the first-aid kit, phone, water and the exits are.', 'Uniform neat; no loose jewelry or sharp items on the floor.']))}
          ${card('During class', ul(['Stay where I can see every child, and move toward the kids who need help.', 'Get down to a child’s eye level and use short, simple cues.', 'Demonstrate, don’t just describe; slow and clear, then at speed.', 'Model good etiquette: bow, “sir/ma’am,” and a respectful tone.', 'Let the instructor lead discipline; support with a calm, quiet redirect.']))}
          ${card('After class', ul(['Help with a closing bow and line-up; check no one is missing or hurt.', 'Release kids only to the approved parent or guardian.', 'Put away equipment and wipe down pads and mats.', 'Tell the instructor about any injuries, behavior concerns or big wins.', 'Note anything to follow up on for next time.']))}
          ${card('Questions to ask my instructor', ul(['Which terms and commands does our school use?', 'What are the expectations for each belt level or age group?', 'What is the injury procedure and who contacts parents?', 'How do you want me to handle discipline and timeouts?', 'Which kids need extra support or have special needs?']))}
        </div>

        <h3>A typical kids class (about 45 minutes)</h3>
        ${t(['Part', 'What happens', 'How I can help'], [
          ['Line-up &amp; bow-in', 'Attention, bow, and a quick reminder of the rules.', 'Help kids find their spots; model a crisp bow.'],
          ['Warm-up (5–8 min)', 'Jogging, jumping jacks, light stretches, fun movement games.', 'Join in; keep energy up and count out loud.'],
          ['Basics (10–15 min)', 'Stances, kicks, punches and blocks, often as short drills.', 'Walk the line and give one quick correction per child.'],
          ['Forms (5–10 min)', 'Practice the pattern for each belt level.', 'Help with foot placement and what comes next.'],
          ['Partner or pad work (5–10 min)', 'Kicking pads, targets, light partner drills.', 'Hold pads at the right height and keep kids spaced.'],
          ['Game or challenge (5 min)', 'A relay, obstacle or reaction game that sneaks in skills.', 'Referee fairly and keep it positive.'],
          ['Cool-down &amp; bow-out', 'Stretching, a short lesson (like a tenet) and a closing bow.', 'Check on every child before they go.'],
        ])}

        <h3>Working with different ages</h3>
        ${t(['Age', 'What works'], [
          ['4–6', 'Very short tasks (1–2 minutes), lots of games and animal-style movements, simple one-step directions, plenty of praise and high-fives.'],
          ['7–9', 'Clear steps, fun challenges and counting, small goals they can feel proud of (a stripe, a new kick).'],
          ['10–12', 'Explain the “why” behind a technique, add some leadership roles, and use friendly competition carefully.'],
          ['13+', 'Treat them with respect, give them responsibility (helping lower belts), and focus on technique and self-discipline.'],
        ])}

        <h3>Quick technique fixes</h3>
        ${t(['Technique', 'Common mistake', 'Quick cue'], [
          ['Front kick', 'Leaning back, knee not lifted.', '“Knee up first, then snap.” Hit with the ball of the foot.'],
          ['Roundhouse kick', 'Standing foot doesn’t turn.', '“Pivot your base foot.” Turn the heel toward the target.'],
          ['Side kick', 'Hips don’t turn over.', '“Show me your heel, hip over.” Chamber the knee first.'],
          ['Punch', 'Wrist bent or thumb tucked inside.', 'Tight fist, thumb outside, wrist straight, rotate at the end.'],
          ['Stances', 'Too narrow, knees collapsing, hunched back.', '“Tall back, knees over toes, feet shoulder-width or wider.”'],
          ['Blocks', 'Arm swings wide or flaps.', 'Small, strong and tight to the body.'],
          ['Forms', 'Rushing or losing the next move.', 'Slow down and say the next move before doing it.'],
          ['General', 'Chatting, drifting, low effort.', 'Quick reset: bow, ready stance, give them a clear job.'],
        ])}

        <h3>Positive phrases that work</h3>
        ${ul(['“Great effort, now try it with your knee a little higher.”', '“I like how you kept your eyes up.”', '“That was your best one yet. Show me again!”', '“Show me what you’re working on.”', '“Take a breath and try again. You’ve got this.”'])}
        </section>

        <section id="safety"><h2>Safety essentials</h2>
        <div class="callout callout-warning"><p class="callout-title">Kids’ safety comes first</p><div>Know the school’s safety and child-protection policy, and follow it. If you’re ever unsure, stop and ask the instructor.</div></div>
        <div class="grid cols-2">
          ${card('On the mat', ul(['Keep kids spaced out by at least arm-and-leg length; watch for crowding during kicks.', 'Light contact only unless the instructor directs otherwise; pads and protective gear for sparring.', 'Keep kick heights safe and age-appropriate; never force a stretch.', 'Water breaks; watch for tired, dizzy or overheated kids.', 'Check the floor for hazards (water, gear, loose pads).']))}
          ${card('Working with children', ul(['Stay visible to other adults; avoid being alone with one child out of sight.', 'Ask permission before touching to adjust a posture; use a demo on myself first when I can.', 'Use positive language; no teasing, sarcasm or harsh criticism.', 'No personal photos, social media contact or private messages with students.', 'Report concerns to the instructor right away.']))}
          ${card('If someone gets hurt', ul(['Stop the activity and keep the other kids calm and away.', 'Don’t move a child with a possible head, neck or back injury; get the instructor and call for help.', 'Follow the school’s first-aid steps and tell the parent or guardian.', 'For anything serious, call emergency services first.', 'Write down what happened afterward.']))}
          ${card('Never', ul(['Never leave kids unsupervised.', 'Never demonstrate unsafe moves at full power on a child.', 'Never release a child to someone who isn’t on the pickup list.']))}
        </div></section>

        <section id="situations"><h2>Common situations</h2>
        ${t(['Situation', 'What I can do'], [
          ['A child is shy or won’t join in', 'Offer a small, safe job (hold a pad, lead a count), give a partner they like, and praise any effort.'],
          ['A child is crying or upset', 'Kneel to their level, stay calm, let them take a break, and tell the instructor. Don’t force them back in.'],
          ['A child won’t listen', 'Get close, use their name, give one short instruction, praise when they follow it, and let the instructor handle repeats.'],
          ['Too much energy or silliness', 'Give a quick physical job (jumping jacks, push-ups with a count), then refocus.'],
          ['Two kids are arguing or too rough', 'Separate them calmly, remind them of the rules, and let the instructor decide next steps.'],
          ['A child needs the bathroom', 'Follow the school’s rule (a buddy, or an adult at the door); keep them visible to other adults.'],
          ['A child is much better or worse than the group', 'Give a harder challenge or a leadership role to the stronger kid; give extra attention and smaller steps to the one who’s struggling.'],
          ['A parent has a question or concern', 'Be friendly, don’t make promises, and point them to the instructor.'],
        ])}
        </section>
        </div>`),
    });
  }

  // ==========================================================================
  // Running results (from Athlinks)
  // ==========================================================================
  {
    const results = readJson('running-results.json');
    const order = [
      ['10K', '10K'], ['15K', '15K'], ['16K', '16K'], ['10 Miles', '10 miles'], ['Half Marathon', 'Half marathon'],
      ['35K', '35K'], ['Marathon', 'Marathon'], ['50K', '50K'], ['50 Miles', '50 miles'],
    ];
    const secs = (t) => t.split(':').reduce((a, x) => a * 60 + Number(x), 0);
    const fmtDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    const groups = order
      .map(([key, label]) => {
        const rows = results.filter((r) => r.distance === key);
        const pr = rows.reduce((b, r) => (!b || secs(r.time) < secs(b.time) ? r : b), null);
        return { key, label, rows, pr };
      })
      .filter((g) => g.rows.length);
    const slug = (k) => 'd-' + k.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const table = (g) => `<div class="table-wrap"><table class="results">
      <thead><tr><th>Date</th><th>Event</th><th>Location</th><th class="num">Time</th><th class="num">Pace</th><th class="num">Place</th></tr></thead>
      <tbody>${g.rows
        .map(
          (r) => `<tr${r === g.pr ? ' class="pr"' : ''}><td class="nowrap">${fmtDate(r.date)}</td><td>${esc(r.event)}${r === g.pr ? ' <span class="badge badge-indigo">PR</span>' : ''}</td><td>${esc(r.location.replace(/, USA$/, ''))}</td><td class="num">${r.time}</td><td class="num">${r.pace}/mi</td><td class="num">${r.place} of ${r.of.toLocaleString('en-US')}</td></tr>`
        )
        .join('')}</tbody></table></div>`;
    const ultra = new Set(['50K', '50 Miles']);
    const detail = groups
      .map((g, i) => {
        const prev = groups[i - 1];
        const head = ultra.has(g.key) && !(prev && ultra.has(prev.key)) ? `<h2 class="ultra-head">Ultramarathons</h2>` : '';
        return `${head}<section id="${slug(g.key)}" class="dist-block"><h3>${g.label} <span class="muted small">(${g.rows.length} ${g.rows.length === 1 ? 'result' : 'results'})</span></h3>${table(g)}</section>`;
      })
      .join('\n');
    const prCards = groups
      .map(
        (g) => `<a class="card pr-card" href="#${slug(g.key)}"><div class="k">${g.label}</div><div class="v">${g.pr.time}</div><div class="m">${esc(g.pr.event)}<br>${fmtDate(g.pr.date)}</div></a>`
      )
      .join('');
    add({
      path: 'running-results',
      title: 'Running Results',
      description: 'Michael Wolfgang’s race results of 10K and longer, with personal records for every distance from the 10K to the 50-mile ultra.',
      body:
        pageHead({
          eyebrow: 'Running',
          title: 'Running results',
          lede: `Every race of 10K or longer on my Athlinks profile, with my personal record at each distance. ${results.length} results from ${new Date(results[results.length - 1].date).getUTCFullYear()} to ${new Date(results[0].date).getUTCFullYear()}.`,
        }) +
        section(`<h2>Personal records</h2><div class="pr-grid">${prCards}</div>
        <p class="muted small">Source: ${ext(ATHLINKS, 'my Athlinks profile ↗')}. Distances were worked out from each finish time and pace, so a race may differ slightly from its official length.</p>
        ${detail}`),
    });
  }

  // ==========================================================================
  // Spell Press (game embed)
  // ==========================================================================
  {
    const root = rootFor('games/spellpress');
    add({
      path: 'games/spellpress',
      title: 'Spell Press',
      description: 'Spell Press: six letters, four words, beat the clock. A quick spelling game.',
      body:
        pageHead({
          eyebrow: 'Game',
          title: 'Spell Press',
          lede: 'Six letters, four words, beat the clock. A quick spelling game I built — your best score is saved in this browser.',
        }) +
        section(`<div style="max-width:700px;margin:0 auto"><div class="embed"><iframe src="${root}games/spellpress.html" title="Spell Press game"></iframe></div>
        <p class="muted small center" style="margin-top:1rem"><a href="${root}games/spellpress.html">Open the game full screen</a></p></div>`),
    });
  }

  // ==========================================================================
  // Book list
  // ==========================================================================
  {
    const root = rootFor('booklist');
    const { books } = readJson('books.json');
    const cats = [...new Set(books.map((b) => b.category))];
    const catClass = (c) => `cat-${c.replace(/[^A-Za-z-]/g, '')}`;
    add({
      path: 'booklist',
      title: 'Book List',
      description: 'Books Michael Wolfgang has read or listened to, with categories, ratings, notes and summaries.',
      scripts: ['books.js'],
      body:
        pageHead({ eyebrow: 'Reading', title: 'Book list', lede: 'Books I’ve read or listened to, along with notes and summaries.' }) +
        section(`
      <div class="chip-row" role="group" aria-label="Filter by category" style="margin-bottom:.8rem">
        <button class="chip" type="button" data-cat="" aria-pressed="true">All (${books.length})</button>
        ${cats.map((c) => `<button class="chip ${catClass(c)}" type="button" data-cat="${esc(c)}" aria-pressed="false">${esc(c)} (${books.filter((b) => b.category === c).length})</button>`).join('\n        ')}
      </div>
      <p class="result-count" id="book-count" aria-live="polite"></p>

      <div class="grid cols-2">
        ${books
          .map((b) => {
            const meta = [b.author + (b.format ? ` (${b.format})` : ''), b.date].filter(Boolean).map(esc).join(' • ');
            return `<article class="card book" data-cat="${esc(b.category)}">
          <div class="book-cover"><img src="${/^https?:/.test(b.imageUrl) ? b.imageUrl : root + b.imageUrl}" alt="${esc(b.title)}" width="240" height="336" loading="lazy" referrerpolicy="no-referrer"></div>
          <div>
            <h3>${esc(b.title)}</h3>
            <div class="tags"><span class="chip ${catClass(b.category)}">${esc(b.category)}</span>${b.status ? `<span class="chip status">${esc(b.status)}</span>` : ''}${b.rating != null ? `<span class="chip rating">★ ${b.rating}/10</span>` : ''}</div>
            <p class="meta">${meta}</p>
            <p class="notes">${esc(b.notes || '')}</p>
            ${b.summaryUrl ? ext(b.summaryUrl, 'Book summary ↗', 'small') : ''}
          </div>
        </article>`;
          })
          .join('\n        ')}
      </div>`),
    });
  }

  // ==========================================================================
  // Quotes
  // ==========================================================================
  {
    const quotes = readJson('quotes.json');
    const authors = [...new Set(quotes.map((q) => q.author))].sort((a, b) => a.localeCompare(b));
    const authorCount = (a) => quotes.filter((q) => q.author === a).length;
    const tags = [...new Set(quotes.flatMap((q) => q.tags))].sort((a, b) => a.localeCompare(b));
    add({
      path: 'quotes',
      title: 'Quotes',
      description: 'A searchable collection of quotes on leadership, decision making, execution and more.',
      scripts: ['quotes.js'],
      body:
        pageHead({
          eyebrow: 'Reading',
          title: 'Quotes',
          lede: `A collection of quotes sourced from ${ext('https://quotes.emptywolf.com', 'quotes.emptywolf.com')}. Search, sort, or filter by author and tag.`,
        }) +
        section(`
      <div class="toolbar" role="search">
        <div><label for="q">Search</label><input id="q" type="search" placeholder="Search quotes, authors, tags…" autocomplete="off"></div>
        <div><label for="author">Author</label><select id="author"><option value="">All authors</option>${authors.map((a) => `<option value="${esc(a)}">${esc(a)} (${authorCount(a)})</option>`).join('')}</select></div>
        <div><label for="tag">Tag</label><select id="tag"><option value="">All tags</option>${tags.map((t) => `<option>${esc(t)}</option>`).join('')}</select></div>
        <div><label for="sort">Sort by</label><select id="sort"><option value="fame-desc">Most well-known first</option><option value="fame-asc">Least well-known first</option><option value="author-asc">Author (A–Z)</option><option value="author-desc">Author (Z–A)</option><option value="quote-asc">Quote (A–Z)</option><option value="quote-desc">Quote (Z–A)</option></select></div>
      </div>
      <p class="result-count"><span id="count" aria-live="polite"></span><button class="btn btn-ghost btn-sm" type="button" id="reset" hidden>Clear filters</button></p>
      <div id="quote-list">
      ${quotes
        .map(
          (q) => `<article class="quote" data-author="${esc(q.author)}" data-fame="${q.fame ?? 3}" data-quote="${esc(q.quote)}" data-tags="${esc(q.tags.join('|'))}" data-search="${esc((q.author + ' ' + q.quote + ' ' + q.tags.join(' ')).toLowerCase())}">
        <blockquote>“${esc(q.quote)}”</blockquote>
        <div class="quote-meta"><button class="quote-author" type="button" data-pick-author="${esc(q.author)}" title="Show only quotes by ${esc(q.author)}">— ${esc(q.author)}</button>
        ${q.tags.map((t) => `<button class="chip" type="button" data-pick-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      </article>`
        )
        .join('\n')}
      </div>
      <div id="empty" class="empty-state" hidden>No quotes match the selected filters.</div>`),
    });
  }

  return pages;
}
