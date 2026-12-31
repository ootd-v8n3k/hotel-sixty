"use strict";
// ───────── 공부 화면: 한 번에 하나씩 ─────────
let ss = null, V = {}; // ss: 진행 중인 공부(저장됨), V: 지금 문제의 화면 상태(저장 안 함)
const step = () => ss.steps[ss.si];
const cur = () => ss && ss.Q[ss.qi];

// 한글 자판으로 친 영어를 되돌림: ㅑ 므 → i am
const K_CHO = "r R s e E f a q Q t T d w W c z x v g".split(" "), K_JUNG = "k o i O j p u P h hk ho hl y n nj np nl b m ml l".split(" "), K_JONG = " r R rt s sw sg e f fr fa fq ft fx fv fg a q qt t T d w c z x v g".split(" ");
const K_JAMO = "r R rt s sw sg e E f fr fa fq ft fx fv fg a q Q qt t T d w W c z x v g k o i O j p u P h hk ho hl y n nj np nl b m ml l".split(" ");
const hasHangul = s => /[\u3131-\u3163\uac00-\ud7a3]/.test(s);
const unHangul = s => s.replace(/[\u3131-\u3163\uac00-\ud7a3]/g, c => { const n = c.charCodeAt(0); if (n < 0xac00) return K_JAMO[n - 0x3131] || ""; const x = n - 0xac00; return K_CHO[Math.floor(x / 588)] + K_JUNG[Math.floor(x % 588 / 28)] + K_JONG[x % 28]; });

function newSess(kind, id) {
  const o = { kind, L: kind === "lesson" || kind === "skip" ? id : 0, W: kind === "week" || kind === "fix" ? id : 0, si: 0, Q: [], qi: 0, try: 0, known: [], fresh: [], miss: {}, soft: {}, rw: {}, rc: 0, rmiss: 0, n: 0, ok: 0, run: 0, best: 0, t: null, wrong: [], part: {}, sec: 0, at: today() };
  o.steps = kind === "lesson" ? lessonSteps(H.lessons[id]) : kind === "week" ? [...(dueKeys().length ? ["review"] : []), "week"] : [kind];
  return o;
}
// 하던 수업이나 주간 시험이 있으면 버리지 않음. 같은 것이면 이어서 하고, 복습 같은 다른 공부면 잠시 치워 뒀다가 끝난 뒤 되돌림
const BIG = o => !!o && ["lesson", "week", "skip"].includes(o.kind);
const sameSess = (o, kind, id) => BIG(o) && (kind === "week" ? o.kind === "week" && o.W === id : ["lesson", "skip"].includes(kind) && o.kind !== "week" && o.L === id);
function startSess(kind, id) {
  if (sameSess(S.hold, kind, id)) { S.sess = S.hold; S.hold = null; } if (sameSess(S.sess, kind, id)) { ss = S.sess; save(); return go("study"); }
  const o = S.sess, h = S.hold; if (BIG(o)) S.hold = o; ss = S.sess = newSess(kind, id); enterStep();
  if (!ss.Q.length && ss.steps.length === 1) { ss = S.sess = o; S.hold = h; return go("home"); } // 풀 문제가 하나도 없으면 시작하지 않음
  noteWeek(); save(); go("study");
}
const dropSess = () => { ss = S.sess = S.hold || null; S.hold = null; };
function enterStep() {
  ss.qi = 0; ss.t = null; const n = step(); ss.Q = buildStep(n, ss);
  if (n === "test" || n === "skip") ss.t = { n: ss.Q.length, ok: 0, wrong: [] };
  if (n === "listen" && dayRec().sec > 1500) ss.Q.unshift({ k: "note", h: "절반을 넘었어", p: "잠깐 일어나서 물 한 잔 마시고 와. 여기까지 다 저장돼 있어." });
  if (!canSound()) ss.Q.forEach(x => { x.hide = false; });
}
function next() {
  stopSound(); hidePop(); ss.qi++;
  while (ss.qi >= ss.Q.length) { if (!stepEnd()) return; }
  save(); renderStudy();
}
// 단계 하나가 끝났을 때. 공부가 모두 끝나면 false
function stepEnd() {
  const n = step();
  if ((n === "test" || n === "skip") && !ss.t.shown) { ss.t.shown = true; ss.t.rate = ss.t.ok / ss.t.n; ss.t.pass = ss.t.rate >= (n === "skip" ? SKIP_PASS : PASS); ss.Q.push({ k: "result" }); return true; }
  if (n === "skip" && !ss.t.pass) { S.skip[ss.L] = 1; const L = ss.L; ss = S.sess = newSess("lesson", L); ss.steps = ss.steps.filter(x => x !== "intro"); enterStep(); return true; }
  if (n === "test" && !ss.t.pass) {
    if (ss.try < 2 || ss.again) { ss.again = 0; ss.try++; ss.wrong = ss.t.wrong; ss.steps.splice(ss.si + 1, 0, "relearn", "test"); }
    else ss.weak = true;
  }
  if (n === "test") ss.last = { rate: ss.t.rate, wrong: ss.t.wrong };
  if (n === "skip") ss.last = { rate: ss.t.rate, wrong: ss.t.wrong, asked: ss.Q.filter(x => x.w).map(x => x.w) };
  ss.si++;
  if (ss.si >= ss.steps.length) { finish(); return false; }
  enterStep(); return true;
}

