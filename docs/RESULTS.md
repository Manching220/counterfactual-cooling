> **Final research version = run 3 (amendment A2, 2026-12-01), outputs in [`outputs/final/`](../outputs/final/); see the last section of this file and [FINAL_VERSION.md](FINAL_VERSION.md).**
> Run 1 and run 2b below are kept as recorded, with their original wording. Since A2: "natural experiment" = *historical observational validation*; "predicted" cooling = *model-estimated* LST cooling; "budget" = *additional canopy area budget*; "rescaled × 0.551" = *E3-scaled illustrative scenario*, not a validated correction; person-°C = *population-weighted land surface cooling benefit*.

# Results — run 1 (2026-11-30)

Local run on Windows 11, RTX 3060 Laptop GPU (6 GB), Python 3.11.18, LightGBM 4.7.0, torch 2.6.0+cu124.
All numbers come from the files in [`outputs/`](../outputs/). Hashes of inputs and outputs are in `outputs/manifest.json`.
Judgements apply the rules in [EXPERIMENT_PROTOCOL.md](EXPERIMENT_PROTOCOL.md). This file reports results only; interpretation goes in the report.

## E0 — data checks

| check | value |
|---|---|
| Landsat scenes kept (≥ 70 % clear) | A 2016–20: 12 of 17 · B 2007–11: 11 of 16 · C 2021–24: 13 of 23 |
| Canopy (City PPR layer) | 2008: 20.1 % · 2018: 18.9 % (class field `CLASS_NAME`: No Change / Gain / Loss) |
| Buildings (Overture) | 548,292, height known for 98 % |
| Population | ACS 2018–2022 via Census API; 1,593,208 residents mapped = tract total |
| HVI field | `hvi_score` |
| Analysis cells (100 m) | 35,230 |
| NAIP | training year 2017, present year 2025 |

## E1 — canopy segmentation (`table_unet_test.csv`, `table_unet_cell_agreement.csv`)

Tiles: 927 train / 199 val / 196 test (4 km blocks).

| model (test tiles) | IoU | F1 | precision | recall |
|---|---:|---:|---:|---:|
| NDVI > 0.30 (threshold tuned on val) | 0.528 | 0.691 | 0.763 | 0.632 |
| U-Net | **0.699** | 0.823 | 0.808 | 0.838 |

Cell fractions on test blocks: raw R² 0.959 (MAE 0.030), calibrated R² 0.968 (MAE 0.028).
2025 canopy (calibrated U-Net): 19.5 % of analysis cells, vs 19.8 % for the City 2018 layer on the same cells.
**Judgement:** U-Net beats the baseline → used for the present-day canopy.

## E2 — LST model (`table_lst_model_cv.csv`, `table_shap_importance.csv`)

| model | spatial RMSE (°C) | spatial MAE | spatial R² | random-CV R² |
|---|---:|---:|---:|---:|
| Linear: NDVI only | 2.441 | 1.826 | 0.701 | 0.703 |
| Linear: M features | 1.990 | 1.440 | 0.801 | 0.805 |
| Random forest: M | 1.679 | 1.182 | 0.859 | 0.880 |
| **LightGBM: M (monotone canopy)** | **1.659** | 1.180 | **0.862** | 0.878 |
| LightGBM: S (+NDVI, NDBI) | 1.395 | 1.009 | 0.902 | 0.913 |

LightGBM settings chosen by spatial CV: `num_leaves=31, min_child_samples=20`.
Mean |SHAP| (°C): building fraction within 300 m 1.59, canopy within 300 m 1.41, canopy in cell 0.46, canopy within 700 m 0.43, elevation 0.35, building fraction in cell 0.33, distance to water 0.17, building height 0.14, water fraction 0.04.
**Judgement (H1):** supported.

## E3 — natural experiment 2008 → 2018 (`table_natural_experiment.csv`)

