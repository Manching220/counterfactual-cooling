# Counterfactual Cooling: Where Would New Tree Canopy Cool the Most Vulnerable Philadelphians?

*AI for Urban Sustainability — Final Project. Author: ____*
*Notebook: `notebooks/counterfactual_cooling.ipynb` (Colab link: ____). Protocol: `docs/EXPERIMENT_PROTOCOL.md`.*

> Every `____` is filled from `outputs/` after running the notebook (`key_numbers.json` lists the main ones). Write the interpretation sentences yourself from the results; do not keep any placeholder in the submitted version.

## 1. Background and motivation

Extreme heat is Philadelphia's deadliest natural hazard. The City's Heat Vulnerability Index and most urban-heat-island studies answer *where it is hot*. A planting programme needs a different answer: *where would new canopy cool the most people?* The same hectare of trees cools a dense rowhouse block differently from an industrial lot. It also cools a different number of residents, and some of the effect spills over into neighbouring blocks. This project turns the heat map into a counterfactual question and tests the answer against what actually happened where canopy changed in 2008–2018.

## 2. Research questions

- **RQ1 (model).** How well do canopy, buildings, water and terrain explain summer land surface temperature at 100 m, under spatial cross-validation and against simple baselines?
- **RQ2 (validation).** Is the model's predicted cooling per unit of canopy consistent with the observed temperature change in cells that gained or lost canopy between 2008 and 2018?
- **RQ3 (decision).** Under a fixed budget of new canopy, how much more person-°C of cooling does model-targeted siting deliver than siting by heat, by HVI, by canopy gap, or at random? How does this change for residents aged 65+ and residents below the poverty line?

## 3. Data

| layer | source | use |
|---|---|---|
| Land surface temperature, NDVI, NDBI, MNDWI | Landsat Collection 2 Level-2 (Microsoft Planetary Computer), June–August; period B 2007–2011 (Landsat 5), period A 2016–2020 (Landsat 8), period C 2021–2024 (Landsat 8/9) | target, water mask, controls |
| Tree canopy 2008 / 2018 | City of Philadelphia, PPR Tree Canopy change 2008–2018 (OpenDataPhilly) | features, U-Net labels, natural experiment |
| Aerial imagery | NAIP (Planetary Computer), year nearest 2018 (____) and latest year (____) | U-Net canopy segmentation |
| Buildings | Overture Maps buildings (footprint, height / floors) | building fraction and height |
| Elevation | Copernicus DEM GLO-30 | terrain |
| Population | ACS 2018–2022 5-year (tract): total, 65+, below poverty | beneficiaries (dasymetric to 100 m by building area) |
| Heat Vulnerability Index | City of Philadelphia, HVI by census tract (OpenDataPhilly) | comparison strategy |
| Boundary | Census cartographic boundary, Philadelphia County tracts | study area |

## 4. Methods

**Unit of analysis.** 100 m grid cells (UTM 18N), matching Landsat's native thermal resolution. Cells are analysed if they are inside the city, at least 50 % land, and have valid temperatures in periods A and B: ____ cells.

**Relative LST.** Each scene is expressed relative to its city-wide median, then composited by per-pixel median (A: ____ scenes; B: ____; C: ____). This removes day-to-day weather and most of the difference between Landsat 5 and Landsat 8.

**Canopy segmentation (U-Net).** A 4-level U-Net is trained on 2 m NAIP tiles (R, G, B, NIR), with the City's 2018 canopy as labels. Tiles are grouped into 4 km blocks and the blocks are split 70/15/15 into train/val/test. An NDVI threshold tuned on val is the baseline. U-Net cell fractions are calibrated to the City layer with isotonic regression on val cells, checked on test cells, and then applied to the latest NAIP year to map present-day canopy.

**LST model.** Feature set M is designed for counterfactuals and contains only manipulable or fixed physical properties: canopy in the cell and within 300 m and 700 m, building fraction (cell and 300 m), building height, water fraction, distance to water, and elevation. Feature set S adds NDVI and NDBI and serves as an accuracy ceiling. Five models are compared: NDVI-only linear regression, linear regression on M, random forest on M, LightGBM on M with a monotone non-warming canopy constraint, and LightGBM on S. The primary score is 5-fold spatial CV with 1 km blocks; random CV is reported to show leakage. SHAP is used for interpretation.

**Natural experiment.** Observed Δ relative LST (A − B) is compared with the model-predicted Δ between the 2018 and 2008 canopy, with all else held at 2018 values. The observed slope controls for ΔNDBI. Confidence intervals come from a 1 km block bootstrap. Cells with less than 1 pp of canopy change serve as a negative control.

