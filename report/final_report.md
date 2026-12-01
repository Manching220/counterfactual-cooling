---
title: "Counterfactual Cooling: Where Should Philadelphia Plant Trees to Maximize Cooling Benefits?"
subtitle: "A model-based scenario analysis of tree planting site selection · AI for Urban Sustainability, University of Pennsylvania · Final Project Report"
author: "Manching220"
date: "December 2026"
---

**Code, data provenance and all results:** <https://github.com/Manching220/counterfactual-cooling>. The models and experiments are those of the frozen final research version (commit `b881a2d`, `outputs/final/`, recorded in `docs/FINAL_VERSION.md`). This report version (v2, 1 December 2026) narrows the research scope under protocol amendment A3 (Section 3). It adds maps made from the saved 200 ha allocations of that run; no model was retrained. The previous report is kept in `report/archive_v1/`.

# Abstract

Cities plant trees to reduce urban heat, but a fixed planting effort can be placed in many ways. Heat maps show where surfaces are hot today. They do not show where added canopy would lower surface temperatures for the most residents. This project asks one planning question for Philadelphia: **where should additional tree canopy go to maximize cooling benefits for residents?** Here, *cooling benefit* means a population-weighted, model-estimated reduction in land surface temperature (LST), measured in person-°C. It is not a measured health outcome.

**Methods.**

- A U-Net maps present-day (2025) tree canopy from 2 m aerial imagery.
- A LightGBM model predicts summer relative LST on a 100 m grid from nine urban environmental features.
- Raising canopy in the model's inputs gives model-estimated cooling for hypothetical planting scenarios. These estimates are compared with canopy and LST change between 2008 and 2018.
- Eight siting strategies allocate 50–400 ha of additional canopy under the same constraints. All are evaluated with the same model and metric.

**Results.**

- **Canopy mapping.** The U-Net reaches a test IoU of 0.699, against 0.528 for an NDVI threshold.
- **Temperature prediction.** LightGBM reaches a spatial cross-validated R² of 0.862 (RMSE 1.66 °C).
- **Historical comparison.** Model-estimated cooling (−0.652 °C per +10 percentage points of canopy) points the same way as the historical association (−0.359 °C) but is about 1.8 times larger. The two are *partly consistent*.
- **Siting strategies.** At 200 ha, ranking cells by residents × present heat (Population × Heat, 695,368 person-°C) or by residents alone (Population-first, 688,758) gives a higher benefit than the model-targeted strategy (662,043). All three far exceed heat-, vulnerability-index- or canopy-gap-based rules.
- **Where to plant.** The Population × Heat allocation concentrates in dense, hot, low-canopy rowhouse neighbourhoods. The ten neighbourhoods with the largest benefit, led by Lower Moyamensing, Cobbs Creek and Upper Kensington, receive 56 % of the benefit. 430 cells are chosen by all three leading strategies.

**Implication.** Where people live matters most for tree-planting benefits in this analysis. Models are useful to estimate and check cooling scenarios, but their magnitudes are uncertain and not causal. The maps are preliminary planning recommendations, not verified planting sites.

# 1. Introduction

**Heat and canopy are unevenly distributed.** Extreme heat is a leading weather-related health risk in US cities. Within a city, heat varies with land cover: impervious surfaces store and re-emit heat, and vegetation cools surfaces through shade and evapotranspiration. Evidence on tree canopy includes:

- A systematic review found that urban green areas tend to be cooler than non-green areas, but the evidence was too limited to say how best to design greening (Bowler et al., 2010).
- Field measurements show that canopy cooling is non-linear and strongest at the scale of a city block (Ziter et al., 2019).
- Health-impact modelling for 93 European cities estimated that 30 % tree cover would lower city temperatures by a mean of 0.4 °C (Iungman et al., 2023).

Low-income and historically redlined neighbourhoods in US cities tend to have less tree cover and hotter surfaces (Hoffman et al., 2020; Hsu et al., 2021; McDonald et al., 2021). Philadelphia's 2018 Tree Canopy Assessment reported that canopy declined between 2008 and 2018. The City also publishes a Heat Vulnerability Index (HVI).

**The planning problem.** Planting programmes often target the hottest places, the places with the least canopy, or the most heat-vulnerable tracts. Each rule answers only part of the question:

- a hot industrial site may have few residents;
- a canopy gap may be where added trees cool little, because buildings dominate the neighbourhood;
- an index fixed at tract level does not say how much a hectare of canopy would cool.

**The approach.** A model of how canopy and other features relate to surface temperature can estimate *how much cooling a given amount of new canopy might produce, and for how many people*. Such estimates are counterfactual: they describe a scenario that has not happened. This project therefore keeps three claims apart:

- **predictive accuracy:** can the model predict LST in places it has not seen?
- **scenario plausibility:** are model-estimated changes in line with historical observations?
- **causal identification:** does added canopy cause the cooling? This design does not establish causation.

Machine learning is used here as a tool for urban tree planting site selection, not as the object of study. The project does not develop a new algorithm, a trained ranking model or an automated planning agent.

# 2. Research Questions

The study answers one core question, **"Where should we plant trees to maximize cooling benefits for Philadelphia residents?"**, through three research questions:

| | Research question | Registered hypotheses answered | Decision rule |
|---|---|---|---|
| **RQ1** Urban surface temperature prediction | How accurately can urban environmental features predict land surface temperature in Philadelphia? | H1 (original) | LightGBM on manipulable features has a lower spatial-CV RMSE than an NDVI-only linear model |
| **RQ2** Cooling potential and historical validation | How much cooling could additional tree canopy provide, and how consistent are model estimates with historical observations? | H2 (original) | same sign and overlapping 95 % block-bootstrap CIs → *consistent*; same sign, non-overlapping → *partly consistent*; otherwise *inconsistent* |
| **RQ3** Tree planting site selection | Which planting strategies provide the greatest population-weighted cooling benefits under a fixed canopy-area budget? | H3 (original), H4 (extension A1) | H3: model-targeted exceeds heat-, HVI-, canopy-gap and random siting; H4: model-targeted exceeds both Population-first and Population × Heat |

