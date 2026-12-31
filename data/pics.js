"use strict";
// 그림: 규칙 설명에 붙이는 장면(SCENES)과 단어 카드의 작은 그림(ICON). 전부 직접 그린 도형이라 파일을 따로 받지 않음
const C = { p: "#1f4e5f", d: "#163b48", r: "#d8432a", y: "#ffe08a", g: "#c98a00", b: "#7a4a2b", s: "#e0a080", w: "#ffffff", m: "#d9e8eb", o: "#f2a65a" };
const gPerson = (x, y, c, k = 1, hair = "") => `<g transform="translate(${x} ${y}) scale(${k})">${hair}<circle cx="0" cy="-34" r="13" fill="${C.s}"/><path d="M-22 40c0-78 44-78 44 0z" fill="${c}"/></g>`;
const longHair = `<path d="M-17-10v-26c0-24 34-24 34 0v26z" fill="${C.b}"/>`;
const gKey = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${C.g}" stroke-width="7"><circle cx="0" cy="0" r="10"/><path d="M10 0h38M38 0v11M48 0v11"/></g>`;
const gBag = (x, y, c = C.b, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14-22c0-20 28-20 28 0" fill="none" stroke="${c}" stroke-width="5"/><path d="M-27-22h54l5 44h-64z" fill="${c}"/></g>`;
const gDesk = `<path d="M24 98h172v11H24zM40 109h10v36H40zM170 109h10v36h-10z" fill="${C.p}"/>`;
const fig = (art, label, big, ko, en) => `<figure><svg viewBox="0 0 220 150" role="img" aria-label="${label}">${art}</svg><figcaption><b class="en">${big}</b> ${ko}<span class="en">${en}</span></figcaption></figure>`;
const duo = (...f) => `<div class="pics">${f.join("")}</div>`;
const SCENES = {
  isare: duo(fig(gPerson(110, 100, C.r), "한 사람", "is", "한 명", "She is a guest."), fig(gPerson(80, 100, C.r) + gPerson(140, 100, C.p), "두 사람", "are", "둘부터", "They are guests.")),
  athe: duo(
    fig(gBag(42, 100, C.b, 0.85) + gBag(110, 100, C.b, 0.85) + gBag(178, 100, C.b, 0.85) + `<path d="M78 60h64v68H78z" fill="none" stroke="${C.r}" stroke-width="4" stroke-dasharray="8 6"/><text x="110" y="42" text-anchor="middle" font-size="30" font-weight="700" fill="${C.r}">?</text>`, "비슷한 가방 셋 가운데 아무거나 하나", "a", "어떤 거든 하나", "This is a bag."),
    fig(gBag(42, 100, "#cfd9dc", 0.85) + gBag(178, 100, "#cfd9dc", 0.85) + gBag(110, 100, C.b, 0.85) + `<path d="M110 14v26m-10-11l10 12 10-12" fill="none" stroke="${C.r}" stroke-width="5"/>`, "방금 말한 바로 그 가방을 가리키는 화살표", "the", "방금 말한 그거", "The bag is old.")),
  many: duo(fig(gKey(84, 76, 1.2), "열쇠 하나", "is", "하나, -s 없음", "The key is here."), fig(gKey(40, 44) + gKey(120, 72) + gKey(52, 108), "열쇠 세 개", "are", "여럿, 끝에 -s", "The keys are here.")),
  have: duo(
    fig(gPerson(80, 100, C.r, 1.1) + `<path d="M98 88l30-10" stroke="${C.s}" stroke-width="9" stroke-linecap="round"/>` + gKey(138, 76), "사람이 열쇠를 손에 쥔 그림", "have", "나한테 있어", "I have a key."),
    fig(gDesk + gKey(88, 82), "열쇠가 책상 위에 놓인 그림", "is", "어디에 있어", "The key is on the desk.")),
  sone: duo(fig(gPerson(110, 100, C.p) + gBag(158, 118, C.b, 0.7), "손님 한 명", "needs", "손님 쪽에 s가 없으니 동사에", "The guest needs a room."), fig(gPerson(76, 100, C.p) + gPerson(136, 100, C.r) + gBag(182, 118, C.b, 0.7), "손님 두 명", "need", "손님 쪽에 s가 있으니 동사는 그대로", "The guests need a room.")),
};
const ico = a => `<svg class="ic" viewBox="0 0 120 120" aria-hidden="true">${a}</svg>`;
const house = (c, win) => `<path d="M60 14L12 54h12v50h72V54h12z" fill="${c}"/>${win}`;
const ICON = {
  hotel: `<path d="M26 14h68v92H26z" fill="${C.p}"/>${[0, 1, 2].flatMap(r => [0, 1, 2].map(c => `<path d="M${35 + c * 19} ${24 + r * 19}h12v11H${35 + c * 19}z" fill="${(r + c) % 2 ? C.y : C.d}"/>`)).join("")}<path d="M50 84h20v22H50z" fill="${C.y}"/>`,
  student: gPerson(60, 72, C.p, 1.1) + `<path d="M38 26l22-9 22 9-22 9z" fill="${C.d}"/>`,
  name: `<rect x="14" y="34" width="92" height="56" rx="8" fill="${C.w}" stroke="${C.p}" stroke-width="5"/><path d="M14 50h92V42a8 8 0 0 0-8-8H22a8 8 0 0 0-8 8z" fill="${C.r}"/><path d="M30 70h60" stroke="${C.d}" stroke-width="6" stroke-linecap="round"/>`,
  guest: gPerson(48, 72, C.r, 1.1) + gBag(92, 90, C.b, 0.8),
  room: `<path d="M12 20h96v84H12z" fill="${C.m}"/><path d="M20 78h54v18H20z" fill="${C.r}"/><path d="M20 68h18v12H20z" fill="${C.w}"/><path d="M82 34h18v24H82z" fill="${C.y}"/><path d="M12 100h96" stroke="${C.p}" stroke-width="6"/>`,
  manager: gPerson(60, 74, C.d, 1.15) + `<path d="M60 62l-6 8 6 26 6-26z" fill="${C.r}"/>`,
  key: gKey(34, 58, 1.35), friend: gPerson(40, 74, C.r) + gPerson(80, 74, C.p),
  man: gPerson(60, 72, C.p, 1.2), woman: gPerson(60, 72, C.r, 1.2, longHair),
  desk: `<g transform="translate(-15 -20) scale(.68)">${gDesk}</g>`,
  floor: `<path d="M20 20h80v84H20z" fill="${C.m}"/><path d="M20 48h80M20 76h80" stroke="${C.p}" stroke-width="4"/><path d="M20 78h80v26H20z" fill="${C.o}"/>`,
  door: `<path d="M34 12h52v94H34z" fill="${C.b}"/><circle cx="75" cy="60" r="4.500" fill="${C.y}"/><path d="M24 106h72" stroke="${C.d}" stroke-width="6"/>`,
  bag: gBag(60, 74, C.b, 1.5), home: house(C.r, `<path d="M50 68h20v36H50z" fill="${C.y}"/>`),
  bed: `<path d="M10 40h8v58h-8zM102 62h8v36h-8z" fill="${C.d}"/><path d="M14 66h92v20H14z" fill="${C.r}"/><path d="M20 52h28v16H20z" fill="${C.w}" stroke="${C.m}" stroke-width="2"/>`,
  window: `<path d="M20 16h80v88H20z" fill="${C.y}" stroke="${C.p}" stroke-width="8"/><path d="M60 16v88M20 60h80" stroke="${C.p}" stroke-width="6"/>`,
  letter: `<path d="M12 30h96v62H12z" fill="${C.w}" stroke="${C.p}" stroke-width="5"/><path d="M12 30l48 36 48-36" fill="none" stroke="${C.p}" stroke-width="5"/><circle cx="60" cy="66" r="8" fill="${C.r}"/>`,
  box: `<path d="M18 44h84v58H18z" fill="${C.o}"/><path d="M18 44l10-20h64l10 20z" fill="${C.b}"/><path d="M52 24h16v44H52z" fill="${C.y}"/>`,
  people: gPerson(30, 76, C.r, 0.85) + gPerson(90, 76, C.o, 0.85) + gPerson(60, 82, C.p, 0.95),
  coffee: `<path d="M22 48h60v34a18 18 0 0 1-18 18H40a18 18 0 0 1-18-18z" fill="${C.w}" stroke="${C.p}" stroke-width="5"/><path d="M82 56h8a11 11 0 0 1 0 24h-8" fill="none" stroke="${C.p}" stroke-width="5"/><path d="M27 52h50v8H27z" fill="${C.b}"/><path d="M40 38c-6-8 6-12 0-20M60 38c-6-8 6-12 0-20" fill="none" stroke="${C.o}" stroke-width="4"/>`,
  water: `<path d="M32 16h56l-8 90H40z" fill="${C.w}" stroke="${C.p}" stroke-width="5"/><path d="M36 48h48l-5 54H41z" fill="#7cc4dc"/>`,
  time: `<circle cx="60" cy="60" r="44" fill="${C.w}" stroke="${C.p}" stroke-width="7"/><path d="M60 32v28l18 12" fill="none" stroke="${C.r}" stroke-width="7" stroke-linecap="round"/>`,
  phone: `<rect x="36" y="10" width="48" height="100" rx="9" fill="${C.d}"/><path d="M42 22h36v68H42z" fill="${C.m}"/><circle cx="60" cy="100" r="4" fill="${C.w}"/>`,
  book: `<path d="M60 30c-14-10-32-10-46-6v68c14-4 32-4 46 6 14-10 32-10 46-6V24c-14-4-32-4-46 6z" fill="${C.w}" stroke="${C.p}" stroke-width="5"/><path d="M60 30v68" stroke="${C.p}" stroke-width="4"/><path d="M26 44h22M26 58h22M72 44h22M72 58h22" stroke="${C.o}" stroke-width="4"/>`,
  lunch: `<circle cx="60" cy="60" r="38" fill="${C.w}" stroke="${C.p}" stroke-width="5"/><path d="M38 66c0-30 44-30 44 0z" fill="${C.o}"/><path d="M36 66h48v8H36z" fill="#5c9e5a"/><path d="M8 34v52M112 34v52" stroke="${C.d}" stroke-width="6" stroke-linecap="round"/>`,
  money: `<path d="M10 34h100v54H10z" fill="#5c9e5a"/><circle cx="60" cy="61" r="16" fill="${C.w}"/><circle cx="60" cy="61" r="8" fill="${C.g}"/>`,
  morning: `<path d="M10 78h100v28H10z" fill="#5c9e5a"/><path d="M34 78a26 26 0 0 1 52 0z" fill="${C.g}"/><path d="M60 40V24M32 52L20 40M88 52l12-12" stroke="${C.g}" stroke-width="6" stroke-linecap="round"/>`,
  night: `<path d="M8 8h104v104H8z" fill="${C.d}"/><path d="M74 26a34 34 0 1 0 16 56 30 30 0 0 1-16-56z" fill="${C.y}"/><circle cx="92" cy="36" r="3" fill="${C.w}"/><circle cx="26" cy="28" r="3" fill="${C.w}"/>`,
  big: gBag(60, 72, C.r, 1.75) , small: gBag(60, 90, C.r, 0.55) + `<path d="M12 106h96" stroke="${C.m}" stroke-width="4"/>`,
  open: `<path d="M34 12h52v94H34z" fill="${C.y}"/><path d="M34 12l-20 12v94l20-12z" fill="${C.b}"/><path d="M86 106h22" stroke="${C.d}" stroke-width="6"/>`,
  closed: `<path d="M34 12h52v94H34z" fill="${C.b}"/><circle cx="75" cy="60" r="4.500" fill="${C.y}"/><path d="M24 106h72" stroke="${C.d}" stroke-width="6"/><path d="M44 48h26v16H44z" fill="${C.r}"/>`,
  happy: `<circle cx="60" cy="60" r="42" fill="${C.y}"/><circle cx="45" cy="50" r="5" fill="${C.d}"/><circle cx="75" cy="50" r="5" fill="${C.d}"/><path d="M38 68c8 20 36 20 44 0" fill="none" stroke="${C.d}" stroke-width="6" stroke-linecap="round"/>`,
  tired: `<circle cx="60" cy="60" r="42" fill="${C.m}"/><path d="M36 52h16M68 52h16" stroke="${C.d}" stroke-width="6" stroke-linecap="round"/><path d="M46 80h28" stroke="${C.d}" stroke-width="6" stroke-linecap="round"/>`,
  sleep: `<path d="M10 66h100v24H10z" fill="${C.p}"/><circle cx="32" cy="56" r="13" fill="${C.s}"/><path d="M46 90V62c30-10 56-4 64 4v24z" fill="${C.r}"/><text x="66" y="42" font-size="30" font-weight="700" fill="${C.d}">z</text><text x="86" y="26" font-size="22" font-weight="700" fill="${C.d}">z</text>`,
  read: gPerson(60, 60, C.p, 1.05) + `<path d="M60 76c-10-7-22-7-32-4v32c10-3 22-3 32 4 10-7 22-7 32-4V72c-10-3-22-3-32 4z" fill="${C.w}" stroke="${C.r}" stroke-width="4"/>`,
  call: gPerson(52, 74, C.r, 1.1) + `<rect x="66" y="22" width="13" height="30" rx="4" fill="${C.d}"/><path d="M88 24c8 8 8 18 0 26M98 16c14 13 14 29 0 42" fill="none" stroke="${C.p}" stroke-width="4"/>`,
};
