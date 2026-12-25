/* 原创示意地图：六角拼块。不按比例，也不是官方地图。
   P 帕拉迪岛  M 马莱本土  O 其他国家  E 中东  H 希兹尔 */
const LAND = [
'....................................',
'........................EEEEE.......',
'..................MM..EEEEEEEE......',
'................MMMMMMEEEEEEE.......',
'....PPP........MMMMMMMMEEEE.........',
'...PPPPPP......MMMMMMMMOOE..........',
'..PPPPPPPP....MMMMMMMMMOOO......HH..',
'..PPPPPPPP.....MMMMMMMOOOOO....HHH..',
'..PPPPPPPPP...MMMMMMMOOOOOO....HH...',
'...PPPPPPPP...MMMMMMMOOOOOO...HHH...',
'...PPPPPPPP....MMMMMOOOOOO....HH....',
'....PPPPPP.....MMMMOOOOOOO..........',
'....PPPPP......OOOOOOOOOO...........',
'.....PPP........OOOOOOOOO...........',
'................OOOOOOOO............',
'.................OOOOOO.............',
'..................OOO...............',
'....................................'];
const REGION = { P: '帕拉迪岛', M: '马莱', O: '其他国家', E: '中东诸国', H: '希兹尔国' };
/* [编号对应的 id, 名称, 列, 行, 说明] */
const PLACES = [
  ['shigan', '希甘希纳', 6, 10, '岛上最南端的城区。845年在此破墙，850年夺回，854年地鸣也从这里开始。'],
  ['shore', '岛的南岸', 6, 13, '马莱放逐艾尔迪亚人的地方。851年调查兵团走到这里，第一次看见海，后来建起港口。'],
  ['liberio', '莱贝里欧', 14, 8, '马莱的收容区与军港。格里沙、吉克和战士队都在这里长大，854年遭突袭。'],
  ['slava', '斯拉巴要塞', 22, 4, '马莱与中东联合军的最后一战，反巨人炮在此重创铠之巨人。'],
  ['mideast', '中东联合军', 26, 2, '与马莱交战四年的对手，率先把反巨人武器推向实战。'],
  ['hizuru', '希兹尔国', 32, 8, '东方岛国，东洋家的故乡。因三笠的血缘与冰爆石接近帕拉迪岛。'],
  ['odiha', '奥迪哈', 16, 13, '联合小队在此抢修飞行艇。韩吉为争取起飞时间留下断后。'],
  ['salta', '萨拉特要塞', 21, 14, '难民最后的退路，也是地鸣停下的地方。天与地之战在此结束。']
];
/* 路线：via 可用地点 id 或 [列,行] */
const ROUTES = [
  { y: '832年', n: '放逐之路', via: ['liberio', [10, 11], 'shore'], d: '复权派成员被押上船，在岛的南岸变成无垢巨人。只有格里沙得救，带着进击的巨人走向高墙。' },
  { y: '845年', n: '战士队潜入', via: ['liberio', [10, 11], 'shore', 'shigan'], d: '四个孩子登岛，马塞尔在途中丧命。剩下三人继续前进，破开希甘希纳的墙。' },
  { y: '851年', n: '走到海边', via: ['shigan', 'shore'], d: '调查兵团清除岛上残余的巨人，第一次走到海边，也第一次确认对岸就是敌国。' },
  { y: '850—854年', n: '中东战线', via: ['liberio', [18, 7], 'slava', 'mideast'], d: '马莱把战士队投入大陆战争，四年后惨胜，也看清了巨人在火炮面前的极限。' },
  { y: '854年', n: '突袭莱贝里欧', via: ['shore', [10, 7], 'liberio'], d: '艾伦先行潜入，调查兵团随后赶到，得手后乘飞艇返回。战火第一次烧到大陆。' },
  { y: '854年', n: '地鸣', via: ['shigan', 'shore', [10, 11], 'liberio', [18, 9], 'salta'], d: '巨人群从希甘希纳出发，渡海登陆后向内陆推进，最终在萨拉特要塞停下。红色拼块表示被波及的大致范围。', burn: true },
  { y: '854年', n: '联合小队追击', via: ['shore', [10, 15], 'odiha', 'salta'], d: '他们从岛上的港口夺船出海，在奥迪哈换乘飞行艇，赶在最后一刻追上地鸣。' }
];
/* 墙内方位：[名称, 所在墙, 方向, 说明] */
const WALLS = [
  ['希甘希纳', 'maria', 's', '845年首个被攻破的城区，艾伦等人的故乡'],
  ['托洛斯特', 'rose', 's', '850年再次破墙，用巨石堵住缺口'],
  ['乌托皮亚', 'rose', 'n', '罗塞之墙北侧城区'],
  ['卡拉涅斯', 'rose', 'e', '第57次墙外调查由此出发'],
  ['克罗尔瓦', 'rose', 'w', '罗塞之墙西侧城区'],
  ['奥尔布德', 'sina', 'n', '罗德巨人在此被消灭'],
  ['史托黑斯', 'sina', 'e', '阿尼在此被围捕，墙中巨人曝光'],
  ['埃尔米哈', 'sina', 's', '希娜之墙南侧城区'],
  ['雅尔凯尔', 'sina', 'w', '希娜之墙西侧城区']
];