// ───────── 답 기록 ─────────
const wKey = w => "w:" + lc(w);
function requeue(x) {
  if ((x.re || 0) >= 2) return;
  const c = JSON.parse(JSON.stringify(x)); c.re = (c.re || 0) + 1; delete c.last; delete c.done;
  // 문장을 못 썼으면 먼저 조각으로 맞춰 보고, 그다음에 다시 씀
  if (x.k === "type" && !x.one && !x.bad && !x.vary && !x.hide && !x.re && x.ko && toks(x.en).length > 2) {
    const e = Math.min(ss.Q.length, ss.qi + 3); ss.Q.splice(e, 0, Object.assign(sOrder({ id: null, en: x.en, ko: x.ko, alt: x.acc.slice(1), L: x.L }, { easy: true }), { re: 2, back: "먼저 조각으로 맞춰 보자" }));
    return void ss.Q.splice(Math.min(ss.Q.length - (ss.Q[ss.Q.length - 1].k === "gain" ? 1 : 0), e + 3), 0, c);
  }
  if (c.k === "choice" && c.type !== "질문에 맞는 대답") { const a = c.o[c.a]; c.o = shuffle(c.o); c.a = c.o.indexOf(a); }
  if (c.k === "order") c.tiles = shuffle(c.tiles);
  const end = ss.Q.length - (ss.Q[ss.Q.length - 1].k === "gain" ? 1 : 0);
  ss.Q.splice(Math.min(end, ss.qi + 4), 0, c);
}
// 문장에서 틀린 낱말은 그 단어의 복습도 앞당김 (단어장과 문장이 이어지는 곳)
function touchWords(P) {
  for (const [a, b] of P || []) if (b && a !== b) { const e = LEX.get(baseOf(b)); if (!e) continue; if (e.L === ss.L) ss.soft[e.w] = 1; else bringForward(wKey(e.w)); }
}
// 문장을 직접 쓰면 그 안에서 잊을 때가 된 단어도 복습한 것으로 침.
// 틀린 문장에서는 제대로 쓴 단어만 치고, 복습 문장이었다면 나머지 단어는 조금 뒤에 하나씩 따로 물어봄
function creditWords(x, ok, soft, P) {
  if (x.k !== "type" || x.one || x.bad) return; const t = today(), wrote = P ? new Set(P.filter(p => p[1] && p[0] === p[1]).map(p => "w:" + baseOf(p[1]))) : null; let at = ss.qi + 3;
  for (const k of x.cover || wordsIn(x.en)) {
    const c = S.cards[k]; if (!c || c.due > t) continue; const good = ok ? !wrote || wrote.has(k) : !!wrote && wrote.has(k);
    if (ok || good) review(k, V.hint > 0 || (soft && !good) ? 2 : 3);
    else if (x.cover) { ss.Q.splice(Math.min(ss.Q.length, at), 0, wordReview(wInfo(k.slice(2)).w)); at += 2; }
  }
}
function mark(x, ok, soft, P, g) {
  const n = step(), first = !x.re; x.done = 1;
  if (first && !x.check && !x.rulecheck) { if (!ok || (soft && g && !g.ok)) noteMiss(x, kindOf(x, g), g && g.ans); else noteHit(x); } // 답한 문제를 표시해 두면, 나갔다 와도 같은 문제가 두 번 세어지지 않음
  if (first && !x.check && !x.rulecheck) recAnswer(x, ok, g);
  if (x.sid && first) markSeen(x.sid);
  if (x.check) return markCheck(x, ok);
  if (x.rulecheck) { if (ok) ss.rc++; if (!ss.Q.slice(ss.qi + 1).some(y => y.rulecheck)) ss.Q.push(...ruleScreens(H.lessons[ss.L], ss.rc === 3)); return save(); }
  const d = dayRec(); d.q++; ss.n++;
  if (ok) { d.ok++; ss.ok++; ss.run++; ss.best = Math.max(ss.best, ss.run); } else ss.run = 0;
  if (first) creditWords(x, ok, soft, P);
  if (!ok || soft) touchWords(P);
  if (n === "review" && first) for (const k of x.keys || []) {
    if (k[0] === "w") review(k, ok ? (soft ? 2 : x.one && V.t && Date.now() - V.t < 2200 + 330 * x.acc[0].length ? 4 : 3) : 1); // 바로 써낸 단어는 더 늦게 다시 나옴
    else if (!ok && !ss.rw[k]) { ss.rw[k] = 1; review(k, 1); }
    else if (ok && x.last && !ss.rw[k]) review(k, soft ? 2 : 3);
  }
  if (n === "week") { if (!ok || (soft && g && !g.ok)) (ss.keys = ss.keys || []).push(logKey(x)); const p = ss.part[x.part] || (ss.part[x.part] = [0, 0]); p[1]++; if (ok) p[0]++; else { (x.keys || []).forEach(bringForward); if (x.L) ss.wrong.push({ L: x.L }); else if ((x.keys || [])[0]) ss.wrong.push({ L: +x.keys[0].slice(2) }); } }
  if (x.old && !ok && first) bringForward(ruleKey(x.L));
  if (x.w && !ok) ss.miss[x.w] = (ss.miss[x.w] || 0) + 1;
  const half = ok && g && !g.ok ? 0.5 : 0; // 시험에서 철자나 띄어쓰기가 하나 틀리면 반 점
  if (x.test && ss.t && x.tp) { const p = (ss.t.part = ss.t.part || {})[x.tp] || (ss.t.part[x.tp] = [0, 0]); p[1]++; if (ok) p[0] += half || 1; }
  if (x.test) { if (ss.t) { if (ok) { ss.t.ok += half || 1; if (half) (ss.t.slip = ss.t.slip || []).push({ en: x.en, ans: g.ans }); } else { ss.t.wrong.push({ w: x.w || null, sid: x.sid || null, en: x.en || x.w, ko: x.koA || x.ko }); if (!x.w) ss.rmiss++; } } }
  else if (!ok) requeue(x);
  save();
}
function markCheck(x, ok) {
  if (x.check === 1 && ok) ss.Q.splice(ss.qi + 1, 0, Object.assign(wType(x.w, { dk: true }), { check: 2, type: "아는 단어인지 확인", ask: "그럼 영어로도 쓸 수 있어?" }));
  else (ok ? ss.known : ss.fresh).push(x.w);
  if (!ss.Q.slice(ss.qi + 1).some(y => y.check)) {
    const L = H.lessons[ss.L], all = L.words.map(a => a[0]), F = all.filter(w => ss.fresh.includes(w)), k = all.length - F.length;
    ss.Q.push(F.length ? { k: "note", h: `오늘 새로 배울 단어 ${F.length}개`, p: (k ? `${k}개는 이미 알고 있으니 건너뛰고 복습 때만 만나자. ` : "") + "세 개씩 보고, 바로 뜻과 철자를 확인할 거야.", ws: F } : { k: "note", h: "오늘 단어는 다 알고 있어", p: "단어 연습은 건너뛰고 바로 규칙으로 가자.", ws: [] }, ...wordDrill(F, L));
    if (!canSound()) ss.Q.forEach(y => { y.hide = false; });
  }
  save();
}

