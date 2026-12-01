const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME || "./apply_theme.js");
const SZ = require("./imgsize.json");
const NOTES = require("./notes.js");

const THEME = { name: "Counterfactual Cooling", headFontFace: "Arial", bodyFontFace: "Arial",
  colors: { dk1: "263238", lt1: "FFFFFF", dk2: "315C4C", lt2: "F7F6F2", accent1: "315C4C", accent2: "6D9278",
            accent3: "D98B45", accent4: "416D9B", accent5: "A7ADA8", accent6: "0B5FA5", hlink: "416D9B", folHlink: "315C4C" } };
const K = { bg: "F7F6F2", text: "263238", green: "315C4C", veg: "6D9278", heat: "D98B45", ai: "416D9B", gray: "A7ADA8",
            tint: "E9EEE9", tintB: "E6ECF3", tintO: "F6EADF", mute: "5F6B66", white: "FFFFFF" };
// strategy colours = the report figures' colours
const SC = { "Population × heat": "D55E00", "Population-first": "E69F00", "Model-targeted (AI)": "0B5FA5", "HVI-first": "CC79A7",
             "Hottest-first": "882255", "Cooling-only": "56B4E9", "Canopy-gap-first": "009E73", "Random (mean)": "8C8C8C" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: "Arial", bodyFontFace: "Arial" };
pres.title = "Counterfactual Cooling — Final Presentation"; pres.author = "Manching220";
const FOOT = "Counterfactual Cooling · AI for Urban Sustainability · University of Pennsylvania · Dec 2026";

pres.defineSlideMaster({ title: "CONTENT", background: { color: K.bg },
  objects: [{ text: { text: FOOT, options: { x: 0.55, y: 7.05, w: 9.5, h: 0.3, fontSize: 11, color: K.mute, margin: 0 } } }],
  slideNumber: { x: 12.25, y: 7.05, w: 0.55, h: 0.3, fontSize: 12, color: K.mute, align: "right" } });
pres.defineSlideMaster({ title: "APPENDIX", background: { color: K.bg },
  objects: [{ text: { text: "Backup · " + FOOT, options: { x: 0.55, y: 7.05, w: 10.5, h: 0.3, fontSize: 11, color: K.mute, margin: 0 } } }],
  slideNumber: { x: 12.25, y: 7.05, w: 0.55, h: 0.3, fontSize: 12, color: K.mute, align: "right" } });
pres.defineSlideMaster({ title: "COVER", background: { color: K.bg } });

const img = (s, name, x, y, w, alt) => { const [pw, ph] = SZ[name]; const h = w * ph / pw; s.addImage({ path: `img/${name}.png`, x, y, w, h, altText: alt, objectName: name }); return h; };
const imgH = (s, name, x, y, h, alt) => { const [pw, ph] = SZ[name]; const w = h * pw / ph; s.addImage({ path: `img/${name}.png`, x, y, w, h, altText: alt, objectName: name }); return w; };
const TT = (s, t, size = 30) => s.addText(t, { isTextBox: true, x: 0.55, y: 0.3, w: 12.25, h: 0.8, fontFace: "Arial", fontSize: size, bold: true, color: K.green, valign: "middle", margin: 0, objectName: "title" });
const txt = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, fontFace: "Arial", color: K.text, margin: 0, valign: "top" }, o));
const bullets = (s, items, o) => s.addText(items.map((t, i) => ({ text: t, options: { bullet: { indent: 16 }, breakLine: i < items.length - 1 } })),
  Object.assign({ isTextBox: true, fontFace: "Arial", fontSize: 18, color: K.text, paraSpaceAfter: 6, margin: 0, valign: "top" }, o));
const box = (s, x, y, w, h, fill, name, line) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: line ? { color: line, width: 1 } : { type: "none" }, rectRadius: 0.08, objectName: name });
const source = (s, t, y = 6.68) => txt(s, t, { x: 0.55, y, w: 12.25, h: 0.3, fontSize: 12, color: K.mute, italic: true });
const notes = (s, i) => { const n = NOTES[i]; s.addNotes(`SCRIPT (EN, ~${n.en.split(/\s+/).length} words, ${n.t}):\n${n.en}\n\n中文对照：\n${n.zh}\n\n建议时间：${n.t}\nEmergency cue words: ${n.cues}\n指向：${n.point}`); };
const statBlock = (s, x, y, w, big, label, color) => { txt(s, big, { x, y, w, h: 0.62, fontSize: 36, bold: true, color }); txt(s, label, { x, y: y + 0.64, w, h: 0.5, fontSize: 14, color: K.mute }); };
const chartFont = { catAxisLabelFontFace: "Arial", valAxisLabelFontFace: "Arial", dataLabelFontFace: "Arial", legendFontFace: "Arial", titleFontFace: "Arial" };

