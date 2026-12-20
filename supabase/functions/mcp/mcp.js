// Arubaito MCP server: lets Claude, ChatGPT, Grok, Gemini, Cursor and other MCP agents search
// Arubaito's live web3 jobs. Streamable HTTP transport, stateless, read-only, no login.
// Data: the same jobs.json the homepage globe reads (refreshed daily by refresh-jobs).

const JOBS_URL = (globalThis.Deno?.env.get('JOBS_URL')) || 'https://hmdxufttehhpyyqoaosz.supabase.co/functions/v1/jobs-file/jobs.json';
const SITE = 'https://arubaito.app';
const VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, GET, OPTIONS', 'access-control-allow-headers': 'content-type, accept, authorization, mcp-session-id, mcp-protocol-version', 'access-control-expose-headers': 'mcp-session-id' };

let cache = null, cachedAt = 0;
async function data() {
  if (cache && Date.now() - cachedAt < 10 * 60e3) return cache;
  const r = await fetch(JOBS_URL); if (!r.ok) { if (cache) return cache; throw new Error(`jobs feed unavailable (${r.status})`); }
  const d = await r.json();
  for (const j of d.jobs) { const co = d.companies[j.c] || {}; j._co = co; j._h = ` ${j.t} ${co.name || ''} ${j.d || ''} ${j.k || ''} ${j.l || ''} ${j.s || ''} `.toLowerCase(); j._t = ` ${j.t} `.toLowerCase(); }
  cache = d; cachedAt = Date.now(); return d;
}

const SYN = {
  dev: ['developer', 'engineer'], developer: ['developer', 'engineer'], engineer: ['engineer', 'developer', 'engineering'], bd: ['business development', 'partnerships', ' bd'],
  solidity: ['solidity', 'smart contract', 'evm'], rust: ['rust'], frontend: ['frontend', 'front-end', 'front end'], backend: ['backend', 'back-end', 'back end'],
  fullstack: ['full stack', 'full-stack', 'fullstack'], designer: ['designer', 'design'], design: ['design'], ux: ['ux', 'user experience', 'product design'],
  marketing: ['marketing', 'growth', 'brand'], community: ['community', 'ambassador', 'social'], compliance: ['compliance', 'aml', 'kyc', 'regulatory'],
  legal: ['legal', 'counsel', 'lawyer'], ops: ['operations', 'ops'], pm: ['product manager', 'product management'], quant: ['quant', 'trader', 'trading'],
  devrel: ['devrel', 'developer relations', 'developer advocate'], security: ['security', 'audit', 'appsec'], auditor: ['auditor', 'audit', 'security'],
  data: ['data', 'analyst', 'analytics'], ai: [' ai ', ' ai,', 'machine learning', ' ml ', 'llm', 'agent'], zk: ['zk', 'zero-knowledge', 'zero knowledge'],
  sales: ['sales', 'account executive', 'account manager'], hr: ['people', 'talent', 'recruit', ' hr '], intern: ['intern', 'graduate', 'campus'],
};
const STOP = new Set('a an and any at for in of on or the to with job jobs role roles position positions work web3 crypto'.split(' '));
const isEntry = j => /\b(intern(ship)?|graduate|campus|junior|entry[- ]level|trainee|apprentice|new grad)\b/i.test(j.t) || (j.pay && j.pay.max < 40000);
const ALIAS = { usa: 'US', us: 'US', 'united states': 'US', america: 'US', uk: 'GB', 'united kingdom': 'GB', britain: 'GB', england: 'GB', uae: 'AE', dubai: 'AE', 'hong kong': 'HK', 'south korea': 'KR', korea: 'KR' };

