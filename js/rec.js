"use strict";
// ───────── 공부 기록: 다음 방을 만들 때 볼 것(방마다 푼 결과와 걸린 시간, 찾아본 단어, 질문)과 컴퓨터 파일로 저장하기 ─────────
// 방마다 { q: 푼 수, ok: 맞힌 수, hint: 힌트를 본 문제, give: 모르겠어, by: { 문제 종류: [푼 수, 맞힌 수, 걸린 초] } }
const roomRec = L => S.rm[L] || (S.rm[L] = { q: 0, ok: 0, hint: 0, give: 0, by: {} });
function recAnswer(x, ok, g) {
  const L = x.w ? wInfo(x.w).L : x.L; if (!L) return; const r = roomRec(L), b = r.by[x.type] || (r.by[x.type] = [0, 0, 0]);
  r.q++; b[0]++; if (ok) { r.ok++; b[1]++; } b[2] += Math.min(120, Math.round((Date.now() - (V.t || Date.now())) / 1000)); if (V.hint) r.hint++; if (g && g.giveup) r.give++;
}
const recLook = w => { const e = S.look[w] || (S.look[w] = [0, ""]); e[0]++; e[1] = today(); };

// ── 질문 적기 ──
const askSpot = () => { const x = document.body.className === "v-study" && ss ? cur() : null; return x ? { L: x.w ? wInfo(x.w).L : x.L || ss.L || 0, step: step(), type: x.type || x.k, about: x.w || x.en || (x.qq && x.qq.ask) || x.ask || "", ans: V.ans || "" } : { L: 0, step: document.body.className.slice(2), type: "", about: "", ans: "" }; };
function openAsk() {
  let b = $("#askbox"); if (b) return closeAsk(); b = document.createElement("section"); b.id = "askbox"; b.spot = askSpot(); const s = b.spot;
  b.innerHTML = `<h2>무엇이 궁금해?</h2>${s.about ? `<p class="sub">지금 보던 것: <span class="en">${esc(String(s.about).slice(0, 80))}</span></p>` : ""}<textarea id="askt" rows="3" maxlength="400" aria-label="궁금한 점"></textarea><div class="more"><button class="btn main" data-act="asksave">적어 두기</button><button class="btn" data-act="askclose">닫기</button></div><p class="sub" id="askm">다음 방을 만들 때 이 질문부터 살펴봐. 지금 바로 알고 싶으면 Claude에게 물어봐.</p>`;
  document.body.append(b); $("#askt").focus();
}
function closeAsk() { const b = $("#askbox"); if (b) b.remove(); const i = $("#in"); if (i && !i.disabled) i.focus(); }
function saveAsk() {
  const t = $("#askt").value.trim(); if (!t) return $("#askt").focus(); S.qs.push(Object.assign({ at: today(), t }, $("#askbox").spot)); if (S.qs.length > 200) S.qs.shift(); save(); closeAsk();
  if (document.body.className === "v-notes") return route(); const m = document.createElement("p"); m.className = "toast"; m.setAttribute("role", "status"); m.textContent = "적어 뒀어. '막힌 곳'에서 다시 볼 수 있어."; document.body.append(m); setTimeout(() => m.remove(), 2600);
}
const asksHTML = () => `<section class="sec"><h2>궁금한 점${S.qs.length ? ` ${S.qs.length}개` : ""}</h2><p class="body">공부하다가 궁금하면 화면 오른쪽 위의 '질문 적기'를 눌러. 다음 방을 만들 때 여기 적힌 것부터 살펴봐.</p>${S.qs.length ? `<ul class="log">${S.qs.slice().reverse().map((e, i) => `<li><div><span class="qt">${esc(e.t)}</span>${e.about ? `<span class="ko en">${esc(e.about)}</span>` : ""}</div><div class="nt"><span>${e.L ? `${e.L}호, ` : ""}${fmtDay(e.at)}</span><button class="link" data-act="askdel" data-n="${S.qs.length - 1 - i}">지우기</button></div></li>`).join("")}</ul>` : ""}<div class="more"><button class="btn" data-act="ask">질문 적기</button></div></section>`;

