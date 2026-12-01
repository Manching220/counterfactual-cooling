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
box(s, 0.7, 1.95, 6.2, 1.55, K.tint, "question");
txt(s, "Where Should Philadelphia Plant Trees to Maximize Cooling Benefits?", { x: 0.92, y: 2.0, w: 5.8, h: 1.45, fontSize: 26, bold: true, color: K.green, valign: "middle" });
txt(s, [{ text: "Cooling benefit = ", options: { bold: true } }, { text: "population-weighted, model-estimated land surface cooling (person-°C)" }],
  { x: 0.7, y: 3.7, w: 6.2, h: 0.7, fontSize: 16, color: K.text });
txt(s, "Urban tree planting site selection · model-based cooling scenarios · spatial decision support", { x: 0.7, y: 4.45, w: 6.2, h: 0.7, fontSize: 15, italic: true, color: K.mute });
txt(s, [{ text: "Manching220", options: { bold: true, breakLine: true } }, { text: "University of Pennsylvania · December 2026", options: { breakLine: true } }, { text: "Study area: City of Philadelphia" }],
  { x: 0.7, y: 5.3, w: 6.2, h: 1.1, fontSize: 17, color: K.text, lineSpacingMultiple: 1.15 });
txt(s, "Code & results: github.com/Manching220/counterfactual-cooling", { x: 0.7, y: 6.6, w: 6.2, h: 0.35, fontSize: 13, color: K.mute });
img(s, "s01_cover_lst", 7.15, 0.55, 5.75, "Map of summer land surface temperature in Philadelphia, 2021–24");
notes(s, 0);