**Counterfactual siting.** A treated cell receives `min(0.20, plantable)` additional canopy, where plantable = 1 − canopy − buildings − water. Context features are recomputed, so cooling spills over into neighbouring cells. Benefit is the sum over cells of residents × cooling (person-°C). Five strategies fill budgets of 50, 100, 200 and 400 ha: hottest first, HVI first, canopy gap first, model-targeted, and random (200 draws).

**Sensitivity.** Grid size (200 m), period transfer (A → C), planting cap (0.1/0.2/0.3), beneficiary group, and the stability of the selected cells.

## 5. Results

### 5.1 Canopy segmentation (`table_unet_test.csv`, `table_unet_cell_agreement.csv`)

| model (test tiles) | IoU | F1 | precision | recall |
|---|---:|---:|---:|---:|
| NDVI threshold (tuned on val) | ____ | ____ | ____ | ____ |
| U-Net | ____ | ____ | ____ | ____ |

Cell-level agreement with the City canopy on test blocks: R² ____ (calibrated), MAE ____. Present-day canopy (____): ____ %, vs 2018: ____ %.

### 5.2 LST model (`table_lst_model_cv.csv`, `fig_shap.png`)

| model | spatial RMSE (°C) | spatial R² | random-CV R² |
|---|---:|---:|---:|
| Linear: NDVI only | ____ | ____ | ____ |
| Linear: M | ____ | ____ | ____ |
| Random forest: M | ____ | ____ | ____ |
| LightGBM: M (used for counterfactuals) | ____ | ____ | ____ |
| LightGBM: S | ____ | ____ | ____ |

*Interpret: the gain over the NDVI baseline; the gap between random and spatial CV; the top SHAP drivers; the role of the 300/700 m canopy context.*

### 5.3 Natural experiment (`table_natural_experiment.csv`, `fig_natural_experiment.png`)

| quantity | estimate | 95 % CI |
|---|---:|---|
| observed ΔLST per +10 pp canopy | ____ | ____ |
| predicted ΔLST per +10 pp canopy | ____ | ____ |
| correlation(predicted, observed) | ____ | |
| negative control (|Δcanopy| < 1 pp) | ____ | ____ |

*Interpret: do the two slopes agree (overlapping CIs)? Is the negative control near zero? If the model over- or under-states cooling, scale the siting benefits accordingly and say so.*

### 5.4 Siting strategies (`table_siting_strategies.csv`, `fig_strategy_curves.png`, `fig_maps.png`)

| strategy (200 ha) | person-°C, all residents | 65+ | below poverty |
|---|---:|---:|---:|
| Model-targeted | ____ | ____ | ____ |
| Hottest first | ____ | ____ | ____ |
| HVI first | ____ | ____ | ____ |
| Canopy gap first | ____ | ____ | ____ |
| Random (mean of 200; p95 ____) | ____ | ____ | ____ |

*Interpret: by how much model-targeting beats each rule; whether the advantage holds at every budget and for vulnerable groups; where the selected cells are (`priority_tracts_200ha.csv`).*

### 5.5 Sensitivity (`table_sensitivity_model.csv`, `table_sensitivity_cap.csv`)

200 m grid: spatial R² ____, observed/predicted slopes ____ / ____. Period transfer A → C: R² ____. Planting cap 0.1 / 0.2 / 0.3: model-targeted vs hottest-first ____; overlap of selected cells with the main run ____.

## 6. Limitations

- **LST is not air temperature or felt heat.** Surface temperature overstates differences between roofs and pavement compared with the air temperature people breathe. Results rank where cooling is largest on the surface.
- **Counterfactual ≠ causal.** The model learns associations across space. The natural experiment is the check, but canopy change is not random: gains may coincide with redevelopment, which ΔNDBI only partly controls.
- **Sensor and date mismatch.** Landsat 5 vs 8 and scene dates differ between periods; relative LST reduces but does not remove this.
- **U-Net canopy.** Leaf-on dates, shadows and NAIP year differences affect present-day canopy. Calibration is fitted to 2018 and assumed stable.
- **Plantable space** is approximated from canopy, buildings and water. It ignores roads, utilities, soil and ownership; the 0.20 cap is a declared scenario parameter.
- **Population** is spread to cells by building area and is residential only. Daytime populations (workers, students) are not counted.
- **HVI** is used as published; its own construction (2019) predates the present-day canopy.

## 7. Reproducibility

All data are public. `counterfactual_cooling.ipynb` downloads, caches (Google Drive) and processes everything. Outputs: tables (`table_*.csv`), figures (`fig_*.png`), rasters (`*.tif`), and priority cells (`priority_cells_200ha.gpkg`).
