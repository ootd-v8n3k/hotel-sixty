"use strict";
// ───────── 호텔 그림: 방 하나가 수업 하나 ─────────
const ROOMS = 60, PER = 5;
const SVGW = 480, SVGH = 710, BX = 86, BY = 92, FH = 45, WW = 38, WH = 29, WG = 19;
const winXY = id => { const f = Math.floor((id - 1) / PER), c = (id - 1) % PER; return [BX + 20 + c * (WW + WG), BY + (11 - f) * FH + 9]; };
// 불 켜진 방의 모습 (방마다 조금씩 다름)
const INSIDE = [
  (x, y) => `<path d="M${x} ${y}h9l-4 ${WH}h-5z M${x + WW} ${y}h-9l4 ${WH}h5z" fill="#f2a65a"/>`,
  (x, y) => `<path d="M${x + 24} ${y + 6}h8l3 7h-14z" fill="#e0703f"/><path d="M${x + 28} ${y + 13}v${WH - 13}" stroke="#7a4a2b" stroke-width="2"/>`,
  (x, y) => `<circle cx="${x + 14}" cy="${y + 12}" r="5" fill="#1f4e5f"/><path d="M${x + 5} ${y + WH}c0-15 18-15 18 0z" fill="#1f4e5f"/>`,
  (x, y) => `<path d="M${x + 27} ${y + WH}v-9m0 0c-7 0-8-6-8-8 6 0 8 3 8 8zm0 0c7 0 8-6 8-8-6 0-8 3-8 8z" stroke="#2f7d5b" stroke-width="1.500" fill="#2f7d5b"/>`,
  (x, y) => `<path d="M${x + 8} ${y + WH}v-8l-1-5 4 2h4l4-2-1 5v8z" fill="#7a4a2b"/>`,
  (x, y) => `<path d="M${x} ${y}h${WW}v7h-${WW}z" fill="#f2a65a"/><path d="M${x + 19} ${y + 7}v6" stroke="#7a4a2b" stroke-width="1.500"/>`,
];
// '옥상 꾸미기' 특성: 전구, 달과 별, 고양이
function roofHTML() {
  const l = tr("lamp"), y = BY - 18, x0 = BX - 4, w = 20 * 2 + PER * WW + (PER - 1) * WG + 8; if (!l) return "";
  const pts = Array.from({ length: 9 }, (_, i) => [x0 + w / 8 * i, y - 20 + 9 * Math.sin(Math.PI * (i % 4) / 4)]), star = (x, z, r) => `<path d="M${x} ${z - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3} ${-r * 0.7} ${r * 0.3} ${-r * 0.3} ${r * 0.7} ${-r * 0.3} ${-r * 0.7} ${-r * 0.7} ${-r * 0.3} ${r * 0.7} ${-r * 0.3}z"/>`;
  return `<g aria-hidden="true"><path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L")}" fill="none" stroke="#163b48" stroke-width="2"/>${pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${(p[1] + 5).toFixed(1)}" r="4.500" fill="#ffe08a" stroke="#163b48"/>`).join("")}
    ${l > 1 ? `<path d="M40 40a26 26 0 1 0 26 34 21 21 0 0 1 -26 -34z" fill="#fff4dc"/><g fill="#fff4dc">${star(246, 22, 9)}${star(420, 64, 12)}${star(24, 130, 8)}${star(384, 18, 7)}</g>` : ""}
    ${l > 2 ? `<path d="M${BX + 148} ${y}v-17l-4 -9 8 4h7l8 -4 -3 9c16 0 20 6 20 17z" fill="#12303a"/><path d="M${BX + 183} ${y - 3}c12 0 12 -14 6 -20" fill="none" stroke="#12303a" stroke-width="4" stroke-linecap="round"/><circle cx="${BX + 152}" cy="${y - 16}" r="1.600" fill="#ffe08a"/><circle cx="${BX + 160}" cy="${y - 16}" r="1.600" fill="#ffe08a"/>` : ""}</g>`;
}
function hotelSVG(o = {}) {
  const nx = nextItem(), out = [], H12 = 12 * FH, BW = 20 * 2 + PER * WW + (PER - 1) * WG;
  for (let id = 1; id <= ROOMS; id++) {
    const [x, y] = winXY(id), L = H.lessons[id], lit = !!S.done[id] && o.hold !== id, now = nx && nx.k === "L" && nx.id === id && !o.hold, name = L ? L.t : H.syllabus[id - 1] || "";
    out.push(`<a href="#room/${id}" class="win${lit ? " lit" : ""}${now ? " now" : ""}${o.hold === id ? " turning" : ""}" aria-label="${id}호 ${esc(name)}${lit ? ", 끝냄" : ""}"><title>${id}호${name ? " · " + esc(name) : ""}${lit ? "" : now ? " (지금 차례)" : L ? "" : " (준비 중)"}</title><rect class="g" x="${x}" y="${y}" width="${WW}" height="${WH}"/>${lit || o.hold === id ? `<g class="ins">${INSIDE[(id * 7) % 6](x, y)}</g>` : ""}${id === 60 && !lit ? `<path d="M${x + WW - 5} ${y + 3}v${WH - 6}" stroke="#ffe08a" stroke-width="2.500" opacity=".85"/>` : ""}<rect class="f" x="${x}" y="${y}" width="${WW}" height="${WH}"/></a>`);
  }
  for (let f = 0; f < 12; f++) { const y = BY + (11 - f) * FH + FH / 2 + 5, d = !!S.week[f + 1], n = nx && nx.k === "W" && nx.id === f + 1; out.push(`<text x="${BX - 12}" y="${y}" text-anchor="end" class="fl${d ? " d" : ""}${n ? " n" : ""}">${f + 1}층${d ? " ✓" : ""}</text>`); }
  const sx = BX + BW + 14, letters = "HOTEL SIXTY".split("").map((c, i) => `<text x="${sx + 22}" y="${BY + 62 + i * 27}" text-anchor="middle" class="sign">${c}</text>`).join("");
  let tag = ""; if (nx && nx.k === "L" && !o.hold && nx.id <= ROOMS) { const [x, y] = winXY(nx.id); tag = `<g class="tag"><path d="M${x + WW / 2} ${y - 2}l-6 -8h-17v-20h46v20h-17z" fill="#12303a"/><text x="${x + WW / 2}" y="${y - 15}" text-anchor="middle">${nx.id}호</text></g>`; }
  return `<svg class="hotel" viewBox="0 0 ${SVGW} ${SVGH}" preserveAspectRatio="xMidYMax meet" role="group" aria-label="호텔 식스티. 끝낸 수업의 방에 불이 켜져요."><circle cx="330" cy="470" r="190" fill="#ff9b7a"/><path d="M-400 700c130-90 260-70 360-30s230-70 370-30 250 0 600-40 500 70 900 20 500-10 700 10v200h-2930z" fill="#e97f66"/>
    <path d="M${BX + 40} ${BY - 22}v-34h54v34M${BX + 34} ${BY - 56}h66l-33 -20z" fill="#163b48" stroke="#163b48" stroke-width="3"/><path d="M${BX + 200} ${BY - 14}v-52" stroke="#163b48" stroke-width="3"/><path d="M${BX + 200} ${BY - 66}h34l-8 9 8 9h-34z" fill="#f0583a"/>
    <rect x="${BX - 8}" y="${BY - 18}" width="${BW + 16}" height="18" fill="#163b48"/><rect x="${BX}" y="${BY}" width="${BW}" height="${H12 + 78}" fill="#1f4e5f"/>
    ${Array.from({ length: 11 }, (_, i) => `<path d="M${BX} ${BY + (i + 1) * FH}h${BW}" stroke="#1a4352" stroke-width="2"/>`).join("")}
    <rect x="${sx}" y="${BY + 30}" width="44" height="318" rx="6" fill="#f0583a"/><path d="M${sx - 14} ${BY + 60}h14M${sx - 14} ${BY + 318}h14" stroke="#163b48" stroke-width="5"/>${letters}
    ${roofHTML()}${out.join("")}
    <rect x="${BX}" y="${BY + H12}" width="${BW}" height="8" fill="#163b48"/><path d="M${BX + 82} ${BY + H12 + 78}v-46h100v46z" fill="#ffe08a"/><path d="M${BX + 132} ${BY + H12 + 32}v46" stroke="#1f4e5f" stroke-width="4"/><path d="M${BX + 72} ${BY + H12 + 16}h120l10 18h-140z" fill="#f0583a"/>
    <rect x="${BX + 20}" y="${BY + H12 + 28}" width="40" height="30" fill="#ffe08a"/><rect x="${BX + 204}" y="${BY + H12 + 28}" width="40" height="30" fill="#ffe08a"/>${tag}</svg>`;
}

// ───────── 첫 화면 ─────────
const EST = { intro: 1, words: L => Math.round(L.words.length * 1.1), rule: 11, apply: 14, listen: 6, story: 6, test: 7 };
const revRow = (p = reviewPlan()) => (p.due ? [["복습", `잊을 때가 된 ${p.done}개${p.left ? ` (남은 ${p.left}개는 다음에)` : ""}`, p.min]] : []);
function planRows(L) {
  const r = revRow();
  r.push(["단어", `새 단어 ${L.words.length}개. 아는 건 건너뜀`, EST.words(L)], ["규칙", L.rule.name, EST.rule], ["적용", "배운 규칙으로 문장 만들기", EST.apply], ["듣기", "듣고 고르고 받아쓰기", EST.listen], ["이야기", L.story.t, EST.story], ["시험", "단어 4개와 처음 보는 문장 9개", EST.test]);
  return r;
}
const rowsHTML = r => `<ol class="plan">${r.map(a => `<li><b>${a[0]}</b><span>${esc(a[1])}</span><i>${a[2]}분</i></li>`).join("")}</ol>`;
const totMin = r => r.reduce((s, a) => s + a[2], 0);
function weekStrip() {
  const m = monday(today()), D = "월화수목금토일", st = new Set(studyDays()); let n = 0;
  const c = [...D].map((d, i) => { const k = addDays(m, i), on = st.has(k); if (on) n++; return `<li class="${on ? "on" : ""}${k === today() ? " td" : ""}"><i></i>${d}</li>`; }).join("");
  const ch = weekChain(), P = pace(), goal = goalNow(), left = goal - n, rest = 7 - between(m, today()) - (st.has(today()) ? 1 : 0), wr = weekRooms(), rm = P.rooms ? `, 방 ${n ? `${wr}/` : ""}${P.rooms}개` : "";
  return `<div class="wk"><ul>${c}</ul><p>${left <= 0 ? "이번 주 목표를 채웠어." : left > rest ? `이번 주는 남은 날만 해도 괜찮아. 다음 주부터 ${goal}일씩 채우자.` : n ? `이번 주 ${n}일${rm}. ${left}일 더 하면 목표야.` : `이번 주 목표는 ${goal}일${rm}${rm ? "야" : "이야"}.`}${ch > 1 ? ` ${ch}주 이어지는 중.` : ""} <a href="#set">${P.name} 공부량</a></p></div>`;
}
const roomsToday = () => Object.keys(S.done).filter(i => S.done[i].at === today()).map(Number);
// 오늘 방을 하나 끝낸 뒤 무엇을 권할지: "next" 다음 방, "mix" 섞어 풀기, "" 그만해도 됨
function extra() {
  const P = pace(), nx = nextItem(), R = roomsToday(), n = studyDays().filter(d => d >= monday(today())).length, min = dayRec().sec / 60;
  if (paceKey() === "vac" && nx && R.length < 2 && !R.some(i => S.done[i].weak) && dueKeys().length <= BEHIND && (nx.k === "W" || P.rooms - weekRooms() > goalNow() - n)) return "next";
  return min < P.min - 5 ? "mix" : "";
}
const goBtn = (nx, main) => `<button class="btn${main ? " main" : ""}" data-act="start" data-k="${nx.k === "L" ? "lesson" : "week"}" data-id="${nx.id}">${nx.k === "L" ? `${nx.id}호 이어서` : `주간 시험 ${nx.id}`}</button>`;
const mixBtn = main => `<button class="btn${main ? " main" : ""}" data-act="start" data-k="mix">섞어 풀기 10문제</button>`;
// 계획(하루 방 몇 개)과 견준 한 줄
function planLine() { const n = Object.keys(S.done).length, d = n - planned(); return !n || !nextItem() ? "" : d >= 1 ? `계획보다 방 ${d}개 앞서 있어` : d > -1 ? "계획대로 가고 있어" : `계획보다 방 ${-d}개 늦어`; }
const skipTo = nx => (nx ? `<button class="link" data-act="start" data-k="${nx.k === "L" ? "lesson" : "week"}" data-id="${nx.id}">그래도 ${nx.k === "L" ? `${nx.id}호 하기` : `주간 시험 ${nx.id} 보기`}</button>` : "");
function homeHTML() {
  const nx = nextItem(), due = dueKeys().length, days = studyDays(), lastDay = days[days.length - 1], gap = lastDay ? between(lastDay, today()) : 0, doneToday = roomsToday(), rp = reviewPlan(), min = Math.floor(dayRec().sec / 60), st = wordStats();
  let p = "";
  if (S.sess) {
    const o = S.sess, L = H.lessons[o.L], t = o.kind === "week" ? `주간 시험 ${o.W}` : o.L ? `${o.L}호. ${L.t}` : STEPS[o.steps[o.si]].name;
    p = `<h1>${esc(t)}</h1><p class="lead">하던 곳이 저장돼 있어. ${STEPS[o.steps[o.si]].name} 단계 ${Math.round(o.qi / o.Q.length * 100)}%까지 했어.</p><button class="btn main xl" data-act="resume">이어서 하기</button>${o.kind !== "lesson" ? `<button class="link" data-act="dropsess">그만두기</button>` : ""}`;
  } else if (paceKey() === "exam") {
    const fin1 = dayRec().fin, end = fmtDay(S.set.exam[1]);
    p = fin1 ? `<h1>오늘 몫은 끝났어</h1><p class="lead">${end}까지는 복습만 하면 돼. 이제 시험 공부하러 가자.</p><div class="more">${mixBtn()}</div>`
      : `<h1>시험 기간이야</h1><p class="lead">${end}까지 새 방은 쉬고, 잊을 때가 된 것만 하자. 이것만 해도 배운 걸 잃지 않아.</p>${rowsHTML(due ? revRow(rp) : [["섞어 풀기", "지금까지 배운 것 10문제", 5]])}<button class="btn main xl" data-act="start" data-k="${due ? "review" : "mix"}">${due ? "복습하기" : "섞어 풀기"}</button>`;
    p += `${skipTo(nx)}<button class="link" data-act="exam" data-n="0">시험이 끝났어</button>`;
  } else if (gap >= 7 && due > 20) {
    p = `<h1>${gap}일 만이야</h1><p class="lead">그동안 잊었을 ${due}개부터 되살리자. ${rp.min}분쯤 복습하고 나서 새 방으로 가면 훨씬 편해.</p><button class="btn main xl" data-act="start" data-k="review">복습부터 하기</button>${skipTo(nx)}`;
  } else if (rp.left > BEHIND) {
    p = `<h1>오늘은 따라잡는 날</h1><p class="lead">잊을 때가 된 게 ${due}개 쌓였어. 새 방보다 이걸 먼저 되살리는 게 훨씬 남는 공부야. 한 번에 ${rp.min}분쯤 걸려.</p><button class="btn main xl" data-act="start" data-k="review">복습 ${rp.done}개 하기</button>${skipTo(nx)}`;
  } else if (doneToday.length) {
    const id = Math.max(...doneToday), ex = extra();
    p = `<h1>오늘 ${doneToday.length > 1 ? `방 ${doneToday.length}개에` : `${id}호에`} 불을 켰어</h1><p class="lead">오늘 ${min}분 공부했어. ${ex === "next" ? (nx.k === "W" ? "잠깐 쉬었다가 이번 층 주간 시험까지 보면 딱 좋아." : "방학에는 하루에 두 개까지 괜찮아. 잠깐 쉬었다가 하나 더 켜 보자.") : ex ? "조금 더 하고 싶으면 섞어 풀기가 가장 좋아." : "여기서 멈춰도 충분해. 배운 건 자는 동안 굳어."}</p>
      <div class="more">${ex === "next" ? goBtn(nx, 1) + mixBtn() : mixBtn(ex === "mix")}<a class="btn" href="#story/${id}">이야기 다시 듣기</a>${nx && ex !== "next" ? goBtn(nx) : ""}</div>${doneToday.length >= 2 ? `<p class="sub">하루에 방 두 개면 충분해. 더 하면 내일 복습이 많아져.</p>` : ""}`;
  } else if (!nx) {
    p = `<h1>준비된 방에 모두 불을 켰어</h1><p class="lead">다음 방이 열릴 때까지 복습과 섞어 풀기로 이어 가자.</p><div class="more">${due ? `<button class="btn main" data-act="start" data-k="review">복습 ${due}개</button>` : ""}<button class="btn${due ? "" : " main"}" data-act="start" data-k="mix">섞어 풀기 10문제</button></div>`;
  } else if (nx.k === "W") {
    const W = H.weeks[nx.id]; p = `<h1>주간 시험 ${W.id}</h1><p class="lead">${W.lessons[0]}호부터 ${W.lessons[4]}호까지 섞어서 풀어. 토익과 같은 모양의 듣기, 빈칸, 읽기 문제도 ${W.id === 1 ? "처음으로 만나" : "나와"}.</p>${rowsHTML([...revRow(rp), ["문장", "섞어서 10문제", 8], ["듣기", "대답 고르기", 4], ["읽기", "빈칸과 짧은 글", 8]])}<button class="btn main xl" data-act="start" data-k="week" data-id="${W.id}">시험 시작</button>`;
  } else {
    const L = H.lessons[nx.id], first = !Object.keys(S.done).length;
    p = `<p class="room">${L.id}호</p><h1>${esc(L.t)}</h1><p class="lead">${esc(L.can)}${first ? " 끝까지 하면 첫 번째 창문에 불이 켜져." : ""}</p>${rowsHTML(planRows(L))}<button class="btn main xl" data-act="start" data-k="lesson" data-id="${L.id}">${first ? "첫 방 시작하기" : "오늘 수업 시작"} <small>${totMin(planRows(L))}분쯤</small></button><button class="link" data-act="start" data-k="skip" data-id="${L.id}">이미 아는 내용이면 시험부터 보기</button>`;
  }
  const nudge = !canFile() && Object.keys(S.cards).length >= 40 && (!S.backupAt || between(S.backupAt, today()) > 14);
  return `<div class="home"><div class="scenery">${hotelSVG()}</div><div class="side"><nav class="nav"><a href="#words">단어장</a><a href="#stories">이야기</a><a href="#notes">막힌 곳${S.log.length ? ` ${S.log.length}` : ""}</a><a href="#trait">특성</a><a href="#map">2년 지도</a><a href="#set">설정</a></nav><section class="today">${p}</section>${S.picks && S.offer ? `<p class="nudge"><a href="#trait"><b>특성을 하나 고를 수 있어</b></a></p>` : ""}${nudge ? `<p class="nudge">기록은 이 컴퓨터의 이 브라우저에만 있어. <button class="link" data-act="export">백업 파일 받아 두기</button></p>` : ""}${fileNudge()}${saveFail ? `<p class="nudge">저장이 안 되고 있어. 브라우저의 저장 공간을 확인해 줘.</p>` : ""}</div><footer class="ground">${weekStrip()}<p class="nums">${st.all ? `배운 단어 <b>${st.all}</b>개, 그중 오래 기억하는 단어 <b>${st.long}</b>개${planLine() ? `. <a href="#map">${planLine()}</a>` : ""}` : "목표는 2028년 말 토익 600점. 오늘이 첫날이야."}</p></footer></div>`;
}

// ───────── 끝 화면 ─────────
function endHTML() {
  if (!fin) return null; const L = H.lessons[fin.L], min = Math.floor(dayRec().sec / 60), nx = nextItem(), ex = extra(); let h;
  if (fin.kind === "lesson" || fin.kind === "skip") {
    const cl = L.story.lines.filter(a => a[1]).slice(-1)[0], N = H.lessons[L.id + 1];
    h = `<h1>${L.id}호에 불이 켜졌어</h1><p class="lead">이제 ${esc(L.can)}</p><dl class="stat"><div><dt>시험</dt><dd>${Math.round(fin.rate * 100)}점</dd></div><div><dt>오늘 단어</dt><dd>${fin.words}개</dd></div><div><dt>연속 정답</dt><dd>${fin.best}개</dd></div><div><dt>오늘 공부</dt><dd>${min}분</dd></div></dl>
      ${fin.top ? `<p class="body">오늘 가장 많이 놓친 건 <b>${KIND[fin.top][0]}</b>. ${KIND[fin.top][1]} <a href="#notes">막힌 곳 보기</a></p>` : ""}${fin.weak ? `<p class="body">이 규칙은 내일부터 복습에 더 자주 나와. 며칠 띄워 다시 보면 훨씬 쉬워져.</p>` : ""}${N ? `<div class="scene"><p class="en line">“${esc(cl[1])}”</p><p class="nar">다음 이야기, ${esc(N.story.t)}</p></div>` : ""}
      <div class="more">${ex === "next" ? goBtn(nx, 1) : ex ? mixBtn(1) : ""}<a class="btn${ex ? "" : " main"}" href="#">${ex ? "오늘은 여기까지" : "호텔로 돌아가기"}</a></div>${offerHTML()}`;
  } else if (fin.kind === "week") {
    const P = fin.part, all = Object.values(P).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
    const need = Math.ceil(all[1] * WEEK_PASS), good = all[0] >= need;
    h = `<h1>${good ? `통과. ${fin.W}층을 마쳤어` : `${fin.W}층은 아직 합격선 아래야`}</h1><p class="score"><b>${all[0]}</b> / ${all[1]} <span>합격선 ${need}개</span></p><ul class="bars">${Object.keys(P).map(k => `<li><span>${k}</span><i style="--p:${Math.round(P[k][0] / P[k][1] * 100)}%"></i><b>${P[k][0]}/${P[k][1]}</b></li>`).join("")}</ul>${fin.weak.length ? `<p class="body">약한 곳은 ${fin.weak.map(i => `${i}호 '${esc(H.lessons[i].t)}'`).join(", ")}. 내일 복습에 먼저 넣어 뒀어.</p>` : `<p class="body">크게 약한 규칙은 없어.</p>`}<div class="more">${fin.miss ? `<button class="btn${good ? "" : " main"}" data-act="start" data-k="fix" data-id="${fin.W}">틀린 ${fin.miss}개만 다시 풀기</button>` : ""}<a class="btn${good || !fin.miss ? " main" : ""}" href="#">호텔로 돌아가기</a></div>`;
  } else h = `<h1>${{ review: "복습을 마쳤어", fix: "막힌 곳을 다시 풀었어", mix: "섞어 풀기를 마쳤어" }[fin.kind]}</h1><p class="score"><b>${fin.ok}</b> / ${fin.n}</p><p class="lead">${fin.kind === "fix" ? `맞힌 건 다른 날 한 번 더 맞히면 목록에서 사라져. ${S.log.length ? `아직 ${S.log.length}개 남아 있어.` : "이제 막힌 곳이 없어."}` : `오늘 ${min}분 공부했어.`}</p><div class="more">${fin.kind === "review" && nx && nx.k === "L" ? `<button class="btn main" data-act="start" data-k="lesson" data-id="${nx.id}">${nx.id}호로 가기</button>` : ""}<a class="btn" href="#">호텔로 돌아가기</a></div>`;
  const turn = (fin.kind === "lesson" || fin.kind === "skip") && fin.first;
  return `<div class="home end"><div class="scenery">${hotelSVG({ hold: turn ? fin.L : 0 })}</div><div class="side"><section class="today">${h}</section></div><footer class="ground">${weekStrip()}</footer></div>`;
}

// ───────── 나머지 화면 ─────────
const page = (t, body, sub = "") => `<div class="page"><header class="ph"><a class="link" href="#">호텔로</a><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ""}</header><main>${body}</main></div>`;
const when = c => { const n = between(today(), c.due); return n <= 0 ? "오늘 복습" : n === 1 ? "내일" : `${n}일 뒤`; };
const lvl = s => (s >= LONG ? ["오래 기억", 3] : s >= 5 ? ["익숙해짐", 2] : ["익히는 중", 1]);
function wordsHTML(f = "") {
  const A = [...LEX.values()].filter(e => S.cards[wKey(e.w)]).reverse(), q1 = lc(f.trim()), R = q1 ? A.filter(e => lc(e.w).includes(q1) || e.ko.includes(q1)) : A;
  const row = e => { const c = S.cards[wKey(e.w)], [n, k] = lvl(c.s); return `<tr><td>${sndBtn(e.w)}</td><td class="en"><b>${esc(e.w)}</b></td><td>${esc(e.ko)}</td><td class="x"><span class="en">${esc(e.ex)}</span></td><td><span class="lv l${k}">${n}</span></td><td>${when(c)}</td><td><a href="#room/${e.L}">${e.L}호</a></td></tr>`; };
  return page("단어장", A.length ? `<label class="fl1">영어나 뜻으로 찾기 <input id="wf" class="find" value="${esc(f)}"></label><div class="scroll"><table><thead><tr><th></th><th>단어</th><th>뜻</th><th>예문</th><th>기억</th><th>다음 복습</th><th>배운 방</th></tr></thead><tbody>${R.map(row).join("")}</tbody></table></div>${R.length ? "" : `<p class="body">'${esc(f)}'에 맞는 단어가 없어.</p>`}` : `<p class="body">아직 배운 단어가 없어. 1호 수업을 마치면 여기에 단어가 쌓여.</p>`, A.length ? `배운 단어 ${A.length}개. 틀리면 일찍, 잘 알면 늦게 다시 나와.` : "");
}
function storiesHTML() {
  const D = lessonIds().filter(i => S.done[i]), nx = lessonIds().find(i => !S.done[i]);
  return page("이야기", (D.length ? `<ol class="eps">${D.map(i => { const L = H.lessons[i], l = L.story.lines.find(a => a[1]); return `<li><a href="#story/${i}"><b>${i}화. ${esc(L.story.t)}</b><span class="en">${esc(l[1])}</span></a></li>`; }).join("")}</ol>` : `<p class="body">1호 수업을 마치면 첫 이야기 '${esc(H.lessons[1].story.t)}'가 여기에 놓여.</p>`) + (nx && D.length ? `<p class="body">다음 이야기는 ${nx}호 수업에서 읽어. 제목은 '${esc(H.lessons[nx].story.t)}'.</p>` : ""), "밤마다 이상한 일이 생기는 호텔 식스티");
}
const storyHTML = id => { const L = H.lessons[id]; if (!L || !S.done[id]) return null; return page(`${id}화. ${esc(L.story.t)}`, `<div class="story"><div class="tools"><button class="btn main" data-act="playall" data-id="${id}">전체 듣기</button><button class="btn" data-act="allko">뜻 모두 보기</button></div>${scriptHTML(L)}<p><a class="link" href="#stories">이야기 목록</a>${S.done[id + 1] ? ` <a class="link" href="#story/${id + 1}">다음 화</a>` : ""}</p></div>`); };
function roomHTML(id) {
  const L = H.lessons[id], d = S.done[id], nx = nextItem();
  if (!L) return page(`${id}호`, `<p class="body">${H.syllabus[id - 1] ? `'${esc(H.syllabus[id - 1])}'${josa(H.syllabus[id - 1], "을")} 배울 방이야. ` : ""}아직 수업을 준비하고 있어.</p>`);
  const R = L.rule, is = nx && nx.k === "L" && nx.id === id, on = [S.sess, S.hold].some(o => sameSess(o, "lesson", id));
  if (!d) return page(`${id}호. ${esc(L.t)}`, `<p class="body">${esc(L.can)}</p>${is && on ? `<div class="more"><button class="btn main" data-act="start" data-k="lesson" data-id="${id}">이어서 하기</button></div>` : is ? `${rowsHTML(planRows(L))}<div class="more"><button class="btn main" data-act="start" data-k="lesson" data-id="${id}">수업 시작</button><button class="btn" data-act="start" data-k="skip" data-id="${id}">시험부터 보기</button></div>` : `<p class="body">앞방을 먼저 마치면 열려. 지금 차례는 ${nx.k === "L" ? `${nx.id}호` : `주간 시험 ${nx.id}`}야.</p>`}`);
  return page(`${id}호. ${esc(L.t)}`, `<ul class="sum">${R.sum.map(s => `<li>${enMix(s)}</li>`).join("")}</ul>
    ${pairCard(L)}${R.steps.map((s, i) => `<section class="sec"><h2>${esc(s.h)}</h2>${ruleBody(L, i)}</section>`).join("")}
    <section class="sec"><h2>여기서 많이 헷갈려</h2><div class="excs">${R.exc.map(e => `<section><h3>${enMix(e[0])}</h3><p class="body">${enMix(e[1])}</p><div class="ex">${sndBtn(e[2])}<p class="en line">${enW(e[2])}</p></div></section>`).join("")}</div></section>
    <section class="sec"><h2>이 방의 단어</h2><div class="scroll"><table><tbody>${L.words.map(a => `<tr><td>${sndBtn(a[0])}</td><td class="en"><b>${esc(a[0])}</b></td><td>${esc(a[2])}</td><td class="x"><span class="en">${esc(a[5])}</span></td></tr>`).join("")}</tbody></table></div></section>
    <div class="more"><a class="btn" href="#story/${id}">이야기 다시 읽기</a></div>`, `${fmtDay(d.at)}에 마침. 시험 ${Math.round(d.rate * 100)}점${d.weak ? ", 복습에서 더 연습 중" : ""}. 이 규칙의 다음 복습은 ${S.cards[ruleKey(id)] ? when(S.cards[ruleKey(id)]) : "없음"}.`);
}
function mapHTML() {
  const n = Object.keys(S.done).length, st = wordStats(), rec = Object.values(S.done).filter(d => between(d.at, today()) < 28).length, wks = Math.max(1, Math.min(4, Math.ceil((between(S.start, today()) + 1) / 7))), spd = rec / wks;
  const eta = spd >= 1 && n >= 5 && n < 60 ? addDays(today(), Math.round((60 - n) / spd * 7)) : null, P = pace(), pl = planned(), df = n - pl;

  return page("2년 지도", `<section class="ontrack"><h2>${!n ? "여기서부터 시작이야" : !nextItem() ? "준비된 방에 모두 불을 켰어" : df >= 0 ? (df ? `계획보다 방 ${df}개 앞서 있어` : "계획대로 가고 있어") : `계획보다 방 ${-df}개 늦어`}</h2><p>${!n ? "방 500개를 2028년 말까지 켜는 계획이야. 얼마나 왔는지 여기서 볼 수 있어." : !nextItem() ? "다음 방이 열릴 때까지 복습과 섞어 풀기로 이어 가자." : `오늘까지 계획은 ${pl}개, 지금은 ${n}개야. ${df >= 0 ? "앞선 만큼은 시험 기간에 쉬어도 되는 몫이야." : df > -15 ? "방학에 일주일에 방 7개씩 하면 따라잡을 수 있는 만큼이야." : "하루를 늘리기보다 쉬는 날을 줄이는 게 먼저야. 일주일에 하루만 더 해 보자."}`}</p></section><ol class="map">
