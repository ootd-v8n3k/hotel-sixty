"use strict";
// 자동 검사: ① 안 배운 말이 나오는지 ② 자료가 빠짐없는지 ③ 채점 ④ 복습 간격 ⑤ 수업을 끝까지 돌려 보기
const bad = [], info = []; const no = (w, m) => bad.push(`${w}: ${m}`);
const realSave = save; save = () => {}; // 진짜 기록은 건드리지 않음
function known(where, text, L) {
  for (const t of toks(text)) { const a = analyze(t); if (!a) no(where, `모르는 말 '${t}' in "${text}"`); else if (a.L > L) no(where, `${a.L}호 말 '${t}' in "${text}"`); }
}
function opts(where, o, a, en, L) {
  if (!Array.isArray(o) || o.length < 3) no(where, "보기가 3개보다 적음"); if (!o[a]) no(where, "정답 번호 이상"); if (uniq(o.map(x => x[0])).length !== o.length) no(where, "보기 중복");
  o.forEach(x => { if (!x[1]) no(where, `이유 없음: ${x[0]}`); if (en && x[0] !== "(없음)") known(where + " 보기", x[0], L); });
}
const OKBAD = /^(haves|wanting|opens|waters|times|days)$/; // 일부러 틀리게 낸 보기
const an0 = analyze; analyze = t => an0(t) || (OKBAD.test(lc(t)) ? { base: lc(t), kind: "bad", L: 0 } : null);
for (const L of H.lessons) if (L) {
  const w = `${L.id}호`, id = L.id;
  for (const k of ["t", "can", "words", "rule", "s", "test", "gap", "tgap", "fix", "snd", "story"]) if (!L[k]) no(w, `${k} 없음`);
  L.words.forEach(a => { if (a.length < 7) no(w, `단어 ${a[0]} 칸 부족`); if (a[4].replace(/-/g, "").toLowerCase() !== lc(a[0])) no(w, `철자 덩어리 ${a[0]} ≠ ${a[4]}`); known(`${w} 예문`, a[5], id); if (!toks(a[5]).some(t => lc(t) === lc(a[0]))) no(w, `예문에 ${a[0]} 없음: ${a[5]}`); if (LEX.get(lc(a[0])).L !== id) no(w, `단어 겹침 ${a[0]}`); });
  for (const set of ["s", "test"]) { if (L[set].length < 14) no(w, `${set} ${L[set].length}개`); L[set].forEach(a => { known(`${w} ${set}`, a[0], id); (a[2] || []).forEach(x => known(`${w} ${set} 다른답`, x, id)); if (!/[.?!]$/.test(a[0])) no(w, `문장 끝 부호: ${a[0]}`); }); }
  const S1 = new Set(L.s.map(a => canon(a[0]))); L.test.forEach(a => { if (S1.has(canon(a[0]))) no(w, `시험 문장이 연습에 있음: ${a[0]}`); L.words.forEach(b => canon(b[5]) === canon(a[0]) && no(w, `시험 문장이 단어 예문에 있음: ${a[0]}`)); L.story.lines.forEach(b => b[1] && canon(b[1]) === canon(a[0]) && no(w, `시험 문장이 이야기에 있음: ${a[0]}`)); });
  L.words.forEach(a => { if (![...L.s, ...L.test, ...L.story.lines.map(b => [b[1]]), ...L.gap.map(g => [g[0].replace("___", g[2][g[3]][0])])].some(b => toks(b[0]).some(t => { const x = an0(t); return x && x.base.split(" ").includes(lc(a[0])); }))) no(w, `단어 ${a[0]}가 문장에 한 번도 안 나옴`); });
  for (const set of ["gap", "tgap"]) { if (L[set].length < (set === "gap" ? 8 : 6)) no(w, `${set} 부족`); L[set].forEach((g, i) => { known(`${w} ${set}`, g[0], id); if (!g[0].includes("___")) no(w, `빈칸 없음 ${g[0]}`); opts(`${w} ${set}${i}`, g[2], g[3], 1, id); }); }
  const G1 = new Set(L.gap.map(g => gapQ(L, "gap", L.gap.indexOf(g)).en)); L.tgap.forEach((g, i) => { const e = gapQ(L, "tgap", i).en; if (G1.has(e)) no(w, `시험 빈칸이 연습과 같음: ${e}`); });
  { // 시험 문장은 그 방에서 한 번도 안 보여 준 문장이어야 함
    const cut = t => String(t).split(/(?<=[.?!])\s+(?=[A-Z])/).filter(x => !/^Mr\.$/.test(x)), SEEN = new Map(), put = (t, where) => cut(t).forEach(x => SEEN.set(canon(x), where));
    L.words.forEach(a => put(a[5], "단어 예문")); L.rule.see.rows.forEach(r => put(r[0], "규칙 찾기")); L.rule.steps.forEach(s => { s.ex.forEach(x => put(x[0], "규칙 예문")); s.q.o.forEach(o => put(o[0], "규칙 문제")); if (/___/.test(s.q.q)) put(s.q.q.replace("___", s.q.o[s.q.a][0]), "규칙 문제"); });
    L.rule.exc.forEach(e => put(e[2], "많이 헷갈려")); L.snd.ex.forEach(e => put(e, "소리")); L.story.lines.forEach(l => l[1] && put(l[1], "이야기")); L.fix.forEach(f => put(f[1], "고치기")); L.s.forEach(a => put(a[0], "연습")); L.gap.forEach((_, i) => put(gapQ(L, "gap", i).en, "빈칸"));
    L.test.forEach((a, i) => SEEN.has(canon(a[0])) && no(w, `시험 문장 test ${a[0]} ← ${SEEN.get(canon(a[0]))}`)); L.tgap.forEach((_, i) => { const e = gapQ(L, "tgap", i).en; if (SEEN.has(canon(e))) no(w, `시험 빈칸 ${e} ← ${SEEN.get(canon(e))}`); if (L.test.some(a => canon(a[0]) === canon(e))) no(w, `시험 안에서 겹침 ${e}`); });
  }
  if (L.fix.length < 5) no(w, "고치기 부족"); L.fix.forEach(f => { known(`${w} fix`, f[1], id); if (same(f[0], f[1])) no(w, `고치기 앞뒤가 같음 ${f[0]}`); if (!f[2] || !f[3]) no(w, "고치기 이유 없음"); });
  L.rule.see.rows.forEach(r => known(`${w} see`, r[0], id)); opts(`${w} see`, L.rule.see.o, L.rule.see.a);
  L.rule.steps.forEach((s, i) => { s.ex.forEach(x => { known(`${w} rule${i}`, x[0], id); const g = x[1].split(" / ").map(p => p.replace(/^\*/, "").split(":")[0]).join(" "); if (canon(g) !== canon(x[0].replace(" - ", " "))) no(w, `끊어 읽기 다름: ${x[0]} | ${g}`); if (!/\*/.test(x[1])) no(w, `동사 표시 없음 ${x[0]}`); }); opts(`${w} rule${i}`, s.q.o, s.q.a); });
  // 덧붙인 것: 갈라 보기, 내 말로 정리, 토익 모양, 한 군데 바꾸기
  if (!L.pair || !L.own || !L.toeic) no(w, "갈라 보기, 내 말로, 토익 중 없는 것이 있음"); else {
    const TS = new Set([...L.test.map(a => canon(a[0])), ...L.tgap.map((_, i) => canon(gapQ(L, "tgap", i).en))]);
    if (L.pair.it.length < 6) no(w, "갈라 보기 6개 미만"); pairsOf(L).forEach(p => [0, 1].forEach(v => { if (p.it.filter(a => a[2] === v).length < 2) no(w, "갈라 보기 답이 한쪽으로 쏠림"); }));
    pairsOf(L).flatMap(p => p.it).forEach((a, i) => { const q = pairQ(L, i); known(`${w} 갈라 보기`, q.en, id); known(`${w} 갈라 보기 오답`, q.o[1 - q.a].t === "-s" ? "" : q.o[1 - q.a].t, id); if (!a[3] || !a[1]) no(w, `갈라 보기 ${i} 칸 부족`); if (TS.has(canon(q.en))) no(w, `갈라 보기가 시험 문장과 같음: ${q.en}`); info.push(`${w} 갈라 보기: ${q.en}`); });
    opts(`${w} 내 말로`, L.own, 0); opts(`${w} 토익`, L.toeic.o, 0, 1, id); if (L.toeic.o.length !== 4) no(w, "토익 보기 4개 아님"); const t = toeicQ(L); known(`${w} 토익`, t.en, id); if (TS.has(canon(t.en))) no(w, `토익 문장이 시험과 같음: ${t.en}`);
    const V1 = varyOf(id); if (V1.length < (id < 3 ? 3 : 6)) no(w, `바꾸기 문제 ${V1.length}개`); V1.forEach(v => { known(`${w} 바꾸기`, v.en, id); known(`${w} 바꾸기 원래`, v.base, id); if (TS.has(canon(v.en))) no(w, `바꾸기 정답이 시험과 같음: ${v.en}`); info.push(`${w} 바꾸기 [${v.k}] ${v.base} | ${v.ask} | ${v.en}`); });
    L.rule.steps.forEach((s, i) => { const h = orderPic(s.ex[0]); if (/undefined/.test(h)) no(w, `순서 그림 ${i}`); });
  }
  for (const a of L.words) twinsOf(a[0]).forEach(t => { if (!LEX.get(t) && !an0(t)) info.push(`짝 목록에만 있는 말 ${t}`); });
  L.rule.exc.forEach(e => known(`${w} exc`, e[2], id)); L.snd.ex.forEach(e => known(`${w} snd`, e, id));
  L.story.lines.forEach(l => { if (l[1]) known(`${w} story`, l[1], id); if (l[0] !== "*" && !VOICES[l[0]]) no(w, `목소리 없음 ${l[0]}`); }); L.story.q.forEach((s, i) => { opts(`${w} storyq${i}`, s.o, s.a); if (!L.story.lines[s.line] || !L.story.lines[s.line][1]) no(w, `이야기 문제 ${i} 줄 번호`); });
  // 앞에서 배운 단어가 다시 쓰이는 정도
  const T = [...L.s, ...L.test].flatMap(a => toks(a[0])).map(an0).filter(a => a && a.L); info.push(`${w}: 문장 낱말 중 앞에서 배운 말 ${Math.round(T.filter(a => a.L < id).length / T.length * 100)}%`);
}
for (const W of H.weeks) if (W) {
  const m = Math.max(...W.lessons), w = `주간${W.id}`;
  W.p2.forEach((p, i) => { known(w, p.q, m); p.o.forEach(x => { known(w, x[0], m); if (!x[2]) no(w, "뜻 없음"); }); opts(`${w} p2-${i}`, p.o, p.a); });
  W.p5.forEach((g, i) => { known(w, g[0], m); opts(`${w} p5-${i}`, g[2], g[3], 1, m); if (!H.lessons[g[4]]) no(w, "규칙 번호"); });
  known(w, W.read.lines.join(" "), m); if (W.read.ko.length !== W.read.lines.length) no(w, "읽기 뜻 줄 수"); W.read.q.forEach((s, i) => { opts(`${w} read${i}`, s.o, s.a, s.en, m); if (s.en) known(w, s.q, m); });
}
DIARY.forEach((d, i) => d.lines.forEach(l => { known(`일기 ${i + 1}`, l[0], d.need); if (!l[1]) no("일기", "뜻 없음 " + l[0]); }));
// 설명 글 속 영어 가운데 아직 안 배운 말 (일부러 틀린 예가 섞여 있어 목록만 보여 줌)
for (const L of H.lessons) if (L) { const txt = JSON.stringify([L.rule, L.snd, L.words.map(a => a[7]), L.gap, L.tgap, L.fix, L.story.q, L.pair, L.own, L.toeic]); const un = uniq(toks(txt.replace(/\\"/g, " ")).filter(t => { const a = an0(t); return !a || a.L > L.id; }).filter(t => !/^(h|p|q|o|a|ex|rows|see|steps|exc|sum|line|name|n|es|s)$/.test(t))); if (un.length) info.push(`${L.id}호 설명 속 안 배운 말: ${un.join(", ")}`); }
analyze = an0;

// ③ 채점
const g = (a, ...acc) => gradeText(a, acc), eq = (n, x, y) => { if (JSON.stringify(x) !== JSON.stringify(y)) no("채점 " + n, `${JSON.stringify(x)} ≠ ${JSON.stringify(y)}`); };
eq("대소문자", g("i am a student", "I am a student.").ok, true); eq("줄인 말", g("I'm not busy", "I am not busy.").ok, true); eq("줄인 말2", g("she's not busy", "She isn't busy.").ok, true); eq("굽은 따옴표", g("I’m new", "I am new.").ok, true);
eq("철자", (r => [r.ok, !!r.almost])(g("I like coffer.", "I like coffee.")), [false, true]); eq("관사", (r => [r.ok, !!r.almost])(g("I am student.", "I am a student.")), [false, false]); eq("순서", g("I you know", "I know you.").order, true); eq("다른 단어", !!g("He is my guest", "He is my friend.").almost, false);
eq("-s", !!g("He like coffee", "He likes coffee.").almost, false); eq("따옴표 없는 줄인 말", (r => [r.ok, r.apo])(g("She doesnt like coffee", "She doesn't like coffee.")), [true, "doesn't"]); eq("a/an", !!g("It is a old key", "It is an old key.").almost, false); eq("she/he", !!g("He is busy", "She is busy.").almost, false);
["I am student.|I am a student.", "She are busy|She is busy.", "I am like coffee|I like coffee.", "He like coffee|He likes coffee.", "It is a old key|It is an old key.", "Where the bag is|Where is the bag?", "You like coffee|Do you like coffee?", "Jun is|I am Jun.", "I like coffer|I like coffee.", "She doesnt like coffee|She doesn't like coffee.", "|I am new.", "my name jun|My name is Jun.", "He know I|He knows me.", "syudent|student", "frend|friend"].forEach(t => { const [a, b] = t.split("|"), r = g(a, b); info.push(`채점 [${a}] → ${r.ok ? "맞음" : r.almost ? "철자 하나" : "틀림"} ${r.why.join(" / ").replace(/<[^>]+>/g, "")}`); });
// 맞는 답을 틀렸다고 하지 않는지. [뜻이 맞는 다른 답 | 정답 | 한국어]
["At night we go home.|We go home at night.|우리는 밤에 집에 가.", "In the morning he sleeps.|He sleeps in the morning.|그는 아침에 자.", "She works at the hotel.|She works at a hotel.|그녀는 호텔에서 일해.", "She works in a hotel|She works at a hotel.|그녀는 호텔에서 일해.", "He is home.|He is at home.|그는 집에 있어.", "I'm home today|I'm at home today.|나는 오늘 집에 있어.", "She isn't home|She isn't at home.|그녀는 집에 없어.", "I have no money|I don't have money.|나는 돈이 없어.", "He has no phone|He doesn't have a phone.|그는 전화기가 없어.", "Sorry|I'm sorry.|미안해.", "Ask her now, please|Please ask her now.|지금 그녀에게 좀 물어봐 줘.",
 "2 keys are here|Two keys are here.|열쇠 두 개가 여기 있어.", "Room five is small|Room 5 is small.|5호는 작아.", "Jun's new|Jun is new.|준은 신입이야.", "My name's Sora|My name is Sora.|내 이름은 소라야.", "You are not ok|You're not okay.|너는 괜찮지 않아.", "Its not my key|It is not my key.|그건 내 열쇠가 아니야.", "She is'nt busy|She isn't busy.|그녀는 안 바빠.", "Were not tired|We're not tired.|우리는 안 피곤해."].forEach(t => { const [a, b, ko] = t.split("|"); if (!gradeText(a, altsOf(b, ko)).ok) no("맞는 답을 틀림 처리", `${a} (${b})`); });
["I can't speak English.|I don't speak English.|나는 영어를 못 해.", "He cannot speak English|He doesn't speak English.|그는 영어를 못 해.", "I can't see the box there.|I don't see the box there.|거기에 그 상자가 안 보여.", "She can't remember me|She doesn't remember me.|그녀는 나를 기억하지 못해.", "I see him, but he can't see me|I see him, but he doesn't see me.|나는 그가 보이지만, 그는 나를 못 봐."].forEach(t => { const [a, b, ko] = t.split("|"); if (!gradeText(a, altsOf(b, ko)).ok) no("맞는 답을 틀림 처리", `${a} (${b})`); });
// 줄인 말의 철자 실수는 반 점짜리 철자 실수 하나
[["She dosen't eat lunch", "She doesn't eat lunch."], ["He dosent speak English", "He doesn't speak English."], ["She doens't eat lunch", "She doesn't eat lunch."], ["They dno't work at night", "They don't work at night."], ["The box dosn't open", "The box doesn't open."], ["He ins't busy", "He isn't busy."], ["They arn't here", "They are not here."]].forEach(([a, b]) => { const r = gradeText(a, [b]), w = r.why.join(" / ").replace(/<[^>]+>/g, "").replace(/&#39;/g, "'"); if (r.ok || !r.almost || r.why.length !== 1 || !/^철자가 달라/.test(w)) no("줄인 말 철자", `${a} → ${r.almost} ${w}`); info.push(`철자 [${a}] → ${w} | ${diffHTML(r.diff).replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'")}`); });
["She dosen't eat lunhc|She doesn't eat lunch.", "Dno't you work?|Do you work?", "He don't speak English|He doesn't speak English."].forEach(t => { const [a, b] = t.split("|"), r = gradeText(a, [b]); if (r.ok || r.almost) no("반 점이 아니어야 함", a); });
// 그래도 틀린 답은 틀림: 한국어에 '그'가 있는데 a, 방 안인데 at, 물어보는 문장 순서
["She works at a hotel|She works at the hotel.|그녀는 그 호텔에서 일해.", "They are at the hotel|They are in the hotel.|그들은 그 호텔 안에 있어.", "I need key|I need a key.|나는 열쇠가 필요해.", "Its my key|This is my key.|이건 내 열쇠야."].forEach(t => { const [a, b, ko] = t.split("|"); if (gradeText(a, altsOf(b, ko)).ok) no("틀린 답을 맞음 처리", `${a} (${b})`); });
// 이유가 실수와 맞는지
[["Iam student", "I am a student.", /띄어.*빠졌어/], ["Thisis my hotle", "This is my hotel.", /띄어.*철자/], ["My nameis Jnu", "My name is Jun.", /띄어.*철자/], ["Iam a studnet", "I am a student.", /띄어.*철자/], ["He dont like coffee", "He doesn't like coffee.", /한 명.*doesn't/], ["He doesn't likes coffee", "He doesn't like coffee.", /이미 가져갔어/], ["Does Mina knows Sora", "Does Mina know Sora?", /이미 가져갔어/], ["She isn't like coffee", "She doesn't like coffee.", /동사라서.*아니라/], ["Mina haves a phone", "Mina has a phone.", /haves가 아니라/], ["Mina have a phone", "Mina has a phone.", /has로 바뀌어/], ["He gos home", "He goes home.", /-es/], ["I don't busy", "I am not busy.", /다른 동사가 없어/], ["They likes books", "They like books.", /여럿이면/], ["She works at the hotel", "She works at a hotel.", /콕 집은/],
 ["She go home every day", "She goes home every day.", /go가 goes로 바뀌어/], ["He speaks English?", "Does he speak English?", /^does를 넣어야 해.*원래 모양 speak야\.$/], ["He not speaks English", "He doesn't speak English.", /^does를 넣어야 해.*speak야\.$/], ["He doesn't sleeps", "He doesn't sleep.", /가져갔어.*sleep이야/],
 ["The women is in Room 5", "The woman is in Room 5.", /^한 명은 woman이야\. women은 여럿/], ["Two man are here", "Two men are here.", /글자가 바뀌어: men$/], ["The five boxs are small", "The five boxes are small.", /-es를 붙여: boxes$/],
 ["He sleeps at morning", "He sleeps in the morning.", /^'아침에'는 in the morning, '밤에'는 at night\. 통째로 외우는 말이야\.$/], ["He read a book in the night", "He reads a book at night.", /^'아침에'는.*-s가 붙어: reads$/], ["The box isn't open", "The box doesn't open.", /'열리다'라는 동사라서/], ["The box doesn't opened", "The box doesn't open.", /열리다/], ["He is not speak English", "He doesn't speak English.", /동사라서 is가 아니라 does/],
 ["She dosen't eats lunch", "She doesn't eat lunch.", /dosen't → doesn't.*이미 가져갔어/]].forEach(([a, b, re]) => { const r = gradeText(a, [b]), w = r.why.join(" / ").replace(/<[^>]+>/g, "").replace(/&#39;/g, "'"); if (r.ok || !re.test(w) || /\(\(|undefined/.test(w)) no("이유", `${a} → ${w}`); info.push(`이유 [${a}] → ${w} {${r.kinds}}`); });
for (const L of H.lessons) if (L) for (const set of ["s", "test"]) sentOf(L, set).forEach(x => x.alt.length && info.push(`다른 답 ${x.en} (${x.ko}) = ${x.alt.join(" | ")}`));
if (josa("in", "은", readOf("in")) !== "은" || josa("on", "은", readOf("on")) !== "은" || josa("name", "이야", wInfo("name").read) !== "이야") no("조사", "in은, on은, name이야");
// 하던 수업을 버리지 않는지
{ S = fresh(); const g0 = go; go = () => {}; startSess("mix", 0); if (S.sess) no("하던 수업", "풀 문제가 없는데 시작함"); S.done[1] = { at: today(), rate: 1 }; startSess("lesson", 1); ss.qi = 3; startSess("mix", 0); if (!S.hold || S.hold.L !== 1) no("하던 수업", "섞어 풀기를 시작하니 사라짐"); ss.Q = [ss.Q[0]]; ss.qi = 1; stepEnd(); if (!S.sess || S.sess.L !== 1 || S.sess.qi !== 3 || S.hold) no("하던 수업", "끝난 뒤 돌아오지 않음"); startSess("lesson", 1); if (ss.qi !== 3) no("하던 수업", "같은 방을 누르니 처음부터 함"); ss = S.sess = null; go = g0; }
// 방마다 남기는 기록, 뚫은 문제 기록, 빈 기록은 파일에 쓰지 않기
{ S = normalize({ v: 1, cards: {}, done: {} }); if (!Array.isArray(S.qs) || !S.rm || !S.look) no("기록", "예전 기록에 새 칸이 안 생김"); const g0 = go; go = () => {}; startSess("lesson", 1); V = { t: Date.now() - 5000, hint: 1 }; const x = Object.assign(sType(sentOf(H.lessons[1], "s")[0]), {}); mark(x, false, false, null, { giveup: 1, ans: "" }); const r = S.rm[1]; if (!r || r.q !== 1 || r.ok || r.give !== 1 || r.hint !== 1 || Object.values(r.by)[0][2] < 4) no("기록", JSON.stringify(r)); S.log[0].at = addDays(today(), -3); S.log[0].ok = 1; noteHit(x); if (S.past.length !== 1 || S.log.length) no("기록", "뚫은 문제가 past에 안 남음");
  let wrote = 0; FILE.h = { createWritable: async () => { wrote++; return { write: async () => {}, close: async () => {} }; } }; FILE.st = "granted"; S = fresh(); fileWrite(); if (wrote) no("기록", "빈 기록을 파일에 씀"); S.qs.push({ t: "x" }); fileWrite(); if (!wrote) no("기록", "기록을 파일에 안 씀"); FILE.h = null; FILE.st = ""; ss = S.sess = null; go = g0; }
eq("한글 자판", unHangul("ㅑ 므 ㅁ ㄴ셩둣"), "i am a student"); eq("한글 자판2", unHangul("ㅗ디ㅣㅐ"), "hello");
for (const L of H.lessons) if (L) for (const set of ["s", "test"]) L[set].forEach(a => { const x = { en: a[0], ko: a[1], alt: a[2] || [], L: L.id }; const o = sOrder(x), T = o.tiles.slice(); if (o.trap && T.length !== toks(a[0].replace(/\bMr\./g, "Mr")).length + 1) no("순서 문제", `조각 수 ${a[0]} ${T}`); if (!gradeText(tileText(a[0]).join(" "), o.acc).ok) no("순서 문제", `정답이 틀림 처리 ${a[0]}`); });
// 같은 한국어 뜻에 다른 영어 정답이 있으면 채점이 억울할 수 있음
{ const M = {}; for (const L of H.lessons) if (L) for (const set of ["s", "test"]) L[set].forEach(a => { (M[a[1]] = M[a[1]] || new Set()).add(canon(a[0])); }); for (const k in M) if (M[k].size > 1) info.push(`같은 뜻 다른 영어: ${k} → ${[...M[k]].join(" | ")}`); }

// ④ 복습 간격
let T0 = new Date("2027-01-04T20:00:00"); NOW = () => new Date(T0); const fwd = n => { T0 = new Date(+T0 + n * 864e5); };
S = fresh(); const iv = gs => { S.cards = {}; const a = []; gs.forEach(x => { review("w:key", x); const n = between(today(), S.cards["w:key"].due); a.push(n); fwd(n); }); return a; };
info.push("간격 계속 맞음: " + iv([3, 3, 3, 3, 3, 3, 3]).join(", ")); info.push("간격 처음부터 앎: " + iv([4, 3, 3, 3]).join(", ")); info.push("간격 네 번째에 틀림: " + iv([3, 3, 3, 1, 3, 3, 3]).join(", ")); info.push("간격 계속 겨우: " + iv([2, 2, 2, 2, 2]).join(", "));

// ⑤ 끝까지 돌려 보기. rate: 맞힐 확률
const CL = new Set(clipList().map(c => c.k)); const heard = (t, who) => { if (t && !CL.has(clipKey(t, who || ""))) no("녹음 목록에 없음", `${t}${who ? " | " + who : ""}`); };
canSound = () => true; say = async (l, o = {}) => { (typeof l === "string" ? [[l, o.who || ""]] : l).forEach(a => heard(a[0], a[1])); }; stopSound = () => {}; go = h => { location.hash = h; }; let steps = 0;
function autoplay(rate, log) {
  let guard = 0; const cnt = {};
  while (ss) {
    if (++guard > 900) { no("돌려 보기", "끝나지 않음 " + JSON.stringify({ st: ss.steps, si: ss.si, qi: ss.qi, n: ss.Q.length })); break; }
    const x = cur(); if (!x) { no("돌려 보기", `빈 문제 ${step()} ${ss.qi}/${ss.Q.length}`); break; }
    if (!VIEW[x.k]) { no("돌려 보기", "모르는 종류 " + x.k); break; } let h = ""; try { V = { built: [], hint: 0 }; h = VIEW[x.k](x); } catch (e) { no("그리기", `${x.k} ${x.type || ""} ${e.message}`); }
    if (/undefined|NaN|\[object/.test(h)) no("그리기", `${x.k} ${x.type || ""}: ${h.match(/.{30}(undefined|NaN|\[object).{20}/s)?.[0]}`);
    const dv = document.createElement("div"); dv.innerHTML = h; dv.querySelectorAll("[data-say]").forEach(b => heard(b.dataset.say, b.dataset.who)); dv.querySelectorAll("[data-w]").forEach(b => heard(wordForm(b.dataset.w))); autoPlay(x); if (x.en) heard(x.en.replace(" - ", " "), x.p2 ? "Woman" : "");
    const key = step() + "·" + (x.type || x.k); cnt[key] = (cnt[key] || 0) + 1; steps++;
    const doc = document.getElementById("app"); if (["choice", "type", "order"].includes(x.k)) {
      const ok = Math.random() < rate; if (x.k === "choice") { if (x.a < 0 || x.a >= x.o.length) no("정답 번호", JSON.stringify(x)); if (uniq(x.o.map(o => o.t)).length !== x.o.length && !x.p2) no("보기 중복", JSON.stringify(x.o.map(o => o.t))); if (x.o.length < (x.pair ? 2 : 3)) no("보기 수", x.type); }
      if (x.k === "type" && !gradeText(x.acc[0], x.acc).ok) no("정답이 틀림 처리", x.acc[0]);
      const g0 = x.k === "type" && !ok ? Object.assign(gradeText("the", x.acc), { ans: "the" }) : null; mark(x, ok, false, g0 && g0.diff, g0);
      if (x.test && ss.t && !x.tp) no("시험 영역", x.type); if (S.log.some(e => !KIND[e.k])) no("막힌 곳", "모르는 종류");
    }
    next2();
  }
  if (log) info.push(log + ": " + Object.entries(cnt).map(([k, v]) => `${k} ${v}`).join(", "));
}
const next2 = () => { ss.qi++; while (ss && ss.qi >= ss.Q.length) { if (!stepEnd()) return; } }; renderStudy = () => {}; route = () => {};
const run = (k, id, r, log) => { ss = S.sess = newSess(k, id); enterStep(); autoplay(r, log); };
// 복습 고르기가 맞는지: 문장에 그 단어가 정말 있고, 겹치거나 빠진 게 없고, 시간을 넘기지 않음
function checkPlan() {
  const p = reviewPlan(), all = p.take.flatMap(a => a.ks); if (uniq(all).length !== all.length) no("복습 고르기", "같은 단어가 두 번"); if (p.take.reduce((s, a) => s + a.t, 0) > pace().rev + 0.01) no("복습 고르기", "시간을 넘김"); if (p.done + p.left !== p.due) no("복습 고르기", "수가 안 맞음");
  p.take.forEach(a => { if (a.x && (a.ks.length < 2 || a.ks.some(k => !wordsIn(a.x.en).includes(k)))) no("복습 고르기", `${a.x.en} ${a.ks}`); if (a.x && a.x.L > openTo()) no("복습 고르기", "안 배운 방 문장 " + a.x.en); }); return p;
}
{ // 방학, 학기, 시험 기간
  S = fresh(); const at = d => { T0 = new Date(d + "T20:00:00"); }; const is = (d, k) => { at(d); if (paceKey() !== k) no("공부량", `${d} ${paceKey()} ≠ ${k}`); };
  is("2027-01-04", "vac"); is("2027-02-28", "vac"); is("2027-03-01", "term"); is("2027-06-21", "term"); is("2027-06-22", "vac"); is("2027-08-31", "vac"); is("2027-09-01", "term"); is("2027-12-22", "vac");
  at("2027-04-12"); ACT.exam({ dataset: { n: "2" } }); is("2027-04-12", "exam"); if (goalNow() !== 3) no("공부량", "시험 주 목표 " + goalNow()); is("2027-04-25", "exam"); is("2027-04-26", "term"); if (goalNow() !== 5) no("공부량", "시험 뒤 목표 " + goalNow());
  at("2027-04-20"); ACT.exam({ dataset: { n: "0" } }); is("2027-04-20", "term"); if (goalNow() !== 3) no("공부량", "일찍 끝낸 주 목표 " + goalNow()); ACT.pace({ dataset: { n: "vac" } }); is("2027-05-20", "vac"); at("2027-01-04");
}
{ // 문장으로 하는 복습: 맞으면 단어가 모두 뒤로 가고, 틀리면 못 쓴 단어만 따로 물어봄
  S = fresh(); for (const id of [1, 2]) run("lesson", id, 1); for (const k in S.cards) Object.assign(S.cards[k], { lv: 3, due: today(), last: addDays(today(), -5), s: 5 });
  const p = checkPlan(), a = p.take.find(b => b.x && b.x.set !== "e"); if (!a) no("문장 복습", "문장이 하나도 안 뽑힘"); else {
    info.push(`문장 복습: 단어 ${p.due}개를 문제 ${p.take.length}개, ${p.min}분에 (문장 하나에 ${(p.take.filter(b => b.x).reduce((s, b) => s + b.ks.length, 0) / p.take.filter(b => b.x).length).toFixed(1)}개)`);
    const snap = JSON.stringify(S.cards), go1 = ans => { S.cards = JSON.parse(snap); ss = S.sess = Object.assign(newSess("review", 0), { Q: [Object.assign(sType(a.x), { cover: a.ks })] }); V = { hint: 0 }; const g1 = ans === null ? { ok: false, diff: null } : gradeText(ans, ss.Q[0].acc); mark(ss.Q[0], g1.ok, false, g1.diff); };
    go1(a.x.en); if (a.ks.some(k => S.cards[k].due <= today())) no("문장 복습", "맞혔는데 단어가 그대로 " + a.x.en); if (ss.Q.length !== 1) no("문장 복습", "맞혔는데 문제가 늘어남");
    go1(null); if (ss.Q.filter(q => q.w).length !== a.ks.length || a.ks.some(k => S.cards[k].due > today())) no("문장 복습", `모르겠어 뒤 단어 문제 ${ss.Q.filter(q => q.w).length}/${a.ks.length}`);
    const w0 = a.ks[0].slice(2), wrong = toks(a.x.en).filter(t => !baseOf(t).split(" ").includes(w0)).join(" "); go1(wrong); if (ss.Q.filter(q => q.w).map(q => lc(q.w)).join() !== w0) no("문장 복습", `'${w0}' 빼고 썼을 때: ${ss.Q.filter(q => q.w).map(q => q.w)}`);
  }
  ss = S.sess = null; const see = (n, re) => { const h = homeHTML(); if (!re.test(h) || /undefined|NaN|\[object/.test(h)) no("첫 화면 " + n, h.replace(/<svg[\s\S]*?<\/svg>/, "").replace(/<[^>]+>/g, " ").slice(0, 200)); };
  see("끝낸 날", /불을 켰어/); fwd(1); const sv = S.cards; S.cards = {}; for (let i = 0; i < 400; i++) S.cards[Object.keys(sv)[i % Object.keys(sv).length]] = sv[Object.keys(sv)[i % Object.keys(sv).length]];
  const rv = PACE.vac.rev; PACE.vac.rev = 0.5; for (const k of [...LEX.keys()].slice(0, 60)) S.cards["w:" + k] = { s: 1, d: 5, due: today(), last: addDays(today(), -2), n: 1, x: 0, lv: 0, at: today() }; see("따라잡는 날", /따라잡는 날/); PACE.vac.rev = rv;
  ACT.exam({ dataset: { n: "1" } }); see("시험 기간", /시험 기간이야/); run("review", 0, 1); see("시험 기간 끝낸 날", /오늘 몫은 끝났어/); if (!studyDays().includes(today())) no("공부량", "시험 기간 복습을 공부한 날로 안 침"); setHTML(); ACT.exam({ dataset: { n: "0" } });
}
for (const r of [1, 0.85, 0.5, 0]) { // 네 가지 실력으로 10개 방과 주간 시험을 날마다
  S = fresh(); let day = 0; const load1 = []; while (nextItem() && day < 40) { const n = nextItem(), rp = checkPlan(); load1.push(`${rp.due}개/${rp.min}분${rp.left ? "+" + rp.left : ""}`); run(n.k === "L" ? "lesson" : "week", n.id, r, r === 0.85 && (n.id === 1 || n.id === 7) ? `문제 구성 ${n.k}${n.id}` : ""); if (n.k === "L" && !S.done[n.id]) no("돌려 보기", `${n.id}호가 안 끝남 (정답률 ${r})`); day++; fwd(1); }
  info.push(`정답률 ${r}: ${day}일, 날마다 복습 ${load1.join(" ")}, 카드 ${Object.keys(S.cards).length}, 다시 본 시험 ${Object.values(S.done).map(d => d.try).join("")}`);
  for (let i = 0; i < 6; i++) { run("mix", 0, r); fwd(2); if (dueKeys().length) run("review", 0, r); if (weakQs(1).length) run("fix", 0, r); }
  const lg = S.log.length, fx = S.fixed; if (r < 1 && !lg) no("막힌 곳", "틀렸는데 기록이 없음"); if (S.picks < 10 && !Object.keys(S.tr).length) no("특성", `고를 기회 ${S.picks}번`);
  S.log.forEach(e => { const q = logQ(e); if (!q) no("막힌 곳", "문제를 못 만듦 " + e.key); });
  { let n = 0; while (S.picks && S.offer && n++ < 60) { if (S.offer.length > 3 || uniq(S.offer).length !== S.offer.length) no("특성", "보기 이상"); takeTrait(S.offer[0]); } for (const k in S.tr) if (S.tr[k] > TRAITS[k].max) no("특성", k + " 넘침"); info.push(`정답률 ${r}: 막힌 곳 ${lg}개 남음, ${fx}개 뚫음, 특성 ${JSON.stringify(S.tr)}`); }
  { let n = 0; while (lg && S.log.length && n++ < 120) { fwd(1); if (weakQs(1).length) run("fix", 0, 1); } if (S.log.length) no("막힌 곳", `다 맞혀도 ${S.log.length}개가 안 사라짐 ${S.log.slice(0, 3).map(e => e.key)}`); }
  Object.keys(TRAITS).forEach(k => { S.tr[k] = TRAITS[k].max; }); S.done[10].at = addDays(today(), -9); delete S.done[10]; run("lesson", 10, 0.7);
  S.log.push({ key: "w:key", n: 2, k: "word", ok: 1, at: today(), last: "", ans: "kye", w: "key", L: 2 }); S.ask.push({ at: today(), q: "q", ko: "뜻", en: "It is a key.", ans: "It key" });
  for (const f of [homeHTML, wordsHTML, storiesHTML, mapHTML, setHTML, notesHTML, traitHTML, whyHTML, endHTML, ...DIARY.map((_, i) => () => diaryHTML(i + 1)), () => roomHTML(1), () => roomHTML(5), () => roomHTML(10), () => roomHTML(3), () => roomHTML(40), () => storyHTML(2)]) { const h = f(); { const dv = document.createElement("div"); dv.innerHTML = h; dv.querySelectorAll("[data-say]").forEach(b => heard(b.dataset.say, b.dataset.who)); dv.querySelectorAll("[data-w]").forEach(b => heard(wordForm(b.dataset.w))); }
    if (/undefined|NaN|\[object/.test(h)) no("화면", h.match(/.{40}(undefined|NaN|\[object).{20}/s)?.[0]); }
}
S = fresh(); run("skip", 1, 1); if (!S.done[1] || !S.done[1].skip) no("바로 시험", "통과가 안 됨"); run("skip", 2, 0); if (!S.done[2] || S.done[2].skip) no("바로 시험", "떨어진 뒤 수업으로 안 이어짐");
{ S = fresh(); const h = homeHTML(); if (!/첫 방 시작하기/.test(h)) no("첫 화면", "첫 시작 단추 없음"); if ((hotelSVG().match(/class="win/g) || []).length !== 60) no("호텔", "창문 60개 아님"); }
if (!ERR.length) document.getElementById("out").textContent = `문제 ${bad.length}건, 돌려 본 화면 ${steps}개\n` + uniq(bad).slice(0, 120).join("\n") + "\n--- 참고\n" + info.join("\n") + "\n녹음할 소리 " + CL.size + "개\nEND";
