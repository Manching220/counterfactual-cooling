# Final figures, maps and data: inventory (v2, amendment A3, 2026-12-01)

Every figure is drawn from the **final research version** (run 3, amendment A2): tables in `outputs/final/` and the run-3 figure-data export. Version v2 follows the scope revision A3: three research questions, group-targeted siting archived, model comparison in the appendix, and new recommendation maps. The maps are built from the saved 200 ha allocations (`add200__*`, `eff200__*`), which reproduce the run-3 benefits exactly. No model was retrained. The v1 figure set is kept in `figures/archive_v1/` and its data in `data/` (top level).

**Formats.** Each figure has a 300 dpi PNG and a vector PDF, laid out at 7.2 in page width. Slide versions (14 pt text) are in `presentation/img/`.

**Conventions.**
- One colour per strategy: Population × Heat `#D55E00`, Population-first `#E69F00`, Model-targeted `#0B5FA5`, HVI-first `#CC79A7`, Hottest-first `#882255`, Cooling-only `#56B4E9`, Canopy-gap-first `#009E73`, Random grey.
- Maps share one extent and the city outline, with a scale bar and north arrow.

**Code.** `code/figure_notebook_v2.ipynb` holds the v2 cells with their recorded outputs. It restores the v1 notebook state (`code/figure_notebook.ipynb`, cells 11–80) and uses `code/figkit.py`.

| Report figure | File (`figures/`) | Content | Source | Data |
|---|---|---|---|---|
| Fig. 1 | `fig01_study_area` | LST 2021–24, canopy 2025, residents per ha, City HVI | E0, E1, ACS, HVI | `data/fig01_study_area_summary.csv` |
| Fig. 2 | `fig02_workflow` | Workflow: data → models → validation → scenarios and siting | protocol | — |
| Fig. 3 | `fig03_unet_segmentation` | U-Net vs NDVI on test tiles (10th/50th/90th percentile) | E1 | `data/fig03_unet_test_tile_iou.csv` |
| Fig. 4 | `fig04_lst_performance` | LightGBM predicted vs observed, residual map, CV robustness | E2, A2.1 | `data/fig04_lst_prediction.csv` |
| Fig. 5 | `fig05_historical_validation` | Historical observational validation 2008→2018 | E3, A2.2 | `data/fig06_*.csv` |
| Fig. 6 | `fig06_cooling_potential` | Capacity, local cooling potential, 200 ha scenario with spill-over | E4 | `data/fig07_cooling_potential_summary.csv` |
| Fig. 7 | `fig07_siting_strategies` | 8 strategies across budgets; 200 ha ranking; Model-targeted ÷ population strategies; cap sensitivity | E4, E6, A2.3 | `data/fig08_*.csv` |
| Fig. 8 | `fig08_recommended_locations` | **Population × Heat, 200 ha**: selected cells by added canopy over residents; estimated cooling; top-10 neighbourhoods | saved run-3 grids | `data/v2/neighbourhoods_population_x_heat_200ha.csv`, `data/v2/tracts_population_x_heat_200ha.csv`, `gis/recommended_cells_population_x_heat_200ha.gpkg` |
| Fig. 9 | `fig09_leading_strategies` | Population × Heat, Population-first, Model-targeted cells; agreement among the three | saved run-3 grids | `data/v2/leading_strategy_overlap_200ha.csv`, `gis/leading_strategies_cells_200ha.gpkg` |
| Fig. A1 | `figA1_lst_model_comparison` | Five-model comparison (appendix) | E2 | `data/fig04_lst_prediction.csv` |
| Fig. A2 | `figA2_shap` | SHAP importance and dependence (appendix) | E2 | `data/fig05_shap_importance.csv` |
| Fig. A3 | `figA3_archived_equity` | Archived: group-targeted variants (E7/H5) | E7 | `data/fig09_*.csv` |
| Fig. A4 | `figA4_model_targeted_tracts` | Model-targeted 200 ha by agreement tier and top-10 tracts | E4, E6 | `data/fig10_tracts_model_targeted_200ha.csv` |

## GIS layers (EPSG:32618 unless stated)

- **`gis/recommended_cells_population_x_heat_200ha.gpkg`** (layer `cells`): 1,005 cells of 100 m. Fields:
  - `neighbourhood`, `tract_geoid`;
  - `residents`, `lst_2021_24_C`, `canopy_2025_pct`;
  - `added_canopy_pp`, `cooling_C` (model-estimated LST decrease in the cell), `benefit_person_C`;
  - flags `sel_pop_x_heat`, `sel_pop_first`, `sel_model_targeted` and `n_leading` (0–3).
- **`gis/leading_strategies_cells_200ha.gpkg`**: the 1,768 cells selected by any of the three leading strategies, with the same flags.
- **`gis/recommended_cells_model_targeted_200ha.gpkg`, `gis/tracts_model_targeted_200ha.gpkg`**: v1 layers, kept.
- **`gis/philadelphia_neighborhoods.geojson`** (EPSG:4326): OpenDataPhilly *open-geo-data* Philadelphia neighbourhoods, 159 polygons, retrieved 2026-12-01; used only for naming and summaries (cell centre in polygon).
- Every strategy's 200 ha cells: `outputs/final/siting_cells_200ha_all_strategies.gpkg`.

Recommended cells are preliminary planning recommendations from a model-based scenario. They are not verified by engineering survey, land-ownership checks or field assessment of planting feasibility.
