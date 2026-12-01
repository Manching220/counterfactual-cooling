# Counterfactual Cooling

**Where would new tree canopy cool the most vulnerable Philadelphians?**

Most urban-heat studies answer *where it is hot*. A planting programme needs a different answer: *where would one more hectare of canopy cool the most people?* This project turns that question into one that can be measured and tested. It does four things:

1. Maps present-day canopy from NAIP aerial imagery with a U-Net.
2. Learns how canopy, buildings, water and terrain shape summer land surface temperature (LST) at 100 m.
3. Checks the learned cooling effect against what actually happened where canopy changed in 2008–2018.
4. Compares tree-siting strategies under the same budget of new canopy.

*AI for Urban Sustainability (University of Pennsylvania), final project.*

## Research questions

| | question | answered by |
|---|---|---|
| RQ1 | How well do physical properties explain summer LST under spatial cross-validation, compared with simple baselines? | `table_lst_model_cv.csv`, `fig_shap.png` |
| RQ2 | Does the model's predicted cooling per +10 pp canopy agree with the observed 2008→2018 change (natural experiment, with a negative control)? | `table_natural_experiment.csv` |
| RQ3 | Under a fixed budget, how much more person-°C does model-targeted siting deliver than siting by heat, by HVI, by canopy gap or at random, for all residents, residents 65+ and residents below poverty? | `table_siting_strategies.csv` |

## Pipeline

```
Landsat C2 L2 (3 periods) ─┐
PPR canopy 2008/2018 ──────┼─► 100 m grid ─► LST model (LightGBM, monotone canopy) ─► SHAP
Overture buildings, DEM ───┤        │                    │
ACS population, City HVI ──┘        │                    ├─► natural experiment 2008→2018 (+ negative control)
NAIP ─► U-Net canopy (2 m) ─────────┘                    └─► counterfactual cooling ─► budgeted siting (4 rules + random)
                                                                                     └─► sensitivity (grid, period, cap, who counts)
```

## Status

| step | status |
|---|---|
| Research design, data spec, experiment protocol | written and committed **before** any model output ([docs/](docs/)) |
| Pipeline notebook | committed ([notebooks/counterfactual_cooling.ipynb](notebooks/counterfactual_cooling.ipynb)) |
| First full run | **done** — run 1 (local, RTX 3060 Laptop), 2026-11-30; outputs and manifest in [outputs/](outputs/), log in [docs/RUN_LOG.md](docs/RUN_LOG.md) |
| Results | [docs/RESULTS.md](docs/RESULTS.md) |
| Extension (amendment A1, run 2b) | strategy decomposition (E6) and equity targeting (E7); outputs in [outputs/run2/](outputs/run2/) |
| Report | template in [report/](report/) — interpretation to be written |

## Key results (run 1)

| | result | protocol judgement |
|---|---|---|
| E1 canopy segmentation | U-Net test IoU **0.699** vs NDVI threshold 0.528; cell-fraction R² 0.968 (test blocks) | U-Net used for 2025 canopy |
| E2 LST model (RQ1) | spatial-CV R² **0.862** (RMSE 1.66 °C) vs NDVI-only linear 0.701; random-CV R² 0.878 | H1 supported |
| E3 natural experiment (RQ2) | observed **−0.36 °C** [−0.42, −0.22] vs predicted −0.65 °C [−0.69, −0.61] per +10 pp canopy; negative control −0.20 °C | **partly consistent** → benefits also reported × 0.55 |
| E4 siting (RQ3), 200 ha | model-targeted **662k** person-°C vs HVI-first 269k, hottest-first 207k, canopy-gap 113k, random 164k (p95 172k) | H3 supported at all four budgets |
| E6 decomposition (run 2b, A1) | Population × heat 695k and Population-first 689k vs model-targeted 662k person-°C at 200 ha; Cooling-only 128k | **H4 not supported** at any budget |
| E7 equity (run 2b, A1) | 65+-targeting: +27 % for 65+, −14 % overall; poverty-targeting: +33 % for poverty group, −14 % overall (200 ha) | **H5 trade-off** at every budget |
| E5 sensitivity | 200 m grid R² 0.872; period transfer to 2021–24 R² 0.882; model-targeted beats hottest-first for planting caps 0.1/0.2/0.3 | direction robust |

## Run

Open the notebook in Colab directly from GitHub:

```
https://colab.research.google.com/github/Manching220/counterfactual-cooling/blob/main/notebooks/counterfactual_cooling.ipynb
```

Then choose *Runtime → Change runtime type → T4 GPU* and *Run all*. All data are public and are downloaded by the notebook. Intermediate results are cached in Google Drive (`MyDrive/counterfactual_cooling/`), so a re-run skips finished steps. A first run takes roughly 1.5–3 hours, mostly for the NAIP downloads and U-Net training.

## Repository layout

```text
configs/   study.json — study area, periods, grid, scenario parameters, data URLs
docs/      RESEARCH_DESIGN.md, DATA_SPEC.md, EXPERIMENT_PROTOCOL.md (pre-registered), RUN_LOG.md
notebooks/ counterfactual_cooling.ipynb — the full pipeline (Colab)
scripts/   freeze_manifest.py — SHA-256 manifest of inputs and outputs
report/    report_template.md → final report
data/      README only; raw and derived data are cached in Google Drive, not committed
outputs/   tables, figures and the run manifest copied back from Drive after a run
```

## Principles (adapted from PACE)

1. **Freeze before evaluate.** The protocol, splits and metrics are committed before results exist. Results are added in later commits and never overwrite the protocol.
2. **Selection/audit separation.** Validation tiles and blocks choose settings; test tiles and blocks, and the 2008→2018 natural experiment, grade them.
3. **Baselines and nulls everywhere.** NDVI threshold vs U-Net, NDVI-only linear model vs LightGBM, and four simple siting rules plus 200 random draws vs model-targeted siting.
4. **Declared constants.** Every parameter (grid size, planting cap, budgets, clear-scene threshold) is in `configs/study.json` with its reason, and is varied in the sensitivity analysis.
5. **Negative results are kept.** If the natural experiment disagrees with the model, that is reported and the siting benefits are qualified, not tuned away.

## Run locally (Windows / macOS / Linux, NVIDIA GPU recommended)

```bash
conda create -n cooling -c conda-forge python=3.11 geopandas rasterio pyogrio odc-stac pystac-client planetary-computer lightgbm shap scikit-learn scipy matplotlib ipykernel requests pyarrow
conda activate cooling
pip install torch --index-url https://download.pytorch.org/whl/cu124   # or the CPU build
pip install overturemaps
python -u scripts/run_pipeline.py > run.log 2>&1
```

Data and outputs go to `~/counterfactual_cooling/run` (set `COOLING_ROOT` to change it).
