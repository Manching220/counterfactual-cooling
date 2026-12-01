# Research design

## 1. Problem

Extreme heat is Philadelphia's deadliest natural hazard. The City's Heat Vulnerability Index (HVI, 2019) and most heat-island maps rank places by *current exposure*. Tree-planting programmes have to decide *where new canopy should go*, and that depends on three things:

- **Cooling per hectare.** The same canopy cools a dense, low-canopy rowhouse block differently from a block that is already leafy.
- **Who benefits.** A cell with no residents can be very hot.
- **Spill-over.** Canopy cools its surroundings, not only its own cell.

A heat map cannot answer this. A predictive model of how canopy relates to land surface temperature can be used to compare *hypothetical* canopy scenarios, provided its scenario estimates are checked against historical observations as far as the data allow.

**Scope of the claims (amendment A2).** This is a hypothetical intervention scenario analysis built on a predictive LST model. Three questions are kept apart:

| concept | question | evidence in this project |
|---|---|---|
| Predictive accuracy | Does the model predict LST well in places it has not seen? | spatial CV (E2, A2.1) |
| Scenario plausibility | Is the model-estimated cooling in line with historical observations? | historical observational validation 2008→2018 (E3, A2.2) |
| Causal identification | Does added canopy *cause* the cooling, and by how much? | **not established**: canopy change was not randomly assigned, and the design cannot rule out confounding |

The benefits are model-estimated land surface cooling, not air temperature or felt heat, and are used to compare planning scenarios.

## 2. From the urban question to measurable quantities

| urban question | measurable quantity | unit |
|---|---|---|
| How hot is a place in summer? | median relative Landsat LST over clear June–August scenes | °C above / below the city median |
| How much canopy is there? | canopy fraction of a 100 m cell: City layer for 2008/2018, U-Net for the present | 0–1 |
| How much could be planted? | `min(cap, 1 − canopy − buildings − water)` | 0–1 of a 1 ha cell |
| How much might added canopy lower LST? | model-estimated cooling: prediction with added canopy minus prediction without (context recomputed) | °C of LST |
| Who benefits? | population-weighted land surface cooling benefit: Σ estimated residents × max(0, model-estimated LST decrease) (all residents, 65+, below poverty) | person-°C |
| How large a scenario? | additional canopy area budget: hypothetical long-term canopy area added, not money and not immediately achievable planting | ha |
| Do historical observations support the size of the estimate? | observed vs model-estimated Δ relative LST in cells whose canopy changed 2008→2018 | °C per +10 pp canopy |

## 3. Research questions and hypotheses

- **RQ1.** Do physical properties explain relative LST at 100 m under spatial CV?
  *H1:* LightGBM on manipulable features beats an NDVI-only linear model on spatial-CV RMSE. Random CV overstates R² relative to spatial CV.
- **RQ2.** Is the model-estimated cooling per +10 pp canopy consistent with historical observations of 2008→2018 canopy change (historical observational validation)?
  *H2:* the observed and predicted slopes have the same sign and overlapping 95 % block-bootstrap CIs, and cells with no canopy change show no systematic change (negative control).
- **RQ3.** Does model-targeted siting give a larger population-weighted land surface cooling benefit (person-°C) than simple rules under the same additional canopy area budget?
  *H3:* model-targeted > hottest-first, HVI-first, canopy-gap-first and the random 95th percentile, at every budget, for all three beneficiary groups.

Amendment A1 added H4 (does the model add value beyond population rules?) and H5 (efficiency–equity trade-off); amendment A2 added robustness checks only. Each hypothesis can fail. The protocol ([EXPERIMENT_PROTOCOL.md](EXPERIMENT_PROTOCOL.md)) fixes how each one is judged before results exist.

**Scope revision A3 (2026-12-01, after all results).** For the final report and presentation the questions are regrouped as RQ1 temperature prediction (H1), RQ2 cooling potential and historical validation (H2), and RQ3 tree planting site selection (H3, H4). H5 / equity targeting is kept as an archived exploratory analysis. Hypotheses and decision rules above are unchanged; see amendment A3 in [EXPERIMENT_PROTOCOL.md](EXPERIMENT_PROTOCOL.md).

## 4. Why these methods

| need | method | course link | alternative considered |
|---|---|---|---|
| Present-day canopy (City layer ends 2018) | U-Net on 2 m NAIP, labels from the 2018 City canopy | Lab 9 | NDVI threshold (kept as baseline) |
| Non-linear LST response, interactions | LightGBM with monotone (non-warming) canopy constraint | Labs 6–7 | random forest, linear (kept as baselines) |
| Honest accuracy on spatial data | 5-fold spatial CV, 1 km blocks | Lab 9 (spatial split) | random CV (reported to show leakage) |
| Interpretation | SHAP | — | permutation importance |
| Checking scenario estimates | historical observational validation with a negative control and block bootstrap (plausibility, not causal identification) | — | quasi-experimental designs with matched controls, or a field campaign: out of scope |
| Decision support | greedy budgeted siting (recommended planting locations), evaluated with the full model including spill-over | Lab 2 (spatial analysis) | integer programming (not used; the greedy ranking ignores clustering spill-over, see RESULTS) |

## 5. Scope

- **Area:** City of Philadelphia, census-tract union clipped to the shoreline.
- **Unit:** 100 m cells (Landsat's native thermal resolution).
- **Season:** June–August.
- **Out of scope:** air temperature and felt heat (see limitations); tree species and maintenance; costs per site; daytime population.

## 6. Expected outputs

- Maps: present LST, present canopy, model-estimated local cooling potential, and model-estimated cooling from the model-targeted scenario.
- Tables: segmentation, LST model CV, historical observational validation, siting strategies, sensitivity.
- Recommended planting cells (GeoPackage) and tracts (CSV) for a 200 ha scenario.
- A report, plus a run manifest with input/output hashes.
