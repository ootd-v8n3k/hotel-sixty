"use strict";
// ───────── 수업 자료 등록 ─────────
const H = { lessons: [], weeks: [], stages: [] };
const LESSON = o => { H.lessons[o.id] = o; };
const WEEK = o => { H.weeks[o.id] = o; };

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lc = s => String(s).toLowerCase();
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const uniq = a => [...new Set(a)];

// ───────── 날짜 (그 컴퓨터의 날짜, 새벽 4시까지는 전날로 침) ─────────
const DAY_START = 4;
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
let NOW = () => new Date();
const today = () => { const d = new Date(NOW()); d.setHours(d.getHours() - DAY_START); return ymd(d); };
const addDays = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return ymd(d); };
const between = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
const monday = s => addDays(s, -((new Date(s + "T12:00:00").getDay() + 6) % 7));
const fmtDay = s => { const a = s.split("-"); return `${+a[1]}월 ${+a[2]}일`; };

// ───────── 한국어 조사 ─────────
const JOSA = { "은": ["은", "는"], "이": ["이", "가"], "을": ["을", "를"], "과": ["과", "와"], "이야": ["이야", "야"], "으로": ["으로", "로"] };
function josa(word, kind, reading) {
  const s = String(reading || word).replace(/[^가-힣0-9A-Za-z]/g, ""); const ch = s.charCodeAt(s.length - 1);
  let b = false;
  if (ch >= 0xAC00 && ch <= 0xD7A3) { const f = (ch - 0xAC00) % 28; b = f > 0 && !(kind === "으로" && f === 8); }
  else if (/[013678]$/.test(s)) b = true;
  return JOSA[kind][b ? 0 : 1];
}