const MAP = (() => {
  const s = 16, w = Math.sqrt(3) * s, xy = (c, r) => [(c + (r % 2) * .5 + .8) * w, r * 1.5 * s + s + 4];
  const W = Math.round(37 * w), H = Math.round(LAND.length * 1.5 * s + 16);
  const at = id => Array.isArray(id) ? xy(...id) : xy(...PLACES.find(p => p[0] === id).slice(2, 4));
  const hex = (x, y, k = s - 1) => `M${x} ${y - k}l${k * .866} ${k / 2}v${k}l${-k * .866} ${k / 2}l${-k * .866} ${-k / 2}v${-k}z`;
  const tiles = LAND.flatMap((row, r) => [...row].map((t, c) => t === '.' ? null : { t, p: xy(c, r) }).filter(Boolean));
  const curve = pts => pts.slice(1).reduce((d, p, i) => { const a = pts[i], k = (i % 2 ? -1 : 1) * .12; return d + `Q${(a[0] + p[0]) / 2 - (p[1] - a[1]) * k} ${(a[1] + p[1]) / 2 + (p[0] - a[0]) * k} ${p[0]} ${p[1]}`; }, `M${pts[0]}`);
  const world = route => {
    const pts = route.via.map(at), near = p => pts.some((q, i) => { if (!i) return false; const a = pts[i - 1], dx = q[0] - a[0], dy = q[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(a[0] + dx * t - p[0], a[1] + dy * t - p[1]) < 118; });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="六角拼块示意地图：左侧是帕拉迪岛，隔海是马莱大陆，远处是希兹尔国。当前路线：${route.n}">
      ${tiles.map(({ t, p }) => `<path class="t${t}${route.burn && t !== 'P' && near(p) ? ' burn' : ''}" d="${hex(...p)}"/>`).join('')}
      <path class="way-bg" d="${curve(pts)}"/><path class="way" d="${curve(pts)}" marker-end="url(#ah)"/></svg>`;
  };
  const pin = p => { const [x, y] = xy(p[2], p[3]); return `left:${x / W * 100}%;top:${y / H * 100}%`; };
  // 墙内：三环方位图
  const R = { maria: 200, rose: 138, sina: 76 }, D = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const inner = () => `<svg viewBox="0 0 480 480" role="img" aria-label="墙内方位图：由外到内为玛利亚、罗塞、希娜三重墙，各城区位于东南西北四个方向">
    <circle class="r1" cx="240" cy="232" r="200"/><circle class="r2" cx="240" cy="232" r="138"/><circle class="r3" cx="240" cy="232" r="76"/>
    ${WALLS.map(([n, k, d]) => { const x = 240 + D[d][0] * R[k], y = 232 + D[d][1] * R[k], hit = n === '希甘希纳' || n === '托洛斯特'; return `<circle class="${hit ? 'hit' : 'town'}" cx="${x}" cy="${y}" r="9"/>${hit ? `<path d="M${x - 4} ${y - 4}l8 8m0-8l-8 8" stroke="#fff" stroke-width="2.500"/>` : ''}<text x="${x}" y="${y + (d === 'n' || (d !== 's' && k === 'sina') ? -15 : 28)}" text-anchor="middle">${n}</text>`; }).join('')}
    <circle class="cap" cx="240" cy="232" r="12"/><text x="240" y="216" text-anchor="middle">王都</text>
    ${[['玛利亚之墙', 200], ['罗塞之墙', 138], ['希娜之墙', 76]].map(([n, r]) => { const a = -Math.PI / 4; return `<text class="wall" x="${240 + Math.cos(a) * r}" y="${232 + Math.sin(a) * r + 5}" text-anchor="middle">${n}</text>`; }).join('')}</svg>`;
  return { world, pin, inner };
})();
