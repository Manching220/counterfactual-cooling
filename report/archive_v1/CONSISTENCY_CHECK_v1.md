# Final report ↔ final results: consistency check (2026-12-01)

Source of truth: `outputs/final/` (run 3, amendment A2). The script is the last two cells of `final_visualization/code/figure_notebook.ipynb`, and its results are in `final_visualization/data/report_consistency_checks.csv`.

## 1. Automated checks

**77 literal-number checks.** The script searched `final_report.md` for each of these values:
- all 32 benefit values in the strategy table (8 strategies × 4 budgets);
- all 15 equity-table entries (person-°C with per-capita cooling);
- U-Net metrics, LST-model R², CV-robustness R², historical slopes and confidence intervals, and SHAP values.

**Result: 74 matched exactly, 3 differed only in rounding, and 1 was a real error.**
- **Rounding.** For three per-capita values, the stored table value is rounded to 4 decimals. Recomputing from the unrounded totals confirms the report's 3-decimal values: 0.416, 0.366 and 0.488.
- **Error, fixed.** Population × heat per-capita cooling for all residents was 0.437. The correct value is 695,368 / 1,593,208 = 0.436. It is now corrected in the report and in `docs/RESULTS.md`.

**Derived numbers recomputed from the tables:**

| Report statement | Recomputed |
|---|---|
| Model-targeted is 15–17 % below the population rules at 50 ha | 14.7 % (vs Population-first), 16.6 % (vs Population × heat) |
| H3 ratios at 200 ha: 2.5 / 3.2 / 5.9 | 2.47 / 3.21 / 5.88 |
| Historical ÷ model slope: 0.52–0.59 | 0.520 – 0.592 |
| E3-scaled model-targeted at 200 ha: ≈365k | 365,057 |
| Cap-0.1 Jaccard: 0.39–0.51 | 0.392 – 0.509 |
| Share of residents with ≥ 0.5 °C, 200 ha: 18.1 vs 16.8 % | 0.1813 / 0.1683 / 0.1683 |
| H4 supported in any robustness variation | False |

**Text scans:**
- **Placeholders** ("____", TODO, TBD): none.
- **Retired terms:** "natural experiment", "optimal planting" and "investment budget" do not occur.
- **"Causal cooling":** occurs twice, both times in negations ("does not identify causal cooling effects"; "must not be read as proof of causal cooling").

## 2. Manual checks

- **Figure numbering:** Figures 1–10 are each cited in the text before or beside their caption. The mapping to the phase-3 brief's numbering is in `final_visualization/FIGURE_INVENTORY.md`.
- **Research questions:** RQ1–RQ5 are each answered in Sections 5 and 8, with a verdict for each.
  - H1 supported.
  - H2 partly consistent.
  - H3 supported.
  - H4 not supported.
  - H5 supported.
  - Causal identification: insufficient evidence (outside the design).
- **Original vs extension experiments:** Section 2 table (Origin column) and Appendix A.
- **Data sources:** documented in the Section 3 table and the References.
- **Figure-only numbers:** numbers stated only in figures or captions (e.g. 2,162 cells ≥ 0.5 °C, 617 cells > 2.5 °C, 94.9 % at cap, tier counts 430 / 212 / 388, top-10 tract shares 22 % / 25 %) were computed in the figure cells from the final-run figure data and printed in their outputs.
- **References:** every literature reference was checked against PubMed (Ziter 2019, Hsu 2021, McDonald 2021, Iungman 2023, Ploton 2020) or the publisher / journal / proceedings page (Bowler 2010, Hoffman 2020, Roberts 2017, Voogt & Oke 2003, Lundberg 2020, Ronneberger 2015, Ke 2017, Lundberg & Lee 2017, Pedregosa 2011). No reference is unverified. Data-source URLs and the USGS Landsat dataset DOIs come from the official pages.

## 3. Known caveats in the report (deliberate, not errors)

- Mean model-estimated cooling "in treated cells" includes spill-over from neighbouring treated cells.
- The report has no course-specific format: the course repository contains no Final Project specification, so the phase-3 structure was used.