// ───────── 끝낼 때 ─────────
let fin = null;
function finish() {
  const k = ss.kind; const c = {}; S.log.filter(e => e.at === today() && e.k !== "unsure" && e.k !== "blank").forEach(e => { c[e.k] = (c[e.k] || 0) + 1; }); const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
  fin = { top: top && top[1] > 1 ? top[0] : "", kind: k, L: ss.L, W: ss.W, n: ss.n, ok: ss.ok, best: ss.best, sec: ss.sec, chain: weekChain() };
  if (k === "lesson" || k === "skip") finishLesson(H.lessons[ss.L], k === "skip");
  if (k === "week") {
    const weak = {}; ss.wrong.forEach(x => { weak[x.L] = (weak[x.L] || 0) + 1; });
    fin.weak = Object.keys(weak).filter(i => weak[i] >= 2).map(Number); S.week[ss.W] = { at: today(), part: ss.part, weak: fin.weak, miss: S.log.filter(e => e.at === today() && e.k !== "unsure" && (ss.keys || []).includes(e.key)).map(e => e.key) }; fin.part = ss.part; fin.miss = S.week[ss.W].miss.length;
  }
  if (paceKey() === "exam") dayRec().fin = 1;
  noteWeek(); S.streakBest = Math.max(S.streakBest, weekChain());
  dropSess(); save(); fileWrite(); go("end");
}
function finishLesson(L, skip) {
  const bad = new Set((ss.last.wrong || []).filter(x => x.w).map(x => x.w)); let known = 0;
  for (const a of L.words) {
    const w = a[0], k = skip ? ss.last.asked.includes(w) : ss.known.includes(w);
    const g = bad.has(w) ? 1 : ss.miss[w] || ss.soft[w] ? 2 : k ? 4 : 3; if (g === 4) known++; review(wKey(w), g);
  }
  review(ruleKey(L.id), ss.weak ? 1 : ss.try || ss.rmiss > 1 ? 2 : skip || (ss.rc === 3 && !ss.rmiss) ? 4 : 3);
  const first = !S.done[L.id]; S.done[L.id] = { at: today(), rate: ss.last.rate, try: ss.try, weak: !!ss.weak, skip, sec: ss.sec };
  if (first) gainPick();
  Object.assign(fin, { rate: ss.last.rate, weak: !!ss.weak, first, words: L.words.length, known });
}

