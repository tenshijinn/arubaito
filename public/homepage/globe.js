/*!
 * <arubaito-globe> — ASCII globe job board for arubaito.app
 * Drop-in web component. No dependencies.
 *
 *   <script src="/land.js"></script>            (or set land-src)
 *   <script type="module" src="/arubaito-globe.js"></script>
 *   <arubaito-globe src="/jobs.json"></arubaito-globe>
 *
 * Theme with CSS custom properties on the element or any ancestor:
 *   --ag-bg  --ag-ink  --ag-muted  --ag-faint  --ag-accent  --ag-font  --ag-card-bg
 * Attributes: src, land-src, speed (auto-rotate deg/s, default 4), font-size (px, default auto)
 */

const PHRASES = [
  'solidity engineer', 'rust developer', 'community manager', 'remote solana',
  'BD in dubai', 'compliance singapore', 'product designer', 'smart contract auditor',
  'devrel', 'growth marketing', 'quant trader', 'zk researcher', 'frontend react', 'dao contributor', 'community ambassador', 'intern',
  'stablecoin payments', 'head of ops', 'AI agent engineer',
];

const SYN = {
  dev: ['developer', 'engineer'], developer: ['developer', 'engineer'], engineer: ['engineer', 'developer', 'engineering'],
  swe: ['software engineer'], bd: ['business development', 'partnerships', ' bd'], biz: ['business development', 'partnerships'],
  solidity: ['solidity', 'smart contract', 'evm'], contract: ['contract', 'solidity'], rust: ['rust'], fe: ['frontend', 'front-end', 'front end'],
  frontend: ['frontend', 'front-end', 'front end'], backend: ['backend', 'back-end', 'back end'], fullstack: ['full stack', 'full-stack', 'fullstack'],
  design: ['design'], designer: ['designer', 'design'], ux: ['ux', 'user experience', 'product design'], marketing: ['marketing', 'growth', 'brand'],
  community: ['community', 'ambassador', 'social'], compliance: ['compliance', 'aml', 'kyc', 'regulatory', 'mlro'], legal: ['legal', 'counsel', 'lawyer'],
  ops: ['operations', 'ops'], pm: ['product manager', 'product management'], quant: ['quant', 'trader', 'trading'], trader: ['trader', 'trading'],
  devrel: ['devrel', 'developer relations', 'developer advocate'], security: ['security', 'audit', 'appsec'], auditor: ['auditor', 'audit', 'security'],
  data: ['data', 'analyst', 'analytics'], ai: [' ai', 'ai ', 'machine learning', ' ml ', 'llm', 'agent'], ml: ['machine learning', ' ml ', 'ai '],
  zk: ['zk', 'zero-knowledge', 'zero knowledge'], intern: ['intern', 'graduate', 'campus'], uae: ['uae', 'dubai', 'abu dhabi'], usa: ['united states', 'usa', ' us'],
  uk: ['united kingdom', 'london', ' uk'], sales: ['sales', 'account executive', 'account manager'], hr: ['people', 'talent', 'recruit', ' hr'],
};

const TYPE_LABEL = { cex: 'Exchange', defi: 'DeFi', chain: 'L1 / L2', dao: 'DAO / Foundation', infra: 'Infra', wallet: 'Wallet', stablecoin: 'Stablecoin', security: 'Security', marketplace: 'Marketplace', trading: 'Trading' };

