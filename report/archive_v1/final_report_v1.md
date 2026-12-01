---
title: "Counterfactual Cooling: A Model-Based Scenario Analysis of Where Additional Tree Canopy Could Lower Land Surface Temperature for Philadelphia Residents"
subtitle: "AI for Urban Sustainability, University of Pennsylvania · Final Project Report"
author: "Manching220"
date: "December 2026"
---

**Code, data provenance and all results:** <https://github.com/Manching220/counterfactual-cooling> (final research version: commit `b881a2d`, outputs in `outputs/final/`; frozen record in `docs/FINAL_VERSION.md`).

# Abstract

Tree-planting programmes must decide where new canopy goes. Heat maps show where surfaces are hot now; they do not show where added canopy would lower temperatures for the most people. This project builds a scenario-analysis pipeline for Philadelphia that asks that question.

**Methods.** The pipeline has four parts:

- A U-Net maps present-day (2025) canopy from 2 m NAIP imagery. Its test IoU is 0.699, against 0.528 for an NDVI threshold.
- A LightGBM model predicts summer land surface temperature (LST) at 100 m from nine physical features. The model is constrained to be non-increasing in canopy. Its spatial cross-validated R² is 0.862, against 0.701 for an NDVI-only linear model.
- Model-estimated cooling is compared with 2008–2018 canopy change (historical observational validation).
- Eight siting strategies and two equity-oriented variants are compared under additional canopy area budgets of 50–400 ha. They are scored by a population-weighted land surface cooling benefit in person-°C.

**Results.**

- **The model overstates historical cooling.** It estimates −0.652 °C per +10 percentage points (pp) of canopy [95 % CI −0.689, −0.613]. The historical slope is −0.359 °C [−0.420, −0.218]. The ratio, 0.52–0.59, holds under every robustness check.
- **The AI ranking does not beat simple population rules.** Model-targeted siting yields 2.5–5.9 times the benefit of heat-, HVI- or canopy-gap-based rules at 200 ha. But ranking by residents alone, or by residents × present heat, does better: 689k and 695k person-°C, against 662k for model-targeted. This holds at every budget, planting cap and tie-breaking order tested, so the pre-registered hypothesis that the AI ranking adds value beyond population (H4) is not supported.
- **Equity has a price.** Targeting residents aged 65+ or residents below poverty raises the target group's benefit by 19–58 % and lowers the all-resident benefit by 5–14 %.

**Implications.** For heat-adaptive tree planting in Philadelphia, *where people live* drives most of the estimated benefit. Predictive models are most useful as a check on cooling magnitude and as a way to make equity trade-offs explicit. They are not a better ranking device in this design, and the study does not identify causal cooling effects.

# 1. Introduction

**Heat risk is unevenly distributed.** Extreme heat is a leading weather-related health risk in US cities. Within a city, exposure varies strongly with land cover: impervious surfaces store and re-emit heat, while vegetation shades surfaces and cools them through evapotranspiration. Tree canopy is among the most studied heat-adaptation measures:

- A systematic review found that urban green areas tend to be cooler than non-green areas. It also concluded that the evidence was too limited to say how best to design greening interventions (Bowler et al., 2010).
- Field measurements show that canopy cooling is non-linear and scale-dependent. It is strongest at the scale of a city block and when canopy is plentiful (Ziter et al., 2019).
- Health-impact modelling for 93 European cities estimated that raising tree cover to 30 % would lower city temperatures by a mean of 0.4 °C, and prevent premature deaths attributable to urban heat islands (Iungman et al., 2023).

**The burden also falls unequally on people.** Across the largest US urbanised areas, people of colour and people below the poverty line tend to live in census tracts with stronger surface urban heat islands (Hsu et al., 2021). In 92 % of large US urbanised areas, low-income blocks have less tree cover than high-income blocks and are hotter in summer (McDonald et al., 2021). Historically redlined neighbourhoods are hotter today (Hoffman et al., 2020). Philadelphia has its own Heat Vulnerability Index (HVI), developed by the Department of Public Health and the Office of Sustainability. The City's 2018 Tree Canopy Assessment reported that canopy declined between 2008 and 2018.

**Why simple rules may not suffice.** Planting programmes often target the hottest places, the places with the least canopy, or the most heat-vulnerable tracts. These rules are transparent, but each answers only part of the decision.

- A hot industrial site may have few residents.
- A canopy gap may sit where added trees cool little, because buildings dominate the neighbourhood.
- An index such as the HVI is fixed at the tract level and says nothing about how much a given hectare of canopy would cool.

**The approach taken here.** A model of how canopy relates to temperature can, in principle, combine these considerations by estimating *how much cooling a given amount of added canopy might produce, and for how many people*. Such estimates are counterfactual: they describe a scenario that has not happened. They must therefore be checked against historical observations as far as the data allow, and must not be read as proof of causal cooling.

This project develops such a pipeline for Philadelphia. It treats the planting question as a **hypothetical intervention scenario analysis based on a predictive model**, and it keeps three claims apart:

- **predictive accuracy:** can the model predict LST in places it has not seen?
- **scenario plausibility:** are model-estimated changes in line with historical observations?
- **causal identification:** does added canopy cause the cooling? This design does not establish causation.

# 2. Research Questions and Contributions

The original research questions and hypotheses were registered in `docs/EXPERIMENT_PROTOCOL.md` before any model output existed (run 1). After run 1, two hypotheses were added as a registered extension (amendment A1, run 2b). A scientific-rigour review added robustness checks only (amendment A2, run 3 = final version). Results from A1 and A2 are reported as such: they were designed after the original results were known.

