// Arubaito job aggregator: core logic for the refresh-jobs Supabase Edge Function.
// Ported from aggregator/aggregate.js. Runs in parts so each call stays under the CPU limit.
import { createHash } from 'node:crypto';
const ENV = k => (globalThis.Deno ? Deno.env.get(k) : process.env[k]);
import { dirname, resolve } from 'node:path';
import { COMPANIES, FEEDS, CRYPTO_RE, BLOCK_RE, TRADFI_RE, DEFI_RE, CEFI_RE, SECTOR_OVERRIDES } from './sources.js';
import { parseLocation, isRemote, countryInfo, COUNTRIES, cityLatLng } from './geo.js';
import { QUANTUM, QUANTUM_AS_OF, QUANTUM_SOURCE } from './quantum.js';

const UA = 'Mozilla/5.0 (compatible; ArubaitoJobsBot/1.0; +https://arubaito.app)';
const log = (...a) => console.error(...a);

// ── helpers ──────────────────────────────────────────────────────────────────
async function get(url, { json = true, timeout = 20000, headers = {} } = {}) {
  const res = await fetch(url, { headers: { 'user-agent': UA, accept: json ? 'application/json' : '*/*', ...headers }, signal: AbortSignal.timeout(timeout) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return json ? res.json() : res.text();
}
async function pool(items, n, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } }));
  return out;
}
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'", rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–', hellip: '…' };
const decode = s => String(s || '').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
  if (e[0] === '#') { const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
  return ENT[e.toLowerCase()] ?? m;
});
const stripHtml = h => decode(decode(String(h || '')).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<\/(p|li|h\d|div|br)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t\u00a0]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');