// ---------- Slide 1 cover ----------
pres.addSection({ title: "Presentation" });
let s = pres.addSlide({ masterName: "COVER", sectionTitle: "Presentation" });
txt(s, "AI for Urban Sustainability · Final Project", { x: 0.7, y: 0.75, w: 6.2, h: 0.4, fontSize: 16, bold: true, color: K.veg });
txt(s, "Counterfactual\nCooling", { x: 0.7, y: 1.2, w: 6.3, h: 1.6, fontSize: 46, bold: true, color: K.green, lineSpacingMultiple: 0.95 });
txt(s, "A Model-Based Scenario Analysis of Where Additional Tree Canopy Could Lower Land Surface Temperature for Philadelphia Residents",
  { x: 0.7, y: 2.95, w: 6.1, h: 1.45, fontSize: 21, color: K.text });
txt(s, [{ text: "Manching220", options: { bold: true, breakLine: true } }, { text: "University of Pennsylvania", options: { breakLine: true } }, { text: "December 2026" }],
  { x: 0.7, y: 4.75, w: 6.0, h: 1.2, fontSize: 18, color: K.text, lineSpacingMultiple: 1.15 });
txt(s, "Code & results: github.com/Manching220/counterfactual-cooling", { x: 0.7, y: 6.55, w: 6.2, h: 0.35, fontSize: 13, color: K.mute });
img(s, "s01_cover_lst", 7.15, 0.55, 5.75, "Map of summer land surface temperature in Philadelphia, 2021–24");
notes(s, 0);

// ---------- Slide 2 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Is the Hottest Place the Best Place to Plant Trees?");
bullets(s, ["Urban heat is unevenly distributed across Philadelphia.", "Tree canopy is an important heat-adaptation strategy.",
  "The hottest cells are not always where most residents live.", "Limited planting resources require spatial prioritization."],
  { x: 0.55, y: 1.45, w: 4.15, h: 3.6, fontSize: 20, paraSpaceAfter: 10 });
img(s, "s02_three_maps", 4.95, 1.2, 7.85, "Three maps: land surface temperature, tree canopy and residents per hectare");
box(s, 0.55, 5.35, 12.25, 1.15, K.tint, "question");
txt(s, [{ text: "Research question  ", options: { bold: true, color: K.veg } },
  { text: "Where should additional tree canopy be placed to maximize population-weighted cooling benefits?", options: { bold: true, color: K.green } }],
  { x: 0.8, y: 5.42, w: 11.8, h: 1.0, fontSize: 22, valign: "middle" });
source(s, "100 m grid · LST: Landsat 8/9, Jun–Aug 2021–24 · Canopy: U-Net on NAIP 2025 · Residents: ACS 2018–22, distributed by building area");
notes(s, 1);

// ---------- Slide 3 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "From Heat Mapping to Planning Decisions");
const cards = [
  ["01", "Prediction", "Can AI accurately map tree canopy and predict urban land surface temperature?", "U-Net canopy mapping · LightGBM LST model (RQ1)", K.veg, K.tint],
  ["02", "Intervention", "Are model-estimated cooling effects consistent with historical observations?", "Historical observational validation, 2008→2018 (RQ2)", K.heat, K.tintO],
  ["03", "Decision-making", "Can AI improve planting decisions under a fixed canopy budget — and support environmental equity?", "8 siting strategies · equity targeting (RQ3–RQ5)", K.ai, K.tintB]];
cards.forEach(([n, h, q, ev, col, tint], i) => {
  const x = 0.55 + i * 4.2;
  box(s, x, 1.35, 3.85, 4.15, tint, "card" + n);
  txt(s, n, { x: x + 0.3, y: 1.55, w: 1.5, h: 0.7, fontSize: 40, bold: true, color: col });
  txt(s, h, { x: x + 0.3, y: 2.3, w: 3.3, h: 0.5, fontSize: 24, bold: true, color: K.text });
  txt(s, q, { x: x + 0.3, y: 2.9, w: 3.3, h: 1.6, fontSize: 18 });
  txt(s, ev, { x: x + 0.3, y: 4.6, w: 3.3, h: 0.75, fontSize: 14, color: K.mute });
  if (i < 2) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 3.88, y: 3.25, w: 0.28, h: 0.4, fill: { color: K.gray }, line: { type: "none" }, objectName: "arrow" + i });
});
box(s, 0.55, 5.8, 12.25, 0.85, K.green, "guiding");
txt(s, "Guiding question: Can AI improve urban tree-planting decisions beyond simple planning rules?",
  { x: 0.8, y: 5.8, w: 11.8, h: 0.85, fontSize: 22, bold: true, color: K.white, valign: "middle" });
notes(s, 2);

// ---------- Slide 4 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Study Area and Data");
img(s, "s04_study_area", 0.55, 1.2, 4.65, "Map of Philadelphia with census tracts and analysed 100 m cells");
statBlock(s, 5.6, 1.2, 2.3, "35,230", "analysed grid cells", K.green);
statBlock(s, 8.05, 1.2, 2.0, "100 m", "spatial resolution", K.green);
statBlock(s, 10.2, 1.2, 2.6, "≈1.59 M", "residents (ACS 2018–22)", K.green);
const groups = [
  ["Remote Sensing", K.tintB, K.ai, ["NAIP aerial imagery, 2 m (2017 training, 2025 present)", "Landsat summer LST, 30 m: 2007–11, 2016–20, 2021–24"]],
  ["Built Environment", K.tintO, K.heat, ["Overture building footprints and heights", "City canopy 2008 / 2018 · Copernicus DEM · water"]],
  ["Population & Vulnerability", K.tint, K.veg, ["ACS 2018–22: all residents, 65+, below poverty line", "City Heat Vulnerability Index (2019), by census tract"]]];
