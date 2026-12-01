# Final research version (frozen 2026-12-01)

This file records the version that the report and presentation use. After it, no new model or experiment is added unless a critical error is found (protocol amendment A2).

## Scope revision A3 (2026-12-01)

The research version above is unchanged. Amendment A3 changes only how results are grouped and reported:
- three research questions;
- group-targeted siting archived;
- model comparison moved to an appendix.

It also adds maps and tables for the three leading strategies, built from the saved run-3 200 ha grids; these reproduce the run-3 benefits exactly. The report v2 (`report/final_report.*`), `final_visualization/` v2 files and `presentation/` follow A3. The earlier report is in `report/archive_v1/`.

## Identity

| item | value |
|---|---|
| Frozen commit | `b881a2d` (main). Git tag `v1.0-final` was created locally but could not be pushed from this session (push of tags refused); create it on GitHub at this commit |
| Code commit of the final run | `0f8e12f` (protocol amendment A2 registered in the same commit, before the run) |
| Pipeline source | `notebooks/counterfactual_cooling.py` (sha256 `98b00d3ae4d8917d41b1e9d85966e229fbe8f59f26d9ebdb3f3fa2e4cdfbbb83`); `.ipynb` generated from it |
| Final run | run 3, 2026-12-01, local Windows 11, RTX 3060 Laptop GPU; PIPELINE_EXIT 0 |
| Outputs | [`outputs/final/`](../outputs/final/), 37 files |
| Manifest | `outputs/final/manifest.json` (sha256 `d481483e704c1b9a8f2a415475dcaca77a3c9152b34fb2bb789527b3c86ea546`): SHA-256 of 24 cached inputs and 36 outputs |
| Earlier records (unchanged) | run 1 `outputs/` (original protocol); run 2a `outputs/run2a_superseded/`; run 2b `outputs/run2/` (amendment A1) |

## Configuration

- **Constants:** `configs/study.json` (mirrors the notebook).
- **Grid:** 100 m analysis grid and 2 m fine grid, EPSG:32618.
- **Landsat periods** (June–August, scenes ≥ 70 % clear):
  - A 2016–20, Landsat 8: 12 scenes;
  - B 2007–11, Landsat 5: 11 scenes;
  - C 2021–24, Landsat 8/9: 13 scenes.
  - Scene dates are in the manifest.
- **NAIP:** training year 2017, present year 2025.
- **LST model:** LightGBM on feature set M with a monotone constraint (non-increasing in canopy, canopy_300m and canopy_700m); `num_leaves=31, min_child_samples=20`, chosen by 1 km spatial CV; `n_estimators=600, learning_rate=0.03`.
- **Scenarios:** planting cap 0.20 per 1 ha cell; additional canopy area budgets 50 / 100 / 200 / 400 ha; the last cell receives only the remaining budget.
- **Seeds:**
  - global 42;
  - tie-break order 43 (sensitivity 44–46);
  - random siting seeds 0–4 × 100 draws;
  - bootstrap 1,000 draws (generator seeded by 42).
- **Population:** ACS 2018–2022 5-year via the Census API. Residents 65+ from B01001; poverty below 100 % from B17001 (tract rate × mapped residents). Population spread to cells by building footprint area. The API key is kept only in the local launcher, never in the repository.
- **HVI:** City HVI 2019, field `hvi_score`.

## Software

Python 3.11.18, LightGBM 4.7.0, PyTorch 2.6.0+cu124 (from the manifest). The environment is created with the commands in the README (conda-forge `cooling` environment). On Windows, `KMP_DUPLICATE_LIB_OK=TRUE` is set (DATA_SPEC amendment).

## Data versions

All inputs are public and listed in `docs/DATA_SPEC.md`; cached copies are hashed in the manifest. Overture buildings and the HVI layer are the versions downloaded on 2026-11-30 (no fixed release tag is recorded). The cache also holds two unused files from earlier runs: `landsat_*` without `v2` (before the clear-scene fix) and `acs_tracts.csv` (SVI fallback). They are hashed but not read.

## Execution status

| experiment | status |
|---|---|
| E0 data checks | run, passed |
| E1 U-Net canopy (cached model from run 1, re-applied) | run |
| E2 LST model CV + SHAP | run |
| A2.1 CV with 2 / 4 km blocks, nested CV, monotone-free diagnostic | run |
| E3 historical observational validation | run |
| A2.2 E3 robustness (out-of-fold, monotone-free, 2 / 4 km bootstrap, no-ΔNDBI, gain/loss) | run |
| E4 siting, E6 decomposition, E7 equity, budget compliance | run; all budgets exact |
| E5 sensitivity (200 m grid, period transfer) | run |
| A2.3 cap sensitivity, all strategies | run |
| A2.4 tie-order sensitivity | run |
| A2.5 evaluation-model sensitivity | run |
| Independent geographic hold-out (e.g. one district as test) | **not run**: the 4 km block CV was used instead (optional per the phase brief) |
| Colab re-run of the final code | **not run**; final run is local only |
| Field / air-temperature validation, quasi-experimental causal design | **not run**: outside the course project |

## Known limitations

1. **Not causal.** This is a scenario analysis with a predictive model. Canopy change in 2008–2018 was not random, and ΔNDBI only partly controls for co-occurring development.
2. **Model vs history.** Model-estimated cooling is about 1.8 × the historical slope (−0.652 vs −0.359 °C per +10 pp), with non-overlapping CIs. The gap is robust to every A2.2 check.
3. **Direction is built in.** The monotone constraint fixes the sign of the estimated change. Only its size is tested by history. The monotone-free model gives almost the same slope.
4. **Training overlap.** The period-A end of the historical comparison is the training target.
5. **Negative control and gain/loss asymmetry.** Cells without canopy change shifted −0.20 °C. Net of that offset, canopy gain cooled much less (−0.13 °C per +9.8 pp) than canopy loss warmed (+0.54 °C per −10.1 pp). Historical support for cooling from *added* canopy depends on the baseline chosen.
6. **Sensors and timing.**
   - Sensors: Landsat 5 TM vs Landsat 8 TIRS.
   - Timing: point-year canopy (2008, 2018) against 5-year LST windows.
   - Buildings: present-day footprints held fixed in both periods.
   - Present canopy: U-Net 2025 canopy, whereas the model was trained on the City 2018 layer (calibrated; period-transfer R² 0.882).
7. **LST ≠ air temperature ≠ felt heat.** Person-°C is a scenario-comparison index of land surface cooling.
8. **Population.** Dasymetric by building footprint area, including non-residential buildings; night-time residents only. Poverty counts use the tract rate (universe: persons with poverty status determined) × mapped residents. Groups overlap.
9. **Plantable space and budget.**
   - Plantable space is approximated as 1 − canopy − buildings − water. It ignores roads, utilities, soil, ownership and cost.
   - The cap is a declared scenario value, and selected cells change noticeably with it (Jaccard 0.39–0.69).
   - The budget is hypothetical long-term canopy area, not money or immediately achievable planting.
10. **Greedy local ranking.** Ranking uses the own-cell (local) approximation and ignores spill-over from clustering. This is a likely reason model-targeted trails population rules. The method was kept as registered, not tuned.
11. **Tie rules.** Rules with many tied scores (Canopy gap first, HVI first) need an explicit tie rule; Canopy gap first remains tie-sensitive.
12. **Reproducibility scope.** Two local runs (2b and 3) reproduce each other exactly. Downloads (Overture, HVI, STAC items) can change over time; the manifest hashes identify the inputs used.
