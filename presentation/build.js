const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME || "./apply_theme.js");
const SZ = require("./imgsize.json");
const NOTES = require("./notes.js");

const THEME = { name: "Counterfactual Cooling", headFontFace: "Arial", bodyFontFace: "Arial",
  colors: { dk1: "263238", lt1: "FFFFFF", dk2: "315C4C", lt2: "F7F6F2", accent1: "315C4C", accent2: "6D9278",
            accent3: "D98B45", accent4: "416D9B", accent5: "A7ADA8", accent6: "0B5FA5", hlink: "416D9B", folHlink: "315C4C" } };
// green = canopy / planning advice · orange = heat · blue = model estimates & model-targeted strategy · gray = supporting info
const K = { bg: "F7F6F2", text: "263238", green: "315C4C", veg: "6D9278", heat: "D98B45", model: "416D9B", gray: "A7ADA8",
            tint: "E9EEE9", tintB: "E6ECF3", tintO: "F6EADF", mute: "5F6B66", white: "FFFFFF", heatDark: "9A5A22" };
// strategy colours = the report figures' colours
const SC = { "Population × Heat": "D55E00", "Population-first": "E69F00", "Model-targeted": "0B5FA5", "HVI-first": "CC79A7",
             "Hottest-first": "882255", "Cooling-only": "56B4E9", "Canopy-gap-first": "009E73", "Random (mean)": "8C8C8C" };
const QUESTION = "Where should we plant trees to maximize cooling benefits for Philadelphia residents?";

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
const notes = (s, i) => { const n = NOTES[i]; s.addNotes(`SCRIPT (EN, ~${n.en.split(/\s+/).length} words, ${n.t}):\n${n.en}\n\n中文对照：\n${n.zh}\n\n建议时间：${n.t}\nEmergency cue words: ${n.cues}\n指向：${n.point}\n过渡句 (transition): ${n.trans}`); };
const statBlock = (s, x, y, w, big, label, color, bigSize = 36) => { txt(s, big, { x, y, w, h: 0.62, fontSize: bigSize, bold: true, color }); txt(s, label, { x, y: y + 0.64, w, h: 0.5, fontSize: 14, color: K.mute }); };
const chartFont = { catAxisLabelFontFace: "Arial", valAxisLabelFontFace: "Arial", dataLabelFontFace: "Arial", legendFontFace: "Arial", titleFontFace: "Arial" };
const stageTag = (s, t) => txt(s, t, { x: 9.3, y: 0.08, w: 3.5, h: 0.28, fontSize: 12, bold: true, color: K.veg, align: "right", objectName: "stage" });

// ---------- Slide 1 cover ----------
pres.addSection({ title: "Presentation" });
let s = pres.addSlide({ masterName: "COVER", sectionTitle: "Presentation" });
txt(s, "AI for Urban Sustainability · Final Project", { x: 0.7, y: 0.6, w: 6.2, h: 0.4, fontSize: 16, bold: true, color: K.veg });
txt(s, "Counterfactual Cooling", { x: 0.7, y: 1.0, w: 6.4, h: 0.8, fontSize: 36, bold: true, color: K.green });
txt(s, "A Model-Based Scenario Analysis of Where Additional Tree Canopy Could Lower Land Surface Temperature for Philadelphia Residents",
  { x: 0.7, y: 1.9, w: 6.2, h: 1.15, fontSize: 18, color: K.text });
box(s, 0.7, 3.2, 6.2, 1.45, K.tint, "question");
txt(s, [{ text: "Core planning question", options: { fontSize: 14, bold: true, color: K.veg, breakLine: true } },
  { text: QUESTION, options: { fontSize: 22, bold: true, color: K.green } }], { x: 0.92, y: 3.3, w: 5.8, h: 1.3, valign: "middle" });
txt(s, "Machine learning · remote sensing · spatial analysis", { x: 0.7, y: 4.8, w: 6.2, h: 0.35, fontSize: 15, italic: true, color: K.mute });
txt(s, [{ text: "Manching220", options: { bold: true, breakLine: true } }, { text: "University of Pennsylvania · December 2026" }],
  { x: 0.7, y: 5.35, w: 6.2, h: 0.8, fontSize: 18, color: K.text, lineSpacingMultiple: 1.15 });
txt(s, "Code & results: github.com/Manching220/counterfactual-cooling", { x: 0.7, y: 6.6, w: 6.2, h: 0.35, fontSize: 13, color: K.mute });
img(s, "s01_cover_lst", 7.15, 0.55, 5.75, "Map of summer land surface temperature in Philadelphia, 2021–24");
notes(s, 0);