**How these questions arose (amendment A3, 1 December 2026).** The original protocol (`docs/EXPERIMENT_PROTOCOL.md`) registered RQ1–RQ3 and H1–H3 before any model output existed. Amendment A1 added RQ4/H4 (value beyond population) and RQ5/H5 (efficiency–equity trade-off) after run 1. Amendment A2 added robustness checks only.

Amendment A3 was made on 1 December 2026, after all results were known. Its purpose was to focus the project on tree planting site selection:

- the former RQ3 and RQ4 are merged into the new RQ3;
- the equity analysis (RQ5/H5) is moved out of the main study as an archived exploratory analysis (Appendix D).

A3 changes how results are grouped and presented. It does not change any hypothesis, decision rule, model or result, and it is not presented as part of the original design.

# 3. Study Area and Data

The study area is the City and County of Philadelphia: 408 census tracts with land area, 369.4 km² (Figure 1). All layers are aligned to a 100 m grid in UTM zone 18N (EPSG:32618; 301 × 278 cells). A cell is analysed if it lies in the city, has valid LST in the two historical periods, and is less than 50 % water: **35,230 cells**. The mapped population is **1,593,208 residents**. All data are public; their hashes are recorded in `outputs/final/manifest.json`.

| Layer | Source | Resolution | Use |
|---|---|---|---|
| Land surface temperature | USGS Landsat Collection 2 Level-2, June–August; periods B 2007–11 (Landsat 5), A 2016–20 (Landsat 8), C 2021–24 (Landsat 8/9) | 30 m product grid (thermal band acquired at 120 m for Landsat 5, 100 m for Landsat 8/9) → 100 m | model target, historical validation, present day |
| Tree canopy 2008 / 2018 | City of Philadelphia PPR Tree Canopy Change (UVM Spatial Analysis Laboratory) | vector → 2 m | U-Net labels, features, historical validation |
| Aerial imagery | USDA NAIP 2017 (training) and 2025 (present) | 0.6 m → 2 m | U-Net input |
| Buildings | Overture Maps buildings (548,292 footprints) | vector → 2 m | features, population weights |
| Elevation and water | Copernicus DEM GLO-30; Landsat water index | 30 m → 100 m | features |
| Population | ACS 2018–2022 5-year, table B01003 | tract → 100 m by building area | beneficiaries |
| Heat Vulnerability Index | City of Philadelphia, `hvi_score` (2019) | tract | HVI-first strategy |
| Neighbourhood names | OpenDataPhilly *open-geo-data*, Philadelphia neighbourhoods (159 polygons; retrieved 1 December 2026) | vector | naming recommended areas only |

**LST processing.** For each scene, LST is expressed *relative to that scene's city-wide median*. This removes day-to-day weather and most of the offset between Landsat 5 and Landsat 8. Each period's composite is the per-pixel median.

**Population.** ACS tract counts are spread to cells in proportion to building footprint area. Only residents (night-time population) are counted.

**Data limitations.**

- Canopy layers are point years (2008, 2018) inside five-year LST windows.
- Building footprints are present-day and are used for both historical periods.
- ACS 2018–22 covers a different period from the 2025 canopy and the 2021–24 LST.

![**Figure 1. Study area.** (a) Present-day summer LST (median of 13 clear Landsat 8/9 scenes, June–August 2021–24; colour clipped at 32–46 °C). (b) Canopy fraction in 2025 from the calibrated U-Net. (c) Residents per hectare (ACS 2018–22, dasymetric by building area). (d) City HVI by census tract. 100 m cells; grey = in city but not analysed or no residents.](figures/fig01_study_area.png)

# 4. Methodology

Figure 2 summarises the workflow.

![**Figure 2. Workflow.** Public data (left) feed a U-Net for present-day canopy and a LightGBM model of LST. The models are checked by spatial cross-validation, historical observations and sensitivity analyses, and drive hypothetical canopy scenarios and budget-constrained siting strategies. E1–E7 and A2.x refer to experiments in the registered protocol.](figures/fig02_workflow.png)

## 4.1 Urban spatial data preparation

All rasters are aggregated to the 100 m grid. Features are computed from 2 m layers, so neighbourhood features (300 m and 700 m windows) reflect real canopy and building patterns around each cell.

## 4.2 Tree canopy mapping (U-Net, E1)

The City's canopy layer ends in 2018, but planting recommendations need present-day canopy. A four-level U-Net (Ronneberger et al., 2015) with four input bands (R, G, B, NIR) was trained on 256 × 256 NAIP 2017 tiles at 2 m, with the City 2018 canopy as labels.

- **Spatial split.** Tiles were grouped into 4 km blocks and the blocks split into training, validation and test sets (927 / 199 / 196 tiles). No block contributes to more than one set.
- **Baseline.** An NDVI threshold tuned on validation tiles.
- **Present day.** Cell fractions were calibrated to the City layer with isotonic regression on validation cells and checked on test cells. The calibrated model was then applied to NAIP 2025.

## 4.3 Land surface temperature prediction (LightGBM, E2)

**What the model is.** LightGBM is a gradient-boosted decision-tree model (Ke et al., 2017). It combines many small decision trees, each correcting the errors of the trees before it, to learn non-linear relationships between several inputs and one target. Here it serves as a temperature prediction tool trained on urban environmental data and Landsat observations. It does not make planning decisions.