| | Question | Hypothesis and decision rule | Origin |
|---|---|---|---|
| RQ1 | Can physical properties predict summer LST at 100 m in unseen places? | **H1:** LightGBM on manipulable features has lower spatial-CV RMSE than an NDVI-only linear model | original |
| RQ2 | Is model-estimated cooling per unit canopy consistent with historical 2008–2018 changes? | **H2:** same sign and overlapping 95 % block-bootstrap CIs → *consistent*; same sign, non-overlapping → *partly consistent*; otherwise *inconsistent* | original |
| RQ3 | Under a fixed additional canopy area budget, does model-targeted siting beat heat, HVI, canopy-gap and random siting? | **H3:** model-targeted exceeds every rule and the random 95th percentile | original |
| RQ4 | Does the AI cooling estimate add value beyond population? | **H4:** model-targeted exceeds both Population-first and Population × heat | extension A1 |
| RQ5 | Is there an efficiency–equity trade-off? | **H5:** a group-targeted variant gains > 5 % for its group while losing > 5 % for all residents | extension A1 |

The project makes four contributions:

1. A reproducible, pre-registered pipeline that links deep-learning canopy mapping, interpretable LST modelling, historical validation and budgeted siting, with SHA-256 manifests for every run.
2. A **strategy decomposition**. Model-targeted siting is a product of a population term and a cooling term; comparing it against strategies that use each term alone shows where its benefit comes from.
3. An honest **magnitude check**. The model's cooling slope is tested against historical change, and the gap is reported rather than tuned away.
4. Explicit **equity trade-offs** under the same budget and metric.

# 3. Study Area and Data

The study area is the City and County of Philadelphia: the union of 408 census tracts with land area, 369.4 km² (Figure 1). All layers are aligned to a 100 m grid in UTM zone 18N (EPSG:32618; 301 × 278 cells) and a 2 m grid with the same origin. A cell is analysed if it lies in the city, has valid relative LST in periods A and B, and is less than 50 % water: 35,230 cells. All data are public; they were downloaded on 30 November 2026 and their hashes are recorded in `outputs/final/manifest.json`.

| Layer | Source and version | Resolution | Processing | Role |
|---|---|---|---|---|
| Land surface temperature, NDVI, NDBI, MNDWI | USGS Landsat Collection 2 Level-2 via Microsoft Planetary Computer; June–August | 30 m (thermal acquired at 100–120 m) | QA mask; scenes kept if ≥ 70 % of city land is clear. Periods: B 2007–11 (Landsat 5 TM, 11 of 16 scenes), A 2016–20 (Landsat 8, 12 of 17), C 2021–24 (Landsat 8/9, 13 of 23). ST = DN × 0.00341802 + 149.0 K. Relative LST = pixel − scene city median; per-pixel median composite; averaged to 100 m | target (A), validation (A − B), present day (C) |
| Tree canopy 2008 / 2018 | City of Philadelphia PPR, 2008–2018 Tree Canopy Change (University of Vermont Spatial Analysis Laboratory, OpenDataPhilly) | vector → 2 m | 2008 = no change + loss; 2018 = no change + gain; cell fractions | features, U-Net labels, historical validation |
| Aerial imagery | USDA NAIP via Planetary Computer; 2017 (training) and 2025 (present) | 0.6 m → 2 m | R, G, B, NIR mosaic | U-Net input |
| Buildings | Overture Maps buildings (548,292 footprints, 98 % with height) | vector → 2 m | footprint fraction; height or 3.5 m × floors | features, population weights |
| Elevation | Copernicus DEM GLO-30 | 30 m | averaged to 100 m | feature |
| Population | US Census Bureau ACS 2018–2022 5-year via the Census API: B01003 (total), B01001 (65+), B17001 (below 100 % of poverty line) | tract | spread to cells by building footprint area (dasymetric); poverty = tract rate × mapped residents | beneficiaries |
| Heat Vulnerability Index | City of Philadelphia, Heat Vulnerability by Census Tract (`hvi_score`, 2019) | tract | rasterised to 100 m | comparison strategy |
| Boundary | US Census 2022 cartographic boundary file (`cb_2022_42_tract_500k`) | vector | union of tracts | study area |

The mapped population totals 1,593,208 residents, including 223,219 residents aged 65+ and an estimated 366,508 residents below the poverty line.

**Temporal and spatial limitations of the data.**

- **Canopy timing.** Canopy layers are point years (2008, 2018) inside five-year LST windows.
- **Buildings.** Footprints are present-day and are used for both historical periods.
- **Population.** ACS estimates are 5-year averages for 2018–2022, a different period from the present-day canopy (2025) and LST (2021–24).
- **Thermal resolution.** Landsat thermal bands are coarser than 100 m, so LST at a 100 m cell partly reflects its surroundings.

![**Figure 1. Study area and the existing heat environment.** (a) Present-day summer LST (median of 13 clear Landsat 8/9 scenes, June–August 2021–24; colour clipped at 32–46 °C). (b) Canopy fraction in 2025 from the calibrated U-Net. (c–e) Residents, residents 65+ and residents below the poverty line per hectare (ACS 2018–22, dasymetric by building area). (f) City HVI by census tract. 100 m cells; grey = in city but not analysed or no residents.](../figures/archive_v1/fig01_study_area.png)

# 4. Methodology

Figure 2 summarises the pipeline. Each step exists to answer a specific question; the reason is stated with each.

![**Figure 2. Analysis workflow.** Public data (left) feed two AI models: a U-Net for present-day canopy and a LightGBM model of LST. The models are evaluated by spatial cross-validation, historical observations and sensitivity analyses, and drive budgeted canopy scenarios and siting strategies. E1–E7 and A2.x refer to experiments in the registered protocol.](../figures/archive_v1/fig02_workflow.png)

**4.1 Remote-sensing preparation.** For each scene, LST is converted to °C and expressed *relative to that scene's city-wide median*. This removes day-to-day weather and most of the absolute offset between Landsat 5 and Landsat 8. The composite for each period is the per-pixel median. Relative LST is the modelling target because the planning question concerns *where* it is hotter or cooler, not how hot a particular day was.

**4.2 U-Net canopy segmentation (E1).** The City's canopy layer ends in 2018, but recommendations need present-day canopy. A four-level U-Net (Ronneberger et al., 2015) with 4 input bands was trained on 256 × 256 NAIP 2017 tiles (2 m), with the City 2018 canopy as labels.