groups.forEach(([h, tint, col, items], i) => {
  const y = 2.6 + i * 1.38;
  box(s, 5.6, y, 7.2, 1.22, tint, "data" + i);
  txt(s, h, { x: 5.8, y: y + 0.1, w: 6.8, h: 0.38, fontSize: 18, bold: true, color: col });
  bullets(s, items, { x: 5.8, y: y + 0.5, w: 6.8, h: 0.7, fontSize: 15, paraSpaceAfter: 2 });
});
source(s, "All data public; downloaded Nov 2026. Full source table and temporal alignment: Appendix A.");
notes(s, 3);

// ---------- Slide 5 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "AI Framework for Counterfactual Cooling");
const mods = [
  ["Module 1", "Canopy Mapping", "U-Net + NAIP imagery", "Present-day tree canopy (2025)", "Updates the City's 2018 canopy map to today.", K.veg, K.tint],
  ["Module 2", "LST Prediction", "Environmental features + LightGBM", "Predicted land surface temperature", "Learns how canopy and buildings relate to surface heat.", K.ai, K.tintB],
  ["Module 3", "Historical Validation", "Canopy change + observed LST change, 2008→2018", "Scenario plausibility check", "Tests whether modelled cooling matches history.", K.heat, K.tintO],
  ["Module 4", "Planning Decisions", "Hypothetical canopy + population", "Budgeted siting & equity analysis", "Compares where 50–400 ha of canopy helps most.", K.green, "E3E8E4"]];
mods.forEach(([m, h, inp, out, role, col, tint], i) => {
  const x = 0.55 + i * 3.13;
  box(s, x, 1.3, 2.85, 4.3, tint, "module" + i);
  txt(s, m, { x: x + 0.2, y: 1.42, w: 2.5, h: 0.3, fontSize: 14, bold: true, color: col });
  txt(s, h, { x: x + 0.2, y: 1.72, w: 2.5, h: 0.75, fontSize: 21, bold: true, color: K.text });
  txt(s, [{ text: "In: ", options: { bold: true, color: col } }, { text: inp }], { x: x + 0.2, y: 2.55, w: 2.5, h: 0.9, fontSize: 15 });
  txt(s, [{ text: "Out: ", options: { bold: true, color: col } }, { text: out }], { x: x + 0.2, y: 3.5, w: 2.5, h: 0.8, fontSize: 15 });
  txt(s, role, { x: x + 0.2, y: 4.45, w: 2.5, h: 1.0, fontSize: 15, italic: true, color: K.mute });
  if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.87, y: 3.2, w: 0.24, h: 0.36, fill: { color: K.gray }, line: { type: "none" }, objectName: "farrow" + i });
});
box(s, 0.55, 5.85, 12.25, 0.95, K.white, "validation", "C9D3CC");
txt(s, [{ text: "Checks at every step:  ", options: { bold: true, color: K.green } },
  { text: "held-out test tiles (U-Net) · spatial cross-validation with 1, 2 and 4 km blocks · historical comparison with a negative control · sensitivity to planting cap, tie order and evaluation model" }],
  { x: 0.8, y: 5.9, w: 11.8, h: 0.85, fontSize: 16, valign: "middle" });
notes(s, 4);

// ---------- Slide 6 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "AI Can Predict Urban Surface Temperature");
txt(s, "Canopy mapping on a held-out test tile (median case)", { x: 0.55, y: 1.15, w: 6.0, h: 0.35, fontSize: 15, bold: true, color: K.veg });
img(s, "s06_unet_row", 0.55, 1.5, 5.6, "NAIP image, ground truth canopy, NDVI baseline and U-Net prediction for one test tile");
statBlock(s, 0.55, 3.7, 2.8, "0.699", "U-Net IoU (test tiles)", K.veg);
statBlock(s, 3.4, 3.7, 3.1, "0.528", "NDVI baseline IoU", K.gray);
bullets(s, ["U-Net improves canopy identification over NDVI.", "LightGBM captures spatial variation in surface heat.",
  "Neighbourhood-scale (300 m) features matter most."], { x: 0.55, y: 4.95, w: 6.1, h: 1.25, fontSize: 17, paraSpaceAfter: 3 });
s.addChart(pres.charts.BAR, [{ name: "Spatial CV R²", labels: ["NDVI-only linear", "Linear, physical", "Random forest", "LightGBM (used)"], values: [0.701, 0.801, 0.859, 0.862] }],
  Object.assign({ x: 6.85, y: 1.15, w: 5.95, h: 2.55, barDir: "bar", chartColors: ["A7ADA8", "A7ADA8", "A7ADA8", "416D9B"], valAxisMinVal: 0.6, valAxisMaxVal: 0.9,
  showValue: true, dataLabelFormatCode: "0.000", dataLabelFontSize: 14, dataLabelPosition: "outEnd", catAxisLabelFontSize: 14, valAxisLabelFontSize: 12, valAxisHidden: true,
  valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, showTitle: true, title: "LST model: spatial-CV R² (RMSE 1.66 °C)", titleFontSize: 15, titleColor: "263238",
  catAxisLabelColor: "263238", dataLabelColor: "263238", objectName: "chart_r2" }, chartFont));
