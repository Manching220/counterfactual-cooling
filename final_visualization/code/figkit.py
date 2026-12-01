
import os, glob as _glob, pathlib, json
import numpy as np, pandas as pd, geopandas as gpd, matplotlib, matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch
F = "/mnt/user-data/uploads/outputs_figdata/figure_data/"
R = "/home/claude/counterfactual-cooling/outputs/final/"
G = dict(np.load(F + "grids_100m.npz", allow_pickle=True))
H, W = G["valid"].shape; T = G["transform"]
EXT = [T[2], T[2] + T[0] * W, T[5] + T[4] * H, T[5]]
V = G["valid"]; INC = G["in_city"]
TRACTS = gpd.read_file(F + "tracts.gpkg", layer="tracts"); HVI = gpd.read_file(F + "tracts.gpkg", layer="hvi")
CITY = gpd.read_file(F + "tracts.gpkg", layer="city")
STRAT = ["Model-targeted", "Population × heat", "Population-first", "HVI first", "Hottest first", "Cooling-only",
         "Canopy gap first", "Random (5 seeds × 100)"]
EQ = ["Model-targeted", "Model-targeted (65+)", "Model-targeted (poverty)"]
COL = {"Model-targeted": "#0B5FA5", "Population × heat": "#D55E00", "Population-first": "#E69F00",
       "HVI first": "#CC79A7", "Hottest first": "#882255", "Cooling-only": "#56B4E9", "Canopy gap first": "#009E73",
       "Random (5 seeds × 100)": "#8C8C8C", "Model-targeted (65+)": "#332288", "Model-targeted (poverty)": "#44AA99"}
SHORT = {"Model-targeted": "Model-targeted (AI)", "Population × heat": "Population × heat", "Population-first": "Population-first",
         "HVI first": "HVI-first", "Hottest first": "Hottest-first", "Cooling-only": "Cooling-only",
         "Canopy gap first": "Canopy-gap-first", "Random (5 seeds × 100)": "Random (500 draws)",
         "Model-targeted (65+)": "Model-targeted, 65+", "Model-targeted (poverty)": "Model-targeted, poverty"}
GROUPC = {"all residents": "#4D4D4D", "residents 65+": "#332288", "residents below poverty": "#44AA99"}
def masked(a, m=None):
    m = V if m is None else m
    return np.ma.masked_where(~m | ~np.isfinite(a), a)
def basemap(ax, outline=True, tracts=False):
    ax.imshow(np.where(INC, 1.0, np.nan), extent=EXT, cmap="Greys", vmin=0, vmax=12, interpolation="nearest", zorder=0)
    if tracts: TRACTS.boundary.plot(ax=ax, lw=0.15, color="#9A9A9A", zorder=3)
    if outline: CITY.boundary.plot(ax=ax, lw=0.6, color="#333333", zorder=4)
    ax.set_xlim(EXT[0] - 300, EXT[1] + 300); ax.set_ylim(EXT[2] - 300, EXT[3] + 300); ax.set_aspect("equal")
    ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)
def scalebar(ax, km=5, loc=(0.60, 0.06), fs=7):
    x0 = EXT[0] + (EXT[1] - EXT[0]) * loc[0]; y0 = EXT[2] + (EXT[3] - EXT[2]) * loc[1]
    for i in range(2):
        ax.add_patch(Rectangle((x0 + i * km * 500, y0), km * 500, 260, fc="#333" if i == 0 else "white", ec="#333", lw=0.5, zorder=6))
    ax.text(x0, y0 + 500, "0", ha="center", va="bottom", fontsize=fs, zorder=6)
    ax.text(x0 + km * 1000, y0 + 500, f"{km} km", ha="center", va="bottom", fontsize=fs, zorder=6)
def north(ax, loc=(0.08, 0.86), fs=7):
    x = EXT[0] + (EXT[1] - EXT[0]) * loc[0]; y = EXT[2] + (EXT[3] - EXT[2]) * loc[1]
    ax.annotate("", xy=(x, y + 2600), xytext=(x, y), arrowprops=dict(arrowstyle="-|>", lw=0.9, color="#333", mutation_scale=9), zorder=6)
    ax.text(x, y + 2900, "N", ha="center", va="bottom", fontsize=fs, weight="bold", zorder=6)
def cbar(fig, ax, im, label, ticks=None, fs=7):
    cb = fig.colorbar(im, ax=ax, shrink=0.72, pad=0.01, aspect=22)
    cb.set_label(label, fontsize=fs); cb.ax.tick_params(labelsize=fs, length=2)
    if ticks is not None: cb.set_ticks(ticks)
    cb.outline.set_linewidth(0.4); return cb
def tables():
    return {n: pd.read_csv(R + f"table_{n}.csv") for n in ["siting_strategies", "equity_strategies", "lst_model_cv", "cv_robustness",
            "shap_importance", "historical_validation", "historical_validation_robustness", "sensitivity_cap", "sensitivity_model",
            "sensitivity_eval_model", "hypotheses_ext", "unet_test", "unet_cell_agreement", "random_seeds", "strategy_overlap_200ha"]}
