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