// ---------- Slide 2 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
stageTag(s, "Stage 1 · Understand the City");
TT(s, "Is the Hottest Place the Best Place to Plant Trees?");
txt(s, [{ text: "Heat is unevenly distributed.", options: { bold: true, color: K.heatDark, breakLine: true } },
  { text: "Some neighborhoods are much hotter in summer.", options: { breakLine: true } }, { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Tree canopy varies across neighborhoods.", options: { bold: true, color: K.green, breakLine: true } },
  { text: "Leafy and treeless areas sit side by side.", options: { breakLine: true } }, { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Residents are unevenly distributed.", options: { bold: true, color: "5B5000", breakLine: true } },
  { text: "Dense rowhouse areas hold most people." }], { x: 0.55, y: 1.35, w: 4.2, h: 3.8, fontSize: 18 });
img(s, "s02_three_maps", 4.95, 1.2, 7.85, "Three maps: land surface temperature, tree canopy and residents per hectare");
box(s, 0.55, 5.3, 12.25, 1.25, K.tintO, "tension");
txt(s, [{ text: "Planning tension  ", options: { bold: true, color: K.heatDark } },
  { text: "The hottest locations are not necessarily where additional trees would provide the greatest benefits for residents.", options: { bold: true, color: K.text, breakLine: true } },
  { text: "Planting priorities should consider heat, people and cooling potential together.", options: { fontSize: 16, color: K.mute } }],
  { x: 0.8, y: 5.35, w: 11.8, h: 1.15, fontSize: 20, valign: "middle" });
source(s, "100 m grid · LST: Landsat 8/9, Jun–Aug 2021–24 · Canopy: U-Net on NAIP 2025 · Residents: ACS 2018–22, distributed by building area");
notes(s, 1);

// ---------- Slide 3 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "From Heat Mapping to Planting Decisions");
const cards = [
  ["01", "Prediction", "Can we accurately map tree canopy and predict land surface temperature?", "U-Net canopy mapping · LightGBM LST model (RQ1)", K.model, K.tintB],
  ["02", "Cooling Potential", "How much cooling could additional tree canopy provide?", "Scenario simulation · historical comparison (RQ2)", K.heat, K.tintO],
  ["03", "Planning Decisions and Equity", "Which planting strategies provide greater cooling benefits, and who benefits?", "8 siting strategies · equity targeting (RQ3–RQ5)", K.green, K.tint]];
cards.forEach(([n, h, q, ev, col, tint], i) => {
  const x = 0.55 + i * 4.2;
  box(s, x, 1.25, 3.85, 3.35, tint, "card" + n);
  txt(s, n, { x: x + 0.3, y: 1.38, w: 1.5, h: 0.6, fontSize: 34, bold: true, color: col });
  txt(s, h, { x: x + 0.3, y: 1.98, w: 3.35, h: 0.72, fontSize: 21, bold: true, color: K.text, valign: "middle" });
  txt(s, q, { x: x + 0.3, y: 2.75, w: 3.3, h: 1.1, fontSize: 18 });
  txt(s, ev, { x: x + 0.3, y: 3.92, w: 3.3, h: 0.6, fontSize: 14, color: K.mute });
  if (i < 2) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 3.88, y: 2.75, w: 0.28, h: 0.4, fill: { color: K.gray }, line: { type: "none" }, objectName: "arrow" + i });
});
const stages = [["Stage 1", "Understand the City", "slides 2, 4"], ["Stage 2", "Estimate Cooling Potential", "slides 6–8"], ["Stage 3", "Compare Siting Strategies", "slide 9"], ["Stage 4", "Evaluate Environmental Equity", "slide 10"]];
stages.forEach(([a, b, c], i) => {
  const x = 0.55 + i * 3.1;
  box(s, x, 4.8, 2.95, 0.85, K.white, "stage" + i, "C9D3CC");
  txt(s, [{ text: a + "  ·  " + c, options: { bold: true, color: K.veg, fontSize: 12, breakLine: true } }, { text: b, options: { bold: true } }],
    { x: x + 0.12, y: 4.8, w: 2.75, h: 0.85, fontSize: 15, valign: "middle" });
});
box(s, 0.55, 5.85, 12.25, 0.95, K.green, "core");
txt(s, [{ text: "Core question:  ", options: { color: "CFE0D5" } }, { text: QUESTION }],
  { x: 0.8, y: 5.85, w: 11.8, h: 0.95, fontSize: 21, bold: true, color: K.white, valign: "middle" });
notes(s, 2);

// ---------- Slide 4 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
stageTag(s, "Stage 1 · Understand the City");
TT(s, "Understanding Philadelphia");
img(s, "s04_study_area", 0.55, 1.2, 4.65, "Map of Philadelphia with census tracts and analysed 100 m cells");
statBlock(s, 5.6, 1.2, 2.3, "35,230", "analysis cells", K.green);
statBlock(s, 8.05, 1.2, 2.0, "100 m", "spatial grid", K.green);
statBlock(s, 10.2, 1.2, 2.6, "1.59 M", "residents (ACS 2018–22)", K.green);
const groups = [
  ["Tree Canopy and Heat", K.tint, K.green, ["NAIP aerial imagery 2 m → U-Net canopy (2025)", "Landsat land surface temperature · City canopy 2008 / 2018"]],
  ["Buildings and Environment", K.tintO, K.heatDark, ["Building footprints and heights (Overture)", "Water and elevation (Copernicus DEM)"]],
  ["Population and Vulnerability", K.tintB, K.model, ["ACS 2018–22: all residents, aged 65+, below poverty", "City Heat Vulnerability Index (2019)"]]];
groups.forEach(([h, tint, col, items], i) => {
  const y = 2.6 + i * 1.3;
  box(s, 5.6, y, 7.2, 1.16, tint, "data" + i);
  txt(s, h, { x: 5.8, y: y + 0.08, w: 6.8, h: 0.38, fontSize: 18, bold: true, color: col });
  bullets(s, items, { x: 5.8, y: y + 0.48, w: 6.8, h: 0.66, fontSize: 16, paraSpaceAfter: 1 });
});
source(s, "Landsat “30 m” = product output grid; native thermal resolution 100 m (Landsat 8/9) and 120 m (Landsat 5). All data public. Years and alignment: Appendix A.", 6.55);
notes(s, 3);