| quantity | estimate | 95 % CI |
|---|---:|---|
| observed ΔLST per +10 pp canopy (controls ΔNDBI) | −0.359 | [−0.420, −0.218] |
| predicted ΔLST per +10 pp canopy | −0.652 | [−0.689, −0.613] |
| correlation(predicted Δ, observed Δ) | 0.277 | |
| negative control: mean observed Δ, |Δcanopy| < 1 pp (n = 12,721) | −0.197 | ± 0.018 (naive) |
| cells with ≥ 5 pp gain / ≥ 5 pp loss | 1,883 / 4,989 | |

**Judgement:** partly consistent (same sign, CIs do not overlap). Per protocol, siting benefits are also reported rescaled by observed/predicted = **0.551**.
**Not as expected:** the negative control is not near zero. Cells without canopy change shifted by −0.20 °C in relative LST between the periods. This points to a period-level offset unrelated to canopy (sensor, scene dates, or other land change). The slopes include an intercept, so they are not biased by a uniform offset, but the offset must be discussed.

## E4 — budgeted siting (`table_siting_strategies.csv`, `table_h3_judgement.csv`)

Person-°C of cooling, all residents (rescaled × 0.551 in brackets):

| budget | model-targeted | HVI first | hottest first | canopy gap first | random mean (p95) |
|---:|---:|---:|---:|---:|---:|
| 50 ha | 185,053 (102,040) | 68,302 | 45,438 | 26,671 | 40,546 (45,054) |
| 100 ha | 358,513 (197,688) | 126,868 | 89,722 | 55,633 | 82,361 (88,465) |
| 200 ha | 662,280 (365,188) | 269,022 | 206,552 | 112,903 | 164,397 (172,428) |
| 400 ha | 1,161,086 (640,234) | 551,142 | 518,352 | 162,033 | 331,573 (344,916) |

At 200 ha, residents 65+: model-targeted 81,628 vs HVI-first 41,348. Residents below poverty: 178,726 vs 98,909.
Mean cooling inside treated cells is similar across rules (2.6–3.0 °C at 200 ha). The difference between strategies comes mainly from *where people live*, not from larger cooling per hectare.
The rescaling multiplies every strategy by the same factor, so the ranking does not change.
**Judgement (H3):** supported at 50, 100, 200 and 400 ha.

## E5 — sensitivity (`table_sensitivity_model.csv`, `table_sensitivity_cap.csv`)

| test | spatial R² | RMSE | observed / predicted per +10 pp |
|---|---:|---:|---|
| grid 200 m | 0.872 | 1.53 | −0.50 / −0.96 |
| grid 100 m (main) | 0.862 | 1.66 | −0.36 / −0.65 |
| period transfer A → C (2025 canopy) | 0.882 | 1.52 | — |

Planting cap at 200 ha (person-°C, model-targeted vs hottest first): 0.1 → 563,439 vs 262,096; 0.2 → 662,280 vs 206,552; 0.3 → 671,459 vs 178,408. Overlap (Jaccard) of model-targeted cells with the main run: 0.39 (cap 0.1), 0.65 (cap 0.3).
The ratio observed/predicted is about 0.52–0.55 at both grid sizes. Model-targeting leads under every cap, but *which* cells are chosen depends noticeably on the cap.

## Figures

`fig_lst_periods.png`, `fig_shap.png`, `fig_cv_residuals.png`, `fig_natural_experiment.png`, `fig_strategy_curves.png`, `fig_maps.png`.


---

# Extension results — run 2b (2026-12-01, protocol amendment A1)

Designed **after** run 1 and registered before run 2 (commit 3d00813). Code e8f5aba; outputs in [`outputs/run2/`](../outputs/run2/).
Upstream modules (E0–E3, E5 model parts) were not changed or retrained. Their results are identical to run 1.
Run 2a was superseded (budget check, tie-breaking; see RUN_LOG). The run 1 numbers above stay as recorded.

## A1.1 Budget correction (`table_budget_compliance.csv`, `table_score_ties.csv`)

- Every strategy, budget and random draw adds exactly the budget (50.0 / 100.0 / 200.0 / 400.0 ha).
- No cell exceeds its plantable capacity (max excess 0.0), and canopy never exceeds 1.0.
- Run 1 had a small overshoot (e.g. 200.1–200.2 ha), so the run 1 → run 2b changes in the original strategies are small: model-targeted at 200 ha went from 662,280 to 662,043 person-°C, and H3 is unchanged (supported at all budgets).
- Tied scores: Canopy gap first has only 2,486 distinct scores among 34,789 candidate cells (1,602 cells share the most common value). Its result depended on tie order: 50 ha gave 26,671 (run 1), 6,791 (run 2a) and 28,655 (run 2b, seeded tie-break). HVI first is tract-level and also has many ties (10,049 distinct scores).

