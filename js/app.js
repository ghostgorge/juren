{
const $ = id => document.getElementById(id), T = Object.fromEntries(TITANS.map(t => [t.id, t]));
const SIDE = { marley: '马莱', paradis: '帕拉迪岛', tybur: '戴巴家', other: '流浪或潜伏' };
const press = (box, i) => [...box.querySelectorAll('button')].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
// 只横向滚动所在的条，不带动整页
const reveal = (box, i) => { const b = box.querySelectorAll('button')[i]; if (b) box.scrollLeft = b.offsetLeft - box.offsetLeft - (box.clientWidth - b.offsetWidth) / 2; };
const heroRO = new ResizeObserver(() => { const a = $('heroArt'); a.innerHTML = ART.hero(a.clientWidth, a.clientHeight); }); heroRO.observe($('heroArt'));

/* 局势沙盘 */
const DASH = { war: '', rule: '2 6', ally: '', secret: '9 7', trade: '14 5 2 5' };
let era = 0, pick = null;
$('eras').innerHTML = ERAS.map((e, i) => `<button type="button" data-i="${i}">${e.name}<small>${e.year}</small></button>`).join('');
$('relLegend').innerHTML = Object.entries(REL).map(([k, v]) => `<span class="${k}"><svg viewBox="0 0 38 8" aria-hidden="true"><path d="M0 4h38" stroke="var(--rc)" stroke-width="${k === 'war' ? 4 : 3}" stroke-dasharray="${DASH[k]}"/></svg>${v}</span>`).join('') + '<span>圆形图标代表该势力掌握的巨人</span>';
const drawEra = () => {
  const e = ERAS[era], name = id => e.nodes.find(n => n.id === id).n;
  press($('eras'), era); $('eraHead').textContent = e.head; $('eraText').textContent = e.text;
  $('nodes').innerHTML = e.nodes.map(n => `<button type="button" class="node f-${n.f}" data-n="${n.id}"><b>${n.n}</b><small>${n.s}</small>${n.t.length ? `<span class="chips">${n.t.map(t => `<span class="chip" title="${T[t].name}" role="img" aria-label="${T[t].name}">${ART.glyph(t)}</span>`).join('')}</span>` : ''}</button>`).join('')
    + e.edges.map((x, i) => `<button type="button" class="badge ${x[2]}" data-e="${i}" aria-label="${name(x[0])}与${name(x[1])}：${REL[x[2]]}">${i + 1}</button>`).join('');
  $('rels').innerHTML = e.edges.map((x, i) => `<li><button type="button" class="${x[2]}" data-e="${i}"><i>${i + 1}</i><span><b>${name(x[0])} 与 ${name(x[1])}：${REL[x[2]]}</b>${x[3]}</span></button></li>`).join('');
  layout();
};
const layout = () => {
  const e = ERAS[era], b = $('board'), w = b.clientWidth, h = b.clientHeight, small = w < 560, P = {};
  for (const n of e.nodes) { const el = b.querySelector(`[data-n="${n.id}"]`), [x, y] = small ? n.m : n.pos, hw = el.offsetWidth / 2 + 8, hh = el.offsetHeight / 2 + 8;
    const p = P[n.id] = { x: Math.min(w - hw, Math.max(hw, x * w / 100)), y: Math.min(h - hh, Math.max(hh, y * h / 100)), hw, hh };
    el.style.setProperty('--x', p.x + 'px'); el.style.setProperty('--y', p.y + 'px'); }
  // 逐条试弯曲程度：先避开无关卡片，再避开已画的线，编号不压任何东西
  const R = 19, ids = Object.keys(P), used = [], drawn = [];
  const inside = (x, y, o, m) => Math.abs(x - o.x) < o.hw + m && Math.abs(y - o.y) < o.hh + m;
  const free = (x, y) => x > R && y > R && x < w - R && y < h - R && !ids.some(k => inside(x, y, P[k], R - 6)) && used.every(u => Math.hypot(u[0] - x, u[1] - y) > R * 2);
  $('wires').innerHTML = e.edges.map((x, i) => {
    const a = P[x[0]], c = P[x[1]], dx = c.x - a.x, dy = c.y - a.y, len = Math.hypot(dx, dy) || 1; let best = null;
    for (let k = 0; k <= 40; k++) {
      const bend = Math.ceil(k / 2) * 24 * (k % 2 ? 1 : -1), qx = (a.x + c.x) / 2 - dy / len * bend, qy = (a.y + c.y) / 2 + dx / len * bend, pts = [];
      let cost = Math.abs(bend) * .12, spot = null;
      for (let t = .04; t < .97; t += .04) { const u = 1 - t, X = u * u * a.x + 2 * u * t * qx + t * t * c.x, Y = u * u * a.y + 2 * u * t * qy + t * t * c.y;
        if (inside(X, Y, a, 0) || inside(X, Y, c, 0)) continue;
        pts.push([X, Y]); if (X < 6 || Y < 6 || X > w - 6 || Y > h - 6) cost += 60;
        if (ids.some(n => n !== x[0] && n !== x[1] && inside(X, Y, P[n], 4))) cost += 60;
        if (drawn.some(d => Math.hypot(d[0] - X, d[1] - Y) < 12)) cost += 9;
        if (free(X, Y) && (!spot || Math.abs(t - .5) < spot[2])) spot = [X, Y, Math.abs(t - .5)]; }
      if (!spot) cost += 500; else cost += spot[2] * 10;
      if (!best || cost < best.cost) best = { cost, qx, qy, pts, spot: spot || [(a.x + c.x) / 2, (a.y + c.y) / 2] };
    }
    used.push(best.spot); drawn.push(...best.pts);
    const g = b.querySelector(`.badge[data-e="${i}"]`); g.style.left = best.spot[0] + 'px'; g.style.top = best.spot[1] + 'px';
    return `<path class="wire ${x[2]}" data-e="${i}" d="M${a.x} ${a.y}Q${best.qx} ${best.qy} ${c.x} ${c.y}" stroke="var(--rc)" stroke-width="${x[2] === 'war' ? 4 : 3}" stroke-dasharray="${DASH[x[2]]}"/>`; }).join('');
  mark();
};
const mark = () => {
  const e = ERAS[era], on = !pick ? null : e.edges.map((x, i) => pick.e !== undefined ? i === pick.e : x[0] === pick.n || x[1] === pick.n);
  document.querySelectorAll('.wire,.badge').forEach(el => el.classList.toggle('dim', !!on && !on[el.dataset.e]));
  $('rels').querySelectorAll('button').forEach(el => el.classList.toggle('on', !!on && on[el.dataset.e]));
  const keep = new Set(on ? e.edges.flatMap((x, i) => on[i] ? [x[0], x[1]] : []) : []); if (pick?.n) keep.add(pick.n);
  $('nodes').querySelectorAll('.node').forEach(el => el.classList.toggle('dim', !!on && !keep.has(el.dataset.n)));
};
$('eras').onclick = ev => { const b = ev.target.closest('button'); if (b) { era = +b.dataset.i; pick = null; drawEra(); reveal($('eras'), era); } };
const choose = ev => { const n = ev.target.closest('[data-n]'), x = ev.target.closest('[data-e]');
  const next = n ? { n: n.dataset.n } : x ? { e: +x.dataset.e } : null;
  pick = next && pick && next.n === pick.n && next.e === pick.e ? null : next; mark(); };
$('board').onclick = choose; $('rels').onclick = choose;
drawEra();
const boardRO = new ResizeObserver(layout); boardRO.observe($('board'));

/* 世界地图 */
document.body.insertAdjacentHTML('afterbegin', MARKS.defs);
$('routes').innerHTML = ROUTES.map((r, i) => `<button type="button" data-i="${i}">${r.n}<small>${r.y}</small></button>`).join('');
$('pins').innerHTML = PLACES.map((p, i) => `<button type="button" class="pinb${/hizuru|odiha/.test(p[0]) ? ' flip' : ''}" data-p="${i}" style="${MAP.pin(p)}" aria-label="${p[1]}"><i>${i + 1}</i><span>${p[1]}</span></button>`).join('');
$('places').innerHTML = PLACES.map((p, i) => `<li><button type="button" data-p="${i}"><i>${i + 1}</i><span><b>${p[1]}</b>${p[4]}</span></button></li>`).join('');
$('regionLegend').innerHTML = Object.entries(REGION).map(([k, v]) => `<span class="k${k}"><i></i>${v}</span>`).join('');
$('inner').innerHTML = MAP.inner();
$('towns').innerHTML = WALLS.filter(t => !/侧城区$/.test(t[3])).map(t => `<li><b>${t[0]}</b> ${t[3]}</li>`).join('');
const drawRoute = i => { const r = ROUTES[i]; press($('routes'), i); reveal($('routes'), i); $('tiles').innerHTML = MAP.world(r); $('routeName').textContent = `${r.y}：${r.n}`; $('routeText').textContent = r.d;
  document.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('via', r.via.includes(PLACES[b.dataset.p][0]))); spot(-1); };