// ───────── 화면 조각 ─────────
const enW = (t, o = {}) => (String(t).match(/[A-Za-z]+(?:['’][A-Za-z]+)?|\d+|_+|[^A-Za-z\d_]+/g) || []).map(m => {
  if (/^_/.test(m)) return `<span class="slot">${o.fill ? esc(o.fill) : "&nbsp;"}</span>`;
  const a = /^[A-Za-z]/.test(m) && analyze(m); if (!a) return esc(m);
  const e = LEX.get(a.base); return `<span class="w${o.L && e && e.L === o.L ? " new" : ""}${o.pen && o.pen.has(a.base) ? " hl" : ""}" data-w="${esc(m)}">${esc(m)}</span>`;
}).join("");
const sndBtn = (t, who = "", label = "듣기", cls = "") => `<button class="snd ${cls}" data-say="${esc(t)}" data-who="${esc(who)}" aria-label="${label}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor"/><path d="M15 9a4.200 4.200 0 0 1 0 6M17.600 6.400a8 8 0 0 1 0 11.200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;
// 끊어 읽기: "I:나는 / *am:~이다 / a student:학생"
const glossRow = g => `<div class="gl">${g.split(" / ").map(p => { const v = p[0] === "*"; if (v) p = p.slice(1); const i = p.indexOf(":"); return `<span class="${v ? "v" : ""}"><b class="en">${enW(p.slice(0, i))}</b><i>${esc(p.slice(i + 1))}</i></span>`; }).join("")}</div>`;
const exBlock = x => `<div class="ex">${sndBtn(x[0].replace(" - ", " "))}<div>${glossRow(x[1])}<p class="ko">${esc(x[2])}</p></div></div>`;
const optHTML = (o, i) => `<button class="opt" data-i="${i}"><kbd>${o.dk ? 0 : i + 1}</kbd><span class="${o.en ? "en" : ""}">${esc(o.t)}</span></button>`;
const optsHTML = O => `<div class="opts">${O.map(optHTML).join("")}</div>`;
const nextBtn = (t = "계속") => `<button class="btn main" data-act="next">${t}</button>`;
const lines = L => L.story.lines.map(a => [a[1], a[0]]).filter(a => a[0]);

const VIEW = {
  note: x => `<div class="card"><h1>${esc(x.h)}</h1><p class="lead">${esc(x.p)}</p>${x.ws && x.ws.length ? `<p class="wl en">${x.ws.map(esc).join(" · ")}</p>` : ""}${nextBtn()}</div>`,
  intro: x => {
    const L = H.lessons[x.L], P = H.lessons[x.L - 1], tease = L.story.lines.find(a => a[0] === "*"), last = P && P.story.lines.filter(a => a[1]).slice(-1)[0];
    return `<div class="card"><p class="eyebrow">${L.id}호</p><h1>${esc(L.t)}</h1><p class="lead">오늘이 끝나면 ${esc(L.can)}</p>
      <div class="scene">${last ? `<p class="nar">지난 이야기의 마지막 말</p><p class="en line">${esc(last[1])}</p><p class="ko">${esc(last[0] === "Man" ? "남자" : last[0])}: ${esc(last[2])}</p>` : ""}<p class="nar"><b>오늘 이야기, ${esc(L.story.t)}</b><br>${esc(tease ? tease[2] : "")}</p></div>
      <p class="sub">다음 장면은 오늘 단어와 규칙을 배우고 나면 영어로 읽을 수 있어.</p>${nextBtn("시작")}</div>`;
  },
  teach: x => { const e = wInfo(x.w); return `<div class="card teach"><div class="top"><div><div class="tw"><h1 class="en">${esc(e.w)}</h1>${sndBtn(e.w, "", "단어 듣기", "big")}</div><p class="rd">${esc(e.read)} <span class="en">${esc(e.ch)}</span></p><p class="mean">${esc(e.ko)}</p></div>${ICON[lc(e.w)] ? ico(ICON[lc(e.w)]) : ""}</div>
      <div class="ex">${sndBtn(e.ex)}<div><p class="en line">${enW(e.ex)}</p><p class="ko">${esc(e.exko)}</p></div></div>${e.note ? `<p class="tip">${esc(e.note)}</p>` : ""}
      <form class="ans" data-copy="1"><input class="en" id="in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="위의 단어를 보고 한 번 쓰기"><button class="btn main">다음</button></form><p class="msg" id="msg">보고 한 번 써 봐.</p></div>`; },
  see: x => { const R = H.lessons[x.L].rule, s = R.see; return `<div class="card wide"><p class="eyebrow">규칙 찾기</p><p class="lead">${esc(s.p)}</p><div class="rows">${s.rows.map(r => `<div class="ex">${sndBtn(r[0])}<div><p class="en line">${enW(r[0])}</p><p class="ko">${esc(r[1])}</p></div></div>`).join("")}</div><h2>${esc(x.qq.ask)}</h2>${optsHTML(x.qq.o)}</div>`; },
  rule: x => { const s = H.lessons[x.L].rule.steps[x.i]; return `<div class="card wide"><p class="eyebrow">${esc(H.lessons[x.L].rule.name)} ${x.i + 1}/${H.lessons[x.L].rule.steps.length}</p><h1>${esc(s.h)}</h1>${ruleBody(H.lessons[x.L], x.i)}<div class="try"><h2>${enMix(x.qq.ask)}</h2>${optsHTML(x.qq.o)}</div></div>`; },
  exc: x => { const R = H.lessons[x.L].rule; return `<div class="card wide"><p class="eyebrow">${esc(R.name)}</p><h1>여기서 많이 헷갈려</h1><div class="excs">${R.exc.map(e => `<section><h2>${enMix(e[0])}</h2><p class="body">${enMix(e[1])}</p><div class="ex">${sndBtn(e[2])}<p class="en line">${enW(e[2])}</p></div></section>`).join("")}</div>${nextBtn()}</div>`; },
  sum: x => { const R = H.lessons[x.L].rule; return `<div class="card"><p class="eyebrow">한눈에</p><h1>${esc(R.name)}</h1><ul class="sum">${R.sum.map(s => `<li>${enMix(s)}</li>`).join("")}</ul>${x.own ? `${pairCard(H.lessons[x.L])}<div class="try"><h2>${esc(x.qq.ask)}</h2>${optsHTML(x.qq.o)}</div>` : nextBtn("문제 풀러 가기")}</div>`; },
  snd: x => { const s = H.lessons[x.L].snd; return `<div class="card"><p class="eyebrow">오늘의 소리</p><h1>${esc(s.h)}</h1><p class="lead">${esc(s.p)}</p><div class="rows">${s.ex.map(e => `<div class="ex">${sndBtn(e)}<p class="en line">${enW(e)}</p></div>`).join("")}</div>${nextBtn()}</div>`; },
  read: x => { const L = H.lessons[x.L]; return `<div class="card wide story"><p class="eyebrow">${L.id}화</p><h1>${esc(L.story.t)}</h1><p class="sub">먼저 뜻을 안 보고 끝까지 읽어 봐. 막히는 단어는 눌러 보면 돼.${L.id > 1 ? ` <span class="newkey">밑줄</span> 친 단어는 오늘 배운 거야.` : " 전부 오늘 배운 단어로만 되어 있어."}${tr("pen") && penSet().size ? ` <span class="hl">노란 단어</span>는 네가 자주 틀리는 거야.` : ""}</p><div class="tools"><button class="btn" data-act="playall">전체 듣기</button><button class="btn" data-act="allko">뜻 모두 보기</button></div>${scriptHTML(L)}${nextBtn("다 읽었어, 문제 풀기")}</div>`; },
  gain: x => { const L = H.lessons[x.L], T = lines(L).flatMap(a => toks(a[0])).filter(t => !NAMES[lc(t)] && !/^\d/.test(t)), nw = uniq(T.map(baseOf).flatMap(b => b.split(" ")).filter(b => LEX.get(b)?.L === L.id)); return `<div class="card"><h1>방금 영어 ${T.length}단어를 읽었어</h1><p class="lead">번역 없이, 전부 지금까지 배운 말로만 된 글이었어. 오늘 새로 배운 단어도 ${nw.length}개 들어 있었어.</p><p class="wl en">${nw.map(w => esc(LEX.get(w).w)).join(" · ")}</p>${nextBtn("확인 시험 보러 가기")}</div>`; },
  result: () => {
    const t = ss.t, skip = step() === "skip", W = t.wrong, third = !t.pass && !skip && ss.try >= 2;
    const slip = t.slip || [], head = t.pass ? (t.ok === t.n ? "통과. 하나도 안 틀렸어" : "통과") : skip ? "아직 배울 게 있어" : "아직 통과는 아니야";
    const say = t.pass ? (W.length ? "틀린 건 내일 복습에 먼저 나와." : slip.length ? "문장은 다 만들었어. 철자만 다듬으면 돼." : "처음 보는 문장까지 다 맞혔어.") : skip ? "이 방은 처음부터 차근차근 배우자. 이미 아는 단어는 그때도 건너뛸 수 있어." : third ? "세 번이나 봤으니 이제 네가 골라. 한 번 더 배우고 시험을 봐도 되고, 다음 방을 열어도 돼. 다음 방을 열면 여기서 틀린 규칙은 내일부터 복습에 자주 나와." : `통과하려면 ${Math.ceil(t.n * PASS)}개가 필요해. 틀린 것만 다시 배우고, ${ss.try ? "문제 모양을 바꿔서" : "다른 문장으로"} 한 번 더 보자.`;
    const part = t.part ? `<ul class="bars">${["단어", "빈칸", "문장", "듣기"].filter(k => t.part[k]).map(k => `<li><span>${k}</span><i style="--p:${Math.round(t.part[k][0] / t.part[k][1] * 100)}%"></i><b>${t.part[k][0]}/${t.part[k][1]}</b></li>`).join("")}</ul>` : "";
    return `<div class="card"><h1>${head}</h1><p class="score"><b>${t.ok}</b> / ${t.n} <span>합격선 ${Math.ceil(t.n * (skip ? SKIP_PASS : PASS))}개</span></p>${part}<p class="lead">${say}</p>${W.length ? `<ul class="wrongs">${W.map(w => `<li><span class="en">${esc(w.en)}</span><span>${esc(w.w ? wInfo(w.w).ko : w.ko || "")}</span></li>`).join("")}</ul>` : ""}${slip.length ? `<p class="body">철자나 띄어쓰기가 하나 틀린 문장은 반 점이야.</p><ul class="wrongs">${slip.map(w => `<li><span class="en">${esc(w.en)}</span><span>내 답 <span class="en">${esc(w.ans)}</span></span></li>`).join("")}</ul>` : ""}${third ? `<div class="more"><button class="btn main" data-act="again">한 번 더 배우고 시험 보기</button><button class="btn" data-act="next">다음 방 열기</button></div>` : nextBtn(t.pass ? "마치기" : skip ? "처음부터 배우기" : "틀린 것 다시 배우기")}</div>`;
  },
  choice: x => `<div class="card q${x.pair ? " pairq" : ""}">${eyebrow(x)}${x.pre ? `<p class="body pre">${esc(x.pre)}</p>` : ""}${x.doc ? docHTML(x.doc) : ""}<h1 class="ask">${x.doc ? enMix(x.ask) : esc(x.ask)}</h1>${x.play || x.p2 ? `<div class="hear">${x.p2 ? `<button class="snd big" data-act="p2" aria-label="다시 듣기">${sndBtn("").replace(/^<button[^>]*>|<\/button>$/g, "")}</button>` : sndBtn(x.play, "", "다시 듣기", x.hide ? "big" : "")}${x.big ? `<p class="en big">${esc(x.big)}</p>` : ""}</div>` : x.big ? `<p class="en big">${esc(x.big)}</p>` : ""}${x.gap ? `<p class="en gap">${enW(x.gap)}</p>` : ""}${x.ko && !x.noKo ? `<p class="ko">${esc(x.ko)}</p>` : ""}${x.story ? `<button class="link" data-act="peekstory">이야기 다시 보기</button>` : ""}${optsHTML(x.o)}</div>`,
  order: x => `<div class="card q">${eyebrow(x)}<h1 class="ask">${enMix(x.ask)}</h1>${x.play ? `<div class="hear">${sndBtn(x.play, "", "다시 듣기", "big")}</div>` : ""}${x.ko ? `<p class="kobig">${esc(x.ko)}</p>` : ""}${x.trap ? `<p class="sub">안 쓰는 단어가 하나 섞여 있어.</p>` : ""}<div class="line-in en" id="built"></div><div class="tiles en" id="tiles"></div><button class="btn main" data-act="order">확인</button></div>`,
  type: x => `<div class="card q">${eyebrow(x)}<h1 class="ask">${enMix(x.ask)}</h1>${x.play ? `<div class="hear">${sndBtn(x.play, "", "다시 듣기", "big")}<button class="link" data-act="slow">천천히 듣기</button></div>` : ""}${x.bad ? `<p class="en bad">${esc(x.bad)}</p>` : ""}${x.gap ? `<p class="en gap">${enW(x.gap)}</p>` : ""}${x.ko ? `<p class="${x.gap || x.bad ? "ko" : "kobig"}">${esc(x.ko)}</p>` : ""}${x.hint ? `<p class="hint en">${esc(x.hint)}</p>` : ""}
      <form class="ans"><input class="en" id="in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="영어로 답 쓰기"><button class="btn main">확인</button></form><p class="msg" id="msg"></p>
      <p class="helps">${!x.one && !x.test ? `<button class="link" data-act="hint">힌트 보기</button>` : ""}<button class="link" data-act="giveup">모르겠어</button></p></div>`,
};
// 문제 위의 작은 글: 문제 종류와, 앞에서 배운 것이면 어느 방 것인지
const eyebrow = x => { const id = x.w ? wInfo(x.w).L : x.L, L = H.lessons[id], b = x.back || ((step() === "review" || x.old || step() === "mix") && L && !x.p2 ? `${id}호 '${L.t}'에서 배운 것` : ""); return `<p class="eyebrow">${esc(x.type)}${b ? ` <span>${esc(b)}</span>` : ""}</p>`; };
// 규칙 한 단계의 설명: 글, 순서 그림(첫 예문), 나머지 예문, 필요하면 그림
const ruleBody = (L, i) => { const s = L.rule.steps[i], op = orderPic(s.ex[0]), pc = (L.pic || {})[i]; return `${s.p.map(p => `<p class="body">${esc(p)}</p>`).join("")}${pc ? PICS[pc] : ""}<div class="rows">${op && !pc ? `<div class="exo">${op}<div class="ex">${sndBtn(s.ex[0][0])}<div><p class="en line">${enW(s.ex[0][0])}</p><p class="ko">${esc(s.ex[0][2])}</p></div></div></div>` : exBlock(s.ex[0])}${s.ex.slice(1).map(exBlock).join("")}</div>`; };
const pairCard = L => pairsOf(L).map(p => `<dl class="when">${[p.A, p.B].map(r => `<div><dt class="en">${esc(r[0] === "(없음)" ? (L.id === 7 ? "안 씀" : "안 붙임") : r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join("")}</dl>`).join("");
const enMix = s => esc(s).replace(/[A-Za-z][A-Za-z'’]*(?:[ ,]+[A-Za-z][A-Za-z'’]*)*/g, m => `<b class="en">${m}</b>`).replace(/&<b class="en">(quot|amp|lt|gt)<\/b>;/g, "&$1;");
const WHO = { Man: "남자", Woman: "여자", "Mr. Han": "Mr. Han", N: "" };
const scriptHTML = L => `<div class="script">${L.story.lines.map((a, i) => a[0] === "*" ? `<p class="nar">${esc(a[2])}</p>` : `<div class="sl" data-n="${i}"><span class="who">${esc(WHO[a[0]] ?? a[0])}</span><div><p class="en line">${enW(a[1], { L: L.id > 1 ? L.id : 0, pen: penSet() })}</p><p class="ko" hidden>${esc(a[2])}</p></div><span class="sb">${sndBtn(a[1], a[0])}<button class="link" data-act="lineko">뜻</button></span></div>`).join("")}</div>`;
const docHTML = id => { const r = H.weeks[id].read; return `<div class="doc en"><p class="dh">${esc(r.head)}</p>${r.lines.map(l => `<p>${V.docW ? enW(l) : esc(l)}</p>`).join("")}</div>`; };

// 지금 단계가 얼마나 갔는지. 확인 문제 뒤에 배울 것이 덧붙어도 막대가 뒤로 가지 않게 함
function stepPct() {
  const c = ss.Q.filter(y => y.check || y.rulecheck).length, k = step() === "words" || step() === "rule" ? 30 : 0;
  return Math.round(!k ? ss.qi / ss.Q.length * 100 : ss.qi < c ? ss.qi / c * k : k + (ss.qi - c) / Math.max(1, ss.Q.length - c) * (100 - k));
}
// ───────── 그리기 ─────────
function renderStudy() {
  if (!ss) return go("");
  if (cur() && cur().done) return next();
  const x = cur(); V = { t: Date.now(), done: false, built: [], hint: 0 };
  const names = []; ss.steps.forEach((n, i) => { if (n !== "relearn" && !(n === "test" && names.some(a => a.n === "test"))) names.push({ n, i }); });
  const testI = ss.steps.indexOf("test"), at = i => (step() === "relearn" || (step() === "test" && i === testI) ? i === testI : i === ss.si), past = i => i < ss.si && !at(i);
  $("#app").innerHTML = `<div class="study"><header class="bar"><button class="link exit" data-act="exit">호텔로</button><ol class="steps">${names.map(a => `<li class="${at(a.i) ? "now" : past(a.i) ? "past" : ""}"><span>${STEPS[a.n].name}</span><i style="--p:${at(a.i) ? stepPct() : past(a.i) ? 100 : 0}%"></i></li>`).join("")}</ol><p class="mins"><button class="link" data-act="ask">질문 적기</button><b id="mins">${Math.floor(dayRec().sec / 60)}</b>분</p></header><main class="stage" tabindex="-1">${VIEW[x.k](x)}</main><footer class="fb" id="fb" hidden></footer></div>`;
  window.scrollTo(0, 0);
  if (x.k === "order") drawTiles(); drawOrd(); belowCue();
  const inp = $("#in"); if (inp) inp.focus(); else $(".stage").focus({ preventScroll: true });
  if (S.set.auto || x.hide) autoPlay(x);
}
// 설명이 길어서 문제가 화면 아래에 있으면 알려 줌
function belowCue() {
  const t = $(".stage .try, .stage .opts"), under = () => t.getBoundingClientRect().top > innerHeight - 90; if (!t || !under()) return;
  const b = document.createElement("button"); b.className = "cue"; b.textContent = (S.set.fs || 1) > 1 ? "문제 ↓" : "읽고 나면 아래에 문제가 있어 ↓"; b.onclick = () => t.scrollIntoView({ block: "center", behavior: "smooth" }); $(".study").append(b);
  const f = () => { if (!b.isConnected || !under()) { b.remove(); removeEventListener("scroll", f); } }; addEventListener("scroll", f, { passive: true });
}
function autoPlay(x) {
  if (x.k === "teach") say([[wInfo(x.w).w, ""], [wInfo(x.w).ex, ""]], { pause: 500 });
  else if (x.p2) playP2(x);
  else if (x.play) say(x.play, { rate: earRate(x) });
}
const playP2 = x => say([[x.p2[0], "Woman"], ["A.", ""], [x.p2[1][0], "Man"], ["B.", ""], [x.p2[1][1], "Man"], ["C.", ""], [x.p2[1][2], "Man"]], { pause: 450 });
function drawTiles() {
  const x = cur(), used = new Set(V.built);
  $("#built").innerHTML = V.built.map((i, n) => `<button class="tile" data-un="${n}">${esc(x.tiles[i])}</button>`).join("") + `<span class="end">${V.built.length ? x.end : ""}</span>`;
  $("#tiles").innerHTML = x.tiles.map((t, i) => `<button class="tile" data-ti="${i}" ${used.has(i) ? "disabled" : ""}><kbd>${i + 1}</kbd>${esc(t)}</button>`).join("");
}
// 아래쪽 풀이 칸
function feedback(ok, html, o = {}) {
  V.done = true; V.at = Date.now(); const f = $("#fb"); f.hidden = false; f.className = "fb " + (o.soft ? "soft" : ok ? "ok" : "no");
  const run = ok && ss.run >= 5 && ss.run % 5 === 0 ? `<span class="run">${ss.run}개 연속</span>` : "";
  const x = cur(), mine = !ok && !o.giveup && x.acc && !(x.one && x.play) ? `<button class="link" data-act="askme">내 답도 맞지 않아?</button>` : ok && !o.soft && logKey(x) && !x.qq && !x.check ? `<button class="link" data-act="unsure">맞혔는데 헷갈렸어</button>` : "";
  f.innerHTML = `<div class="in"><div class="tx"><h2>${o.head || (ok ? "맞았어" : "아쉬워")}${run}</h2>${html}</div><div class="go">${nextBtn()}${mine}</div></div>`;
  $(".stage").classList.add("answered"); const i = $("#in"); if (i) i.disabled = true; $("#fb .btn").focus({ preventScroll: true });
  // 내 답과 풀이가 함께 보이게: 풀이 칸이 덮는 만큼 문제를 위로 올림
  const ob = $(".stage .opts") || $(".stage .ans") || $(".stage .line-in"), over = ob ? ob.getBoundingClientRect().bottom + 14 - f.getBoundingClientRect().top : 0; if (over > 0) window.scrollBy(0, over);
}
const answerLine = (en, ko, who) => `<div class="al">${sndBtn(en.replace(" - ", " "), who || "")}<p><span class="en">${enW(en)}</span>${ko ? `<span class="ko">${esc(ko)}</span>` : ""}</p></div>`;

function choose(i) {
  const x = cur(); if (V.done) return; const Q = x.qq || x, o = Q.o[i]; if (!o) return; const ok = i === Q.a, bt = document.querySelectorAll(".opt"); V.done = true;
  bt[Q.a].classList.add("good"); if (!ok) bt[i].classList.add("wrong"); bt.forEach(b => { b.disabled = true; });
  if (x.qq) { if (S.set.auto) stopSound(); return feedback(ok, `<p>${enMix(o.why)}</p>${ok ? "" : `<p>정답은 ${enMix(Q.o[Q.a].t)}. ${enMix(Q.o[Q.a].why.replace(/^맞아\. /, ""))}</p>`}`); }
  mark(x, ok, false, null, { ans: o.dk ? "" : o.full || o.t, giveup: o.dk ? 1 : 0, ok });
  if (x.check || (x.rulecheck && o.dk)) { if (x.play) stopSound(); return void setTimeout(() => cur() === x && next(), ok ? 450 : 900); }
  let h = "";
  if (x.p2) h = `<div class="p2">${answerLine(x.en, x.koA, "Woman")}${x.o.map((y, j) => `<p class="${j === x.a ? "y" : ""}"><b class="en">${y.t}. ${esc(y.full)}</b> ${esc(y.fullKo)}<br><span>${enMix(y.why)}</span></p>`).join("")}</div>`;
  else {
    if (o.why && !(ok && x.w)) h += `<p>${enMix(o.why)}</p>`;
    if (!ok && x.pair) { const p = pairAt(H.lessons[x.L], x.pair - 1)[0], r = lc(x.o[x.a].t) === lc(p.A[0]) ? p.A : p.B; h += `<p>${r[0] === "(없음)" ? `${enMix(r[1])}는 ${x.L === 7 ? "am을 안 써" : "안 붙여"}.` : `${enMix(r[0])}${josa(r[0], "은", readOf(r[0]))} ${enMix(r[1])} 써.`}</p>`; }
    else if (!ok && x.o[x.a].why) h += `<p>정답은 ${enMix(x.o[x.a].t)}. ${enMix(x.o[x.a].why)}</p>`;
    else if (!ok && !x.en) h += `<p>정답은 ${enMix(x.o[x.a].t)}</p>`;
    if (x.story && !ok) { const l = H.lessons[x.story].story.lines[x.line]; h += answerLine(l[1], l[2], l[0]); }
    else if (x.en) h += answerLine(x.en, x.koA || x.ko);
    else if (x.w && !x.gap) { const e = wInfo(x.w); h += answerLine(e.w, `${e.ko} (${e.read})`); }
  }
  feedback(ok, h); if (x.hide && x.en && !ok && S.set.auto) say(x.en.replace(" - ", " "), { rate: 0.8 }); else if (x.gap && x.en && S.set.auto) say(x.en.replace(" - ", " "));
}
function submitText(raw, giveup) {
  const x = cur(); if (V.done) return; let t = raw.trim(); if (hasHangul(t)) { t = unHangul(t); $("#in").value = t; }
  if (!t && !giveup) { const i = $("#in"); i.classList.remove("shake"); void i.offsetWidth; i.classList.add("shake"); return; }
  if (x.k === "teach") { if (lc(t) === lc(x.w)) return next(); $("#msg").textContent = `한 글자씩 보고 다시 써 봐: ${x.w}`; const i = $("#in"); i.select(); return; }
  if (!giveup && !V.syn && synOf(x, t)) { V.syn = 1; $("#msg").textContent = `뜻은 맞아. 여기서 묻는 건 ${x.w[0]}로 시작하는 다른 단어야. 다시 써 봐.`; $("#in").select(); return; }
  const g = giveup ? { ok: false, why: [], best: x.acc[0], diff: null, giveup: 1 } : gradeText(t, x.acc);
  if (x.one && !giveup) g.typo = typoOf(lc(t), lc(x.acc[0])); g.ans = t; V.ans = t;
  const pass = g.ok || (g.almost && (!x.one || g.space)), soft = pass && (!g.ok || V.hint > 0);
  mark(x, pass, soft, g.diff, g); let h = "";
  if (g.ok) { if (!x.one && !x.bad && canon(t) !== canon(x.acc[0])) h += `<p>네 답도 맞아. 이렇게 쓰기도 해.</p>`; if (x.note && x.bad) h += `<p>${enMix(x.note)}</p>`; if (g.apo) h += `<p>작은따옴표는 여기에 찍어: <b class="en">${esc(g.apo.replace(/^i'/, "I'"))}</b></p>`; if (/(^|\s)i(?=['’\s]|$)/.test(t) && !x.one && !ss.cap) { ss.cap = 1; h += `<p>글로 쓸 때 '나'라는 <b class="en">I</b>는 어디에 있든 대문자야.</p>`; } if (V.hint) h += `<p>힌트를 보고 맞혔어. 다음에는 힌트 없이 해 보자.</p>`; if (/\?$/.test(x.acc[0]) && !/\?\s*$/.test(t) && x.type !== "받아쓰기") h += `<p>묻는 문장이니까 끝에 ?를 붙이면 완벽해.</p>`; }
  else {
    if (!x.one) h += g.why.map(w => `<p>${w}</p>`).join(""); else if (!giveup && analyze(t) && gloss(t)) h += `<p><b class="en">${esc(t)}</b>${josa(t, "은", gloss(t).read)} '${esc(gloss(t).ko)}'${josa(gloss(t).ko, "이야")}.</p>`; if (x.bad && x.note && !pass) h += `<p>${enMix(x.note)}</p>`;
    if (!giveup && !x.one) h += diffHTML(g.diff);
    if (x.one && g.typo && spellWhy(t, x.acc[0])) h += `<p>${spellWhy(t, x.acc[0])}</p>`;
    if (x.one && !pass) { const e = wInfo(x.w); h += `<p class="spell">${sndBtn(e.w)}${giveup ? "" : `<s class="en">${esc(t)}</s>`}<b class="en">${esc(e.w)}</b><span class="en">${esc(e.ch)}</span><span>${esc(e.read)}</span></p>`; }
  }
  const en = x.en || x.acc[0]; if (!x.one || pass || x.gap) h += answerLine(en, x.vary ? "" : x.koA || x.ko || (x.w ? wInfo(x.w).ko : ""));
  feedback(pass, h, { soft: soft && !g.ok, giveup, head: g.space ? "띄어쓰기만 고치면 완벽해" : g.almost && pass ? "철자 하나만 고치면 완벽해" : giveup ? "이렇게 써" : null }); if (S.set.auto) say(en);
}
function submitOrder() {
  const x = cur(); if (V.done || !V.built.length) return; const t = V.built.map(i => x.tiles[i]).join(" "), g = gradeText(t, x.acc); g.ans = V.ans = t; mark(x, g.ok, false, null, g);
  feedback(g.ok, (g.ok ? "" : g.why.map(w => `<p>${w}</p>`).join("") + diffHTML(g.diff)) + (g.ok && canon(t) !== canon(x.en) ? "<p>네 답도 맞아. 이렇게 쓰기도 해.</p>" : "") + answerLine(x.en, x.koA)); if (S.set.auto) say(x.en);
}
function showHint() {
  const x = cur(), T = strip(x.acc[0]).split(/\s+/); V.hint++; const n = V.hint - 1;
  $("#msg").innerHTML = `<span class="en">${T.map((t, i) => (i < n ? esc(t) : esc(t[0]) + "_".repeat(Math.max(0, t.replace(/[^A-Za-z]/g, "").length - 1)))).join(" ")}</span>`; $("#in").focus();
}
