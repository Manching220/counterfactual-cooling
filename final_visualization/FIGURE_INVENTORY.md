# Final figures, maps and data — inventory

Every figure is drawn from the **final research version** (run 3, amendment A2):

- **Tables:** `outputs/final/`.
- **Figure data:** arrays exported by section 16 of `notebooks/counterfactual_cooling.py` (`COOLING_FIGDATA=1`). The export run used the same code and cached inputs as run 3, and all of its tables and rasters are byte-identical to `outputs/final/`.
- **What differs:** only the GeoPackage files and the notebook's own SHAP plot, because of file timestamps and plot rendering.

**Formats:** each figure is provided as a 300 dpi PNG (report, slides) and a vector PDF (editing), and is laid out at a page width of 7.2 in.

**Shared conventions:**
- One colour per strategy across all figures. Model-targeted (AI) is always the dark-blue focal line.
- Maps use one extent and the city outline, with scale bar and north arrow on the first map of each figure.
- Maps that are compared directly share one colour scale.

**Code:** `code/figure_notebook.ipynb`, every figure cell with its recorded output; `code/figkit.py`, palette and map helpers.

| Report no. | Phase-3 brief no. | File (`figures/`) | Content | Experiment / source | Data (`data/`, `gis/`) |
|---|---|---|---|---|---|
| Fig. 1 | Figure 1 | `fig01_study_area` | Study area; LST 2021–24; canopy 2025; residents, 65+, below poverty per ha; City HVI | E0, E1; ACS, HVI | `fig01_study_area_summary.csv` |
| Fig. 2 | (workflow) | `fig02_workflow` | Technical workflow: data → AI models → validation → decision support | protocol E1–E7, A2 | — |
| Fig. 3 | Figure 2 | `fig03_unet_segmentation` | NAIP, City label, NDVI baseline and U-Net on tiles at the 10th/50th/90th percentile of IoU; per-tile IoU for all test tiles | E1 (`table_unet_test.csv`) | `fig03_unet_test_tile_iou.csv` |
| Fig. 4 | Figure 3 | `fig04_lst_prediction` | Five-model comparison (spatial vs random CV); observed vs out-of-fold predictions; residual map; CV robustness | E2, A2.1 | `fig04_lst_prediction.csv` |
| Fig. 5 | Figure 4 | `fig05_shap` | Mean \|SHAP\| by feature and scale; dependence plots for building cover 300 m and canopy in cell / 300 m / 700 m | E2 SHAP | `fig05_shap_importance.csv` |
| Fig. 6 | Figure 5 | `fig06_historical_validation` | Decile curves; gain/loss net of the negative control; slope forest plot (10 variants) | E3, A2.2, E5 | `fig06_deciles.csv`, `fig06_gain_loss.csv`, `fig06_slopes.csv` |
| Fig. 7 | Figure 6 | `fig07_cooling_potential` | Plantable capacity; local model-estimated cooling at capacity and per +10 pp; model-targeted 200 ha scenario with spill-over | E4 scenario | `fig07_cooling_potential_summary.csv` |
| Fig. 8 | Figure 7 | `fig08_siting_strategies` | Benefit curves of 8 strategies plus random band; 200 ha ranking; model-targeted ÷ population rules; cap sensitivity | E4, E6, A2.3 | `fig08_benefit_by_budget.csv`, `fig08_h4_ratios.csv`, `fig08_cap_sensitivity.csv` |
| Fig. 9 | Figure 8 | `fig09_equity` | Recommended cells for 3 targets (all / 65+ / poverty); per-capita cooling by group; H5 trade-off by budget | E7 | `fig09_equity_200ha.csv`, `fig09_h5_tradeoff.csv` |
| Fig. 10 | Figure 9 | `fig10_recommended_areas` | Model-targeted 200 ha cells by agreement tier; top-10 tracts with canopy, benefit, HVI | E4, E6 | `fig10_tracts_model_targeted_200ha.csv`; `gis/recommended_cells_model_targeted_200ha.gpkg`, `gis/tracts_model_targeted_200ha.gpkg` |

## GIS layers (EPSG:32618)

- **`gis/recommended_cells_model_targeted_200ha.gpkg`**, layer `cells`: 1,030 cells of 100 m. Fields:
  - row, col;
  - `canopy_added_ha`;
  - `agreement_tier` (3 = also chosen by both population rules, 2 = by one, 1 = model-targeted only) and `tier_label`;
  - `model_est_cooling_C`;
  - residents, residents 65+, residents below poverty;
  - `canopy_2025`, `lst_2021_24_C`;
  - `GEOID`.
- **`gis/tracts_model_targeted_200ha.gpkg`**, layer `tracts`: 408 tracts with ACS fields and, per tract, the cells treated, `canopy_added_ha`, model-estimated `benefit_person_C` and `hvi_score`.
- **Other strategies:** the cells selected by every strategy at 200 ha are in `outputs/final/siting_cells_200ha_all_strategies.gpkg`. Rasters are in `outputs/final/*.tif`.

Recommended cells are model outputs for further study. They are not verified by engineering survey, land-ownership checks or field assessment of planting feasibility.

## Data notes

- Rows of `fig03_unet_test_tile_iou.csv` cover all 196 test tiles. The figure uses the 158 tiles with 5–60 % labelled canopy.
- `report_consistency_checks.csv` lists 77 automated checks of numbers quoted in `report/final_report.md` against `outputs/final/` (see `report/CONSISTENCY_CHECK.md`).
