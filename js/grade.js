"use strict";
// ───────── 직접 쓴 영어 채점: 맞았는지, 어디가 왜 틀렸는지 ─────────
const rawToks = s => toks(s).map(lc);
// 줄인 말을 풀어서 비교: I'm = I am
const expand = ts => ts.flatMap(t => (CONTR[t] ? CONTR[t].split(" ") : [t]));
const canon = s => expand(rawToks(s)).join(" ");
const same = (a, b) => canon(a) === canon(b);
function edit(a, b) { // 글자 몇 개가 다른지 (이웃 글자 바뀜은 1개로)
  const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, (_, i) => [i, ...Array(m).fill(0)]);
  for (let j = 0; j <= m; j++) D[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1);
  }
  return D[n][m];
}
const isWord = t => !!analyze(t);
const typoOf = (a, b) => { if (a === b || isWord(a)) return false; const d = edit(a, b), L = b.length; return L <= 2 ? false : L <= 4 ? d <= 1 : L <= 6 ? d <= 2 : d <= 3; };
// 두 문장을 낱말끼리 짝지음
function align(A, B) {
  const n = A.length, m = B.length, cost = (a, b) => (a === b ? 0 : typoOf(a, b) || baseOf(a) === baseOf(b) || (BE.has(a) && BE.has(b)) || (ART.has(a) && ART.has(b)) ? 0.6 : 1.5);
  const D = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) D[i][0] = i; for (let j = 1; j <= m; j++) D[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + cost(A[i - 1], B[j - 1]));
  const out = []; let i = n, j = m;
  while (i || j) {
    if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - cost(A[i - 1], B[j - 1])) < 1e-9) { out.push([A[--i], B[--j]]); }
    else if (i && Math.abs(D[i][j] - D[i - 1][j] - 1) < 1e-9) out.push([A[--i], null]);
    else out.push([null, B[--j]]);
  }
  return { pairs: out.reverse(), cost: D[n][m] };
}
const BE = new Set(["am", "is", "are"]), ART = new Set(["a", "an", "the"]);
const koOf = t => { const g = gloss(t); return g ? g.ko : ""; };
const show = t => (t === "i" ? "I" : NAMES[t] && t !== "mr" ? t[0].toUpperCase() + t.slice(1) : t === "mr" ? "Mr." : t === "english" || t === "korean" ? t[0].toUpperCase() + t.slice(1) : t);
const q = t => `<b class="en">${esc(show(t))}</b>`;
const readOf = t => { const a = analyze(t); if (!a) return t; const e = LEX.get(a.base); return e && a.kind === "base" ? e.read : t; };
const J = (t, k) => q(t) + josa(t, k, readOf(t));

