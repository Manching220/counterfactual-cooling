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

## E3 — Natural experiment (RQ2)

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

*(none yet)*
