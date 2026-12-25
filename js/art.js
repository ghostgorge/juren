/* 原创插图。全部由代码绘制，只用风景与抽象符号，不描摹动画画面。 */
const ART = (() => {
  const W = 960, H = 420;
  let n = 0;
  // 固定种子的随机数，保证每次绘制一致
  const rnd = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 1013904223 | 0) >>> 0) / 4294967296;
  const ridge = (y, amp, seed, col, step = 80) => {
    const r = rnd(seed); let d = `M0 ${H}L0 ${y}`, px = 0, py = y;
    for (let x = step; x <= W + step; x += step) { const ny = y + (r() - .5) * amp * 2; d += `Q${px + step / 2} ${py} ${(px + x) / 2 + step / 4} ${(py + ny) / 2}T${x} ${ny}`; px = x; py = ny; }
    return `<path d="${d}L${W + step} ${H}Z" fill="${col}"/>`;
  };
  const frame = (alt, a, b, body) => { const id = 'g' + (++n);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${body}</svg>`; };
  const birds = (x, y, c, k = 5) => Array.from({ length: k }, (_, i) => { const a = x + i * 34 + (i % 2) * 9, b = y - i * 13 + (i % 3) * 14; return `<path d="M${a - 11} ${b - 5}q7-3 11 5q4-8 11-5" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`; }).join('');
  const waves = (y, c, k = 6) => Array.from({ length: k }, (_, i) => `<path d="M${(i * 173) % 620} ${y + i * 17}h${110 + (i * 67) % 190}" stroke="${c}" stroke-width="${2 + i * .5}" stroke-linecap="round" opacity="${.35 + i * .08}"/>`).join('');
  const roofs = (y, seed, c, lit) => { const r = rnd(seed); let s = '', x = -10;
    while (x < W) { const w = 44 + r() * 46, h = 34 + r() * 62; s += `<path d="M${x} ${H}V${y - h}l${w / 2}-${18 + r() * 22}l${w / 2} ${20}V${H}Z" fill="${c}"/>`; if (lit && r() > .45) s += `<rect x="${x + w * .4}" y="${y - h + 26}" width="8" height="12" fill="${lit}"/>`; x += w - 2; } return s; };
  const people = (x, y, c, k, gap = 26) => Array.from({ length: k }, (_, i) => `<g transform="translate(${x + i * gap} ${y + (i % 2) * 3})" fill="${c}"><circle cy="-25" r="5"/><path d="M-7 0q0-19 7-19t7 19z"/></g>`).join('');

  const chapters = {
    origin: frame('黄昏的林间水塘，水面泛起一圈圈波纹', '#f2b69a', '#7a5a78',
      `<circle cx="650" cy="120" r="44" fill="#fff1dc"/>` + ridge(196, 30, 17, '#8a5d74') + ridge(236, 20, 29, '#573f5c') +
      `<path d="M0 262Q240 236 480 252T960 250V420H0Z" fill="#2b2a44"/><ellipse cx="520" cy="334" rx="380" ry="66" fill="#d99a8e"/><ellipse cx="520" cy="328" rx="350" ry="54" fill="#f0c0a5"/>` +
      [40, 96, 164, 236].map((r, i) => `<ellipse cx="560" cy="330" rx="${r}" ry="${r * .17}" fill="none" stroke="#7a4a63" stroke-width="${4 - i * .7}" opacity="${.85 - i * .17}"/>`).join('') +
      Array.from({ length: 26 }, (_, i) => { const x = i < 15 ? 60 + i * 15 : 800 + (i - 15) * 13, h = 70 + (i * 29) % 80, l = (i % 5 - 2) * 9; return `<path d="M${x} 414Q${x + l * .2} ${414 - h * .6} ${x + l} ${414 - h}" fill="none" stroke="#15172a" stroke-width="4" stroke-linecap="round"/>${i % 3 ? '' : `<ellipse cx="${x + l}" cy="${408 - h}" rx="5" ry="15" fill="#4a2c3a"/>`}`; }).join('')),
    empire: frame('九根石柱，有的倾倒，远处是日落', '#f0b08c', '#b4523c',
      `<circle cx="700" cy="190" r="74" fill="#ffe1c4"/>` + ridge(270, 26, 7, '#96402f') +
      Array.from({ length: 9 }, (_, i) => { const x = 70 + i * 98, up = ![2, 5, 6].includes(i), h = up ? 210 - (i % 3) * 26 : 92; return `<g><rect x="${x}" y="${350 - h}" width="34" height="${h}" fill="#42211f"/><rect x="${x + 23}" y="${350 - h}" width="11" height="${h}" fill="#7a392e"/><rect x="${x - 8}" y="${338 - h}" width="50" height="14" fill="#42211f"/>${up ? '' : `<rect x="${x + 30}" y="334" width="84" height="24" rx="3" transform="rotate(9 ${x + 30} 346)" fill="#5a2b26"/>`}</g>`; }).join('') + `<rect y="350" width="${W}" height="70" fill="#2c1717"/>`),
    grisha: frame('黄昏的街区上空飘着一艘飞艇', '#6b5a8e', '#f0a184',
      ridge(300, 16, 3, '#8c5e77') + `<g transform="translate(640 110)"><ellipse rx="128" ry="35" fill="#f4e7e2"/><path d="M-128 0A128 35 0 0 0 128 0Z" fill="#c8a7ab"/><path d="M108-14l44-22v72l-44-22z" fill="#a27c8d"/><rect x="-34" y="36" width="66" height="13" rx="6" fill="#594160"/></g>` + roofs(350, 11, '#33243f', '#ffd9a0') + `<path d="M0 392H${W}" stroke="#ffd9a0" stroke-width="2" opacity=".35"/>` + Array.from({ length: 33 }, (_, i) => `<path d="M${i * 30} 420v-48" stroke="#180f22" stroke-width="4"/>`).join('')),
    fall: frame('砖墙上裂开一道缺口，光从外面照进来', '#16393f', '#0b2125',
      Array.from({ length: 11 }, (_, r) => Array.from({ length: 13 }, (_, c) => { const x = c * 80 - (r % 2) * 40, y = r * 39; const d = Math.hypot((x + 38 - 560) * .9, y + 18 - 230); return d < 118 ? '' : `<rect x="${x}" y="${y}" width="77" height="36" fill="${(r * 5 + c * 3) % 4 ? '#24565c' : '#2e676c'}"/>`; }).join('')).join('').replace(/^/, `<circle cx="560" cy="230" r="170" fill="#ffd2ae"/>`) +
      `<path d="M470 420L520 300L610 300L720 420Z" fill="#ffd2ae" opacity=".5"/>` + [[430, 372, 46], [690, 384, 38], [640, 396, 26], [486, 398, 22]].map(b => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[2] * .6}" transform="rotate(${b[2] - 30} ${b[0]} ${b[1]})" fill="#123238"/>`).join('')),
    trost: frame('清晨的营地，帐篷与列队的人影', '#ffd9b8', '#e58c68',
      `<circle cx="210" cy="180" r="52" fill="#fff4e2"/>` + ridge(250, 34, 21, '#c46d56') + ridge(300, 18, 9, '#83443f') + [90, 300, 700, 850].map((x, i) => `<path d="M${x - 78} 356L${x} ${262 - i % 2 * 16}L${x + 78} 356Z" fill="#f7e9da"/><path d="M${x} ${262 - i % 2 * 16}L${x + 78} 356H${x + 10}Z" fill="#cfa795"/>`).join('') + `<rect y="354" width="${W}" height="66" fill="#3d2426"/>` + people(400, 374, '#1d1416', 9)),
    female: frame('晨雾中的树林，一条小路蜿蜒伸向亮处', '#cfe6c8', '#5b9a83',
      `<circle cx="560" cy="170" r="92" fill="#fbfbe6" opacity=".75"/>` + [[90, 26], [214, 20], [352, 24], [470, 16], [660, 18], [770, 26], [900, 22]].map(([x, w]) => `<rect x="${x}" width="${w}" height="320" fill="#86b79c"/>`).join('') + `<path d="M0 300Q300 276 560 292T960 296V420H0Z" fill="#3d7a68"/><path d="M552 292q-70 26 10 52t-70 76h210q30-50-50-78t-60-50z" fill="#ecd9ae"/>` + [[20, 58], [262, 46], [800, 62], [716, 34]].map(([x, w]) => `<path d="M${x} 0h${w}l8 380q12 10 26 14h-${w + 62}q18-4 26-14z" fill="#1b4640"/><path d="M${x + w * .7} 0h${w * .3}l8 380h-${w * .3 + 2}z" fill="#3f7668"/>`).join('') + `<path d="M0 392Q240 372 480 398T960 388V420H0Z" fill="#12312d"/>`),
    warriors: frame('月光下山丘上的一座残破石塔', '#1c3152', '#4d6b8c',
      `<circle cx="720" cy="110" r="46" fill="#f3f1dc"/>` + ridge(270, 40, 31, '#2c4767') + `<path d="M390 330V130l22-16 20 18 24-30 22 26 26-12 18 214z" fill="#131f33"/><path d="M482 116l22 212 18 2-18-214z" fill="#7089a6"/><rect x="426" y="186" width="16" height="30" rx="8" fill="#ffcf8a"/>` + ridge(328, 20, 5, '#0d1626') + people(560, 338, '#060b14', 4, 22)),
    coup: frame('棋盘上，王棋倒下，兵棋向前', '#26496b', '#101f33',
      `<path d="M0 270H960V420H0Z" fill="#c9b08a"/>` + Array.from({ length: 3 }, (_, r) => Array.from({ length: 14 }, (_, c) => { if ((r + c) % 2) return ''; const y0 = 270 + r * r * 16 + r * 18, y1 = 270 + (r + 1) * (r + 1) * 16 + (r + 1) * 18, k0 = 1 + (y0 - 270) / 150, k1 = 1 + (y1 - 270) / 150, X = (n, k) => 480 + (n - 7) * 86 * k; return `<path d="M${X(c, k0)} ${y0}H${X(c + 1, k0)}L${X(c + 1, k1)} ${y1}H${X(c, k1)}Z" fill="#5a3a30"/>`; }).join('')).join('') +
      `<g transform="translate(610 338) rotate(82)" fill="#f0e6d2"><path d="M-36 0h72l-10-22h-8l-8-96h14v-12h-48v12h14l-8 96h-8z"/><path d="M-22-130h44l8-34h-60zM-4-164h8v-12h10v-8H4v-12h-8v12h-10v8h10z"/></g>` + [[250, 372, 1.15], [360, 336, .95], [440, 384, 1.2]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="2" rx="40" ry="8" fill="#000" opacity=".25"/><path d="M-30 0h60l-8-16h-8q-8-30-4-46h-20q4 16-4 46h-8z" fill="#c23a24"/><circle cy="-74" r="19" fill="#c23a24"/><path d="M4-92a19 19 0 0 1 0 37q10-18 0-37zM10-62q-4 16 4 46h8l8 16H16z" fill="#7f2219"/></g>`).join('')),
    basement: frame('桌上的三本旧书和一盏灯', '#3a2422', '#160e10',
      `<circle cx="640" cy="180" r="230" fill="#ffb469" opacity=".14"/><circle cx="640" cy="180" r="120" fill="#ffc680" opacity=".2"/><rect y="320" width="${W}" height="100" fill="#6d4030"/><rect y="320" width="${W}" height="9" fill="#a5654a"/>` + [['#1f6a68', 296, 0], ['#a63d2c', 270, 14], ['#d9c9a6', 244, -10]].map(([c, y, o]) => `<rect x="${290 + o}" y="${y}" width="220" height="25" rx="3" fill="${c}"/><rect x="${298 + o}" y="${y + 5}" width="212" height="14" fill="#f5ead2"/><rect x="${290 + o}" y="${y}" width="26" height="25" rx="3" fill="${c}"/>`).join('') + `<path d="M606 320h68l-10-22h-48zM618 298V196q22-34 44 0v102z" fill="#2a1a18"/><path d="M626 292V206q14-22 28 0v86z" fill="#ffe2ac"/><path d="M640 276q-15-20 0-50q15 30 0 50z" fill="#ff7a3c"/>`),
    sea: frame('海平线、沙滩与一枚贝壳', '#8fd4e0', '#eaf7ee',
      `<circle cx="690" cy="150" r="46" fill="#fffbe9"/><rect y="200" width="${W}" height="150" fill="#1c8392"/><rect y="200" width="${W}" height="40" fill="#3aa3ad"/>` + waves(228, '#e8fbf7') + `<path d="M0 330Q240 296 480 336T960 318V420H0Z" fill="#f3dcb4"/><path d="M0 330Q240 296 480 336T960 318" fill="none" stroke="#fff" stroke-width="7"/><g transform="translate(250 382)"><path d="M-34 0Q-30-46 0-48Q30-46 34 0Q0 14-34 0Z" fill="#e4775c"/>${[-20, -10, 0, 10, 20].map(x => `<path d="M${x / 4} 4L${x} -36" stroke="#fbd6c4" stroke-width="3"/>`).join('')}</g>` + birds(400, 120, '#1d5b68')),
    liberio: frame('夜晚的露天舞台，灯串与空座椅', '#1a1836', '#5a2b4b',
      `<path d="M0 60Q240 150 480 74T960 60" fill="none" stroke="#e9c48f" stroke-width="2"/>` + Array.from({ length: 17 }, (_, i) => `<circle cx="${30 + i * 56}" cy="${88 + Math.sin(i * .75) * 24}" r="7" fill="${i % 3 ? '#ffd58c' : '#ff8262'}"/>`).join('') + `<path d="M250 330V140h460v190z" fill="#2a1228"/><path d="M250 140h150q-10 110-90 190h-60zM710 140H560q10 110 90 190h60z" fill="#c23a24"/><path d="M400 140q-10 110-90 190h-22q70-90 78-190zM560 140q10 110 90 190h22q-70-90-78-190z" fill="#7f2219"/><path d="M480 140L400 330H560Z" fill="#ffedc2" opacity=".35"/><rect x="220" y="326" width="520" height="24" fill="#7a4a34"/>` + Array.from({ length: 26 }, (_, i) => `<path d="M${(i % 13) * 76 + (i > 12 ? 30 : 0)} ${i > 12 ? 420 : 392}v-24q13-10 26 0v24z" fill="${i > 12 ? '#0d0a1d' : '#1f1630'}"/>`).join('')),
    yeagerists: frame('一条路分成两岔，中间一瓶酒和酒杯', '#e9d9c9', '#c8a48c',
      `<path d="M430 420L472 270Q420 190 150 150L120 176Q360 226 400 290L300 420Z" fill="#7f5d52"/><path d="M430 420L472 270Q540 190 820 140L850 168Q590 226 546 290L600 420Z" fill="#8f3a2a"/><g transform="translate(456 90)"><path d="M0 250V110q0-20 14-34V10h26v66q14 14 14 34v140z" fill="#173f3e"/><path d="M38 78q14 14 14 34v138H40z" fill="#3b7a74"/><rect y="136" width="54" height="56" fill="#f5ead2"/></g><g transform="translate(560 226)"><path d="M0 0h62q0 58-26 62v44h20v8H6v-8h20V62Q0 58 0 0z" fill="#f8f3ec" opacity=".85"/><path d="M4 22h54q-4 34-27 34T4 22z" fill="#a62a2a"/></g>`),
    rumbling: frame('尘浪越过大地，远处的城市笼罩在热浪里', '#ffb27a', '#8d2b1f',
      `<circle cx="480" cy="170" r="80" fill="#fff0d4"/>` + roofs(262, 41, '#5b1d1a') + [[270, 44, '#c25a3c'], [308, 40, '#8a3325'], [348, 34, '#4d1a17']].map(([y, a, c], k) => Array.from({ length: 13 }, (_, i) => `<circle cx="${i * 82 + k * 30 - 20}" cy="${y + 26 + (i * 37 + k * 11) % 22}" r="${a + (i * 13) % 22}" fill="${c}"/>`).join('') + `<rect y="${y + 32}" width="${W}" height="${H - y}" fill="${c}"/>`).join('') + Array.from({ length: 7 }, (_, i) => `<path d="M${60 + i * 140} 300q-18-60 6-110t-4-120" fill="none" stroke="#fff0d4" stroke-width="${7 - i % 3 * 2}" opacity=".3" stroke-linecap="round"/>`).join('')),
    end: frame('破晓的海面上，断开的圆环与飞鸟', '#f6c9a8', '#5fa7a6',
      `<circle cx="480" cy="236" r="64" fill="#fff6e3"/><rect y="236" width="${W}" height="184" fill="#24787c"/><path d="M416 236h128l70 184H346z" fill="#fff1d6" opacity=".3"/>` + waves(262, '#fdf3df', 8) + `<g fill="none" stroke="#123f45" stroke-linecap="round"><path d="M330 236A150 150 0 0 1 560 110" stroke-width="16"/><path d="M604 152A150 150 0 0 1 630 236" stroke-width="16"/></g>` + birds(600, 110, '#123f45', 7))
  };

  // 首屏：九条线。同出一源，分成九支，彼此交错，最后同时终止
  const HC = ['#c23a24', '#0d4a52', '#e8743b', '#6a4fc4', '#137f7d', '#9c2f45', '#2f6690', '#d9512f', '#0f2f35'];
  const hero = (w, h) => {
    const small = w < 640, x0 = small ? 34 : w * .06, x1 = small ? w - 34 : w * .92, top = small ? h * .46 : h * .5, mid = (top + h - 84) / 2, g = Math.min(27, (h - 100 - top) / 8.4);
    const X = f => x0 + (x1 - x0) * f, hill = (y, a, c, o) => `<path d="M0 ${y}Q${w * .16} ${y - a} ${w * .34} ${y - a * .2}T${w * .66} ${y - a * .5}T${w} ${y - a}V${h}H0Z" fill="${c}" opacity="${o}"/>`;
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="抽象示意图：一个光点分成九条线，跨过两千年交错前行，最后同时终止">
    <defs><linearGradient id="hs" x2="0" y2="1"><stop stop-color="#f3b48f"/><stop offset="1" stop-color="#fde9d3"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#hs)"/>${small ? '' : `<circle cx="${w * .84}" cy="${h * .25}" r="${h * .14}" fill="#fff5e2"/>`}
    ${hill(h * .76, 40, '#eda47d', .55)}${hill(h * .89, 26, '#d9805c', .5)}
    ${HC.map((c, i) => { const a = mid + (i - 4) * g, k = mid + ((i * 5) % 9 - 4) * g, e = mid + ((i * 2 + 3) % 9 - 4) * g; return `<path d="M${X(0)} ${mid}C${X(.12)} ${mid} ${X(.12)} ${a} ${X(.25)} ${a}S${X(.44)} ${k} ${X(.58)} ${k}S${X(.8)} ${e} ${X(1)} ${e}" fill="none" stroke="${c}" stroke-width="${(i ? 7 : 11) * (small ? .62 : 1)}" stroke-linecap="round"/><circle cx="${X(1)}" cy="${e}" r="${small ? 6 : 9}" fill="#fde9d3" stroke="${c}" stroke-width="${small ? 3.5 : 5}"/>`; }).join('')}
    <circle cx="${x0}" cy="${mid}" r="${small ? 14 : 22}" fill="#fff5e2" stroke="#0f2f35" stroke-width="${small ? 5 : 7}"/></svg>`; };

  // 九种能力的抽象符号
  const g = { founding: '<circle cx="12" cy="12" r="3"/><path d="M12 9V3M12 15v6M9 12H3M15 12h6M9.9 9.900L6 6M14.100 14.100L18 18M14.100 9.900L18 6M9.900 14.100L6 18"/>',
    attack: '<path d="M4 6l6 6-6 6M12 6l6 6-6 6"/>', colossal: '<path d="M6 21V9M12 21V5M18 21V9M6 5q2-2 0-3M12 3q0 0 0 0M18 5q2-2 0-3M3 21h18"/>',
    armored: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 3v18M4 7.500l8 4.500 8-4.500"/>', female: '<path d="M12 2l6 8-6 12-6-12zM6 10h12"/>',
    beast: '<path d="M3 19Q8 4 20 8"/><circle cx="20" cy="8" r="2"/><circle cx="13" cy="13" r="1.500"/><circle cx="18" cy="16" r="1.500"/>',
    jaw: '<path d="M3 5l3 6 3-6 3 6 3-6 3 6 3-6M3 19l3-5 3 5 3-5 3 5 3-5 3 5"/>', cart: '<path d="M3 10h18M5 10v9M10 10v9M14 10v9M19 10v9M7 10V6h10v4"/>',
    hammer: '<path d="M4 20L20 4M4 4l16 16M12 2v4M12 18v4M2 12h4M18 12h4"/>' };
  const glyph = id => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${g[id]}</svg>`;
  return { chapters, hero, glyph };
})();
