# Run log

Each run gets one dated entry: environment, what was checked (E0), choices made at run time (e.g. `CLASS_FIELD`, `HVI_FIELD`), anything that failed and how it was fixed, and the manifest hash. Entries are appended, never edited.

## Template

```
### Run N — YYYY-MM-DD
- Environment: Colab, GPU ____, notebook commit ____
- Landsat scenes kept: A ____ / B ____ / C ____
- Canopy 2008 / 2018: ____ % / ____ %
- Mapped population vs ACS: ____ / ____
- Buildings with known height: ____ %
- NAIP years: train ____, now ____
- CLASS_FIELD = ____ ; HVI_FIELD = ____
- Problems and fixes: ____
- E1 judgement (U-Net used?): ____
- E3 judgement: consistent / partly consistent / inconsistent
- outputs/manifest.json sha256: ____
```

### Run 1 (local, Windows, RTX 3060 Laptop 6 GB) — 2026-11-30, completed (run5)
- run2: stopped at canopy step. Two bugs were found and fixed in commit d32fee2:
  - Clear-scene filter: cloudy pixels were excluded from the denominator, so every scene passed.
  - Class-field detection: pandas string dtype was not recognised.
- run3 after the fix: Landsat scenes kept A 12/17, B 11/16, C 13/23. `CLASS_FIELD` = CLASS_NAME (No Change 313,100 / Loss 214,961 / Gain 137,687 polygons). Canopy 2008 20.1 %, 2018 18.9 %. Overture buildings 548,292, height known for 98 %.
- run3 then stopped at the population step: the Census API now requires a key. Switched to the SVI 2022 fallback (DATA_SPEC amendment).
- run4 completed with an HVI field mis-detected as `hsi_score` and SVI population. Fixed in 9b8eb1d and 2b7be1d. run4 outputs are kept locally in `run/outputs_run4` and are **not** the reported results.
- run5 (**reported run**), code 2b7be1d: population from the ACS Census API (key set locally in `run.bat`, never committed). `HVI_FIELD` = hvi_score. NAIP, U-Net and Landsat caches were reused from run4 (NAIP completion markers added by hand after verifying both mosaics finished). PIPELINE_EXIT 0. Manifest: 24 inputs, 24 outputs.
- Only the HVI-first and population-weighted numbers differ between run4 and run5. HVI-first at 200 ha: 230,579 (hsi_score) → 269,022 (hvi_score). All other judgements are unchanged.
- Environment notes:
  - `KMP_DUPLICATE_LIB_OK=TRUE` (OpenMP clash between torch and LightGBM on Windows).
  - After a successful run, conda's batch wrapper can print "'capture-output' is not recognized" (exit 9009). This is harmless; the pipeline had already finished and written its outputs.
  - `CLASS_FIELD` shows `null` in the manifest because the canopy raster was read from cache. The detected field was `CLASS_NAME`.
- E1: U-Net used. E3: partly consistent (rescale 0.551); negative control −0.197 °C (not ≈ 0, see RESULTS.md). H3: supported at all budgets.

### Run 2a (extension, amendment A1) — 2026-12-01, superseded
- Code ba9c01f; outputs in `outputs/run2a_superseded/` (tables only). Upstream results (E1–E3) were identical to run 1.
- **Superseded because the budget check failed.** Added canopy was 100.0004 ha and 200.0019 ha for the 100 / 200 ha budgets (49.9999 and 399.994 ha for the others). Cause: the remaining budget was accumulated in float32 (NumPy 2 keeps float32 when a Python float is combined with a float32), so rounding error built up over ~1,000 cells. The error (≤ 0.002 ha) is far below anything that matters for results, but it breaks the A1.1 tolerance (1e-6 ha). Fixed by float64 accounting.
- **Tie-breaking found to matter for Canopy gap first.** Many candidate cells have exactly 0 canopy and tie on the score. Run 1 (quicksort) and run 2a (stable sort) ordered the ties differently: 50 ha gave 26,671 vs 6,791 person-°C. Fixed by breaking ties with a fixed seeded random order for every strategy (`TIEBREAK`, seed 43). Ties are reported in `table_score_ties.csv`. This is a methodological finding: rules with many tied scores are not fully specified without a tie rule.
- Run 2a results are kept for transparency and are not reported as findings.