// ---------- Slide 2 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Is the Hottest Place the Best Place to Plant Trees?");
txt(s, [{ text: "Heat is unevenly distributed.", options: { bold: true, color: K.heatDark, breakLine: true } },
  { text: "Some neighborhoods are much hotter in summer.", options: { breakLine: true } }, { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Tree canopy varies across neighborhoods.", options: { bold: true, color: K.green, breakLine: true } },
  { text: "Leafy and treeless areas sit side by side.", options: { breakLine: true } }, { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Residents are unevenly distributed.", options: { bold: true, color: "5B5000", breakLine: true } },
  { text: "Dense rowhouse areas hold most people." }], { x: 0.55, y: 1.35, w: 4.2, h: 3.8, fontSize: 18 });
img(s, "s02_three_maps", 4.95, 1.2, 7.85, "Three maps: land surface temperature, tree canopy and residents per hectare");
box(s, 0.55, 5.3, 12.25, 1.25, K.tintO, "tension");
txt(s, [{ text: "The hottest places, the places with the fewest trees and the places where most people live are not always the same.", options: { bold: true, breakLine: true } },
  { text: "Core question: Where should we plant trees to maximize cooling benefits for Philadelphia residents?", options: { fontSize: 17, color: K.green, bold: true } }],
  { x: 0.8, y: 5.35, w: 11.8, h: 1.15, fontSize: 19, valign: "middle" });
source(s, "100 m grid · LST: Landsat 8/9, Jun–Aug 2021–24 · Canopy: U-Net on NAIP 2025 · Residents: ACS 2018–22, distributed by building area");
notes(s, 1);

// ---------- Slide 3 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "From Urban Heat Mapping to Planting Decisions");
const rqs = [
  ["RQ1", "Temperature Prediction", "How accurately can urban environmental features predict land surface temperature in Philadelphia?", K.model, K.tintB],
  ["RQ2", "Cooling Potential", "How much cooling could additional tree canopy provide, and how consistent are model estimates with historical observations?", K.heat, K.tintO],
  ["RQ3", "Planting Site Selection", "Which planting strategies provide the greatest population-weighted cooling benefits under a fixed canopy-area budget?", K.green, K.tint]];
rqs.forEach(([n, h, q, col, tint], i) => {
  const x = 0.55 + i * 4.2;
  box(s, x, 1.2, 3.85, 3.05, tint, "rq" + i);
  txt(s, n, { x: x + 0.3, y: 1.3, w: 1.5, h: 0.55, fontSize: 28, bold: true, color: col });
  txt(s, h, { x: x + 0.3, y: 1.85, w: 3.35, h: 0.45, fontSize: 21, bold: true, color: K.text });
  txt(s, q, { x: x + 0.3, y: 2.4, w: 3.3, h: 1.8, fontSize: 17 });
});
const story = [["01", "Where are the trees?", "U-Net"], ["02", "How hot is it?", "LightGBM"], ["03", "What if we add trees?", "scenarios"], ["04", "Are estimates reliable?", "history"], ["05", "Which strategy works best?", "8 strategies"], ["06", "Where should we plant?", "maps"]];
story.forEach(([n, q, m], i) => {
  const x = 0.55 + i * 2.07;
  box(s, x, 4.45, 1.95, 1.15, K.white, "story" + i, "C9D3CC");
  txt(s, [{ text: n + "  " + m, options: { bold: true, color: K.veg, fontSize: 12, breakLine: true } }, { text: q, options: { bold: true } }],
    { x: x + 0.1, y: 4.5, w: 1.78, h: 1.05, fontSize: 14, valign: "middle" });
});
box(s, 0.55, 5.85, 12.25, 0.95, K.green, "core");
txt(s, [{ text: "Core question:  ", options: { color: "CFE0D5" } }, { text: QUESTION }],
  { x: 0.8, y: 5.85, w: 11.8, h: 0.95, fontSize: 21, bold: true, color: K.white, valign: "middle" });
notes(s, 2);

// ---------- Slide 4 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Understanding Philadelphia");
img(s, "s04_study_area", 0.55, 1.2, 4.65, "Map of Philadelphia with census tracts and analysed 100 m cells");
statBlock(s, 5.6, 1.2, 2.3, "35,230", "analysis cells", K.green);
statBlock(s, 8.05, 1.2, 2.0, "100 m", "spatial grid", K.green);
statBlock(s, 10.2, 1.2, 2.6, "1.59 M", "residents (ACS 2018–22)", K.green);
const groups = [
  ["Tree Canopy and Heat", K.tint, K.green, ["NAIP aerial imagery 2 m → U-Net canopy (2025)", "Landsat land surface temperature · City canopy 2008 / 2018"]],
  ["Buildings and Environment", K.tintO, K.heatDark, ["Building footprints and heights (Overture)", "Water and elevation (Copernicus DEM)"]],
  ["Residents and Heat Vulnerability", K.tintB, K.model, ["ACS 2018–22 residents, mapped to 100 m by building area", "City Heat Vulnerability Index (2019) — HVI-first baseline"]]];
groups.forEach(([h, tint, col, items], i) => {
  const y = 2.6 + i * 1.3;
  box(s, 5.6, y, 7.2, 1.16, tint, "data" + i);
  txt(s, h, { x: 5.8, y: y + 0.08, w: 6.8, h: 0.38, fontSize: 18, bold: true, color: col });
  bullets(s, items, { x: 5.8, y: y + 0.48, w: 6.8, h: 0.66, fontSize: 16, paraSpaceAfter: 1 });
});
source(s, "Landsat “30 m” = product output grid; native thermal resolution 100 m (Landsat 8/9) and 120 m (Landsat 5). All data public. Details: Backup A.", 6.55);
notes(s, 3);

// ---------- Slide 5 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "From Urban Data to Planting Recommendations");
const flow = [["Urban Data", "imagery, LST, buildings, residents", K.mute, "F0F0EC", "s04_study_area"], ["U-Net Canopy Mapping", "tree canopy 2025", K.veg, K.tint, "s05_t1"],
  ["LightGBM Temperature Prediction", "relative LST per cell", K.model, K.tintB, "s05_t2"], ["Cooling Scenario Analysis", "add canopy → cooling", K.model, K.tintB, null],
  ["Historical Validation", "2008→2018 check", K.heat, K.tintO, "s05_t3"], ["Planting Strategy Comparison", "8 strategies, 50–400 ha", K.green, K.tint, null],
  ["Recommended Locations", "spatial recommendations", K.green, K.tint, "s10_pxh_map"]];
flow.forEach(([h, sub, col, tint, th], i) => {
  const x = 0.55 + i * 1.775;
  box(s, x, 1.25, 1.6, 2.0, tint, "flow" + i);
  txt(s, String(i + 1).padStart(2, "0"), { x: x + 0.12, y: 1.32, w: 1.0, h: 0.35, fontSize: 15, bold: true, color: col });
  txt(s, h, { x: x + 0.12, y: 1.68, w: 1.45, h: 0.95, fontSize: 14, bold: true, color: K.text });
  txt(s, sub, { x: x + 0.12, y: 2.62, w: 1.42, h: 0.6, fontSize: 12, color: K.mute });
  if (i < 6) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 1.61, y: 2.1, w: 0.15, h: 0.3, fill: { color: K.gray }, line: { type: "none" }, objectName: "farrow" + i });
  if (th) { const [pw, ph] = SZ[th]; let w = 1.6, h = w * ph / pw; if (h > 1.5) { h = 1.5; w = h * pw / ph; } s.addImage({ path: `img/${th}.png`, x: x + (1.6 - w) / 2, y: 3.4, w, h, altText: h + " thumbnail", objectName: "thumb" + i }); }
});
[["RQ1 · temperature prediction", 2, 3, K.model], ["RQ2 · cooling + validation", 4, 5, K.heat], ["RQ3 · planting site selection", 6, 7, K.green]].forEach(([t, a, b, col], i) => {
  const x0 = 0.55 + (a - 1) * 1.775, x1 = 0.55 + (b - 1) * 1.775 + 1.6;
  s.addShape(pres.shapes.RECTANGLE, { x: x0, y: 5.05, w: x1 - x0, h: 0.06, fill: { color: col }, line: { type: "none" }, objectName: "rqbar" + i });
  txt(s, t, { x: x0, y: 5.15, w: x1 - x0, h: 0.35, fontSize: 14, bold: true, color: col, align: "center" });
});
txt(s, "Checks: held-out test tiles · spatial cross-validation (1, 2, 4 km blocks) · negative control · sensitivity to cap, tie order and evaluation model",
  { x: 0.55, y: 5.7, w: 12.25, h: 0.4, fontSize: 14, color: K.mute, valign: "middle" });
