# Counterfactual Cooling

**Where would new tree canopy cool the most vulnerable Philadelphians?**

Most urban-heat studies answer *where it is hot*. A planting programme also asks *where might added canopy give the largest land surface cooling for the most residents?* This project answers that as a **hypothetical intervention scenario analysis based on a predictive model**. It does four things:

1. Maps present-day canopy from NAIP aerial imagery with a U-Net.
2. Learns how canopy, buildings, water and terrain relate to summer land surface temperature (LST) at 100 m.
3. Checks how far historical observations of canopy change in 2008–2018 support the size of the model-estimated cooling (historical observational validation).
4. Compares siting strategies under the same additional canopy area budget, scored by the population-weighted land surface cooling benefit (person-°C).

**What it does not claim.** It keeps three things apart:
- predictive accuracy (strong);
- scenario plausibility (partly supported by history);
- causal identification (not established).

LST is not air temperature or felt heat. Person-°C (Σ estimated residents × max(0, model-estimated LST decrease)) is an index for comparing scenarios. The budget is hypothetical long-term canopy area, not money.

**Final research version:** commit `b881a2d` (tag `v1.0-final`), outputs in [outputs/final/](outputs/final/), record in [docs/FINAL_VERSION.md](docs/FINAL_VERSION.md).

*AI for Urban Sustainability (University of Pennsylvania), final project.*

## Research questions

| | question | answered by |
|---|---|---|
| RQ1 | How well do physical properties explain summer LST under spatial cross-validation, compared with simple baselines? | `table_lst_model_cv.csv`, `fig_shap.png` |
| RQ2 | Does the model-estimated LST cooling per +10 pp canopy agree with the observed 2008→2018 change (historical observational validation, with a negative control)? | `table_historical_validation.csv` |
| RQ3 | Under a fixed additional canopy area budget, how does model-targeted siting compare with siting by heat, HVI, canopy gap, population (H4) or at random, for all residents, residents 65+ and residents below poverty (H5)? | `table_siting_strategies.csv`, `table_hypotheses_ext.csv` |

## Pipeline

```
Landsat C2 L2 (3 periods) ─┐
PPR canopy 2008/2018 ──────┼─► 100 m grid ─► LST model (LightGBM, monotone canopy) ─► SHAP
Overture buildings, DEM ───┤        │                    │
ACS population, City HVI ──┘        │                    ├─► historical observational validation 2008→2018 (+ negative control)
NAIP ─► U-Net canopy (2 m) ─────────┘                    └─► hypothetical canopy scenarios ─► budgeted siting (8 strategies + 2 equity variants + random)
                                                                                     └─► sensitivity (grid, period, cap, tie order, eval model, CV blocks)
```

## Status

| step | status |
|---|---|
| Research design, data spec, experiment protocol | written and committed **before** any model output ([docs/](docs/)) |
| Pipeline notebook | committed ([notebooks/counterfactual_cooling.ipynb](notebooks/counterfactual_cooling.ipynb)) |
| First full run | **done** — run 1 (local, RTX 3060 Laptop), 2026-11-30; outputs and manifest in [outputs/](outputs/), log in [docs/RUN_LOG.md](docs/RUN_LOG.md) |
| Results | [docs/RESULTS.md](docs/RESULTS.md) |
| Extension (amendment A1, run 2b) | strategy decomposition (E6) and equity targeting (E7); outputs in [outputs/run2/](outputs/run2/) |
| Rigour review + final run (amendment A2, run 3) | terminology, robustness checks; **final version** in [outputs/final/](outputs/final/), [docs/FINAL_VERSION.md](docs/FINAL_VERSION.md) |
| Final report | [report/final_report.pdf](report/final_report.pdf) (source `final_report.md`), consistency check in [report/CONSISTENCY_CHECK.md](report/CONSISTENCY_CHECK.md) |
| Final figures, maps, GIS | [final_visualization/](final_visualization/) with [FIGURE_INVENTORY.md](final_visualization/FIGURE_INVENTORY.md) |

## Key results (final version, run 3 — identical to run 1 / run 2b where shared)

