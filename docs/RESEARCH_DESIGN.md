# Research design

## 1. Problem

Extreme heat is Philadelphia's deadliest natural hazard. The City's Heat Vulnerability Index (HVI, 2019) and most heat-island maps rank places by *current exposure*. Tree-planting programmes have to decide *where new canopy should go*, and that depends on three things:

- **Cooling per hectare.** The same canopy cools a dense, low-canopy rowhouse block differently from a block that is already leafy.
- **Who benefits.** A cell with no residents can be very hot.
- **Spill-over.** Canopy cools its surroundings, not only its own cell.

A heat map cannot answer this. A model of how canopy shapes temperature can, provided its counterfactual predictions are checked against reality.

## 2. From the urban question to measurable quantities

| urban question | measurable quantity | unit |
|---|---|---|
| How hot is a place in summer? | median relative Landsat LST over clear June–August scenes | °C above / below the city median |
| How much canopy is there? | canopy fraction of a 100 m cell: City layer for 2008/2018, U-Net for the present | 0–1 |
| How much could be planted? | `min(cap, 1 − canopy − buildings − water)` | 0–1 of a 1 ha cell |
| How much would planting cool? | model prediction with added canopy minus prediction without (context recomputed) | °C |
| Who benefits? | Σ residents × cooling (all residents, 65+, below poverty) | person-°C |
| Is the predicted effect real? | observed vs predicted Δ relative LST in cells whose canopy changed 2008→2018 | °C per +10 pp canopy |

## 3. Research questions and hypotheses

- **RQ1.** Do physical properties explain relative LST at 100 m under spatial CV?
  *H1:* LightGBM on manipulable features beats an NDVI-only linear model on spatial-CV RMSE. Random CV overstates R² relative to spatial CV.
- **RQ2.** Is the model's cooling per +10 pp canopy consistent with the 2008→2018 natural experiment?
  *H2:* the observed and predicted slopes have the same sign and overlapping 95 % block-bootstrap CIs, and cells with no canopy change show no systematic change (negative control).
- **RQ3.** Does model-targeted siting deliver more person-°C than simple rules under the same budget?
  *H3:* model-targeted > hottest-first, HVI-first, canopy-gap-first and the random 95th percentile, at every budget, for all three beneficiary groups.

Each hypothesis can fail. The protocol ([EXPERIMENT_PROTOCOL.md](EXPERIMENT_PROTOCOL.md)) fixes how each one is judged before results exist.

## 4. Why these methods

| need | method | course link | alternative considered |
|---|---|---|---|
| Present-day canopy (City layer ends 2018) | U-Net on 2 m NAIP, labels from the 2018 City canopy | Lab 9 | NDVI threshold (kept as baseline) |
| Non-linear LST response, interactions | LightGBM with monotone (non-warming) canopy constraint | Labs 6–7 | random forest, linear (kept as baselines) |
| Honest accuracy on spatial data | 5-fold spatial CV, 1 km blocks | Lab 9 (spatial split) | random CV (reported to show leakage) |
| Interpretation | SHAP | — | permutation importance |
| Checking counterfactuals | natural experiment with a negative control and block bootstrap | — | none at this scale; a field campaign is out of scope |
| Decision | greedy budgeted siting, evaluated with the full model including spill-over | Lab 2 (spatial analysis) | integer programming (similar result for a separable ranking) |

## 5. Scope

- **Area:** City of Philadelphia, census-tract union clipped to the shoreline.
- **Unit:** 100 m cells (Landsat's native thermal resolution).
- **Season:** June–August.
- **Out of scope:** air temperature and felt heat (see limitations); tree species and maintenance; costs per site; daytime population.

## 6. Expected outputs

- Maps: present LST, present canopy, local cooling potential, and cooling from the model-targeted plan.
- Tables: segmentation, LST model CV, natural experiment, siting strategies, sensitivity.
- Priority cells (GeoPackage) and priority tracts (CSV) for a 200 ha plan.
- A report, plus a run manifest with input/output hashes.