## E6 — what drives the model-targeted advantage (`table_siting_strategies.csv`, `table_hypotheses_ext.csv`)

Person-°C of modelled surface cooling, all residents (full evaluation; × 0.551 for the E3-rescaled values):

| strategy | 50 ha | 100 ha | 200 ha | 400 ha |
|---|---:|---:|---:|---:|
| Population × heat | **221,819** | **402,109** | **695,368** | 1,189,385 |
| Population-first | 216,974 | 388,973 | 688,758 | **1,195,645** |
| Model-targeted | 185,057 | 358,116 | 662,043 | 1,161,000 |
| Model-targeted (poverty) | 174,941 | 309,531 | 568,835 | 1,027,079 |
| Model-targeted (65+) | 164,858 | 315,171 | 572,209 | 1,016,701 |
| HVI first | 68,229 | 126,844 | 268,461 | 551,255 |
| Hottest first | 45,525 | 89,809 | 206,475 | 518,318 |
| Cooling-only | 48,017 | 77,322 | 127,763 | 230,950 |
| Canopy gap first | 28,655 | 58,801 | 112,520 | 160,797 |
| Random, mean (pooled 5–95 %) | 41,059 | 82,099 | 164,530 | 331,793 |

- Random is stable across seeds: at 200 ha the seed means range from 163,744 to 165,494 (SD within a seed about 5,000).
- Model-targeted ÷ Population-first = 0.853 / 0.921 / 0.961 / 0.971. Model-targeted ÷ Population × heat = 0.834 / 0.891 / 0.952 / 0.976. Model-targeted ÷ Cooling-only = 3.9–5.2.
- **H4 (AI adds value beyond population): not supported at any budget.** Model-targeted delivers 2–17 % less person-°C than the two population-based rules. The gap narrows as the budget grows.
- For residents below poverty, model-targeted beats Population-first (200 ha: 178,675 vs 161,661) but not Population × heat (188,702).
- Mean modelled cooling in treated cells at 200 ha: Population × heat 3.33 °C, Population-first 3.20 °C, model-targeted 2.89 °C, Cooling-only 3.04 °C, random 0.89 °C.
- Selected-cell overlap at 200 ha (Jaccard): model-targeted vs Population-first 0.32, vs Population × heat 0.40; Population-first vs Population × heat 0.46. Population-first selects a few large contiguous clusters (`fig_strategy_maps_200ha.png`).

## E7 — equity-oriented targeting (`table_equity_strategies.csv`)

Groups: ACS 2018–2022 via the Census API; 65+ from B01001; poverty below 100 % of the line (B17001), applied as tract rate × mapped residents. The groups overlap and are not summed.

At 200 ha (person-°C; per-capita modelled surface cooling of the group in brackets, in °C):

| strategy | all residents | residents 65+ | residents below poverty |
|---|---:|---:|---:|
| Model-targeted (all) | 662,043 (0.416) | 81,588 (0.366) | 178,675 (0.488) |
| Model-targeted (65+) | 572,209 (0.359) | **103,762 (0.465)** | 119,856 (0.327) |
| Model-targeted (poverty) | 568,835 (0.357) | 56,074 (0.251) | **236,869 (0.646)** |
| Population × heat | 695,368 (0.436) | 85,629 (0.384) | 188,702 (0.515) |
| Population-first | 688,758 (0.432) | 86,103 (0.386) | 161,661 (0.441) |

Share of each group living in cells with ≥ 0.5 °C modelled cooling (200 ha):
- model-targeted (all): 18.1 % all / 15.8 % 65+ / 20.9 % poverty;
- 65+-targeted: 15.0 / 19.2 / 13.8 %;
- poverty-targeted: 14.9 / 11.0 / 25.9 %.