- **Split.** Tiles were grouped into 4 km blocks and the blocks split 70/15/15 into training, validation and test sets (927 / 199 / 196 tiles), so no block contributes to more than one set.
- **Baseline.** An NDVI threshold tuned on validation tiles.
- **Metrics.** IoU, F1, precision and recall on test tiles.
- **Present-day canopy.** U-Net cell fractions were calibrated to the City layer with isotonic regression on validation cells and checked on test cells. The calibrated model was then applied to NAIP 2025.

**4.3 Environmental features.** The scenario model may use only features that a planting intervention changes, or that stay fixed. This feature set, M, has nine features:

- canopy fraction in the cell, and within 300 m and 700 m windows;
- building cover in the cell and within 300 m, and building height;
- water fraction and distance to water;
- elevation.

The neighbourhood windows let added canopy cool surrounding cells ("spill-over"), consistent with the block-scale cooling reported by Ziter et al. (2019). A second set, S, adds Landsat NDVI and NDBI. These co-vary with canopy and cannot be held fixed in a scenario, so S is reported only as an accuracy ceiling.

**4.4 LST prediction (E2).** Five models were compared: NDVI-only linear regression, linear regression on M, random forest on M, LightGBM on M, and LightGBM on S (Ke et al., 2017; Pedregosa et al., 2011). The scenario model is LightGBM on M with a **monotone constraint**: predicted LST can only stay level or fall as any of the three canopy features increases. This encodes the physical prior that added canopy does not warm a surface. As discussed in Section 5.3, it also means the model cannot disagree with history about the *direction* of change.

**4.5 Spatial cross-validation.** Neighbouring cells are spatially autocorrelated, so random cross-validation overstates predictive skill (Roberts et al., 2017; Ploton et al., 2020). The primary score is therefore 5-fold GroupKFold with 1 km blocks. Amendment A2.1 added three checks:

- 2 km and 4 km blocks, because the 700 m context window can carry information across 1 km block edges;
- nested CV, in which the hyperparameter grid is chosen inside each outer training fold;
- a model without the monotone constraint, as a diagnostic only.

Metrics are R², RMSE and MAE of relative LST (°C).

**4.6 SHAP interpretation.** TreeSHAP values (Lundberg & Lee, 2017; Lundberg et al., 2020) were computed for 5,000 randomly sampled cells. They describe how the *model* uses each feature. They are not causal effects, and correlated features (canopy and building cover) share credit in ways that depend on the model.

**4.7 Historical observational validation (E3).** If the model's canopy–LST relationship transfers over time, cells that gained canopy between 2008 and 2018 should have cooled relative to the city by roughly the amount the model estimates.

- **Observed change:** relative LST in period A minus period B.
- **Model-estimated change:** the prediction with 2018 canopy features minus the prediction with 2008 canopy features, with everything else held at 2018 values.

Slopes per +10 pp canopy come from OLS. The observed regression also includes ΔNDBI as a control for building change:

$$\Delta\mathrm{LST}^{\mathrm{obs}}_i = \alpha + \beta_{\mathrm{obs}}\,\Delta C_i + \gamma\,\Delta\mathrm{NDBI}_i + \varepsilon_i, \qquad \Delta\mathrm{LST}^{\mathrm{model}}_i = \alpha' + \beta_{\mathrm{model}}\,\Delta C_i + \varepsilon'_i .$$

Confidence intervals come from a 1 km block bootstrap with 1,000 draws. Cells with less than 1 pp of canopy change form a **negative control**: their mean observed change should be near zero. Amendment A2.2 added four checks:

- slopes from out-of-fold models;
- the monotone-free model;
- 2 km and 4 km bootstrap blocks;
- means for gain and loss cells, net of the control.

This comparison tests *scenario plausibility*, not causation: canopy change was not randomly assigned.

**4.8 Hypothetical canopy-expansion scenarios.** Each treated 1 ha cell may receive additional canopy up to its plantable capacity:

$$a_i \le \min\bigl(0.20,\; 1 - C_i - B_i - W_i\bigr),$$

where $C_i$, $B_i$ and $W_i$ are the 2025 canopy, building and water fractions. The cap of 0.20 is a declared scenario parameter: an ambitious but plausible long-term street- and yard-tree programme. It is not an estimate of what can be planted. The **additional canopy area budget** $\sum_i a_i \times 1\,\mathrm{ha}$ is 50, 100, 200 or 400 ha. It represents hypothetical long-term canopy growth, not money and not area that could be planted at once.

The model-estimated LST change is evaluated with the *full* model: the 300 m and 700 m context features are recomputed from the new canopy, so cooling spills into neighbouring cells. The project metric is the **population-weighted land surface cooling benefit**:

$$\mathcal{B}_g = \sum_i P_{g,i}\;\max\bigl(0,\,-\Delta\widehat{\mathrm{LST}}_i\bigr)\quad[\text{person-}^\circ\mathrm{C}],$$

where $P_{g,i}$ is the estimated number of residents of group $g$ (all, 65+, below poverty) in cell $i$. Because the model is monotone in canopy, $\Delta\widehat{\mathrm{LST}}_i \le 0$, so the max only guards against rounding. Per-capita cooling is $\mathcal{B}_g$ divided by the group's city total.

$\mathcal{B}$ is a scenario-comparison index:

- LST is not air temperature, and neither is the heat people feel (Voogt & Oke, 2003);
- the resident counts are themselves estimates.

**4.9 Budget-constrained heuristic siting.** Each strategy ranks the candidate cells (plantable capacity > 1 pp; 34,789 cells) and fills them greedily in rank order up to the cap. The last cell receives only the remaining budget, so every scenario adds exactly the budget (amendment A1.1). Ties are broken by a fixed random order (seed 43).