s.addChart(pres.charts.BAR, [{ name: "mean |SHAP| (°C)", labels: ["Elevation", "Canopy 700 m", "Canopy own cell", "Canopy 300 m", "Buildings 300 m"], values: [0.35, 0.43, 0.46, 1.41, 1.59] }],
  Object.assign({ x: 6.85, y: 3.8, w: 5.95, h: 2.45, barDir: "bar", chartColors: ["8C8C8C", "E69F00", "0B5FA5", "D55E00", "D55E00"], valAxisMinVal: 0, valAxisMaxVal: 2.0,
  showValue: true, dataLabelFormatCode: "0.00", dataLabelFontSize: 14, dataLabelPosition: "outEnd", catAxisLabelFontSize: 14, valAxisHidden: true,
  valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, showTitle: true, title: "Top SHAP features: mean |SHAP| (°C)", titleFontSize: 15, titleColor: "263238",
  catAxisLabelColor: "263238", dataLabelColor: "263238", objectName: "chart_shap" }, chartFont));
box(s, 0.55, 6.3, 12.25, 0.62, K.tintB, "conclusion6");
txt(s, "AI provides a strong predictive foundation, but prediction accuracy alone does not establish intervention effects.",
  { x: 0.75, y: 6.3, w: 11.9, h: 0.62, fontSize: 18, bold: true, color: K.ai, valign: "middle" });
notes(s, 5);

// ---------- Slide 7 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Accurate Prediction Does Not Guarantee Accurate Intervention Estimates", 25);
txt(s, "Historical observational validation, 2008→2018 (LST change per +10 pp canopy)", { x: 0.55, y: 1.3, w: 6.2, h: 0.35, fontSize: 15, bold: true, color: K.mute });
statBlock(s, 0.55, 1.75, 2.9, "−0.652 °C", "model-estimated change [CI −0.689, −0.613]", K.ai);
statBlock(s, 3.55, 1.75, 2.9, "−0.359 °C", "historical observed association [CI −0.420, −0.218]", K.heat);
box(s, 0.55, 3.05, 5.9, 0.7, K.white, "ratio", "D9C3AE");
txt(s, "≈ 1.8× larger model-estimated cooling magnitude", { x: 0.75, y: 3.05, w: 5.6, h: 0.7, fontSize: 20, bold: true, color: K.text, valign: "middle" });
bullets(s, ["Same direction in model and history.", "The model estimates a much larger cooling magnitude.",
  "The gap holds under every robustness check (ratio 0.52–0.59).", "History gives limited support for the modelled magnitude."], { x: 0.55, y: 3.95, w: 6.0, h: 2.15, fontSize: 16, paraSpaceAfter: 5 });
img(s, "s07_slopes", 6.75, 1.35, 6.05, "Confidence-interval plot of model-estimated and historical slopes");
box(s, 0.55, 6.2, 12.25, 0.65, K.tintO, "causal");
txt(s, "Predictive accuracy does not establish causality — this is a plausibility check, not a causal estimate.",
  { x: 0.75, y: 6.2, w: 11.9, h: 0.65, fontSize: 18, bold: true, color: "9A5A22", valign: "middle" });
notes(s, 6);

// ---------- Slide 8 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Cooling Potential Varies Across Space");
img(s, "s08_cooling_maps", 0.55, 1.15, 7.55, "Maps of local cooling potential and the 200 ha AI scenario");
bullets(s, ["Added canopy is a hypothetical intervention.", "Each 1 ha cell gains at most +20 pp canopy.",
  "Estimates include neighbourhood canopy change (spill-over).", "All strategies share the same canopy area budget."],
  { x: 8.4, y: 1.2, w: 4.4, h: 2.75, fontSize: 16, paraSpaceAfter: 5 });
box(s, 8.4, 4.0, 4.4, 2.65, K.tintB, "metric");
txt(s, "Population-weighted land surface cooling benefit", { x: 8.6, y: 4.08, w: 4.0, h: 0.62, fontSize: 16, bold: true, color: K.ai });
txt(s, "person-°C = Σ cells (residents × model-estimated LST reduction)", { x: 8.6, y: 4.7, w: 4.0, h: 0.62, fontSize: 15, bold: true });
bullets(s, ["A comparison index for planning scenarios", "LST ≠ temperature people feel", "Budget = canopy area, not money", "Capacity ≠ field-verified feasibility"],
  { x: 8.6, y: 5.35, w: 4.05, h: 1.3, fontSize: 14, paraSpaceAfter: 1 });
source(s, "100 m cells; colour scale shared by both maps, values above 2.5 °C shown at the top colour. Model estimates, not measured cooling.", 6.72);
notes(s, 7);