**Inputs.** The model uses only features that a planting intervention changes, or that stay fixed (feature set M, nine features, as coded in `M_COLS`):

| Feature | Meaning |
|---|---|
| canopy | tree canopy fraction in the 100 m cell |
| canopy_300m, canopy_700m | canopy fraction within 300 m and 700 m |
| bldg_frac | building footprint fraction in the cell |
| bldg_300m | building footprint fraction within 300 m |
| bldg_height | mean building height |
| water_frac, water_dist | water fraction; distance to water |
| elev | elevation |

Population is **not** an input. It is used only later, in siting and benefit evaluation.

**Output and training.** The target is **relative summer LST** for period A (2016–20): °C above or below the city median of each scene, per 100 m cell. The model was trained on all 35,230 cells, with 2018 canopy features.

**Why LightGBM.** It handles non-linear relationships among several urban variables and predicted well in unseen areas. It also supports a **monotone constraint**: predicted LST may only stay level or fall as any of the three canopy features increases. This constraint is an assumption set by the researcher, encoding the prior that added canopy does not warm a surface. It is not a relationship the model discovered.

**Model selection.** Five models were compared under the same spatial cross-validation: NDVI-only linear regression, linear regression on M, random forest on M, LightGBM on M, and LightGBM with Landsat NDVI and NDBI added. Random forest performed almost as well as LightGBM (R² 0.859 vs 0.862). LightGBM was chosen because it also supports the monotone constraint. The full comparison is in Appendix A.

**Spatial cross-validation.** Neighbouring cells are similar, so random cross-validation overstates skill (Roberts et al., 2017; Ploton et al., 2020). Performance is therefore measured with 5-fold cross-validation in which whole 1 km blocks are held out. Checks with 2 km and 4 km blocks, nested CV and an unconstrained model were added by amendment A2.1.

- **R²:** the share of the variation in relative LST between cells that the model explains.
- **RMSE:** the typical size of a prediction error, in °C.

## 4.4 Counterfactual cooling scenario analysis

To estimate cooling, the same trained model is run twice:

1. **baseline** with 2025 canopy;
2. **scenario** with canopy raised in selected cells.

The difference between the two predictions is the **model-estimated cooling**. The 300 m and 700 m canopy features are recomputed from the new canopy, so cooling also spills into neighbouring cells. These are model-based scenario estimates, not verified causal effects.

## 4.5 Historical observational validation (E3)

If the model's canopy–temperature relationship holds over time, cells that gained canopy between 2008 and 2018 should have cooled relative to the city by roughly the amount the model estimates.

- **Observed change:** relative LST in period A (2016–20) minus period B (2007–11).
- **Model-estimated change:** the prediction with 2018 canopy minus the prediction with 2008 canopy, with everything else held at 2018 values.

Slopes per +10 pp of canopy come from OLS; the observed regression also controls for ΔNDBI (building change):

$$\Delta\mathrm{LST}^{\mathrm{obs}}_i = \alpha + \beta_{\mathrm{obs}}\,\Delta C_i + \gamma\,\Delta\mathrm{NDBI}_i + \varepsilon_i, \qquad \Delta\mathrm{LST}^{\mathrm{model}}_i = \alpha' + \beta_{\mathrm{model}}\,\Delta C_i + \varepsilon'_i .$$

Confidence intervals come from a 1 km block bootstrap (1,000 draws). Cells with less than 1 pp of canopy change form a **negative control**: their observed change should be near zero. Amendment A2.2 added the following checks:

- out-of-fold slopes;
- the unconstrained model;
- larger bootstrap blocks;
- gain and loss means net of the control.

Canopy change was not randomly assigned, so this tests plausibility, not causation.

## 4.6 Planting capacity and strategy design (E4, E6)

**Capacity.** Each 1 ha cell may receive additional canopy up to

$$a_i \le \min\bigl(0.20,\; 1 - C_i - B_i - W_i\bigr),$$

where $C_i$, $B_i$ and $W_i$ are the 2025 canopy, building and water fractions. The cap of 20 pp is a declared scenario value for an ambitious long-term programme, not an estimate of what can be planted.

**Budget.** The **additional canopy area budget** $\sum_i a_i \times 1\,\mathrm{ha}$ is 50, 100, 200 or 400 ha. It is grown canopy area, not money and not a number of trees.

**Siting procedure.** Each strategy ranks the candidate cells (capacity > 1 pp; 34,789 cells) and fills them in rank order up to the cap until the budget is used; the last cell is filled partly. Ties are broken by a fixed random order (seed 43). This greedy procedure is a heuristic and does not guarantee a globally optimal allocation.

| Strategy | Ranking score: cells are prioritized by… |
|---|---|
| Random | random order (5 seeds × 100 draws) |
| Hottest-first | present-day LST |
| HVI-first | City HVI, ties broken by LST |
| Canopy-gap-first | lowest present canopy |
| Population-first | residents in the 3 × 3-cell neighbourhood |
| Cooling-only | model-estimated local cooling per unit of added canopy |
| Population × Heat | residents in the 3 × 3 neighbourhood × LST percentile rank |
| **Model-targeted** | residents in the 3 × 3 neighbourhood × model-estimated local cooling per unit of added canopy |

The **model-targeted strategy** is a scoring rule designed by the researcher. It uses the LightGBM cooling estimate and population; it is not a separately trained ranking model. For speed, its ranking uses a *local approximation*, in which only the cell's own canopy changes. Every final result instead uses the full model with neighbourhood canopy recomputed.

All strategies share the same candidate cells, capacity, budget, temperature model and benefit metric.

## 4.7 Population-weighted cooling benefit evaluation