function subjectHint(B) { // 정답 문장의 주인공을 보고 am, is, are 이유 말하기
  const i = B.findIndex(t => BE.has(t)); if (i < 0) return "";
  const be = B[i]; let s = i > 0 ? B.slice(0, i).filter(t => t !== "not") : [B[i + 1]];
  if (i > 0 && ["what", "who", "where", "how", "when"].includes(B[0])) s = B.slice(i + 1, i + 2);
  const one = s[s.length - 1] || "";
  if (be === "am") return `${q("i")} 뒤에는 언제나 ${q("am")}이야.`;
  if (be === "are") return s.includes("and") ? `둘이니까 ${q("are")}야.` : one === "you" ? `${q("you")} 뒤에는 ${q("are")}야.` : ["we", "they"].includes(one) ? `${J(one, "은")} 여러 명이라 ${q("are")}야.` : `여러 명, 여러 개일 때는 ${q("are")}야.`;
  return `주인공이 하나(한 명)일 때는 ${q("is")}야.`;
}
// 철자가 어떻게 다른지 하나만 짚어 줌: 자리 바뀜, 빠짐, 더 들어감, 다른 글자
function spellWhy(a, b) {
  a = lc(a); b = lc(b); const L = s => `<b class="en">${esc(s)}</b>`; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const nth = i === 0 ? "맨 앞" : i >= b.length - 1 ? "맨 끝" : `${i + 1}번째`;
  if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return `${L(b[i])}${josa(b[i], "과", LNAME[b[i]])} ${L(b[i + 1])}의 자리가 바뀌었어. ${L(b.slice(Math.max(0, i - 1), i + 3))} 순서야.`;
  if (a.length === b.length - 1 && a.slice(i) === b.slice(i + 1)) return `${nth} 글자 ${L(b[i])}${josa(b[i], "이", LNAME[b[i]])} 빠졌어.`;
  if (a.length === b.length + 1 && a.slice(i + 1) === b.slice(i)) return `${L(a[i])}${josa(a[i], "이", LNAME[a[i]])} 하나 더 들어갔어.`;
  if (a.length === b.length && a.slice(i + 1) === b.slice(i + 1)) return `${nth} 글자는 ${L(a[i])}${josa(a[i], "이", LNAME[a[i]])} 아니라 ${L(b[i])}야.`;
  return "";
}
const LNAME = { a: "에이", b: "비", c: "씨", d: "디", e: "이", f: "에프", g: "지", h: "에이치", i: "아이", j: "제이", k: "케이", l: "엘", m: "엠", n: "엔", o: "오", p: "피", q: "큐", r: "아르", s: "에스", t: "티", u: "유", v: "브이", w: "더블유", x: "엑스", y: "와이", z: "제트" };
const glue = s => lc(s).replace(/[^a-z0-9]/g, "");
// 실수의 종류 (막힌 곳 화면과 약점 문제에 씀)
const KIND = {
  drop: ["빠뜨림", "다 쓰고 나서 '~이다'나 동사, a, -s가 있는지 한 번만 훑어봐."],
  order: ["순서", "주인공을 쓰고 바로 '~이다'나 동사. 장소와 시간은 맨 뒤야."],
  pair: ["비슷한 짝", "주인공이 하나인지 여럿인지부터 세고 고르면 돼."],
  form: ["-s 붙이기", "s는 주인공과 동사 중 한쪽에만 붙는다고 생각해 봐."],
  word: ["단어 고르기", "뜻이 비슷한 단어끼리 섞였어. 예문 하나를 통째로 떠올리면 잘 갈려."],
  spell: ["철자", "소리 덩어리로 끊어서 쓰면 덜 틀려."],
  extra: ["필요 없는 말", "한 문장에 '~이다'나 동사 자리는 하나뿐이야."],
  space: ["띄어쓰기", "단어와 단어 사이는 언제나 한 칸이야."],
  hear: ["듣기", "첫 단어와 not만 잡아도 뜻이 거의 갈려."],
  mean: ["뜻", "헷갈린 두 단어를 예문으로 나란히 보면 잘 갈려."],
  blank: ["모르겠음", "모르는 건 틀린 게 아니야. 며칠 뒤에 다시 물어볼게."],
};
const FORM_WHY = {
  s3: (a, b) => `he, she, it처럼 한 명(하나)이 주인공이면 동사에 -s가 붙어: ${q(b)}`,
  "s3-": (a, b) => `여기서는 동사에 -s를 붙이지 않아: ${q(b)}`,
  pl: (a, b) => `여러 개(여러 명)니까 끝에 -s가 필요해: ${q(b)}`,
  "pl-": (a, b) => `하나니까 -s 없이 ${q(b)}`,
};
// 결과: { ok, almost, html(이유), best(가까운 정답), diff }
// ' 를 빼먹은 줄인 말은 맞게 보고 한마디만 해 줌
const NOAP = { im: "i'm", youre: "you're", hes: "he's", shes: "she's", theyre: "they're", isnt: "isn't", arent: "aren't", dont: "don't", doesnt: "doesn't", didnt: "didn't", wasnt: "wasn't", werent: "weren't", whats: "what's", whos: "who's", wheres: "where's", cant: "can't" };
function gradeText(ans, acc) {
  let apo = null; ans = String(ans).replace(/[A-Za-z]+(?:['’][A-Za-z]+)?/g, t => (NOAP[lc(t)] ? (apo = NOAP[lc(t)]) : t));
  const r = gradeRaw(ans, acc); if (apo) r.apo = apo; return r;
}
function gradeRaw(ans, acc) {
  const A = rawToks(ans);
  if (!A.length) return { ok: false, empty: true, best: acc[0], why: [], diff: null };
  const hit = acc.find(x => same(x, ans)); if (hit) return { ok: true, best: hit, why: [], diff: null };
  // 줄인 말은 풀어서 비교하되, 정답과 똑같이 줄인 건 그대로 둠
  const cand = acc.map(x => ({ x, B: expand(rawToks(x)) })), EA = expand(A);
  const best = cand.map(c => Object.assign(c, align(EA, c.B))).sort((p, r) => p.cost - r.cost)[0], B = best.B;
  const sp = acc.find(x => glue(x) === glue(ans)); // 글자는 다 맞고 띄어쓰기만 다름
  if (sp) return { ok: false, almost: true, best: sp, why: ["글자는 다 맞았어. 단어 사이를 띄어 쓰면 돼."], diff: null, kinds: ["space"], space: true };
  const why = [], kinds = [], P = best.pairs; let typos = 0, other = 0;
  if (EA.length === B.length && EA.slice().sort().join() === B.slice().sort().join()) {
    let i = 0; while (EA[i] === B[i]) i++;
    why.push(`단어는 다 맞았는데 순서가 달라. ${i ? `${q(B[i - 1])} 다음에는 ` : "맨 앞에는 "}${J(B[i], "이")} 와야 해.`);
    return { ok: false, best: best.x, why, diff: P, order: true, kinds: ["order"] };
  }
  const missing = P.filter(p => !p[0]).map(p => p[1]), extra = P.filter(p => !p[1]).map(p => p[0]);
  for (const [a, b] of P) {
    if (a === b) continue;
    if (a && b) {
      if (typoOf(a, b)) { typos++; kinds.push("spell"); why.push(`철자가 달라: ${q(a)} → ${q(b)}. ${spellWhy(a, b)}`.trim()); continue; }
      other++; kinds.push((BE.has(a) && BE.has(b)) || (ART.has(a) && ART.has(b)) ? "pair" : baseOf(a) === baseOf(b) ? "form" : "word");
      if (BE.has(a) && BE.has(b)) why.push(subjectHint(B));
      else if (ART.has(a) && ART.has(b)) {
        if (b === "an") why.push(`뒤 단어의 첫소리가 '아, 에, 이, 오, 우' 같은 모음이라 ${q("an")}이야.`);
        else if (a === "an" && b === "a") why.push(`뒤 단어의 첫소리가 모음이 아니라서 ${q("a")}야.`);
        else if (b === "the") why.push(`'그 ~'처럼 어떤 건지 정해진 거라 ${q("the")}를 써.`);
        else why.push(`처음 말하는 '하나'라서 ${q(b)}를 써.`);
      }
      else if (baseOf(a) === baseOf(b)) {
        const fa = analyze(a).kind, fb = analyze(b).kind;
        why.push(FORM_WHY[fb] ? FORM_WHY[fb](a, b) : FORM_WHY[fa + "-"] ? FORM_WHY[fa + "-"](a, b) : `모양이 달라: ${q(a)} → ${q(b)}`);
      }
      else { const ka = koOf(a), kb = koOf(b); why.push(ka && kb ? `${J(a, "은")} '${esc(ka)}'${josa(ka, "이야")}. 여기는 '${esc(kb)}' ${q(b)} 자리야.` : `${q(a)} 자리에는 ${q(b)}${kb ? `(${esc(kb)})` : ""}${josa(b, "이", readOf(b))} 들어가야 해.`); }
    } else other++;
  }
  for (const m of missing) {
    if (extra.includes(m)) { kinds.push("order"); why.push(`${J(m, "은")} 자리가 달라. 정답에서 어디에 있는지 봐.`); extra.splice(extra.indexOf(m), 1); continue; }
    if (!(BE.has(m) && extra.some(e => BE.has(e)))) kinds.push("drop");
    if (BE.has(m) && extra.some(e => BE.has(e))) { kinds.push("pair"); why.push(subjectHint(B)); extra.splice(extra.findIndex(e => BE.has(e)), 1); }
    else if (BE.has(m)) why.push(`${q(m)}${josa(m, "이", readOf(m))} 빠졌어. '~이다, ~에 있다'를 맡는 말이라 꼭 있어야 해.`);
    else if (m === "a" || m === "an") why.push(`'하나'라는 표시 ${q(m)}${josa(m, "이", m === "a" ? "어" : "언")} 빠졌어.`);
    else if (m === "the") why.push(`정해진 '그 ~'를 말하는 ${q("the")}가 빠졌어.`);
    else if (m === "do" || m === "does") why.push(`${q(m)}${josa(m, "이", readOf(m))} 빠졌어. 동사로 묻거나 '안 ~해'라고 할 때 필요해.`);
    else why.push(`${q(m)}${koOf(m) ? `(${esc(koOf(m))})` : ""}${josa(m, "이", readOf(m))} 빠졌어.`);
  }
  for (const e of extra) { kinds.push("extra");
    if (BE.has(e) && !B.some(t => BE.has(t)) && P.some(p => p[1] && LEX.get(baseOf(p[1]))?.pos === "동")) why.push(`${J(e, "은")} 필요 없어. 동사가 이미 있으면 am, is, are를 같이 쓰지 않아.`);
    else if (e === "a" || e === "an") why.push(`${J(e, "은")} 여기 필요 없어.`);
    else why.push(`${J(e, "은")} 빼야 해.`);
  }
  // 글자 하나 실수뿐이면 '거의 맞음'
  const almost = !other && !missing.length && !extra.length && typos === 1 && P.every(([a, b]) => a === b || edit(a, b) <= 1);
  return { ok: false, almost, best: best.x, why: uniq(why).slice(0, 3), diff: P, kinds: uniq(kinds) };
}
function diffHTML(P) {
  if (!P) return "";
  const a = P.filter(p => p[0]).map(([x, y]) => (x === y ? esc(show(x)) : `<s>${esc(show(x))}</s>`)).join(" ");
  const b = P.filter(p => p[1]).map(([x, y]) => (x === y ? esc(show(y)) : `<u>${esc(show(y))}</u>`)).join(" ");
  return `<dl class="diff"><dt>내 답</dt><dd class="en">${a || "(빈칸)"}</dd><dt>정답</dt><dd class="en">${b}</dd></dl>`;
}