let spotAt = -1;
const spot = i => { spotAt = i; document.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', +b.dataset.p === i)); };
$('routes').onclick = ev => { const b = ev.target.closest('button'); if (b) drawRoute(+b.dataset.i); };
$('pins').onclick = $('places').onclick = ev => { const b = ev.target.closest('[data-p]'); if (b) spot(+b.dataset.p === spotAt ? -1 : +b.dataset.p); };
drawRoute(5);

/* 十四章故事线 */
let ch = 0;
$('chapNav').innerHTML = CHAPTERS.map((c, i) => `<button type="button" data-i="${i}">${c.t}<small>${c.y}</small></button>`).join('');
const drawCh = () => {
  const c = CHAPTERS[ch]; press($('chapNav'), ch); reveal($('chapNav'), ch);
  $('chapter').innerHTML = `<div class="pic">${ART.chapters[c.id]}</div><header><h3>${c.t}</h3><p>${c.y}　${c.place}　动画${c.eps}</p></header>
    <div class="flow"><div><h4>起因</h4><p>${c.why}</p></div><div><h4>经过</h4><ul>${c.how.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h4>结果</h4><p>${c.end}</p></div></div>
    <div class="truth"><h4>当时不知道的真相</h4><p>${c.truth}</p></div>
    <div class="meta">${c.who.map(x => `<span>${x}</span>`).join('')}${c.tt.map(t => `<button type="button" data-t="${t}">${ART.glyph(t)}${T[t].name}</button>`).join('')}</div>`;
  $('pageNo').textContent = `第 ${ch + 1} 章，共 ${CHAPTERS.length} 章`; $('prev').disabled = !ch; $('next').disabled = ch === CHAPTERS.length - 1;
};
const go = (i, move) => { if (i < 0 || i >= CHAPTERS.length) return; ch = i; drawCh(); if (move) $('chapNav').scrollIntoView({ block: 'start' }); };
$('chapNav').onclick = ev => { const b = ev.target.closest('button'); if (b) go(+b.dataset.i); };
$('prev').onclick = () => go(ch - 1, true); $('next').onclick = () => go(ch + 1, true);
$('chapter').onclick = ev => { const b = ev.target.closest('[data-t]'); if (b) { drawTitan(b.dataset.t); $('titans').scrollIntoView(); } };
addEventListener('keydown', ev => { if (/INPUT|SELECT/.test(ev.target.tagName) || ev.altKey || ev.ctrlKey || ev.metaKey) return; const r = $('story').getBoundingClientRect();
  if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) { if (ev.key === 'ArrowLeft') go(ch - 1); if (ev.key === 'ArrowRight') go(ch + 1); } });