const isEntry = j => /\b(intern(ship)?|graduate|campus|junior|entry[- ]level|trainee|apprentice|new grad)\b/i.test(j.t) || (j.pay && j.pay.max < 40000);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : '#');
const money = v => v == null ? '—' : v >= 1e12 ? `$${(v / 1e12).toFixed(2)}T` : v >= 1e9 ? `$${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `$${(v / 1e3).toFixed(1)}K` : `$${v.toFixed(0)}`;
const price = v => v == null ? '—' : v >= 1000 ? `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}` : v >= 1 ? `$${v.toFixed(2)}` : v >= 0.01 ? `$${v.toFixed(4)}` : `$${v.toPrecision(3)}`;
const ago = iso => { if (!iso) return ''; const d = (Date.now() - new Date(iso)) / 864e5; if (!isFinite(d)) return ''; return d < 1 ? 'today' : d < 2 ? '1d ago' : d < 30 ? `${Math.floor(d)}d ago` : d < 365 ? `${Math.floor(d / 30)}mo ago` : `${Math.floor(d / 365)}y ago`; };
const D2R = Math.PI / 180;

// AI search: monotone marks of the agents that can use the Arubaito MCP (lobehub icons, MIT)
const PLATFORMS = [
  ["Claude", "<path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\"></path>"],
  ["ChatGPT", "<path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path>"],
  ["Grok", "<path d=\"M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815\"></path>"],
  ["Gemini", "<path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\"></path>"],
  ["Cursor", "<path d=\"M22.106 5.68L12.5.135a.998.998 0 00-.998 0L1.893 5.68a.84.84 0 00-.419.726v11.186c0 .3.16.577.42.727l9.607 5.547a.999.999 0 00.998 0l9.608-5.547a.84.84 0 00.42-.727V6.407a.84.84 0 00-.42-.726zm-.603 1.176L12.228 22.92c-.063.108-.228.064-.228-.061V12.34a.59.59 0 00-.295-.51l-9.11-5.26c-.107-.062-.063-.228.062-.228h18.55c.264 0 .428.286.296.514z\"></path>"],
  ["Perplexity", "<path d=\"M19.785 0v7.272H22.5V17.62h-2.935V24l-7.037-6.194v6.145h-1.091v-6.152L4.392 24v-6.465H1.5V7.188h2.884V0l7.053 6.494V.19h1.09v6.49L19.786 0zm-7.257 9.044v7.319l5.946 5.234V14.44l-5.946-5.397zm-1.099-.08l-5.946 5.398v7.235l5.946-5.234V8.965zm8.136 7.58h1.844V8.349H13.46l6.105 5.54v2.655zm-8.982-8.28H2.59v8.195h1.8v-2.576l6.192-5.62zM5.475 2.476v4.71h5.115l-5.115-4.71zm13.219 0l-5.115 4.71h5.115v-4.71z\"></path>"],
  ["any MCP agent", "<path d=\"M15.688 2.343a2.588 2.588 0 00-3.61 0l-9.626 9.44a.863.863 0 01-1.203 0 .823.823 0 010-1.18l9.626-9.44a4.313 4.313 0 016.016 0 4.116 4.116 0 011.204 3.54 4.3 4.3 0 013.609 1.18l.05.05a4.115 4.115 0 010 5.9l-8.706 8.537a.274.274 0 000 .393l1.788 1.754a.823.823 0 010 1.18.863.863 0 01-1.203 0l-1.788-1.753a1.92 1.92 0 010-2.754l8.706-8.538a2.47 2.47 0 000-3.54l-.05-.049a2.588 2.588 0 00-3.607-.003l-7.172 7.034-.002.002-.098.097a.863.863 0 01-1.204 0 .823.823 0 010-1.18l7.273-7.133a2.47 2.47 0 00-.003-3.537z\"></path><path d=\"M14.485 4.703a.823.823 0 000-1.18.863.863 0 00-1.204 0l-7.119 6.982a4.115 4.115 0 000 5.9 4.314 4.314 0 006.016 0l7.12-6.982a.823.823 0 000-1.18.863.863 0 00-1.204 0l-7.119 6.982a2.588 2.588 0 01-3.61 0 2.47 2.47 0 010-3.54l7.12-6.982z\"></path>"]
];

const AI_PHRASES = ['small team, real-world impact', 'paid in USDC', 'visa sponsorship', 'equity or token grants', 'async, no meetings culture', 'mission: financial access', '4-day week', 'Solana ecosystem only'];
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };

function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}

const CSS = `
:host{--bg:var(--ag-bg,#f3ead9);--ink:var(--ag-ink,#181818);--muted:var(--ag-muted,#7b776f);--faint:var(--ag-faint,#c9c0b0);--accent:var(--ag-accent,#dc605f);--font:var(--ag-font,'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,monospace);--card:var(--ag-card-bg,#f8f2e7);
 display:block;position:relative;width:100%;height:100%;min-height:360px;font-family:var(--font);color:var(--ink);-webkit-tap-highlight-color:transparent;outline:none}
*{box-sizing:border-box}
.wrap{position:absolute;inset:0;overflow:visible}
canvas{z-index:0}.search{z-index:1}
canvas{position:absolute;left:0;top:0;width:100%;height:100%;cursor:grab;touch-action:pan-y}
canvas.dragging{cursor:grabbing}canvas.onpin{cursor:pointer}
.search{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 16px 4px;pointer-events:none}
.q{pointer-events:auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 10px;font-size:14px;max-width:100%;margin:0}
.q .lbl{color:var(--muted);white-space:nowrap}
.grp{display:inline-flex;align-items:center;gap:10px;white-space:nowrap}
.f{font:inherit;font-size:14px;line-height:1.2;color:var(--ink);background-color:transparent;border:1px solid var(--faint);border-radius:10px;padding:9px 12px;outline:0;transition:border-color .15s,box-shadow .15s;box-shadow:inset 0 1px 0 rgba(0,0,0,.03)}
.f:hover{border-color:var(--muted)}
.f:focus,.f:focus-visible{border-color:var(--ink);box-shadow:0 0 0 3px rgba(220,96,95,.18)}
input.f{width:25ch;padding-left:34px;caret-color:var(--accent);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%237b776f' stroke-width='1.6'%3E%3Ccircle cx='7' cy='7' r='5'/%3E%3Cpath d='M11 11l3.5 3.5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:11px center}
input.f::placeholder{color:var(--muted);opacity:.5}
input.f::-webkit-search-cancel-button,input.f::-webkit-search-decoration{-webkit-appearance:none;display:none}
select.f option{background:var(--bg);color:var(--ink)}
select.f{appearance:none;-webkit-appearance:none;cursor:pointer;padding-right:32px;max-width:32ch;text-overflow:ellipsis;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23181818' stroke-width='1.6'%3E%3Cpath d='M1 1.5l5 5 5-5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center}
.meta{margin-left:auto;min-height:38px;pointer-events:auto;font-size:11px;letter-spacing:.01em;text-transform:none;color:var(--muted);display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.meta .count{display:contents}
.meta .pl{border:1px solid var(--faint);border-radius:99px;padding:7px 9px;white-space:nowrap}
.meta b{color:var(--ink);font-weight:500}
.meta button{font:inherit;letter-spacing:inherit;text-transform:inherit;color:var(--ink);background:transparent;border:1px solid var(--faint);border-radius:99px;padding:7px 9px;cursor:pointer;white-space:nowrap}
.meta button:hover{border-color:var(--ink)}
.meta button[hidden]{display:none}
.tip{position:absolute;pointer-events:none;font-size:11px;letter-spacing:.12em;text-transform:uppercase;background:var(--ink);color:var(--bg);padding:4px 8px;border-radius:99px;transform:translate(-50%,-150%);white-space:nowrap;opacity:0;transition:opacity .12s}
.tip.on{opacity:1}
.card{position:absolute;z-index:20;width:330px;max-width:calc(100% - 24px);max-height:calc(100% - 96px);overflow:auto;background:var(--card);border:1px solid var(--ink);border-radius:14px;padding:14px 16px 16px;box-shadow:6px 6px 0 var(--ink);font-size:12.5px;line-height:1.45;opacity:0;transform:translateY(4px) scale(.98);transition:opacity .14s,transform .14s;pointer-events:none;scrollbar-width:thin}
.card.on{opacity:1;transform:none;pointer-events:auto}
.card.sheet{left:8px!important;right:8px;bottom:84px;top:auto!important;width:auto;max-width:none;max-height:calc(100% - 100px)}
.hd{display:flex;align-items:center;justify-content:space-between;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:10px;gap:8px}
.pg{display:flex;align-items:center;gap:6px;white-space:nowrap}
.pg button,.x{font:inherit;background:none;border:1px solid var(--faint);border-radius:99px;color:var(--ink);cursor:pointer;padding:1px 8px;line-height:1.6}
.pg button:hover,.x:hover{border-color:var(--ink)}
.pg button:disabled{opacity:.3;cursor:default}
.co{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;color:var(--muted)}
.co strong{color:var(--ink);font-weight:500}
.lg{width:30px;height:30px;border-radius:8px;border:1px solid var(--faint);display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;background:var(--bg)}
.lg img{width:22px;height:22px;object-fit:contain}
.lg b{font-size:13px;font-weight:500;color:var(--ink)}
.ti{width:16px;height:16px;vertical-align:-3px;margin-right:2px}
.chip{font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;border:1px solid var(--faint);border-radius:99px;padding:0 7px;color:var(--muted)}
.chip.r{border-color:var(--accent);color:var(--accent)}
h3{font-size:16px;line-height:1.3;font-weight:500;margin:6px 0 4px;letter-spacing:-.01em}
.sub{font-size:11px;color:var(--muted);margin-bottom:8px}
.syn{margin:0 0 8px;color:#3a3833;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.blk{border-top:1px dashed var(--faint);padding:6px 0 0;margin-top:6px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
.row{display:flex;justify-content:space-between;gap:10px;font-size:11.5px;padding:1px 0}
.row span:first-child{color:var(--muted);letter-spacing:.04em}
.row a{color:inherit}
.tk{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;font-size:13px}
.tk .sym{color:var(--accent);font-weight:500}
.up{color:#3c8a4f}.dn{color:var(--accent)}
.note{font-size:10.5px;color:var(--muted);margin-top:3px}
.qb{display:inline-block;font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;border-radius:99px;padding:1px 8px;border:1px solid}
.qb.pq{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.qb.roadmap{border-color:var(--ink);color:var(--ink)}
.qb.none{border-color:var(--accent);color:var(--accent)}
.cta{display:flex;gap:8px;align-items:center;position:sticky;bottom:-16px;margin:8px -16px -16px;padding:10px 16px 16px;background:linear-gradient(to bottom,transparent,var(--card) 35%)}
.card a:not(.go){color:var(--ink);text-underline-offset:2px}
.go{flex:1;display:inline-flex;justify-content:center;align-items:center;gap:6px;background:var(--ink);color:var(--bg);text-decoration:none;border-radius:99px;padding:9px 14px;font-size:13px;letter-spacing:.02em}
.go:hover{background:#000}
.src{font-size:10px;color:var(--muted);margin-top:8px;letter-spacing:.04em}
.src a{color:inherit}
.empty{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);text-align:center;pointer-events:none;opacity:0;transition:opacity .2s}
.empty.on{opacity:1}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.top{position:absolute;top:2px;left:2px;right:2px;z-index:3;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px 10px;pointer-events:none}
.mode{pointer-events:auto;display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.seg{position:relative;display:inline-flex;border:1px solid var(--faint);border-radius:99px;padding:3px;background:transparent}
.seg button{position:relative;z-index:1;font:inherit;font-size:12px;letter-spacing:.01em;text-transform:none;background:none;border:0;border-radius:99px;padding:6px 10px;color:var(--muted);cursor:pointer;transition:color .25s;display:inline-flex;align-items:center;gap:6px}
.seg button[aria-pressed=true]{color:var(--bg)}
.seg .knob{position:absolute;z-index:0;top:3px;bottom:3px;left:3px;border-radius:99px;background:var(--ink);transition:transform .35s cubic-bezier(.3,.7,.2,1),width .35s cubic-bezier(.3,.7,.2,1)}
.seg .spark{font-size:11px;line-height:1}
.seg button[data-m=ai][aria-pressed=true] .spark{animation:tw 2.4s ease-in-out infinite}
@keyframes tw{50%{opacity:.35;transform:scale(.8)}}
.q[hidden],.mcp[hidden],.meta[hidden],.acc[hidden]{display:none}
.acc{pointer-events:auto;width:min(640px,100%)}
.ah{display:none}
.ab{display:grid;grid-template-rows:1fr}
.abi{min-height:0;overflow:hidden;display:flex;flex-direction:column;align-items:center;gap:8px}
.search.ai .acc{border-top:1px solid var(--faint)}
.search.ai .acc.a2{border-bottom:1px solid var(--faint)}
.search.ai .ah{display:flex;align-items:center;gap:12px;width:100%;font:inherit;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink);background:none;border:0;padding:10px 4px;cursor:pointer;text-align:left}
.search.ai .ah .sum{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--muted);letter-spacing:.02em;text-transform:none;font-size:12px;text-align:right;transition:opacity .25s}
.search.ai .acc.open .ah .sum{opacity:0}
.ah .sum svg{width:13px;height:13px;vertical-align:-2px;margin:0 3px}
.chev{width:8px;height:8px;border-right:1.4px solid var(--ink);border-bottom:1.4px solid var(--ink);transform:rotate(45deg) translate(-2px,-2px);transition:transform .3s;flex:none;margin-right:4px}
.acc.open .chev{transform:rotate(-135deg) translate(-1px,-1px)}
.search.ai .ab{grid-template-rows:0fr;transition:grid-template-rows .35s cubic-bezier(.3,.7,.2,1)}
.search.ai .acc.open .ab{grid-template-rows:1fr}
.search.ai .acc.open .abi{padding:2px 0 12px}
@media (max-width:560px){.top{justify-content:center}.meta{margin:0 auto;justify-content:center}}
input.f.ai-in{width:min(40ch,70vw);background-image:none;padding-left:34px}
.aiw{position:relative;display:inline-flex}
.aiw::before{content:'✦';position:absolute;left:12px;top:50%;transform:translateY(-52%);color:var(--accent);font-size:13px;pointer-events:none}
.mcp{pointer-events:auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;font-size:13px}
.mcp .lbl{color:var(--muted);white-space:nowrap}
.plat{display:inline-flex;align-items:center;gap:7px;min-width:13ch;color:var(--ink);transition:opacity .35s,transform .35s}
.plat.out{opacity:0;transform:translateY(4px)}
.plat svg{width:17px;height:17px;flex:none}
.mfield{display:inline-flex;align-items:center;border:1px solid var(--faint);border-radius:10px;padding:3px 3px 3px 12px;gap:8px;transition:border-color .15s}
.mfield:hover{border-color:var(--muted)}
.mfield code{font:inherit;font-size:12.5px;color:var(--ink);user-select:all;white-space:nowrap;max-width:min(30ch,48vw);overflow:hidden;text-overflow:ellipsis;direction:rtl;text-align:left}
.mfield button{font:inherit;font-size:11px;letter-spacing:.12em;text-transform:uppercase;background:var(--ink);color:var(--bg);border:0;border-radius:7px;padding:6px 10px;cursor:pointer;min-width:8ch}
.mfield button:hover{background:#000}
.mcp{flex-direction:column;gap:7px}
.step{display:flex;align-items:center;gap:9px;flex-wrap:wrap;justify-content:center}
.step>b{font-weight:500;font-size:10.5px;width:18px;height:18px;border-radius:99px;border:1px solid var(--ink);display:inline-flex;align-items:center;justify-content:center;flex:none}
.pf code{direction:ltr;max-width:min(38ch,56vw);overflow:hidden;text-overflow:ellipsis;color:var(--muted);user-select:none}
.mfield button{white-space:nowrap}
.airead{color:var(--ink);text-transform:none;letter-spacing:.02em}
@media (max-width:560px){.q{font-size:13px}.grp{flex-wrap:wrap;justify-content:center;white-space:normal}input.f{width:100%}.q .lbl{font-size:13px}.meta{font-size:10px}}
`;

class ArubaitoGlobe extends HTMLElement {
  constructor() {
    super();
    this.yaw = -10 * D2R; this.pitch = 18 * D2R;   // start over Europe / Africa → Asia rotates in
    this.vYaw = 0; this.vPitch = 0;
    this.lastInteract = 0; this.anim = null;
    this.pins = []; this.visible = [];
    this.hover = null; this.open = null; this.sticky = false; this.idx = 0;
    this.query = ''; this.matches = null;
    this.priceCache = new Map();
  }

  async connectedCallback() {
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style>
      <div class="wrap">
        <canvas aria-label="Globe of web3 jobs. Drag or use arrow keys to rotate."></canvas>
        <div class="tip"></div>
        <div class="empty">no roles match — try another keyword</div>
        <article class="card" role="dialog" aria-live="polite"></article>
        <div class="top">
          <div class="mode" role="group" aria-label="Search jobs"><span>search jobs</span>
              <div class="seg"><i class="knob"></i><button type="button" data-m="manual" aria-pressed="true">Manual Search</button><button type="button" data-m="ai" aria-pressed="false"><span class="spark">✦</span>AI Search</button></div>
          </div>
          <div class="meta"><span class="count"><span class="pl">loading roles…</span></span><button class="anywhere" hidden></button></div>
        </div>
        <div class="search">
          <section class="acc a1 open">
            <button type="button" class="ah" aria-expanded="true"><span class="at">Ask your AI</span><span class="sum"></span><i class="chev"></i></button>
            <div class="ab"><div class="abi">
          <form class="q man" role="search" onsubmit="return false">
            <span class="grp"><label class="lbl" for="ag-q">find role in</label>
            <input id="ag-q" class="f" type="search" autocomplete="off" spellcheck="false" aria-label="Job title or keyword"></span>
            <span class="grp"><label class="lbl" for="ag-c">in</label>
            <select id="ag-c" class="f cty" aria-label="Country"><option value="">anywhere</option></select>
            <label class="lbl" for="ag-p">that pays</label>
            <select id="ag-p" class="f pay" aria-label="Minimum salary">
              <option value="0">any pay</option>
              <option value="unpaid">volunteer</option>
              <option value="bounty">bounties</option>
              <option value="entry">intern / entry</option>
              <option value="30000">$30K+</option><option value="50000">$50K+</option><option value="80000">$80K+</option><option value="100000">$100K+</option>
              <option value="150000">$150K+</option><option value="200000">$200K+</option><option value="250000">$250K+</option>
            </select></span>
            <span class="grp"><label class="lbl" for="ag-s">at a</label>
            <select id="ag-s" class="f sec" aria-label="Sector">
              <option value="">DeFi, CeFi or TradFi</option><option value="defi">DeFi</option><option value="cefi">CeFi</option><option value="tradfi">TradFi</option>
            </select><span class="lbl">company</span></span>
          </form>
          <div class="q ai mcp" hidden>
            <span class="step"><b>2</b><span class="lbl">Copy your job search prompt</span>
            <span class="mfield pf"><code class="ptxt"></code><button type="button" class="copyp" aria-label="Copy your prompt">copy prompt</button></span></span>
          </div>
            </div></div>
          </section>
          <section class="acc a2" hidden>
            <button type="button" class="ah" aria-expanded="false"><span class="at">Connect your AI</span><span class="sum"></span><i class="chev"></i></button>
            <div class="ab"><div class="abi">
          <div class="mcp">
            <span class="step"><b>1</b><span class="lbl">connect Arubaito to</span><span class="plat" aria-live="off"></span>
            <span class="mfield"><code class="murl"></code><button type="button" class="copy" aria-label="Copy the Arubaito MCP address">copy</button></span></span>
          </div>
            </div></div>
          </section>
        </div>
        <div class="sr" aria-live="polite"></div>
      </div>`;
    this.$ = s => root.querySelector(s);
    this.canvas = this.$('canvas'); this.ctx = this.canvas.getContext('2d');
    this.card = this.$('.card'); this.tip = this.$('.tip'); this.input = this.$('#ag-q'); this.aiInput = this.$('#ag-ai'); this.mode = 'manual'; this.ai = 0; this.aiGoal = 0; this.aiTerms = null; this.cty = this.$('.cty'); this.paySel = this.$('.pay'); this.secSel = this.$('.sec'); this.sector = ''; this.country = ''; this.minPay = 0;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.speed = (parseFloat(this.getAttribute('speed')) || 4) * D2R; // rad / s
    this.tabIndex = this.tabIndex >= 0 ? this.tabIndex : 0;

    await this.loadLand();
    this.bind();
    this.resize();
    new ResizeObserver(() => this.resize()).observe(this);
    this.io = new IntersectionObserver(([e]) => { this.inView = e.isIntersecting; }, { threshold: 0.05 });
    this.io.observe(this);
    this.placeholderLoop(); this.platLoop(); this.seedRings();
    this.loop = this.loop.bind(this); this.t0 = performance.now(); requestAnimationFrame(this.loop);
    this.loadData();
  }

  // ── data ───────────────────────────────────────────────────────────────────
  async loadLand() {
    if (!window.ARUBAITO_LAND) await loadScript(this.getAttribute('land-src') || new URL('./land.js', import.meta.url).href);
    const { w, h, b64 } = window.ARUBAITO_LAND;
    const bin = atob(b64); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    this.land = { w, h, bytes };
  }
  isLand(lat, lng) {
    const { w, h, bytes } = this.land;
    let x = Math.floor((lng + 180) / 360 * w); x = ((x % w) + w) % w;
    const y = Math.min(h - 1, Math.max(0, Math.floor((90 - lat) / 180 * h)));
    const i = y * w + x; return (bytes[i >> 3] >> (7 - (i & 7))) & 1;
  }

  async loadData() {
    try {
      this.data = await fetch(this.getAttribute('src') || './jobs.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(r.status)).catch(() => window.ARUBAITO_JOBS);
    } catch (e) { this.$('.count').textContent = 'could not load jobs'; return; }
    const { jobs, companies, countries } = this.data;
    for (const j of jobs) {
      const co = companies[j.c] || {};
      const cn = j.cc.map(c => countries[c]?.name || c).join(' ');
      j._co = co;
      j._h = ` ${j.t} ${co.name || ''} ${j.l} ${cn} ${j.d || ''} ${TYPE_LABEL[co.type] || ''} ${co.type === 'dao' ? 'dao' : ''} ${co.token?.symbol || ''} ${j.r ? 'remote' : ''} ${j.bty ? 'bounty contributor' : ''} ${co.sector || ''} ${j.vol ? 'volunteer unpaid' : ''} ${j.k || ''} `.toLowerCase();
    }
    const counts = {}; for (const j of jobs) for (const c of j.cc) counts[c] = (counts[c] || 0) + 1;
    this.cty.innerHTML = `<option value="">anywhere</option><option value="REMOTE">remote</option>` +
      Object.keys(counts).sort((a, b) => counts[b] - counts[a]).map(c => `<option value="${c}">${esc(countries[c]?.name || c)} · ${counts[c]}</option>`).join('');
    const cnt = { unpaid: jobs.filter(j => j.vol).length, bounty: jobs.filter(j => j.bty || j.vol).length, entry: jobs.filter(isEntry).length };
    for (const o of this.paySel.options) {
      if (o.value in cnt) { o.textContent = `${o.textContent.split(' · ')[0]} · ${cnt[o.value]}`; o.disabled = !cnt[o.value]; }
      else if (+o.value > 0) { const n = jobs.filter(j => j.pay && j.pay.max >= +o.value).length; o.textContent = `${o.textContent.split(' · ')[0]} · ${n}`; o.disabled = !n; }
    }
    for (const o of this.secSel.options) if (o.value) { const n = jobs.filter(j => j._co.sector === o.value).length; o.textContent = `${o.textContent.split(' · ')[0]} · ${n}`; o.disabled = !n; }
    this.applyQuery('');
    this.detectCountry().then(iso => {
      if (!iso || !counts[iso] || this.cty.value || this.open) return;   // no roles there → stay on "anywhere"
      this.country = iso; this.cty.value = iso; this.applyQuery(this.input.value); this.focusCountry();
    });
    // Deep link: <arubaito-globe job="<id>"> or ?job=<id> or /j/<id> opens straight onto that role
    const want = this.getAttribute('job') || new URLSearchParams(location.search).get('job') || (location.pathname.match(/\/j\/([\w-]+)/) || [])[1];
    if (want) this.openJob(want);
  }
  openJob(id) {
    const job = this.data.jobs.find(j => j.i === id);
    if (!job) { this.dispatchEvent(new CustomEvent('job-missing', { detail: { id }, bubbles: true, composed: true })); return false; }
    const pin = job.cc.length ? this.pins.find(p => p.iso === job.cc[0]) : this.anyPin();
    if (!pin) return false;
    this.openPin(pin, true); this.idx = Math.max(0, pin.jobs.indexOf(job)); this.renderCard();
    return true;
  }

  applyQuery(q) {
    this.query = q.trim().toLowerCase();
    const { jobs, countries } = this.data;
    const terms = this.query.split(/\s+/).filter(Boolean);
    const match = j => terms.every(t => (SYN[t] || [t]).some(a => j._h.includes(a)));
    const payOk = j => !this.minPay || (this.minPay === 'unpaid' ? j.vol : this.minPay === 'bounty' ? (j.bty || j.vol) : this.minPay === 'entry' ? isEntry(j) : (j.pay && j.pay.max >= this.minPay));
    const secOk = j => !this.sector || j._co.sector === this.sector;
    const base = jobs.filter(j => (!terms.length || match(j)) && payOk(j) && secOk(j));
    const C = this.country;
    const inC = j => !C || (C === 'REMOTE' ? j.r : j.cc.includes(C));
    const list = base.filter(inC);
    // cluster by country (a job listing several countries pins to each)
    const by = new Map(); const anywhere = [];
    for (const j of (C && C !== 'REMOTE' ? base : list)) {
      if (!j.cc.length) { anywhere.push(j); continue; }
      for (const iso of j.cc) { if (!by.has(iso)) by.set(iso, []); by.get(iso).push(j); }
    }
    const prev = new Map(this.pins.map(p => [p.iso, p]));
    this.pins = [...by].map(([iso, js]) => {
      const c = countries[iso]; const la = c.lat * D2R, lo = c.lng * D2R;
      js.sort((a, b) => (b.p || '').localeCompare(a.p || ''));
      return { iso, name: c.name, jobs: js, dim: !!C && C !== 'REMOTE' && iso !== C, v: [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], born: prev.get(iso)?.born ?? performance.now() };
    }).sort((a, b) => a.jobs.length - b.jobs.length);
    this.anywhere = anywhere.sort((a, b) => (b.p || '').localeCompare(a.p || ''));
    const n = list.length, nc = this.pins.filter(p => !p.dim).length;
    const where = C === 'REMOTE' ? ' remote' : C ? ` in ${countries[C]?.name || C}` : '';
    const pill = h => `<span class="pl">${h}</span>`;   // shown as pills on the switch's line, top right
    this.$('.count').innerHTML = pill(`<b>${base.length.toLocaleString()}</b> job${base.length === 1 ? '' : 's'} worldwide`);
    if (C && C !== 'REMOTE') anywhere.length = 0;
    const any = this.$('.anywhere'); any.hidden = !anywhere.length; any.textContent = `◌ ${anywhere.length} anywhere`;
    this.$('.empty').classList.toggle('on', !n);
    this.$('.sr').textContent = `${n} roles in ${nc} countries`; this.lastCount = n;
    const th = this.$('.top').offsetHeight; if (th !== this._th) { this._th = th; requestAnimationFrame(() => this.resize()); }
    if (this.mode === 'ai') this.updatePrompt();
    if (this.open) { // keep the open card in sync with the filter
      const p = this.open.iso === '__any' ? (anywhere.length ? this.anyPin() : null) : this.pins.find(x => x.iso === this.open.iso);
      if (p) { this.open = p; this.idx = Math.min(this.idx, p.jobs.length - 1); this.renderCard(); } else this.closeCard();
    }
  }
  // Visitor country: `country` attribute (set it server-side from Cloudflare/Vercel headers if you can),
  // else ipapi.co (sends the visitor's IP to a third party), else a guess from the browser time zone.
  async detectCountry() {
    const a = (this.getAttribute('country') || '').toUpperCase(); if (/^[A-Z]{2}$/.test(a)) return a;
    if (this.getAttribute('geo') !== 'off') {
      try { const t = (await (await fetch('https://ipapi.co/country/', { signal: AbortSignal.timeout(1500) })).text()).trim(); if (/^[A-Z]{2}$/.test(t)) return t; } catch {}
    }
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const TZ = { 'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Amsterdam': 'NL', 'Europe/Zurich': 'CH', 'Europe/Vienna': 'AT', 'Europe/Madrid': 'ES', 'Europe/Lisbon': 'PT', 'Europe/Rome': 'IT', 'Europe/Warsaw': 'PL', 'Europe/Istanbul': 'TR', 'Asia/Dubai': 'AE', 'Asia/Singapore': 'SG', 'Asia/Hong_Kong': 'HK', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Taipei': 'TW', 'Asia/Kolkata': 'IN', 'Asia/Kuala_Lumpur': 'MY', 'Australia/Sydney': 'AU', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Sao_Paulo': 'BR', 'America/Argentina/Buenos_Aires': 'AR', 'America/Mexico_City': 'MX' };
    if (TZ[tz]) return TZ[tz];
    if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Anchorage)/.test(tz)) return 'US';
    return null;
  }
  focusCountry() {
    const c = this.data.countries[this.country]; if (!c || this.open) return;
    let ty = -c.lng * D2R; while (ty - this.yaw > Math.PI) ty -= 2 * Math.PI; while (ty - this.yaw < -Math.PI) ty += 2 * Math.PI;
    this.anim = { y0: this.yaw, p0: this.pitch, y1: ty, p1: this.clampP(c.lat * D2R * 0.8), t0: performance.now(), d: this.reduced ? 1 : 900 };
    this.touch();
  }
  asset(p) { try { return new URL(p, new URL(this.getAttribute('src') || './jobs.json', location.href)).href; } catch { return p; } }
  anyPin() { return { iso: '__any', name: 'Remote · anywhere', jobs: this.anywhere }; }

  // ── input ──────────────────────────────────────────────────────────────────
  bind() {
    const cv = this.canvas;
    let down = null, moved = 0;
    cv.addEventListener('pointerdown', e => {
      down = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0;
      cv.setPointerCapture(e.pointerId); this.anim = null; this.touch();
    });
    cv.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect(); const mx = e.clientX - r.left, my = e.clientY - r.top;
      if (down) {
        const dx = e.clientX - down.x, dy = e.clientY - down.y; moved += Math.abs(dx) + Math.abs(dy);
        if (moved > 4) cv.classList.add('dragging');
        const k = 1 / this.R; this.yaw += dx * k; this.pitch = this.clampP(this.pitch + dy * k);
        const dt = Math.max(8, performance.now() - down.t);
        this.vYaw = dx * k / dt * 16; this.vPitch = dy * k / dt * 16;
        down.x = e.clientX; down.y = e.clientY; down.t = performance.now(); this.touch();
        return;
      }
      this.overGlobe = (mx - this.cx) ** 2 + (my - this.cy) ** 2 < (this.R + 14) ** 2;
      if (e.pointerType === 'mouse') this.setHover(this.pick(mx, my));
    });
    const up = e => {
      if (!down) return;
      cv.classList.remove('dragging');
      if (moved < 6) { // a tap / click
        const r = cv.getBoundingClientRect(); const p = this.pick(e.clientX - r.left, e.clientY - r.top);
        if (p) this.openPin(p, true); else if (this.sticky) this.closeCard();
        this.vYaw = this.vPitch = 0;
      }
      down = null;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { this.overGlobe = false; if (!down) this.setHover(null); });

    this.card.addEventListener('pointerenter', () => clearTimeout(this.hideT));
    this.card.addEventListener('pointerleave', () => { if (!this.sticky) this.scheduleHide(); });
    this.card.addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const a = b.dataset.act;
      if (a === 'prev') this.page(-1); else if (a === 'next') this.page(1); else if (a === 'close') this.closeCard();
      else if (a === 'pin') this.sticky = true;
    });
    this.$('.anywhere').addEventListener('click', () => this.openPin(this.anyPin(), true));

    this.cty.addEventListener('change', () => { this.country = this.cty.value; this.applyQuery(this.input.value); this.focusCountry(); });
    this.secSel.addEventListener('change', () => { this.sector = this.secSel.value; this.applyQuery(this.input.value); });
    this.paySel.addEventListener('change', () => { this.minPay = isNaN(+this.paySel.value) ? this.paySel.value : +this.paySel.value; this.applyQuery(this.input.value); });
    let qt; this.input.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => this.applyQuery(this.input.value), 110); });
    this.input.addEventListener('keydown', e => { if (e.key === 'Escape') { this.input.value = ''; this.applyQuery(''); } });
    this.$('.seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.setMode(b.dataset.m); });
    this.$('.copy').addEventListener('click', () => this.copyText(this.mcpUrl, this.$('.copy'), 'copy'));
    this.shadowRoot.querySelectorAll('.acc .ah').forEach(h => h.addEventListener('click', () => this.openAcc(h.parentElement.classList.contains('a1') ? 'a1' : 'a2')));
    this.shadowRoot.querySelectorAll('.ab').forEach(b => b.addEventListener('transitionend', e => { if (e.propertyName === 'grid-template-rows') this.resize(); }));
    this.$('.copyp').addEventListener('click', () => this.copyText(this.buildPrompt(), this.$('.copyp'), 'copy prompt'));
    requestAnimationFrame(() => this.placeKnob());

    window.addEventListener('keydown', e => {
      const tag = (e.composedPath()[0]?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.composedPath()[0]?.isContentEditable) return;
      if (!this.inView) return;
      const step = 0.022; // ≈18° per press, key-repeat to keep spinning
      if (e.key === 'ArrowLeft') { this.vYaw += step; e.preventDefault(); }
      else if (e.key === 'ArrowRight') { this.vYaw -= step; e.preventDefault(); }
      else if (e.key === 'ArrowUp' && document.activeElement === this) { this.vPitch -= step * 0.6; e.preventDefault(); }
      else if (e.key === 'ArrowDown' && document.activeElement === this) { this.vPitch += step * 0.6; e.preventDefault(); }
      else if (e.key === 'Escape') this.closeCard();
      else if (this.open && (e.key === ']' || e.key === '.')) this.page(1);
      else if (this.open && (e.key === '[' || e.key === ',')) this.page(-1);
      else return;
      this.anim = null; this.touch();
    });
  }
  touch() { this.lastInteract = performance.now(); }
  clampP(p) { return Math.max(-60 * D2R, Math.min(60 * D2R, p)); }

  pick(mx, my) {
    let best = null, bd = 18 * 18;
    for (const p of this.visible) { if (p.dim) continue; const d = (p.sx - mx) ** 2 + (p.sy - my) ** 2; if (d < bd + p.size * p.size * 0.25) { bd = d; best = p; } }
    return best;
  }
  setHover(p) {
    this.hover = p;
    this.canvas.classList.toggle('onpin', !!p);
    if (p) {
      this.tip.textContent = `${p.name} · ${p.jobs.length}`; this.tip.classList.add('on');
      if (!this.sticky) { clearTimeout(this.hideT); if (this.open !== p) { this.open = p; this.idx = 0; this.renderCard(); } }
    } else {
      this.tip.classList.remove('on');
      if (!this.sticky && this.open) this.scheduleHide();
    }
  }
  scheduleHide() { clearTimeout(this.hideT); this.hideT = setTimeout(() => { if (!this.sticky && !this.hover) this.closeCard(); }, 280); }

  openPin(p, sticky) {
    this.open = p; this.sticky = sticky; this.idx = 0; this.renderCard();
    if (p.v) { // spin the globe so the country faces the viewer
      const lat = Math.asin(p.v[1]), lng = Math.atan2(p.v[0], p.v[2]);
      let ty = -lng - (this.W >= 600 ? 0.38 : 0); while (ty - this.yaw > Math.PI) ty -= 2 * Math.PI; while (ty - this.yaw < -Math.PI) ty += 2 * Math.PI;
      this.anim = { y0: this.yaw, p0: this.pitch, y1: ty, p1: this.clampP(lat * 0.85), t0: performance.now(), d: this.reduced ? 1 : 700 };
      this.vYaw = this.vPitch = 0;
    }
    this.touch();
  }
  closeCard() { this.cardBox = null; this.open = null; this.sticky = false; this.card.classList.remove('on'); }
  page(d) { if (!this.open) return; const n = this.open.jobs.length; this.idx = (this.idx + d + n) % n; this.sticky = true; this.renderCard(); }

  // ── card ───────────────────────────────────────────────────────────────────
  renderCard() {
    const p = this.open; if (!p) return;
    const j = p.jobs[this.idx]; if (!j) return this.closeCard();
    const co = j._co || {}; const n = p.jobs.length;
    const tok = co.token, por = co.por, tvl = co.tvl, q = co.quantum;
    const srcLabel = { greenhouse: 'company careers page', lever: 'company careers page', ashby: 'company careers page', cryptocurrencyjobs: 'cryptocurrencyjobs.co', cryptojobslist: 'cryptojobslist.com', superteam: 'Superteam Earn', remoteok: 'Remote OK', 'remotive-crypto': 'Remotive', jobicy: 'Jobicy', wwr: 'We Work Remotely', web3career: 'web3.career' }[j.src] || j.src;
    const srcHome = { superteam: 'https://earn.superteam.fun', remoteok: 'https://remoteok.com', cryptocurrencyjobs: 'https://cryptocurrencyjobs.co', cryptojobslist: 'https://cryptojobslist.com', 'remotive-crypto': 'https://remotive.com', jobicy: 'https://jobicy.com', wwr: 'https://weworkremotely.com', web3career: 'https://web3.career' }[j.src];
    const qLabel = q && { pq: 'Post-quantum', roadmap: 'PQ roadmap', none: 'No PQ plan' }[q.status];
    let h = `<div class="hd"><span>✦ ${esc(p.name)}</span><span class="pg">
        <button data-act="prev" aria-label="Previous role" ${n < 2 ? 'disabled' : ''}>‹</button>${this.idx + 1}/${n}<button data-act="next" aria-label="Next role" ${n < 2 ? 'disabled' : ''}>›</button>
        ${this.sticky ? '<button class="x" data-act="close" aria-label="Close">×</button>' : ''}</span></div>
      <div class="co"><span class="lg">${co.logo ? `<img src="${esc(this.asset(co.logo))}" alt="" loading="lazy">` : `<b>${esc((co.name || '?').trim()[0].toUpperCase())}</b>`}</span><strong>${esc(co.name || 'Unknown')}</strong>${co.sector ? `<span class="chip">${{ defi: 'DeFi', cefi: 'CeFi', tradfi: 'TradFi' }[co.sector]}</span>` : ''}${co.type ? `<span class="chip">${esc(TYPE_LABEL[co.type] || co.type)}</span>` : ''}${j.r ? '<span class="chip r">Remote</span>' : ''}${j.bty ? '<span class="chip">Bounty</span>' : ''}</div>
      <h3>${esc(j.t)}</h3>
      <div class="sub">${j.pay || j.rw ? `<b style="color:var(--ink);font-weight:500">${esc(j.pay ? j.pay.text : j.rw)}</b> · ` : j.vol ? '<b style="color:var(--ink);font-weight:500">Volunteer</b> · ' : ''}${esc(j.l || '—')}${j.hq ? ' · pinned at HQ' : ''}${j.d ? ` · ${esc(j.d)}` : ''}${j.p ? ` · ${ago(j.p)}` : ''}</div>
      ${j.s ? `<p class="syn">${esc(j.s)}</p>` : ''}`;
    if (tok) h += `<div class="blk"><div class="tk"><span class="sym">${tok.icon ? `<img class="ti" src="${esc(this.asset(tok.icon))}" alt="">` : ''}$${esc(tok.symbol)}</span><span data-live="price">${price(tok.price)}</span>
        <span data-live="chg" class="${(tok.change24h || 0) >= 0 ? 'up' : 'dn'}">${tok.change24h == null ? '' : `${tok.change24h >= 0 ? '▲' : '▼'}${Math.abs(tok.change24h).toFixed(1)}%`}</span></div>
        <div class="grid"><div class="row"><span>MCap</span><span>${money(tok.mcap)}</span></div><div class="row"><span>Rank</span><span>${tok.rank ? `#${tok.rank}` : '—'}</span></div>
        <div class="row"><span>FDV</span><span>${money(tok.fdv)}</span></div><div class="row"><span>Vol 24h</span><span>${money(tok.vol24h)}</span></div></div>
        <div class="note"><a href="${esc(safeUrl(tok.url))}" target="_blank" rel="noopener">CoinGecko</a>${tok.auto ? ' · matched by name, check before relying on it' : ''}</div></div>`;
    if (tvl) h += `<div class="blk"><div class="row"><span>TVL${tvl.category ? ` · ${esc(tvl.category)}` : ''}</span><span>${money(tvl.value)}</span></div><div class="note"><a href="${esc(safeUrl(tvl.url))}" target="_blank" rel="noopener">DefiLlama</a></div></div>`;
    if (por) h += `<div class="blk"><div class="row"><span>${esc(por.label)}</span><span>${por.value ? money(por.value) : 'not tracked'}</span></div>
        ${por.stables ? por.stables.map(s => `<div class="row"><span>· ${esc(s.symbol)}</span><span>${money(s.circulating)}</span></div>`).join('') : ''}
        <div class="note">Proof of reserves: ${esc(por.method)} · <a href="${esc(safeUrl(por.url))}" target="_blank" rel="noopener">source</a></div></div>`;
    if (q) h += `<div class="blk"><div class="row"><span>${q.role === 'own' ? 'Quantum readiness' : `Built on ${esc(q.chain)}`}</span><span class="qb ${esc(q.status)}">${esc(qLabel)}</span></div>
        <div class="note">${esc(q.chain)} · ${esc(q.sig)} · ${esc(q.stage)}: ${esc(q.note)} <a href="${esc(safeUrl(q.source))}" target="_blank" rel="noopener">as of ${esc(q.asOf)}</a></div></div>`;
    h += `<div class="src">via ${srcHome ? `<a href="${srcHome}" target="_blank" rel="noopener">${esc(srcLabel)}</a>` : esc(srcLabel)}${this.sticky && n > 1 ? ' · [ ] to flip' : ''}</div>
      <div class="cta"><a class="go" href="${esc(safeUrl(j.u))}" target="_blank" rel="noopener" data-act="pin">View role ↗</a></div>`;
    this.card.innerHTML = h;
    this.card.scrollTop = 0;
    this.card.classList.add('on');
    this.positionCard();
    if (tok?.id) this.livePrice(tok);
  }

  async livePrice(tok) {
    const c = this.priceCache.get(tok.id);
    if (c && Date.now() - c.t < 120000) return this.paintPrice(c.d);
    try {
      const r = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(tok.id)}&vs_currencies=usd&include_24hr_change=true`);
      const d = (await r.json())[tok.id]; if (!d) return;
      this.priceCache.set(tok.id, { t: Date.now(), d }); this.paintPrice(d);
    } catch { /* keep snapshot price */ }
  }
  paintPrice(d) {
    const pe = this.card.querySelector('[data-live="price"]'), ce = this.card.querySelector('[data-live="chg"]');
    if (pe && d.usd != null) pe.textContent = price(d.usd);
    if (ce && d.usd_24h_change != null) { ce.textContent = `${d.usd_24h_change >= 0 ? '▲' : '▼'}${Math.abs(d.usd_24h_change).toFixed(1)}%`; ce.className = d.usd_24h_change >= 0 ? 'up' : 'dn'; }
  }

  positionCard() {
    const c = this.card; if (!this.open || !c.classList.contains('on')) return;
    const narrow = this.W < 600; const vp = this.open.sx != null && this.visible.includes(this.open);
    c.classList.toggle('sheet', narrow || !vp);
    if (narrow || !vp) { if (!narrow) { c.style.left = ''; c.style.top = ''; } return; }
    // Sit beside the globe, overlapping only its edge, on the side away from the pin.
    // The card may spill outside the component (e.g. over the hero's right panel).
    const cw = c.offsetWidth, ch = c.offsetHeight, m = 12, host = this.getBoundingClientRect();
    const overlap = this.R * 0.28;
    let side = this.open.sx <= this.cx ? 'right' : 'left';
    let x = side === 'right' ? this.cx + this.R - overlap : this.cx - this.R + overlap - cw;
    const minX = m - host.left, maxX = window.innerWidth - host.left - cw - m;
    if (x > maxX && side === 'right') { side = 'left'; x = this.cx - this.R + overlap - cw; }
    if (x < minX && side === 'left') { side = 'right'; x = this.cx + this.R - overlap; }
    x = Math.max(minX, Math.min(maxX, x));
    let y = this.cy - ch / 2;
    y = Math.max(m - host.top, Math.min(Math.max(m, this.H - ch - ((this.$('.search')?.offsetHeight || 70) + 14)), y));
    c.style.left = `${x}px`; c.style.top = `${y}px`;
    this.cardBox = { x, y, w: cw, h: ch, side };
  }

  // ── AI search mode ─────────────────────────────────────────────────────────
  setMode(m) {
    if (m === this.mode) return;
    this.mode = m; const ai = m === 'ai';
    this.shadowRoot.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
    this.placeKnob();
    this.$('.q.ai').hidden = !ai; this.$('.a2').hidden = !ai; this.$('.search').classList.toggle('ai', ai);
    if (!ai) this.openAcc('a1');   // the role / country / pay / sector filters stay in both modes
    this.aiGoal = ai ? 1 : 0; this.aiT0 = performance.now(); this.aiFrom = this.ai;
    if (ai) { this.updatePrompt(); this.openAcc('a1'); }
    this.resize();
    this.dispatchEvent(new CustomEvent('modechange', { detail: { mode: m }, bubbles: true, composed: true }));
  }
  openAcc(which) {   // one section open at a time
    for (const k of ['a1', 'a2']) { const el = this.$(`.${k}`), on = k === which; el.classList.toggle('open', on); el.querySelector('.ah').setAttribute('aria-expanded', String(on)); }
    this.updateSums();
  }
  updateSums() {
    const c = this.country, name = c === 'REMOTE' ? 'remote' : c ? (this.data?.countries[c]?.name || c) : 'anywhere';
    const pay = this.paySel?.selectedOptions[0]?.text.split(' · ')[0] || 'any pay', sec = { defi: 'DeFi', cefi: 'CeFi', tradfi: 'TradFi' }[this.sector] || 'any sector';
    const s1 = this.$('.a1 .sum'); if (s1) s1.textContent = [this.input.value.trim() || 'any role', name, pay, sec].filter(Boolean).join(' · ');
    const s2 = this.$('.a2 .sum'); if (s2 && !s2.childElementCount) s2.innerHTML = PLATFORMS.slice(0, 4).map(([n, svg]) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-label="${esc(n)}">${svg}</svg>`).join('') + ' and more';
  }
  placeKnob() {
    const b = this.shadowRoot.querySelector(`.seg button[data-m="${this.mode}"]`), k = this.$('.knob'); if (!b || !k) return;
    k.style.width = `${b.offsetWidth}px`; k.style.transform = `translateX(${b.offsetLeft - 3}px)`;
  }
  // Builds the prompt the visitor pastes into their agent once the Arubaito MCP is connected.
  buildPrompt() {
    const role = this.input.value.trim(), extra = '', C = this.country;
    const where = C === 'REMOTE' ? 'remote' : C ? (this.data?.countries[C]?.name || C) : 'anywhere, remote or on-site';
    const pay = this.minPay === 'unpaid' ? 'volunteer or contributor roles are fine' : this.minPay === 'bounty' ? 'bounties and paid contributor work' : this.minPay === 'entry' ? 'internships and entry-level roles' : this.minPay ? `at least $${Math.round(this.minPay / 1000)}K a year` : 'any';
    const sec = { defi: 'DeFi', cefi: 'CeFi (exchanges, custody, payments)', tradfi: 'TradFi (banks and traditional finance)' }[this.sector] || 'any (DeFi, CeFi or TradFi)';
    return [
      'Use the Arubaito MCP to find live web3 jobs for me.', '',
      `- Role: ${role || 'open to suggestions'}`,
      `- Location: ${where}`,
      `- Pay: ${pay}`,
      `- Company type: ${sec}`,
      ...(extra ? [`- Also important to me: ${extra}`] : []), '',
      'Show me the 5 best matches. For each one give the company, role, location, pay (if listed), one line on what the company does, why it fits me, and the apply link.',
      'If nothing matches exactly, show the closest options and tell me which filter you loosened.',
    ].join('\n');
  }
  updatePrompt() {
    this.updateSums();
    const el = this.$('.ptxt'); if (!el) return;
    const p = this.buildPrompt(); const role = this.input.value.trim();
    el.textContent = `"Use the Arubaito MCP to find ${role || 'web3 jobs'}${this.country === 'REMOTE' ? ', remote' : this.country ? ` in ${this.data?.countries[this.country]?.name || this.country}` : ''}…"`;
    el.parentElement.title = p;
  }
  async copyText(text, b, label) {
    try { await navigator.clipboard.writeText(text); }
    catch { const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    b.textContent = 'copied ✓'; clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = label; }, 1600);
  }
  platLoop() {
    this.mcpUrl = this.getAttribute('mcp-url') || 'https://hmdxufttehhpyyqoaosz.supabase.co/functions/v1/mcp';
    this.$('.murl').textContent = this.mcpUrl.replace(/^https?:\/\//, '');
    const el = this.$('.plat'); let i = 0;
    const show = () => { const [n, svg] = PLATFORMS[i % PLATFORMS.length]; el.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${svg}</svg><span>${esc(n)}</span>`; el.classList.remove('out'); };
    show();
    setInterval(() => { if (this.mode !== 'ai' || this.reduced) return; el.classList.add('out'); setTimeout(() => { i++; show(); }, 350); }, 2600);
  }
  // Orbit rings for the network globe: fixed great circles slightly above the surface.
  seedRings() {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    this.rings = Array.from({ length: 11 }, (_, i) => {
      const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1);
      const n = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
      const a = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const u = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; const ul = Math.hypot(...u); u.forEach((v, k) => u[k] = v / ul);
      const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      return { u, v, k: 1.03 + rnd() * 0.13, ph: rnd() * Math.PI * 2, sp: (0.04 + rnd() * 0.06) * (rnd() < 0.5 ? -1 : 1), nodes: 2 + (i % 2) };
    });
  }
  drawNetwork(now, vis, rot, a) {
    const { ctx, R, cx, cy } = this; const C = '232,224,210';   // matte cream, no glow: it's ASCII
    const P = ([x, y, z], k = 1) => { const [x1, vy, vz] = rot(x, y, z); return [cx + x1 * R * k, cy - vy * R * k, vz, Math.hypot(x1 * k, vy * k)]; };
    const front = q => q[2] > 0 || q[3] > 1;
    const gap = this.cw * 1.25;
    ctx.font = this.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const r of this.rings) {   // orbit rings as a dotted line of characters
      const at = t => { const c = Math.cos(t), sn = Math.sin(t); return P([r.u[0] * c + r.v[0] * sn, r.u[1] * c + r.v[1] * sn, r.u[2] * c + r.v[2] * sn], r.k); };
      let prev = at(0), d = 0;
      for (let s = 1; s <= 240; s++) {
        const q = at(s / 240 * Math.PI * 2); d += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q;
        if (d < gap) continue; d = 0;
        ctx.fillStyle = `rgba(${C},${(front(q) ? 0.78 : 0.16) * a})`; ctx.fillText('·', q[0], q[1]);
      }
      for (let n = 0; n < r.nodes; n++) {   // nodes travelling along each ring
        const q = at(r.ph + n * Math.PI * 2 / r.nodes + (this.reduced ? 0 : now / 1000 * r.sp));
        if (!front(q)) continue;
        ctx.fillStyle = `rgba(${C},${a})`; ctx.font = `600 ${this.fs * 1.25}px ${this.font.split('px ')[1]}`; ctx.fillText('o', q[0], q[1]); ctx.font = this.font;
      }
    }
    // links between job hubs: arcs of characters lifting off the surface, with a pulse running along them
    const hubs = vis.filter(p => !p.dim).sort((x, y) => y.jobs.length - x.jobs.length).slice(0, 16);
    const seen = new Set();
    for (const p of hubs) {
      const near = hubs.filter(q => q !== p).map(q => [q, p.v[0] * q.v[0] + p.v[1] * q.v[1] + p.v[2] * q.v[2]]).sort((x, y) => y[1] - x[1]).slice(0, 2);
      for (const [q, dot] of near) {
        const key = [p.iso, q.iso].sort().join(); if (seen.has(key)) continue; seen.add(key);
        const om = Math.acos(Math.max(-1, Math.min(1, dot))); if (om < 0.05) continue;
        let prev = null, d = 0, run = 0;
        for (let s = 0; s <= 60; s++) {
          const f = s / 60, w1 = Math.sin((1 - f) * om) / Math.sin(om), w2 = Math.sin(f * om) / Math.sin(om), lift = 1 + 0.18 * om * Math.sin(Math.PI * f);
          const pt = P([p.v[0] * w1 + q.v[0] * w2, p.v[1] * w1 + q.v[1] * w2, p.v[2] * w1 + q.v[2] * w2], lift);
          if (prev) { const step = Math.hypot(pt[0] - prev[0], pt[1] - prev[1]); d += step; run += step; }
          prev = pt;
          if (s && d < this.cw * 1.2) continue; d = 0;
          if (!front(pt)) continue;
          const wave = this.reduced ? 0 : Math.sin(run / 16 - now / 260);
          ctx.fillStyle = `rgba(${C},${(wave > 0.75 ? 1 : 0.55) * a})`; ctx.fillText(wave > 0.75 ? ':' : '.', pt[0], pt[1]);
        }
      }
    }
    ctx.textAlign = 'left';
  }

  placeholderLoop() {
    let i = 0, k = 0, dir = 1;
    const tick = () => {
      if (!this.isConnected) return;
      const w = PHRASES[i % PHRASES.length];
      if (this.input.value) { this.input.placeholder = ''; return setTimeout(tick, 400); }
      k += dir; this.input.placeholder = 'e.g. ' + w.slice(0, k);
      if (this.aiInput) this.aiInput.placeholder = this.aiInput.value ? '' : this.aiPh();
      let d = dir > 0 ? 70 + Math.random() * 60 : 28;
      if (k >= w.length) { dir = -1; d = 1700; }
      if (k <= 0) { dir = 1; i++; d = 350; }
      setTimeout(tick, d);
    };
    tick();
  }

  // ── render ─────────────────────────────────────────────────────────────────
  resize() {
    const r = this.getBoundingClientRect(); if (!r.width || !r.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = r.width; this.H = r.height; this.dpr = dpr;
    this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.height * dpr);
    const reserve = (this.$('.search')?.offsetHeight || 74) + 14; // form + meta line
    const tb = this.$('.top'), top = tb ? tb.offsetHeight + 10 : 0; // switch + count pills sit above the globe
    this.R = Math.max(80, Math.min(r.width * 0.46, (r.height - reserve - top) * 0.47));
    this.cx = r.width / 2; this.cy = top + (r.height - reserve - top) / 2 + 6;
    const fs = parseFloat(this.getAttribute('font-size')) || Math.max(6, Math.min(9.5, this.R / 33));
    const family = getComputedStyle(this).getPropertyValue('--ag-font').trim() || "'IBM Plex Mono', ui-monospace, Menlo, monospace";
    this.font = `${fs}px ${family}`; this.ctx.font = this.font;
    this.cw = this.ctx.measureText('M').width; this.lh = fs * 1.18; this.fs = fs;
    // precompute view-space normals for every character cell inside the disc
    const cols = Math.ceil(this.W / this.cw), rows = Math.ceil(this.H / this.lh);
    const cells = [];
    const r0 = Math.floor((this.cy - this.R) / this.lh) - 1, r1 = Math.ceil((this.cy + this.R) / this.lh) + 1;
    const c0 = Math.floor((this.cx - this.R) / this.cw) - 1, c1 = Math.ceil((this.cx + this.R) / this.cw) + 1;
    for (let row = Math.max(0, r0); row <= Math.min(rows - 1, r1); row++) {
      const line = [];
      for (let col = Math.max(0, c0); col <= Math.min(cols - 1, c1); col++) {
        const x = ((col + 0.5) * this.cw - this.cx) / this.R, y = -(((row + 0.5) * this.lh) - this.cy) / this.R;
        const d2 = x * x + y * y; if (d2 > 1) continue;
        line.push({ col, x, y, z: Math.sqrt(1 - d2), rim: d2 > 0.955 });
      }
      if (line.length) cells.push({ row, c0: line[0].col, line });
    }
    this.cells = cells;
    this.colors = { ink: this.cssVar('--ag-ink', '#181818'), muted: this.cssVar('--ag-muted', '#7b776f'), faint: this.cssVar('--ag-faint', '#c9c0b0'), accent: this.cssVar('--ag-accent', '#dc605f'), bg: this.cssVar('--ag-bg', '#f3ead9') };
  }
  aiPh() { const i = Math.floor(performance.now() / 4200) % AI_PHRASES.length; return `e.g. ${AI_PHRASES[i]}`; }
  cssVar(n, d) { return getComputedStyle(this).getPropertyValue(n).trim() || d; }

  loop(now) {
    requestAnimationFrame(this.loop);
    if (!this.cells || document.hidden || this.inView === false) { this.prev = now; return; }
    const dt = Math.min(64, now - (this.prev || now)); this.prev = now;
    // motion
    if (this.anim) {
      const a = this.anim, t = Math.min(1, (now - a.t0) / a.d), e = 1 - Math.pow(1 - t, 3);
      this.yaw = a.y0 + (a.y1 - a.y0) * e; this.pitch = a.p0 + (a.p1 - a.p0) * e;
      if (t >= 1) this.anim = null;
    } else {
      this.yaw += this.vYaw; this.pitch = this.clampP(this.pitch + this.vPitch);
      this.vYaw *= 0.93; this.vPitch *= 0.9;
      const idle = now - this.lastInteract > 2600 && !this.hover && !this.overGlobe && !this.sticky && !(this.open) && Math.abs(this.vYaw) < 0.002;
      if (idle && !this.reduced) { this.yaw -= this.speed * dt / 1000; this.pitch += (18 * D2R - this.pitch) * 0.004; }
    }
    this.draw(now);
  }

  draw(now) {
    const { ctx, dpr, W, H, R, cx, cy, colors } = this;
    if (this.ai !== this.aiGoal) { const t = Math.min(1, (now - this.aiT0) / 700); this.ai = this.aiFrom + (this.aiGoal - this.aiFrom) * (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2); if (t >= 1) this.ai = this.aiGoal; }
    const A = this.reduced ? this.aiGoal : this.ai;
    const NIGHT = '#14161a', landC = A ? mix(colors.ink, '#f3ead9', A) : colors.ink, starC = A ? mix(colors.accent, '#ffffff', A) : colors.accent;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.font = this.font; ctx.textBaseline = 'middle';
    const cy_ = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const RAMP = '.,:;-=+*';   // land interior, by light
    const COAST = '#%@';         // coastline, darker so shapes read clearly
    const st = 0.8;              // neighbour step (deg) for coast detection
    const L = [-0.45, 0.55, 0.7]; // light from upper-left, toward viewer
    // pins first: project them, then blank the character cells under each star so it sits IN the ASCII
    const vis = [];
    const maxN = this.pins.reduce((m, p) => Math.max(m, p.dim ? 0 : p.jobs.length), 1);
    const clear = new Set();
    for (const p of this.pins) {
      const [x, y, z] = p.v;
      const x1 = x * cy_ + z * sy, z1 = -x * sy + z * cy_;
      const vy = y * cp - z1 * sp, vz = y * sp + z1 * cp;
      if (vz < 0.08) continue;
      p.sx = cx + x1 * R; p.sy = cy - vy * R;
      const grow = Math.max(0.05, Math.min(1, (now - p.born) / 300));
      p.rel = p.dim ? 0 : Math.sqrt(p.jobs.length / maxN);
      p.size = (p.dim ? 11 : 13 + 19 * p.rel) * (0.6 + 0.4 * vz) * grow;
      p.depth = vz; vis.push(p);
      const on = p === this.hover || p === this.open;
      const rad = p.size * (on ? 0.5 : 0.36);          // just the star's footprint, no halo
      const r0 = Math.floor((p.sy - rad) / this.lh), r1 = Math.floor((p.sy + rad) / this.lh);
      const c0 = Math.floor((p.sx - rad) / this.cw), c1 = Math.floor((p.sx + rad) / this.cw);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const dx = (c + 0.5) * this.cw - p.sx, dy = (r + 0.5) * this.lh - p.sy;
        if (dx * dx + dy * dy <= rad * rad * 1.15) clear.add(r * 4096 + c);
      }
    }
    if (A > 0) {   // network globe: flat night disc
      ctx.globalAlpha = A; ctx.fillStyle = NIGHT; ctx.beginPath(); ctx.arc(cx, cy, R + 3, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
    // three layers per row: ocean texture (faint), graticule/rim (muted), land (ink)
    for (const { row, c0, line } of this.cells) {
      let oc = [], gr = [], ld = [];
      let last = c0 - 1;
      for (const p of line) {
        const gap = p.col - last - 1; if (gap > 0) { const s = ' '.repeat(gap); oc.push(s); gr.push(s); ld.push(s); }
        last = p.col;
        // view → world (undo pitch, then yaw)
        const y = p.y * cp + p.z * sp, z1 = -p.y * sp + p.z * cp;
        const x = p.x * cy_ - z1 * sy, z = p.x * sy + z1 * cy_;
        const lat = Math.asin(y) / D2R, lng = Math.atan2(x, z) / D2R;
        const b = Math.max(0, p.x * L[0] + p.y * L[1] + p.z * L[2]);
        let o = ' ', g = ' ', l = ' ';
        if (this.isLand(lat, lng)) {
          const coast = !this.isLand(lat + st, lng) || !this.isLand(lat - st, lng) || !this.isLand(lat, lng + st / Math.max(0.2, Math.cos(lat * D2R))) || !this.isLand(lat, lng - st / Math.max(0.2, Math.cos(lat * D2R)));
          l = coast ? COAST[Math.min(2, Math.floor(b * 3))] : RAMP[Math.min(RAMP.length - 1, Math.floor((0.05 + b * 0.95) * RAMP.length))];
        } else {
          const onLat = Math.abs(lat % 30) < 0.55, onLng = Math.abs(lng % 30) < 0.55 / Math.max(0.25, Math.cos(lat * D2R));
          if (onLat || onLng) g = '·';
          else { const hsh = Math.sin(Math.round(lat * 2) * 12.9898 + Math.round(lng * 2) * 78.233) * 43758.5453;
            if (hsh - Math.floor(hsh) < 0.07 + b * 0.10) o = '·'; }
        }
        if (p.rim && l === ' ') { g = '·'; o = ' '; }
        if (clear.size && clear.has(row * 4096 + p.col)) { o = g = l = ' '; }
        oc.push(o); gr.push(g); ld.push(l);
      }
      const x0 = c0 * this.cw, yy = (row + 0.5) * this.lh;
      ctx.fillStyle = colors.faint; ctx.globalAlpha = 1 - A * 0.85; ctx.fillText(oc.join(''), x0, yy);
      ctx.fillStyle = A ? mix(colors.muted, '#8d96a3', A) : colors.muted; ctx.globalAlpha = 0.45 - A * 0.25; ctx.fillText(gr.join(''), x0, yy);
      ctx.fillStyle = landC; ctx.globalAlpha = 1 - A * 0.25; ctx.fillText(ld.join(''), x0, yy); ctx.globalAlpha = 1;
    }
    // outline, like the logo
    ctx.strokeStyle = colors.ink; ctx.globalAlpha = 0.22 * (1 - A); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, R + 3, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    if (A > 0.01) this.drawNetwork(now, vis, (x, y, z) => { const x1 = x * cy_ + z * sy, z1 = -x * sy + z * cy_; return [x1, y * cp - z1 * sp, y * sp + z1 * cp]; }, A);

    // pins
    vis.sort((a, b) => a.depth - b.depth);
    ctx.textAlign = 'center';
    for (const p of vis) {
      const on = p === this.hover || p === this.open;
      if (p.dim) { // other countries while one is selected: faint, no sonar
        ctx.fillStyle = starC; ctx.globalAlpha = (0.55 - A * 0.15) * p.depth; ctx.font = `${p.size}px ${this.font.split('px ')[1]}`;
        ctx.fillText('✦', p.sx, p.sy + 0.5); ctx.globalAlpha = 1; continue;
      }
      const pulse = 1 + (on ? 0.3 : 0.06 * Math.sin(now / 420 + p.v[0] * 9));
      // sonar: rings start right at the star's tips and fade out (two staggered waves on busy pins)
      if (!this.reduced && (p.rel > 0.18 || on)) {
        for (const off of p.rel > 0.45 || on ? [0, 0.5] : [0]) {
          const t = ((now / 2200) + (p.v[0] + 1) * 0.37 + off) % 1;
          ctx.strokeStyle = starC; ctx.globalAlpha = Math.min(1, t / 0.18) * (1 - t) * (1 - t) * 0.85 * p.depth; ctx.lineWidth = 1.5 - t * 0.8;
          ctx.beginPath(); ctx.arc(p.sx, p.sy, p.size * (0.3 + t * 0.95), 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = starC; ctx.font = `${p.size * pulse}px ${this.font.split('px ')[1]}`;
      ctx.fillText('✦', p.sx, p.sy + 0.5);
      if (on || p.rel > 0.33) {
        ctx.font = `500 ${Math.max(10, this.fs + 1.5)}px ${this.font.split('px ')[1]}`;
        ctx.fillStyle = on ? starC : (A ? mix(colors.ink, '#f3ead9', A) : colors.ink); ctx.globalAlpha = on ? 1 : 0.75 * p.depth;
        ctx.textAlign = 'left'; ctx.fillText(String(p.jobs.length), p.sx + p.size * 0.6, p.sy - p.size * 0.55); ctx.textAlign = 'center'; ctx.globalAlpha = 1;
      }
    }
    ctx.textAlign = 'left';
    if (this.open && this.cardBox && vis.includes(this.open)) {
      const b = this.cardBox, ex = b.side === 'right' ? b.x : b.x + b.w, ey = Math.max(b.y + 24, Math.min(b.y + b.h - 24, this.open.sy));
      ctx.strokeStyle = colors.accent; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(this.open.sx, this.open.sy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
    }
    this.visible = vis;
    if (this.hover) { this.tip.style.left = `${this.hover.sx}px`; this.tip.style.top = `${this.hover.sy - this.hover.size * 0.3}px`; }
    if (this.open && this.open.iso !== '__any') {
      if (!vis.includes(this.open) && this.sticky && !this.anim) this.closeCard();
      else this.positionCard();
    } else if (this.open) this.positionCard();
  }
}

customElements.define('arubaito-globe', ArubaitoGlobe);
export default ArubaitoGlobe;