${H.stages.map((s, i) => `<li class="${i === 0 ? "now" : ""}"><span class="mw">${s.when}</span><div><h2>${s.n}단계. ${esc(s.t)}</h2><p>${esc(s.what)}</p></div><span class="mc">단어 <b>${s.words.toLocaleString()}</b>개까지</span></li>`).join("")}</ol>
    <p class="body">지금은 1단계야. 방 60개 중 ${n}개에 불을 켰고, 단어 ${st.all}개를 배웠어.${eta ? ` 요즘 속도(일주일에 ${spd.toFixed(1)}개)로 가면 ${eta.slice(0, 4)}년 ${fmtDay(eta)}쯤 1단계가 끝나.` : P.rooms ? ` 지금(${P.name})은 일주일에 방 ${P.rooms}개와 주간 시험이 기준이야.` : " 시험 기간이라 새 방은 쉬는 중이야."}</p>
    <section class="sec"><h2>1단계 수업</h2><ol class="syl">${H.syllabus.map((t, i) => `<li class="${S.done[i + 1] ? "d" : ""}"><a href="#room/${i + 1}"><b>${i + 1}호</b> ${esc(t)}</a>${H.lessons[i + 1] ? "" : " <i>준비 중</i>"}</li>`).join("")}<li><i>31호부터 60호까지는 앞의 규칙을 긴 문장과 생활 장면으로 넓히는 방이야.</i></li></ol></section>`, "목표는 2028년 말 토익 600점. 4단계부터는 모의시험으로 실제 점수를 재면서 가. <a href='#why'>왜 이렇게 공부하나</a>");
}
const setHTML = () => page("설정", `<section class="sec"><h2>소리</h2><label class="ck"><input type="checkbox" data-set="auto" ${S.set.auto ? "checked" : ""}> 단어와 정답 문장을 자동으로 들려주기</label></section>
  <section class="sec"><h2>글자 크기</h2><div class="seg">${[[1, "보통"], [1.15, "크게"], [1.3, "아주 크게"]].map(([k, t]) => `<button class="btn${S.set.fs === k ? " main" : ""}" data-act="fs" data-n="${k}">${t}</button>`).join("")}</div></section>
  <section class="sec"><h2>공부량</h2><p class="body">지금은 <b>${pace().name}</b> 공부량이야. ${pace().what}.</p><div class="seg">${[["auto", "자동"], ["vac", "방학"], ["term", "학기"]].map(([k, t]) => `<button class="btn${S.set.pace === k ? " main" : ""}" data-act="pace" data-n="${k}">${t}</button>`).join("")}</div><p class="body">자동으로 두면 12월 22일부터 2월까지와 6월 22일부터 8월까지를 방학으로 봐. 방학에 더 하는 몫이 시험 기간에 쉬는 몫을 채워 줘.</p>
    <h3>시험 기간</h3>${inExam(today()) ? `<p class="body">${fmtDay(S.set.exam[1])}까지 새 방을 쉬고 복습만 해. 그다음 날 저절로 돌아와.</p><div class="seg"><button class="btn main" data-act="exam" data-n="0">시험이 끝났어</button></div>` : `<p class="body">시작하면 새 방을 쉬고, 잊을 때가 된 것만 하루 10분씩 일주일에 3일 복습해. 기간이 끝나면 저절로 원래대로 돌아와.</p>${S.set.exam && S.set.exam[0] > today() ? `<p class="body"><b>${fmtDay(S.set.exam[0])}부터 ${fmtDay(S.set.exam[1])}까지</b>로 정해 뒀어. 그날이 되면 저절로 바뀌어.</p><div class="seg"><button class="btn" data-act="exoff">정한 기간 지우기</button></div>` : `<div class="seg">${[1, 2, 3].map(n => `<button class="btn" data-act="exam" data-n="${n}">오늘부터 ${n}주</button>`).join("")}</div><div class="seg dates"><label>시작 <input type="date" id="ex0" min="${today()}"></label><label>끝 <input type="date" id="ex1" min="${today()}"></label><button class="btn" data-act="exset">이 날짜로 정하기</button></div><p class="msg" id="exmsg"></p>`}`}</section>
  <section class="sec"><h2>백업</h2><p class="body">기록은 이 컴퓨터의 이 브라우저에 저장돼. 인터넷 사용 기록을 지우거나 컴퓨터를 바꾸면 사라지니까 파일로도 남겨 둬.${S.backupAt ? ` 마지막 백업은 ${fmtDay(S.backupAt)}이야.` : ""}</p>${fileHTML()}<div class="more"><button class="btn main" data-act="export">백업 파일 받기</button><label class="btn">백업 파일 불러오기<input type="file" id="imp" accept=".json,application/json" hidden></label></div><p class="msg" id="smsg"></p></section>
  <section class="sec"><h2>키보드</h2><p class="body">보기 고르기는 숫자 키, 확인과 다음은 Enter, 다시 듣기는 Space(글을 쓰는 중에는 Shift+Space), 맞혔는데 헷갈렸을 때는 H야. 한글 자판으로 쳐도 영어로 바꿔서 채점해.</p></section>
  <section class="sec"><h2>이 앱이 공부시키는 방식</h2><p class="body">왜 며칠 뒤에 다시 묻는지, 왜 섞어서 푸는지 연구 결과와 함께 적어 뒀어. <a href="#why">왜 이렇게 공부하나</a></p></section>
  <section class="sec"><h2>처음부터 다시</h2><p class="body">모든 기록을 지우고 1호부터 시작해. 되돌릴 수 없으니 먼저 백업 파일을 받아 둬. 정말 지우려면 아래 칸에 '처음부터'라고 쓰고 단추를 눌러.</p><div class="more"><input id="rz" class="find" aria-label="확인 문구"><button class="btn" data-act="reset">기록 지우기</button></div><p class="msg" id="rzmsg"></p></section>`);

// ───────── 화면 바꾸기 ─────────
function go(h) { if (location.hash.slice(1) === h) route(); else location.hash = h; }
function route() {
  stopSound(); hidePop(); const [p, a] = location.hash.slice(1).split("/"); document.body.className = "v-" + (p || "home"); document.body.style.setProperty("--z", S.set.fs || 1);
  if (p === "study") { ss = S.sess; return ss ? renderStudy() : go(""); }
  let h = p === "end" ? endHTML() : p === "words" ? wordsHTML() : p === "stories" ? storiesHTML() : p === "story" ? storyHTML(+a) : p === "room" && +a >= 1 && +a <= ROOMS ? roomHTML(+a) : p === "map" ? mapHTML() : p === "set" ? setHTML() : p === "notes" ? notesHTML() : p === "trait" ? traitHTML() : p === "diary" ? diaryHTML(+a) : p === "why" ? whyHTML() : null;
  if (p && h === null) return go("");
  $("#app").innerHTML = h || homeHTML(); window.scrollTo(0, 0); drawOrd();
  if (p === "end") setTimeout(() => document.querySelectorAll(".turning").forEach(e => e.classList.add("lit")), 700);
}

// ───────── 단어 뜻 풍선 ─────────
function hidePop() { const p = $("#pop"); if (p) p.hidden = true; }
function showPop(el) {
  const g = gloss(el.dataset.w); if (!g) return; const p = $("#pop"); p.innerHTML = `<b class="en">${esc(g.w)}</b> ${g.read ? `<i>${esc(g.read)}</i>` : ""}<p>${esc(g.ko)}</p>${g.form ? `<p class="fm">${enMix(g.form)}</p>` : ""}${LEX.get(g.base) ? `<p class="px"><span class="en">${esc(LEX.get(g.base).ex)}</span><br>${esc(LEX.get(g.base).exko)}</p>` : ""}`; p.hidden = false;
  const r = el.getBoundingClientRect(), { width: w, height: h } = p.getBoundingClientRect(), z = S.set.fs || 1; p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) / z + "px"; p.style.top = (r.bottom + h + 12 > innerHeight ? r.top - h - 8 : r.bottom + 8) / z + "px";
  say(wordForm(el.dataset.w)); if (g.base) { recLook(g.base); if (ss && LEX.get(g.base)?.L === ss.L) ss.soft[LEX.get(g.base).w] = 1; else bringForward("w:" + g.base); save(); }
}

// ───────── 백업 ─────────
function exportFile() {
  S.backupAt = today(); save(); const u = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })), a = document.createElement("a"); a.href = u; a.download = `hotel-sixty-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