// Pick a readable 1–2 sentence synopsis: prefer the "about the role / what you'll do" section.
function synopsis(text, max = 260) {
  if (!text) return '';
  const t = text.replace(/\r/g, '')
    .replace(/^(?:\s*[^•\n]{2,70}Jobs\s*•\s*)+[^•\n]{2,70}Jobs\s*/i, '') // cryptojobslist tag strip
    .replace(/^\s*Tags:.*\n?/i, '');
  const m = t.match(/(?:about (?:the|this) (?:role|position|opportunity)|the role|role overview|the opportunity|what you(?:'|’)ll (?:do|be doing)|your mission|position summary|job summary|overview)\s*:?\s*\n?([\s\S]{60,})/i);
  let body = (m ? m[1] : t).replace(/\n\s*[-•·*]\s*/g, ' ').replace(/^\s*[-•·*]\s*/, '').replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!m) body = body.replace(/^(about (us|[\w.\- ]{2,30})\s*:?\s*)/i, '');
  if (body.length <= max) return body;
  const cut = body.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
  return (end > 120 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…');
}

// ── pay ──────────────────────────────────────────────────────────────────────
// Rough FX to USD for comparing pay across countries (≈, refresh occasionally).
const FX = { USD: 1, GBP: 1.27, EUR: 1.08, CHF: 1.13, CAD: 0.73, AUD: 0.66, SGD: 0.74, HKD: 0.128, AED: 0.272, JPY: 0.0067, INR: 0.012 };
const SYM = { '$': 'USD', '£': 'GBP', '€': 'EUR' };
function annual(v, per) { return per === 'hour' ? v * 2080 : per === 'month' ? v * 12 : v; }
function mkPay(min, max, cur, per, label) {
  cur = (cur || 'USD').toUpperCase(); const fx = FX[cur]; if (!fx || !min) return undefined;
  const lo = Math.round(annual(min, per) * fx / 1000) * 1000, hi = Math.round(annual(max || min, per) * fx / 1000) * 1000;
  if (lo < 3000 || hi > 2_000_000 || hi < lo) return undefined;
  const k = v => v >= 1000 ? `${Math.round(v / 1000)}K` : `${v}`;
  const sym = { USD: '$', GBP: '£', EUR: '€' }[cur] || `${cur} `;
  return { min: lo, max: hi, text: label || `${sym}${k(min)}${max && max !== min ? `–${sym}${k(max)}` : ''}${per === 'hour' ? '/hr' : per === 'month' ? '/mo' : ''}` };
}
const num = t => { t = t.replace(/[,\s]/g, ''); const k = /k$/i.test(t); const n = parseFloat(t.replace(/k$/i, '')); return k ? n * 1000 : n; };
function payFromText(text) {
  if (!text) return undefined;
  const re = /(?:(USD|GBP|EUR|CAD|SGD|AUD|CHF)\s?)?([$£€])\s?(\d{1,3}(?:[,.]\d{3})+|\d{2,3}(?:\.\d+)?\s?[kK])\s*(?:-|–|—|to)\s*(?:USD|GBP|EUR)?\s?[$£€]?\s?(\d{1,3}(?:[,.]\d{3})+|\d{2,3}(?:\.\d+)?\s?[kK])/;
  const m = text.match(re); if (!m) return undefined;
  const cur = m[1] || SYM[m[2]]; const lo = num(m[3]), hi = num(m[4]);
  const ctx = text.slice(m.index, m.index + m[0].length + 40).toLowerCase();
  const per = /hour|\/hr|hourly/.test(ctx) ? 'hour' : /month/.test(ctx) ? 'month' : 'year';
  return mkPay(lo, hi, cur, per);
}

// Skills / domains pulled from the full description so search finds "solidity" even when
// it's not in the title. Stored as a short space-separated string per job.
const SKILLS = [
  ['solidity', /\bsolidity\b/i], ['rust', /\brust\b/i], ['golang go', /\b(golang|go\s+(lang|developer|engineer)|in go\b)/i], ['typescript', /\btypescript\b/i],
  ['javascript', /\bjavascript\b/i], ['react', /\breact(\.js|js)?\b/i], ['node', /\bnode(\.js|js)\b/i], ['python', /\bpython\b/i], ['java', /\bjava\b(?!script)/i],
  ['kotlin', /\bkotlin\b/i], ['swift ios', /\bswift\b|\bios\b/i], ['android', /\bandroid\b/i], ['c++', /c\+\+/i], ['move', /\bmove (language|smart)|\bsui move\b|\baptos move\b/i],
  ['cairo', /\bcairo\b/i], ['evm', /\bevm\b/i], ['svm solana', /\bsvm\b|\banchor framework\b/i], ['zk zero-knowledge', /\bzk|zero[- ]knowledge|snark|stark/i],
  ['mpc', /\bmpc\b|multi-party computation/i], ['cryptography', /cryptograph/i], ['defi', /\bdefi\b/i], ['nft', /\bnfts?\b/i], ['stablecoin payments', /stablecoin/i],
  ['ai ml llm agent', /\b(llms?|machine learning|ai agents?|genai|generative ai)\b/i], ['kubernetes devops', /kubernetes|\bk8s\b|terraform|devops/i], ['aws cloud', /\baws\b|\bgcp\b|azure/i],
  ['sql data', /\bsql\b|snowflake|dbt\b|bigquery/i], ['security audit', /smart contract audit|security audit|penetration test|appsec/i],
  ['trading market making quant', /market[- ]making|\bquant(itative)?\b|high[- ]frequency/i], ['compliance aml kyc', /\baml\b|\bkyc\b|sanctions/i],
  ['devrel', /developer relations|devrel|developer advocate/i], ['community', /community (manager|lead|growth)/i], ['figma design', /\bfigma\b/i],
  ['tokenomics', /tokenomics/i], ['rwa tokenization', /\brwa\b|real[- ]world assets?|tokeni[sz]ation/i], ['wallet', /\bwallets?\b/i], ['bitcoin', /\bbitcoin\b|\bbtc\b/i],
  ['ethereum', /\bethereum\b/i], ['dao governance', /\bdaos?\b|\bgovernance (lead|manager|facilitator|coordinator|contributor)|\bdelegates?\b/i], ['solana', /\bsolana\b/i], ['layer2 rollup', /rollups?|layer[- ]?2|\bl2s?\b/i],
];
const skills = text => SKILLS.filter(([, re]) => re.test(text || '')).map(([k]) => k).join(' ');

// ── ATS fetchers ─────────────────────────────────────────────────────────────
const ATS = {
  async greenhouse(c) {
    const j = await get(`https://boards-api.greenhouse.io/v1/boards/${c.slug}/jobs?content=true&pay_transparency=true`, { timeout: 45000 });
    return j.jobs.map(x => ({
      title: x.title, location: x.location?.name || '', url: x.absolute_url,
      dept: x.departments?.[0]?.name || '', posted: x.first_published || x.updated_at,
      text: stripHtml(x.content),
      pay: (r => r && mkPay(r.min_cents / 100, r.max_cents / 100, r.currency_type, /hour/i.test(r.title || '') ? 'hour' : 'year'))((x.pay_input_ranges || [])[0]),
    }));
  },
  async lever(c) {
    const j = await get(`https://api.lever.co/v0/postings/${c.slug}?mode=json`, { timeout: 45000 });
    return j.map(x => ({
      title: x.text, location: [x.categories?.location, ...(x.categories?.allLocations || [])].filter(Boolean).join('; '),
      url: x.hostedUrl, dept: x.categories?.team || x.categories?.department || '',
      posted: x.createdAt ? new Date(x.createdAt).toISOString() : null,
      remote: x.workplaceType === 'remote', text: x.descriptionPlain || stripHtml(x.description),
      pay: x.salaryRange ? mkPay(x.salaryRange.min, x.salaryRange.max, x.salaryRange.currency, /hour/.test(x.salaryRange.interval) ? 'hour' : /month/.test(x.salaryRange.interval) ? 'month' : 'year') : undefined,
    }));
  },
  async ashby(c) {
    const j = await get(`https://api.ashbyhq.com/posting-api/job-board/${c.slug}?includeCompensation=true`, { timeout: 45000 });
    return j.jobs.filter(x => x.isListed !== false).map(x => ({
      title: x.title,
      location: [x.location, ...(x.secondaryLocations || []).map(s => s.location)].filter(Boolean).join('; '),
      country: x.address?.postalAddress?.addressCountry || '',
      url: x.jobUrl, dept: x.department || x.team || '', posted: x.publishedAt,
      remote: !!x.isRemote || x.workplaceType === 'Remote', text: x.descriptionPlain || stripHtml(x.descriptionHtml),
      pay: (c => c && mkPay(c.minValue, c.maxValue, c.currencyCode, /HOUR/.test(c.interval) ? 'hour' : /MONTH/.test(c.interval) ? 'month' : 'year'))((x.compensation?.summaryComponents || []).find(c => c.compensationType === 'Salary')),
    }));
  },
};

// ── feed fetchers ────────────────────────────────────────────────────────────
function rssItems(xml) {
  const tag = (it, t) => { const m = it.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, 'i')); return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim() : ''; };
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].map(([, it]) => ({
    title: decode(tag(it, 'title')), link: tag(it, 'link') || tag(it, 'guid'),
    desc: tag(it, 'description'), date: tag(it, 'pubDate'),
    creator: decode(tag(it, 'dc:creator')), location: decode(tag(it, 'media:location') || tag(it, 'region')),
  }));
}
const FEED = {
  async rss(f) {
    const items = rssItems(await get(f.url, { json: false }));
    return items.map(it => {
      let title = it.title, company = it.creator, location = it.location;
      const text = stripHtml(it.desc).replace(/^Tags:.*?(?=[A-Z][a-z])/s, '');
      // "Role at Company" (cryptocurrencyjobs.co) / "Company: Role" (WWR)
      if (!company) { const m = title.match(/^(.*) at ([^@]+)$/); if (m) { title = m[1]; company = m[2]; } }
      if (!company) { const m = title.match(/^([^:]{2,60}):\s*(.+)$/); if (m) { company = m[1]; title = m[2]; } }
      if (!location) { const m = text.match(/(?:remote or can be based in|based in|located in)\s+([^.]+)\./i); location = m ? m[1] + (/remote/i.test(text) ? '; Remote' : '') : (/remote/i.test(text) ? 'Remote' : ''); }
      return { title, company, location, url: it.link, posted: it.date ? new Date(it.date).toISOString() : null, text };
    });
  },
  async superteam(f) {
    const j = await get(f.url);
    return (Array.isArray(j) ? j : []).filter(x => x.status === 'OPEN').map(x => ({
      title: x.title, company: x.sponsor?.name || 'Superteam', location: 'Remote', remote: true,
      url: `https://earn.superteam.fun/listing/${x.slug}`, posted: null, kind: x.type === 'project' ? 'project' : 'bounty',
      text: `${x.type === 'project' ? 'Paid project' : 'Bounty'} on Superteam Earn (Solana). Reward ${x.rewardAmount ? x.rewardAmount.toLocaleString('en-US') + ' ' + (x.token || '') : 'variable'}${x.deadline ? `, closes ${x.deadline.slice(0, 10)}` : ''}. Open to anyone; submit work to win.`,
      reward: x.rewardAmount ? `${x.rewardAmount.toLocaleString('en-US')} ${x.token || ''} ${x.type === 'project' ? 'project' : 'bounty'}`.trim() : undefined,
    }));
  },
  async remoteok(f) {
    const j = await get(f.url);
    return j.filter(x => x.position).map(x => ({ title: x.position, company: x.company, location: x.location || 'Remote', url: x.url, posted: x.date, text: stripHtml(x.description), tags: x.tags, remote: true, pay: x.salary_min > 0 ? mkPay(+x.salary_min, +x.salary_max, 'USD', 'year') : undefined }));
  },
  async remotive(f) {
    const j = await get(f.url);
    return j.jobs.map(x => ({ title: x.title, company: x.company_name, location: x.candidate_required_location || 'Remote', url: x.url, posted: x.publication_date, text: stripHtml(x.description), remote: true, dept: x.category }));
  },
  async jobicy(f) {
    const j = await get(f.url);
    return (j.jobs || []).map(x => ({ title: decode(x.jobTitle), company: decode(x.companyName), location: x.jobGeo || 'Remote', url: x.url, posted: x.pubDate, text: stripHtml(x.jobDescription || x.jobExcerpt), remote: true }));
  },
  async web3career(f) {
    const j = await get(`${f.url}?token=${ENV(f.needs)}&limit=100${f.tag ? `&tag=${f.tag}` : ''}`);
    const rows = Array.isArray(j) ? j.flat().filter(x => x && x.title) : [];
    return rows.map(x => ({ title: x.title, company: x.company, location: x.location || (x.is_remote ? 'Remote' : ''), url: x.apply_url || x.url, posted: x.date ? new Date(x.date).toISOString() : null, text: stripHtml(x.description), remote: !!x.is_remote }));
  },
};

