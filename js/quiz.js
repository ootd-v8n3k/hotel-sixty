"use strict";
// ───────── 문제 만들기 ─────────
// 같은 뜻으로 똑같이 맞는 다른 답. 글로 일일이 적지 않아도 되도록 규칙으로 만듦
// 시간 말은 앞에도 옴 / 호텔에서는 at도 in도 됨 / '집에 있다'는 at home도 home도 됨 / 없다는 have no도 됨 / please는 앞에도 뒤에도 옴
const TIMES = "every day|every morning|every night|at night|in the morning|today|now";
function altsOf(en, ko = "", given = []) {
  const out = [en, ...given], add = f => out.slice().forEach(s => { const r = f(s); if (r && !out.includes(r)) out.push(r); });
  const low = s => (/^(I\b|Jun|Mina|Sora|Daniel|Mr\.)/.test(s) ? s : s[0].toLowerCase() + s.slice(1)), HT = /\b(at|in) (?=(?:a|the|this|my|your) hotel\b)/;
  if (!/안에|안에서/.test(ko)) add(s => HT.test(s) && s.replace(HT, m => (m === "at " ? "in " : "at ")));
  if (/호텔|책상/.test(ko) && !/그 (호텔|책상)/.test(ko)) add(s => { const m = s.match(/\b(at|in|on|to) (a|the) (hotel|desk)\b/); return m && !(m[3] === "desk" && m[1] === "at") && s.replace(m[0], `${m[1]} ${m[2] === "a" ? "the" : "a"} ${m[3]}`); });
  add(s => / at home\b/.test(s) && s.replace(" at home", " home"));
  add(s => /\b(don't|doesn't) have (?!many\b)/.test(s) && !/[,?]/.test(s) && s.replace(/\b(don't|doesn't) have (?:an? )?/, (_, d) => (d === "don't" ? "have no " : "has no ")));
  if (en === "I'm sorry.") out.push("Sorry.");
  if (/못 해|못 봐|안 보여|기억하지 못/.test(ko)) add(s => /\b(don't|doesn't|do not|does not) (?!have\b)/.test(s) && s.replace(/\b(don't|doesn't|do not|does not) (?!have\b)/, "can't ")); // '못 ~해'는 can't로 써도 맞음
  add(s => /^Please .*\.$/.test(s) && cap(s.slice(7, -1)) + ", please."); add(s => /, please\.$/.test(s) && "Please " + low(s.slice(0, -9)) + ".");
  if (/\.$/.test(en) && !/please|, /i.test(en)) {
    add(s => { const m = s.match(new RegExp(`^(.+) (${TIMES})\\.$`)); return m && !/ (at|in|for)$/.test(m[1]) && `${cap(m[2])} ${low(m[1])}.`; });
    add(s => { const m = s.match(new RegExp(`^(${TIMES}) (.+)\\.$`, "i")); return m && `${cap(m[2])} ${lc(m[1])}.`; });
  }
  return out;
}
// 문장 은행: 수업마다 s(연습용), test(확인 시험용), 단어 예문, 이야기 문장
const sentOf = (L, set) => (L[set] || []).map((a, i) => ({ id: `${set}${L.id}-${i}`, en: a[0], ko: a[1], alt: altsOf(a[0], a[1], a[2] || []).slice(1), L: L.id, set }));
const exOf = L => L.words.map((a, i) => ({ id: `e${L.id}-${i}`, en: a[5], ko: a[6], alt: [], L: L.id, set: "e" }));
const storyOf = L => L.story.lines.map((a, i) => ({ id: `y${L.id}-${i}`, en: a[1], ko: a[2], alt: [], L: L.id, set: "y", who: a[0] }));
const openTo = () => lastLearned();
// 시험용 문장은 그 주 주간 시험을 본 뒤에만 연습·복습에 씀. 그래야 시험에서 정말 처음 보는 문장이 나옴
const testOpen = id => !!S.week[Math.ceil(id / 5)];
const pool = id => [...sentOf(H.lessons[id], "s"), ...(testOpen(id) ? sentOf(H.lessons[id], "test") : [])];
const allSents = (max, sets = ["s", "test"]) => lessonIds().filter(id => id <= max).flatMap(id => { const L = H.lessons[id]; return [...(sets.includes("s") ? sentOf(L, "s") : []), ...(sets.includes("test") && testOpen(id) ? sentOf(L, "test") : []), ...(sets.includes("e") ? exOf(L) : [])]; });
const seenN = id => S.seen[id] || 0;
const markSeen = id => { if (id) S.seen[id] = (S.seen[id] || 0) + 1; };
const bySeen = a => shuffle(a).sort((x, y) => seenN(x.id) - seenN(y.id));
const cap = s => s[0].toUpperCase() + s.slice(1);
const wInfo = w => LEX.get(lc(w));
const strip = s => s.replace(/[.?!,]+$/g, "");

