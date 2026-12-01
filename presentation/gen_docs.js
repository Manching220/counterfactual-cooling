// Builds the speaker-script and cue-card markdown from notes.js
const fs = require("fs");
const N = require("./notes.js");
const T = ["Counterfactual Cooling (title)", "Is the Hottest Place the Best Place to Plant Trees?", "From Urban Heat Mapping to Planting Decisions",
  "Understanding Philadelphia", "From Urban Data to Planting Recommendations", "Mapping Trees and Predicting Surface Temperature", "How Reliable Are the Cooling Estimates?",
  "Estimating Cooling and Allocating New Canopy", "Which Planting Strategy Provides the Greatest Benefit?", "Where Should Philadelphia Plant Trees?",
  "What Can Urban Planners Learn from This Study?"];
const ST = ["Title", "Motivation", "Research questions", "Study area", "Framework", "RQ1", "RQ2", "Method (RQ2→RQ3)", "RQ3", "RQ3 result", "Conclusion"];
const sec = t => { const [m, s] = t.split(":"); return +m * 60 + +s; };
const fmt = x => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`;
const wc = s => s.split(/\s+/).length;
let cum = 0, words = 0;
let md = `# Final Presentation — Speaker Script / 演讲稿\n\nCounterfactual Cooling · AI for Urban Sustainability · University of Pennsylvania · December 2026\n\n`;
md += `**Core question:** Where should Philadelphia plant trees to maximize cooling benefits for residents? (cooling benefit = population-weighted, model-estimated land surface cooling)\n\n`;
md += `## 1. 汇报时间分配表\n\n| Slide | Title | Stage | Time | Words | Cumulative |\n|---|---|---|---|---|---|\n`;
N.forEach((n, i) => { cum += sec(n.t); words += wc(n.en); md += `| ${i + 1} | ${T[i]} | ${ST[i]} | ${n.t} | ${wc(n.en)} | ${fmt(cum)} |\n`; });
md += `| | **Total** | | **${fmt(cum)}** | **${words}** | |\n\n`;
md += `约 80 词/分钟的语速，正式部分约 ${fmt(cum)}，为 10 分钟汇报留出约 1.5 分钟用于停顿、切页和现场发挥。备用页 12–20（Backup A–I）不计入时间，答辩时按需跳转。如果超时，可把第 4 页缩短到只读三个数字，第 6 页只讲 LightGBM 的“输入→输出→改变树冠”三步，各节省约 10 秒。\n\n`;
md += `## 2. Continuous English script (${words} words) — 可直接打印练习\n\n`;
N.forEach((n, i) => { md += `**[${i + 1}] ${T[i]}** *(${n.t})*  \n${n.en}\n\n`; });
md += `## 3. 逐页中英文演讲稿（含提示词、指向、过渡句）\n\n`;
N.forEach((n, i) => {
  md += `### Slide ${i + 1} — ${T[i]}\n\n*建议时间 ${n.t} · ${wc(n.en)} words · ${ST[i]}*\n\n`;
  md += `**English**  \n${n.en}\n\n**中文翻译**  \n${n.zh}\n\n`;
  md += `- **Emergency cue words:** ${n.cues}\n- **图表指向：** ${n.point}\n- **过渡句 (transition):** *${n.trans}*\n\n`;
});
fs.writeFileSync("Speaker Script and Notes.md", md);

// Cue cards: one card per slide, English only, big type
let cc = `# Emergency Cue Cards — Final Presentation\n\nOne card per slide. If you forget the script, read the opening line, then follow the cue words — they match the words on the slide.\n\n`;
N.forEach((n, i) => {
  cc += `<div class="card">\n\n### ${i + 1} · ${T[i]} · ${n.t}\n\n`;
  cc += n.cues.split(" · ").map(c => `- ${c}`).join("\n") + `\n\n**Opening line:** ${(() => { const ss = n.en.split(/(?<=[.?!])\s/); let o = ""; for (const x of ss) { o += (o ? " " : "") + x; if (o.split(/\s+/).length >= 8) break; } return o; })()}\n\n**Transition:** ${n.trans}\n\n</div>\n\n`;
});
fs.writeFileSync("Cue Cards.md", cc);
console.log("total", fmt(cum), words);