function countryCode(d, c) {
  if (!c) return '';
  const s = String(c).trim(), l = s.toLowerCase();
  if (/^(remote|anywhere|worldwide|global)$/.test(l)) return 'REMOTE';
  if (/^[a-z]{2}$/i.test(s) && d.countries[s.toUpperCase()]) return s.toUpperCase();
  if (ALIAS[l]) return ALIAS[l];
  const hit = Object.entries(d.countries).find(([, v]) => v.name.toLowerCase() === l);
  return hit ? hit[0] : `?${s}`;
}
const money = v => v == null ? null : v >= 1e9 ? `$${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : `$${Math.round(v).toLocaleString('en-US')}`;
const where = (d, j) => j.r && !j.cc.length ? 'Remote (anywhere)' : [j.l || j.cc.map(c => d.countries[c]?.name || c).join(', '), j.r ? '(remote OK)' : ''].filter(Boolean).join(' ');
const brief = (d, j) => ({ id: j.i, title: j.t, company: j._co.name, location: where(d, j), remote: !!j.r, pay: j.pay?.text || (j.vol ? 'volunteer / unpaid' : j.bty ? 'bounty / contributor' : null), sector: j._co.sector || null, posted: j.p ? j.p.slice(0, 10) : null, apply_url: j.u, globe_url: `${SITE}/?job=${encodeURIComponent(j.i)}` });

function search(d, a = {}) {
  const terms = String(a.query || '').toLowerCase().split(/[\s,/]+/).filter(t => t && !STOP.has(t));
  const C = countryCode(d, a.country), sector = String(a.sector || '').toLowerCase(), minPay = Number(a.min_pay_usd) || 0, kind = String(a.pay_type || '').toLowerCase();
  const limit = Math.max(1, Math.min(25, Number(a.limit) || 10));
  // aliases with spaces match as written; plain words must start at a word boundary ("rust" ≠ "trust")
  const res = new Map(terms.map(t => [t, (SYN[t] || [t]).map(x => /^\s|\s$/.test(x) ? x : new RegExp(`\\b${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`))]));
  const hits = (h, t) => res.get(t).some(x => typeof x === 'string' ? h.includes(x) : x.test(h));
  const rows = [];
  for (const j of d.jobs) {
    if (C === 'REMOTE' ? !j.r : C && !j.cc.includes(C)) continue;
    if (sector && j._co.sector !== sector) continue;
    if (minPay && !(j.pay && j.pay.max >= minPay)) continue;
    if (kind === 'volunteer' && !j.vol) continue;
    if (kind === 'bounty' && !(j.bty || j.vol)) continue;
    if (kind === 'entry' && !isEntry(j)) continue;
    let score = 0, matched = 0;
    for (const t of terms) { if (hits(j._h, t)) { matched++; score += hits(j._t, t) ? 3 : 1; } }
    if (terms.length && matched < terms.length) continue;
    const age = j.p ? (Date.now() - Date.parse(j.p)) / 864e5 : 365;
    rows.push([score + (age < 14 ? 1 : 0) + (j.pay ? 0.5 : 0), age, j]);
  }
  rows.sort((x, y) => y[0] - x[0] || x[1] - y[1]);
  return { total: rows.length, jobs: rows.slice(0, limit).map(r => brief(d, r[2])), unknown_country: C.startsWith('?') ? C.slice(1) : undefined };
}

function detail(d, id) {
  const j = d.jobs.find(x => x.i === id); if (!j) return null;
  const co = j._co, tok = co.token;
  return {
    ...brief(d, j), department: j.d || null, summary: j.s || null, skills: j.k ? j.k.split(' ') : [],
    company: {
      name: co.name, type: co.type, sector: co.sector, hq: co.hq ? d.countries[co.hq]?.name || co.hq : null, website: co.domain ? `https://${co.domain}` : null,
      token: tok ? { symbol: tok.symbol, price_usd: tok.price, market_cap: money(tok.mcap), change_24h_pct: tok.change24h != null ? +tok.change24h.toFixed(2) : null, coingecko: tok.url } : null,
      tvl: co.tvl ? money(co.tvl.value) : null,
      reserves: co.por?.value ? { value: money(co.por.value), what: co.por.label, method: co.por.method, source: co.por.url } : null,
      quantum_readiness: co.quantum ? { status: co.quantum.status, note: co.quantum.note, as_of: co.quantum.asOf, source: co.quantum.source } : null,
    },
    data_updated: d.generatedAt,
  };
}