box(s, 0.55, 6.25, 12.25, 0.65, K.green, "summary5");
txt(s, "Machine learning is the tool; the goal is a planting recommendation for residents.", { x: 0.8, y: 6.25, w: 11.8, h: 0.65, fontSize: 19, bold: true, color: K.white, valign: "middle" });
notes(s, 4);

// ---------- Slide 6 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Mapping Trees and Predicting Surface Temperature");
txt(s, "U-Net — tree canopy mapping", { x: 0.55, y: 1.15, w: 4.6, h: 0.4, fontSize: 19, bold: true, color: K.green });
txt(s, [{ text: "Input: ", options: { bold: true } }, { text: "aerial imagery (NAIP)   " }, { text: "Output: ", options: { bold: true } }, { text: "canopy map" }], { x: 0.55, y: 1.58, w: 4.6, h: 0.35, fontSize: 14 });
img(s, "s06_unet_row", 0.55, 2.0, 4.6, "NAIP image, ground truth canopy, NDVI baseline and U-Net prediction for the median test tile");
statBlock(s, 0.55, 3.9, 2.25, "0.699", "U-Net IoU (test tiles)", K.green, 36);
statBlock(s, 2.85, 3.9, 2.3, "0.528", "NDVI-threshold IoU", K.gray, 36);
txt(s, "Gives up-to-date (2025) canopy for the temperature model.", { x: 0.55, y: 5.1, w: 4.6, h: 0.7, fontSize: 16 });
txt(s, "LightGBM — temperature prediction model", { x: 5.45, y: 1.15, w: 7.35, h: 0.4, fontSize: 19, bold: true, color: K.model });
box(s, 5.45, 1.62, 2.95, 1.6, K.white, "feat", "C9D3CC");
txt(s, [{ text: "Urban environmental features", options: { bold: true, breakLine: true, fontSize: 14 } },
  { text: "Tree canopy: cell, 300 m, 700 m", options: { breakLine: true } }, { text: "Buildings: cover, 300 m cover, height", options: { breakLine: true } },
  { text: "Water: cover, distance", options: { breakLine: true } }, { text: "Elevation" }], { x: 5.55, y: 1.67, w: 2.8, h: 1.5, fontSize: 12 });
s.addShape(pres.shapes.RIGHT_ARROW, { x: 8.45, y: 2.25, w: 0.3, h: 0.35, fill: { color: K.gray }, line: { type: "none" }, objectName: "a1" });
box(s, 8.8, 1.62, 1.75, 1.6, K.tintB, "lgbm");
txt(s, [{ text: "LightGBM", options: { bold: true, fontSize: 17, color: K.model, breakLine: true } }, { text: "many decision trees, each correcting earlier errors", options: { fontSize: 12 } }],
  { x: 8.9, y: 1.67, w: 1.6, h: 1.5, valign: "middle" });
s.addShape(pres.shapes.RIGHT_ARROW, { x: 10.6, y: 2.25, w: 0.3, h: 0.35, fill: { color: K.gray }, line: { type: "none" }, objectName: "a2" });
box(s, 10.95, 1.62, 1.85, 1.6, K.white, "out", "C9D3CC");
txt(s, [{ text: "Predicted relative LST", options: { bold: true, fontSize: 14, breakLine: true } }, { text: "°C above / below the city median, per 100 m cell", options: { fontSize: 12 } }],
  { x: 11.03, y: 1.67, w: 1.72, h: 1.5, valign: "middle" });
box(s, 5.45, 3.37, 7.35, 1.4, K.tintB, "scen");
txt(s, [{ text: "Baseline canopy (2025)  →  same model  →  predicted LST", options: { breakLine: true } },
  { text: "Added canopy (≤ +20 pp)  →  same model  →  predicted LST", options: { breakLine: true } },
  { text: "Difference between the two predictions = estimated cooling potential", options: { bold: true, color: K.model } }],
  { x: 5.65, y: 3.42, w: 7.0, h: 1.3, fontSize: 15, valign: "middle", paraSpaceAfter: 3 });