$$\mathcal{B} = \sum_i P_i\;\max\bigl(0,\,-\Delta\widehat{\mathrm{LST}}_i\bigr)\quad[\text{person-}^\circ\mathrm{C}],$$

where $P_i$ is the estimated number of residents of cell $i$ and $\Delta\widehat{\mathrm{LST}}_i$ is the full-model change in the scenario. $\mathcal{B}$ is a scenario-comparison index. It is not a change in the temperature people feel, in air temperature, or in health. Recommended areas were summarized by neighbourhood and census tract by assigning each cell to the polygon that contains its centre.

**Sensitivity (E5, A2.3–A2.5).** The following variations were tested:

- a 200 m grid;
- transfer to period C;
- planting caps of 0.1, 0.2 and 0.3;
- three further tie-break seeds;
- re-evaluation with the unconstrained model;
- an illustrative "E3-scaled" scenario that multiplies benefits by the historical/model slope ratio (0.551). This scaling is not a validated correction.

# 5. Results

All numbers come from `outputs/final/` and, for the maps in Section 5.6, from the saved 200 ha allocations of the same run (`final_visualization/data/`). No result is a causal estimate.

## 5.1 Tree canopy mapping results

The U-Net identifies canopy more accurately than the NDVI baseline on held-out test tiles (Figure 3):

| Model (test tiles) | IoU | F1 | Precision | Recall |
|---|---:|---:|---:|---:|
| NDVI > 0.30 | 0.528 | 0.691 | 0.763 | 0.632 |
| U-Net | **0.699** | **0.823** | 0.808 | 0.838 |

- **Per tile.** The U-Net is better on 98.7 % of the 158 test tiles with 5–60 % canopy.
- **Hardest case.** The 10th-percentile tile shows that sparse, fragmented canopy remains the hardest case.
- **Cell level.** At 100 m, calibrated U-Net canopy matches the City layer on test blocks with R² 0.968.
- **Present day.** 2025 canopy averages 19.5 % of analysed cells.

![**Figure 3. U-Net canopy segmentation on held-out test tiles.** Rows: tiles at the 10th, 50th and 90th percentile of per-tile U-Net IoU. Columns: NAIP 2017, City 2018 canopy label, NDVI-threshold baseline, U-Net. Right: per-tile IoU for all 158 tiles; black bars = medians.](figures/fig03_unet_segmentation.png)

## 5.2 Temperature prediction performance (RQ1)

LightGBM predicts relative LST well in unseen 1 km blocks: **spatial-CV R² 0.862, RMSE 1.66 °C** (Figure 4). The result is stable:

- R² is 0.856 with 2 km blocks, 0.847 with 4 km blocks and 0.862 with nested CV.
- Random CV gives only a slightly higher R² (0.878).
- The model also predicts period-C (2021–24) LST from 2025 canopy with R² 0.882.

H1 is **supported**: the model's RMSE is lower than that of an NDVI-only linear model (1.66 vs 2.44 °C; Appendix A).

Residuals are spatially clustered (Figure 4b), so the model misses some local factors such as roof and pavement materials.

SHAP analysis (Appendix B) shows that building cover and canopy within 300 m are the features the model relies on most. These are model associations, not causal effects.

![**Figure 4. Temperature prediction performance of the LightGBM model.** (a) Out-of-fold spatial-CV predictions against observations (35,230 cells). (b) Map of out-of-fold residuals. (c) R² with larger blocks, nested CV and without the monotone constraint. Comparison with other models: Appendix Figure A1.](figures/fig04_lst_performance.png)

## 5.3 Historical validation results (RQ2)

Model-estimated and observed changes point in the same direction, but the model's slope is about 1.8 times steeper (Figure 5). The judgement is **partly consistent** (H2 partly supported):

- **Model estimate:** −0.652 °C per +10 pp canopy [95 % CI −0.689, −0.613].
- **Historical association:** −0.359 °C [−0.420, −0.218], controlling for ΔNDBI.
- **Overlap:** the intervals do not overlap.

**The gap is robust.** Out-of-fold models give −0.654 and the unconstrained model −0.643. Larger bootstrap blocks still give non-overlapping intervals. Without the ΔNDBI control the historical slope is −0.386. Across all variants, the historical/model ratio is 0.52–0.59.

**Historical support for cooling from canopy *gain* is weak.**

- **Negative control.** Cells with almost no canopy change (n = 12,721) shifted by −0.197 °C between periods instead of staying near zero.
- **Gain and loss.** Net of the control, cells that gained ≥ 5 pp canopy cooled by only 0.13 °C, while cells that lost ≥ 5 pp warmed by 0.54 °C.

The monotone constraint fixes the direction of model estimates, so the agreement in sign is not independent evidence.

![**Figure 5. Historical observational validation, 2008→2018.** (a) Mean observed and model-estimated change in relative LST by decile of canopy change; dashed line = negative control. (b) Gain and loss cells, raw and net of the control. (c) Slopes per +10 pp canopy with 95 % block-bootstrap intervals.](figures/fig05_historical_validation.png)

## 5.4 Spatial cooling potential (RQ2)

- **Capacity.** The planting cap is binding almost everywhere: 94.9 % of analysed cells could take the full 20 pp (Figure 6a).
- **Local cooling.** At full capacity, median local model-estimated cooling is 0.49 °C per treated cell, with a 90th percentile of 1.04 °C (Figure 6b).
- **Cooling per +10 pp.** Cooling per unit of canopy varies with context. It is largest where neighbourhood canopy is low and building cover moderate (Figure 6c).
- **Clusters.** In a 200 ha scenario, clustered planting makes cooling spill into neighbouring cells (Figure 6d).