Ranking uses a *local approximation*: the cooling in a cell if only its own canopy changes, with the 300 m and 700 m context held fixed. This keeps ranking cheap. Evaluation always uses the full model. The greedy procedure is a heuristic; it does not guarantee a globally optimal allocation.

**4.10 Strategy comparison (E4, E6).** All strategies share the same candidates, budget, cap, population and evaluation. Model-targeted is by construction a population term × a cooling term. Population-first, Cooling-only and Population × heat isolate its parts.

| Strategy | Ranking score | Uses the AI cooling estimate? |
|---|---|---|
| Random | random order, 5 seeds × 100 draws | no |
| Hottest-first | present-day LST | no |
| HVI-first | City HVI, ties broken by LST | no |
| Canopy-gap-first | lowest canopy | no |
| Population-first | residents in the 3 × 3 neighbourhood | no |
| Cooling-only | local model-estimated cooling per unit canopy | yes |
| Population × heat | residents in 3 × 3 neighbourhood × LST percentile rank | no |
| **Model-targeted** | residents in 3 × 3 neighbourhood × local cooling per unit canopy | yes |

**4.11 Equity-oriented targeting (E7).** Model-targeted was re-run with the population term restricted to residents 65+ or residents below poverty. Every strategy is reported for all three groups. H5 (Section 2) states the trade-off rule.

**4.12 Sensitivity and robustness (E5, A2.3–A2.5).** The checks are:

- a 200 m grid;
- period transfer: the period-A model scored against period-C LST with 2025 canopy;
- planting caps of 0.1, 0.2 and 0.3 for every strategy;
- three further tie-break seeds for every strategy and budget;
- re-evaluation of the 200 ha allocations with the monotone-free model;
- an "E3-scaled" scenario that multiplies benefits by the historical/model slope ratio.

The E3-scaled scenario is an illustration of magnitude uncertainty, not a validated correction. A conclusion is called *robust* if its direction holds in every variant.

**4.13 Reproducibility.** The final version is run 3, executed locally with Python 3.11.18, LightGBM 4.7.0 and PyTorch 2.6.0. Its outputs are identical to run 2b, and its upstream results are identical to run 1. The run 3 manifest hashes 24 cached inputs and 36 outputs. Earlier runs are kept unchanged in the repository.

# 5. Results

All numbers below come from `outputs/final/`. *Observed* refers to Landsat-derived history. *Model-estimated* refers to scenario outputs of the predictive model. No result is a causal estimate.

## 5.1 Canopy segmentation (E1)

On held-out test tiles the U-Net clearly outperforms the NDVI baseline (Figure 3):

| Model (test tiles) | IoU | F1 | Precision | Recall |
|---|---:|---:|---:|---:|
| NDVI > 0.30 (tuned on validation) | 0.528 | 0.691 | 0.763 | 0.632 |
| U-Net | **0.699** | **0.823** | 0.808 | 0.838 |

- **Per tile.** Among the 158 test tiles with 5–60 % labelled canopy, the U-Net's median IoU is 0.596, against 0.407 for NDVI. The U-Net is better on 98.7 % of tiles.
- **Representative examples.** The examples in Figure 3 are chosen by percentile of U-Net IoU, not hand-picked; the 10th-percentile tile shows that sparse, fragmented canopy remains the hardest case.
- **Cell fractions.** Aggregated to 100 m, calibrated U-Net canopy matches the City layer on test blocks with R² 0.968 (MAE 0.028).
- **Present day.** 2025 canopy averages 19.5 % of analysed cells, against 19.8 % for the City 2018 layer on the same cells.

![**Figure 3. U-Net canopy segmentation on held-out test tiles.** Rows are the tiles at the 10th, 50th and 90th percentile of per-tile U-Net IoU among the 158 test tiles with 5–60 % labelled canopy. Columns show NAIP 2017 imagery, the City 2018 canopy label, the NDVI-threshold baseline and the U-Net (probability > 0.5), with per-tile IoU. The right panel shows per-tile IoU for all 158 tiles; black bars are medians. Pooled test IoU: NDVI 0.528, U-Net 0.699.](../figures/archive_v1/fig03_unet_segmentation.png)

## 5.2 LST prediction (RQ1, H1)

Physical features predict relative LST well in unseen 1 km blocks (Figure 4). H1 is **supported**.

- **Model comparison.** LightGBM on M reaches a spatial-CV R² of 0.862 (RMSE 1.66 °C), against 0.701 (RMSE 2.44 °C) for the NDVI-only linear model and 0.801 for a linear model on the same features.
- **Accuracy ceiling.** Adding NDVI and NDBI (set S) raises R² to 0.902, but those features cannot be held fixed in a scenario.
- **Leakage.** Random CV is only modestly higher than spatial CV (0.878 vs 0.862).
- **Robustness.** R² falls only slightly with larger blocks (0.856 at 2 km, 0.847 at 4 km). Nested CV gives the same score (0.862), so selecting hyperparameters on the same folds added no visible optimism. Removing the monotone constraint changes R² by only 0.002 (0.864).
- **Residuals.** Residuals are spatially clustered (Figure 4c), a reminder that the model omits local factors such as roof materials and pavement type.