// ───────── 단어 사전: 언제 배웠는지, 어떤 모양인지 ─────────
const NAMES = { jun: "준 (이름)", mina: "미나 (이름)", han: "한 (성)", mr: "~ 씨, ~ 님 (남자)", sixty: "식스티 (호텔 이름, 60)", daniel: "대니얼 (이름)", sora: "소라 (이름)" };
const CONTR = { "i'm": "i am", "you're": "you are", "he's": "he is", "she's": "she is", "it's": "it is", "we're": "we are", "they're": "they are", "isn't": "is not", "aren't": "are not", "don't": "do not", "doesn't": "does not", "that's": "that is", "what's": "what is", "who's": "who is", "where's": "where is", "can't": "can not", "cannot": "can not", "didn't": "did not", "wasn't": "was not", "weren't": "were not", "won't": "will not", "i'll": "i will", "let's": "let us", "how's": "how is", "when's": "when is" };
const LEX = new Map(), FORM = new Map();
const UNLOCK = { contr: 3, pl: 6, s3: 8, ing: 99, ed: 99 };
function buildLex() {
  LEX.clear(); FORM.clear();
  for (const L of H.lessons) if (L) {
    L.words.forEach((a, i) => { const k = lc(a[0]); if (!LEX.has(k)) LEX.set(k, { w: a[0], pos: a[1], ko: a[2], read: a[3], ch: a[4], ex: a[5], exko: a[6], note: a[7] || "", L: L.id, i }); });
    for (const f in L.forms || {}) { const [base, kind] = L.forms[f]; FORM.set(lc(f), { base: lc(base), kind, L: L.id }); }
    for (const k of L.unlock || []) UNLOCK[k] = Math.min(UNLOCK[k] || 99, L.id);
  }
}
const toks = s => (String(s).replace(/[’‘]/g, "'").match(/[A-Za-z]+(?:'[A-Za-z]+)?|\d+/g) || []);
// 낱말 하나의 정체: { base, kind, L(배운 수업) } 또는 null
function analyze(t) {
  t = lc(t);
  if (/^\d+$/.test(t)) return { base: t, kind: "num", L: 0 };
  if (LEX.has(t)) return { base: t, kind: "base", L: LEX.get(t).L };
  if (NAMES[t]) return { base: t, kind: "name", L: 0 };
  if (FORM.has(t)) { const f = FORM.get(t); return { base: f.base, kind: f.kind, L: f.L }; }
  if (CONTR[t]) { const p = CONTR[t].split(" ").map(analyze); return p.every(Boolean) ? { base: CONTR[t], kind: "contr", L: Math.max(UNLOCK.contr, ...p.map(x => x.L)) } : null; }
  const tryb = (b, kind, posre) => { const e = LEX.get(b); return e && posre.test(e.pos) ? { base: b, kind, L: Math.max(e.L, UNLOCK[kind]) } : null; };
  let r = null;
  if (/ies$/.test(t)) r = tryb(t.slice(0, -3) + "y", "pl", /명/) || tryb(t.slice(0, -3) + "y", "s3", /동/);
  if (!r && /(s|x|ch|sh|o)es$/.test(t)) r = tryb(t.slice(0, -2), "pl", /명/) || tryb(t.slice(0, -2), "s3", /동/);
  if (!r && /s$/.test(t)) r = tryb(t.slice(0, -1), "pl", /명/) || tryb(t.slice(0, -1), "s3", /동/);
  return r;
}
const baseOf = t => { const a = analyze(t); return a ? a.base : lc(t); };
const FORM_KO = { pl: "여러 개를 말하는 모양", s3: "he, she, it 뒤에 쓰는 모양", contr: "줄인 말", ed: "지난 일을 말하는 모양", ing: "'~하는 중'을 말하는 모양" };
function gloss(t) {
  const a = analyze(t); if (!a) return null;
  if (a.kind === "num") return { w: t, ko: "숫자 " + t };
  if (a.kind === "name") return { w: t, ko: NAMES[a.base] };
  if (a.kind === "contr") return { w: t, ko: `${a.base.replace(/^i\b/, "I")}${josa("", "을", LEX.get(a.base.split(" ")[1])?.read)} 줄인 말`, base: null };
  const e = LEX.get(a.base); return { w: t, ko: e.ko, read: e.read, base: a.base, form: a.kind === "base" ? "" : `${e.w}의 ${FORM_KO[a.kind] || "다른 모양"}` };
}

// ───────── 저장 ─────────
const KEY = "hotel60.v1";
const fresh = () => ({ v: 1, start: today(), cards: {}, done: {}, week: {}, days: {}, seen: {}, sess: null, hold: null, backupAt: null, streakBest: 0, skip: {}, wg: {}, log: [], err: {}, ask: [], fixed: 0, qs: [], look: {}, rm: {}, past: [], tr: {}, picks: 0, offer: null, set: { auto: 1, pace: "auto", exam: null, fs: 1 }, t: 0 });
let S = fresh();
const isObj = x => x && typeof x === "object" && !Array.isArray(x);
function normalize(o) {
  const f = fresh(); if (!isObj(o)) return f;
  for (const k in f) if (o[k] === undefined || (isObj(f[k]) && !isObj(o[k])) || (Array.isArray(f[k]) && !Array.isArray(o[k]))) o[k] = f[k];
  o.set = Object.assign(f.set, o.set);
  return o;
}
let saveFail = false;
function load() { try { const r = localStorage.getItem(KEY); S = normalize(r ? JSON.parse(r) : null); } catch (e) { S = fresh(); } }
function save() { S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); saveFail = false; } catch (e) { saveFail = true; } if (typeof fileSoon === "function") fileSoon(); }
const dayRec = (d = today()) => S.days[d] || (S.days[d] = { sec: 0, q: 0, ok: 0 });

// ───────── 복습 간격 (FSRS 6 기본값, 기억 확률 90%가 되는 날에 다시 물음) ─────────
const FW = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const F_DECAY = -FW[20], F_FACTOR = Math.pow(0.9, 1 / F_DECAY) - 1;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const d0 = g => clamp(FW[4] - Math.exp(FW[5] * (g - 1)) + 1, 1, 10);
const recall = (t, s) => Math.pow(1 + F_FACTOR * t / s, F_DECAY);
const MAX_IV = 180;
// 아직 뜻만 확인한 단어가 너무 오래 쉬지 않게, 직접 쓸 수 있을 때까지는 간격을 묶어 둠 (단계별 최대 날짜)
const LV_CAP = [2, 4, 10, 25, 60, 180];
// g: 1 틀림, 2 겨우 맞음(힌트·철자 실수), 3 맞음, 4 처음부터 알고 있었음
function review(key, g) {
  const t = today(); let c = S.cards[key];
  if (!c) {
    c = S.cards[key] = { s: FW[g - 1], d: d0(g), due: addDays(t, g === 4 ? 5 : 1), last: t, n: 1, x: g === 1 ? 1 : 0, lv: g === 4 ? 3 : g === 1 ? 0 : 1, at: t };
    return c;
  }
  const gap = between(c.last, t);
  if (gap <= 0) { // 같은 날 다시: 간격은 조금만 바꿈
    if (g === 1) { c.s = Math.max(0.2, c.s * 0.6); c.due = addDays(t, 1); c.x++; c.lv = Math.max(0, c.lv - 1); }
    return c;
  }
  const r = recall(gap, c.s);
  c.d = clamp(FW[7] * d0(4) + (1 - FW[7]) * (c.d - FW[6] * (g - 3) * (10 - c.d) / 9), 1, 10);
  if (g === 1) { c.s = Math.max(0.2, Math.min(c.s, FW[11] * Math.pow(c.d, -FW[12]) * (Math.pow(c.s + 1, FW[13]) - 1) * Math.exp(FW[14] * (1 - r)))); c.x++; c.lv = Math.max(0, c.lv - 1); }
  else { c.s = c.s * (1 + Math.exp(FW[8]) * (11 - c.d) * Math.pow(c.s, -FW[9]) * (Math.exp(FW[10] * (1 - r)) - 1) * (g === 2 ? FW[15] : g === 4 ? FW[16] : 1)); if (g >= 3) c.lv = Math.min(5, c.lv + 1); }
  c.s = Math.min(c.s, MAX_IV); c.last = t; c.n++;
  c.due = addDays(t, clamp(Math.round(c.s), 1, LV_CAP[c.lv]));
  return c;
}
// 간격은 그대로 두고 내일 복습에 넣기만 함
function bringForward(key) { const c = S.cards[key], d = addDays(today(), 1); if (c && c.due > d) c.due = d; }
const dueKeys = () => { const t = today(); return Object.keys(S.cards).filter(k => S.cards[k].due <= t && valid(k)).sort((a, b) => recall(between(S.cards[a].last, t), S.cards[a].s) - recall(between(S.cards[b].last, t), S.cards[b].s)); };
const valid = k => k[0] === "w" ? LEX.has(k.slice(2)) : !!H.lessons[+k.slice(2)];
const LONG = 21; // 21일 넘게 기억할 것으로 보이면 '오래 기억'
const wordStats = () => { let all = 0, long = 0; for (const k in S.cards) if (k[0] === "w") { all++; if (S.cards[k].s >= LONG) long++; } return { all, long }; };

// ───────── 진도 ─────────
const lessonIds = () => H.lessons.filter(Boolean).map(L => L.id);
// 길: 수업 5개마다 주간 시험 하나
function pathItems() {
  const out = [];
  for (const id of lessonIds()) { out.push({ k: "L", id }); if (id % 5 === 0 && H.weeks[id / 5]) out.push({ k: "W", id: id / 5 }); }
  return out;
}
const isDone = p => !!(p.k === "L" ? S.done[p.id] : S.week[p.id]);
const nextItem = () => pathItems().find(p => !isDone(p)) || null;
const lastLearned = () => Math.max(0, ...Object.keys(S.done).map(Number));
const DAY_MIN = 20; // 문제를 이만큼 풀면 공부한 날로 침 (시험 기간에는 복습 한 번을 끝내면 됨)
const studyDays = () => Object.keys(S.days).filter(d => S.days[d].q >= DAY_MIN || S.days[d].fin).sort();

// ───────── 공부량: 방학에 더 하고 시험 기간에 쉼 ─────────
// goal 일주일에 며칠, rooms 일주일에 방 몇 개, min 하루 몇 분, rev 복습 한 번에 몇 분.
// 방학에 더 하는 몫(2년에 방 80개쯤)이 시험 기간에 쉬는 몫과 같게 맞춤
const PACE = {
  vac: { name: "방학", goal: 6, rooms: 7, min: 90, rev: 25, what: "일주일에 6일, 하루 1시간 반쯤, 방 7개" },
  term: { name: "학기", goal: 5, rooms: 5, min: 60, rev: 15, what: "일주일에 5일, 하루 1시간쯤, 방 5개" },
  exam: { name: "시험 기간", goal: 3, rooms: 0, min: 10, rev: 10, what: "일주일에 3일, 하루 10분, 복습만" },
};
const paceAuto = d => { const x = d.slice(5); return x < "03-01" || x >= "12-22" || (x >= "06-22" && x < "09-01") ? "vac" : "term"; };
const inExam = d => !!S.set.exam && d >= S.set.exam[0] && d <= S.set.exam[1];
const paceKey = (d = today()) => (inExam(d) ? "exam" : S.set.pace === "auto" ? paceAuto(d) : S.set.pace);
const pace = () => PACE[paceKey()];
// 그 주의 목표 날수. 주 중간에 바뀌면 더 가벼운 쪽으로 침. 지난 주는 그때 적어 둔 값을 씀
const goalNow = () => { const m = monday(today()); return Math.min(...[0, 1, 2, 3, 4, 5, 6].map(i => PACE[paceKey(addDays(m, i))].goal)); };
const noteWeek = () => { S.wg[monday(today())] = goalNow(); };
const goalAt = m => (m === monday(today()) ? goalNow() : S.wg[m] || PACE[paceAuto(m)].goal);
const weekRooms = () => { const m = monday(today()); return Object.values(S.done).filter(d => d.at >= m).length; };
// 일주일에 목표한 날을 채운 주가 몇 주 이어졌는지. 하루 빠졌다고 끊기지 않게 주 단위로 셈
function weekChain() {
  const cnt = {}; for (const d of studyDays()) { const m = monday(d); cnt[m] = (cnt[m] || 0) + 1; }
  let m = monday(today()), n = 0, miss = S.tr.safe || 0; if ((cnt[m] || 0) >= goalAt(m)) n++; // miss: '금고' 특성으로 봐주는 주
  for (m = addDays(m, -7); m >= monday(S.start); m = addDays(m, -7)) { if (cnt[m] && cnt[m] >= goalAt(m)) n++; else if (miss-- <= 0) break; }
  return n;
}
// 2년 계획과 견주기: 500개 방을 2028년 말까지
const PLAN = { rooms: 500, end: "2028-12-31" };
const planned = () => Math.round(PLAN.rooms * between(S.start, today()) / Math.max(1, between(S.start, PLAN.end)));