These magnitudes come from a model whose cooling slope exceeds the historical association by about 1.8 times (Section 5.3).

![**Figure 6. Model-estimated cooling potential.** (a) Canopy that could be added under the 20 pp cap. (b) Local model-estimated LST decrease at full capacity, neighbourhood held fixed. (c) The same per +10 pp canopy. (d) Model-estimated LST decrease in the model-targeted 200 ha scenario with neighbourhood canopy recomputed (spill-over). (b) and (d) share a colour scale.](figures/fig06_cooling_potential.png)

## 5.5 Planting strategy comparison (RQ3)

Population-weighted cooling benefit (person-°C; Figure 7):

| Strategy | 50 ha | 100 ha | 200 ha | 400 ha |
|---|---:|---:|---:|---:|
| Population × Heat | **221,819** | **402,109** | **695,368** | 1,189,385 |
| Population-first | 216,974 | 388,973 | 688,758 | **1,195,645** |
| Model-targeted | 185,057 | 358,116 | 662,043 | 1,161,000 |
| HVI-first | 68,229 | 126,844 | 268,461 | 551,255 |
| Hottest-first | 45,525 | 89,809 | 206,475 | 518,318 |
| Cooling-only | 48,017 | 77,322 | 127,763 | 230,950 |
| Canopy-gap-first | 28,655 | 58,801 | 112,520 | 160,797 |
| Random, mean (5–95 %) | 41,059 | 82,099 | 164,530 (156k–173k) | 331,793 |

- **The population-based strategies lead.** Population × Heat is highest at 50–200 ha and Population-first at 400 ha. Model-targeted is 15–17 % lower than both at 50 ha and 2–5 % lower at 200–400 ha. H4 is **not supported**.
- **All three leading strategies beat the simple heat, vulnerability and canopy rules.** At 200 ha, model-targeted gives 2.5 times HVI-first, 3.2 times Hottest-first and 5.9 times Canopy-gap-first, and exceeds the random 95th percentile. H3 is **supported** at every budget.
- **Cooling potential alone performs poorly.** Cooling-only falls below random at 200 ha.

![**Figure 7. Planting strategy comparison.** (a) Benefit against additional canopy area budget for eight strategies; grey band = random 5th–95th percentile. (b) Benefit at 200 ha. (c) Model-targeted ÷ each population-based strategy. (d) Benefit at 200 ha under planting caps 0.1, 0.2 and 0.3.](figures/fig07_siting_strategies.png)

## 5.6 Recommended planting locations (RQ3)

Because Population × Heat gives the highest benefit at the main 200 ha budget, it is used here as the main recommendation (Figure 8).

**Where.** Population × Heat places 200 ha of canopy in 1,005 cells across 58 neighbourhoods (124 census tracts). Its benefit is concentrated in a few places: the ten neighbourhoods below receive 56 % of the benefit and 54 % of the added canopy.

| Rank | Neighbourhood | Added canopy (ha) | Cells | Benefit (person-°C) | Share of benefit |
|---:|---|---:|---:|---:|---:|
| 1 | Lower Moyamensing | 15.8 | 79 | 67,352 | 9.7 % |
| 2 | Cobbs Creek | 17.0 | 85 | 57,234 | 8.2 % |
| 3 | Upper Kensington | 16.4 | 82 | 56,641 | 8.1 % |
| 4 | Whitman | 7.6 | 38 | 37,201 | 5.3 % |
| 5 | Rittenhouse | 8.9 | 45 | 36,922 | 5.3 % |
| 6 | Hunting Park | 10.0 | 50 | 34,132 | 4.9 % |
| 7 | West Passyunk | 10.0 | 50 | 31,130 | 4.5 % |
| 8 | Olney | 7.6 | 38 | 24,903 | 3.6 % |
| 9 | East Passyunk | 7.2 | 36 | 23,986 | 3.4 % |
| 10 | Haddington | 6.6 | 33 | 23,235 | 3.3 % |

**Why these areas.** Compared with the average analysed cell, the selected cells are:

- more populated (159 vs 45 residents per ha);
- hotter (mean LST 44.0 vs 39.7 °C in 2021–24);
- lower in canopy (6.2 % vs 19.5 %).

Hottest-first, by contrast, selects even hotter cells (46.5 °C) with few residents (48 per ha), so its benefit is less than a third as large. About 78 % of the Population × Heat benefit falls inside the selected cells; the rest is spill-over into neighbouring cells.

![**Figure 8. Recommended planting locations: Population × Heat, 200 ha.** (a) Selected cells coloured by added canopy, over residents per hectare; numbered outlines = the ten neighbourhoods with the largest benefit. (b) Model-estimated LST decrease including spill-over. (c) Benefit of the ten neighbourhoods; labels = added canopy. Neighbourhood boundaries: OpenDataPhilly. Preliminary planning recommendations, not field-verified sites.](figures/fig08_recommended_locations.png)

**Agreement among the leading strategies (Figure 9).**

- **Overlap.** The three leading strategies select partly different cells. Jaccard similarity is 0.46 between Population × Heat and Population-first, 0.40 between Population × Heat and Model-targeted, and 0.32 between Population-first and Model-targeted.
- **Shared cells.** 430 cells are chosen by all three. The largest numbers are in Lower Moyamensing (47), Upper Kensington (37), Rittenhouse (33), Hunting Park (31), West Passyunk (27) and Whitman (27). They are the most robust candidates for site assessment, because they do not depend on which of the three rules is used. This does not prove that they give the highest benefit.
- **Same neighbourhoods.** Lower Moyamensing, Upper Kensington, Whitman and Rittenhouse are among the top five neighbourhoods by benefit under all three strategies.