// ---------- Slide 5 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Research Framework");
const mods = [
  ["01", "Canopy Mapping", "U-Net (deep learning)", "Maps present-day tree canopy from NAIP aerial imagery.", K.veg, K.tint, "s05_t1", "w"],
  ["02", "Temperature Prediction", "LightGBM", "Predicts summer land surface temperature from canopy, buildings, water and terrain.", K.model, K.tintB, "s05_t2", "h"],
  ["03", "Cooling Scenario Analysis", "Counterfactual simulation + historical comparison", "Simulates added canopy and compares estimates with 2008→2018 observations.", K.heat, K.tintO, "s05_t3", "w"],
  ["04", "Spatial Prioritization & Equity", "Budget-constrained siting + population-weighted evaluation", "Compares 8 siting strategies and who benefits.", K.green, "E3E8E4", "s05_t4", "h"]];
mods.forEach(([n, h, m, d, col, tint, thumb, fit], i) => {
  const x = 0.55 + i * 3.13;
  box(s, x, 1.2, 2.85, 4.75, tint, "module" + n);
  if (fit === "w") { const hh = img(s, thumb, x + 0.15, 1.32, 2.55, h + " thumbnail"); }
  else { const ww = 1.45 * SZ[thumb][0] / SZ[thumb][1]; imgH(s, thumb, x + (2.85 - ww) / 2, 1.3, 1.45, h + " thumbnail"); }
  txt(s, n, { x: x + 0.2, y: 2.85, w: 0.7, h: 0.4, fontSize: 18, bold: true, color: col });
  txt(s, h, { x: x + 0.2, y: 3.2, w: 2.55, h: 0.9, fontSize: 17, bold: true, color: K.text });
  txt(s, m, { x: x + 0.2, y: 4.12, w: 2.55, h: 0.8, fontSize: 14, bold: true, color: col });
  txt(s, d, { x: x + 0.2, y: 4.95, w: 2.55, h: 0.95, fontSize: 14 });
  if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.87, y: 3.4, w: 0.24, h: 0.36, fill: { color: K.gray }, line: { type: "none" }, objectName: "farrow" + i });
});
txt(s, [{ text: "Checks:  ", options: { bold: true, color: K.green } },
  { text: "held-out test tiles · spatial cross-validation (1, 2, 4 km blocks) · negative control · sensitivity to cap, tie order and evaluation model" }],
  { x: 0.55, y: 6.0, w: 12.25, h: 0.38, fontSize: 14, color: K.mute, valign: "middle" });
box(s, 0.55, 6.42, 12.25, 0.55, K.green, "summary5");
txt(s, "From understanding urban heat to evaluating planting decisions.", { x: 0.8, y: 6.42, w: 11.8, h: 0.55, fontSize: 19, bold: true, color: K.white, valign: "middle" });
notes(s, 4);

// ---------- Slide 6 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
stageTag(s, "Stage 2 · Estimate Cooling Potential");
TT(s, "Mapping Canopy and Predicting Urban Heat");
txt(s, "Tree Canopy Mapping — U-Net", { x: 0.55, y: 1.15, w: 6.0, h: 0.4, fontSize: 19, bold: true, color: K.green });
img(s, "s06_unet_row", 0.55, 1.6, 5.9, "NAIP image, ground truth canopy, NDVI baseline and U-Net prediction for the median test tile");
statBlock(s, 0.55, 3.95, 2.9, "0.699", "U-Net IoU (held-out test tiles)", K.green, 40);
statBlock(s, 3.5, 3.95, 2.9, "0.528", "NDVI-threshold baseline IoU", K.gray, 40);
txt(s, "U-Net identifies canopy more accurately than a simple vegetation-index threshold.", { x: 0.55, y: 5.2, w: 5.9, h: 0.75, fontSize: 17 });
txt(s, "Temperature Prediction — LightGBM", { x: 6.85, y: 1.15, w: 6.0, h: 0.4, fontSize: 19, bold: true, color: K.model });
s.addChart(pres.charts.BAR, [{ name: "Spatial CV R²", labels: ["NDVI-only linear", "Linear, physical", "Random forest", "LightGBM (used)"], values: [0.701, 0.801, 0.859, 0.862] }],
  Object.assign({ x: 6.85, y: 1.6, w: 5.95, h: 2.75, barDir: "bar", chartColors: ["A7ADA8", "A7ADA8", "A7ADA8", "416D9B"], valAxisMinVal: 0.6, valAxisMaxVal: 0.92,
  showValue: true, dataLabelFormatCode: "0.000", dataLabelFontSize: 15, dataLabelPosition: "outEnd", catAxisLabelFontSize: 15, valAxisHidden: true,
  valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, showTitle: true, title: "Spatial cross-validation R² (1 km blocks)", titleFontSize: 15, titleColor: "263238",
  catAxisLabelColor: "263238", dataLabelColor: "263238", objectName: "chart_r2" }, chartFont));
txt(s, [{ text: "R² = 0.862", options: { bold: true, color: K.model, fontSize: 24 } }, { text: "   RMSE 1.66 °C on unseen areas", options: { color: K.mute, fontSize: 16 } }],
  { x: 6.85, y: 4.45, w: 5.95, h: 0.5, valign: "middle" });
txt(s, "Neighborhood building cover and tree canopy are important predictors of surface temperature (SHAP, Appendix D).", { x: 6.85, y: 5.05, w: 5.95, h: 0.9, fontSize: 17 });
box(s, 0.55, 6.15, 12.25, 0.75, K.tintB, "conclusion6");
txt(s, "The models provide the predictive basis for the cooling scenarios — but prediction accuracy alone does not show what added trees would do.",
  { x: 0.75, y: 6.15, w: 11.9, h: 0.75, fontSize: 18, bold: true, color: K.model, valign: "middle" });
