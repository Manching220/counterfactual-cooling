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

### Run 1 (local, Windows, RTX 3060 Laptop 6 GB) — 2026-11-30, in progress
- run2: stopped at canopy step. Two bugs were found and fixed in commit d32fee2:
  - Clear-scene filter: cloudy pixels were excluded from the denominator, so every scene passed.
  - Class-field detection: pandas string dtype was not recognised.
- run3 after the fix: Landsat scenes kept A 12/17, B 11/16, C 13/23. `CLASS_FIELD` = CLASS_NAME (No Change 313,100 / Loss 214,961 / Gain 137,687 polygons). Canopy 2008 20.1 %, 2018 18.9 %. Overture buildings 548,292, height known for 98 %.
- run3 then stopped at the population step: the Census API now requires a key. Switched to the SVI 2022 fallback (DATA_SPEC amendment).