statBlock(s, 5.45, 4.95, 3.5, "R² = 0.862", "share of variation between unseen areas explained (spatial CV)", K.model, 30);
statBlock(s, 9.2, 4.95, 3.6, "RMSE ≈ 1.66 °C", "typical prediction error", K.model, 30);
box(s, 0.55, 6.15, 12.25, 0.75, K.white, "note6", "C9D3CC");
txt(s, "Population is not a model input. The monotone constraint (more canopy never raises predicted LST) is the researcher's assumption, not a law the model discovered.",
  { x: 0.75, y: 6.15, w: 11.9, h: 0.75, fontSize: 15, color: K.text, valign: "middle" });
notes(s, 5);

// ---------- Slide 7 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "How Reliable Are the Cooling Estimates?");
txt(s, "Historical comparison, 2008→2018 (per +10 pp canopy)", { x: 0.55, y: 1.2, w: 6.3, h: 0.35, fontSize: 15, bold: true, color: K.mute });
statBlock(s, 0.55, 1.65, 3.0, "−0.652 °C", "Model estimate  [95% CI −0.689, −0.613]", K.model);
statBlock(s, 3.65, 1.65, 3.0, "−0.359 °C", "Historical association  [95% CI −0.420, −0.218]", K.heat);
box(s, 0.55, 2.95, 6.1, 0.68, K.white, "ratio", "D9C3AE");
txt(s, "Partly consistent: model ≈ 1.8× history", { x: 0.75, y: 2.95, w: 5.8, h: 0.68, fontSize: 19, bold: true, color: K.text, valign: "middle" });
bullets(s, ["Both estimates point to cooling.", "The model estimates a larger cooling magnitude; the gap holds in every check (ratio 0.52–0.59).",
  "The monotone constraint fixes the direction, so matching signs are not independent evidence.", "Cells with almost no canopy change also shifted (−0.197 °C)."],
  { x: 0.55, y: 3.8, w: 6.1, h: 2.3, fontSize: 16, paraSpaceAfter: 5 });
img(s, "s07_slopes", 6.85, 1.25, 5.95, "Confidence-interval plot of model-estimated and historical slopes");
box(s, 0.55, 6.2, 12.25, 0.7, K.tintO, "causal");
txt(s, "Scenario estimates, not causal effects: treat cooling magnitudes as uncertain.",
  { x: 0.75, y: 6.2, w: 11.9, h: 0.7, fontSize: 18, bold: true, color: K.heatDark, valign: "middle" });
notes(s, 6);

// ---------- Slide 8 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Estimating Cooling and Allocating New Canopy");
img(s, "s08_three_maps", 0.45, 1.1, 7.6, "Maps of canopy expansion capacity, local cooling potential and the 200 ha model-targeted scenario");
txt(s, "Rules for every strategy", { x: 8.65, y: 1.15, w: 4.1, h: 0.4, fontSize: 18, bold: true, color: K.green });
bullets(s, ["Only free space: no buildings or water.", "At most +20 pp canopy per 1 ha cell.",
  "Budget = additional canopy area (50–400 ha), not money or tree numbers.", "Fill the highest-scoring cells until the budget is used."],
  { x: 8.65, y: 1.6, w: 4.15, h: 3.1, fontSize: 16, paraSpaceAfter: 7 });
box(s, 0.55, 4.9, 6.35, 2.05, K.tintB, "ranking");
txt(s, "Ranking scores (heuristic rules, not a trained model)", { x: 0.75, y: 4.95, w: 6.0, h: 0.35, fontSize: 15, bold: true, color: K.model });
txt(s, [{ text: "Population-first ", options: { bold: true, color: "B87800" } }, { text: "= neighborhood residents", options: { breakLine: true } },
  { text: "Population × Heat ", options: { bold: true, color: "D55E00" } }, { text: "= neighborhood residents × heat rank", options: { breakLine: true } },
  { text: "Model-targeted ", options: { bold: true, color: "0B5FA5" } }, { text: "= neighborhood residents × estimated cooling per unit added canopy" }],
  { x: 0.75, y: 5.3, w: 6.0, h: 1.15, fontSize: 14, paraSpaceAfter: 2 });
txt(s, "Neighborhood = 3×3 cells. Greedy ranking: not a global optimum. Other 5 strategies: Backup G.", { x: 0.75, y: 6.5, w: 6.0, h: 0.4, fontSize: 12, color: K.mute });
box(s, 7.1, 4.9, 5.7, 2.05, K.tint, "evaluation");
txt(s, "Evaluation: same full model for every strategy", { x: 7.3, y: 4.95, w: 5.35, h: 0.35, fontSize: 15, bold: true, color: K.green });
txt(s, "Population-weighted cooling benefit = population × estimated cooling, summed across all cells", { x: 7.3, y: 5.3, w: 5.35, h: 0.75, fontSize: 16, bold: true });
txt(s, "person-°C = Σ cells residents × max(0, −ΔLST)", { x: 7.3, y: 6.07, w: 5.35, h: 0.3, fontSize: 14, color: K.text });
txt(s, "Neighborhood canopy recomputed (spill-over). Comparison index of land surface cooling — not felt temperature or health.",
  { x: 7.3, y: 6.4, w: 5.35, h: 0.5, fontSize: 12, color: K.mute });