notes(s, 5);

// ---------- Slide 7 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
stageTag(s, "Stage 2 · Estimate Cooling Potential");
TT(s, "How Reliable Are the Cooling Estimates?");
txt(s, "Historical comparison, 2008→2018 (per +10 pp canopy)", { x: 0.55, y: 1.2, w: 6.3, h: 0.35, fontSize: 15, bold: true, color: K.mute });
statBlock(s, 0.55, 1.65, 3.0, "−0.652 °C", "Model estimate  [95% CI −0.689, −0.613]", K.model);
statBlock(s, 3.65, 1.65, 3.0, "−0.359 °C", "Historical association  [95% CI −0.420, −0.218]", K.heat);
box(s, 0.55, 2.95, 6.1, 0.68, K.white, "ratio", "D9C3AE");
txt(s, "Model estimate ≈ 1.8× the historical association", { x: 0.75, y: 2.95, w: 5.8, h: 0.68, fontSize: 18, bold: true, color: K.text, valign: "middle" });
bullets(s, ["Both estimates suggest a cooling relationship.", "The model estimates a larger cooling magnitude.",
  "The gap holds in every robustness check (ratio 0.52–0.59).", "The model is constrained so canopy never adds heat: the shared direction is not independent evidence."],
  { x: 0.55, y: 3.8, w: 6.1, h: 2.3, fontSize: 17, paraSpaceAfter: 5 });
img(s, "s07_slopes", 6.85, 1.25, 5.95, "Confidence-interval plot of model-estimated and historical slopes");
box(s, 0.55, 6.2, 12.25, 0.7, K.tintO, "causal");
txt(s, "These are scenario estimates, not causal effects. The cooling magnitude used for planning is uncertain.",
  { x: 0.75, y: 6.2, w: 11.9, h: 0.7, fontSize: 19, bold: true, color: K.heatDark, valign: "middle" });
notes(s, 6);

// ---------- Slide 8 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
stageTag(s, "Stage 2 → 3 · From Potential to Siting");
TT(s, "Where Could Additional Trees Provide Cooling?");
img(s, "s08_three_maps", 0.45, 1.1, 7.6, "Maps of canopy expansion capacity, local cooling potential and the 200 ha model-targeted scenario");
txt(s, "Constraints", { x: 8.65, y: 1.15, w: 4.1, h: 0.4, fontSize: 18, bold: true, color: K.green });
bullets(s, ["Only free space: no buildings or water.", "At most +20 pp canopy per 1 ha cell.",
  "Budget = additional canopy area (50–400 ha), not money.", "Map 3: cooling spreads to neighbors (spill-over)."],
  { x: 8.65, y: 1.6, w: 4.15, h: 3.1, fontSize: 17, paraSpaceAfter: 8 });
box(s, 0.55, 4.9, 6.35, 2.05, K.tintB, "ranking");
txt(s, "Siting: ranking score (heuristic)", { x: 0.75, y: 4.95, w: 6.0, h: 0.35, fontSize: 15, bold: true, color: K.model });
txt(s, "Ranking Score = Neighborhood Population × Estimated Local Cooling per Unit of Added Canopy", { x: 0.75, y: 5.32, w: 6.0, h: 0.8, fontSize: 17, bold: true });
txt(s, "Population in the 3×3-cell neighborhood · cooling from LightGBM · fill top-ranked cells until the budget is used · not a global optimum",
  { x: 0.75, y: 6.2, w: 6.0, h: 0.7, fontSize: 14, color: K.mute });
box(s, 7.1, 4.9, 5.7, 2.05, K.tint, "evaluation");
txt(s, "Evaluation: same full model for every strategy", { x: 7.3, y: 4.95, w: 5.35, h: 0.35, fontSize: 15, bold: true, color: K.green });
txt(s, "Population-weighted cooling benefit = population × estimated cooling, summed across all cells", { x: 7.3, y: 5.3, w: 5.35, h: 0.75, fontSize: 16, bold: true });
txt(s, "person-°C = Σ cells residents × max(0, −ΔLST)", { x: 7.3, y: 6.07, w: 5.35, h: 0.3, fontSize: 14, color: K.text });
txt(s, "Comparison index of land surface cooling — not air temperature or personal heat exposure.",
  { x: 7.3, y: 6.4, w: 5.35, h: 0.5, fontSize: 13, color: K.mute });
notes(s, 7);

// ---------- Slide 9 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
stageTag(s, "Stage 3 · Compare Siting Strategies");
TT(s, "Which Planting Strategy Delivers the Greatest Benefit?");
const r200 = [["Population × Heat", 695368], ["Population-first", 688758], ["Model-targeted", 662043], ["HVI-first", 268461], ["Hottest-first", 206475], ["Random (mean)", 164530], ["Cooling-only", 127763], ["Canopy-gap-first", 112520]].reverse();
s.addChart(pres.charts.BAR, [{ name: "200 ha", labels: r200.map(r => r[0]), values: r200.map(r => r[1]) }],
  Object.assign({ x: 0.45, y: 1.15, w: 7.05, h: 3.85, barDir: "bar", chartColors: r200.map(r => SC[r[0]]),
  showValue: true, dataLabelFormatCode: "#,##0", dataLabelFontSize: 15, dataLabelPosition: "outEnd", catAxisLabelFontSize: 15, valAxisHidden: true, valAxisMaxVal: 880000, valAxisMinVal: 0,
  valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, showTitle: true, title: "200 ha of additional canopy: population-weighted cooling benefit (person-°C)", titleFontSize: 15, titleColor: "263238",
  catAxisLabelColor: "263238", dataLabelColor: "263238", objectName: "chart_200ha" }, chartFont));