function stats(d) {
  const byC = {}, byS = {};
  for (const j of d.jobs) { for (const c of j.cc) byC[c] = (byC[c] || 0) + 1; const s = j._co.sector || 'unlabelled'; byS[s] = (byS[s] || 0) + 1; }
  const top = Object.entries(byC).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([c, n]) => ({ code: c, country: d.countries[c]?.name || c, jobs: n }));
  return { jobs: d.jobs.length, companies: Object.keys(d.companies).length, countries: Object.keys(byC).length, remote_jobs: d.jobs.filter(j => j.r).length, by_sector: byS, top_countries: top, data_updated: d.generatedAt };
}

const RO = { readOnlyHint: true, openWorldHint: false };
const TOOLS = [
  { name: 'search_jobs', title: 'Search web3 jobs', annotations: RO,
    description: "Search Arubaito's live web3 job board (1,500+ roles at crypto companies, DAOs and fintechs, refreshed daily). All filters are optional. Returns the best matches with pay, location and apply links.",
    inputSchema: { type: 'object', properties: {
      query: { type: 'string', description: 'Role, skill or company keywords, e.g. "solidity engineer", "community manager", "Coinbase". Every word must match.' },
      country: { type: 'string', description: 'Country name or 2-letter code (e.g. "Singapore", "GB"), or "remote" for remote roles.' },
      min_pay_usd: { type: 'number', description: 'Only roles whose listed yearly pay reaches at least this many US dollars.' },
      pay_type: { type: 'string', enum: ['volunteer', 'bounty', 'entry'], description: 'volunteer/unpaid roles, bounties and contributor work, or internships and entry-level roles.' },
      sector: { type: 'string', enum: ['defi', 'cefi', 'tradfi'], description: 'DeFi (protocols), CeFi (exchanges, custody, payments) or TradFi (banks and traditional finance).' },
      limit: { type: 'number', description: 'How many jobs to return (1-25, default 10).' },
    } } },
  { name: 'get_job', title: 'Get job details', annotations: RO,
    description: 'Full details for one job from search_jobs: summary, skills, apply link, and company facts (token price and market cap, TVL, proof of reserves, post-quantum readiness).',
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'The job id from search_jobs.' } }, required: ['id'] } },
  { name: 'job_stats', title: 'Job board overview', annotations: RO,
    description: 'Overview of the live board: total jobs, companies, remote roles, jobs per sector and the top countries. Useful before searching.',
    inputSchema: { type: 'object', properties: {} } },
  { name: 'search', title: 'Search (connector format)', annotations: RO,
    description: 'Search Arubaito web3 jobs by keywords (role, skill, company, country). Returns job ids to use with fetch. Same data as search_jobs, in the format ChatGPT connectors and deep research use.',
    inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] } },
  { name: 'fetch', title: 'Fetch a job (connector format)', annotations: RO,
    description: 'Get the full record of a job by id (from search).',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
];

