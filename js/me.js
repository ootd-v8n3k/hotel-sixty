"use strict";
// ───────── 배우는 사람에게 맞추기: 한 군데 바꾸기, 막힌 곳, 특성, 그림, 근거 ─────────

// ── 한 군데만 바꾼 문장 ──
// 배운 문장을 '아니야', 질문, 다른 주인공으로 바꿔 쓰게 함. 방마다 늘 같은 문장이 나와야 녹음할 수 있어서 무작위를 쓰지 않음
const S3 = v => (v === "have" ? "has" : /(s|x|ch|sh|o)$/.test(v) ? v + "es" : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ies" : v + "s");
const SUBJ_OK = /^(I|You|He|She|It|We|They|This|These|Jun|Mina|Sora|Daniel|Mr\. Han|\w+ and \w+|(The|My|Your|This|These) \w+( \w+)?)$/;
const lowS = s => (/^(I\b|Jun|Mina|Sora|Daniel|Mr)/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
function parseS(en) {
  if (!/^[A-Z][^.?!,]*(?:Mr\. Han[^.?!,]*)?\.$/.test(en) || /'|\bnot\b/.test(en)) return null;
  const W = en.replace(/\.$/, "").split(" "), isV = t => { const a = analyze(t); return !!a && LEX.get(a.base)?.pos === "동"; };
  let i = 1; if (/^(The|My|Your|This|These)$/.test(W[0]) && !BE.has(W[1])) i = 2;
  while (i < W.length && !isV(W[i])) i++; if (i >= W.length) return null;
  const s = W.slice(0, i).join(" "), v = lc(W[i]), R = W.slice(i + 1); if (!SUBJ_OK.test(s) || !R.length || R.some(isV)) return null;
  const last = analyze(W[i - 1]), pl = /^(You|We|They|These)\b/.test(s) || / and /.test(s) || (last && (last.kind === "pl" || last.base === "people"));
  const rest = R.join(" "), be = BE.has(v), adj = R.filter(t => lc(t) !== "very" && lc(t) !== "today");
  return { s, v: be ? v : baseOf(v), be, rest, n: s === "I" ? "I" : pl ? "pl" : "sg", state: be && (/^(in|on|at|here|there|home)\b/.test(rest) || adj.every(t => LEX.get(lc(t))?.pos === "형")) };
}
const beOf = n => (n === "I" ? "am" : n === "pl" ? "are" : "is");
const SG = [["She", "sg"], ["Mina", "sg"], ["He", "sg"]], PL = [["They", "pl"], ["We", "pl"], ["You", "pl"]];
const LIVING = /^(I|You|He|She|We|They|Jun|Mina|Sora|Daniel|Mr\. Han)$| and |\b(guests?|friends?|students?|managers?|man|woman|people)$/; // 사람 주인공. 물건은 다른 주인공으로 바꾸면 이상한 말이 됨 (We are big)
function changes(p, id, k) { // 이 문장을 id호까지 배운 규칙으로 바꿀 수 있는 꼴들
  const out = [], T = (p.n === "sg" ? PL : SG)[k % 3], who = /\b(him|her|me|you)\b/.test(p.rest) ? (p.n === "sg" ? PL[0] : SG[1]) : T, no = p.s === "I" || p.s === "We";
  const to = t => `주인공을 ${t}로 바꿔 써 봐.`, live = LIVING.test(p.s);
  if (p.be) {
    if (id >= 2 && live && p.state && p.s !== who[0]) out.push({ k: "s", from: 2, ask: to(who[0]), en: `${who[0]} ${beOf(who[1])} ${p.rest}.` });
    // '~ 학생이야'처럼 뒤에 한 사람이 오는 문장은 한 사람끼리만 바꿈
    const one = (id < 2 ? [["You", "pl"], ["I", "I"], ["Mina", "sg"]] : [["He", "sg"], ["You", "pl"], ["She", "sg"]])[k % 3];
    if (live && (/^(a|my) /.test(p.rest) || id < 2) && !/\b(man|woman)\b/.test(p.rest) && !NAMES[lc(p.rest)] && !(one[0] === "I" && /\bmy\b/.test(p.rest)) && !(p.s === "I" && one[0] === "You" && /\bmy\b/.test(p.rest)) && p.s !== one[0] && !/ and |^(We|They|These)/.test(p.s)) out.push({ k: "a", from: 1, ask: to(one[0]), en: `${one[0]} ${beOf(one[1])} ${p.rest}.` });
    if (/^you are right$/i.test(`${p.s} ${p.v} ${p.rest}`)) return out; // '네 말이 맞아'는 바꾸면 뜻이 어색해짐
    if (id >= 3) out.push({ k: "n", from: 3, ask: "'아니야'라는 문장으로 바꿔 써 봐.", en: `${p.s} ${p.v} not ${p.rest}.` });
    if (id >= 4 && !no) out.push({ k: "q", from: 4, ask: "물어보는 문장으로 바꿔 써 봐.", en: `${cap(p.v)} ${lowS(p.s)} ${p.rest}?` });
    if (id >= 4 && live && p.state && p.s !== who[0]) out.push({ k: "2", ask: `주인공을 ${who[0]}로 바꾸고, '아니야'라는 문장으로 써 봐.`, en: `${who[0]} ${beOf(who[1])} not ${p.rest}.` });
  } else {
    const vb = n => (n === "sg" ? S3(p.v) : p.v), dv = n => (n === "sg" ? "does" : "do");
    if (id >= 8 && live && p.s !== who[0]) out.push({ k: "v", from: 8, ask: to(who[0]), en: `${who[0]} ${vb(who[1])} ${p.rest}.` });
    if (id >= 9) out.push({ k: "dn", from: 9, ask: "'안 ~해'라는 문장으로 바꿔 써 봐.", en: `${p.s} ${dv(p.n)} not ${p.v} ${p.rest}.` });
    if (id >= 10 && !no) out.push({ k: "dq", from: 10, ask: "물어보는 문장으로 바꿔 써 봐.", en: `${cap(dv(p.n))} ${lowS(p.s)} ${p.v} ${p.rest}?` });
    if (id >= 9 && live && p.s !== who[0]) out.push({ k: "2", ask: `주인공을 ${who[0]}로 바꾸고, '안 ~해'라는 문장으로 써 봐.`, en: `${who[0]} ${dv(who[1])} not ${p.v} ${p.rest}.` });
    if (id >= 10 && live && p.s !== who[0]) out.push({ k: "2", ask: `주인공을 ${who[0]}로 바꾸고, 물어보는 문장으로 써 봐.`, en: `${cap(dv(who[1]))} ${lowS(who[0])} ${p.v} ${p.rest}?` });
  }
  return out;
}
const VARY = {};
function varyOf(id) {
  if (VARY[id]) return VARY[id];
  // 시험 문장은 절대 안 씀. 연습 문장이나 앞방에서 바꿔 본 문장과 같은 것은 모자랄 때만 씀(1호, 2호)
  const used = new Set(), seen = new Set(); for (const L of H.lessons) if (L) { L.test.forEach(a => [a[0], ...(a[2] || [])].forEach(x => used.add(canon(x)))); if (L.id < id) varyOf(L.id).forEach(v => seen.add(canon(v.en))); L.s.forEach(a => seen.add(canon(a[0]))); L.tgap.forEach((_, i) => used.add(canon(gapQ(L, "tgap", i).en))); }
  const src = lessonIds().filter(i => i <= id).reverse().flatMap(i => H.lessons[i].s.map(a => ({ en: a[0], ko: a[1], p: parseS(a[0]) }))).filter(x => x.p);
  const every = src.flatMap((x, k) => changes(x.p, id, k).map(c => Object.assign(c, { base: x.en, ko: x.ko }))).filter(c => !used.has(canon(c.en))), fresh1 = every.filter(c => !seen.has(canon(c.en)));
  const out = [], bases = new Set(), take = (P, f) => { const c = P.find(y => f(y) && !bases.has(y.base) && !out.some(z => canon(z.en) === canon(y.en))); if (c) { bases.add(c.base); out.push(c); } };
  const kinds = uniq(every.filter(c => c.k !== "2").sort((a, b) => b.from - a.from).map(c => c.k)).slice(0, 4); // 최근에 배운 규칙부터
  for (const P of [fresh1, every]) for (let r = 0; out.length < 6 && r < 6; r++) for (const k of kinds) if (out.length < 6) take(P, c => c.k === k);
  for (let i = 0; i < 3; i++) take(fresh1, c => c.k === "2");
  return (VARY[id] = out);
}
const varyQ = (id, i) => { const v = varyOf(id)[i], two = v.k === "2"; return { k: "type", type: two ? "승부 문제, 두 군데 바꾸기" : "한 군데만 바꾸기", ask: v.ask, gap: v.base, ko: v.ko, acc: altsOf(v.en, v.ko), en: v.en, sid: `v${id}-${i}`, L: id, vary: 1 }; };
const varyQs = (id, n, two) => varyOf(id).map((v, i) => [v, i]).filter(a => (a[0].k === "2") === !!two).sort((a, b) => seenN(`v${id}-${a[1]}`) - seenN(`v${id}-${b[1]}`)).slice(0, n).map(a => varyQ(id, a[1]));

// ── 헷갈리는 둘 ──
// 서로 헷갈리기 쉬운 단어는 새로 배울 때 같은 묶음에 넣지 않고, 둘 다 익숙해진 뒤에는 보기로 나란히 세움
const TWINS = "open closed|big small|man woman|here there|start finish|early late|ask answer|him her|he she|we they|in on|on at|in at|yes no|do does|this these|a an|old new|who what|when why|why how|when how|go come|morning night|want need|want like|see read|I my|you your|me my|two three|busy tired|happy hungry|desk door|window door|letter book|speak ask|stay live|now today".split("|").map(s => s.split(" ").map(lc));
const twinsOf = w => TWINS.filter(t => t.includes(lc(w))).map(t => (t[0] === lc(w) ? t[1] : t[0]));
function apart(ws) { // 헷갈리는 둘이 같은 묶음(3개)에 들어가지 않게 순서를 바꿈
  const left = ws.slice(), out = [];
  while (left.length) { const g = out.slice(out.length - out.length % 3), i = left.findIndex(w => !g.some(x => twinsOf(w).includes(lc(x)))); out.push(left.splice(Math.max(0, i), 1)[0]); }
  return out;
}

// ── 막힌 곳 ──
// 틀렸거나 헷갈린 문제를 저절로 적어 두고, 다른 날 두 번 맞히면 지움
KIND.read = ["읽기", "답이 들어 있는 문장부터 찾고, 그 문장만 천천히 다시 읽어 봐."];
KIND.unsure = ["헷갈림", "맞혔지만 헷갈린 것도 여기 모여. 두 번 더 맞히면 사라져."];
const logKey = x => x.logKey || (x.w ? "w:" + lc(x.w) : x.sid || "");
function countKind(k) { const m = monday(today()), w = S.err[m] || (S.err[m] = {}); w[k] = (w[k] || 0) + 1; for (const d of Object.keys(S.err)) if (d < addDays(m, -56)) delete S.err[d]; }
function noteMiss(x, kinds, ans) {
  const key = logKey(x); if (!key || x.check || (x.rulecheck && kinds[0] !== "unsure")) return; const k = kinds[0] || "mean"; if (k !== "unsure") countKind(k);
  let e = S.log.find(a => a.key === key);
  if (e) { if (k === "unsure" && e.k !== "unsure") return; e.n++; } else { S.log.push(e = { key, n: 1 }); if (S.log.length > 150) S.log.shift(); }
  Object.assign(e, { k, ok: 0, at: today(), last: "", ans: String(ans || "").slice(0, 80) }); if (x.logE) Object.assign(e, x.logE); else Object.assign(e, x.w ? { w: x.w, L: wInfo(x.w).L } : { en: x.lg ? x.lg.en : x.en || "", ko: x.lg ? x.lg.ko : x.vary ? "" : x.koA || x.ko || "", L: x.L || 0, hear: x.hide ? 1 : 0 });
}
function noteHit(x) {
  const i = S.log.findIndex(a => a.key === logKey(x)), e = S.log[i]; if (!e || e.at >= today() || e.last === today()) return;
  e.last = today(); if (++e.ok >= 2) { S.log.splice(i, 1); S.fixed++; S.past.push({ t: e.w || e.en, k: e.k, n: e.n, L: e.L, ans: e.ans, at: today() }); if (S.past.length > 200) S.past.shift(); }
}
const kindOf = (x, g) => (x.k === "choice" ? (x.lg ? ["read"] : x.hide ? ["hear"] : x.w ? ["mean"] : ["pair"]) : g && g.giveup ? ["blank"] : x.one ? (x.play && x.hide ? ["hear"] : g && g.typo ? ["spell"] : ["word"]) : g && g.kinds && g.kinds.length ? g.kinds : ["order"]);
// 막힌 곳에서 문제를 다시 만듦. 한 번 맞힌 것은 같은 방의 다른 문장으로 바꿔서 물음
function logQ(e) {
  const put = q => Object.assign(q, { logKey: e.key, logE: { w: e.w, en: e.en, ko: e.ko, L: e.L, hear: e.hear }, back: `${e.L}호에서 막혔던 곳, ${KIND[e.k][0]}` }); if (e.w) return LEX.has(lc(e.w)) ? put(e.ok || e.k === "spell" ? wType(e.w) : wordReview(e.w)) : null;
  const [, set, id, i] = e.key.match(/^([a-z]+)(\d+)-(\d+)$/) || [], W = { pt: p2Q, pf: p5Q, rd: readQ }[set]; if (W) return H.weeks[id] && S.week[id] ? put(W(H.weeks[id], +i)) : null;
  const L = H.lessons[id]; if (!L || +id > openTo()) return null;
  if (set === "st") return L.story.q[i] ? put(storyQ(L, +i)) : null; if (set === "p" && !e.ok) return i < pairN(L) ? put(pairQ(L, +i)) : null;
  if (set === "v") return varyOf(+id)[i] ? put(varyQ(+id, +i)) : null;
  if (e.ok || !["s", "test", "e", "f", "gap", "tgap"].includes(set)) { const x = bySeen(pool(+id)).find(y => y.id !== e.key); return x ? put(e.hear && canSound() ? sDict(x) : sType(x)) : null; }
  if (set === "f") return L.fix[i] ? put(fixQ(L, +i)) : null; if (set === "gap" || set === "tgap") return L[set][i] ? put(gapQ(L, set, +i)) : null;
  const x = (set === "e" ? exOf(L) : sentOf(L, set))[i]; if (!x) return null; return put(set === "e" || e.hear ? (canSound() ? sDict(x) : sOrder(x)) : sType(x));
}
const openLog = () => S.log.filter(e => e.at < today() && e.last !== today()).sort((a, b) => b.n - a.n || (a.at < b.at ? -1 : 1));
const weakQs = n => openLog().map(logQ).filter(Boolean).slice(0, n);
function topKind(days = 14) { const from = monday(addDays(today(), -days + 7)), c = {}; for (const m in S.err) if (m >= from) for (const k in S.err[m]) if (k !== "blank") c[k] = (c[k] || 0) + S.err[m][k]; return Object.entries(c).sort((a, b) => b[1] - a[1]); }

// ── 특성 ── 방을 새로 마칠 때마다 셋 중 하나를 고름. 공부를 쉽게 건너뛰게 하는 것은 없음
const TRAITS = {
  ear: { n: "빠른 귀", max: 4, d: l => `전에 풀어 본 듣기 문장이 ${[6, 12, 18, 25][l - 1]}% 빠르게 나와`, w: "토익 듣기 속도에 조금씩 익숙해져." },
  diary: { n: "미나의 일기", max: DIARY.length, d: l => `일기 ${l}장까지 읽을 수 있어`, w: "본편에 안 나오는 단서가 적혀 있어. 물론 배운 말로만." },
  pen: { n: "형광펜", max: 3, d: l => `자주 틀리는 단어 ${[3, 6, 10][l - 1]}개가 이야기에서 노랗게 보여`, w: "약한 단어를 문장 속에서 다시 만나게 돼." },
  echo: { n: "메아리", max: 3, d: l => `그날 틀린 문장이 시험 직전에 ${l}개 다시 나와`, w: "틀린 걸 그날 안에 한 번 더 맞히고 끝내." },
  bold: { n: "승부사", max: 3, d: l => `적용 단계 끝에 승부 문제가 ${l}개 나와`, w: "두 군데를 한꺼번에 바꾸는 어려운 문제야." },
  safe: { n: "금고", max: 2, d: l => `목표를 못 채운 주가 ${l}번 있어도 연속 기록이 이어져`, w: "아프거나 바쁜 주에도 처음부터 다시 세지 않아." },
  lamp: { n: "옥상 꾸미기", max: 3, d: l => ["옥상에 전구를 달아", "밤하늘에 달과 별을 띄워", "옥상에 고양이가 살아"][l - 1], w: "호텔이 조금씩 네 호텔이 돼." },
};
const tr = k => S.tr[k] || 0;
const canPick = k => tr(k) < TRAITS[k].max && (k !== "diary" || DIARY[tr(k)].need <= openTo()) && (k !== "bold" || openTo() >= 4);
const makeOffer = () => { const K = pick(Object.keys(TRAITS).filter(canPick), 3); return K.length ? K : null; };
function gainPick() { S.picks++; if (!S.offer) S.offer = makeOffer(); if (!S.offer) S.picks = 0; }
function takeTrait(k) { if (!S.picks || !S.offer || !S.offer.includes(k) || !canPick(k)) return; S.tr[k] = tr(k) + 1; S.picks--; S.offer = S.picks ? makeOffer() : null; if (!S.offer) S.picks = 0; save(); }
const offerHTML = () => (S.picks && S.offer ? `<section class="pickbox"><h2>특성을 하나 골라${S.picks > 1 ? ` (${S.picks}번 남음)` : ""}</h2><div class="trs">${S.offer.map(k => `<button class="trc" data-act="trait" data-n="${k}"><b>${TRAITS[k].n}${tr(k) ? ` ${tr(k) + 1}단계` : ""}</b><span>${TRAITS[k].d(tr(k) + 1)}</span><i>${TRAITS[k].w}</i></button>`).join("")}</div></section>` : "");
const earRate = x => (tr("ear") && x.hide && x.sid && !x.test && seenN(x.sid) > 0 ? 1 + [0, 0.06, 0.12, 0.18, 0.25][tr("ear")] : 1);
const penSet = () => new Set(tr("pen") ? S.log.filter(e => e.w).sort((a, b) => b.n - a.n).slice(0, [0, 3, 6, 10][tr("pen")]).map(e => lc(e.w)) : []);
const echoQs = () => { const D = S.log.filter(e => e.at === today() && !e.w && e.L === ss.L && /^(s|v)\d/.test(e.key)).slice(-tr("echo")); return tr("echo") ? D.map(e => { const m = e.key.match(/^([sv])(\d+)-(\d+)$/); return Object.assign(m[1] === "v" ? varyQ(+m[2], +m[3]) : sType(sentOf(H.lessons[m[2]], "s")[m[3]]), { back: "아까 막혔던 문장" }); }) : []; };
function traitHTML() {
  const row = k => { const t = TRAITS[k], l = tr(k); return `<li class="${l ? "has" : ""}"><h2>${t.n} <span class="pips" aria-label="${t.max}단계 중 ${l}단계">${Array.from({ length: t.max }, (_, i) => `<i class="${i < l ? "on" : ""}"></i>`).join("")}</span></h2><p>${l ? t.d(l) + "." : t.w}</p>${l < t.max ? `<p class="sub">다음 단계: ${t.d(l + 1)}.${k === "diary" && DIARY[l].need > openTo() ? ` ${DIARY[l].need}호를 마치면 고를 수 있어.` : k === "bold" && openTo() < 4 ? " 4호를 마치면 고를 수 있어." : ""}</p>` : ""}${k === "diary" && l ? `<div class="more">${DIARY.slice(0, l).map((d, i) => `<a class="btn" href="#diary/${i + 1}">${d.t} 읽기</a>`).join("")}</div>` : ""}</li>`; };
  return page("특성", offerHTML() + `<ul class="trl">${Object.keys(TRAITS).map(row).join("")}</ul>`, S.picks ? "" : "새 방에 불을 켤 때마다 셋 중 하나를 고를 수 있어.");
}
function diaryHTML(i) {
  const d = DIARY[i - 1]; if (!d || tr("diary") < i) return null;
  return page(`미나의 일기, ${d.t}`, `<div class="story diary"><div class="tools"><button class="btn main" data-act="saydiary" data-n="${i}">전체 듣기</button><button class="btn" data-act="allko">뜻 모두 보기</button></div><div class="script">${d.lines.map((a, n) => `<div class="sl" data-n="${n}"><span class="who">Mina</span><div><p class="en line">${enW(a[0])}</p><p class="ko" hidden>${esc(a[1])}</p></div><span class="sb">${sndBtn(a[0], "Mina")}<button class="link" data-act="lineko">뜻</button></span></div>`).join("")}</div><p><a class="link" href="#trait">특성으로</a></p></div>`, "배운 말로만 적혀 있어. 모르겠는 단어는 눌러 봐.");
}

// ── 막힌 곳 화면 ──
function notesHTML() {
  const T = topKind(28), max = T.length ? T[0][1] : 1, open = S.log.slice().sort((a, b) => (a.at < b.at ? 1 : -1)), ready = weakQs(10).length;
  const row = e => `<li><div><span class="en">${esc(e.w || e.en)}</span><span class="ko">${esc(e.w ? wInfo(e.w).ko : e.ko)}</span></div><div class="nt"><b>${KIND[e.k][0]}</b><span>${e.L ? `${e.L}호, ` : ""}${fmtDay(e.at)}${e.n > 1 ? `, ${e.n}번` : ""}</span><span class="pips" aria-label="두 번 중 ${e.ok}번 맞힘"><i class="${e.ok ? "on" : ""}"></i><i></i></span></div>${e.ans && e.k !== "unsure" ? `<p class="mine">내 답 <span class="en">${esc(e.ans)}</span></p>` : ""}</li>`;
  const body = !open.length ? `<p class="body">${S.fixed ? "지금은 막힌 곳이 없어." : "아직 막힌 곳이 없어. 틀리거나 헷갈린 문제가 생기면 저절로 여기에 적혀."}</p>`
    : `${T.length ? `<section class="sec first"><h2>요즘 가장 많이 놓치는 건 '${KIND[T[0][0]][0]}'</h2><p class="body">${KIND[T[0][0]][1]}</p><ul class="bars wide">${T.slice(0, 5).map(([k, n]) => `<li><span>${KIND[k][0]}</span><i style="--p:${Math.round(n / max * 100)}%"></i><b>${n}번</b></li>`).join("")}</ul></section>` : ""}
      <section class="sec"><h2>막힌 문제 ${open.length}개</h2><p class="body">따로 찾아서 할 필요는 없어. 수업의 적용 단계와 섞어 풀기에 두세 개씩 저절로 섞여 나와. 다른 날 두 번 맞히면 여기서 사라져.</p>${ready ? `<div class="more"><button class="btn main" data-act="start" data-k="fix">지금 ${ready}개 다시 풀기</button></div>` : `<p class="sub">오늘 막힌 건 내일부터 다시 풀 수 있어. 하루는 지나야 진짜 아는지 알 수 있거든.</p>`}<ul class="log">${open.slice(0, 60).map(row).join("")}</ul></section>`;
  const asks = S.ask.length ? `<section class="sec"><h2>채점이 이상했던 답 ${S.ask.length}개</h2><p class="body">네가 '내 답도 맞지 않아?'를 누른 것들이야. 복사해서 Claude에게 붙여 넣으면 확인하고 고쳐 줘.</p><textarea class="asks" id="asks" readonly rows="${Math.min(10, S.ask.length * 2 + 1)}">${esc(S.ask.map(a => `[${a.at}] ${a.ko || a.q}\n내 답: ${a.ans} / 앱의 정답: ${a.en}`).join("\n"))}</textarea><div class="more"><button class="btn" data-act="copyasks">복사하기</button><button class="btn" data-act="clearasks">목록 비우기</button></div><p class="msg" id="smsg"></p></section>` : "";
  return page("막힌 곳", body + asksHTML() + asks, S.fixed ? `지금까지 ${S.fixed}개를 뚫었어.` : "");
}

// ── 그림 ──
const PICS = {
  ...SCENES,
  where: `<div class="pics"><figure><svg viewBox="0 0 220 150" role="img" aria-label="열쇠가 가방 안에 있는 그림"><path d="M50 66h120l10 70H40z" fill="#7a4a2b"/><path d="M85 66c0-34 50-34 50 0" fill="none" stroke="#7a4a2b" stroke-width="8"/><rect x="62" y="78" width="96" height="46" rx="6" fill="#ffe9c4"/><g fill="none" stroke="#c98a00" stroke-width="7"><circle cx="90" cy="101" r="10"/><path d="M100 101h38M128 101v11M138 101v11"/></g></svg><figcaption><b class="en">in</b> 안에<span class="en">in the bag</span></figcaption></figure><figure><svg viewBox="0 0 220 150" role="img" aria-label="가방이 책상 위에 놓인 그림"><path d="M24 92h172v12H24zM40 104h10v40H40zM170 104h10v40h-10z" fill="#1f4e5f"/><path d="M78 46h64l6 46H72z" fill="#7a4a2b"/><path d="M95 46c0-20 30-20 30 0" fill="none" stroke="#7a4a2b" stroke-width="6"/><path d="M62 92h96" stroke="#d8432a" stroke-width="5"/></svg><figcaption><b class="en">on</b> 닿아서 위에<span class="en">on the desk</span></figcaption></figure><figure><svg viewBox="0 0 220 150" role="img" aria-label="준이 안내 자리에 서 있는 그림"><path d="M84 88h116v56H84z" fill="#1f4e5f"/><path d="M76 80h132v10H76z" fill="#163b48"/><circle cx="52" cy="52" r="15" fill="#e0a080"/><path d="M28 144c0-90 48-90 48 0z" fill="#d8432a"/><path d="M128 66h28v14h-28z" fill="#ffe08a"/><path d="M52 24v-14m0 0l-6 6m6-6l6 6" stroke="none" fill="none"/></svg><figcaption><b class="en">at</b> 그 자리에<span class="en">at the desk</span></figcaption></figure></div>`,
};
// 순서 그림: 한국어 조각과 영어 조각을 위아래로 놓고 같은 뜻끼리 이음. [영어, 끊어 읽기, 뜻]
function orderPic(x) {
  if (/ - /.test(x[0]) || (x[0].replace("Mr.", "Mr").match(/[.?!]/g) || []).length > 1) return "";
  const P = x[1].split(" / ").map((p, i) => { const v = p[0] === "*", c = (v ? p.slice(1) : p).split(":"); return { i, v, en: c[0], ko: c[1], top: /(은|는)$/.test(c[1]) }; }); if (P.length < 3) return "";
  const vs = P.filter(p => p.v), K = [...P.filter(p => !p.v && p.top), ...P.filter(p => !p.v && !p.top), ...(vs.length > 1 ? vs.slice().reverse() : vs)];
  const chip = (p, t, en) => `<span class="ch${p.v ? " v" : p.top ? " s" : ""}${en ? " en" : ""}" data-c="${p.i}">${t}</span>`;
  return `<div class="ord"><svg aria-hidden="true"></svg><div class="or"><i>한국어</i><p>${K.map(p => chip(p, esc(p.ko))).join("")}</p></div><div class="or"><i>영어</i><p>${P.map(p => chip(p, enW(p.en), 1)).join("")}</p></div></div>`;
}
function drawOrd() {
  document.querySelectorAll(".ord").forEach(o => {
    const s = o.querySelector("svg"), b = o.getBoundingClientRect(), z = b.width / o.offsetWidth || 1, [A, B] = o.querySelectorAll(".or p"); s.setAttribute("viewBox", `0 0 ${o.offsetWidth} ${o.offsetHeight}`);
    s.innerHTML = [...A.children].map(c => { const d = B.querySelector(`[data-c="${c.dataset.c}"]`), p = c.getBoundingClientRect(), q = d.getBoundingClientRect(), X = r => (r.left + r.width / 2 - b.left) / z; return `<path class="${c.classList.contains("v") ? "v" : c.classList.contains("s") ? "s" : ""}" d="M${X(p)} ${(p.bottom - b.top) / z}L${X(q)} ${(q.top - b.top) / z}"/>`; }).join("");
  });
}
if (typeof addEventListener === "function") addEventListener("resize", drawOrd);

// ── 왜 이렇게 공부하나 ──
const WHY = [
  ["잊을 때쯤 다시 물어봐", "맞힐수록 하루, 일주일, 3주쯤으로 간격이 벌어져. 며칠 뒤에 또 나온다고 네가 못한 게 아니야. 일부러 그때 묻는 거야.", "외국어 실험 48개, 3,411명을 모은 분석에서 몰아서 보기보다 띄워서 보기가 더 오래 남았어. 나중에 보는 시험에서는 간격이 긴 쪽이 더 좋았고.", "Kim & Webb, 2022", "https://eld.bl.uk/catalog/100152978253_0x000001"],
  ["다시 읽는 대신 문제를 풀어", "이 앱에 문제가 많은 이유야. 방마다 시험이 있고, 시험에서는 처음 보는 문장이 나와.", "수업 연구 222개, 학생 48,478명을 모은 분석에서 시험을 치며 공부한 쪽의 성적이 중간 크기만큼 더 좋았어.", "Yang 외, 2021", "https://scholars.hkbu.edu.hk/en/publications/testing-quizzing-boosts-classroom-learning-a-systematic-and-meta-/"],
  ["규칙은 이유까지 설명하고 연습해", "먼저 세 문제를 풀어 보고, 그다음에 왜 그런지 배우고, 바로 써먹어.", "문법을 분명하게 설명하는 수업과 그렇지 않은 수업을 비교한 연구 34개를 모았더니, 설명한 쪽이 더 나았어.", "Goo 외, 2015", "https://www.degruyterbrill.com/document/doi/10.1075/sibil.48.18goo/html"],
  ["배운 규칙들을 섞어서 풀어", "섞으면 더 많이 틀려. 그게 정상이고, 그래서 더 오래 남아.", "일본인 영어 학습자 115명이 문법 다섯 개를 배웠는데, 섞어 푼 쪽은 연습 때 더 틀렸지만 일주일 뒤 시험은 더 잘 봤어. 처음 실력이 낮은 사람일수록 효과가 컸고.", "Nakata & Suzuki, 2019", "https://doi.org/10.1111/modl.12581"],
  ["틀리면 그 자리에서 이유를 알려 줘", "무엇이 왜 틀렸는지 바로 보여 주고, 몇 문제 뒤에 다시 물어봐.", "외국어 수업에서 고쳐 주기의 효과를 모은 분석에서 중간 크기의 효과가 있었고, 시간이 지나도 이어졌어.", "Li, 2010", "https://researchspace.auckland.ac.nz/handle/2292/24985?show=full"],
  ["규칙을 내 말로 바꿔 봐", "'그러니까 이런 거지?' 문제가 이거야. 맞게 이해했는지 그 자리에서 확인해.", "스스로 설명하며 공부하기를 다룬 연구 보고서 64개, 약 6,000명을 모은 분석에서 중간 크기의 효과가 있었어.", "Bisra 외, 2018", "https://doi.org/10.1007/s10648-018-9434-x"],
  ["배운 단어를 이야기에서 여러 번 만나", "단어를 외운 뒤에 문장, 이야기, 시험에서 계속 다시 만나게 짰어.", "연구 24개, 2,771명을 모았더니 읽거나 듣기만 해서 새로 익힌 단어는 13~17%뿐이었어. 그래서 단어는 따로 배우고, 이야기는 그걸 써먹는 곳으로 삼았어.", "Webb 외, 2023", "https://www.cambridge.org/core/product/E38E3468FD2090B1FA3051051DE8E70C"],
  ["여러 사람의 목소리로 들어", "미국과 영국, 남자와 여자 목소리가 섞여 나와. 토익 듣기도 여러 나라 발음으로 나와.", "여러 목소리와 채점을 함께 쓰는 듣기 훈련 연구 79개를 모은 분석이 있어. 다만 목소리가 많을수록 좋은지는 연구마다 결과가 달라.", "Uchihara 외, 2025", "https://www.cambridge.org/core/product/6ABB8C1F32D88D53EA8D05A4565E76F6/core-reader"],
  ["특성은 네가 골라", "무엇을 키울지 직접 정하는 재미가 있어야 오래 가.", "연구 41개를 모은 분석에서, 스스로 고르게 하면 하고 싶은 마음과 노력이 커졌어. 고를 게 너무 많으면 효과가 줄어서 셋만 보여 줘.", "Patall 외, 2008", "https://pubmed.ncbi.nlm.nih.gov/18298272/"],
  ["단어는 많이 쓰이는 것부터", "영어에서 자주 쓰는 말과 토익에 자주 나오는 말을 기준으로 앞으로 배울 단어를 골라.", "일반 단어 약 2,800개와 토익 단어 약 1,250개를 알면 최근 토익에 나온 말의 98.5%를 안다고 해. 목록을 만든 사람들이 직접 센 숫자야.", "NGSL, TSL", "https://www.newgeneralservicelist.com/toeic-service-list"],
];
const whyHTML = () => page("왜 이렇게 공부하나", `<ol class="why">${WHY.map(w => `<li><h2>${w[0]}</h2><p>${w[1]}</p><p class="ev">${w[2]} <a href="${w[4]}" target="_blank" rel="noopener">${w[3]}</a></p></li>`).join("")}</ol><section class="sec"><h2>확실하지 않은 것도 말해 둘게</h2><p class="body">몇 점을 보장하는 공부법은 없어. 연구의 숫자는 평균이고, 사람마다 달라. 그래서 이 앱은 네가 실제로 몇 개를 기억하는지 날마다 재고, 계획보다 늦으면 <a href="#map">2년 지도</a>에 그대로 보여 줘.</p></section>`, "이 앱의 방식마다 근거가 된 연구를 적어 뒀어.");
