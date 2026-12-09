// Build-time news collector. Reads free public RSS/Atom feeds, groups headlines by topic and writes a
// small cache (data/news-cache.json) so a flaky feed never empties a section. No dependencies.
// The site is rebuilt on a schedule (see .github/workflows/pages.yml), which is what keeps the page fresh.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

export const NEWS_CATEGORIES = [
  {
    id: 'tech',
    title: 'Tech, AI & software',
    emoji: '💻',
    blurb: 'Software, AI, cloud and security.',
    feeds: [
      { name: 'Ars Technica', home: 'https://arstechnica.com/', url: 'https://feeds.arstechnica.com/arstechnica/index' },
      { name: 'The Verge', home: 'https://www.theverge.com/', url: 'https://www.theverge.com/rss/index.xml' },
      { name: 'TechCrunch', home: 'https://techcrunch.com/', url: 'https://techcrunch.com/feed/' },
      { name: 'Hacker News', home: 'https://news.ycombinator.com/', url: 'https://news.ycombinator.com/rss', noSummary: true },
      { name: 'InfoQ', home: 'https://www.infoq.com/', url: 'https://feed.infoq.com/' },
      { name: '.NET Blog', home: 'https://devblogs.microsoft.com/dotnet/', url: 'https://devblogs.microsoft.com/dotnet/feed/' },
      { name: 'Azure Blog', home: 'https://azure.microsoft.com/en-us/blog/', url: 'https://azure.microsoft.com/en-us/blog/feed/' },
      { name: 'Krebs on Security', home: 'https://krebsonsecurity.com/', url: 'https://krebsonsecurity.com/feed/' },
    ],
  },
  {
    id: 'business',
    title: 'Business, markets & personal finance',
    emoji: '📈',
    blurb: 'The economy, markets, investing and money.',
    feeds: [
      { name: 'NPR Business', home: 'https://www.npr.org/sections/business/', url: 'https://feeds.npr.org/1006/rss.xml' },
      { name: 'BBC Business', home: 'https://www.bbc.com/news/business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml' },
      { name: 'NerdWallet', home: 'https://www.nerdwallet.com/blog/', url: 'https://www.nerdwallet.com/blog/feed/' },
    ],
  },
  {
    id: 'world',
    title: 'World & US headlines',
    emoji: '🌎',
    blurb: 'Top general news.',
    feeds: [
      { name: 'NPR News', home: 'https://www.npr.org/sections/news/', url: 'https://feeds.npr.org/1001/rss.xml' },
      { name: 'BBC News', home: 'https://www.bbc.com/news', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
      { name: 'PBS NewsHour', home: 'https://www.pbs.org/newshour/', url: 'https://www.pbs.org/newshour/feeds/rss/headlines' },
      { name: 'Al Jazeera', home: 'https://www.aljazeera.com/', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
    ],
  },
  {
    id: 'health',
    title: 'Health, running & fitness',
    emoji: '🏃',
    blurb: 'Health research, running and wellness.',
    feeds: [
      { name: 'NPR Health', home: 'https://www.npr.org/sections/health/', url: 'https://feeds.npr.org/1128/rss.xml' },
      { name: 'BBC Health', home: 'https://www.bbc.com/news/health', url: 'https://feeds.bbci.co.uk/news/health/rss.xml' },
      { name: 'ScienceDaily', home: 'https://www.sciencedaily.com/news/health_medicine/', url: 'https://www.sciencedaily.com/rss/health_medicine/fitness.xml' },
      { name: "Runner's World", home: 'https://www.runnersworld.com/', url: 'https://www.runnersworld.com/rss/all.xml/' },
      { name: 'Outside', home: 'https://www.outsideonline.com/', url: 'https://www.outsideonline.com/feed/' },
    ],
  },
];

const UA = 'Mozilla/5.0 (compatible; personal-site-news-builder; +https://michaelwolfgang.com)';
const PER_FEED = 6;
const PER_CATEGORY = 24;
const MAX_AGE_DAYS = 10;

async function download(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*' }, redirect: 'follow', signal: AbortSignal.timeout(15000) });
    if (res.ok) return await res.text();
  } catch { /* fall through to curl (handles environments that proxy outbound traffic) */ }
  try {
    return execFileSync('curl', ['-sSL', '--fail', '-m', '20', '-A', UA, url], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…', copy: '©' };
const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => safeChar(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => safeChar(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
const safeChar = (n) => { try { return String.fromCodePoint(n); } catch { return ''; } };
const strip = (html) => decode(decode(html).replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

function tag(block, names) {
  for (const n of names) {
    const m = block.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'));
    if (m && m[1].trim()) return m[1];
  }
  return '';
}
function linkOf(block) {
  const atom = block.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi);
  if (atom) {
    const alt = atom.find((l) => !/rel=["'](?!alternate)/i.test(l)) || atom[0];
    const h = alt.match(/href=["']([^"']+)["']/i);
    if (h) return decode(h[1]).trim();
  }
  const t = decode(tag(block, ['link'])).trim();
  if (t) return t;
  const g = decode(tag(block, ['guid'])).trim();
  return /^https?:\/\//.test(g) ? g : '';
}
function truncate(s, n) {
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  return cut.slice(0, cut.lastIndexOf(' ') > 60 ? cut.lastIndexOf(' ') : n).replace(/[\s,;:.–—-]+$/, '') + '…';
}

export function parseFeed(xml, feed) {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  const items = [];
  for (const b of blocks) {
    const title = strip(tag(b, ['title']));
    const link = linkOf(b);
    if (!title || !/^https?:\/\//i.test(link)) continue;
    const dateRaw = decode(tag(b, ['pubDate', 'dc:date', 'published', 'updated'])).trim();
    const t = Date.parse(dateRaw);
    let summary = feed.noSummary ? '' : strip(tag(b, ['description', 'summary', 'content:encoded', 'content']));
    if (summary.length < 30 || summary.toLowerCase() === title.toLowerCase()) summary = '';
    items.push({ title: truncate(title, 200), link, source: feed.name, date: isNaN(t) ? null : new Date(t).toISOString(), summary: truncate(summary, 200) });
    if (items.length >= PER_FEED * 3) break;
  }
  return items;
}

export async function loadNews(root) {
  const cachePath = join(root, 'data', 'news-cache.json');
  let cache = { sources: {} };
  try { if (existsSync(cachePath)) cache = JSON.parse(readFileSync(cachePath, 'utf8')); } catch { /* ignore */ }
  cache.sources = cache.sources || {};
  const now = Date.now();
  const report = { ok: 0, cached: 0, failed: 0 };

  const categories = await Promise.all(
    NEWS_CATEGORIES.map(async (cat) => {
      const perFeed = await Promise.all(
        cat.feeds.map(async (feed) => {
          const xml = await download(feed.url);
          let items = xml ? parseFeed(xml, feed) : [];
          if (items.length) { cache.sources[feed.url] = { fetched: new Date().toISOString(), items }; report.ok++; }
          else if (cache.sources[feed.url]) { items = cache.sources[feed.url].items; report.cached++; }
          else report.failed++;
          return items.slice(0, PER_FEED * 2);
        })
      );
      // newest first, drop stale items and duplicates, and keep a mix of sources
      const seen = new Set();
      const cutoff = now - MAX_AGE_DAYS * 864e5;
      const pick = (list) => list
        .filter((i) => !i.date || Date.parse(i.date) >= cutoff)
        .sort((a, b) => (Date.parse(b.date || 0) || 0) - (Date.parse(a.date || 0) || 0));
      const limited = perFeed.flatMap((items) => pick(items).slice(0, PER_FEED));
      const merged = pick(limited).filter((i) => {
        const key = i.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        if (seen.has(key) || seen.has(i.link)) return false;
        seen.add(key); seen.add(i.link);
        return true;
      });
      return { id: cat.id, title: cat.title, emoji: cat.emoji, blurb: cat.blurb, feeds: cat.feeds.map(({ name, home, url, noSummary }) => ({ name, home, url, noSummary: !!noSummary })), items: merged.slice(0, PER_CATEGORY) };
    })
  );

  if (report.ok > 0 || !cache.generated) cache.generated = new Date().toISOString();
  // keep the cache small: only feeds that are still configured
  const live = new Set(NEWS_CATEGORIES.flatMap((c) => c.feeds.map((f) => f.url)));
  for (const k of Object.keys(cache.sources)) if (!live.has(k)) delete cache.sources[k];
  try { writeFileSync(cachePath, JSON.stringify(cache) + '\n'); } catch { /* read-only checkout is fine */ }
  return { generated: cache.generated, categories, report };
}