async function importFile(f) {
  const m = $("#smsg"); try {
    const o = JSON.parse(await f.text()); if (!isObj(o) || o.v !== 1 || !isObj(o.cards) || !isObj(o.done)) throw 0;
    const n = Object.keys(o.done).length; m.innerHTML = `방 ${n}개를 마친 기록이야. 지금 기록 대신 쓸까? <button class="btn" data-act="imp-ok">이 기록 쓰기</button>`; importFile.o = o;
  } catch (e) { m.textContent = "이 앱의 백업 파일이 아니야. hotel-sixty로 시작하는 .json 파일을 골라 줘."; }
}

// ───────── 누르기와 키보드 ─────────
const ACT = {
  next: () => { if (ss && document.body.className === "v-study") next(); }, exit: () => go(""), resume: () => go("study"),
  dropsess: () => { dropSess(); save(); route(); },
  start: b => startSess(b.dataset.k, +b.dataset.id || 0),
  order: submitOrder, hint: showHint, giveup: () => submitText("", true), slow: () => say(cur().play, { rate: 0.7 }), p2: () => playP2(cur()),
  playall: b => { const id = +b.dataset.id || cur().L, L = H.lessons[id], ix = L.story.lines.map((a, i) => i).filter(i => L.story.lines[i][1]); say(lines(L), { btn: b, pause: 500, onLine: n => { document.querySelectorAll(".sl.on").forEach(e => e.classList.remove("on")); if (n >= 0) { const e = $(`.sl[data-n="${ix[n]}"]`); if (e) { e.classList.add("on"); e.scrollIntoView({ block: "nearest", behavior: "smooth" }); } } } }); },
  allko: b => { const K = [...document.querySelectorAll(".sl .ko")], show1 = K.some(e => e.hidden); K.forEach(e => { e.hidden = !show1; }); b.textContent = show1 ? "뜻 숨기기" : "뜻 모두 보기"; },
  again: () => { if (ss && ss.t) { ss.again = 1; next(); } },
  unsure: b => { const x = cur(); if (!ss || !V.done || V.un) return; V.un = 1; noteMiss(x, ["unsure"], V.ans || ""); if (x.w) { if (wInfo(x.w).L === ss.L && step() !== "review") ss.soft[x.w] = 1; else bringForward(wKey(x.w)); } else if (x.L && x.L !== ss.L) bringForward(ruleKey(x.L)); save(); b.outerHTML = `<span class="sub">막힌 곳에 넣어 뒀어. 며칠 안에 다시 나와.</span>`; },
  askme: b => { const x = cur(); if (!V.done || V.asked || !x.acc) return; V.asked = 1; S.ask.push({ at: today(), q: x.gap || x.ask, ko: x.koA || x.ko || "", en: x.en || x.acc[0], ans: V.ans || "" }); if (S.ask.length > 50) S.ask.shift(); save(); b.outerHTML = `<span class="sub">'막힌 곳' 아래에 적어 뒀어. Claude에게 붙여 넣으면 확인해 줘.</span>`; },
  copyasks: async () => { const t = $("#asks"); try { await navigator.clipboard.writeText(t.value); } catch (e) { t.select(); document.execCommand("copy"); } $("#smsg").textContent = "복사했어. Claude 대화창에 붙여 넣으면 돼."; },
  clearasks: () => { S.ask = []; save(); route(); },
  ask: openAsk, askclose: closeAsk, asksave: saveAsk, askdel: b => { S.qs.splice(+b.dataset.n, 1); save(); route(); }, linkfile: linkFile, allowfile: () => fileAllow(true),
  trait: b => { const k = b.dataset.n, box = b.closest(".pickbox"), was = tr(k); takeTrait(k); if (tr(k) === was) return; if (document.body.className === "v-trait") return route(); const t = TRAITS[k]; box.outerHTML = `<section class="pickbox"><h2>${t.n} ${tr(k)}단계를 얻었어</h2><p>${t.d(tr(k))}.${k === "diary" ? ` <a href="#diary/${tr(k)}">바로 읽기</a>` : ""}${S.picks ? ` <a href="#trait">하나 더 고를 수 있어</a>` : ""}</p></section>`; if (k === "lamp") { const g = $(".hotel"); if (g) g.outerHTML = hotelSVG(); } },
  saydiary: b => { const d = DIARY[+b.dataset.n - 1]; say(d.lines.map(a => [a[0], "Mina"]), { btn: b, pause: 500, onLine: n => { document.querySelectorAll(".sl.on").forEach(e => e.classList.remove("on")); const e = $(`.sl[data-n="${n}"]`); if (e) e.classList.add("on"); } }); },
  fs: b => { S.set.fs = +b.dataset.n; save(); route(); },
  lineko: b => { const k = b.closest(".sl").querySelector(".ko"); k.hidden = !k.hidden; },
  peekstory: b => { const d = document.createElement("div"); d.className = "story inline"; d.innerHTML = scriptHTML(H.lessons[cur().story]); b.replaceWith(d); },
  pace: b => { S.set.pace = b.dataset.n; noteWeek(); save(); route(); },
  // 시험 기간: 오늘부터 n주. 0이면 어제로 끝냄(이번 주 목표는 가벼운 채로 둠)
  exam: b => { const n = +b.dataset.n; if (n) S.set.exam = [today(), addDays(today(), n * 7 - 1)]; else if (S.set.exam) S.set.exam[1] = addDays(today(), -1); noteWeek(); save(); route(); }, export: exportFile,

  "imp-ok": () => { S = normalize(importFile.o); ss = null; save(); go(""); },
  // 시험 날짜를 미리 정해 둠
  exset: () => { const a = $("#ex0").value, b = $("#ex1").value, m = $("#exmsg"); if (!a || !b || b < a) { m.textContent = "시작하는 날과 끝나는 날을 순서대로 골라 줘."; return; } if (b < today()) { m.textContent = "이미 지난 날짜야."; return; } if (between(a, b) > 34) { m.textContent = "한 번에 5주까지 정할 수 있어."; return; } S.set.exam = [a, b]; noteWeek(); save(); route(); },
  exoff: () => { S.set.exam = null; noteWeek(); save(); route(); },
  reset: () => { if ($("#rz").value.trim() !== "처음부터") { $("#rz").focus(); $("#rzmsg").textContent = "빈칸에 '처음부터'라고 똑같이 써야 지워져. 아직 아무것도 안 지웠어."; return; } S = fresh(); ss = null; save(); go(""); },
};
document.addEventListener("click", e => {
  const w = e.target.closest(".w"); if (w && (document.body.className !== "v-study" || V.done || !["choice", "type", "order"].includes(cur().k))) { e.stopPropagation(); return showPop(w); }
  hidePop(); fileAllow();
  const b = e.target.closest("button, a"); if (!b) return;
  if (b.dataset.say !== undefined && b.classList.contains("snd") && !b.dataset.act) return void say(b.dataset.say, { who: b.dataset.who, btn: b });
  if (b.dataset.act) return ACT[b.dataset.act](b);
  if (b.dataset.i !== undefined) return choose(+b.dataset.i);
  if (b.dataset.ti !== undefined && !V.done) { V.built.push(+b.dataset.ti); return drawTiles(); }
  if (b.dataset.un !== undefined && !V.done) { V.built.splice(+b.dataset.un, 1); return drawTiles(); }
});
document.addEventListener("submit", e => { e.preventDefault(); const i = $("#in"); if (i && !V.done && Date.now() - (V.sub || 0) > 200) { V.sub = Date.now(); submitText(i.value); } });
document.addEventListener("input", e => {
  if (e.target.id === "wf") { const v = e.target.value, at = e.target.selectionStart; if (e.isComposing) return; $("#app").innerHTML = wordsHTML(v); const n = $("#wf"); n.focus(); n.setSelectionRange(at, at); }
  if (e.target.id === "in") { const m = $("#msg"); if (m && hasHangul(e.target.value)) m.textContent = `→ ${unHangul(e.target.value)}`; else if (m && m.textContent.startsWith("→")) m.textContent = ""; }
});
document.addEventListener("compositionend", e => { if (e.target.id === "wf") e.target.dispatchEvent(new Event("input", { bubbles: true })); });
document.addEventListener("change", e => { if (e.target.id === "imp" && e.target.files[0]) importFile(e.target.files[0]); if (e.target.dataset.set) { S.set[e.target.dataset.set] = e.target.checked ? 1 : 0; save(); } });
document.addEventListener("keydown", e => {
  touch(); if (e.target.id === "askt") { if (e.key === "Escape") closeAsk(); else if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); saveAsk(); } return; } // 질문을 쓰는 동안에는 공부 단축키를 끔
  if (e.key === "Escape") return hidePop();
  if (document.body.className !== "v-study" || !ss || e.ctrlKey || e.altKey || e.metaKey) return;
  const x = cur(), inp = e.target.id === "in";
  if ((e.key === "Enter" || e.key === " ") && !V.done && document.activeElement?.matches?.(".opt, .tile")) { e.preventDefault(); if (!e.repeat) document.activeElement.click(); return; } // Tab으로 고른 보기
  if (e.key === "Enter") {
    if (inp && !V.done) { if (e.isComposing) { const v = V; setTimeout(() => { if (v === V && !V.done && Date.now() - (V.sub || 0) > 200) { V.sub = Date.now(); submitText($("#in").value); } }, 40); } return; } // 나머지는 form이 처리
    e.preventDefault(); if (e.repeat) return;
    if (V.done) { if (V.at && Date.now() - V.at > 250) next(); return; }
    if (x.qq) return;
    if (x.k === "order") return submitOrder();
    if (e.target.closest?.("button:not(.main), a")) return e.target.click();
    if (!["choice", "type", "see", "rule", "teach"].includes(x.k) && Date.now() - V.t > 250) next(); return;
  }
  if (e.key === " " && (!inp || e.shiftKey)) { e.preventDefault(); if (x.p2) playP2(x); else if (x.k === "read") ACT.playall($('[data-act="playall"]')); else { const b = $(".stage .snd"); if (b) b.click(); } return; }
  if (V.done && e.code === "KeyH") { const b = $('[data-act="unsure"]'); if (b) b.click(); return; }
  if (inp || V.done) return;
  if (/^[0-9]$/.test(e.key)) {
    if (x.k === "order") { const b = $(`#tiles [data-ti="${+e.key - 1}"]`); if (b && !b.disabled) b.click(); }
    else { const O = (x.qq || x).o; if (O) { const i = e.key === "0" ? O.findIndex(o => o.dk) : +e.key - 1; if (O[i] && !(O[i].dk && e.key !== "0")) choose(i); } }
  }
  if (e.key === "Backspace" && x.k === "order") { V.built.pop(); drawTiles(); }
});

// ───────── 실제로 공부한 시간만 재기 ─────────
let lastUse = Date.now(); const touch = () => { lastUse = Date.now(); };
["pointerdown", "pointermove", "wheel"].forEach(t => addEventListener(t, touch, { passive: true }));
setInterval(() => {
  if (document.hidden || Date.now() - lastUse > 9e4 || document.body.className !== "v-study" || !ss) return;
  const d = dayRec(); d.sec++; ss.sec++; if (d.sec % 60 === 0) { const m = $("#mins"); if (m) m.textContent = d.sec / 60; } if (d.sec % 15 === 0) save();
}, 1000);
addEventListener("hashchange", route); addEventListener("pagehide", () => ss && save());
addEventListener("storage", e => { if (e.key === KEY) { load(); ss = S.sess; route(); } }); // 다른 탭에서 바뀌면 맞춤
buildLex(); load(); ss = S.sess; navigator.storage?.persist?.().catch(() => {});
if (!window.TESTING) { route(); fileInit(); }
