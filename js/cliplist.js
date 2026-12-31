"use strict";
// 녹음이 필요한 소리 목록. 앱에는 쓰이지 않고, 녹음 도구(tools/)와 자동 검사(tests/)가 씀
function clipList() {
  const M = new Map(), add = (t, who = "") => { t = String(t).replace(" - ", " "); const k = clipKey(t, who); if (t && !M.has(k)) M.set(k, { k, t, who: who || autoWho(t) }); }, words = t => toks(t).filter(x => !/^\d/.test(x)).forEach(x => add(wordForm(x)));
  const sent = (t, who) => { add(t, who); words(t); };
  for (const L of H.lessons) if (L) {
    L.words.forEach(a => { add(a[0]); sent(a[5]); });
    for (const set of ["s", "test"]) L[set].forEach(a => { sent(a[0]); (a[2] || []).forEach(x => sent(x)); });
    for (const set of ["gap", "tgap"]) L[set].forEach((_, i) => sent(gapQ(L, set, i).en));
    L.fix.forEach(f => { sent(f[1]); (f[4] || []).forEach(x => sent(x)); });
    L.rule.see.rows.forEach(r => sent(r[0])); L.rule.steps.forEach(s => s.ex.forEach(x => sent(x[0]))); L.rule.exc.forEach(e => sent(e[2])); L.snd.ex.forEach(e => sent(e));
    L.story.lines.forEach(l => l[1] && sent(l[1], l[0]));
    varyOf(L.id).forEach(v => { sent(v.base); sent(v.en); }); L.pair.it.forEach((_, i) => sent(pairQ(L, i).en)); sent(toeicQ(L).en);
  }
  DIARY.forEach(d => d.lines.forEach(l => sent(l[0], "Mina")));
  ["A.", "B.", "C."].forEach(t => add(t));
  for (const W of H.weeks) if (W) { W.p2.forEach(p => { sent(p.q, "Woman"); p.o.forEach(o => sent(o[0], "Man")); }); W.p5.forEach((_, i) => sent(gapQ({ id: W.id, p5: W.p5 }, "p5", i).en)); }
  return [...M.values()];
}