// ── 단어 ──
function wordRivals(e, max, n = 3, by = "ko") {
  const tw = twinsOf(e.w), both = x => (S.cards["w:" + lc(x.w)]?.lv || 0) >= 2 && (S.cards["w:" + lc(e.w)]?.lv || 0) >= 2; // 헷갈리는 짝은 둘 다 익숙해진 뒤에만 나란히 세움
  const L = [...LEX.values()].filter(x => x.L <= max && x.w !== e.w && x.ko !== e.ko && (!tw.includes(lc(x.w)) || both(x)));
  const near = x => (tw.includes(lc(x.w)) ? -3 : 0) + (x.pos === e.pos ? 0 : 2) + (x.L === e.L ? 0 : 0.5) + (by === "w" ? edit(lc(x.w), lc(e.w)) / 6 : 0) + Math.random();
  const out = []; for (const x of L.sort((a, b) => near(a) - near(b))) { if (!out.some(y => y.ko === x.ko)) out.push(x); if (out.length >= n) break; }
  return out;
}
const DK = { t: "모르겠어", dk: true };
function wMean(w, o = {}) {
  const e = wInfo(w), R = wordRivals(e, o.max || e.L), opts = shuffle([e, ...R]);
  return { k: "choice", type: o.hide ? "듣고 뜻 고르기" : "뜻 고르기", ask: o.hide ? "잘 듣고 뜻을 골라 봐." : "무슨 뜻일까?", big: o.hide ? null : e.w, play: e.w, hide: !!o.hide,
    o: [...opts.map(x => ({ t: x.ko, why: x.w === e.w ? "" : `'${x.ko}'${josa(x.ko, "은")} ${x.w}${josa(x.w, "이야", x.read)}.` })), ...(o.dk ? [DK] : [])], a: opts.indexOf(e), w: e.w, keys: ["w:" + lc(e.w)] };
}
// 소리가 똑같은 짝은 귀로만 들어서는 못 가림. 둘 다 배운 뒤에는 받아쓰기 대신 뜻을 보고 씀
const HOMO = "to two too|no know|here hear|right write|there their|see sea|new knew|by buy|our hour|one won|for four|meet meat|week weak|I eye".split("|").map(s => s.split(" ").map(lc));
const soundsLike = w => HOMO.some(g => g.includes(lc(w)) && g.some(x => x !== lc(w) && LEX.has(x)));
// 배우지 않았지만 뜻이 맞는 말. 틀렸다고 하지 않고 다시 쓸 기회를 줌
const SYN = { home: "house", speak: "talk say tell", see: "look watch", big: "large", small: "little", start: "begin", finish: "end", happy: "glad", right: "correct", phone: "telephone", okay: "fine", closed: "shut", very: "really so", answer: "reply", call: "phone ring", job: "work", guest: "customer visitor", manager: "boss", a: "one", one: "a", every: "all", letter: "mail", woman: "lady" };
const synOf = (x, t) => x.one && !x.play && !x.gap && (SYN[lc(x.w)] || "").split(" ").includes(lc(t));
function wType(w, o = {}) {
  const e = wInfo(w); if (o.dict && soundsLike(w)) o = { ...o, dict: false, hint: true }; const hint = o.hint && e.w.length > 1 ? e.w[0] + " _".repeat(e.w.length - 1) : "";
  return { k: "type", one: true, type: o.dict ? "듣고 쓰기" : "단어 쓰기", ask: o.dict ? "들리는 단어를 써 봐." : "영어로 써 봐.", ko: o.dict ? null : e.ko, hint, play: o.dict ? e.w : null, acc: [e.w], w: e.w, dk: !!o.dk, keys: ["w:" + lc(e.w)] };
}
// 그 단어가 들어간, 다 배운 말로만 된 문장
function sentWith(w, max) {
  const k = lc(w); return bySeen(allSents(max, ["s", "test", "e"]).filter(x => toks(x.en).some(t => lc(t) === k) && toks(x.en).length > 2))[0] || null;
}
const blank = (en, w) => { let hit = false; return en.replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g, t => (!hit && lc(t) === lc(w) ? (hit = true, "___") : t)); };
function wGap(w, o = {}) {
  const e = wInfo(w), max = o.max || openTo(), x = sentWith(w, max); if (!x) return wType(w, { hint: true });
  if (/^(a|an|the|in|at|on|to)$/.test(lc(e.w))) o = { ...o, type: true }; // 보기로 내면 둘 다 말이 되는 일이 생김 (in the hotel, at the hotel)
  const text = blank(x.en, e.w); markSeen(x.id);
  if (o.type) return { k: "type", one: true, type: "문장 속 단어 쓰기", ask: "빈칸에 들어갈 단어를 써 봐.", ko: x.ko, gap: text, acc: [e.w], w: e.w, en: x.en, hint: e.w.length > 1 ? e.w[0] + "…" : "", keys: ["w:" + lc(e.w)] };
  const cand = wordRivals(e, max, 3, "w"), opts = shuffle([e, ...cand]);
  return { k: "choice", type: "문장 속 단어", ask: "빈칸에 알맞은 단어는?", gap: text, ko: x.ko, o: opts.map(y => ({ t: y.w, en: true, why: y === e ? "" : `${y.w}${josa(y.w, "은", y.read)} '${y.ko}'${josa(y.ko, "이야")}.` })), a: opts.indexOf(e), w: e.w, en: x.en, keys: ["w:" + lc(e.w)] };
}
// 복습 때 최근 정답률을 보고 문제를 한 단계 어렵게 또는 쉽게
function levelShift() {
  let q = 0, ok = 0; for (let i = 0; i < 4; i++) { const r = S.days[addDays(today(), -i)]; if (r) { q += r.q; ok += r.ok; } }
  return q < 30 ? 0 : ok / q > 0.93 ? 1 : ok / q < 0.75 ? -1 : 0;
}
function wordReview(w) {
  const c = S.cards["w:" + lc(w)] || { lv: 0 }, lv = clamp(c.lv + levelShift(), 0, 5), max = openTo();
  return lv <= 0 ? wMean(w, { max }) : lv === 1 ? wMean(w, { max, hide: canSound() }) : lv === 2 ? wGap(w) : lv === 3 ? wType(w, { hint: true }) : lv === 4 ? wGap(w, { type: true }) : Math.random() < 0.5 && canSound() ? wType(w, { dict: true }) : wType(w);
}

