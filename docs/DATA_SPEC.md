# Data specification

All sources are public. Retrieval dates and file hashes are recorded in `outputs/manifest.json` after each run.

| id | layer | source | version / period | resolution | processing | role |
|---|---|---|---|---|---|---|
| D1 | Study area | US Census cartographic boundary, PA tracts (`cb_2022_42_tract_500k`), county 101 | 2022 | vector | union of tracts with land area > 0, UTM 18N (EPSG:32618) | boundary, tract join |
| D2 | Surface temperature, reflectance | Landsat Collection 2 Level-2 via Microsoft Planetary Computer (`landsat-c2-l2`) | B: 2007–11 (Landsat 5); A: 2016–20 (Landsat 8); C: 2021–24 (Landsat 8/9); June–Aug | 30 m (thermal acquired at 100/120 m) | QA mask (fill, dilated cloud, cirrus, cloud, shadow); scenes kept if ≥ 70 % clear land; ST → °C; relative LST = pixel − scene city median; per-pixel median composite; averaged to 100 m | target, NDVI/NDBI, water mask |
| D3 | Tree canopy change | City of Philadelphia, PPR Tree Canopy, 2008–2018 change layer (OpenDataPhilly) | 2008, 2018 | vector (from 3-inch imagery + LiDAR) | classes no change / gain / loss rasterised at 2 m; 2008 = no change + loss; 2018 = no change + gain; cell fractions | features, U-Net labels, historical observational validation |
| D4 | Aerial imagery | NAIP via Planetary Computer (`naip`) | year closest to 2018 (training); latest year (present) | 0.6 m → 2 m (area average) | R, G, B, NIR mosaic on the 2 m grid | U-Net input |
| D5 | Buildings | Overture Maps `building` theme | release at download | vector | footprint fraction (2 m rasterisation); height = `height` or 3.5 m × `num_floors`; area-weighted mean per cell; missing → city median + flag | features, dasymetric weights |
| D6 | Elevation | Copernicus DEM GLO-30 (`cop-dem-glo-30`) | — | 30 m | averaged to 100 m | feature |
| D7 | Population | ACS 2018–2022 5-year, tracts (Census API) | 2022 | tract | total (B01003), 65+ (B01001 male 20–25, female 44–49), poverty rate (B17001); spread to cells by building footprint area, by land area if a tract has no buildings | beneficiaries |
| D8 | Heat Vulnerability Index | City of Philadelphia, HVI by census tract (OpenDataPhilly) | 2019 | tract | rasterised to 100 m; field detected by name (override `HVI_FIELD`) | comparison strategy |

## Grid

- 100 m analysis grid, origin snapped to multiples of 100 m in EPSG:32618, covering the city bounds.
- 2 m fine grid with the same origin (50 × 50 fine pixels per cell).

## Analysis mask

A cell is analysed if it is inside the city, has valid relative LST in periods A and B, is less than 50 % water, and has all features defined.

## Known data issues to check on the first run

- **D3 class field:** detected automatically by values containing "gain" and "loss". Set `CLASS_FIELD` if detection fails.
- **D8 index field:** detected by name. Set `HVI_FIELD` if the wrong column is picked, and record the choice in RUN_LOG.md.
- **D5 heights:** Overture height coverage varies. The share of buildings with a known height is printed and goes into RUN_LOG.md.
- **D2 Landsat 5 vs 8:** different sensors. The relative LST reduces this; the residual is discussed in the limitations.

## Amendments

- **2026-11-30 — D7 population source.** The Census API now requires a key. Without `CENSUS_API_KEY`, tract population, residents 65+ and the poverty share come from the CDC/ATSDR SVI 2022 Pennsylvania file (`E_TOTPOP`, `E_AGE65`, `E_POV150`). SVI 2022 republishes the same ACS 2018–2022 estimates. Its poverty measure is **below 150 % of the poverty line**, not 100 %. The source used is recorded in `manifest.json` (`POP_SOURCE`).
- **2026-11-30 — local run environment.** On Windows, PyTorch and LightGBM load different OpenMP runtimes. The local launcher sets `KMP_DUPLICATE_LIB_OK=TRUE`. This is a known workaround and is noted as a limitation.
- **2026-12-01 — population group definitions (for E7).** Run 1 and run 2 use the Census API:
  - residents 65+ = sum of B01001 age 65+ cells (male 020–025, female 044–049);
  - poverty = B17001_002 / B17001_001 (below 100 % of the poverty line; universe: persons with poverty status determined), applied to the dasymetrically mapped residents of each tract.
  
  The SVI fallback defines 65+ the same way (`E_AGE65`) but measures poverty at **150 %** of the line (`E_POV150`), so results from the two sources are not directly comparable for the poverty group. Groups overlap (older residents in poverty) and are never added together.