notes(s, 7);

// ---------- Slide 9 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Which Planting Strategy Provides the Greatest Benefit?");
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
bullets(s, ["Population-based strategies lead at every budget; Model-targeted is 2–17% lower.", "Same cells, capacity, budget, temperature model and metric for all strategies."],
  { x: 0.75, y: 5.18, w: 6.0, h: 1.1, fontSize: 15, paraSpaceAfter: 3 });
bullets(s, ["All three far exceed HVI-, Hottest- and Canopy-gap-first (2.5–5.9×).", "Hottest-first picks very hot cells with few residents (48 per ha vs 159 for Population × Heat)."],
  { x: 6.85, y: 5.18, w: 5.85, h: 1.1, fontSize: 15, paraSpaceAfter: 3 });
box(s, 0.55, 6.4, 12.25, 0.55, K.green, "finding9");
txt(s, "Population distribution is a key factor in tree-planting benefits.",
  { x: 0.75, y: 6.4, w: 11.9, h: 0.55, fontSize: 19, bold: true, color: K.white, valign: "middle" });
notes(s, 8);

// ---------- Slide 10 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "Where Should Philadelphia Plant Trees?");
imgH(s, "s10_pxh_map", 0.45, 1.1, 5.8, "Population × Heat 200 ha allocation: selected cells by added canopy over residents per hectare; top 8 neighbourhoods numbered");
txt(s, "Population × Heat, 200 ha: the highest estimated benefit", { x: 6.4, y: 1.15, w: 6.4, h: 0.4, fontSize: 17, bold: true, color: "B04A00" });
const nb8 = [["1. Lower Moyamensing", 9.7], ["2. Cobbs Creek", 8.2], ["3. Upper Kensington", 8.1], ["4. Whitman", 5.3], ["5. Rittenhouse", 5.3], ["6. Hunting Park", 4.9], ["7. West Passyunk", 4.5], ["8. Olney", 3.6]];
txt(s, "Share of total benefit by neighborhood (top 10 = 56%)", { x: 6.4, y: 1.58, w: 6.4, h: 0.32, fontSize: 14, color: K.text });
nb8.forEach(([n, v], i) => {
  const y = 1.97 + i * 0.31;
  txt(s, n, { x: 6.4, y, w: 2.55, h: 0.28, fontSize: 13, valign: "middle" });
  s.addShape(pres.shapes.RECTANGLE, { x: 9.0, y: y + 0.04, w: 3.0 * v / 9.7, h: 0.2, fill: { color: "D55E00" }, line: { type: "none" }, objectName: "nbbar" + i });
  txt(s, v.toFixed(1) + "%", { x: 9.05 + 3.0 * v / 9.7, y, w: 0.7, h: 0.28, fontSize: 13, valign: "middle" });
});
box(s, 6.4, 4.6, 6.4, 1.15, K.tintO, "why");
txt(s, "Why these areas? Selected cells vs city average:", { x: 6.55, y: 4.63, w: 6.1, h: 0.33, fontSize: 14, bold: true, color: K.heatDark });
[["159 / ha", "residents (city 45)"], ["44.0 °C", "summer LST (city 39.7)"], ["6 %", "canopy (city 19.5 %)"]].forEach(([a, b], i) => {
  txt(s, a, { x: 6.55 + i * 2.1, y: 4.97, w: 2.0, h: 0.42, fontSize: 21, bold: true, color: K.text });
  txt(s, b, { x: 6.55 + i * 2.1, y: 5.38, w: 2.05, h: 0.32, fontSize: 12, color: K.mute });
});
txt(s, [{ text: "430 cells ", options: { bold: true, color: K.green } }, { text: "are chosen by all three leading strategies → start field checks there (Backup I)." }],
  { x: 6.4, y: 5.85, w: 6.4, h: 0.5, fontSize: 15 });
txt(s, "Preliminary planning recommendations, not field-verified: check sidewalks, utilities, soil and ownership first.", { x: 6.4, y: 6.38, w: 6.4, h: 0.55, fontSize: 13, italic: true, color: K.mute });
notes(s, 9);

// ---------- Slide 11 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Presentation" });
TT(s, "What Can Urban Planners Learn from This Study?");
const concl = [["01", "Machine learning can support urban canopy mapping and surface temperature prediction.", "U-Net IoU 0.699 · LightGBM R² 0.862", K.model, K.tintB],
  ["02", "Model-estimated cooling should be interpreted carefully and checked against historical observations.", "partly consistent: ≈ 1.8× history", K.heat, K.tintO],
  ["03", "Population distribution is a key consideration in tree planting decisions.", "Population × Heat leads; dense, hot, low-canopy areas", K.green, K.tint]];
