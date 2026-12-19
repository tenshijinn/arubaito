// Live jobs file first (same source as the globe); the snapshot in data.js is only a backup.
let liveJobsPromise;
function liveJobs() {
  return liveJobsPromise ||= fetch(document.querySelector('arubaito-globe')?.getAttribute('src') || 'jobs.json')
    .then(r => r.ok ? r.json() : Promise.reject(r.status)).catch(() => window.ARUBAITO_JOBS);
}
import './data.js';
import './globe.js';

  const bar = document.getElementById('bar'); for (let i = 0; i < 20; i++) { const s = document.createElement('i'); bar.appendChild(s); }

  // ── filed sheets ──────────────────────────────────────────────────────────
  // Every tab belongs to its own full-height sheet. Sheets behind the open one peek out
  // a few px at the edge; hovering slides the whole sheet (edge + tab) out together.
  const left = document.getElementById('left'), stack = document.getElementById('stack');
  const tabs = [...left.querySelectorAll('.tab')], panes = [...left.querySelectorAll('.pane')];
  const NS = 'http://www.w3.org/2000/svg';
  const G = { m: 14, T: 40, step: 5, L: 30, r: 16, ov: 10 };   // margin, tab depth, peek per sheet, shoulder length, corner radius, tab overlap
  let active = 0, hover = -1, geo = null;
  const groups = tabs.map((t, i) => {
    const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'sheet'); p.setAttribute('fill', t.dataset.c); g.appendChild(p); stack.appendChild(g); return g;
  });
  function sheetPath(E, H, y0, y1) {
    const { m, T, L, r } = G;
    const t = -80, b = H + 80;                                                      // off-screen: no top/bottom edges
    return `M -2 ${t} L ${E} ${t} L ${E} ${y0}` +
      ` C ${E} ${y0 + L * .55} ${E + T} ${y0 + L * .42} ${E + T} ${y0 + L}` +        // soft S-shoulder out
      ` L ${E + T} ${y1 - L}` +
      ` C ${E + T} ${y1 - L * .42} ${E} ${y1 - L * .55} ${E} ${y1}` +                  // and back in
      ` L ${E} ${b} L -2 ${b} Z`;
  }
  function layout() {
    const W = left.clientWidth, H = left.clientHeight, desktop = matchMedia('(min-width:901px)').matches;
    const n = tabs.length, maxPeek = G.step * (n - 1);
    const E = desktop ? W - 1 : W - G.T - maxPeek - 8;           // front sheet's edge (desktop: the panel boundary)
    stack.setAttribute('width', E + G.T + maxPeek + 6); stack.setAttribute('height', H);
    stack.style.width = (E + G.T + maxPeek + 6) + 'px'; stack.style.height = H + 'px';
    // each tab is as long as its label (+ padding + the curved shoulders), then the set is spread down the edge
    const lens = tabs.map(t => t.querySelector('.nm').getBoundingClientRect().height + 44 + G.L * 2);
    const total = lens.reduce((a, b) => a + b, 0), gap = Math.max(-G.ov * 2, (H - 52 - total) / n);
    let cursor = 26 + gap / 2;
    geo = { E, H };
    tabs.forEach((t, i) => {
      const y0 = cursor, y1 = cursor + lens[i]; cursor = y1 + gap;
      groups[i].firstChild.setAttribute('d', sheetPath(E, H, y0, y1));
      Object.assign(t.style, { left: `${E + 2}px`, top: `${y0 + G.L * .6}px`, width: `${G.T - 4}px`, height: `${y1 - y0 - G.L * 1.2}px` });
    });
    panes.forEach(p => Object.assign(p.style, { left: '0px', top: '0px', width: `${E - 2}px`, height: `${H}px` }));
    paint();
  }
  function paint() {
    // depth order: open sheet in front, the rest behind it in their filing order
    const order = tabs.map((_, i) => i).filter(i => i !== active);
    order.forEach((i, k) => {
      const peek = (k + 1) * G.step + (i === hover ? 6 : 0);
      groups[i].style.transform = `translateX(${peek}px)`; tabs[i].style.transform = `translateX(${peek}px)`;
      groups[i].classList.remove('front');
    });
    groups[active].style.transform = tabs[active].style.transform = 'translateX(0)';
    groups[active].classList.add('front');
    // SVG paints in DOM order: back sheets first (deepest first), open sheet last
    [...order].reverse().concat(active).forEach(i => stack.appendChild(groups[i]));
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === active); t.tabIndex = i === active ? 0 : -1; });
  }
  function open(i, notify = false) {
    active = i; paint();
    panes.forEach(p => p.classList.toggle('on', p.dataset.id === tabs[i].dataset.id));
    history.replaceState(null, '', location.pathname + location.search + (i ? '#' + tabs[i].dataset.id : ''));
    if (notify) window.parent.postMessage({type:'arubaito:tab', tab:tabs[i].dataset.id}, location.origin);
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => open(i, true));
    t.addEventListener('pointerenter', () => { hover = i; paint(); });
    t.addEventListener('pointerleave', () => { hover = -1; paint(); });
  });
  left.addEventListener('keydown', e => {
    if (!e.target.closest('.tab') || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    const n = (active + (e.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length; open(n, true); tabs[n].focus();
  });
  new ResizeObserver(layout).observe(left); layout();
  const h = tabs.findIndex(t => '#' + t.dataset.id === location.hash); open(h > 0 ? h : 0);



// Same-origin bridge to the React app: navigation, the existing clock and Cloud generation.
const pending = new Map();
function generateIkigai(body) {
  const id = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error('Request timed out')); }, 60000);
    pending.set(id, {resolve, reject, timeout});
    window.parent.postMessage({type:'arubaito:ikigai', id, body}, location.origin);
  });
}
window.addEventListener('message', e => {
  if (e.origin !== location.origin || e.source !== window.parent || !e.data) return;
  const d = e.data;
  if (d.type === 'arubaito:ikigai-result') {
    const p = pending.get(d.id); if (!p) return;
    clearTimeout(p.timeout); pending.delete(d.id);
    if (d.error) p.reject(new Error(d.error)); else p.resolve(d.result);
  }
  if (d.type === 'arubaito:select-tab') {
    const i = tabs.findIndex(t => t.dataset.id === d.tab);
    if (i >= 0 && i !== active) open(i);
  }
  if (d.type === 'arubaito:clock') {
    const c = d.clock, pill = document.querySelector('.wl .pill');
    if (c.loading) { pill.textContent = 'Loading…'; return; }
    const seconds = c.state === 'open' ? c.signupWindowRemaining : c.timeRemaining;
    const days = Math.floor(seconds / 86400), hours = Math.floor(seconds % 86400 / 3600), minutes = Math.floor(seconds % 3600 / 60);
    const time = [days ? days + 'd' : '', hours ? hours + 'h' : '', minutes + 'm'].filter(Boolean).join(' ');
    const progress = Math.min(100, Math.max(0, c.progress));
    [...bar.children].forEach((s,i) => s.classList.toggle('f', i < Math.round(progress / 5)));
    pill.textContent = c.state === 'open' ? 'Registration open | ' + time + ' left' : c.state === 'closed' ? 'Registration closed' : Math.round(progress) + '% | ≈ ' + time;
    pill.title = c.blocksRemaining.toLocaleString() + ' blocks remaining';
  }
});
const enterClub = () => window.parent.postMessage({type:'arubaito:navigate', path:'/arubaito'}, location.origin);
document.querySelector('.enter').addEventListener('click', enterClub);
document.querySelectorAll('.join .cta, .empty .cta, .feature-enter').forEach(b => b.addEventListener('click', enterClub));
window.parent.postMessage({type:'arubaito:ready'}, location.origin);

  // ── about: "because $TICKER is hope" (same tokens + brand colours + 0.33s cadence as arubaito.app) ──
  (() => {
    const T = [['$BTC','#f7931a'],['$SOL','#14f195'],['$USDC','#2775ca'],['$XRP','#23292f'],['$BNB','#f3ba2f'],['$AVAX','#e84142'],['$MATIC','#8247e5'],['$ARB','#28a0f0'],
      ['$BASE','#0052ff'],['$AAVE','#b6509e'],['$MKR','#1aab9b'],['$ONDO','#000000'],['$JUP','#9bc95a'],['$RAY','#8c6eef'],['$PERC','#f97316'],['$L1X','#ff6b00'],['$ETH','#627eea'],
      ['$LINK','#2a5ada'],['$SUI','#6fbcf0'],['$OP','#ff0420'],['$UNI','#ff007a'],['$HYPE','#50d2c2'],['$ASTR','#4f46e5']];
    const el = document.getElementById('tk'); let i = 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setInterval(() => {
      if (document.hidden || !document.querySelector('.pane.about.on') || reduce) return;
      i = (i + 1) % T.length; el.textContent = T[i][0]; el.style.color = T[i][1];
    }, 330);
    el.style.color = T[0][1];
    const m = document.getElementById('mani'), b = document.getElementById('more');
    b.addEventListener('click', () => { const o = m.classList.toggle('open'); b.textContent = o ? 'less' : 'more'; b.setAttribute('aria-expanded', o); });
  })();

  // ── members: side-scrolling cards, autoplay, drag, arrows, dots ──
  (() => {
    const X = '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"/></svg>';
    const FLAG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#ed565a"><path d="M5 4.2c3.2-1.4 5.6.8 8.4.8 2 0 3.6-.5 5.1-1v10.5c-1.5.6-3.1 1.1-5.1 1.1-2.8 0-5.2-2.2-8.4-.8V4.2zM4 3h1v18H4z"/></svg>';
    const ic = d => `<span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#efe2c9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`;
    const ICONS = { wallet: '<path d="M19 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3v3a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6"/>', link: '<path d="M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 0 1 0 10h-2M8 12h8"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>' };
    const M = [
      { h: 'wayneanthonyd', name: 'Wayneanthonyd', img: 'https://pbs.twimg.com/profile_images/1965524559160803328/NbYavvaN_400x400.jpg', role: 'Web3 Product Lead', score: 80, pot: ['wallet', 'link', 'globe'] },
      { h: 'slugyi' }, { h: 'subsix_' }, { h: 'curious_buildr' },
      { h: 'davisonio', img: 'https://pbs.twimg.com/profile_images/1768169482512678912/vmoUR21b_400x400.jpg' },
      { h: 'torchablaze', img: 'https://pbs.twimg.com/profile_images/2033575418578735104/5RT-HtIj_400x400.png' },
      { h: 'adityamulukuri', img: 'https://pbs.twimg.com/profile_images/2033387071084380160/_SYj5Fqr_400x400.jpg' },
    ];
    const track = document.getElementById('track'), dots = document.getElementById('dots');
    track.innerHTML = M.map(m => `<article class="mcard" aria-label="@${m.h}">
      <div class="ph">${m.img ? `<img src="${m.img}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(document.createTextNode('${m.h[0].toUpperCase()}'))">` : m.h[0].toUpperCase()}</div>
      <div class="meta"><div class="nm">${FLAG}<span>${m.name || '@' + m.h}</span></div>
        <a href="https://x.com/${m.h}" target="_blank" rel="noopener"><i>${X}</i>@${m.h}</a>
        ${m.role ? `<p class="role">${m.role}</p>` : ''}
        ${m.score ? `<div class="pot"><div><small>Proof of talent</small><div class="icons">${m.pot.map(k => ic(ICONS[k])).join('')}</div></div>
          <div class="score"><small>CV score</small><b>${m.score}</b><em>/100</em></div></div>` : ''}
      </div></article>`).join('');
    dots.innerHTML = M.map((m, i) => `<button aria-label="Show @${m.h}"></button>`).join('');
    const cards = [...track.children], db = [...dots.children];
    let cur = 0, timer;
    const go = i => { cur = (i + cards.length) % cards.length;
      cards.forEach((c, k) => { c.classList.toggle('on', k === cur); c.setAttribute('aria-hidden', k !== cur); });
      db.forEach((d, k) => d.classList.toggle('on', k === cur)); };
    const play = () => { clearInterval(timer); timer = setInterval(() => { if (!document.hidden && document.querySelector('.pane.members.on') && !track.matches(':hover')) go(cur + 1); }, 3200); };
    document.querySelector('.arw.prev').onclick = () => { go(cur - 1); play(); };
    document.querySelector('.arw.next').onclick = () => { go(cur + 1); play(); };
    db.forEach((d, i) => d.onclick = () => { go(i); play(); });
    // swipe / drag to change member
    let sx = null;
    track.addEventListener('pointerdown', e => { sx = e.clientX; track.classList.add('drag'); });
    window.addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; track.classList.remove('drag'); if (Math.abs(d) > 40) { go(cur + (d < 0 ? 1 : -1)); play(); } });
    go(0); play();
  })();

  // ── ikigai: native version of arubaito.app/ikigai ──
  (() => {
    // Same backend as arubaito.app/ikigai (public anon key from the live site's bundle).
    const GUIDE = { love: "What reliably gives you energy even when it's hard?", paidFor: 'Where money already flows, or can realistically be made to flow, without forcing reality.',
      needs: 'Unmet demand, misalignment, or inefficiency that should be fixed.', goodAt: 'Things where your output-to-effort ratio is unusually high. You see it clearer than your peers, others ask for your help on this thing, repeatedly.' };
    const svg = document.getElementById('ikSvg'), form = document.getElementById('ikForm'), hint = document.getElementById('ikHint'), word = document.getElementById('ikWord');
    const Q = { love: { cx: 250, cy: 170, ask: ['what you', 'love'], tx: 250, ty: 118 }, goodAt: { cx: 170, cy: 250, ask: ['what you are', 'good at'], tx: 118, ty: 250 },
      needs: { cx: 330, cy: 250, ask: ['what the', 'world needs'], tx: 382, ty: 250 }, paidFor: { cx: 250, cy: 330, ask: ['what you can be', 'paid for'], tx: 250, ty: 382 } };
    const wrap = (t, n = 13) => { const w = (t || '').split(' '), out = []; let c = ''; for (const x of w) { if ((c + ' ' + x).trim().length <= n) c = (c + ' ' + x).trim(); else { if (c) out.push(c); c = x.length > n ? x.slice(0, n - 1) + '…' : x; } } if (c) out.push(c); return out.slice(0, 2); };
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let active = null; const vals = {};
    function draw() {
      const g = Object.entries(Q).map(([k, q]) => {
        const lines = vals[k] ? wrap(vals[k]) : q.ask, cls = vals[k] ? 'ans' : 'ask';
        const op = active ? (active === k ? 1 : .25) : 1;
        return `<g class="q ${active === k ? 'on' : ''}" data-q="${k}" style="opacity:${op}"><circle cx="${q.cx}" cy="${q.cy}" r="132"/>
          <text class="${cls}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${q.tx}" y="${q.ty + (i - (lines.length - 1) / 2) * 16}">${esc(l)}</tspan>`).join('')}</text></g>`;
      }).join('');
      svg.innerHTML = `${g}
        <text class="lab" x="250" y="16" text-anchor="middle">OBSESSION</text><text class="lab" x="250" y="496" text-anchor="middle">OFFERING</text>
        <text class="lab" x="14" y="250" text-anchor="middle" transform="rotate(-90 14 250)">SKILL</text><text class="lab" x="486" y="250" text-anchor="middle" transform="rotate(90 486 250)">PROBLEM</text>
        <text class="zone" x="196" y="196" text-anchor="middle">PASSION</text><text class="zone" x="304" y="196" text-anchor="middle">MISSION</text>
        <text class="zone" x="196" y="310" text-anchor="middle">PROFESSION</text><text class="zone" x="304" y="310" text-anchor="middle">VOCATION</text>
        <path class="star" fill="#ed565a" d="M250 212 C254 240 260 246 288 250 C260 254 254 260 250 288 C246 260 240 254 212 250 C240 246 246 240 250 212Z"/>`;
      svg.querySelectorAll('.q').forEach(el => el.addEventListener('click', () => { active = active === el.dataset.q ? null : el.dataset.q; draw(); showHint(); }));
    }
    // "discover meaning through your ikigai / resondetere / purpose" typed rotator (100ms per letter, 2s pause)
    const W = ['ikigai', 'resondetere', 'purpose']; let wi = 0, wl = 0, pause = 0;
    setInterval(() => { if (active || document.hidden || !document.querySelector('.pane.ikigai.on')) return; if (pause > 0) { pause--; return; } const w = W[wi]; if (wl <= w.length) { document.getElementById('ikWord').textContent = w.slice(0, wl++); } else { wl = 0; wi = (wi + 1) % W.length; pause = 20; } }, 100);
    const defaultHint = hint.innerHTML;
    function showHint() { if (active) hint.textContent = GUIDE[active]; else { hint.innerHTML = defaultHint; } }
    const rules = { telegramHandle: v => /^@[a-zA-Z0-9_]{4,}$/.test(v) || 'Telegram handle must look like @username', _: v => (v.length >= 1 && v.length <= 25) || 'Max 25 characters' };
    function valid() { let ok = true, msg = ''; for (const inp of form.elements) { if (inp.tagName !== 'INPUT') continue; const v = inp.value.trim();
        const r = inp.name === 'telegramHandle' ? rules.telegramHandle(v) : rules._(v); if (r !== true) { ok = false; if (v && !msg) msg = r; inp.classList.toggle('bad', !!v); } else inp.classList.remove('bad'); }
      document.getElementById('ikErr').textContent = msg; document.getElementById('ikGo').disabled = !ok; return ok; }
    form.addEventListener('input', e => { if (e.target.dataset.q) { vals[e.target.dataset.q] = e.target.value.trim(); draw(); } valid(); });
    form.querySelectorAll('input[data-q]').forEach(i => i.addEventListener('focus', () => { active = i.dataset.q; draw(); showHint(); }));
    form.querySelectorAll('input').forEach(i => i.addEventListener('blur', () => { active = null; draw(); showHint(); }));
    let last = null;
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (!valid()) return;
      const f = Object.fromEntries(new FormData(form)); const name = f.telegramHandle.replace('@', '');
      const go = document.getElementById('ikGo'); go.disabled = true; go.textContent = 'Finding…';
      let out;
      try {
        out = await generateIkigai({ name, whatYouLove: f.whatYouLove, whatWorldNeeds: f.whatWorldNeeds, whatPaidFor: f.whatPaidFor, whatGoodAt: f.whatGoodAt });
        if (!out?.statement) throw new Error(out?.error || 'no statement');
      } catch { document.getElementById('ikErr').textContent = 'Could not generate your ikigai. Please try again.'; go.textContent = 'Find my ikigai'; valid(); return; }
      last = { ...f, name, ...out };
      const st = esc(out.statement).replace(/(I'm |that helps|to find)/gi, '<mark>$1</mark>');
      document.getElementById('ikStatement').innerHTML = st;
      const list = (a, none) => a?.length ? a.map(x => `<p>${esc(x)}</p>`).join('') : `<p class="empty-ac">${none}</p>`;
      document.getElementById('ikIcps').innerHTML = list(out.icps, 'Not generated this time.');
      document.getElementById('ikArenas').innerHTML = list(out.arenas, 'Not generated this time.');
      document.getElementById('ikJobs').innerHTML = await matchJobs(f, out);
      document.querySelectorAll('#ikAcc .ac').forEach((a, i) => (a.classList.toggle('open', i === 0), a.querySelector('.ac-h').setAttribute('aria-expanded', i === 0)));
      form.hidden = true; document.getElementById('ikResult').hidden = false; svg.parentElement.classList.add('done');
      go.textContent = 'Find my ikigai';
    });
    // Top 5 live jobs from our feed that match the answers + the generated ICPs / arenas
    async function matchJobs(f, out) {
      let d; try { d = await liveJobs(); if (!d) throw 0; } catch { return '<p class="empty-ac">Jobs feed unavailable right now.</p>'; }
      const STOP = new Set('a an and the of for to in on at with by from your you are is be can that this who what where how my me our we it as or into about need needs needing seeking building teams team people world'.split(' '));
      const toks = t => (t || '').toLowerCase().split(/[^a-z0-9+#]+/).filter(w => w.length > 2 && !STOP.has(w));
      const strong = new Set([...toks(f.whatPaidFor), ...toks(f.whatGoodAt)]);                          // role-ish answers weigh most
      const soft = new Set([...toks(f.whatYouLove), ...toks(f.whatWorldNeeds), ...(out.icps || []).flatMap(toks), ...(out.arenas || []).flatMap(toks)]);
      const scored = d.jobs.map(j => {
        const title = j.t.toLowerCase(), body = `${j.d || ''} ${j.k || ''} ${j.s || ''}`.toLowerCase(); let sc = 0;
        for (const w of strong) { if (title.includes(w)) sc += 6; else if (body.includes(w)) sc += 2; }
        for (const w of soft) { if (title.includes(w)) sc += 2; else if (body.includes(w)) sc += .5; }
        return [sc, j];
      }).filter(([sc]) => sc > 0).sort((a, b) => b[0] - a[0]);
      const seen = new Set(), top = [];
      for (const [, j] of scored) { if (seen.has(j.c)) continue; seen.add(j.c); top.push(j); if (top.length === 5) break; }   // one per company
      if (!top.length) return '<p class="empty-ac">No close matches live today. Check the jobs tab tomorrow.</p>';
      return top.map(j => `<a class="mj" href="${esc(/^https?:\/\//i.test(j.u || '') ? j.u : '#')}" target="_blank" rel="noopener"><b>${esc(j.t)}</b><span>${esc(d.companies[j.c]?.name || '')} · ${esc((j.l || 'Remote').split(';')[0])}${j.pay ? ' · ' + esc(j.pay.text) : ''}</span></a>`).join('');
    }
    document.getElementById('ikAcc').addEventListener('click', e => { const h = e.target.closest('.ac-h'); if (!h) return; const a = h.parentElement; const o = a.classList.toggle('open'); h.setAttribute('aria-expanded', o); });
    document.getElementById('ikReset').onclick = () => { form.reset(); for (const k in vals) delete vals[k]; form.hidden = false; document.getElementById('ikResult').hidden = true; svg.parentElement.classList.remove('done'); draw(); valid(); };
    // Download card: diagram + statement on the tab's paper colour
    document.getElementById('ikDownload').onclick = async () => {
      if (!last) return; const W = 1200, H = 675, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      x.fillStyle = '#efe0d7'; x.fillRect(0, 0, W, H);
      const data = new XMLSerializer().serializeToString(svg).replace('<svg', `<svg style="font-family:monospace"`);
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data.replace(/class="ans"/g, 'fill="#ed565a" font-size="12.5" font-weight="600"').replace(/class="ask"/g, 'fill="#888" font-size="12.5"').replace(/class="lab"/g, 'fill="#7b776f" font-size="11" font-weight="600" letter-spacing="2"').replace(/class="zone"/g, 'font-size="10.5" font-weight="600"').replace(/<circle /g, '<circle fill="none" stroke="#181818" stroke-dasharray="4 5" '));
      await img.decode(); x.drawImage(img, 640, 60, 520, 520);
      x.fillStyle = '#181818'; x.font = '600 22px "IBM Plex Mono", monospace'; x.fillText('✦ IKIGAI', 60, 90);
      x.font = '20px "IBM Plex Mono", monospace'; let y = 170; const words = last.statement.split(' '); let line = '';
      for (const w of words) { if (x.measureText(line + w).width > 520) { x.fillText(line, 60, y); y += 32; line = ''; } line += w + ' '; } x.fillText(line, 60, y);
      x.fillStyle = '#7b776f'; x.font = '15px "IBM Plex Mono", monospace'; x.fillText('arubaito.app/ikigai', 60, H - 60);
      const a = document.createElement('a'); a.download = `ikigai-${last.name}.png`; a.href = c.toDataURL('image/png'); a.click();
    };
    draw(); valid();
  })();

  // ── tagline typewriter fed by the live job data ───────────────────────────
  (async () => {
    let d; try { d = await liveJobs(); if (!d) throw 0; } catch { return; }
    const pairs = d.jobs.filter(j => j.t.length < 34 && d.companies[j.c] && !/open application|talent pool|general application|don.t see|future opportunit/i.test(j.t)).sort(() => Math.random() - .5).slice(0, 40).map(j => [d.companies[j.c].name.replace(/\s*\(.*\)/, ''), j.t]);
    const A = document.getElementById('tA'), B = document.getElementById('tB');
    const type = (el, s) => new Promise(r => { let i = 0; const t = setInterval(() => { el.textContent = s.slice(0, ++i); if (i >= s.length) { clearInterval(t); r(); } }, 45); });
    const wipe = el => new Promise(r => { const t = setInterval(() => { el.textContent = el.textContent.slice(0, -1); if (!el.textContent) { clearInterval(t); r(); } }, 18); });
    for (let k = 0; ; k = (k + 1) % pairs.length) {
      await type(A, pairs[k][0]); await type(B, pairs[k][1]);
      await new Promise(r => setTimeout(r, 2600)); await wipe(B); await wipe(A);
    }
  })();