const text = obj => ({ content: [{ type: 'text', text: typeof obj === 'string' ? obj : JSON.stringify(obj, null, 1) }] });
async function callTool(name, a = {}) {
  const d = await data();
  if (name === 'search_jobs') {
    const r = search(d, a);
    if (r.unknown_country) return text(`No country called "${r.unknown_country}" on the board. Call job_stats to see the countries with jobs.`);
    return text({ total_matches: r.total, showing: r.jobs.length, jobs: r.jobs, data_updated: d.generatedAt, tip: r.total ? 'Use get_job for full details. Share apply_url with the user.' : 'No exact matches. Try fewer keywords, a broader country (or "remote"), or drop the pay filter.' });
  }
  if (name === 'get_job') { const r = detail(d, String(a.id || '')); return r ? text(r) : { ...text(`No job with id "${a.id}". It may have closed; search again.`), isError: true }; }
  if (name === 'job_stats') return text(stats(d));
  if (name === 'search') {
    // free text: pull a country or "remote" out of the query, keep the rest as keywords
    let q = ` ${String(a.query || '').toLowerCase()} `, country = '';
    if (/\b(remote|anywhere|worldwide)\b/.test(q)) { country = 'remote'; q = q.replace(/\b(remote|anywhere|worldwide)\b/g, ' '); }
    else for (const [k, v] of [...Object.entries(ALIAS), ...Object.entries(d.countries).map(([c, v]) => [v.name.toLowerCase(), c])].sort((x, y) => y[0].length - x[0].length)) {
      if (q.includes(` ${k} `)) { country = v; q = q.replace(` ${k} `, ' '); break; }
    }
    let r = search(d, { query: q, country, limit: 10 });
    if (!r.total && q.trim().split(/\s+/).length > 1) r = search(d, { query: q.trim().split(/\s+/).slice(0, 2).join(' '), country, limit: 10 });
    return text({ results: r.jobs.map(j => ({ id: j.id, title: `${j.title} at ${j.company}`, url: j.apply_url })) });
  }
  if (name === 'fetch') {
    const r = detail(d, String(a.id || ''));
    if (!r) return { ...text(`No job with id "${a.id}".`), isError: true };
    const body = [`${r.title} at ${r.company.name}`, `Location: ${r.location}`, r.pay ? `Pay: ${r.pay}` : '', r.posted ? `Posted: ${r.posted}` : '', r.summary ? `\n${r.summary}` : '', r.skills.length ? `\nSkills: ${r.skills.join(', ')}` : ''].filter(Boolean).join('\n');
    return text({ id: r.id, title: `${r.title} at ${r.company.name}`, text: body, url: r.apply_url, metadata: { company: r.company, location: r.location, pay: r.pay, globe_url: r.globe_url } });
  }
  return { ...text(`Unknown tool ${name}`), isError: true };
}

const INSTRUCTIONS = "Arubaito is a private members club for web3 professionals with a live job globe at arubaito.app. Use search_jobs to find roles (filters: keywords, country or remote, minimum pay in USD, volunteer/bounty/entry, DeFi/CeFi/TradFi), then get_job for details. Always give users the apply_url. Pay is only what the employer listed; say so when it's missing.";

async function rpc(m) {
  const ok = result => ({ jsonrpc: '2.0', id: m.id, result }), err = (code, message) => ({ jsonrpc: '2.0', id: m.id ?? null, error: { code, message } });
  if (!m || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return err(-32600, 'Invalid request');
  if (m.id === undefined) return null; // notification: nothing to send back
  switch (m.method) {
    case 'initialize': {
      const v = VERSIONS.includes(m.params?.protocolVersion) ? m.params.protocolVersion : VERSIONS[0];
      return ok({ protocolVersion: v, capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'arubaito', title: 'Arubaito web3 jobs', version: '1.0.0', websiteUrl: SITE }, instructions: INSTRUCTIONS });
    }
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: TOOLS });
    case 'tools/call': try { return ok(await callTool(m.params?.name, m.params?.arguments || {})); } catch (e) { return ok({ ...text(`Arubaito error: ${e.message}`), isError: true }); }
    case 'resources/list': return ok({ resources: [] });
    case 'prompts/list': return ok({ prompts: [] });
    default: return err(-32601, `Method not found: ${m.method}`);
  }
}

export async function handle(req) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method === 'GET') {
    const accept = req.headers.get('accept') || '';
    if (accept.includes('text/event-stream')) return new Response('This server does not open SSE streams; use POST.', { status: 405, headers: { ...CORS, allow: 'POST, OPTIONS' } });
    return Response.json({ name: 'Arubaito MCP', about: 'Search live web3 jobs from Claude, ChatGPT, Grok, Gemini, Cursor and other MCP agents.', transport: 'streamable-http', url: new URL(req.url).href, tools: TOOLS.map(t => t.name), site: SITE }, { headers: CORS });
  }
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { ...CORS, allow: 'POST, GET, OPTIONS' } });
  let body; try { body = await req.json(); } catch { return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, { status: 400, headers: CORS }); }
  const out = Array.isArray(body) ? (await Promise.all(body.map(rpc))).filter(Boolean) : await rpc(body);
  if (out === null || (Array.isArray(out) && !out.length)) return new Response(null, { status: 202, headers: CORS });
  return Response.json(out, { headers: CORS });
}