const B = { "Population × Heat": [221.8, 402.1, 695.4, 1189.4], "Population-first": [217.0, 389.0, 688.8, 1195.6], "Model-targeted": [185.1, 358.1, 662.0, 1161.0],
  "HVI-first": [68.2, 126.8, 268.5, 551.3], "Hottest-first": [45.5, 89.8, 206.5, 518.3], "Random (mean)": [41.1, 82.1, 164.5, 331.8], "Cooling-only": [48.0, 77.3, 127.8, 231.0], "Canopy-gap-first": [28.7, 58.8, 112.5, 160.8] };
const order = Object.keys(B);
s.addChart(pres.charts.LINE, order.map(k => ({ name: k, labels: ["50", "100", "200", "400"], values: B[k] })),
  Object.assign({ x: 7.65, y: 1.15, w: 5.2, h: 3.85, chartColors: order.map(k => SC[k]), lineSize: 2, lineDataSymbol: "circle", lineDataSymbolSize: 6,
  showLegend: false, catAxisLabelFontSize: 14, valAxisLabelFontSize: 14, catAxisTitle: "Additional canopy area budget (ha)", showCatAxisTitle: true,
  catAxisTitleFontSize: 14, valAxisTitle: "thousand person-°C", showValAxisTitle: true, valAxisTitleFontSize: 14, valAxisMaxVal: 1200, valAxisMajorUnit: 400,
  valGridLine: { color: "DDDDDD", size: 0.5 }, catGridLine: { style: "none" }, showTitle: true, title: "All budgets (colors as left)", titleFontSize: 15, titleColor: "263238",
  catAxisLabelColor: "263238", valAxisLabelColor: "263238", objectName: "chart_curves" }, chartFont));
box(s, 0.55, 5.1, 12.25, 1.2, K.white, "findings", "C9D3CC");
bullets(s, ["Both population-based strategies beat Model-targeted at every budget (by 2–17%).", "All strategies are evaluated using the same temperature prediction model."],
  { x: 0.75, y: 5.18, w: 6.0, h: 1.1, fontSize: 15, paraSpaceAfter: 3 });
bullets(s, ["Model-targeted still beats HVI-, Hottest- and Canopy-gap-first (2.5–5.9×).", "Exception: with an unconstrained evaluation model, Model-targeted is +0.6% vs Population-first (Appendix E)."],
  { x: 6.85, y: 5.18, w: 5.85, h: 1.1, fontSize: 15, paraSpaceAfter: 3 });
box(s, 0.55, 6.4, 12.25, 0.55, K.green, "finding9");
txt(s, "Population distribution is a major factor in determining cooling benefits.",
  { x: 0.75, y: 6.4, w: 11.9, h: 0.55, fontSize: 19, bold: true, color: K.white, valign: "middle" });
notes(s, 8);

// ---------- Slide 10 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
stageTag(s, "Stage 4 · Evaluate Environmental Equity");
TT(s, "Who Benefits from Tree Planting?");
txt(s, "Does maximizing total cooling benefit also maximize benefits for vulnerable residents?", { x: 0.55, y: 1.05, w: 12.25, h: 0.4, fontSize: 18, italic: true, color: K.mute });
txt(s, "Recommended cells, 200 ha — Model-targeted strategy weighted by target group", { x: 0.55, y: 1.5, w: 8.2, h: 0.35, fontSize: 14, bold: true, color: K.text });
img(s, "s10_equity_maps", 0.45, 1.85, 8.3, "Recommended cells at 200 ha for Model-targeted (All Residents), (65+) and (Poverty)");
const eqCard = (y, head, a, al, b, bl, col) => {
  box(s, 8.95, y, 3.85, 1.85, K.white, "eq" + head, "C9D3CC");
  txt(s, head, { x: 9.08, y: y + 0.06, w: 3.7, h: 0.32, fontSize: 14, bold: true, color: col });
  txt(s, a, { x: 9.1, y: y + 0.42, w: 1.9, h: 0.6, fontSize: 32, bold: true, color: col }); txt(s, al, { x: 9.1, y: y + 1.05, w: 1.85, h: 0.7, fontSize: 13, color: K.mute });
  txt(s, b, { x: 11.0, y: y + 0.42, w: 1.75, h: 0.6, fontSize: 32, bold: true, color: K.gray }); txt(s, bl, { x: 11.0, y: y + 1.05, w: 1.75, h: 0.7, fontSize: 13, color: K.mute });
};
eqCard(1.5, "Prioritizing older residents", "+27.2%", "benefit for residents 65+", "−13.6%", "total benefit", "332288");
eqCard(3.5, "Prioritizing residents below poverty", "+32.6%", "benefit for poverty group", "−14.1%", "total benefit", "2E8B7E");
txt(s, "Both relative to Model-targeted (All Residents), 200 ha.", { x: 8.95, y: 5.4, w: 3.85, h: 0.45, fontSize: 13, italic: true, color: K.mute });
txt(s, "Recommended locations change: Jaccard similarity with the all-residents cells is 0.34 (65+) and 0.33 (poverty).", { x: 0.55, y: 5.4, w: 8.2, h: 0.6, fontSize: 16 });
box(s, 0.55, 6.05, 12.25, 0.9, K.tint, "conclusion10");
txt(s, [{ text: "Different planning priorities lead to different planting locations.", options: { breakLine: true } },
  { text: "Maximizing total cooling benefit does not necessarily maximize benefits for vulnerable groups.", options: { fontSize: 16 } }],
  { x: 0.75, y: 6.05, w: 11.9, h: 0.9, fontSize: 19, bold: true, color: K.green, valign: "middle" });
