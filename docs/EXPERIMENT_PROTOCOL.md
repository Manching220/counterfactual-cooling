# Experiment protocol (pre-registered)

This file is committed **before the first run**. Later changes are added as dated amendments at the end and never edit the original text. Each experiment states what is held out, what is compared, the metric, and how the result is judged.

## E0 — Reproduction and data checks

- Print scene counts per period, canopy totals for 2008 and 2018, mapped vs ACS population, and the share of buildings with known height.
- Record all of these in RUN_LOG.md. A layer that fails a check is fixed or documented before E1 is read.

## E1 — Canopy segmentation (U-Net)

- **Split:** 256 × 256 tiles at 2 m, grouped into 4 km blocks; blocks assigned 70 / 15 / 15 to train / val / test (seed 42). No block crosses splits. The split is saved to `unet_tile_split.csv`.
- **Selection (val only):** the U-Net checkpoint with the best val IoU (early stopping, patience 8, at most 40 epochs); the NDVI-threshold baseline's threshold.
- **Audit (test only):** IoU, F1, precision and recall for U-Net vs NDVI threshold; calibrated cell-fraction R² and MAE against the City 2018 canopy on test-block cells.
- **Judgement:** the U-Net canopy is used for the present-day baseline only if its test IoU exceeds the NDVI baseline's. Otherwise the 2018 City canopy is used, and this is reported.

## E2 — LST model (RQ1)

- **Target:** period-A relative LST. **Features:** set M (manipulable) for counterfactuals; set S (M + NDVI, NDBI) as an accuracy ceiling.
- **Models:** NDVI-only linear, linear on M, random forest on M, LightGBM on M (monotone non-increasing in the three canopy features), LightGBM on S.
- **CV:** 5-fold GroupKFold on 1 km blocks (primary); 5-fold random KFold (leakage comparison).
- **Selection:** the LightGBM grid (num_leaves ∈ {15, 31, 63} × min_child_samples ∈ {20, 80}) is chosen by spatial-CV RMSE on M. These CV numbers are flagged as slightly optimistic.
- **Judgement (H1):** supported if LightGBM-M's spatial RMSE is lower than the NDVI-only linear model's.

## E3 — Natural experiment (RQ2) — renamed *historical observational validation* in amendment A2

- **Observed:** Δ relative LST = period A − period B per cell. **Predicted:** model(2018 canopy features) − model(2008 canopy features), all else at 2018 values.
- **Estimates:** observed slope per +10 pp canopy from OLS of observed Δ on Δcanopy and ΔNDBI; predicted slope from OLS of predicted Δ on Δcanopy; 95 % CIs by 1 km block bootstrap (1,000 draws, seed 42). Also the correlation of predicted and observed Δ, and decile curves.
- **Negative control:** cells with |Δcanopy| < 1 pp. Their mean observed Δ should be near zero.
- **Judgement (H2):**
  - *consistent:* same sign and overlapping CIs;
  - *partly consistent:* same sign, non-overlapping CIs. The siting benefits are then rescaled by observed/predicted and reported both ways;
  - *inconsistent:* different sign, or an observed CI that includes zero. The siting results are then reported as model-conditional only.

  The decision is made from these rules, not from the siting outcome.

## E4 — Budgeted siting (RQ3)

- **Baseline canopy:** calibrated U-Net canopy for the latest NAIP year (or the 2018 City canopy if E1 fails).
- **Intervention:** treated cell += `min(0.20, 1 − canopy − buildings − water)`; context features recomputed (spill-over).
- **Budgets:** 50, 100, 200, 400 ha of new canopy.
- **Strategies:** hottest first (period-C LST); HVI first (ties by LST); canopy gap first; model-targeted (residents in the 3×3 neighbourhood × local predicted cooling per ha); random (200 draws, seed 42).
- **Metric:** person-°C = Σ cells residents × max(0, −ΔLST), for all residents, residents 65+ and residents below poverty. Also the mean cooling in treated cells.
- **Judgement (H3):** supported at a budget if model-targeted exceeds every rule and the random 95th percentile for all residents. Results for the vulnerable groups are reported regardless.

## E5 — Sensitivity

- **Grid size** 200 m (2 × 2 aggregation): spatial-CV R² and the E3 slopes.
- **Period transfer:** the period-A model applied to present canopy, scored against period-C relative LST.
- **Planting cap** ∈ {0.1, 0.2, 0.3} at 200 ha: model-targeted vs hottest-first, and the Jaccard overlap of selected cells with the main run.
- A conclusion counts as robust if its direction holds in every E5 variant.