![**Figure 9. Spatial results of the three leading strategies at 200 ha.** (a–c) Cells selected by Population × Heat, Population-first and Model-targeted, with their benefit. (d) Number of these strategies selecting each cell.](figures/fig09_leading_strategies.png)

## 5.7 Sensitivity and robustness

- **Strategy ranking.** The order of the top five strategies is unchanged under planting caps 0.1, 0.2 and 0.3 (Figure 7d) and under three further tie-break seeds. H4 fails in all 19 variations of the main evaluation.
- **Exception.** Re-evaluated with the unconstrained model, model-targeted is 0.6 % above Population-first but still below Population × Heat.
- **Selected cells.** The selected cells are less stable than the ranking: each strategy's cells at cap 0.1 overlap its cap-0.2 cells with Jaccard 0.39–0.51.
- **Tie order.** Only Canopy-gap-first is sensitive to tie order (200 ha: 110,763–114,230 person-°C).
- **Magnitude.** The illustrative E3-scaled scenario (× 0.551) lowers all benefits proportionally and leaves the ranking unchanged.


# 6. Discussion

**Prediction accuracy is not intervention credibility.** The LightGBM model predicts where it is hot with good accuracy. Its estimate of how much cooling *added* canopy brings is a different matter. History agrees with its direction but supports only about half its magnitude, and the direction is partly built in by the monotone constraint. Accurate prediction is necessary for scenario analysis, but it does not validate the scenarios.

**Population distribution drives the benefit.** The benefit metric multiplies residents by cooling. Among candidate cells, residents vary more than estimated cooling does: the coefficient of variation is 1.07 for residents per hectare (10th–90th percentile 0–117) against 0.65 for local cooling potential (0.18–1.04 °C). Strategies that ignore population (Hottest-first, Canopy-gap-first, Cooling-only) spend canopy where few people live.

**Why the model-targeted strategy did not beat the population-based ones.** It uses the same population term, so the comparison isolates its cooling term. Two reasons stand out:

1. **The ranking ignores clustering.** The local approximation assumes neighbouring canopy is fixed, but the evaluation rewards clusters, because neighbourhood canopy is the model's strongest canopy feature. Population-first happens to select larger contiguous clusters; its treated cells reach a higher mean model-estimated cooling (3.20 vs 2.89 °C at 200 ha). The gap narrows as budgets grow.
2. **The cooling term adds little.** Differences in local cooling between populated cells are small compared with differences in population.

A cluster-aware optimiser might do better. This study did not change the registered method after seeing the results.

**Local cooling potential is not city-wide benefit.** The cells with the largest local cooling potential are often hot, low-canopy industrial or edge areas with few residents. Cooling-only selects such cells and falls below random siting. A planning metric must state *whose* cooling counts.

**Why might the model overestimate cooling?** The design cannot separate these explanations:

- **Cross-sectional confounding.** Leafy and non-leafy places also differ in housing age, soil moisture and surface materials.
- **Young trees.** New canopy is young and sparse, while canopy loss removes mature trees.
- **Sensors.** Landsat 5 and Landsat 8 thermal sensors differ.
- **Mixed pixels.** Thermal pixels larger than 100 m blur local contrasts.

The benefits should therefore be read as upper-leaning scenario values. Because the ranking does not depend on the scale factor, the strategy comparison is more reliable than the absolute numbers.

**Planning use.** The results support three practical steps:

1. **Start with a transparent population-based rule.** Population × Heat needs no predictive model, is easy to explain, and gave the highest benefit at 200 ha.
2. **Use the model to check scenarios.** Estimate cooling and spill-over, compare options on one scale, and report magnitudes as uncertain ranges.
3. **Prioritize robust areas for field assessment.** The 430 cells chosen by all three leading strategies, and the neighbourhoods that rank high under all of them, should be assessed first.

Before any planting, field checks are needed: sidewalk and street width, underground and overhead utilities, soil and drainage, land ownership, maintenance capacity and residents' views.

# 7. Limitations

1. **Non-causal design.** The model learns spatial associations; scenario outputs are model predictions, not effects of planting. The historical comparison tests plausibility only.
2. **LST is not air temperature or human heat exposure.** Satellite LST is surface skin temperature at the late-morning Landsat overpass (Voogt & Oke, 2003). Person-°C is a comparison index, not a health outcome.
3. **Temporal mismatch.** Canopy point years (2008, 2018, 2025), LST windows (2007–11, 2016–20, 2021–24), ACS 2018–22 and present-day buildings do not align exactly.
4. **Overlap between validation and training.** The period-A end of the historical comparison is the model's training target, and sign agreement is guaranteed by the monotone constraint. Out-of-fold estimates reduce but do not remove this.
5. **Population allocation.** Residents are spread by building area, including non-residential buildings, and only night-time residents are counted.
6. **Simplified planting capacity.** Capacity ignores roads, sidewalks, utilities, soil, ownership and cost; the 20 pp cap changes about half of the selected cells.
7. **Heuristic siting.** Greedy ranking does not guarantee a globally optimal allocation and ignores clustering when ranking.
8. **Tree growth and feasibility.** Benefits assume mature canopy, which takes decades; some trees die. Recommended cells are not field-verified.
9. **Spatial transfer.** Spatial cross-validation tests interpolation within Philadelphia, not transfer to other cities.

# 8. Conclusion

**Where should Philadelphia plant trees?** Within the limits of a model-based scenario analysis, additional canopy should go where many residents live in hot, low-canopy neighbourhoods. At 200 ha, Population × Heat gave the highest benefit. Its leading areas are Lower Moyamensing, Cobbs Creek, Upper Kensington, Whitman, Rittenhouse and Hunting Park; Lower Moyamensing, Upper Kensington, Whitman and Rittenhouse rank highly under all three leading strategies. These are preliminary planning recommendations for field assessment, not a verified planting plan.