// ── 문장 ──
const overlap = (a, b) => { const A = expand(rawToks(a)), B = expand(rawToks(b)); return A.filter(t => B.includes(t)).length / Math.max(A.length, B.length); };
function sMean(x, o = {}) {
  const max = o.max || Math.max(openTo(), x.L);
  const R = []; for (const y of allSents(max, ["s", "test", "e"]).filter(y => y.id !== x.id && y.ko !== x.ko && !same(y.en, x.en)).sort((p, r) => overlap(r.en, x.en) - overlap(p.en, x.en) + (Math.random() - 0.5) * 0.15)) { if (!R.some(z => z.ko === y.ko)) R.push(y); if (R.length >= 3) break; }
  const opts = shuffle([x, ...R]);
  return { k: "choice", type: o.hide ? "문장 듣기" : "문장 뜻", ask: o.hide ? "잘 듣고 뜻을 골라 봐." : "무슨 뜻일까?", big: o.hide ? null : x.en, play: x.en, hide: !!o.hide, o: opts.map(y => ({ t: y.ko, why: y === x ? "" : `'${y.ko}'는 ${y.en}` })), a: opts.indexOf(x), en: x.en, koA: x.ko, sid: x.id, L: x.L };
}
const tileText = en => { const T = strip(en).split(/\s+/).map(t => t.replace(/[,]/g, "")); return T.map((t, i) => (i === 0 && !/^I('|$)/.test(t) && !NAMES[lc(t)] && !/^Mr/.test(t) ? t[0].toLowerCase() + t.slice(1) : t)); };
function sOrder(x, o = {}) {
  const T = tileText(x.en), L = H.lessons[x.L], trap = (L.trap || []).filter(t => !T.some(y => lc(y) === lc(t))); const extra = o.easy ? [] : pick(trap, 1);
  return { k: "order", type: o.hide ? "듣고 순서 맞추기" : "순서 맞추기", ask: o.hide ? "들리는 문장을 만들어 봐." : "순서대로 놓아 영어 문장을 만들어 봐.", ko: o.hide ? null : x.ko, play: o.hide ? x.en : null, tiles: shuffle([...T, ...extra]), trap: extra.length > 0, end: (x.en.match(/[.?!]+$/) || ["."])[0], acc: [x.en, ...x.alt], en: x.en, koA: x.ko, sid: x.id, L: x.L };
}
const sType = x => ({ k: "type", type: "영어로 쓰기", ask: "영어 문장으로 써 봐.", ko: x.ko, acc: [x.en, ...x.alt], en: x.en, sid: x.id, L: x.L });
const sDict = x => ({ k: "type", type: "받아쓰기", ask: "들리는 문장을 써 봐.", play: x.en, hide: true, acc: [x.en], en: x.en, koA: x.ko, sid: x.id, L: x.L });
// 빈칸(직접 쓴 이유가 있는 문제): [문장, 뜻, [[보기, 이유]...], 정답 번호]
function gapQ(L, set, i) {
  const [text, ko, opts, a] = L[set][i], ans = opts[a], order = shuffle(opts);
  return { k: "choice", type: "빈칸 채우기", ask: "빈칸에 알맞은 말은?", gap: text, ko, o: order.map(x => ({ t: x[0], en: true, why: x[1] })), a: order.indexOf(ans), en: text.replace("___", ans[0] === "(없음)" ? "" : ans[0]).replace(/\s+/g, " ").replace(/^./, c => c.toUpperCase()), koA: ko, sid: `${set}${L.id}-${i}`, L: L.id, showWhy: true };
}
// 틀린 문장 고치기: [틀린 문장, 맞는 문장, 이유, 뜻, 다른 정답]
const fixQ = (L, i) => { const [bad, good, why, ko, alt] = L.fix[i]; return { k: "type", type: "틀린 곳 고치기", ask: "틀린 문장이야. 맞게 고쳐 써 봐.", bad, ko, acc: altsOf(good, ko, alt || []), en: good, note: why, sid: `f${L.id}-${i}`, L: L.id }; };
const fixPick = (L, i) => {
  const [bad, good, why, ko] = L.fix[i], other = pick(L.fix.filter((x, j) => j !== i), 1)[0];
  const opts = shuffle([{ t: good, en: true, why: "", good: 1 }, { t: bad, en: true, why }, ...(other ? [{ t: other[0], en: true, why: other[2] }] : [])]);
  return { k: "choice", type: "맞는 문장 고르기", ask: "이 뜻에 맞게 바르게 쓴 문장은?", ko, o: opts, a: opts.findIndex(x => x.good), en: good, koA: ko, sid: `f${L.id}-${i}`, L: L.id };
};
// 갈라 보기: 헷갈리는 둘 중 하나를 빠르게 고름
const fill = (t, w) => { w = w[0] === "(" ? "" : w; const s = t.replace(/(\S?)-?___/, (_, c) => c + (w[0] === "-" ? w.slice(1) : w)).replace(/\s+/g, " ").trim(); return s[0].toUpperCase() + s.slice(1); };
// 갈라 볼 짝이 둘 이상인 방도 있음(pair2, pair3). 번호는 앞 짝부터 이어서 셈
const pairsOf = L => [L.pair, L.pair2, L.pair3].filter(Boolean);
const pairAt = (L, i) => { for (const p of pairsOf(L)) { if (i < p.it.length) return [p, i]; i -= p.it.length; } };
const pairN = L => pairsOf(L).reduce((n, p) => n + p.it.length, 0);
const pairIx = L => { let n = 0; const P = pairsOf(L); return P.flatMap(p => { const I = shuffle(p.it.map((_, i) => n + i)).slice(0, P.length > 1 ? 4 : 6); n += p.it.length; return I; }); };
const pairQ = (L, k) => { const [p, i] = pairAt(L, k), [t, ko, a, why] = p.it[i], cased = w => (/^___/.test(t) ? w[0].toUpperCase() + w.slice(1) : /^[A-Z][a-z]+$/.test(w) ? lc(w) : w), O = [p.A, p.B].map(x => cased(x[0])); return { k: "choice", type: "갈라 보기", ask: p.h, gap: t, ko, o: O.map(w => ({ t: w, en: true, why })), a, en: fill(t, O[a]), sid: `p${L.id}-${k}`, L: L.id, one1: 1, pair: k + 1 }; };
// 토익에서는 이렇게
const toeicQ = L => { const T = L.toeic, order = shuffle(T.o); return { k: "choice", type: "토익에서는 이렇게 나와", pre: T.p, ask: "빈칸에 알맞은 말은?", gap: T.q, o: order.map(x => ({ t: x[0], en: true, why: x[1] })), a: order.indexOf(T.o[0]), en: fill(T.q, T.o[0][0]), koA: T.ko, noKo: 1, ko: T.ko, sid: `t${L.id}-0`, L: L.id }; };
const storyQ = (L, i) => { const s = L.story.q[i], order = shuffle(s.o); return { k: "choice", type: "이야기 확인", ask: s.q, o: order.map(x => ({ t: x[0], why: x[1] })), a: order.indexOf(s.o[s.a]), story: L.id, line: s.line, sid: `st${L.id}-${i}`, lg: { en: L.story.lines[s.line][1], ko: s.q }, L: L.id }; };
const ruleKey = id => "r:" + id;
// 규칙 복습 문제 n개 (처음 보는 것 먼저)
function ruleQs(id, n) {
  const L = H.lessons[id];
  const gaps = [...(L.gap || []).map((_, i) => ["gap", i]), ...(testOpen(id) ? L.tgap || [] : []).map((_, i) => ["tgap", i])].map(([s, i]) => ({ id: `${s}${id}-${i}`, f: () => gapQ(L, s, i) }));
  const sp = bySeen(pool(id)), fx = bySeen(L.fix.map((_, i) => ({ id: `f${id}-${i}`, f: () => (Math.random() < 0.5 ? fixQ(L, i) : fixPick(L, i)) })));
  const c = S.cards[ruleKey(id)], hard = c && c.lv >= 2;
  const out = [bySeen(gaps)[0]?.f(), hard ? sType(sp[0]) : sOrder(sp[0]), fx[0]?.f(), sType(sp[1])].filter(Boolean).slice(hard ? 1 : 0).slice(0, n);
  out.forEach(q => { q.keys = [ruleKey(id)]; }); if (out.length) out[out.length - 1].last = true;
  return out;
}

// ───────── 하루 순서 ─────────
const STEPS = {
  review: { name: "복습", what: "잊을 때가 된 단어와 규칙" },
  intro: { name: "들어가기", what: "오늘 할 수 있게 되는 것" },
  words: { name: "단어", what: "오늘의 단어" },
  rule: { name: "규칙", what: "문장이 만들어지는 이유" },
  apply: { name: "적용", what: "배운 규칙으로 문장 만들기" },
  listen: { name: "듣기", what: "듣고 고르고 받아쓰기" },
  story: { name: "이야기", what: "호텔 식스티 이어 읽기" },
  test: { name: "확인 시험", what: "처음 보는 문장으로 시험" },
  relearn: { name: "다시 배우기", what: "틀린 것만 다시" },
  skip: { name: "바로 시험", what: "아는 방이면 시험만 보고 통과" },
  mix: { name: "섞어 풀기", what: "지금까지 배운 것 섞어서" },
  week: { name: "주간 시험", what: "이번 주에 배운 것 섞어서" },
  fix: { name: "막힌 곳", what: "틀렸거나 헷갈렸던 것만 다시" },
};
const lessonSteps = L => [...(dueKeys().length ? ["review"] : []), "intro", "words", "rule", "apply", "listen", "story", "test"];
// ── 복습 고르기: 문장 하나로 잊을 때가 된 단어를 여럿 함께 물음 ──
// 단어를 하나씩만 물으면 배운 게 늘수록 복습이 끝없이 밀림(하루 50개로는 두세 달 뒤부터). 그래서 개수가 아니라 시간으로 재고,
// 잊을 때가 된 단어가 가장 많이 든 문장부터 고름. 아직 약한 단어(lv 0, 1)는 따로 하나씩 물음
const T_WORD = 0.17, T_SENT = 0.42, T_RULE = 1, BEHIND = 30;
const WIN = new Map();
const wordsIn = en => { let r = WIN.get(en); if (!r) WIN.set(en, r = uniq(toks(en).map(analyze).filter(Boolean).flatMap(a => a.base.split(" ")).filter(b => LEX.has(b)).map(b => "w:" + b))); return r; };
function reviewPlan(budget = pace().rev) {
  const D = dueKeys(), rank = new Map(D.map((k, i) => [k, i])), shy = levelShift() < 0, items = [];
  const left = new Set(D.filter(k => k[0] === "w" && S.cards[k].lv >= (shy ? 3 : 2)));
  let C = left.size > 1 ? allSents(openTo(), canSound() ? ["s", "test", "e"] : ["s", "test"]).map(x => ({ x, ks: wordsIn(x.en), n: toks(x.en).length })) : [];
  for (;;) {
    let b = null, top = -1e9; C = C.filter(c => (c.g = c.ks.filter(k => left.has(k)).length) >= 2);
    for (const c of C) { const v = c.g - c.n * 0.1 - Math.min(4, seenN(c.x.id)) * 0.2 + Math.random() * 0.3; if (v > top) { top = v; b = c; } }
    if (!b) break; const ks = b.ks.filter(k => left.has(k)); ks.forEach(k => left.delete(k));
    items.push({ x: b.x, ks, t: T_SENT, at: Math.min(...ks.map(k => rank.get(k))) / ks.length });
  }
  const inSent = new Set(items.flatMap(a => a.ks));
  for (const k of D) if (k[0] === "w" ? !inSent.has(k) : true) items.push({ ks: [k], rule: k[0] === "r" ? +k.slice(2) : 0, t: k[0] === "r" ? T_RULE : T_WORD, at: rank.get(k) / (k[0] === "r" ? 3 : 1) });
  const take = []; let min = 0; for (const a of items.sort((p, r) => p.at - r.at)) { if (min + a.t > budget + 1e-9) continue; take.push(a); min += a.t; }
  const done = take.reduce((s, a) => s + a.ks.length, 0); return { take, min: Math.max(1, Math.round(min)), due: D.length, done, left: D.length - done };
}
// 문장으로 하는 단어 복습. 단어 예문은 다른 정답을 적어 두지 않아서 받아쓰기로만 냄
const coverQ = a => Object.assign(a.x.set === "e" || (canSound() && Math.random() < 0.35) ? sDict(a.x) : sType(a.x), { cover: a.ks });
function buildReview() {
  const out = [], rules = [];
  for (const a of reviewPlan().take) { if (a.x) out.push(coverQ(a)); else if (a.rule) rules.push(ruleQs(a.rule, 3)); else out.push(wordReview(wInfo(a.ks[0].slice(2)).w)); }
  // 규칙 문제는 단어 문제 사이사이에 섞되, 같은 규칙 안의 순서는 지킴
  let i = 0; const res = shuffle(out); for (const g of shuffle(rules)) for (const x of g) { i = Math.min(res.length, i + 1 + Math.floor(Math.random() * Math.max(1, Math.floor(out.length / (rules.length * 3 + 1))))); res.splice(i, 0, x); i++; }
  return res;
}
function buildStep(name, ss) {
  const L = ss.L ? H.lessons[ss.L] : null;
  switch (name) {
    case "review": return buildReview();
    case "intro": return [{ k: "intro", L: L.id }];
    case "words": return L.words.map(a => Object.assign(wMean(a[0], { max: Math.max(L.id, 1), dk: true }), { check: 1, type: "아는 단어인지 확인" }));
    case "rule": return [{ k: "note", h: "오늘의 규칙", p: `이미 아는 규칙인지 세 문제로 확인할게. 다 맞으면 설명을 짧게 줄여 줄게. 처음 보는 거면 '모르겠어'를 눌러. 바로 다음에 배워.` }, ...[0, 1, 2].map(i => Object.assign(gapQ(L, "gap", i), { rulecheck: 1, type: "아는 규칙인지 확인", o: undefined }, dkify(gapQ(L, "gap", i))))];
    case "apply": return buildApply(L);
    case "listen": return buildListen(L);
    case "story": return [{ k: "read", L: L.id, mode: "main" }, ...L.story.q.map((_, i) => storyQ(L, i)), ...echoQs(), { k: "gain", L: L.id }];
    case "fix": return ss.W ? shuffle(S.log.filter(e => ((S.week[ss.W] || {}).miss || []).includes(e.key)).map(logQ).filter(Boolean)).slice(0, 15) : shuffle(weakQs(10));
    case "test": return buildTest(L, (ss.try || 0) + (S.skip[L.id] ? 1 : 0));
    case "relearn": return buildRelearn(L, ss.wrong || []);
    case "mix": return buildMix();
    case "skip": return buildSkipTest(L);
    case "week": return buildWeek(H.weeks[ss.W]);
  }
  return [];
}
function dkify(q) { return { o: [...q.o, DK], a: q.a, en: q.en, gap: q.gap, ko: q.ko }; }
const miniQ = s => { const o = shuffle(s.o); return { ask: s.q, o: o.map(x => ({ t: x[0], why: x[1] })), a: o.indexOf(s.o[s.a]) }; };
// 규칙 설명 화면들 (미리 푼 세 문제를 다 맞으면 헷갈리기 쉬운 것과 정리만)
function ruleScreens(L, known) {
  const out = []; if (!known) { if (L.rule.see) out.push({ k: "see", L: L.id, qq: miniQ(L.rule.see) }); L.rule.steps.forEach((s, i) => out.push({ k: "rule", L: L.id, i, qq: miniQ(s.q) })); }
  out.push({ k: "exc", L: L.id }, ...pairIx(L).map(i => pairQ(L, i)), { k: "sum", L: L.id, own: 1, qq: miniQ({ q: "네 말로 하면 어느 쪽이야?", o: L.own, a: 0 }) }); return out;
}
// 새 단어 배우기: 3개씩 묶어 소개 → 뜻 → 듣기 → 쓰기
function wordDrill(ws, L) {
  ws = apart(ws); const out = []; for (let i = 0; i < ws.length; i += 3) {
    const g = ws.slice(i, i + 3); g.forEach(w => out.push({ k: "teach", w }));
    shuffle(g).forEach(w => out.push(wMean(w, { max: L.id, hide: canSound() && Math.random() < 0.6 })));
    shuffle(g).forEach(w => out.push(wType(w, { hint: true })));
  }
  shuffle(ws).forEach(w => out.push(Math.random() < 0.4 && canSound() ? wType(w, { dict: true }) : wGapNew(w, L)));
  return out.map(q => (q.k === "teach" ? q : Object.assign(q, { drill: 1 })));
}
// 오늘 배운 단어를 바로 예문에 넣어 보기
function wGapNew(w, L) { const e = wInfo(w); return { k: "type", one: true, type: "문장 속 단어 쓰기", ask: "빈칸에 들어갈 단어를 써 봐.", ko: e.exko, gap: blank(e.ex, e.w), acc: [e.w], w: e.w, en: e.ex, hint: "", keys: ["w:" + lc(e.w)] }; }
function mixOld(id, n) { // 앞에서 배운 규칙 섞기
  const ids = shuffle(lessonIds().filter(x => x < id)).slice(0, n); const out = [];
  for (const x of ids) { const s = bySeen(pool(x))[0]; out.push(Object.assign(Math.random() < 0.6 ? sType(s) : sOrder(s), { old: 1 })); }
  return out;
}
function buildApply(L) {
  const s = bySeen(sentOf(L, "s")), g = L.gap.map((_, i) => i).slice(3), f = shuffle(L.fix.map((_, i) => i));
  const first = [...g.map(i => gapQ(L, "gap", i)), sOrder(s[0]), sOrder(s[1], {}), fixPick(L, f[0])]; // 오늘 규칙만 이어서
  const weak = weakQs(3), mix = shuffle([sOrder(s[2]), sType(s[3]), sType(s[4]), sType(s[5]), fixQ(L, f[1]), fixQ(L, f[2 % f.length]), ...varyQs(L.id, 3), ...weak, ...mixOld(L.id, Math.max(1, 4 - weak.length))]); // 그다음 앞의 규칙, 막혔던 곳과 섞어서
  return [...first, ...mix, ...varyQs(L.id, tr("bold"), 1), toeicQ(L)];
}
function buildListen(L) {
  const s = bySeen(sentOf(L, "s").slice()), e = shuffle(exOf(L)), short = [...s, ...e].filter(x => toks(x.en).length <= 5), used = new Set();
  const take = P => { const x = P.find(y => !used.has(y.id)); if (x) used.add(x.id); return x; };
  const out = L.snd ? [{ k: "snd", L: L.id }] : [];
  for (let i = 0; i < 3; i++) { const x = take(s.slice(-6)); x && out.push(sMean(x, { hide: true, max: L.id })); }
  for (let i = 0; i < 2; i++) { const x = take(e); x && out.push(sOrder(x, { hide: true, easy: true })); }
  for (let i = 0; i < 3; i++) { const x = take(short); x && out.push(sDict(x)); }
  return out;
}
const PASS = 0.8, SKIP_PASS = 0.9;
function buildTest(L, n) { // n: 몇 번째 시험인지. 시험마다 다른 문장을 냄
  const g = L.tgap.map((_, i) => i), G = [0, 1, 2].map(k => g[(n * 3 + k) % g.length]), dup = new Set(G.map(i => canon(gapQ(L, "tgap", i).en)));
  const T = sentOf(L, "test"), at0 = [0, 1, 2, 3, 4, 5].map(k => T[(n * 6 + k) % T.length]), spare = T.filter(x => !at0.includes(x) && !dup.has(canon(x.en))), W = shuffle(L.words.map(a => a[0]));
  const at = k => (dup.has(canon(at0[k].en)) && spare.length ? (at0[k] = spare.shift()) : at0[k]); // 빈칸 문제와 같은 문장은 다른 것으로
  const kinds = n % 2 ? [sType, x => sMean(x, { hide: true, max: L.id }), sType, sOrder, sType, sDict] : [sOrder, sType, x => sMean(x, { hide: true, max: L.id }), sType, sDict, sType];
  const Q = [...W.slice(0, 4).map((w, i) => (i % 2 && canSound() ? wType(w, { dict: true }) : wType(w))), ...G.map(i => gapQ(L, "tgap", i)), ...kinds.map((f, k) => f(at(k)))];
  return shuffle(Q).map(q => Object.assign(q, { test: 1, tp: q.w ? "단어" : q.hide ? "듣기" : q.gap ? "빈칸" : "문장" }));
}
function buildSkipTest(L) { // 바로 시험: 단어는 전부(안 물어본 단어를 배운 것으로 치지 않게), 문장은 쓰기 위주
  const Q = buildTest(L, 0), have = new Set(Q.filter(q => q.w).map(q => q.w)); const more = shuffle(L.words.map(a => a[0]).filter(w => !have.has(w))).map(w => wType(w));
  return shuffle([...Q, ...more, fixQ(L, 0)]).map(q => Object.assign(q, { test: 1, tp: q.tp || (q.w ? "단어" : "문장") }));
}
// 주간 시험의 토익형 문제. 막힌 곳에서 다시 낼 때도 씀
const p2Q = (W, i) => { const p = W.p2[i]; return { k: "choice", type: "질문에 맞는 대답", ask: "질문을 듣고 알맞은 대답을 골라 봐.", p2: [p.q, p.o.map(x => x[0])], hide: true, o: p.o.map((x, j) => ({ t: "ABC"[j], why: x[1], full: x[0], fullKo: x[2] })), a: p.a, en: p.q, koA: p.ko, sid: `pt${W.id}-${i}`, L: p.r }; };
const p5Q = (W, i) => { const g = W.p5[i]; return Object.assign(gapQ({ id: W.id, p5: W.p5 }, "p5", i), { noKo: 1, sid: `pf${W.id}-${i}`, L: g[4], type: "빈칸 채우기 (토익형)" }); };
const readQ = (W, i) => { const s = W.read.q[i], order = shuffle(s.o); return { k: "choice", type: "글 읽고 답하기", doc: W.id, ask: s.q, o: order.map(x => ({ t: x[0], en: !!s.en, why: x[1] })), a: order.indexOf(s.o[s.a]), sid: `rd${W.id}-${i}`, lg: { en: s.en ? s.q : "", ko: s.en ? "글 읽고 답하기" : s.q }, L: W.lessons[4] }; };
const WEEK_PASS = 0.8;
function buildWeek(W) {
  const out = []; const T = W.lessons.flatMap(id => bySeen(sentOf(H.lessons[id], "test")).slice(0, 2)); const sh = shuffle(T);
  const A = [...sh.slice(0, 5).map(sType), ...sh.slice(5, 7).map(x => sDict(x)), ...sh.slice(7, 10).map(x => sMean(x, { hide: true, max: Math.max(...W.lessons) }))].map(q => Object.assign(q, { test: 1, part: "문장", keys: [ruleKey(q.L)] }));
  out.push({ k: "note", h: `주간 시험 ${W.id}`, p: "이번 주에 배운 걸 섞어서 풀어 봐. 토익과 같은 모양의 문제도 들어 있어. 합격선은 80%야. 못 미쳐도 다음 층은 열리고, 틀린 것만 바로 다시 풀 수 있어." }, ...shuffle(A));
  out.push({ k: "note", h: "대답 고르기", p: "토익 듣기 두 번째 부분(파트 2)과 같은 모양이야. 질문 하나와 대답 셋을 귀로만 듣고, 가장 알맞은 대답을 골라." }, ...W.p2.map((p, i) => Object.assign(p2Q(W, i), { test: 1, part: "듣기", keys: p.r ? [ruleKey(p.r)] : [] })));
  out.push({ k: "note", h: "빈칸 채우기", p: "토익 읽기 첫 부분(파트 5)과 같은 모양이야. 한국어 뜻 없이 영어만 보고 골라." }, ...W.p5.map((g, i) => Object.assign(p5Q(W, i), { test: 1, part: "빈칸", keys: [ruleKey(g[4])] })));
  out.push({ k: "note", h: "글 읽기", p: "토익 마지막 부분(파트 7)처럼 짧은 글을 읽고 답을 찾아." }, ...W.read.q.map((s, i) => Object.assign(readQ(W, i), { test: 1, part: "읽기", keys: [] })));
  return out;
}
// 시험에서 틀린 것만 다시: 규칙 정리 → 틀린 단어·문장 → 비슷한 문장
function buildRelearn(L, wrong) {
  const ws = uniq(wrong.filter(x => x.w).map(x => x.w)), rest = wrong.filter(x => !x.w), out = [];
  if (rest.length) out.push({ k: "sum", L: L.id });
  ws.forEach(w => out.push({ k: "teach", w })); shuffle(ws).forEach(w => out.push(Object.assign(wType(w, { hint: true }), { drill: 1 })));
  rest.forEach(x => { const s = sentOf(L, "test").find(y => y.id === x.sid); out.push(s ? sOrder(s) : gapQ(L, "tgap", +x.sid.split("-")[1])); });
  bySeen(sentOf(L, "s")).slice(0, Math.min(5, 2 + rest.length)).forEach(s => out.push(sType(s)));
  shuffle(ws).forEach(w => out.push(Object.assign(wType(w), { drill: 1 })));
  return out;
}
// 섞어 풀기: 막혔던 것 최대 셋, 나머지는 받아쓰기, 고치기, 한 군데 바꾸기, 영어로 쓰기
const buildMix = () => { const max = openTo(), ids = lessonIds().filter(i => i <= max), wk = weakQs(3), s = bySeen(allSents(max)).slice(0, 6), v = pick(ids, 2).flatMap(id => varyQs(id, 1)); return shuffle([...wk, ...v, ...pick(ids, 1).map(id => fixQ(H.lessons[id], Math.floor(Math.random() * H.lessons[id].fix.length))), ...s.slice(0, 3).map(x => (canSound() ? sDict(x) : sOrder(x))), ...s.slice(3, 7 - wk.length).map(sType)]).slice(0, 10); };