notes(s, 9);

// ---------- Slide 11 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "From Cooling Estimates to Planning Decisions");
txt(s, QUESTION, { x: 0.55, y: 1.05, w: 12.25, h: 0.4, fontSize: 18, italic: true, bold: true, color: K.veg });
const concl = [["01", "Consider people, not only heat.", "The hottest areas do not necessarily provide the highest population-weighted cooling benefit.", K.heat],
  ["02", "Use cooling estimates to evaluate scenarios.", "Models help compare canopy scenarios, but the estimated cooling magnitude is uncertain.", K.model],
  ["03", "Define equity priorities explicitly.", "Protecting vulnerable groups needs a stated priority and accepts a trade-off with total benefit.", K.green]];
concl.forEach(([n, h, t, col], i) => {
  const y = 1.6 + i * 0.98;
  txt(s, n, { x: 0.55, y, w: 0.7, h: 0.5, fontSize: 26, bold: true, color: col });
  txt(s, h, { x: 1.3, y, w: 7.2, h: 0.4, fontSize: 19, bold: true, color: K.text });
  txt(s, t, { x: 1.3, y: y + 0.42, w: 7.2, h: 0.5, fontSize: 15, color: K.mute });
});
box(s, 0.55, 4.6, 7.95, 0.8, K.tint, "practice");
txt(s, [{ text: "In practice: ", options: { bold: true, color: K.green } }, { text: "Start with transparent population-based rules, evaluate cooling scenarios, and explore equity-focused alternatives." }],
  { x: 0.75, y: 4.6, w: 7.6, h: 0.8, fontSize: 16, valign: "middle" });
txt(s, [{ text: "Limitations: ", options: { bold: true, color: K.heatDark } }, { text: "Model estimates are not causal effects · Land surface temperature is not human heat exposure · Planting feasibility requires further site assessment" }],
  { x: 0.55, y: 5.5, w: 7.95, h: 0.6, fontSize: 14 });
txt(s, "Example: Model-targeted strategy, 200 ha", { x: 8.8, y: 1.55, w: 4.0, h: 0.32, fontSize: 14, bold: true, color: K.model });
imgH(s, "s11_candidates", 9.2, 1.9, 2.95, "Model-targeted 200 ha cells coloured by agreement with the two population-based strategies");
[["315C4C", "also chosen by both population rules (430)"], ["6D9278", "also chosen by one (212)"], ["A9CCE8", "model-targeted only (388)"]].forEach(([c, l], i) => {
  s.addShape(pres.shapes.RECTANGLE, { x: 8.85, y: 4.97 + i * 0.25, w: 0.18, h: 0.18, fill: { color: c }, line: { type: "none" }, objectName: "leg" + i });
  txt(s, l, { x: 9.1, y: 4.92 + i * 0.25, w: 3.75, h: 0.27, fontSize: 12 });
});
txt(s, "Candidate areas for site assessment — not field-verified, not the highest-benefit strategy.", { x: 8.85, y: 5.68, w: 3.95, h: 0.45, fontSize: 11, italic: true, color: K.mute });
box(s, 0.55, 6.2, 12.25, 0.75, K.green, "closing");
txt(s, "The goal is not simply to plant more trees, but to understand where additional trees could provide the greatest benefits, and for whom.",
  { x: 0.8, y: 6.2, w: 11.8, h: 0.75, fontSize: 18, bold: true, color: K.white, valign: "middle" });
notes(s, 10);

// ================= Appendix =================
pres.addSection({ title: "Backup" });
const ap = (title) => { const a = pres.addSlide({ masterName: "APPENDIX", sectionTitle: "Backup" }); TT(a, title, 26); return a; };
const tblOpts = (x, y, w, colW, fs = 14) => ({ x, y, w, colW, fontFace: "Arial", fontSize: fs, color: K.text, border: { type: "solid", pt: 0.5, color: "C9D3CC" }, fill: { color: K.white }, margin: 0.05, valign: "middle" });
const hdr = (cells) => cells.map(c => ({ text: c, options: { bold: true, fill: { color: "E3E8E4" }, color: K.green } }));

// A
s = ap("Appendix A — Data Sources and Temporal Alignment");
s.addTable([hdr(["Layer", "Source", "Years", "Resolution", "Use"]),
  ["Land surface temperature", "USGS Landsat C2 L2 (Planetary Computer), Jun–Aug", "2007–11 (L5), 2016–20 (L8), 2021–24 (L8/9)", "30 m product grid → 100 m", "target, validation"],
  ["Tree canopy", "City PPR canopy change (UVM SAL)", "2008, 2018", "vector → 2 m", "features, labels"],
  ["Aerial imagery", "USDA NAIP", "2017, 2025", "0.6 m → 2 m", "U-Net"],
  ["Buildings", "Overture Maps (548,292 footprints)", "release of Nov 2026", "vector → 2 m", "features, population weights"],
  ["Elevation", "Copernicus DEM GLO-30", "—", "30 m → 100 m", "feature"],
  ["Population", "ACS 5-year: B01003, B01001 (65+), B17001 (poverty)", "2018–22", "tract → 100 m", "beneficiaries"],
  ["Heat Vulnerability Index", "City of Philadelphia (hvi_score)", "2019", "tract", "HVI-first strategy"]],
  tblOpts(0.55, 1.2, 12.25, [2.3, 3.6, 2.75, 1.7, 1.9], 13));