**Answers to the research questions.**

- **RQ1.** Urban environmental features predict summer relative LST well in unseen areas (LightGBM spatial-CV R² 0.862, RMSE 1.66 °C).
- **RQ2.** Additional canopy is estimated to cool surfaces by 0.652 °C per +10 pp. This points the same way as 2008–2018 history but is about 1.8 times the historical association, so the estimates are partly consistent and should be treated as upper-leaning.
- **RQ3.** Under a fixed additional canopy area budget, the population-based strategies give the highest population-weighted cooling benefit. The model-targeted strategy is close behind (2–17 % lower) and far ahead of heat-, HVI- and canopy-gap rules.

**Future research.**

- Air-temperature and night-time measurements.
- Records of actual tree plantings for quasi-experimental validation.
- Cluster-aware allocation.
- Parcel-level feasibility screening.
- Uncertainty maps.
- Consideration of the cooling needs of different population groups.

# References

**Literature** (verified against the publisher, PubMed or the journal record in December 2026)

- Bowler, D. E., Buyung-Ali, L., Knight, T. M., & Pullin, A. S. (2010). Urban greening to cool towns and cities: A systematic review of the empirical evidence. *Landscape and Urban Planning*, 97(3), 147–155. https://doi.org/10.1016/j.landurbplan.2010.05.006
- Hoffman, J. S., Shandas, V., & Pendleton, N. (2020). The effects of historical housing policies on resident exposure to intra-urban heat: A study of 108 US urban areas. *Climate*, 8(1), 12. https://doi.org/10.3390/cli8010012
- Hsu, A., Sheriff, G., Chakraborty, T., & Manya, D. (2021). Disproportionate exposure to urban heat island intensity across major US cities. *Nature Communications*, 12, 2721. https://doi.org/10.1038/s41467-021-22799-5
- Iungman, T., Cirach, M., Marando, F., et al. (2023). Cooling cities through urban green infrastructure: A health impact assessment of European cities. *The Lancet*, 401(10376), 577–589. https://doi.org/10.1016/S0140-6736(22)02585-5
- Ke, G., Meng, Q., Finley, T., Wang, T., Chen, W., Ma, W., Ye, Q., & Liu, T.-Y. (2017). LightGBM: A highly efficient gradient boosting decision tree. *Advances in Neural Information Processing Systems*, 30, 3146–3154.
- Lundberg, S. M., & Lee, S.-I. (2017). A unified approach to interpreting model predictions. *Advances in Neural Information Processing Systems*, 30, 4765–4774.
- Lundberg, S. M., Erion, G., Chen, H., et al. (2020). From local explanations to global understanding with explainable AI for trees. *Nature Machine Intelligence*, 2(1), 56–67. https://doi.org/10.1038/s42256-019-0138-9
- McDonald, R. I., Biswas, T., Sachar, C., et al. (2021). The tree cover and temperature disparity in US urbanized areas: Quantifying the association with income across 5,723 communities. *PLoS ONE*, 16(4), e0249715. https://doi.org/10.1371/journal.pone.0249715
- Pedregosa, F., Varoquaux, G., Gramfort, A., et al. (2011). Scikit-learn: Machine learning in Python. *Journal of Machine Learning Research*, 12, 2825–2830.
- Ploton, P., Mortier, F., Réjou-Méchain, M., et al. (2020). Spatial validation reveals poor predictive performance of large-scale ecological mapping models. *Nature Communications*, 11, 4540. https://doi.org/10.1038/s41467-020-18321-y
- Roberts, D. R., Bahn, V., Ciuti, S., et al. (2017). Cross-validation strategies for data with temporal, spatial, hierarchical, or phylogenetic structure. *Ecography*, 40(8), 913–929. https://doi.org/10.1111/ecog.02881
- Ronneberger, O., Fischer, P., & Brox, T. (2015). U-Net: Convolutional networks for biomedical image segmentation. In *Medical Image Computing and Computer-Assisted Intervention – MICCAI 2015*, LNCS 9351, 234–241. https://doi.org/10.1007/978-3-319-24574-4_28
- Voogt, J. A., & Oke, T. R. (2003). Thermal remote sensing of urban climates. *Remote Sensing of Environment*, 86(3), 370–384. https://doi.org/10.1016/S0034-4257(03)00079-8
- Ziter, C. D., Pedersen, E. J., Kucharik, C. J., & Turner, M. G. (2019). Scale-dependent interactions between tree canopy cover and impervious surfaces reduce daytime urban heat during summer. *Proceedings of the National Academy of Sciences*, 116(15), 7575–7580. https://doi.org/10.1073/pnas.1817561116

**Data sources and documentation**

- City of Philadelphia (2019). *Tree Canopy Assessment Report* (2008–2018). https://www.phila.gov/media/20200210173518/Tree-Canopy-Assessment-Report-12-03-19.pdf
- City of Philadelphia, Philadelphia Parks & Recreation. *PPR Tree Canopy: 2008–2018 Tree Canopy Change* (University of Vermont Spatial Analysis Laboratory). OpenDataPhilly. https://opendataphilly.org/datasets/ppr-tree-canopy/
- City of Philadelphia. *Heat Vulnerability by Census Tract*. OpenDataPhilly. https://opendataphilly.org/datasets/heat-vulnerability-by-census-tract/
- OpenDataPhilly. *open-geo-data*: Philadelphia neighborhoods (GeoJSON). https://github.com/opendataphilly/open-geo-data (retrieved 1 December 2026)
- Earth Resources Observation and Science (EROS) Center (2020). *Landsat 8-9 OLI/TIRS Level-2, Collection 2* [dataset]. U.S. Geological Survey. https://doi.org/10.5066/P9OGBGM6
- Earth Resources Observation and Science (EROS) Center (2020). *Landsat 4-5 TM Level-2, Collection 2* [dataset]. U.S. Geological Survey. https://doi.org/10.5066/P9IAXOVV
- Microsoft Planetary Computer, STAC API (Landsat C2 L2, NAIP, Copernicus DEM GLO-30). https://planetarycomputer.microsoft.com/api/stac/v1
- Overture Maps Foundation. *Buildings* theme (release current on 30 November 2026). https://overturemaps.org
- U.S. Census Bureau. *American Community Survey 2018–2022 5-year estimates*, Census Data API; *2022 Cartographic Boundary File, census tracts (cb_2022_42_tract_500k)*.