concl.forEach(([n, t, e, col, tint], i) => {
  const x = 0.55 + i * 4.2; box(s, x, 1.25, 3.85, 2.9, tint, "concl" + n);
  txt(s, n, { x: x + 0.25, y: 1.35, w: 1.0, h: 0.5, fontSize: 26, bold: true, color: col });
  txt(s, t, { x: x + 0.25, y: 1.9, w: 3.4, h: 1.55, fontSize: 18, bold: true });
  txt(s, e, { x: x + 0.25, y: 3.5, w: 3.4, h: 0.55, fontSize: 14, color: K.mute });
});
box(s, 0.55, 4.35, 12.25, 1.05, K.white, "limits", "C9D3CC");
txt(s, [{ text: "Limitations: ", options: { bold: true, color: K.heatDark } }, { text: "model estimates, not causal effects · land surface temperature, not human heat exposure · simplified planting capacity and greedy ranking · locations need field assessment" }],
  { x: 0.75, y: 4.35, w: 11.9, h: 1.05, fontSize: 16, valign: "middle" });
box(s, 0.55, 5.6, 12.25, 1.25, K.green, "closing");
txt(s, "Effective tree planting is not only about where the city is hottest, but also where additional trees could provide the greatest cooling benefits for residents.",
  { x: 0.8, y: 5.6, w: 11.8, h: 1.25, fontSize: 20, bold: true, color: K.white, valign: "middle" });
notes(s, 10);

// ================= Backup =================
pres.addSection({ title: "Backup" });
const ap = (title) => { const a = pres.addSlide({ masterName: "APPENDIX", sectionTitle: "Backup" }); TT(a, title, 26); return a; };
const tblOpts = (x, y, w, colW, fs = 14) => ({ x, y, w, colW, fontFace: "Arial", fontSize: fs, color: K.text, border: { type: "solid", pt: 0.5, color: "C9D3CC" }, fill: { color: K.white }, margin: 0.05, valign: "middle" });
const hdr = (cells) => cells.map(c => ({ text: c, options: { bold: true, fill: { color: "E3E8E4" }, color: K.green } }));

// A
s = ap("Backup A — Detailed Data Sources");
s.addTable([hdr(["Layer", "Source", "Years", "Resolution", "Use"]),
  ["Land surface temperature", "USGS Landsat C2 L2 (Planetary Computer), Jun–Aug", "2007–11 (L5), 2016–20 (L8), 2021–24 (L8/9)", "30 m product grid → 100 m", "target, validation"],
  ["Tree canopy", "City PPR canopy change (UVM SAL)", "2008, 2018", "vector → 2 m", "features, U-Net labels"],
  ["Aerial imagery", "USDA NAIP", "2017, 2025", "0.6 m → 2 m", "U-Net"],
  ["Buildings", "Overture Maps (548,292 footprints)", "release of Nov 2026", "vector → 2 m", "features, population weights"],
  ["Elevation", "Copernicus DEM GLO-30", "—", "30 m → 100 m", "feature"],
  ["Residents", "ACS 5-year, table B01003", "2018–22", "tract → 100 m", "benefit weights"],
  ["Heat Vulnerability Index", "City of Philadelphia (hvi_score)", "2019", "tract", "HVI-first strategy"],
  ["Neighborhood names", "OpenDataPhilly open-geo-data (159 polygons)", "retrieved Dec 2026", "vector", "naming only"]],
  tblOpts(0.55, 1.2, 12.25, [2.3, 3.6, 2.75, 1.7, 1.9], 13));
box(s, 0.55, 5.35, 12.25, 1.45, K.tintO, "temporal");
txt(s, "Temporal alignment limits", { x: 0.75, y: 5.42, w: 5, h: 0.35, fontSize: 16, bold: true, color: K.heatDark });
bullets(s, ["Canopy point years (2008, 2018, 2025) vs LST windows (2007–11, 2016–20, 2021–24) vs ACS 2018–22; buildings are present-day for both periods.",
  "Native Landsat thermal resolution: 120 m (Landsat 5), 100 m (Landsat 8/9)."], { x: 0.75, y: 5.8, w: 11.9, h: 0.95, fontSize: 15, paraSpaceAfter: 3 });

// B
s = ap("Backup B — U-Net Training and Validation");
img(s, "fig03_unet_segmentation", 0.55, 1.15, 7.3, "Report Figure 3: U-Net segmentation examples and per-tile IoU");
s.addTable([hdr(["Test tiles", "IoU", "F1", "Precision", "Recall"]), ["NDVI > 0.30", "0.528", "0.691", "0.763", "0.632"], [{ text: "U-Net", options: { bold: true } }, { text: "0.699", options: { bold: true } }, "0.823", "0.808", "0.838"]],
  tblOpts(8.15, 1.2, 4.65, [1.3, 0.7, 0.7, 1.15, 0.8], 14));