box(s, 0.55, 5.15, 12.25, 1.6, K.tintO, "temporal");
txt(s, "Temporal alignment limits", { x: 0.75, y: 5.22, w: 5, h: 0.35, fontSize: 16, bold: true, color: K.heatDark });
bullets(s, ["Canopy point years (2008, 2018) sit inside 5-year LST windows; present canopy (2025) vs LST 2021–24 vs ACS 2018–22.",
  "Landsat 30 m is the product grid; native thermal resolution is 120 m (Landsat 5) and 100 m (Landsat 8/9). Building footprints are present-day for both periods."],
  { x: 0.75, y: 5.6, w: 11.9, h: 1.1, fontSize: 15, paraSpaceAfter: 3 });

// B
s = ap("Appendix B — U-Net Canopy Mapping: Training and Validation");
img(s, "fig03_unet_segmentation", 0.55, 1.15, 7.3, "Report Figure 3: U-Net segmentation examples and per-tile IoU");
s.addTable([hdr(["Test tiles", "IoU", "F1", "Precision", "Recall"]), ["NDVI > 0.30", "0.528", "0.691", "0.763", "0.632"], [{ text: "U-Net", options: { bold: true } }, { text: "0.699", options: { bold: true } }, "0.823", "0.808", "0.838"]],
  tblOpts(8.15, 1.2, 4.65, [1.3, 0.7, 0.7, 1.15, 0.8], 14));
bullets(s, ["Why U-Net: uses spatial context (shape, texture), not only a spectral threshold.", "4-level U-Net, R, G, B, NIR; 256 × 256 tiles at 2 m.", "Spatial split by 4 km blocks: 927 / 199 / 196 train / validation / test tiles.",
  "Labels: City 2018 canopy. Isotonic calibration of 100 m fractions: test-block R² 0.968.", "2025 canopy 19.5 % vs 19.8 % (City 2018) on analysed cells.", "Examples = 10th / 50th / 90th percentile tiles, not hand-picked."],
  { x: 8.15, y: 2.6, w: 4.65, h: 4.25, fontSize: 14, paraSpaceAfter: 4 });

// C
s = ap("Appendix C — LightGBM LST Prediction and Spatial Cross-validation");
img(s, "fig04_lst_prediction", 0.55, 1.15, 6.95, "Report Figure 4: LST model comparison, predictions, residual map, CV robustness");
s.addTable([hdr(["Model", "Spatial R²", "RMSE °C", "Random R²"]), ["Linear, NDVI only", "0.701", "2.44", "0.703"], ["Linear, physical (M)", "0.801", "1.99", "0.805"],
  ["Random forest (M)", "0.859", "1.68", "0.880"], [{ text: "LightGBM (M), used", options: { bold: true } }, "0.862", "1.66", "0.878"], ["LightGBM (M + NDVI/NDBI)", "0.902", "1.40", "0.913"]],
  tblOpts(7.8, 1.2, 5.0, [2.15, 0.95, 0.95, 0.95], 13));
s.addTable([hdr(["Robustness (LightGBM M)", "R²"]), ["1 km blocks (main)", "0.862"], ["2 km blocks", "0.856"], ["4 km blocks", "0.847"], ["Nested CV, 1 km", "0.862"], ["No monotone constraint", "0.864"]],
  tblOpts(7.8, 3.75, 5.0, [3.9, 1.1], 13));
txt(s, "Why LightGBM: nonlinear, accurate on unseen blocks, and allows a monotone constraint on canopy. M = only features a planner can change. Residuals are spatially clustered.",
  { x: 7.8, y: 6.0, w: 5.0, h: 0.85, fontSize: 13, color: K.mute });

// D
s = ap("Appendix D — SHAP and Historical Observational Validation");
img(s, "fig06_historical_validation", 0.55, 1.15, 6.9, "Report Figure 6: historical observational validation and robustness");
txt(s, "SHAP (model associations, not causal)", { x: 7.75, y: 1.2, w: 5, h: 0.35, fontSize: 16, bold: true, color: K.model });
bullets(s, ["Building cover 300 m 1.59 °C · canopy 300 m 1.41 °C · canopy own cell 0.46 °C · canopy 700 m 0.43 °C.", "Canopy within 300 m has ~3× the mean |SHAP| of own-cell canopy."],
  { x: 7.75, y: 1.6, w: 5.05, h: 1.45, fontSize: 14, paraSpaceAfter: 3 });
txt(s, "Historical comparison", { x: 7.75, y: 3.15, w: 5, h: 0.35, fontSize: 16, bold: true, color: K.heat });
bullets(s, ["Per +10 pp: model −0.652 [−0.689, −0.613]; history −0.359 [−0.420, −0.218]; partly consistent.",
  "Negative control (|Δcanopy| < 1 pp, n = 12,721): −0.197 °C — not zero.", "Why the gap? Cross-sectional confounding, young new canopy, Landsat 5 vs 8, mixed thermal pixels.",
  "Monotone constraint is not the cause (unconstrained −0.643) but fixes the direction."], { x: 7.75, y: 3.55, w: 5.05, h: 3.3, fontSize: 14, paraSpaceAfter: 3 });

// E
s = ap("Appendix E — Siting Strategies and Sensitivity Analysis");
s.addTable([hdr(["Strategy", "Ranking score"]), ["Random", "random order, 5 seeds × 100 draws"], ["Hottest-first", "present-day LST"], ["HVI-first", "City HVI (ties by LST)"],
  ["Canopy-gap-first", "lowest canopy"], ["Population-first", "residents in 3×3 neighborhood"], ["Cooling-only", "estimated local cooling per unit canopy"],
  ["Population × Heat", "residents (3×3) × LST percentile rank"], [{ text: "Model-targeted", options: { bold: true } }, "residents (3×3) × estimated local cooling per unit canopy"]],
  tblOpts(0.55, 1.2, 6.2, [2.1, 4.1], 14));