## Freezing

After the run, `scripts/freeze_manifest.py` writes SHA-256 hashes of the cached inputs and of all outputs to `outputs/manifest.json`. Results are committed together with the manifest. A re-run that changes a result is committed as a new run, with a dated note in RUN_LOG.md.

## Amendments

### A1 — 2026-12-01: extension after run 1 (registered before any extension result exists)

Run 1 (commit 389e4ca, `outputs/` root) is the original study and is not changed. The items below are an **extension designed after seeing run 1 results**. They are reported as such: exploratory relative to the original protocol, but with their rules fixed here before run 2.

**A1.1 Budget correction (applies to every strategy in run 2).** In run 1, `choose()` added whole cells until the budget was reached, so the last cell could overshoot (e.g. 200.2 ha for 200 ha). From run 2 on:
- The last cell receives only the remaining budget, and the final effect uses the canopy actually allocated per cell.
- Checks reported in `table_budget_compliance.csv`: total added ≤ budget + 1e-6 ha; per-cell addition ≤ plantable capacity; canopy ≤ 1.
- Ranking uses the local approximation (own-cell change, context held fixed). Evaluation always uses the full model with recomputed 300 m / 700 m context (spill-over). The two are never mixed.

**A1.2 E6 — what drives the model-targeted advantage.** Three strategies are added to the five of run 1, giving eight in all. All use the same candidates, budget, plantable cap, population and evaluation.
- *Population-first:* residents in the 3×3 neighbourhood. This is the same population term as model-targeted.
- *Cooling-only:* model-predicted local cooling per unit of added canopy, with no population term.
- *Population × heat:* residents in the 3×3 neighbourhood × percentile rank of present LST among candidate cells (0–1). No counterfactual prediction is used.

Model-targeted is by construction population term × cooling term, so these three isolate its parts.

Random uses 5 seeds (0–4) × 100 draws per budget. The mean, SD, 5th and 95th percentiles are reported per seed and pooled.

**H4 (AI adds value beyond population):** supported at a budget if model-targeted exceeds both population-first and population × heat in person-°C (all residents), using full evaluation. Reported for every budget, whatever the outcome. No strategy is removed.

**A1.3 E7 — equity-oriented targeting.** Model-targeted is run with three population terms in the ranking: all residents, residents 65+, and residents below the poverty line. Population definitions are recorded in DATA_SPEC: run 2 uses ACS 2018–2022 via the Census API, 65+ from B01001, and poverty below 100 % of the line from B17001; the poverty count is the tract poverty rate × mapped residents. The groups overlap and are never summed.