bullets(s, ["Why U-Net: uses spatial context (shape, texture), not only a spectral threshold.", "Trained on NAIP 2017 with City 2018 canopy labels; R, G, B, NIR; 256 × 256 tiles at 2 m.",
  "Spatial split by 4 km blocks: 927 / 199 / 196 train / validation / test tiles.", "Calibrated 100 m fractions: test-block R² 0.968.", "2025 canopy: 19.5 % of analysed cells.", "Examples = 10th / 50th / 90th percentile tiles."],
  { x: 8.15, y: 2.6, w: 4.65, h: 4.25, fontSize: 14, paraSpaceAfter: 4 });

// C
s = ap("Backup C — Temperature Model Comparison");
s.addTable([hdr(["Model (spatial CV, 1 km blocks)", "Spatial R²", "RMSE °C", "Random-CV R²"]), ["Linear, NDVI only", "0.701", "2.44", "0.703"], ["Linear, feature set M", "0.801", "1.99", "0.805"],
  ["Random forest, M", "0.859", "1.68", "0.880"], [{ text: "LightGBM, M (used; monotone in canopy)", options: { bold: true } }, { text: "0.862", options: { bold: true } }, { text: "1.66", options: { bold: true } }, "0.878"], ["LightGBM, M + NDVI/NDBI (reference)", "0.902", "1.40", "0.913"]],
  tblOpts(0.55, 1.25, 7.4, [3.7, 1.2, 1.2, 1.3], 15));
bullets(s, ["Random forest and LightGBM perform almost equally (0.859 vs 0.862): LightGBM is not clearly better.", "LightGBM was kept because it supports a monotone constraint on canopy, needed for planting scenarios.",
  "NDVI/NDBI change with canopy and cannot be held fixed in a scenario, so that model is only an accuracy reference.", "M = 9 features a planner can change or that stay fixed; no population."],
  { x: 8.2, y: 1.25, w: 4.6, h: 5.6, fontSize: 15, paraSpaceAfter: 8 });
txt(s, "Full comparison figure: report Appendix Figure A1.", { x: 0.55, y: 4.3, w: 7.4, h: 0.4, fontSize: 14, italic: true, color: K.mute });

// D
s = ap("Backup D — Spatial Cross-validation");
img(s, "fig04_lst_performance", 1.6, 1.1, 10.1, "Report Figure 4: predicted vs observed, residual map, CV robustness");
bullets(s, ["Spatial CV: whole 1 km blocks are held out, so the model is tested on areas it has not seen (random CV would leak information between neighbours).",
  "R² 0.862 = share of the variation in relative LST between unseen cells explained; it is not “86 % of predictions correct”. RMSE 1.66 °C = typical error.",
  "Robust: 2 km 0.856 · 4 km 0.847 · nested CV 0.862 · period 2021–24 with 2025 canopy 0.882. Residuals cluster (roof and pavement materials missing)."],
  { x: 0.55, y: 5.2, w: 12.25, h: 1.7, fontSize: 14, paraSpaceAfter: 3 });

// E
s = ap("Backup E — SHAP and Model Interpretation");
img(s, "figA2_shap", 0.55, 1.15, 8.0, "Report Figure A2: SHAP importance and dependence plots");
bullets(s, ["Building cover within 300 m (1.59 °C) and canopy within 300 m (1.41 °C) contribute most.", "Canopy in the cell 0.46 °C · canopy within 700 m 0.43 °C · elevation 0.35 °C.",
  "More neighborhood canopy → lower predicted LST, steepest at low canopy.", "SHAP explains the model, not causal effects; canopy and buildings share credit."],
  { x: 8.8, y: 1.25, w: 4.0, h: 5.5, fontSize: 15, paraSpaceAfter: 6 });

// F
s = ap("Backup F — Historical Validation and Robustness");
img(s, "fig05_historical_validation", 0.55, 1.15, 6.9, "Report Figure 5: historical observational validation and robustness");
bullets(s, ["Per +10 pp: model −0.652 [−0.689, −0.613]; history −0.359 [−0.420, −0.218] (controls ΔNDBI): partly consistent.",
  "Out-of-fold −0.654 · unconstrained −0.643 · no ΔNDBI control −0.386 · ratio 0.52–0.59 in all variants.",
  "Negative control (|Δcanopy| < 1 pp, n = 12,721): −0.197 °C, not zero.", "Net of control: gain cells −0.13 °C, loss cells +0.54 °C.",
  "Possible reasons: cross-sectional confounding, young trees, Landsat 5 vs 8, mixed thermal pixels. Training and validation periods overlap."],
  { x: 7.75, y: 1.2, w: 5.05, h: 5.65, fontSize: 14, paraSpaceAfter: 4 });

