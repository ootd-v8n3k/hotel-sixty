"use strict";
// ───────── 소리: 녹음 파일이 있으면 녹음, 없으면 브라우저의 영어 음성 ─────────
function fnv(s) { let h = 0x811c9dc5; const b = new TextEncoder().encode(s); for (const x of b) { h ^= x; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0"); }
// 등장인물마다 다른 목소리로 녹음함 (tools/voice.py 와 같은 표)
const VOICES = { "": "af_heart", N: "bf_emma", Jun: "am_michael", Mina: "af_bella", "Mr. Han": "bm_george", Man: "am_fenrir", Woman: "bf_isabella", Daniel: "am_puck", Sora: "af_nicole" };
// 문장은 네 사람(미국 여자·남자, 영국 여자·남자)이 나눠 읽음. 같은 문장은 늘 같은 사람. 단어 하나는 언제나 같은 목소리
const autoWho = t => (toks(t).length < 3 ? "" : ["", "Man", "Woman", "Mr. Han"][parseInt(fnv(t).slice(-2), 16) % 4]);
const clipKey = (text, who) => { who = who || autoWho(text); return fnv(text + (who ? "|" + who : "")); };
const hasClip = (text, who) => !!(window.CLIPS && window.CLIPS.has(clipKey(text, who)));
let player = null, playSeq = 0, voices = [];
const synth = window.speechSynthesis || null;
function loadVoices() { voices = synth ? synth.getVoices().filter(v => /^en[-_]/i.test(v.lang)) : []; }
if (synth) { loadVoices(); synth.addEventListener?.("voiceschanged", loadVoices); }
function enVoice(who) {
  const rank = v => (/natural/i.test(v.name) ? 6 : 0) + (/google/i.test(v.name) ? 4 : 0) + (/en[-_]US/i.test(v.lang) ? 2 : 0) + (/zira|aria|jenny/i.test(v.name) ? 1 : 0);
  const L = voices.slice().sort((a, b) => rank(b) - rank(a)); if (!L.length) return null;
  if (["Jun", "Mr. Han", "Man", "Daniel"].includes(who)) return L.find(v => /\b(guy|male|andrew|brian|christopher|eric|david|mark)\b/i.test(v.name) && !/female/i.test(v.name)) || L[0];
  return L[0];
}
function canSound() { return !!((window.CLIPS && window.CLIPS.size) || voices.length || synth); }
function stopSound() { playSeq++; if (player) { player.pause(); player = null; } if (synth) synth.cancel(); document.querySelectorAll(".snd.on").forEach(b => b.classList.remove("on")); }
function sayOne(text, who, rate, seq) {
  return new Promise(res => {
    const fallback = () => {
      if (!synth) return res();
      const u = new SpeechSynthesisUtterance(text); const v = enVoice(who); if (v) u.voice = v; u.lang = v ? v.lang : "en-US"; u.rate = rate * 0.92;
      if (!v || v.name.length) u.pitch = who === "Mr. Han" ? 0.8 : who === "Jun" ? 0.95 : who === "Mina" ? 1.1 : 1;
      const guard = setTimeout(res, 1500 + text.length * 140 / rate);
      u.onend = u.onerror = () => { clearTimeout(guard); res(); };
      synth.speak(u);
    };
    if (seq !== playSeq) return res(); who = who || autoWho(text);
    if (!hasClip(text, who)) return fallback();
    const a = player = new Audio(`audio/${clipKey(text, who)}.mp3`); a.playbackRate = rate; a.preservesPitch = true;
    a.onended = () => res(); a.onpause = () => { if (seq !== playSeq) res(); };
    a.onerror = () => (seq === playSeq ? fallback() : res());
    a.play().catch(() => (seq === playSeq && a.error ? fallback() : res()));
  });
}
// list: [[문장, 말하는 사람]...]
async function say(list, opt = {}) {
  stopSound(); const seq = playSeq, rate = opt.rate || 1;
  if (typeof list === "string") list = [[list, opt.who || ""]];
  if (opt.btn) opt.btn.classList.add("on");
  for (let i = 0; i < list.length; i++) {
    if (seq !== playSeq) return;
    if (opt.onLine) opt.onLine(i);
    await sayOne(list[i][0], list[i][1], rate, seq);
    if (i < list.length - 1 && seq === playSeq) await new Promise(r => setTimeout(r, opt.pause || 350));
  }
  if (seq === playSeq) { opt.btn && opt.btn.classList.remove("on"); opt.onLine && opt.onLine(-1); }
}
// 낱말 하나를 눌렀을 때 읽을 모양 (This → this, i'm → I'm)
const wordForm = t => { const k = lc(t), e = LEX.get(k); return e ? e.w : NAMES[k] ? (k === "mr" ? "Mr." : cap(k)) : k.replace(/^i(?='|$)/, "I"); };