txt(s, [{ text: "Why population rules do well: ", options: { bold: true, color: K.green } },
  { text: "residents are concentrated in rowhouse areas; the local ranking ignores clustering, which the full model rewards (mean cooling of treated cells 3.20 vs 2.89 °C). Greedy heuristic, not a global optimum." }],
  { x: 0.55, y: 4.55, w: 6.2, h: 1.6, fontSize: 15 });
s.addTable([hdr(["200 ha, person-°C", "cap 0.1", "cap 0.2", "cap 0.3"]), ["Population × Heat", "630,651", "695,368", "716,467"], ["Population-first", "623,245", "688,758", "713,782"],
  [{ text: "Model-targeted", options: { bold: true } }, "563,552", "662,043", "671,418"], ["HVI-first", "282,966", "268,461", "233,716"], ["Hottest-first", "261,734", "206,475", "178,127"]],
  tblOpts(7.05, 1.2, 5.75, [2.3, 1.15, 1.15, 1.15], 14));
bullets(s, ["Ranking of top five identical under all caps; selected cells change (Jaccard 0.39–0.69).", "Tie order: only Canopy-gap-first changes (200 ha: 110,763–114,230).",
  "Population rules lead in all 19 variations of the main evaluation.", "Exception: unconstrained evaluation model gives Model-targeted +0.6 % vs Population-first, still below Population × Heat."],
  { x: 7.05, y: 4.1, w: 5.75, h: 2.75, fontSize: 14, paraSpaceAfter: 4 });

// F
s = ap("Appendix F — Environmental Equity Analysis");
s.addTable([hdr(["200 ha: person-°C (per-capita °C)", "All residents", "Residents 65+", "Below poverty"]),
  ["Model-targeted (All Residents)", "662,043 (0.416)", "81,588 (0.366)", "178,675 (0.488)"], ["Model-targeted (65+)", "572,208 (0.359)", { text: "103,762 (0.465)", options: { bold: true } }, "119,856 (0.327)"],
  ["Model-targeted (Poverty)", "568,835 (0.357)", "56,074 (0.251)", { text: "236,869 (0.646)", options: { bold: true } }], ["Population × Heat", "695,368 (0.436)", "85,629 (0.384)", "188,702 (0.515)"],
  ["Population-first", "688,758 (0.432)", "86,103 (0.386)", "161,661 (0.441)"]], tblOpts(0.55, 1.2, 12.25, [3.85, 2.8, 2.8, 2.8], 14));
s.addTable([hdr(["Trade-off vs. Model-targeted (All Residents)", "50 ha", "100 ha", "200 ha", "400 ha"]), ["65+ targeting: gain for 65+", "+54.3 %", "+39.4 %", "+27.2 %", "+18.8 %"],
  ["65+ targeting: change for all", "−10.9 %", "−12.0 %", "−13.6 %", "−12.4 %"], ["Poverty targeting: gain for poverty group", "+57.8 %", "+44.0 %", "+32.6 %", "+25.9 %"],
  ["Poverty targeting: change for all", "−5.5 %", "−13.6 %", "−14.1 %", "−11.5 %"]], tblOpts(0.55, 3.75, 8.0, [3.6, 1.1, 1.1, 1.1, 1.1], 14));
bullets(s, ["Trade-off (>5 % gain and >5 % loss) at every budget, both groups.", "Group-weighted rankings select different cells (Jaccard 0.34 for 65+, 0.33 for poverty).",
  "Not tested: model-based equity siting vs a simple 'most 65+ residents' rule.", "Poverty = ACS B17001, below 100 % of the poverty line."], { x: 8.8, y: 3.8, w: 4.0, h: 3.05, fontSize: 13, paraSpaceAfter: 3 });

// G
s = ap("Appendix G — Recommended Areas and Planting Feasibility");
img(s, "fig10_recommended_areas", 0.55, 1.15, 6.4, "Report Figure 10: recommended cells and top-10 census tracts");
bullets(s, ["Model-targeted 200 ha: 1,030 cells in 197 census tracts.", "430 cells also chosen by both population rules, 212 by one, 388 model-targeted only.",
  "Top-10 tracts: 22 % of canopy, 25 % of benefit in treated tracts; 7 of 10 have positive HVI.", "Overlap (Jaccard): Model-targeted vs Population-first 0.32, vs Population × Heat 0.40."],
  { x: 7.25, y: 1.2, w: 5.55, h: 3.0, fontSize: 15, paraSpaceAfter: 5 });
box(s, 7.25, 4.35, 5.55, 2.45, K.tintO, "practical");
txt(s, "Can trees really be planted there?", { x: 7.45, y: 4.42, w: 5, h: 0.35, fontSize: 16, bold: true, color: K.heatDark });
bullets(s, ["Not field-verified: no survey of sidewalks, utilities, soil or ownership.", "Cap of 20 pp is a scenario value; the selected cells change with it.",
  "Benefits assume mature canopy (decades of growth).", "Residential night-time population only."], { x: 7.45, y: 4.8, w: 5.2, h: 1.95, fontSize: 14, paraSpaceAfter: 3 });

(async () => {
  await pres.writeFile({ fileName: "Final Presentation.pptx" });
  await applyTheme("Final Presentation.pptx", THEME);
  console.log("written");
})();