**H5 (efficiency–equity trade-off): supported at every budget for both groups.**

| | group gain | all-resident loss |
|---|---|---|
| 65+-targeted | +18.8 % to +54.3 % for residents 65+ | 10.9–13.6 % |
| Poverty-targeted | +25.9 % to +57.8 % for residents below poverty | 5.5–14.1 % |

Targeting one vulnerable group also lowers benefits for the other: at 200 ha the 65+ variant gives the poverty group 119,856 vs 178,675, and the poverty variant gives residents 65+ 56,074 vs 81,588.
Under model-targeted (all), per-capita cooling is lower for residents 65+ (0.366 °C) than for all residents (0.416 °C), and higher for residents below poverty (0.488 °C).

## Files

`table_siting_strategies.csv`, `table_equity_strategies.csv`, `table_hypotheses_ext.csv`, `table_h3_judgement.csv`, `table_budget_compliance.csv`, `table_score_ties.csv`, `table_random_seeds.csv`, `table_strategy_overlap_200ha.csv`, `table_sensitivity_cap.csv`, `siting_cells_200ha_all_strategies.gpkg`, `fig_strategy_curves.png`, `fig_strategy_maps_200ha.png`, `manifest.json`.


---

# Final version — run 3 (2026-12-01, protocol amendment A2)

Code: commit 0f8e12f (A2 registered in the same commit, before the run). Output folder `run/outputs_final` → [`outputs/final/`](../outputs/final/); manifest `outputs/final/manifest.json` (24 inputs, 36 outputs, created 2026-12-01T07:02:26). PIPELINE_EXIT 0.

**Reproducibility check.** Every number shared with run 2b is identical (largest absolute difference in `table_siting_strategies.csv`: 0.0). E0–E3 are identical to run 1. So the final tables in E0–E7 above (run 2b values for E4–E7, run 1 values for E0–E3 and E5 model rows) are the final values; this section adds the A2 checks.

**What the study can and cannot claim.** It is a hypothetical intervention scenario analysis based on a predictive LST model.
- *Predictive accuracy* (can the model predict LST in unseen places?): yes, well.
- *Scenario plausibility* (is the size of model-estimated cooling in line with history?): partly; history suggests roughly half the size, with large uncertainty about what the history itself shows.
- *Causal identification* (does planting cause the cooling?): **not established by this design.**

Benefits are model-estimated **land surface** cooling weighted by estimated residents (person-°C), a scenario-comparison index. They are not air temperature, not felt heat, and not achievable in the short term. The additional canopy area budget is hypothetical long-term canopy expansion, not money.

## A2.1 Predictive accuracy: CV robustness (`table_cv_robustness.csv`)

| LightGBM-M check | blocks | R² | RMSE (°C) |
|---|---:|---:|---:|
| spatial CV, 1 km blocks (main) | 422 | 0.862 | 1.659 |
| spatial CV, 2 km blocks | 121 | 0.856 | 1.695 |
| spatial CV, 4 km blocks | 39 | 0.847 | 1.745 |
| nested spatial CV, 1 km (grid chosen inside each outer fold) | 422 | 0.862 | 1.660 |
| no monotone constraint (diagnostic only) | 422 | 0.864 | 1.650 |

- Larger blocks lower R² only slightly (0.862 → 0.847), so leakage across 1 km block edges through the 300 m / 700 m context features is small.
- Nested CV gives the same score, so selecting the settings on the same folds added no visible optimism. Inner folds chose 31 leaves every time, and 20 or 80 for min_child_samples.
- The monotone constraint costs almost no accuracy (0.864 vs 0.862).
- Random-CV R² (0.878) is only modestly above spatial CV (0.862).

## A2.2 Scenario plausibility: historical observational validation (`table_historical_validation.csv`, `table_historical_validation_robustness.csv`, `fig_historical_validation.png`)

Final values (unchanged from run 1): observed −0.359 °C per +10 pp canopy [−0.420, −0.218] (controls ΔNDBI) vs model-estimated −0.652 [−0.689, −0.613]. E3 judgement: **partly consistent** (same sign, CIs do not overlap). Ratio 0.551.