// ---------- Slide 9 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Better Predictions Do Not Always Lead to Better Decisions");
const B = { "Population × heat": [221.8, 402.1, 695.4, 1189.4], "Population-first": [217.0, 389.0, 688.8, 1195.6], "Model-targeted (AI)": [185.1, 358.1, 662.0, 1161.0],
  "HVI-first": [68.2, 126.8, 268.5, 551.3], "Hottest-first": [45.5, 89.8, 206.5, 518.3], "Random (mean)": [41.1, 82.1, 164.5, 331.8], "Cooling-only": [48.0, 77.3, 127.8, 231.0], "Canopy-gap-first": [28.7, 58.8, 112.5, 160.8] };
const order = Object.keys(B);
s.addChart(pres.charts.LINE, order.map(k => ({ name: k, labels: ["50", "100", "200", "400"], values: B[k] })),
  Object.assign({ x: 0.45, y: 1.15, w: 6.35, h: 3.6, chartColors: order.map(k => SC[k]), lineSize: 2, lineDataSymbol: "circle", lineDataSymbolSize: 6,
  showLegend: true, legendPos: "r", legendFontSize: 14, catAxisLabelFontSize: 14, valAxisLabelFontSize: 14, catAxisTitle: "Additional canopy area budget (ha)", showCatAxisTitle: true,
  catAxisTitleFontSize: 14, valAxisTitle: "Benefit (thousand person-°C)", showValAxisTitle: true, valAxisTitleFontSize: 14, valAxisMaxVal: 1200, valAxisMajorUnit: 400,
  valGridLine: { color: "DDDDDD", size: 0.5 }, catGridLine: { style: "none" }, showTitle: true, title: "Benefit for all residents across budgets", titleFontSize: 15, titleColor: "263238",
  catAxisLabelColor: "263238", valAxisLabelColor: "263238", objectName: "chart_curves" }, chartFont));
const r200 = [["Population × heat", 695368], ["Population-first", 688758], ["Model-targeted (AI)", 662043], ["HVI-first", 268461], ["Hottest-first", 206475], ["Random (mean)", 164530], ["Cooling-only", 127763], ["Canopy-gap-first", 112520]].reverse();
s.addChart(pres.charts.BAR, [{ name: "200 ha", labels: r200.map(r => r[0]), values: r200.map(r => r[1]) }],
  Object.assign({ x: 6.95, y: 1.15, w: 5.85, h: 3.6, barDir: "bar", chartColors: r200.map(r => ["Population × heat", "Population-first", "Model-targeted (AI)"].includes(r[0]) ? SC[r[0]] : "C3C7C4"),
  showValue: true, dataLabelFormatCode: "#,##0", dataLabelFontSize: 14, dataLabelPosition: "outEnd", catAxisLabelFontSize: 14, valAxisHidden: true, valAxisMaxVal: 900000,
  valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, showTitle: true, title: "200 ha scenario: benefit (person-°C)", titleFontSize: 15, titleColor: "263238",
  catAxisLabelColor: "263238", dataLabelColor: "263238", objectName: "chart_200ha" }, chartFont));
box(s, 0.55, 4.82, 12.25, 1.47, K.white, "findings", "C9D3CC");
txt(s, "Key findings", { x: 0.75, y: 4.88, w: 2.0, h: 0.33, fontSize: 16, bold: true, color: K.green });
bullets(s, ["Population rules beat the AI ranking at every budget (AI 2–17% lower).", "Population distribution is a major driver of benefits."],
  { x: 0.75, y: 5.22, w: 5.95, h: 1.0, fontSize: 15, paraSpaceAfter: 3 });
bullets(s, ["Cooling potential alone falls below random at 200 ha.", "AI beats heat, HVI and canopy-gap rules (2.5–5.9×)."],
  { x: 6.85, y: 5.22, w: 5.85, h: 1.0, fontSize: 15, paraSpaceAfter: 3 });
box(s, 0.55, 6.4, 12.25, 0.55, K.green, "implication9");
txt(s, "Planning implication: evaluate complex AI methods against strong, transparent planning baselines.",
  { x: 0.75, y: 6.4, w: 11.9, h: 0.55, fontSize: 17, bold: true, color: K.white, valign: "middle" });
notes(s, 8);

// ---------- Slide 10 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Cooling Efficiency and Environmental Equity");
img(s, "s10_equity_maps", 1.45, 1.1, 10.4, "Recommended cells at 200 ha for three planning targets");
s.addChart(pres.charts.BAR, [{ name: "Target group", labels: ["65+ targeting", "Poverty targeting"], values: [27.2, 32.6] }, { name: "All residents", labels: ["65+ targeting", "Poverty targeting"], values: [-13.6, -14.1] }],
  Object.assign({ x: 0.45, y: 4.7, w: 5.6, h: 2.3, barDir: "col", barGrouping: "clustered", catAxisLabelPos: "low", chartColors: ["315C4C", "A7ADA8"], showValue: true, dataLabelFormatCode: '+0.0"%";-0.0"%"',
  dataLabelFontSize: 14, catAxisLabelFontSize: 14, valAxisHidden: true, valAxisMinVal: -25, valAxisMaxVal: 45, dataLabelPosition: "outEnd", valGridLine: { style: "none" }, catGridLine: { style: "none" },
  showLegend: true, legendPos: "b", legendFontSize: 13, showTitle: true, title: "Change vs. all-resident AI ranking, 200 ha", titleFontSize: 14, titleColor: "263238",
  catAxisLabelColor: "263238", dataLabelColor: "263238", objectName: "chart_equity" }, chartFont));
