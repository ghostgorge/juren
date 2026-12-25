// 数据自检：node tools/check.js
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const { TITANS, LANES, ERAS, REL, CHAPTERS, EVENTS, PEOPLE, TERMS, ART } =
  new Function(['data.js', 'story.js', 'art.js'].map(read).join('\n') + ';return {TITANS,LANES,ERAS,REL,CHAPTERS,EVENTS,PEOPLE,TERMS,ART}')();
const bad = [], ids = new Set(TITANS.map(t => t.id));
for (const e of ERAS) {
  const n = new Set(e.nodes.map(x => x.id)), tk = e.nodes.flatMap(x => x.t);
  e.edges.forEach(x => { if (!n.has(x[0]) || !n.has(x[1]) || !REL[x[2]]) bad.push(['连线', e.id, x]); });
  if (new Set(tk).size !== tk.length || tk.some(t => !ids.has(t))) bad.push(['巨人标记', e.id]);
  if (![0, 9].includes(tk.length)) bad.push(['巨人数量', e.id, tk.length]);
}
for (const id of ids) {
  const l = LANES[id];
  if (!l) bad.push(['泳道', id]); else l.forEach((s, i) => { if (s[1] >= s[2] || (i && l[i - 1][2] !== s[1])) bad.push(['泳道年份', id, s]); });
}
CHAPTERS.forEach(c => { c.tt.forEach(t => ids.has(t) || bad.push(['章节巨人', c.id, t])); ART.chapters[c.id] || bad.push(['缺插图', c.id]); });
EVENTS.forEach((e, i) => { if (e[3] < 1 || e[3] > 89 || (i && EVENTS[i - 1][0] > e[0])) bad.push(['事件', e[5]]); });
console.log(`章节 ${CHAPTERS.length}，事件 ${EVENTS.length}，人物 ${PEOPLE.length}，概念 ${TERMS.length}，时期 ${ERAS.length}`);
bad.length ? (console.error(bad), process.exit(1)) : console.log('全部通过');