| check | estimate | 95 % CI |
|---|---:|---|
| model-estimated slope, out-of-fold spatial-CV models | −0.654 | [−0.692, −0.614] |
| model-estimated slope, monotone-free model | −0.643 | [−0.685, −0.598] |
| monotone-free model: share of cells where +10 pp own-cell canopy warms | 4.0 % | |
| observed slope without ΔNDBI control | −0.386 | [−0.452, −0.330] |
| observed slope, 2 km / 4 km block bootstrap | −0.359 | [−0.426, −0.221] / [−0.428, −0.223] |
| model-estimated slope, 2 km / 4 km block bootstrap | −0.652 | [−0.703, −0.603] / [−0.720, −0.582] |
| gain cells (≥5 pp, mean +9.8 pp): observed Δ minus negative-control mean | −0.132 | |
| loss cells (≤−5 pp, mean −10.1 pp): observed Δ minus negative-control mean | +0.536 | |
| correlation of model-estimated and observed Δ, all cells | 0.277 | |

Interpretation of the evidence:
1. **The gap is robust.** The model's slope is about 1.8 × the historical slope under every variation: out-of-fold models, no monotone constraint, 2 km and 4 km bootstrap blocks. The CIs never overlap. The 200 m grid gives the same ratio (−0.50 vs −0.96).
2. **Direction is not independent evidence.** The scenario model is monotone in all canopy features, so it cannot estimate warming from added canopy. Agreement in sign is partly built in. The monotone-free diagnostic model gives almost the same slope (−0.643), and predicts warming from +10 pp canopy in only 4 % of cells. So the constraint shapes a few cells, but it is not what produces the size of the estimated cooling.
3. **Overlap with training data.** The period-A (2016–20) end of the observed change is the model's training target. The 2018 canopy features are its training inputs. Period-B temperatures were never used. The out-of-fold slope (−0.654) shows that the in-sample fit does not drive the model's slope. The comparison is still not a fully independent test.
4. **Negative control.** Cells with < 1 pp canopy change shifted by −0.197 °C in relative LST. Relative LST removes the city-wide median shift, so this offset reflects non-canopy differences between periods. Possible causes are Landsat 5 TM (120 m thermal) vs Landsat 8 TIRS (100 m), scene dates, other land change, and how unchanged cells sit relative to the median. Its size is comparable to the effects being measured. The regression slopes include an intercept and so are not biased by a uniform offset, but a non-uniform one could bias them.
5. **Gain vs loss asymmetry.** Net of the negative-control mean, loss cells warmed +0.54 °C for −10.1 pp, but gain cells cooled only −0.13 °C for +9.8 pp. Without that adjustment the two are symmetric (about −0.33 and +0.34 °C). So how much history supports cooling from *added* canopy, the scenario direction, depends on the baseline chosen. Under the control-adjusted reading it is weak. One plausible reason is that new canopy is young and small, while canopy loss removes mature trees; this is not tested here.
6. **Confounding and timing.** Canopy change was not random. It co-occurs with development and demolition, which ΔNDBI only partly captures: the observed slope is −0.386 without that control and −0.359 with it. Building features are present-day Overture footprints held fixed for both periods. Canopy layers are point years (2008, 2018) inside 5-year LST windows (2007–11, 2016–20).
7. **The 0.551 factor** is reported only as an illustrative sensitivity scenario ("E3-scaled scenario" columns). It is not a validated causal correction. It scales all strategies equally, so it does not change their ranking.

## A2.3–A2.5 Sensitivity of the siting conclusions

**Planting cap, 200 ha, all strategies** (`table_sensitivity_cap.csv`, person-°C, all residents):

| strategy | cap 0.1 | cap 0.2 (main) | cap 0.3 |
|---|---:|---:|---:|
| Population × heat | **630,651** | **695,368** | **716,467** |
| Population-first | 623,245 | 688,758 | 713,782 |
| Model-targeted | 563,552 | 662,043 | 671,418 |
| Model-targeted (65+) | 492,154 | 572,208 | 578,716 |
| Model-targeted (poverty) | 512,313 | 568,835 | 573,086 |
| HVI first | 282,966 | 268,461 | 233,716 |
| Hottest first | 261,734 | 206,475 | 178,127 |
| Cooling-only | 131,877 | 127,763 | 130,785 |
| Canopy gap first | 93,442 | 112,520 | 112,131 |

