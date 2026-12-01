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