drawCh();

/* 编年时间线 */
const PREC = { sure: '确定', calc: '推算', about: '约' };
let byEp = false;
const drawEv = () => {
  const s = $('side').value, q = $('q').value.trim();
  const list = EVENTS.filter(e => (!s || e[4] === s) && (!q || (e[1] + e[5] + e[6]).includes(q)));
  if (byEp) list.sort((a, b) => a[3] - b[3] || a[0] - b[0]);
  // “很晚才揭示”：此前已有更晚发生的事先播出
  const late = e => EVENTS.some(o => o[3] < e[3] - 20 && o[0] > e[0]);
  $('count').textContent = list.length ? `共 ${list.length} 条。红字表示动画很晚才补叙的往事。` : '没有匹配的事件，换个关键词或势力试试。';
  $('events').innerHTML = list.map(e => `<li class="f-${e[4]}"><time>${byEp ? `第${e[3]}集` : e[1]}<small>${byEp ? e[1] + '，' : '年份'}${PREC[e[2]]}</small></time><span class="dot"></span><div><h3>${e[5]}</h3><p>${e[6]}</p></div><span class="ep${late(e) ? ' late' : ''}">${!byEp ? `第${e[3]}集揭示` : late(e) ? '补叙往事' : ''}</span></li>`).join('');
};
const order = v => { byEp = v; $('byYear').setAttribute('aria-pressed', !v); $('byEp').setAttribute('aria-pressed', v); drawEv(); };
$('byYear').onclick = () => order(false); $('byEp').onclick = () => order(true); $('side').onchange = drawEv; $('q').oninput = drawEv;
drawEv();