- The cap 0.2 rows reproduce the main run exactly.
- The ranking of the top five is the same under all three caps.
- *Where* cells are chosen is cap-sensitive. Each strategy's selected cells overlap its own cap-0.2 cells by Jaccard 0.39–0.51 at cap 0.1 (model-targeted lowest, 0.39) and 0.65–0.69 at cap 0.3.

**Tie order** (`table_sensitivity_tie_order.csv`; seeds 44–46, every budget):
- Only Canopy gap first (min Jaccard with the main tie order 0.26; 200 ha range 110,763–114,230) and HVI first (Jaccard ≥ 0.98) change.
- All other strategies are unaffected.

**Evaluation model** (`table_sensitivity_eval_model.csv`, 200 ha allocations re-scored with the monotone-free model):
- Benefits fall by 4–15 %.
- Population × heat stays first (614,308).
- Model-targeted (587,384) moves just above Population-first (583,668), by 0.6 %.
- The order of the other strategies is unchanged, apart from a swap between the 65+ and poverty variants.

**H4 robustness** (`table_h4_robustness.csv`): H4 is not supported in any of the 19 variations (4 budgets in the main run, 3 caps, 3 tie seeds × 4 budgets). Under the monotone-free evaluation it is also not supported, because model-targeted does not beat Population × heat.

## Final answers to the research questions

| question | answer | strength of evidence |
|---|---|---|
| RQ1 / H1: does the physical-feature model predict LST under spatial CV? | Yes: R² 0.862 vs 0.701 for NDVI-only; 0.847 with 4 km blocks; nested CV 0.862 | **supported**, robust |
| RQ2 / H2: does history support the size of model-estimated cooling? | Same direction, but history shows about 55 % of the model slope. CIs do not overlap. For canopy *gain*, the support depends on the baseline and is weak net of the negative control | **partly supported** (E3 "partly consistent") |
| Causal effect of planting | Not identified by this design | **insufficient evidence** (out of scope) |
| RQ3 / H3: model-targeted vs heat, HVI, canopy-gap rules and random | Model-targeted gives 2.5–5.9 × the benefit of these rules at 200 ha, at every budget and cap | **supported**, robust; mostly via population |
| H4: does AI-estimated cooling add value beyond population rules? | No. Population × heat and Population-first beat model-targeted at every budget, cap and tie seed (model-targeted is 2–17 % lower). Cooling-only gives about 1/5 of model-targeted | **not supported**, robust. Under the monotone-free evaluation model-targeted edges Population-first (+0.6 %), so its gap to Population-first is fragile while its gap to Population × heat is robust |
| How much does population drive the benefit? | Population-first alone reaches 103–117 % of model-targeted. Strategies without a population term reach at most 47 % of it (HVI first, 400 ha; 41 % at 200 ha) | population is the dominant factor |
| Does AI cooling estimation add decision value? | Not for total person-°C. It does change *who* benefits: model-targeted has the highest share of residents in cells with ≥ 0.5 °C (18.1 % vs 16.8 %), and for the poverty group it beats Population-first (178,675 vs 161,661) but not Population × heat (188,702) | limited, group-specific |
| H5: efficiency–equity trade-off? | Yes, at every budget for both groups: group-targeting gains 19–58 % for the target group and costs 5–14 % overall. Targeting one vulnerable group also lowers the other's benefit | **supported** |
| Are recommended locations sensitive to assumptions? | Strategy *ranking*: robust to cap, tie order and evaluation model (except the narrow MT vs Population-first gap). *Selected cells*: sensitive to the planting cap (Jaccard 0.39–0.69). Canopy gap first is sensitive to tie order. *Magnitudes*: sensitive to the E3 scenario (× 0.551) and the evaluation model (−4 to −15 %) | locations should be read as indicative areas, not site lists |

## Final figures, maps and spatial data (`outputs/final/`)