// G
s = ap("Backup G — Planting Strategy Definitions");
s.addTable([hdr(["Strategy", "Cells are prioritized by…"]), ["Random", "random order, 5 seeds × 100 draws"], ["Hottest-first", "present-day LST"], ["HVI-first", "City HVI (ties by LST)"],
  ["Canopy-gap-first", "lowest present canopy"], ["Population-first", "residents in 3×3 neighborhood"], ["Cooling-only", "estimated local cooling per unit canopy"],
  [{ text: "Population × Heat", options: { bold: true } }, "residents (3×3) × LST percentile rank"], [{ text: "Model-targeted", options: { bold: true } }, "residents (3×3) × estimated local cooling per unit canopy"]],
  tblOpts(0.55, 1.2, 7.0, [2.3, 4.7], 15));
bullets(s, ["Same candidate cells (34,789), capacity, budget, temperature model and benefit metric for all.", "Model-targeted is a rule designed by the researcher, not a trained ranking model.",
  "Why population rules do well: residents vary more than cooling between cells (CV 1.07 vs 0.65); the local ranking ignores clustering, which the full model rewards (mean cooling 3.20 vs 2.89 °C).",
  "Exception: unconstrained evaluation model → Model-targeted +0.6 % vs Population-first, still below Population × Heat."],
  { x: 7.85, y: 1.25, w: 4.95, h: 5.6, fontSize: 14, paraSpaceAfter: 6 });

// H
s = ap("Backup H — Canopy Budget and Benefit Calculation");
box(s, 0.55, 1.2, 6.0, 2.6, K.tintB, "formulas");
txt(s, [{ text: "Capacity per cell: ", options: { bold: true } }, { text: "a ≤ min(0.20, 1 − canopy − buildings − water)", options: { breakLine: true } },
  { text: "Budget: ", options: { bold: true } }, { text: "Σ a × 1 ha = 50, 100, 200 or 400 ha (grown canopy area)", options: { breakLine: true } },
  { text: "Cooling: ", options: { bold: true } }, { text: "ΔLST = prediction(added canopy) − prediction(baseline), 300/700 m canopy recomputed", options: { breakLine: true } },
  { text: "Benefit: ", options: { bold: true } }, { text: "person-°C = Σ residents × max(0, −ΔLST)" }],
  { x: 0.75, y: 1.3, w: 5.65, h: 2.4, fontSize: 15, paraSpaceAfter: 6 });
s.addTable([hdr(["200 ha, person-°C", "cap 0.1", "cap 0.2", "cap 0.3"]), ["Population × Heat", "630,651", "695,368", "716,467"], ["Population-first", "623,245", "688,758", "713,782"],
  ["Model-targeted", "563,552", "662,043", "671,418"], ["HVI-first", "282,966", "268,461", "233,716"], ["Hottest-first", "261,734", "206,475", "178,127"]],
  tblOpts(6.85, 1.2, 5.95, [2.35, 1.2, 1.2, 1.2], 15));
bullets(s, ["Strategy ranking is the same under all three caps; selected cells change (Jaccard 0.39–0.51 vs cap 0.2).", "Tie-break seeds: only Canopy-gap-first changes (110,763–114,230 at 200 ha).",
  "Illustrative E3-scaled scenario (× 0.551) lowers all benefits but keeps the ranking.", "Benefits assume mature canopy; person-°C is a comparison index, not felt temperature."],
  { x: 0.55, y: 4.1, w: 12.25, h: 2.7, fontSize: 15, paraSpaceAfter: 5 });

// I
s = ap("Backup I — Additional Spatial Recommendations");
img(s, "s_bk_leading", 0.55, 1.15, 12.25, "Cells selected at 200 ha by Population × Heat, Population-first and Model-targeted, and cells chosen by all three");
s.addTable([hdr(["Top 5 by benefit", "Population × Heat", "Population-first", "Model-targeted"]),
  ["1", "Lower Moyamensing", "Rittenhouse", "Cobbs Creek"], ["2", "Cobbs Creek", "Lower Moyamensing", "Lower Moyamensing"], ["3", "Upper Kensington", "Whitman", "Upper Kensington"],
  ["4", "Whitman", "Washington Sq. West", "Rittenhouse"], ["5", "Rittenhouse", "Upper Kensington", "Whitman"]], tblOpts(0.55, 5.0, 7.6, [1.9, 1.9, 1.9, 1.9], 13));
bullets(s, ["Jaccard: PxH–PF 0.46 · PxH–MT 0.40 · PF–MT 0.32.", "430 cells chosen by all three (most in Lower Moyamensing, Upper Kensington, Rittenhouse, Hunting Park).", "GIS: final_visualization/gis/*.gpkg"],
  { x: 8.4, y: 5.0, w: 4.4, h: 1.9, fontSize: 13, paraSpaceAfter: 3 });

(async () => {
  await pres.writeFile({ fileName: "Final Presentation.pptx" });
  await applyTheme("Final Presentation.pptx", THEME);
  console.log("written");
})();