// ── 컴퓨터 파일로 자동 저장 ── 한 번 고른 파일에 공부할 때마다 덮어씀. 고른 파일은 이 브라우저가 기억함
const canFile = () => typeof showSaveFilePicker === "function" && typeof indexedDB === "object";
const FILE = { h: null, st: "", ready: false, busy: false, again: false, timer: 0, asked: false }; // st: granted, prompt, denied, fail
const fdb = (mode, f) => new Promise((ok, no) => { const r = indexedDB.open("hotel60", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onerror = () => no(r.error); r.onsuccess = () => { const q = f(r.result.transaction("f", mode).objectStore("f")); q.onsuccess = () => { ok(q.result); r.result.close(); }; q.onerror = () => { no(q.error); r.result.close(); }; }; });
async function fileInit() {
  if (canFile()) try { FILE.h = (await fdb("readonly", s => s.get("h"))) || null; if (FILE.h) FILE.st = await FILE.h.queryPermission({ mode: "readwrite" }); } catch (e) { FILE.h = null; }
  FILE.ready = true; if (["v-home", "v-set"].includes(document.body.className) && !$("#askbox")) route();
}
async function linkFile() {
  let h; try { h = await showSaveFilePicker({ id: "hotel60", suggestedName: "호텔식스티 공부 기록.json", startIn: "documents", types: [{ description: "공부 기록", accept: { "application/json": [".json"] } }] }); } catch (e) { return; }
  FILE.h = h; FILE.st = "granted"; try { await fdb("readwrite", s => s.put(h, "h")); } catch (e) {} await fileWrite(); route();
}
// 아직 공부한 게 없을 때는 쓰지 않음. 새로 시작한 빈 기록이 예전 기록 파일을 덮어쓰면 안 되니까
async function fileWrite() {
  clearTimeout(FILE.timer); FILE.timer = 0; if (!FILE.h || FILE.st !== "granted" || !(Object.keys(S.cards).length || S.log.length || S.qs.length)) return; if (FILE.busy) { FILE.again = true; return; }
  FILE.busy = true; try { S.backupAt = today(); const w = await FILE.h.createWritable(); await w.write(JSON.stringify(S)); await w.close(); } catch (e) { FILE.st = e.name === "NotAllowedError" ? "prompt" : "fail"; }
  FILE.busy = false; if (FILE.again) { FILE.again = false; return fileWrite(); }
}
const fileSoon = () => { if (FILE.h && FILE.st === "granted" && !FILE.timer) FILE.timer = setTimeout(fileWrite, 15000); };
// 브라우저가 허락을 다시 물어야 하는 상태면, 그날 처음 단추를 누를 때 한 번 물음
async function fileAllow(force) { if (!FILE.h || FILE.st === "granted" || (FILE.asked && !force)) return; FILE.asked = true; try { FILE.st = await FILE.h.requestPermission({ mode: "readwrite" }); } catch (e) { FILE.st = "fail"; } if (FILE.st === "granted") await fileWrite(); if (force) route(); }
const fileNudge = () => (!FILE.ready || !canFile() ? "" : !FILE.h ? `<p class="nudge">다음 방을 네 기록에 맞춰 만들려면 <button class="link" data-act="linkfile">기록 파일 잇기</button></p>` : FILE.st === "granted" || !FILE.asked ? "" : `<p class="nudge">기록이 파일에 저장되지 않고 있어. <button class="link" data-act="allowfile">다시 저장하기</button></p>`);
const fileHTML = () => (!canFile() ? "" : `<h3>파일에 저절로 저장하기</h3>${!FILE.h ? `<p class="body">파일을 한 번만 골라 두면 공부할 때마다 거기에 저절로 저장돼. 저장하는 창이 뜨면 문서 폴더 그대로 '저장'을 누르면 돼.</p><div class="more"><button class="btn main" data-act="linkfile">기록 파일 잇기</button></div>` : FILE.st === "granted" ? `<p class="body"><b>${esc(FILE.h.name)}</b>에 저절로 저장되고 있어.</p><div class="more"><button class="btn" data-act="linkfile">다른 파일로 바꾸기</button></div>` : `<p class="body"><b>${esc(FILE.h.name)}</b>에 저장하려면 브라우저의 허락이 필요해. '방문할 때마다 허용'을 고르면 다음부터 묻지 않아.</p><div class="more"><button class="btn main" data-act="allowfile">저장 허락하기</button><button class="btn" data-act="linkfile">다른 파일로 바꾸기</button></div>`}<h3>직접 받기</h3>`);
addEventListener("visibilitychange", () => { if (document.hidden && FILE.timer) fileWrite(); });