### Run 2b (extension, amendment A1) — 2026-12-01, reported
- Code e8f5aba (float64 budget accounting, seeded tie-break), output folder `run/outputs_run2b` → repository `outputs/run2/`. PIPELINE_EXIT 0. Manifest: 24 inputs, 31 outputs.
- E0–E3 identical to run 1. All budget checks pass (exactly 50 / 100 / 200 / 400 ha; no plantable excess; canopy ≤ 1).
- H3: supported at all budgets (unchanged). **H4: not supported at any budget.** H5: trade-off at every budget for both groups.
- Small changes in the original strategies vs run 1 come from the budget correction (run 1 overshot by up to ~0.2 ha) and, for Canopy gap first and HVI first, from the new tie-break.

### Run 3 (final version, amendment A2) — 2026-12-01, reported
- Code 0f8e12f (A2 registered in the same commit before launch). Launcher `run3.bat` downloads the repository zip from GitHub, so the code run is the committed code: the downloaded `counterfactual_cooling.py` was 79,988 bytes, the same size as the commit. Output folder `run/outputs_final` → repository `outputs/final/`. Log `run8.log`. PIPELINE_EXIT 0. Manifest: 24 inputs, 36 outputs.
- Duration about 15 min, 06:47–07:02 UTC. U-Net and data steps used the cache.
- Every value shared with run 2b is identical (max absolute difference 0.0 in `table_siting_strategies.csv`). E0–E3 are identical to run 1. All budget checks pass.
- New A2 outputs:
  - `table_cv_robustness.csv`, `table_historical_validation_robustness.csv`;
  - `table_sensitivity_tie_order.csv`, `table_h4_robustness.csv`, `table_sensitivity_eval_model.csv`;
  - `table_sensitivity_cap.csv`, now extended to all strategies.
- Renamed outputs: `table_natural_experiment.csv` → `table_historical_validation.csv`; `fig_natural_experiment.png` → `fig_historical_validation.png`. Benefit columns "rescaled" → "E3-scaled scenario".
- H4 not supported in any of 19 robustness variations. Under the monotone-free evaluation model, model-targeted edges population-first by 0.6 % but still trails population × heat.
- Documentation correction made at the same time: RESULTS (run 2b section) said the population rules deliver "2–17 % more" than model-targeted. The ratios give "model-targeted is 2–17 % lower" (equivalently, the rules deliver 2–20 % more). The text was reworded; no number changed.

### Figure-data export (phase 3) — 2026-12-01
- Code 5bef0aa adds section 16 (`COOLING_FIGDATA=1`), which writes arrays for the report figures to `figure_data/`. It adds no experiment and changes no result. Output folder `run/outputs_figdata`, log `run9.log`, PIPELINE_EXIT 0.
- Checked against run 3: inputs identical; every table, raster and `key_numbers.json` identical (SHA-256). Three files differ: `fig_shap.png` (rendering), and two GeoPackages, whose bytes change because they store file timestamps.
- Report figures: `final_visualization/`. Report consistency check: `report/CONSISTENCY_CHECK.md`. One documentation fix: Population × heat per-capita cooling for all residents at 200 ha is 0.436, not 0.437 (`docs/RESULTS.md`).


### Scope revision A3: recommendation maps (no new run) — 2026-12-01

- Inputs: the run-3 figure-data export (`grids_100m.npz`, `tracts.gpkg`) and OpenDataPhilly neighbourhood polygons (`open-geo-data/philadelphia-neighborhoods`, 159 polygons, retrieved 2026-12-01; saved to `final_visualization/gis/philadelphia_neighborhoods.geojson`).
- Check: person-°C recomputed from the saved 200 ha grids equals `table_siting_strategies.csv` for all seven deterministic strategies (e.g. Population × Heat 695,368.04; Model-targeted 662,042.64).
- Outputs: `final_visualization/figures/` v2 figure set, `final_visualization/data/v2/`, `final_visualization/gis/` v2 layers, and the code in `final_visualization/code/figure_notebook_v2.ipynb`. Models and `outputs/final/` are unchanged.