bullets(s, ["Different groups benefit from different locations (only ~⅓ overlap).", "Maximizing total cooling does not automatically maximize benefits for vulnerable residents.",
  "Targeting reveals an efficiency–equity trade-off."], { x: 6.3, y: 4.75, w: 6.5, h: 1.55, fontSize: 16, paraSpaceAfter: 3 });
box(s, 6.3, 6.35, 6.5, 0.6, K.tint, "implication10");
txt(s, "Different planning priorities lead to different spatial recommendations.", { x: 6.45, y: 6.35, w: 6.3, h: 0.6, fontSize: 16, bold: true, color: K.green, valign: "middle" });
notes(s, 9);

// ---------- Slide 11 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "What Should Urban Planners Take Away?");
const concl = [["01", "Prediction", "AI can support accurate urban heat mapping, but predictive accuracy does not guarantee reliable intervention estimates.", K.ai, K.tintB],
  ["02", "Decision-making", "Simple population-based strategies can outperform more complex AI-based rankings.", K.heat, K.tintO],
  ["03", "Environmental Equity", "Different planning objectives produce different spatial recommendations and benefit distributions.", K.veg, K.tint]];
concl.forEach(([n, h, t, col, tint], i) => {
  const x = 0.55 + i * 4.2; box(s, x, 1.25, 3.85, 2.85, tint, "concl" + n);
  txt(s, n + "  " + h, { x: x + 0.25, y: 1.4, w: 3.4, h: 0.45, fontSize: 20, bold: true, color: col });
  txt(s, t, { x: x + 0.25, y: 1.95, w: 3.4, h: 2.05, fontSize: 18 });
});
box(s, 0.55, 4.3, 12.25, 1.2, K.white, "limits", "C9D3CC");
txt(s, "Limitations", { x: 0.75, y: 4.38, w: 3, h: 0.35, fontSize: 16, bold: true, color: K.mute });
txt(s, "Model-based scenarios, not causal estimates  ·  Land surface temperature, not actual human heat exposure  ·  Hypothetical planting capacity, not field-verified feasibility",
  { x: 0.75, y: 4.75, w: 11.9, h: 0.7, fontSize: 16 });
box(s, 0.55, 5.75, 12.25, 1.1, K.green, "closing");
txt(s, "The value of AI in urban planning lies not only in making accurate predictions, but also in understanding when those predictions improve decisions.",
  { x: 0.8, y: 5.75, w: 11.8, h: 1.1, fontSize: 20, bold: true, color: K.white, valign: "middle" });
notes(s, 10);

// ================= Appendix =================
pres.addSection({ title: "Backup" });
const ap = (title) => { const a = pres.addSlide({ masterName: "APPENDIX", sectionTitle: "Backup" }); TT(a, title, 26); return a; };
const tblOpts = (x, y, w, colW, fs = 14) => ({ x, y, w, colW, fontFace: "Arial", fontSize: fs, color: K.text, border: { type: "solid", pt: 0.5, color: "C9D3CC" }, fill: { color: K.white }, margin: 0.05, valign: "middle" });
const hdr = (cells) => cells.map(c => ({ text: c, options: { bold: true, fill: { color: "E3E8E4" }, color: K.green } }));

// A
s = ap("Appendix A — Data Sources and Temporal Alignment");
s.addTable([hdr(["Layer", "Source", "Years", "Resolution", "Use"]),
  ["Land surface temperature", "USGS Landsat C2 L2 (Planetary Computer), Jun–Aug", "2007–11 (L5), 2016–20 (L8), 2021–24 (L8/9)", "30 m → 100 m", "target, validation"],
  ["Tree canopy", "City PPR canopy change (UVM SAL)", "2008, 2018", "vector → 2 m", "features, labels"],
  ["Aerial imagery", "USDA NAIP", "2017, 2025", "0.6 m → 2 m", "U-Net"],
  ["Buildings", "Overture Maps (548,292 footprints)", "release of Nov 2026", "vector → 2 m", "features, population weights"],
  ["Elevation", "Copernicus DEM GLO-30", "—", "30 m → 100 m", "feature"],
  ["Population", "ACS 5-year: B01003, B01001 (65+), B17001 (poverty)", "2018–22", "tract → 100 m", "beneficiaries"],
  ["Heat Vulnerability Index", "City of Philadelphia (hvi_score)", "2019", "tract", "HVI-first strategy"]],
  tblOpts(0.55, 1.2, 12.25, [2.3, 3.7, 2.75, 1.6, 1.9], 13));
box(s, 0.55, 5.15, 12.25, 1.6, K.tintO, "temporal");
txt(s, "Temporal alignment limits", { x: 0.75, y: 5.22, w: 5, h: 0.35, fontSize: 16, bold: true, color: "9A5A22" });
bullets(s, ["Canopy point years (2008, 2018) sit inside 5-year LST windows; present canopy (2025) vs LST 2021–24 vs ACS 2018–22.",
  "Building footprints are present-day and are used for both historical periods; Landsat 5 (120 m) vs Landsat 8 (100 m) thermal bands."],
  { x: 0.75, y: 5.6, w: 11.9, h: 1.1, fontSize: 15, paraSpaceAfter: 3 });