- **Figures:** `fig_lst_periods.png`, `fig_shap.png`, `fig_cv_residuals.png`, `fig_historical_validation.png`, `fig_strategy_curves.png`, `fig_strategy_maps_200ha.png`, `fig_maps.png`.
- **Rasters** (100 m, EPSG:32618): `lst_now.tif`, `canopy_now.tif`, `cooling_potential.tif` (model-estimated local LST cooling at +20 pp), `cooling_model_targeted_200ha.tif`.
- **Vector:** `priority_cells_200ha.gpkg` (recommended cells, model-targeted, 200 ha), `siting_cells_200ha_all_strategies.gpkg` (all strategies); table `priority_tracts_200ha.csv`.
- **Tables:** `table_unet_test`, `table_unet_cell_agreement`, `table_lst_model_cv`, `table_cv_robustness`, `table_shap_importance`, `table_historical_validation`, `table_historical_validation_robustness`, `table_score_ties`, `table_siting_strategies`, `table_random_seeds`, `table_budget_compliance`, `table_h3_judgement`, `table_hypotheses_ext`, `table_h4_robustness`, `table_equity_strategies`, `table_strategy_overlap_200ha`, `table_sensitivity_model`, `table_sensitivity_cap`, `table_sensitivity_tie_order`, `table_sensitivity_eval_model` (all `.csv`), plus `unet_tile_split.csv`, `key_numbers.json`, `manifest.json`.


# Scope revision A3 (2026-12-01): results as reported in the final report v2

> No new run. A3 regroups the research questions and adds maps made from the saved run-3 200 ha allocations. All earlier sections above stay as recorded. Group-targeted siting (E7/H5) is archived as exploratory analysis.

| A3 research question | answer | hypotheses |
|---|---|---|
| RQ1 temperature prediction | LightGBM spatial-CV R² 0.862, RMSE 1.66 °C; robust to 2/4 km blocks and nested CV. Random forest is close (0.859) | H1 supported |
| RQ2 cooling potential and historical validation | model −0.652 vs history −0.359 °C per +10 pp (≈ 1.8×), same direction, CIs do not overlap; local cooling at full capacity median 0.49 °C | H2 partly consistent |
| RQ3 tree planting site selection | 200 ha: Population × Heat 695,368 > Population-first 688,758 > Model-targeted 662,043 person-°C ≫ HVI-first, Hottest-first, Random, Cooling-only, Canopy-gap | H3 supported; H4 not supported |

## Recommended planting locations (`final_visualization/data/v2/`, `final_visualization/gis/`)

- **Population × Heat, 200 ha.** 1,005 cells, 58 neighbourhoods, 124 census tracts. Top 10 neighbourhoods receive 56.5 % of the benefit and 53.6 % of the canopy.
  - Leading neighbourhoods by benefit: Lower Moyamensing 67,352 person-°C (15.8 ha), Cobbs Creek 57,234 (17.0 ha), Upper Kensington 56,641 (16.4 ha), Whitman, Rittenhouse, Hunting Park, West Passyunk, Olney, East Passyunk, Haddington.
  - Benefit inside selected cells is 540,746 of 695,368 person-°C (78 %); the rest is spill-over.
- **Selected-cell characteristics** (mean over cells, `selected_cell_characteristics_200ha.csv`).

  | cells | LST °C | canopy % | residents/ha |
  |---|---|---|---|
  | all analysed | 39.7 | 19.5 | 45 |
  | Population × Heat | 44.0 | 6.2 | 159 |
  | Population-first | 42.7 | 8.0 | 169 |
  | Model-targeted | 43.7 | 4.2 | 152 |
  | Hottest-first | 46.5 | 3.4 | 48 |

- **Leading-strategy agreement.**
  - Jaccard: Population × Heat–Population-first 0.456; Population × Heat–Model-targeted 0.400; Population-first–Model-targeted 0.318.
  - 430 cells are chosen by all three, 411 by two and 927 by one (union 1,768).
  - Lower Moyamensing, Upper Kensington, Whitman and Rittenhouse are in the top five neighbourhoods under all three strategies.
- Neighbourhood polygons: OpenDataPhilly *open-geo-data* (159 polygons), used only for naming and summaries.