/* 九大巨人 */
const Y0 = 829, Y1 = 854, pc = y => (y - Y0) / (Y1 - Y0) * 100;
$('sideLegend').innerHTML = Object.entries(SIDE).map(([k, v]) => `<span class="f-${k}"><i></i>${v}</span>`).join('');
$('lanes').innerHTML = `<div class="axis"><b></b><div>${[829, 832, 837, 842, 845, 850, 854].map(y => `<span style="left:${pc(y)}%">${y}</span>`).join('')}</div></div>` + TITANS.map(t => `<button type="button" class="lane" data-t="${t.id}"><b>${ART.glyph(t.id)}${t.name}</b><span class="bar">${LANES[t.id].map(([n, a, b, s, note]) => `<span class="f-${s}" style="left:${pc(a)}%;width:calc(${pc(b) - pc(a)}% - 2px)" title="${n}，${a}—${b}年，${SIDE[s]}${note ? '。' + note : ''}">${n}</span>`).join('')}</span></button>`).join('');
$('powers').innerHTML = TITANS.map(t => `<button type="button" data-t="${t.id}">${MARKS.powers[t.id]}<b>${t.name}</b><small>${t.power}</small></button>`).join('');
const drawTitan = id => {
  const t = T[id]; press($('lanes'), TITANS.indexOf(t)); press($('powers'), TITANS.indexOf(t));
  $('titan').innerHTML = `<div><header>${ART.glyph(id)}<h3>${t.name}</h3></header><p>${t.detail}</p><dl><dt>特有能力</dt><dd>${t.power}</dd><dt>弱点与限制</dt><dd>${t.limit}</dd><dt>在故事里的作用</dt><dd>${t.role}</dd></dl></div>
    <div><h4>已知传承</h4><ol class="chain">${t.chain.map(([n, y, d]) => `<li><b>${n}</b> <small>${y}${d ? `<br>${d}` : ''}</small></li>`).join('')}</ol></div>
    <div class="hs"><h4>体型比较（约）</h4>${TITANS.map(x => `<div class="${x.id === id ? 'on' : ''}"><span>${x.name}</span><i style="width:${x.h / 60 * 100}%"></i><span>${x.h} 米</span></div>`).join('')}</div>`;
};
$('powers').onclick = ev => { const b = ev.target.closest('[data-t]'); if (b) { drawTitan(b.dataset.t); $('titan').scrollIntoView({ block: 'nearest' }); } };
$('lanes').onclick = ev => { const b = ev.target.closest('[data-t]'); if (b) drawTitan(b.dataset.t); };
drawTitan('founding');

/* 武器 */
$('arms').innerHTML = ARMS.map(a => `<li><div class="sheet">${MARKS.arms[a[0]]}</div><h3>${a[1]}</h3><small>${a[2]}</small><dl><dt>怎么用</dt><dd>${a[3]}</dd><dt>弱点</dt><dd>${a[4]}</dd><dt>意义</dt><dd>${a[5]}</dd></dl></li>`).join('');

/* 人物、概念、集数 */
const PF = [['', '全部'], ['paradis', '帕拉迪岛'], ['marley', '马莱'], ['eldia', '大陆复权派与始祖'], ['other', '其他势力']];
$('pfilter').innerHTML = PF.map(([k, v]) => `<button type="button" data-k="${k}">${v}</button>`).join('');
const drawP = i => { press($('pfilter'), i); $('plist').innerHTML = PEOPLE.filter(p => !PF[i][0] || p[1] === PF[i][0]).map(p => `<li class="f-${p[1]}">${MARKS.emblem(p[0])}<div><h3>${p[0]}</h3><p class="sign">${MARKS.E[p[0]][1]}：${MARKS.E[p[0]][2]}</p><small>${p[2]}</small><p>${p[3]}</p><p class="fate">${p[4]}</p></div></li>`).join(''); };
$('pfilter').onclick = ev => { const b = ev.target.closest('button'); if (b) drawP(PF.findIndex(x => x[0] === b.dataset.k)); };
drawP(0);
$('tlist').innerHTML = TERMS.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('');
$('seasons').innerHTML = [['第一季', '第1—25集', '2013年4月—9月', '墙破之日至女巨人'], ['第二季', '第26—37集', '2017年4月—6月', '战友与战士'], ['第三季', '第38—59集', '2018年7月—10月，2019年4月—7月', '推翻国王至大海彼岸'], ['最终季', '第60—87集', '2020年12月—2021年3月，2022年1月—4月', '大海彼岸至地鸣'], ['完结篇', '第88—89集', '2023年3月、11月', '天与地之战，以及之后']].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');

/* 导航高亮 */
const links = [...document.querySelectorAll('nav a')];
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }), { rootMargin: '-45% 0px -50%' });
document.querySelectorAll('main section').forEach(s => io.observe(s));
}