// B
s = ap("Appendix B — U-Net Architecture and Validation");
img(s, "fig03_unet_segmentation", 0.55, 1.15, 7.3, "Report Figure 3: U-Net segmentation examples and per-tile IoU");
s.addTable([hdr(["Test tiles", "IoU", "F1", "Precision", "Recall"]), ["NDVI > 0.30", "0.528", "0.691", "0.763", "0.632"], [{ text: "U-Net", options: { bold: true } }, { text: "0.699", options: { bold: true } }, "0.823", "0.808", "0.838"]],
  tblOpts(8.15, 1.2, 4.65, [1.3, 0.7, 0.7, 1.15, 0.8], 14));
bullets(s, ["4-level U-Net, inputs R, G, B, NIR; 256 × 256 tiles at 2 m (512 m).", "Spatial split by 4 km blocks: 927 train / 199 validation / 196 test tiles.",
  "Labels: City 2018 canopy; NDVI threshold tuned on validation tiles.", "Isotonic calibration of 100 m fractions: test-block R² 0.968, MAE 0.028.",
  "2025 canopy 19.5 % vs 19.8 % (City 2018) on analysed cells.", "Examples = 10th / 50th / 90th percentile tiles, not hand-picked."],
  { x: 8.15, y: 2.6, w: 4.65, h: 4.2, fontSize: 15, paraSpaceAfter: 4 });

// C
s = ap("Appendix C — LST Prediction and Spatial Cross-validation");
img(s, "fig04_lst_prediction", 0.55, 1.15, 6.95, "Report Figure 4: LST model comparison, predictions, residual map, CV robustness");
s.addTable([hdr(["Model", "Spatial R²", "RMSE °C", "Random R²"]), ["Linear, NDVI only", "0.701", "2.44", "0.703"], ["Linear, physical (M)", "0.801", "1.99", "0.805"],
  ["Random forest (M)", "0.859", "1.68", "0.880"], [{ text: "LightGBM (M), used", options: { bold: true } }, "0.862", "1.66", "0.878"], ["LightGBM (M + NDVI/NDBI)", "0.902", "1.40", "0.913"]],
  tblOpts(7.8, 1.2, 5.0, [2.15, 0.95, 0.95, 0.95], 13));
s.addTable([hdr(["Robustness (LightGBM M)", "R²"]), ["1 km blocks (main)", "0.862"], ["2 km blocks", "0.856"], ["4 km blocks", "0.847"], ["Nested CV, 1 km", "0.862"], ["No monotone constraint", "0.864"]],
  tblOpts(7.8, 3.75, 5.0, [3.9, 1.1], 13));
txt(s, "Residuals are spatially clustered (missing local factors such as roof and pavement materials).", { x: 7.8, y: 6.2, w: 5.0, h: 0.6, fontSize: 14, color: K.mute });

// D
s = ap("Appendix D — SHAP and Historical Validation");
img(s, "fig06_historical_validation", 0.55, 1.15, 6.9, "Report Figure 6: historical observational validation and robustness");
txt(s, "SHAP (model, not causal)", { x: 7.75, y: 1.2, w: 5, h: 0.35, fontSize: 16, bold: true, color: K.ai });
bullets(s, ["Building cover 300 m 1.59 °C · canopy 300 m 1.41 °C · canopy own cell 0.46 °C · canopy 700 m 0.43 °C.", "Canopy within 300 m has ~3× the mean |SHAP| of own-cell canopy."],
  { x: 7.75, y: 1.6, w: 5.05, h: 1.45, fontSize: 14, paraSpaceAfter: 3 });
txt(s, "Historical comparison", { x: 7.75, y: 3.15, w: 5, h: 0.35, fontSize: 16, bold: true, color: K.heat });
bullets(s, ["Slopes per +10 pp: model −0.652 [−0.689, −0.613]; history −0.359 [−0.420, −0.218]; E3 = partly consistent.",
  "Negative control (|Δcanopy| < 1 pp, n = 12,721): −0.197 °C — not zero.", "Gain cells −0.33 °C raw, −0.13 °C net of control; loss cells +0.34 raw, +0.54 net.",
  "Monotone constraint fixes direction; unconstrained model gives −0.643."], { x: 7.75, y: 3.55, w: 5.05, h: 3.3, fontSize: 14, paraSpaceAfter: 3 });

// E
s = ap("Appendix E — Siting Strategies and Sensitivity Analysis");
s.addTable([hdr(["Strategy", "Ranking score"]), ["Random", "random order, 5 seeds × 100 draws"], ["Hottest-first", "present-day LST"], ["HVI-first", "City HVI (ties by LST)"],
  ["Canopy-gap-first", "lowest canopy"], ["Population-first", "residents in 3×3 neighbourhood"], ["Cooling-only", "model-estimated local cooling per unit canopy"],
  ["Population × heat", "residents × LST percentile rank"], [{ text: "Model-targeted (AI)", options: { bold: true } }, "residents × model-estimated cooling"]],
  tblOpts(0.55, 1.2, 6.2, [2.3, 3.9], 14));