![**Figure 4. LST prediction performance.** (a) Spatial-CV (1 km blocks) and random-CV R² for five models, with spatial RMSE. (b) Out-of-fold predictions against observations for the scenario model (LightGBM, feature set M; 35,230 cells). (c) Map of out-of-fold residuals. (d) The scenario model's R² under larger blocks, nested CV and without the monotone constraint.](../figures/archive_v1/fig04_lst_prediction.png)

## 5.3 Explainable AI: what the model uses

The two most important features describe the 300 m neighbourhood, not the cell itself (Figure 5): building cover within 300 m (mean |SHAP| 1.59 °C) and canopy within 300 m (1.41 °C). Next come canopy in the cell (0.46 °C), canopy within 700 m (0.43 °C) and elevation (0.35 °C).

- **Shape of the canopy effect.** The dependence plots show the model associating more neighbourhood canopy with lower relative LST, most steeply at low canopy.
- **Building cover.** The building-cover effect saturates near 40 % cover.
- **Scale.** The cell's own canopy carries about a third of the weight of the 300 m context.

These patterns are consistent with block-scale cooling (Ziter et al., 2019). They describe associations the model learned, not causal effects. Canopy and building cover are negatively correlated, so SHAP credit is shared between them in a model-dependent way.

![**Figure 5. SHAP explanation of the scenario model.** (a) Mean absolute SHAP value per feature (°C of relative LST), coloured by spatial scale. (b–e) SHAP value against feature value for four features; grey points are 5,000 sampled cells, and the line is the binned median. Top and bottom rows use different y ranges. SHAP values describe the model, not causal effects.](../figures/archive_v1/fig05_shap.png)

## 5.4 Historical observational validation (RQ2, H2)

Model-estimated and observed changes point in the same direction, but the model's slope is about 1.8 times steeper (Figure 6). E3's judgement is **partly consistent** (H2 partly supported).

- **Model:** −0.652 °C per +10 pp canopy [−0.689, −0.613].
- **History:** −0.359 °C [−0.420, −0.218], controlling for ΔNDBI.
- **Overlap:** the intervals do not overlap.

The gap is **robust**:

- Out-of-fold models give −0.654; the monotone-free model gives −0.643.
- 2 km and 4 km bootstrap blocks widen the intervals slightly, and they still do not overlap.
- Without the ΔNDBI control, the historical slope is −0.386.
- At 200 m the slopes are −0.50 (history) and −0.96 (model).
- Across all variants, the historical/model ratio ranges from 0.52 to 0.59.

Two features of the evidence limit how far history can confirm *cooling from added canopy*:

- **Negative control.** Cells with less than 1 pp of canopy change (n = 12,721) shifted by −0.197 °C between periods instead of staying near zero. Their mean model-estimated change was +0.08 °C.
- **Gain–loss asymmetry.** In raw terms, gain cells (≥ 5 pp, mean +9.8 pp) cooled by 0.33 °C and loss cells (mean −10.1 pp) warmed by 0.34 °C. Net of the negative control, gain cells cooled by only 0.13 °C while loss cells warmed by 0.54 °C (Figure 6b).

How much history supports the scenario direction (canopy *gain*) therefore depends on the baseline chosen, and under the control-adjusted reading it is weak.

![**Figure 6. Historical observational validation, 2008→2018.** (a) Mean observed and model-estimated change in relative LST by decile of canopy change; dashed line = mean observed change in cells with < 1 pp canopy change (negative control). (b) Mean change in cells that gained or lost ≥ 5 pp canopy, raw and net of the negative control. (c) Slopes per +10 pp canopy with 95 % block-bootstrap intervals; diamonds = 200 m grid. The model's slope is 1.7–1.9 × the historical slope in every variant.](../figures/archive_v1/fig06_historical_validation.png)

## 5.5 Model-estimated cooling potential

The planting cap is binding almost everywhere: 94.9 % of analysed cells could take the full 20 pp (Figure 7a).

- **Local cooling.** At full capacity, local model-estimated cooling has a median of 0.49 °C and a 90th percentile of 1.04 °C per treated cell (Figure 7b).
- **Cooling per +10 pp.** The median is 0.25 °C per +10 pp. It varies strongly with context and is largest where neighbourhood canopy is low and building cover moderate (Figure 7c).
- **Clustered scenario.** In the model-targeted 200 ha scenario, 1,030 cells receive canopy. Spill-over through the context features means 2,162 cells reach ≥ 0.5 °C of model-estimated cooling. Where treated cells cluster, model-estimated cooling exceeds 2.5 °C in 617 cells (Figure 7d).

These large values are extrapolations from a model whose cooling slope exceeds history by about 1.8 times (Section 5.4).

![**Figure 7. Model-estimated cooling potential under hypothetical canopy expansion.** (a) Plantable capacity under the 20 pp cap (1 − canopy − buildings − water). (b) Local model-estimated LST decrease if a cell's own canopy rises by its capacity, context held fixed. (c) The same per +10 pp of canopy. (d) Model-estimated LST decrease in the model-targeted 200 ha scenario with context recomputed (spill-over). (b) and (d) share a colour scale; values above 2.5 °C are shown at the top colour. 100 m cells.](../figures/archive_v1/fig07_cooling_potential.png)

## 5.6 Comparing siting strategies (RQ3, RQ4; H3, H4)

Population-weighted land surface cooling benefit for all residents (person-°C; Figure 8):

| Strategy | 50 ha | 100 ha | 200 ha | 400 ha |
|---|---:|---:|---:|---:|
| Population × heat | **221,819** | **402,109** | **695,368** | 1,189,385 |
| Population-first | 216,974 | 388,973 | 688,758 | **1,195,645** |
| **Model-targeted (AI)** | 185,057 | 358,116 | 662,043 | 1,161,000 |
| HVI-first | 68,229 | 126,844 | 268,461 | 551,255 |
| Hottest-first | 45,525 | 89,809 | 206,475 | 518,318 |
| Cooling-only | 48,017 | 77,322 | 127,763 | 230,950 |
| Canopy-gap-first | 28,655 | 58,801 | 112,520 | 160,797 |
| Random, mean (5–95 %) | 41,059 | 82,099 | 164,530 (156k–173k) | 331,793 |

**H3 is supported at every budget.** Model-targeted beats every rule from the original protocol and the random 95th percentile. At 200 ha its benefit is 2.5 times HVI-first, 3.2 times Hottest-first and 5.9 times Canopy-gap-first.

**H4 is not supported at any budget.**

- Model-targeted is 15–17 % below the two population rules at 50 ha and 2–5 % below them at 200–400 ha.
- The verdict is the same at planting caps 0.1, 0.2 and 0.3, and under three further tie-break seeds: H4 fails in all 19 variations.
- Under the monotone-free evaluation model, model-targeted edges past Population-first by 0.6 % but still trails Population × heat. Its gap to Population-first is therefore fragile; its gap to Population × heat is robust.
- Cooling-only, the AI cooling term alone, yields only about one fifth of model-targeted's benefit.

**Location vs magnitude.**

- **Ranking is stable.** The order of the top five strategies is the same under all three caps (Figure 8d).
- **Selected cells shift.** Each strategy's cells at cap 0.1 overlap its cap-0.2 cells by Jaccard 0.39–0.51.
- **Ties matter for one rule.** Only Canopy-gap-first is sensitive to tie order: its 200 ha benefit ranges from 110,763 to 114,230, with selected-cell Jaccard as low as 0.26.

![**Figure 8. Budget-constrained siting strategies.** (a) Benefit for all residents against additional canopy area budget for eight strategies; grey band = random 5th–95th percentile (500 draws). (b) Benefit at 200 ha. (c) Model-targeted ÷ each population rule; values < 1 mean the AI ranking delivers less. (d) Benefit at 200 ha under planting caps 0.1, 0.2 and 0.3.](../figures/archive_v1/fig08_siting_strategies.png)

## 5.7 Efficiency and environmental equity (RQ5, H5)

Targeting a vulnerable group raises that group's benefit and lowers the total (Figure 9). **H5 is supported at every budget for both groups.**

| 200 ha | All residents | Residents 65+ | Below poverty |
|---|---:|---:|---:|
| Model-targeted (all), person-°C (per capita, °C) | 662,043 (0.416) | 81,588 (0.366) | 178,675 (0.488) |
| Model-targeted (65+) | 572,208 (0.359) | **103,762 (0.465)** | 119,856 (0.327) |
| Model-targeted (poverty) | 568,835 (0.357) | 56,074 (0.251) | **236,869 (0.646)** |
| Population × heat | 695,368 (0.436) | 85,629 (0.384) | 188,702 (0.515) |
| Population-first | 688,758 (0.432) | 86,103 (0.386) | 161,661 (0.441) |

- **Gains and costs.** Across budgets, 65+-targeting gains 19–54 % for residents 65+ at a cost of 11–14 % for all residents. Poverty-targeting gains 26–58 % for residents below poverty at a cost of 5–14 %.
- **One group's gain can be another's loss.** At 200 ha, 65+-targeting reduces the poverty group's benefit from 178,675 to 119,856, and poverty-targeting reduces the 65+ benefit from 81,588 to 56,074.
- **Different places.** The three targets select largely different places: selected-cell Jaccard with the all-resident ranking is 0.34 for 65+ and 0.33 for poverty.
- **Default ranking and older residents.** Under the default (all-resident) ranking, residents 65+ receive less per-capita cooling than residents overall (0.366 vs 0.416 °C). Residents below poverty receive more (0.488 °C).
- **Group-specific strengths.** Model-targeted places the largest share of all residents in cells with ≥ 0.5 °C of model-estimated cooling (18.1 %, against 16.8 % for both population rules). For the poverty group it beats Population-first, though not Population × heat.

![**Figure 9. Cooling efficiency and environmental equity.** (a–c) Cells receiving canopy at 200 ha when the model-targeted ranking weights all residents, residents 65+ or residents below poverty; Jaccard = overlap with (a). (d) Per-capita model-estimated cooling by group for five strategies. (e) Gain for the target group against loss for all residents, relative to model-targeted (all), at 50–400 ha; dashed lines = the registered 5 % thresholds.](../figures/archive_v1/fig09_equity.png)

## 5.8 Recommended planting areas

Figure 10 maps the model-targeted 200 ha scenario: 1,030 cells across 197 census tracts.

- **Agreement tiers.** 430 cells (42 %) are also chosen by both population rules, 212 by one, and 388 only by the model-targeted ranking.
- **Concentration.** The ten tracts receiving the most canopy (3.6–6.0 ha each) take 22 % of the canopy and 25 % of the benefit that falls in treated tracts.
- **Vulnerability.** Seven of the ten have positive HVI scores.

These cells are **model recommendations for further study**. They are not sites verified by engineering survey, land-ownership checks or field assessment of planting feasibility.

![**Figure 10. Recommended planting areas (model-targeted, 200 ha).** (a) Cells receiving canopy, coloured by agreement with the two population rules; numbered outlines = the ten tracts receiving the most canopy. (b) Canopy added in those tracts, model-estimated benefit in person-°C, and City HVI score. Recommendations are model outputs, not field-verified sites.](../figures/archive_v1/fig10_recommended_areas.png)

# 6. Discussion

**Does AI add planning value?** Partly, and not in the way the project first hypothesised.

- **Ranking.** For the question "where would a fixed area of new canopy cool the most residents' land surfaces?", the AI cooling estimate does not improve on ranking by residents, or by residents × present heat. Cooling-only, which uses only the AI estimate, performs poorly, below even random siting at 200 ha. The decomposition locates the source of model-targeted siting's advantage over heat-, HVI- and canopy-gap rules: almost all of it comes from the population term.
- **Where the model is useful.** The model contributes elsewhere:
  - it quantifies how large the cooling might be, and how that compares with history;
  - it shows that the 300 m neighbourhood, not the cell, carries most of the canopy signal;
  - it makes equity trade-offs explicit in a common unit;
  - it gives the highest share of residents ≥ 0.5 °C cooling, and an advantage for the poverty group over the plain population rule.

  These are decision-support contributions, but they are smaller than "AI finds better sites".

**Why do the strategies differ?** Three mechanisms explain most of the pattern:

1. **People are unevenly distributed.** Philadelphia's population is concentrated in rowhouse neighbourhoods. Strategies that ignore population (Hottest-first, Canopy-gap-first, Cooling-only) spend canopy on hot industrial land, parks or edges with few residents.
2. **Local ranking ignores clustering.** The ranking approximation assumes neighbouring canopy is fixed. The evaluation model rewards clusters, because neighbourhood canopy is its strongest canopy feature. Population-first happens to select a few large contiguous clusters, and its treated cells reach a higher mean model-estimated cooling than model-targeted (3.20 vs 2.89 °C at 200 ha). The gap narrows as budgets grow (ratio 0.85 at 50 ha, 0.97 at 400 ha), consistent with larger budgets creating clusters for every strategy.
3. **Heat is an imperfect proxy for cooling potential.** Hottest-first concentrates on cells where buildings dominate the neighbourhood. Its benefit falls as the cap rises (262k → 206k → 178k person-°C at 200 ha), possibly because a higher cap concentrates the budget in fewer hot cells with few residents.

The second mechanism suggests that a cluster-aware optimiser could do better. This study deliberately did not tune the registered method after seeing results.

**Why might the model overestimate cooling?** Several explanations are consistent with the evidence, and the design cannot separate them:

- **Cross-sectional confounding.** The model learns from spatial contrasts between leafy and non-leafy places. Those places also differ in housing age, lot size, soil moisture, irrigation and surface materials, which the nine features capture only partly. A spatial gradient between existing neighbourhoods need not equal the change from adding canopy to one place.
- **Young canopy.** New canopy is often young, small and sparse. Canopy loss tends to remove mature trees, and the City's 2018 assessment described loss as an event and gain as a process. This matches the asymmetry net of the control.
- **Measurement differences.** Landsat 5 (120 m thermal) and Landsat 8 (100 m) differ. Scene dates also differ between periods.
- **Mixed thermal pixels.** Thermal pixels larger than 100 m blur local contrasts.

The monotone constraint is *not* the cause: the unconstrained model gives almost the same slope. But the constraint means that agreement in sign with history is partly built in, so the direction of the historical comparison is not independent evidence.

**What the gap means.** The model's numbers should be read as *upper-leaning scenario estimates*, not expected outcomes. The illustrative E3-scaled scenario multiplies all benefits by 0.551 (for example, model-targeted at 200 ha becomes about 365k person-°C). It leaves the ranking of strategies unchanged, so the comparative conclusions do not depend on the magnitude problem. Absolute benefits, however, should be presented as ranges, and the positive control a planner most needs, cooling from planted trees, remains weakly supported by this city's history.

**Efficiency and equity.** Maximising the all-resident total does not automatically serve vulnerable groups.

- **Older residents lose out by default.** Older residents receive less per-capita benefit than average under the default ranking.
- **Targeting has a price.** Targeting a group raises its benefit substantially at a 5–14 % cost to the total.
- **Group targets conflict.** Targeting one group can sharply reduce benefits for another.

The appropriate weighting is a value judgement for the City and its communities, not a technical output. The contribution here is to quantify the trade-off on a common scale.

**Constraints and scale.** The recommended *strategy ranking* is robust to the planting cap, tie order and evaluation model. The recommended *cells* are not: a cap of 0.1 instead of 0.2 changes roughly half of the selected cells. Planners should therefore read the maps as indicating neighbourhoods and clusters, with the agreement tiers in Figure 10 as a guide to robustness, rather than as parcel-level instructions. Results at 200 m have the same direction as at 100 m.

**Relevance for Philadelphia's green infrastructure planning.** Three practical implications follow, each within the limits above:

1. A transparent rule that combines where people live with where it is hot (Population × heat) performed as well as or better than the model-based ranking. It needs no predictive model and is easy to communicate.
2. Neighbourhood-scale canopy (300 m) matters more than single-cell canopy, which favours clustered, block-scale programmes over scattered planting.
3. Programmes with explicit equity goals should state the efficiency they are willing to trade.

**Contribution relative to heat mapping.** Conventional heat maps describe current exposure. This project moves from *where it is hot* to *where added canopy might help most people*, and then tests that step:

- against simple rules, which turned out to be strong competitors;
- against history, which tempered the magnitude;
- for equity, which revealed a trade-off.

The most useful finding may be negative: a sophisticated model-based ranking need not beat a well-chosen simple rule, and testing for this should be standard practice before AI-based siting is adopted.

# 7. Limitations

1. **Prediction is not causation.** The LST model learns spatial associations. Scenario outputs are counterfactual predictions under the model, not estimates of what planting would cause. *Effect on interpretation:* benefits are model-conditional. The historical comparison bounds plausibility but cannot identify causal effects; a quasi-experimental design (e.g. matched planting sites) or field measurement would be needed.
2. **LST is not human heat exposure.** Satellite LST measures surface skin temperature at the late-morning Landsat overpass. It is not near-surface air temperature, night-time temperature, or the heat people feel, which also depends on humidity, radiation, wind and behaviour (Voogt & Oke, 2003). *Effect:* person-°C is a comparison index, not a health outcome. Benefits for air temperature are likely smaller, and for night-time heat possibly different.
3. **Confounding in the historical comparison.** Canopy change co-occurred with development, demolition and land-use change, which ΔNDBI captures only partly. The negative control's −0.20 °C offset shows that non-canopy differences between periods are as large as the effects being measured. *Effect:* both the observed slope and the gain–loss asymmetry are uncertain beyond their statistical intervals.
4. **Temporal mismatch.** Canopy (2008, 2018 point years; U-Net 2025) is paired with LST windows (2007–11, 2016–20, 2021–24), ACS 2018–22 and present-day building footprints. *Effect:* historical changes are attributed to the wrong time in some cells, and building change is not represented in the model features.
5. **Overlap between validation and training.** The period-A end of the historical comparison is the model's training target, and sign agreement is guaranteed by the monotone constraint. *Effect:* only the magnitude is tested, and not fully independently. Out-of-fold estimates reduce but do not remove this.
6. **Limits of spatial cross-validation.** Even 4 km blocks share the city's climate and urban form, and the model was not tested in another city. *Effect:* R² describes interpolation within Philadelphia, not transfer elsewhere.
7. **Population allocation.** Residents are spread by building footprint area, including non-residential buildings. Only night-time residential population is counted. *Effect:* benefits may be overstated in commercial and industrial areas and understate exposure where people work, study or travel.
8. **Socio-economic definitions.** "Below poverty" uses the tract poverty rate (universe: persons with poverty status determined) applied to mapped residents, and 65+ is a tract count spread the same way. Groups overlap. *Effect:* group benefits inherit tract-level smoothing and cannot capture within-tract variation.
9. **Simplified planting feasibility.** Plantable space is 1 − canopy − buildings − water, capped at 20 pp per hectare. It ignores roads, sidewalks, utilities, soil, ownership, maintenance and cost. *Effect:* recommended cells are not feasible sites. Feasibility varies, and the cap changes roughly half of the selected cells.
10. **Heuristic siting.** Greedy ranking with a local approximation does not guarantee a globally optimal allocation and ignores clustering spill-over. *Effect:* the comparison is between registered heuristics; a cluster-aware optimiser might change the H4 conclusion.
11. **Long-term canopy growth.** Budgets assume canopy that has grown to full crown cover. Young trees take decades to reach it, and some die. *Effect:* benefits describe a distant steady state, not near-term change, consistent with the weak historical cooling from recent canopy gain.
12. **Uncertainty of recommendations.** Model error (RMSE 1.66 °C), the cooling-magnitude gap, U-Net canopy error (cell MAE 0.028) and the cap all propagate into the selected cells. No probabilistic uncertainty map was produced. *Effect:* recommendations indicate areas, with agreement tiers as a partial robustness guide.

# 8. Conclusion

**Answers to the research questions.**

- **RQ1.** A LightGBM model of physical features predicts Philadelphia's summer relative LST well in unseen areas (spatial-CV R² 0.86, robust to block size).
- **RQ2.** Its estimated cooling from canopy points in the same direction as 2008–2018 history but is about 1.8 times larger, and history supports cooling from added canopy only weakly.
- **RQ3.** Under a fixed additional canopy area budget, model-targeted siting greatly outperforms heat-, HVI- and canopy-gap-based rules.
- **RQ4.** Model-targeted siting does **not** outperform simple population-based rules at any budget, cap or tie order.
- **RQ5.** Directing canopy toward residents 65+ or below poverty substantially raises their benefit at a measurable cost to the total.

**Contributions.** Technically, the project contributes a pre-registered, reproducible pipeline that combines U-Net canopy mapping, interpretable LST modelling, historical validation, budgeted siting, strategy decomposition and equity analysis. Scientifically, its main findings are:

- population distribution, not AI-estimated cooling, drives most of the estimated benefit;
- the model's cooling magnitude should be treated as an upper-leaning scenario;
- efficiency and equity diverge.

For planning and environmental justice, simple, transparent rules that combine residents and heat are strong defaults, and equity goals should be stated as explicit choices.

**Future research.**

- cluster-aware optimisation of canopy allocation;
- quasi-experimental validation using records of actual tree plantings;
- air-temperature and night-time measurements;
- daytime population and building-use data;
- parcel-level feasibility screening;
- probabilistic uncertainty maps for recommendations.

# References

**Literature** (each verified against the publisher, PubMed or the journal record in December 2026)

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
- City of Philadelphia, Philadelphia Parks & Recreation. *PPR Tree Canopy: 2008–2018 Tree Canopy Change* (produced by the University of Vermont Spatial Analysis Laboratory). OpenDataPhilly. https://opendataphilly.org/datasets/ppr-tree-canopy/
- City of Philadelphia. *Heat Vulnerability by Census Tract*. OpenDataPhilly. https://opendataphilly.org/datasets/heat-vulnerability-by-census-tract/ (index described at https://www.phila.gov/2019-07-16-heat-vulnerability-index-highlights-city-hot-spots/)
- Earth Resources Observation and Science (EROS) Center (2020). *Landsat 8-9 OLI/TIRS Level-2, Collection 2* [dataset]. U.S. Geological Survey. https://doi.org/10.5066/P9OGBGM6
- Earth Resources Observation and Science (EROS) Center (2020). *Landsat 4-5 TM Level-2, Collection 2* [dataset]. U.S. Geological Survey. https://doi.org/10.5066/P9IAXOVV
- U.S. Geological Survey. *How do I use a scale factor with Landsat Level-2 science products?* https://www.usgs.gov/faqs/how-do-i-use-scale-factor-landsat-level-2-science-products
- Microsoft Planetary Computer, STAC API (Landsat C2 L2, NAIP, Copernicus DEM GLO-30). https://planetarycomputer.microsoft.com/api/stac/v1
- Overture Maps Foundation. *Buildings* theme (release current on 30 November 2026). https://overturemaps.org
- U.S. Census Bureau. *American Community Survey 2018–2022 5-year estimates* (tables B01003, B01001, B17001), Census Data API; *2022 Cartographic Boundary File, census tracts (cb_2022_42_tract_500k)*.

**Software.** Python 3.11.18, LightGBM 4.7.0, PyTorch 2.6.0, scikit-learn, SHAP, GeoPandas, rasterio, odc-stac. Exact versions of the final run are in `outputs/final/manifest.json`.

# Appendix A. Original and extension experiments

| Run | Protocol | Contents | Status |
|---|---|---|---|
| Run 1 (2026-11-30) | original E0–E5 | U-Net, LST models, historical validation, 4 rules + random | kept unchanged in `outputs/` |
| Run 2a | amendment A1 | budget correction, E6, E7 | superseded (budget tolerance failure, tie order) |
| Run 2b | amendment A1 | budget-exact allocation, 8 strategies + 2 equity variants, seeded ties | reported, `outputs/run2/` |
| **Run 3 (final)** | amendment A2 | terminology; CV, historical-validation, cap, tie-order and evaluation-model robustness | **final**, `outputs/final/`, identical to run 2b where shared |

Run 3 changes the run 1 values only through the budget correction: model-targeted at 200 ha moved from 662,280 to 662,043 person-°C. Canopy-gap-first and HVI-first also change through the explicit tie rule. All upstream results (E1–E3) are identical across runs.
