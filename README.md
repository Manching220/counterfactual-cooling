# Counterfactual Cooling

**Where should Philadelphia plant trees to maximize cooling benefits for residents?**

This project is a **model-based scenario analysis for urban tree planting site selection**. Heat maps show *where it is hot*. A planting programme also needs to know *where added canopy would lower land surface temperature for the most residents*. Here, *cooling benefit* means the population-weighted, model-estimated land surface cooling (person-°C = Σ residents × max(0, model-estimated LST decrease)). It is an index for comparing scenarios, not felt temperature or a health outcome. The project:

1. maps present-day tree canopy from NAIP aerial imagery with a **U-Net** (canopy mapping model);
2. predicts summer relative land surface temperature (LST) on a 100 m grid with **LightGBM** (temperature prediction model) from nine urban environmental features;
3. estimates cooling under hypothetical added canopy (counterfactual scenarios) and compares it with 2008–2018 history (historical observational validation);
4. compares **eight planting strategies** under the same additional canopy area budget (50–400 ha) and maps the recommended locations.

Machine learning is a tool here. The **model-targeted strategy** is a scoring rule designed by the researcher (residents × model-estimated cooling per unit canopy). It is not a trained ranking model or an AI agent, and no strategy is a global optimum.

**What it does not claim.** Predictive accuracy is strong. The scenario magnitudes are only partly consistent with history, and causation is not established. The recommended locations are preliminary, not field-verified.

**Versions.**
- **Final research version** (models and experiments): commit `b881a2d`, outputs in [outputs/final/](outputs/final/), record in [docs/FINAL_VERSION.md](docs/FINAL_VERSION.md).
- **Scope revision A3** (2026-12-01): three research questions; the equity extension is archived; recommendation maps are made from the saved 200 ha allocations. See [docs/EXPERIMENT_PROTOCOL.md](docs/EXPERIMENT_PROTOCOL.md).

*AI for Urban Sustainability (University of Pennsylvania), final project.*

## Research questions (after amendment A3)

| | question | answered by |
|---|---|---|
| RQ1 | How accurately can urban environmental features predict land surface temperature in Philadelphia? (H1) | `table_lst_model_cv.csv`, `table_cv_robustness.csv` |
| RQ2 | How much cooling could additional tree canopy provide, and how consistent are model estimates with historical observations? (H2) | `table_historical_validation*.csv`, `cooling_potential.tif` |
| RQ3 | Which planting strategies provide the greatest population-weighted cooling benefits under a fixed canopy-area budget? (H3, H4) | `table_siting_strategies.csv`, `table_h4_robustness.csv`, [final_visualization/](final_visualization/) maps |

The original RQ3/RQ4 are merged into RQ3. RQ5/H5 (group-targeted siting) is kept as an archived exploratory analysis (`table_equity_strategies.csv`). Hypotheses and decision rules are unchanged.

## Pipeline

```
Landsat C2 L2 (3 periods) ─┐
PPR canopy 2008/2018 ──────┼─► 100 m grid ─► LightGBM LST model (monotone in canopy)
Overture buildings, DEM ───┤        │                    │
ACS residents, City HVI ───┘        │                    ├─► historical observational validation 2008→2018 (+ negative control)
NAIP ─► U-Net canopy (2 m) ─────────┘                    └─► canopy scenarios ─► 8 siting strategies (50–400 ha) ─► recommended locations
                                                                                     └─► sensitivity (grid, period, cap, tie order, eval model, CV blocks)
```

## Status

| step | status |
|---|---|
| Research design, data spec, experiment protocol | written and committed **before** any model output ([docs/](docs/)) |
| Pipeline notebook | [notebooks/counterfactual_cooling.ipynb](notebooks/counterfactual_cooling.ipynb) |
| Runs | run 1 (2026-11-30); extension A1 (run 2b); rigour review A2 (run 3 = **final version**); log in [docs/RUN_LOG.md](docs/RUN_LOG.md) |
| Scope revision A3 (2026-12-01) | research questions regrouped, equity archived, new siting maps from saved run-3 outputs; no retraining |
| Final report | [report/final_report.pdf](report/final_report.pdf) (sources `final_report.md` / `.docx`); previous version in [report/archive_v1/](report/archive_v1/) |
| Final figures, maps, GIS | [final_visualization/](final_visualization/), [FIGURE_INVENTORY.md](final_visualization/FIGURE_INVENTORY.md) |
| Presentation, script, Q&A | [presentation/](presentation/) |