txt(s, "Budgets 50–400 ha; cap 20 pp per 1 ha cell; last cell partially filled; greedy heuristic (not a global optimum); evaluation with the full model incl. spill-over.",
  { x: 0.55, y: 5.0, w: 6.2, h: 1.0, fontSize: 14, color: K.mute });
s.addTable([hdr(["200 ha, person-°C", "cap 0.1", "cap 0.2", "cap 0.3"]), ["Population × heat", "630,651", "695,368", "716,467"], ["Population-first", "623,245", "688,758", "713,782"],
  [{ text: "Model-targeted (AI)", options: { bold: true } }, "563,552", "662,043", "671,418"], ["HVI-first", "282,966", "268,461", "233,716"], ["Hottest-first", "261,734", "206,475", "178,127"]],
  tblOpts(7.05, 1.2, 5.75, [2.3, 1.15, 1.15, 1.15], 14));
bullets(s, ["Ranking of top five identical under all caps; selected cells change (Jaccard 0.39–0.69).", "Tie order: only Canopy-gap-first changes (200 ha: 110,763–114,230).",
  "H4 not supported in all 19 variations; unconstrained evaluation: AI +0.6 % vs Population-first, still below Population × heat."],
  { x: 7.05, y: 4.1, w: 5.75, h: 2.7, fontSize: 14, paraSpaceAfter: 4 });

// F
s = ap("Appendix F — Environmental Equity Analysis");
s.addTable([hdr(["200 ha: person-°C (per-capita °C)", "All residents", "Residents 65+", "Below poverty"]),
  ["Model-targeted (all)", "662,043 (0.416)", "81,588 (0.366)", "178,675 (0.488)"], ["Model-targeted (65+)", "572,208 (0.359)", { text: "103,762 (0.465)", options: { bold: true } }, "119,856 (0.327)"],
  ["Model-targeted (poverty)", "568,835 (0.357)", "56,074 (0.251)", { text: "236,869 (0.646)", options: { bold: true } }], ["Population × heat", "695,368 (0.436)", "85,629 (0.384)", "188,702 (0.515)"],
  ["Population-first", "688,758 (0.432)", "86,103 (0.386)", "161,661 (0.441)"]], tblOpts(0.55, 1.2, 12.25, [3.85, 2.8, 2.8, 2.8], 14));
s.addTable([hdr(["Trade-off vs. AI (all)", "50 ha", "100 ha", "200 ha", "400 ha"]), ["65+ targeting: gain for 65+", "+54.3 %", "+39.4 %", "+27.2 %", "+18.8 %"],
  ["65+ targeting: loss for all", "−10.9 %", "−12.0 %", "−13.6 %", "−12.4 %"], ["Poverty targeting: gain for poverty group", "+57.8 %", "+44.0 %", "+32.6 %", "+25.9 %"],
  ["Poverty targeting: loss for all", "−5.5 %", "−13.6 %", "−14.1 %", "−11.5 %"]], tblOpts(0.55, 3.75, 8.0, [3.6, 1.1, 1.1, 1.1, 1.1], 14));
bullets(s, ["H5 trade-off (>5 % gain and >5 % loss) at every budget, both groups.", "Poverty = ACS B17001, below 100 % of the poverty line (tract rate × mapped residents).",
  "Groups overlap and are never summed."], { x: 8.8, y: 3.8, w: 4.0, h: 3.0, fontSize: 14, paraSpaceAfter: 4 });

// G
s = ap("Appendix G — Recommended Planting Areas and Limitations");
img(s, "fig10_recommended_areas", 0.55, 1.15, 6.4, "Report Figure 10: recommended cells and top-10 census tracts");
bullets(s, ["1,030 cells (200 ha) in 197 census tracts.", "430 cells also chosen by both population rules, 212 by one, 388 AI only.",
  "Top-10 tracts: 22 % of canopy, 25 % of benefit in treated tracts; 7 of 10 have positive HVI.", "Selected-cell overlap (Jaccard): AI vs Population-first 0.32, vs Population × heat 0.40."],
  { x: 7.25, y: 1.2, w: 5.55, h: 3.0, fontSize: 15, paraSpaceAfter: 5 });
box(s, 7.25, 4.35, 5.55, 2.45, K.tintO, "practical");
txt(s, "Practical planning limits", { x: 7.45, y: 4.42, w: 5, h: 0.35, fontSize: 16, bold: true, color: "9A5A22" });
bullets(s, ["Not field-verified: no survey of sidewalks, utilities, soil or ownership.", "Cap of 20 pp is a scenario value; the selected cells change with it.",
  "Benefits assume mature canopy (decades of growth).", "Residential night-time population only."], { x: 7.45, y: 4.8, w: 5.2, h: 1.95, fontSize: 14, paraSpaceAfter: 3 });

(async () => {
  await pres.writeFile({ fileName: "Final Presentation.pptx" });
  await applyTheme("Final Presentation.pptx", THEME);
  console.log("written");
})();