| | result | judgement |
|---|---|---|
| E1 canopy segmentation | U-Net test IoU **0.699** vs NDVI threshold 0.528; cell-fraction R² 0.968 (test blocks) | U-Net used for 2025 canopy |
| E2 predictive accuracy (RQ1) | spatial-CV R² **0.862** (RMSE 1.66 °C) vs NDVI-only linear 0.701; 4 km blocks 0.847; nested CV 0.862 | H1 supported, robust |
| E3 historical observational validation (RQ2) | observed **−0.36 °C** [−0.42, −0.22] vs model-estimated −0.65 °C [−0.69, −0.61] per +10 pp canopy; negative control −0.20 °C. Gap robust to out-of-fold, monotone-free and 4 km checks | **partly consistent**; × 0.551 shown only as an illustrative scenario |
| E4 siting (RQ3), 200 ha | model-targeted **662k** person-°C vs HVI-first 268k, hottest-first 206k, canopy-gap 113k, random 165k | H3 supported at all budgets |
| E6 does AI add value beyond population? | Population × heat 695k, Population-first 689k vs model-targeted 662k (200 ha); Cooling-only 128k | **H4 not supported** in all 19 robustness variations |
| E7 equity | 65+-targeting: +27 % for 65+, −14 % overall; poverty-targeting: +33 % for the poverty group, −14 % overall (200 ha) | **H5 trade-off** at every budget |
| Sensitivity | strategy ranking stable across caps 0.1–0.3, tie order and evaluation model; selected cells change with the cap (Jaccard 0.39–0.69) | rankings robust, locations indicative |

Full results and the answers to each question: [docs/RESULTS.md](docs/RESULTS.md) (final section).

## Run

Open the notebook in Colab directly from GitHub:

```
https://colab.research.google.com/github/Manching220/counterfactual-cooling/blob/main/notebooks/counterfactual_cooling.ipynb
```

Then choose *Runtime → Change runtime type → T4 GPU* and *Run all*. All data are public and are downloaded by the notebook. Intermediate results are cached in Google Drive (`MyDrive/counterfactual_cooling/`), so a re-run skips finished steps. A first run takes roughly 1.5–3 hours, mostly for the NAIP downloads and U-Net training.

## Repository layout

```text
configs/   study.json — study area, periods, grid, scenario parameters, data URLs
docs/      RESEARCH_DESIGN.md, DATA_SPEC.md, EXPERIMENT_PROTOCOL.md (pre-registered + amendments A1, A2), RUN_LOG.md, RESULTS.md, FINAL_VERSION.md
notebooks/ counterfactual_cooling.ipynb — the full pipeline (Colab)
scripts/   freeze_manifest.py — SHA-256 manifest of inputs and outputs
report/    report_template.md → final report
data/      README only; raw and derived data are cached in Google Drive, not committed
outputs/   run 1 (root), run2a_superseded/, run2/ (run 2b), final/ (run 3 = final version); each with its manifest
```

## Principles (adapted from PACE)

1. **Freeze before evaluate.** The protocol, splits and metrics are committed before results exist. Results are added in later commits and never overwrite the protocol.
2. **Selection/audit separation.** Validation tiles and blocks choose settings; test tiles and blocks, and the 2008→2018 historical observational validation, grade them.
3. **Baselines and nulls everywhere.** NDVI threshold vs U-Net, NDVI-only linear model vs LightGBM, and four simple siting rules plus 200 random draws vs model-targeted siting.
4. **Declared constants.** Every parameter (grid size, planting cap, budgets, clear-scene threshold) is in `configs/study.json` with its reason, and is varied in the sensitivity analysis.
5. **Negative results are kept.** The historical observations show smaller cooling than the model, and the AI ranking does not beat population rules (H4). Both are reported, not tuned away.

## Run locally (Windows / macOS / Linux, NVIDIA GPU recommended)

```bash
conda create -n cooling -c conda-forge python=3.11 geopandas rasterio pyogrio odc-stac pystac-client planetary-computer lightgbm shap scikit-learn scipy matplotlib ipykernel requests pyarrow
conda activate cooling
pip install torch --index-url https://download.pytorch.org/whl/cu124   # or the CPU build
pip install overturemaps
python -u scripts/run_pipeline.py > run.log 2>&1
```

Data and outputs go to `~/counterfactual_cooling/run` (set `COOLING_ROOT` to change it).