For every strategy (eight plus two equity variants) and every budget, the run reports:
- person-°C for all residents, residents 65+ and residents below poverty;
- per-capita modelled surface cooling for each group (person-°C ÷ the group's city total);
- the share of each group living in cells with ≥ 0.5 °C modelled cooling;
- at 200 ha, the selected cells (GeoPackage) and the pairwise Jaccard overlap of selected cells.

**H5 (efficiency–equity trade-off):** for the 65+ and poverty groups, compare person-°C under the group-targeted variant with that under model-targeted (all residents). A trade-off exists if the group-targeted variant gains more than 5 % for its group while losing more than 5 % for all residents. The 5 % threshold is declared here, before results.

**A1.4 Reporting.** Benefits are also shown rescaled by the E3 factor (0.551 in run 1). Run 2 writes to `outputs/run2/` and does not overwrite run 1.

### A2 — 2026-12-01: scientific-rigour review and final run (registered before run 3)

Run 1 (`outputs/`) and run 2b (`outputs/run2/`) are not changed. A2 adds no new model or research module. It changes wording, adds robustness checks of existing results, and fixes the final reported version (run 3, `outputs/final/`).

**A2.0 Terminology and scope.** The study is a *hypothetical intervention scenario analysis based on a predictive LST model*. Three things are kept apart: predictive accuracy (E1–E2, spatial CV), scenario plausibility (E3, historical observations), and causal identification (not achieved by this design). Renamed: "natural experiment" → *historical observational validation* (E3; files `table_historical_validation.csv`, `fig_historical_validation.png`; run 1 / 2b used `table_natural_experiment.csv`, `fig_natural_experiment.png`); "budget" → *additional canopy area budget* (hypothetical long-term canopy area, not money); siting output → *recommended planting locations* (not "optimal"); benefit → *population-weighted land surface cooling benefit*, unit person-°C = Σ cells estimated residents × max(0, model-estimated LST decrease). The E3 factor (0.551 in run 1) is an *illustrative sensitivity scenario* (column suffix "E3-scaled scenario"), not a validated causal correction. The E3 and H1–H5 decision rules are unchanged.

**A2.1 CV robustness (E2).** Spatial CV of LightGBM-M with 2 km and 4 km blocks (settings fixed); nested spatial CV at 1 km (grid chosen inside each outer training fold) to measure the selection optimism; a monotone-free LightGBM-M as a diagnostic only (never used for scenarios). Output `table_cv_robustness.csv`. Reported, not used to change the model.

**A2.2 E3 robustness.** (a) model-estimated slope from out-of-fold spatial-CV models; (b) slope of the monotone-free model and the share of cells where +10 pp own-cell canopy is predicted to warm; (c) observed slope without the ΔNDBI control; (d) 2 km and 4 km block-bootstrap CIs; (e) gain/loss-cell means net of the negative-control mean. Output `table_historical_validation_robustness.csv`.

**A2.3 Planting cap** ∈ {0.1, 0.2, 0.3} at 200 ha for every strategy (was: hottest-first and model-targeted only), with Jaccard overlap of each strategy's cells against cap 0.2 and H4 per cap.

**A2.4 Tie order.** Three further tie-break seeds (44, 45, 46) for every strategy and budget; H4 per seed. Output `table_sensitivity_tie_order.csv`, summary `table_h4_robustness.csv`.

**A2.5 Evaluation model.** The 200 ha allocations re-evaluated with the monotone-free diagnostic model; strategy ranks compared. Output `table_sensitivity_eval_model.csv`.

**Robustness rule.** A conclusion is called *robust* if its direction holds in every A2.3–A2.5 variation, *fragile* otherwise. H4 is reported per variation whatever the outcome.

**Final version.** Run 3 writes to `run/outputs_final` → repository `outputs/final/`, with its manifest. It is the version the report uses; run 1 and run 2b stay as records. After run 3, no new model or experiment is added unless a critical error is found.


### A3 — 2026-12-01: scope revision for the final report and presentation (made after all results were known)

**When and why.** A3 was written on 2026-12-01, after run 3 (the final version) and after every result in `outputs/final/` was known. The author decided to focus the project on one planning question: *where should Philadelphia plant trees to maximize population-weighted cooling benefits for residents?* The amendment changes how the research is grouped and reported. It changes no model, data, hypothesis, decision rule or result, and it is not presented as part of the original design.

**A3.1 Research questions regrouped.**

| A3 research question | registered questions and hypotheses it reports |
|---|---|
| RQ1 Urban surface temperature prediction | original RQ1 / H1 |
| RQ2 Cooling potential and historical validation | original RQ2 / H2 (E3), plus the cooling-potential maps of run 3 |
| RQ3 Tree planting site selection | original RQ3 / H3 and extension RQ4 / H4 (A1) |

H1–H4 keep their wording, decision rules and verdicts (H1 supported; H2 partly consistent; H3 supported; H4 not supported).

**A3.2 Equity extension archived.** E7 / RQ5 / H5 (group-targeted variants for residents 65+ and below poverty; amendment A1) is removed from the main research line and kept as an *archived exploratory analysis*. Its code, tables (`table_equity_strategies.csv`, `table_hypotheses_ext.csv`) and figures stay in the repository unchanged, and the report shows them only in an appendix. HVI-first stays one of the eight strategies, as a planning baseline.

**A3.3 Model comparison moved to the appendix.** The five-model LST comparison (E2) is unchanged, but the report and slides show only the LightGBM scenario model in the main text. Random forest performs almost as well (spatial R² 0.859 vs 0.862); LightGBM is kept because it supports the monotone constraint.

**A3.4 Recommendation maps from saved outputs.** New maps and tables for the three leading strategies at 200 ha (Population × Heat, Population-first, Model-targeted) were made from the saved run-3 grids (`add200__*`, `eff200__*` in the figure-data export). No model was retrained and no allocation was re-run. The saved grids reproduce the run-3 benefits exactly. Neighbourhood names come from the OpenDataPhilly *open-geo-data* Philadelphia neighbourhood polygons (159 polygons, retrieved 2026-12-01), used only to name and summarize areas: each cell is assigned to the polygon containing its centre.