// ── enrichment ───────────────────────────────────────────────────────────────
async function enrich(companies) {
  // 1) Auto-match feed companies to CoinGecko coins + DefiLlama protocols by exact name.
  let coinList = [], protocols = [];
  try { coinList = await get('https://api.coingecko.com/api/v3/coins/list', { timeout: 30000 }); } catch (e) { log('! coingecko list', e.message); }
  try { protocols = await get('https://api.llama.fi/protocols', { timeout: 45000 }); } catch (e) { log('! defillama protocols', e.message); }
  const byName = new Map(); for (const c of coinList) { const k = c.name.toLowerCase(); if (!byName.has(k)) byName.set(k, []); byName.get(k).push(c.id); }
  const llamaBySlug = new Map(protocols.map(p => [p.slug, p]));
  const llamaByName = new Map(protocols.map(p => [p.name.toLowerCase(), p]));
  const candidates = new Set();
  for (const c of Object.values(companies)) {
    if (c.cg) { candidates.add(c.cg); continue; }
    if (c.curated) continue; // curated entries without cg = deliberately no token
    const ids = byName.get(c.name.toLowerCase()); if (ids) { c._cgCandidates = ids.slice(0, 3); ids.slice(0, 3).forEach(i => candidates.add(i)); }
    const p = llamaByName.get(c.name.toLowerCase()); if (p && !c.llama && (p.tvl || 0) > 1e6) { c.llama = p.slug; c.llamaAuto = true; }
  }
  let stables = [];
  try { stables = (await get('https://stablecoins.llama.fi/stablecoins?includePrices=false', { timeout: 30000 })).peggedAssets; } catch (e) { log('! defillama stablecoins', e.message); }
  const stableById = new Map(stables.map(s => [Number(s.id), s]));
  // 2) Market data in batches of 200 ids.
  const markets = new Map(); const ids = [...candidates];
  for (let i = 0; i < ids.length; i += 200) {
    try {
      const rows = await get(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&per_page=250&ids=${ids.slice(i, i + 200).join(',')}`);
      rows.forEach(r => markets.set(r.id, r));
    } catch (e) { log('! coingecko markets', e.message); }
    await new Promise(r => setTimeout(r, 1500));
  }
  for (const c of Object.values(companies)) {
    let m = c.cg && markets.get(c.cg);
    if (!m && c._cgCandidates) { // auto-match: take the largest, ignore dust coins with colliding names
      m = c._cgCandidates.map(id => markets.get(id)).filter(Boolean).sort((a, b) => (b.market_cap || 0) - (a.market_cap || 0))[0];
      if (m && (m.market_cap || 0) < 10e6) m = null; else if (m) c.tokenAuto = true;
    }
    delete c._cgCandidates;
    if (m) c.token = { id: m.id, symbol: m.symbol.toUpperCase(), price: m.current_price, change24h: m.price_change_percentage_24h, mcap: m.market_cap, fdv: m.fully_diluted_valuation, vol24h: m.total_volume, rank: m.market_cap_rank, image: m.image, url: `https://www.coingecko.com/en/coins/${m.id}`, auto: !!c.tokenAuto };
    // 3) TVL / reserves from DefiLlama protocol list (already includes current tvl).
    const p = c.llama && llamaBySlug.get(c.llama);
    if (p) {
      const val = p.tvl || null;
      const url = `https://defillama.com/protocol/${p.slug}`;
      if (p.category === 'CEX') c.por = val ? { value: val, label: 'Tracked reserves', method: 'Public wallet addresses tracked by DefiLlama', url } : { value: null, label: 'Reserves', method: 'Listed on DefiLlama, no tracked wallets', url };
      else if (['Stablecoin Issuer', 'RWA', 'Basis Trading'].includes(p.category)) c.por = { value: val, label: 'Backing assets', method: `${p.category} — on-chain backing tracked by DefiLlama`, url };
      else if (val) c.tvl = { value: val, label: 'TVL', category: p.category, url, auto: !!c.llamaAuto };
      if (['Dexs', 'Lending', 'Liquid Staking', 'Derivatives', 'Yield', 'Restaking'].includes(p.category) && val)
        c.por = c.por || { value: val, label: 'On-chain reserves', method: 'DeFi: reserves are verifiable on-chain (= TVL)', url };
    }
    // 3b) Stablecoin issuers: circulating supply is what must be backed 1:1.
    if (c.stables?.length) {
      const rows = c.stables.map(id => stableById.get(id)).filter(Boolean).map(s => ({ symbol: s.symbol, circulating: s.circulating?.peggedUSD || 0, url: `https://defillama.com/stablecoin/${slug(s.name)}` }));
      if (rows.length) c.por = { value: rows.reduce((a, r) => a + r.circulating, 0), label: 'Stablecoins issued', method: rows.map(r => r.symbol).join(' · ') + ' circulating supply (DefiLlama); backing per issuer attestations', url: rows[0].url, stables: rows };
    }
    // 4) Quantum readiness for chains (own) and protocols that depend on one (builds-on).
    if (c.chain && QUANTUM[c.chain]) c.quantum = { ...QUANTUM[c.chain], role: c.chainRole || 'builds-on', asOf: QUANTUM_AS_OF, source: QUANTUM_SOURCE };
    delete c.llamaAuto; delete c.tokenAuto; delete c.curated; delete c.cg; delete c.llama; delete c.chain; delete c.chainRole; delete c.stables;
  }
}


// ── parts ────────────────────────────────────────────────────────────────────
// Board parts: "boards-0".."boards-3" (a quarter of the company careers boards each),
// "feeds" (RSS/API job boards). Each returns { companies, jobs, sources } un-enriched.
export const BOARD_SHARDS = 4;
export const PARTS = [...Array.from({ length: BOARD_SHARDS }, (_, i) => `boards-${i}`), 'feeds'];

export async function collect(part) {
  const companies = {}; const jobs = []; const sources = []; const seen = new Set();
  const KNOWN = new Map(COMPANIES.map(c => [slug(c.name), c]));
  function companyKey(name, meta) {
    const k = slug(name); if (!k) return null;
    if (!companies[k]) companies[k] = { name: decode(name).trim(), type: meta?.type || null, sector: meta?.sector || null, hq: meta?.hq || null, domain: meta?.domain || undefined, ...(meta ? { cg: meta.cg, llama: meta.llama, stables: meta.stables, chain: meta.chain, chainRole: meta.chainRole, curated: true } : {}) };
    return k;
  }
  function add(raw, meta, src) {
    if (!raw.title || !raw.url) return;
    const name = meta?.name || raw.company || 'Unknown';
    const ck = companyKey(name, meta || KNOWN.get(slug(name)));
    const dedupe = slug(raw.title) + '|' + ck;
    if (seen.has(dedupe)) return; seen.add(dedupe);
    const loc = decode(raw.location || '').trim();
    let cc = parseLocation(loc);
    if (raw.country) { const iso = Object.entries(COUNTRIES).find(([k, v]) => k === raw.country || v[0].toLowerCase() === raw.country.toLowerCase() || v[3].includes(raw.country.toLowerCase()))?.[0]; if (iso && !cc.includes(iso)) cc.unshift(iso); }
    const remote = !!raw.remote || isRemote(loc);
    const hq = companies[ck]?.hq;
  if (!cc.length) { // "BD Lead - Hong Kong" / "Account Manager (Dubai)": place from the title
    const m = raw.title.match(/(?:\s[-–—|,]\s|\()\s*([^()\-–—|,]+?)\)?\s*$/);
    if (m) cc = parseLocation(m[1]);
  }
  const pinnedToHq = !cc.length && remote && !!hq;
  if (!cc.length && hq) cc = [hq];
  // Stable, readable id for share links: /j/<company>-<title>-<hash of url>
  const id = `${ck.slice(0, 20)}-${slug(raw.title).slice(0, 36)}-${createHash('sha1').update(raw.url).digest('hex').slice(0, 5)}`.replace(/-+/g, '-');
  jobs.push({
    i: id, t: decode(raw.title).trim(), c: ck, l: loc || (remote ? 'Remote' : ''), cc, r: remote, hq: pinnedToHq || undefined,
    ll: cityLatLng(loc) || undefined,
    vol: /\b(volunteer|unpaid|pro[- ]bono|no (salary|compensation)|ambassador program)\b/i.test(`${raw.title} ${(raw.text || '').slice(0, 1500)}`) || undefined,
    bty: (raw.kind === 'bounty' || raw.kind === 'project' || /\b(bounty|contributor|grant program|part-time contributor)\b/i.test(raw.title)) || undefined,
    rw: raw.reward, u: raw.url, d: decode(raw.dept || '').trim() || undefined, p: raw.posted || undefined,
    pay: raw.pay || payFromText(raw.text) || undefined, s: synopsis(raw.text), k: skills(`${raw.title} ${raw.text}`) || undefined, src,
  });
}

  if (part.startsWith('boards-')) {
    const n = Number(part.slice(7));
    const mine = COMPANIES.filter((_, i) => i % BOARD_SHARDS === n);
    await pool(mine, 6, async c => {
      try { const list = await ATS[c.ats](c); list.forEach(j => add(j, c, `${c.ats}`)); sources.push({ label: `${c.name} (${c.ats})`, count: list.length, ok: true }); }
      catch (e) { sources.push({ label: `${c.name} (${c.ats})`, count: 0, ok: false, error: e.message }); }
    });
  } else if (part === 'feeds') {
    for (const f of FEEDS) {
      if (f.needs && !ENV(f.needs)) { sources.push({ label: f.label, count: 0, ok: false, error: `set ${f.needs}` }); continue; }
      try {
        let list = await FEED[f.kind](f);
        if (f.filter) list = list.filter(j => {
          if (BLOCK_RE.test(`${j.title} ${j.company}`)) return false;
          if (CRYPTO_RE.test(`${j.title} ${j.company} ${(j.tags || []).join(' ')}`)) return true;
          const hits = new Set((j.text || '').slice(0, 3000).toLowerCase().match(new RegExp(CRYPTO_RE.source, 'gi')) || []);
          return hits.size >= 3; // description must be clearly about crypto
        });
        else list = list.filter(j => !BLOCK_RE.test(`${j.title} ${j.company}`));
        list.forEach(j => add(j, null, f.id));
        sources.push({ label: f.label, count: list.length, ok: true });
      } catch (e) { sources.push({ label: f.label, count: 0, ok: false, error: e.message }); }
    }
  } else throw new Error(`unknown part ${part}`);
  return { part, at: new Date().toISOString(), companies, jobs, sources };
}

// ── merge ────────────────────────────────────────────────────────────────────
// Combines the parts (board parts first, so curated company data wins), enriches,
// adds logo paths, and returns the jobs.json payload the globe reads.
export async function merge(parts, { logos = {}, tokenIcons = {} } = {}) {
  const t0 = Date.now();
  const companies = {}; const jobs = []; const sources = []; const seen = new Set();
  for (const p of parts) {
    for (const [k, c] of Object.entries(p.companies)) if (!companies[k]) companies[k] = c;
    for (const j of p.jobs) { const d = slug(j.t) + '|' + j.c; if (seen.has(d)) continue; seen.add(d); jobs.push(j); }
    sources.push(...p.sources);
  }
  await enrich(companies);
  {
    const text = {};
    for (const j of jobs) text[j.c] = (text[j.c] || '') + ' ' + j.t + ' ' + (j.s || '') + ' ' + (j.k || '');
    for (const [k, c] of Object.entries(companies)) {
      if (c.sector) continue;
      const o = c.name.toLowerCase().trim(); if (o in SECTOR_OVERRIDES) { c.sector = SECTOR_OVERRIDES[o]; continue; }
      if (TRADFI_RE.test(c.name)) { c.sector = 'tradfi'; continue; }
      const t = text[k] || ''; const d = (t.match(DEFI_RE) || []).length, ce = (t.match(CEFI_RE) || []).length;
      c.sector = d >= 2 && d > ce * 1.5 ? 'defi' : ce >= 2 && ce > d * 1.5 ? 'cefi' : null;
    }
  }
  const used = new Set(jobs.map(j => j.c));
  for (const k of Object.keys(companies)) if (!used.has(k)) delete companies[k];
  for (const [k, c] of Object.entries(companies)) {
    if (logos[k]) c.logo = logos[k];
    if (c.token && tokenIcons[c.token.id]) c.token.icon = tokenIcons[c.token.id];
  }
  const countries = {};
  for (const j of jobs) for (const iso of j.cc) countries[iso] ??= countryInfo(iso);
  log(`merge: ${jobs.length} jobs in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return { generatedAt: new Date().toISOString(), counts: { jobs: jobs.length, companies: Object.keys(companies).length, countries: Object.keys(countries).length, unplaced: jobs.filter(j => !j.cc.length).length }, sources, countries, companies, jobs };
}