## Key results (final version)

| | result | judgement |
|---|---|---|
| U-Net canopy mapping | test IoU **0.699** vs NDVI threshold 0.528; cell-fraction R² 0.968 | 2025 canopy from U-Net |
| RQ1 temperature prediction | LightGBM spatial-CV R² **0.862**, RMSE **1.66 °C**; 4 km blocks 0.847; nested CV 0.862 (random forest 0.859, Appendix A of the report) | H1 supported |
| RQ2 historical validation | model **−0.652 °C** [−0.689, −0.613] vs history **−0.359 °C** [−0.420, −0.218] per +10 pp canopy; ≈ 1.8×; negative control −0.197 °C | **partly consistent** |
| RQ3 strategies, 200 ha | Population × Heat **695,368**, Population-first 688,758, Model-targeted 662,043 person-°C; HVI-first 268k, Hottest-first 206k, Random 165k, Cooling-only 128k, Canopy-gap 113k | H3 supported; H4 not supported (19/19 variations; one exception under the unconstrained evaluation model) |
| RQ3 where to plant | Population × Heat 200 ha: 1,005 cells in 58 neighbourhoods; top 10 neighbourhoods = 56 % of benefit (Lower Moyamensing, Cobbs Creek, Upper Kensington, …); 430 cells chosen by all three leading strategies | preliminary planning recommendations |

Full results: [docs/RESULTS.md](docs/RESULTS.md).

## Run

Open the notebook in Colab directly from GitHub:

```
https://colab.research.google.com/github/Manching220/counterfactual-cooling/blob/main/notebooks/counterfactual_cooling.ipynb
```

Then choose *Runtime → Change runtime type → T4 GPU* and *Run all*. All data are public and are downloaded by the notebook. Intermediate results are cached in Google Drive (`MyDrive/counterfactual_cooling/`), so a re-run skips finished steps. A first run takes roughly 1.5–3 hours, mostly for the NAIP downloads and U-Net training.

## Repository layout

```text
configs/   study.json — study area, periods, grid, scenario parameters, data URLs
docs/      RESEARCH_DESIGN.md, DATA_SPEC.md, EXPERIMENT_PROTOCOL.md (pre-registered + amendments A1, A2, A3), RUN_LOG.md, RESULTS.md, FINAL_VERSION.md
notebooks/ counterfactual_cooling.ipynb — the full pipeline (Colab)
scripts/   freeze_manifest.py — SHA-256 manifest of inputs and outputs
report/    final_report.md / .docx / .pdf (v2); archive_v1/ = previous report
final_visualization/  figures (v2 + archive_v1), figure data, GIS, figure code
presentation/         slides, speaker script, cue cards, Q&A
data/      README only; raw and derived data are cached in Google Drive, not committed
outputs/   run 1 (root), run2a_superseded/, run2/ (run 2b), final/ (run 3 = final version); each with its manifest
```

## Principles (adapted from PACE)

1. **Freeze before evaluate.** The protocol, splits and metrics are committed before results exist. Results are added in later commits and never overwrite the protocol.
2. **Selection/audit separation.** Validation tiles and blocks choose settings; test tiles and blocks, and the 2008→2018 historical observational validation, grade them.
3. **Baselines and nulls everywhere.** NDVI threshold vs U-Net, NDVI-only linear model vs LightGBM, and four simple siting rules plus 200 random draws vs model-targeted siting.
4. **Declared constants.** Every parameter (grid size, planting cap, budgets, clear-scene threshold) is in `configs/study.json` with its reason, and is varied in the sensitivity analysis.
5. **Negative results are kept.** The historical observations show smaller cooling than the model, and the model-targeted strategy does not beat population-based strategies (H4). Both are reported, not tuned away.

## Run locally (Windows / macOS / Linux, NVIDIA GPU recommended)

```bash
conda create -n cooling -c conda-forge python=3.11 geopandas rasterio pyogrio odc-stac pystac-client planetary-computer lightgbm shap scikit-learn scipy matplotlib ipykernel requests pyarrow
conda activate cooling
pip install torch --index-url https://download.pytorch.org/whl/cu124   # or the CPU build
pip install overturemaps
python -u scripts/run_pipeline.py > run.log 2>&1
```

Data and outputs go to `~/counterfactual_cooling/run` (set `COOLING_ROOT` to change it).