**Software.** Python 3.11.18, LightGBM 4.7.0, PyTorch 2.6.0, scikit-learn, SHAP, GeoPandas, rasterio, odc-stac. Exact versions: `outputs/final/manifest.json`.

# Appendix

## A. Temperature model comparison

All models use 5-fold spatial cross-validation with 1 km blocks; target = period-A relative LST (°C).

| Model | Spatial R² | Spatial RMSE (°C) | Random-CV R² |
|---|---:|---:|---:|
| Linear, NDVI only | 0.701 | 2.44 | 0.703 |
| Linear, feature set M | 0.801 | 1.99 | 0.805 |
| Random forest, M | 0.859 | 1.68 | 0.880 |
| **LightGBM, M (used, monotone in canopy)** | **0.862** | **1.66** | 0.878 |
| LightGBM, M + NDVI and NDBI | 0.902 | 1.40 | 0.913 |

Random forest and LightGBM perform almost equally. Adding NDVI and NDBI raises accuracy, but these features change with canopy and cannot be held fixed in a scenario, so that model serves only as an accuracy reference. LightGBM settings: 600 trees, learning rate 0.03, 31 leaves, chosen by spatial CV.

![**Figure A1. Temperature model comparison and robustness.** (a) Spatial-CV and random-CV R² for five models with spatial RMSE. (b) Out-of-fold predictions of the scenario model. (c) Residuals. (d) R² under larger blocks, nested CV and without the monotone constraint.](figures/figA1_lst_model_comparison.png)

## B. SHAP model interpretation

Building cover within 300 m (mean |SHAP| 1.59 °C) and canopy within 300 m (1.41 °C) contribute most, followed by canopy in the cell (0.46 °C), canopy within 700 m (0.43 °C) and elevation (0.35 °C). The model associates more neighbourhood canopy with lower relative LST, most steeply at low canopy. These are associations learned by the model; canopy and building cover are correlated, so their SHAP credit is shared in a model-dependent way.

![**Figure A2. SHAP explanation of the LightGBM model.** (a) Mean absolute SHAP per feature. (b–e) SHAP value against feature value for four features (5,000 sampled cells).](figures/figA2_shap.png)

## C. Additional robustness results

| Check | Result |
|---|---|
| 200 m grid | historical slope −0.50, model −0.96 per +10 pp; same direction and ratio |
| Period transfer A → C (2025 canopy) | R² 0.882, RMSE 1.52 °C |
| Planting cap 0.1 / 0.2 / 0.3, 200 ha | Population × Heat 630,651 / 695,368 / 716,467; Population-first 623,245 / 688,758 / 713,782; Model-targeted 563,552 / 662,043 / 671,418 |
| Tie-break seeds 44–46 | only Canopy-gap-first changes (110,763–114,230 at 200 ha) |
| Unconstrained evaluation model, 200 ha | Model-targeted +0.6 % vs Population-first, below Population × Heat |
| E3-scaled scenario (× 0.551, illustrative) | all benefits scaled; ranking unchanged |

## D. Archived exploratory analysis: group-targeted siting

*Archived under amendment A3 (1 December 2026). This analysis was run as registered extension E7/H5 (amendment A1). It is no longer part of the main study and is reported here only for completeness.* The model-targeted strategy was re-run with the population term restricted to residents aged 65+ (ACS B01001) or residents below the poverty line (ACS B17001). At 200 ha, the 65+ variant raised benefit for residents 65+ by 27.2 % and lowered the all-resident benefit by 13.6 %. The poverty variant raised the poverty group's benefit by 32.6 % and lowered the total by 14.1 %. H5 was supported at every budget. Code and tables remain in the repository (`table_equity_strategies.csv`, `table_hypotheses_ext.csv`).

![**Figure A3 (archived). Group-targeted variants of the model-targeted strategy, 200 ha.**](figures/figA3_archived_equity.png)

## E. Model-targeted allocation by census tract

![**Figure A4. Model-targeted 200 ha allocation.** (a) Cells coloured by agreement with the two population-based strategies. (b) Ten census tracts receiving the most canopy, with benefit and HVI. Earlier report version's main recommendation map, kept for reference.](figures/figA4_model_targeted_tracts.png)

## F. Run history and protocol amendments

| Version | Date | Contents | Status |
|---|---|---|---|
| Run 1 | 2026-11-30 | original E0–E5: U-Net, LST models, historical validation, 4 rules + random | kept in `outputs/` |
| Amendment A1 / run 2b | 2026-12-01 | budget-exact allocation; Population-first, Cooling-only, Population × Heat (H4); group-targeted variants (H5) | `outputs/run2/` |
| Amendment A2 / run 3 | 2026-12-01 | terminology; robustness checks | **final results**, `outputs/final/` |
| Amendment A3 | 2026-12-01 | scope revision: three RQs, equity archived, recommendation maps from saved run-3 allocations; no model retrained | this report |
