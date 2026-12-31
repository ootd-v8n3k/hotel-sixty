// 녹음할 소리 목록을 뽑음: node tools/list.js > clips.json
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(root, f), "utf8").replace(/^"use strict";/, "");
const data = fs.readdirSync(path.join(root, "data")).filter(f => /^w\d+\.js$/.test(f)).sort().map(f => "data/" + f);
const src = ["js/core.js", "js/grade.js", "js/audio.js", "js/quiz.js", "data/plan.js", ...data, "data/plus.js", "data/pics.js", "js/me.js", "js/cliplist.js"].map(read).join("\n;\n");
const ctx = { window: {}, document: { querySelectorAll: () => [] }, localStorage: { getItem: () => null }, TextEncoder, console, setTimeout };
vm.runInNewContext(src + "\n;buildLex(); window.OUT = JSON.stringify({ voices: VOICES, clips: clipList() });", ctx);
process.stdout.write(ctx.window.OUT);
