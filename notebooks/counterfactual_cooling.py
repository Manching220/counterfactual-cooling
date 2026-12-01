# %% [markdown]
# # Counterfactual Cooling: Where Would New Tree Canopy Cool the Most Vulnerable Philadelphians?
#
# **AI for Urban Sustainability — Final Project**
#
# **Research question.** Under a fixed *additional canopy area budget*, does siting new canopy by *model-estimated land surface
# cooling × residents* give a larger population-weighted land surface cooling benefit than siting by *where it is hottest now*,
# by the City's Heat Vulnerability Index or by simple population rules — and how far do historical observations (canopy change
# 2008–2018) support the size of the model-estimated cooling?
#
# **Scope of the claims.** This is a hypothetical intervention scenario analysis built on a predictive model of land surface
# temperature (LST). It distinguishes (1) *predictive accuracy* — how well the model predicts LST (section 9);
# (2) *scenario plausibility* — whether modelled cooling is in line with historical observations (section 10); and
# (3) *causal identification* — whether added canopy truly causes the cooling, which this design **cannot** establish.
# LST is not near-surface air temperature and not the heat people feel; benefits are model estimates for comparing scenarios.
#
# | step | what it does | course link |
# |---|---|---|
# | 1–2 | study area, 100 m analysis grid, Landsat summer surface temperature for two periods | Labs 2–3 (vector, raster, Planetary Computer) |
# | 3–6 | canopy 2008/2018, buildings, elevation, water, population, HVI | Labs 2–3 |
# | 7 | **U-Net canopy segmentation** from NAIP, trained on the City's 2018 canopy, used to map present-day canopy | Lab 9 |
# | 8–9 | **LST model**: linear baselines vs random forest vs LightGBM, spatial vs random CV, SHAP | Labs 6–7 |
# | 10 | **Historical observational validation**: model-estimated vs observed LST change where canopy changed 2008→2018, with a negative control | — |
# | 11 | **Hypothetical canopy scenarios + budgeted siting**: 8 strategies, 2 equity variants, random | — |
# | 12 | **Sensitivity**: grid size, period transfer, planting cap, tie order, evaluation model, CV block size | — |
# | 13 | maps and exports | — |
#
# Protocol: `docs/EXPERIMENT_PROTOCOL.md` in the repository — experiments E0–E5 below follow it; constants mirror `configs/study.json`.
#
# **Run in Colab:** *Runtime → Change runtime type → T4 GPU*, then *Run all*.
# **Run locally:** create the `cooling` environment (README), then run the notebook or `scripts/run_pipeline.py`;
# data go to `~/counterfactual_cooling/run` (override with the `COOLING_ROOT` environment variable). Every expensive step is cached in Google Drive,
# so after a disconnect, re-running skips finished steps. First full run: roughly 1.5–3 h (mostly downloads and U-Net).

# %% [markdown]
# ## 0. Setup

# %%
# Colab: install the extra packages. Locally, create the environment from requirements.txt instead (see README).
import sys
IN_COLAB = "google.colab" in sys.modules
if IN_COLAB:
    import subprocess as _sp
    _sp.run([sys.executable, "-m", "pip", "-q", "install", "rasterio", "odc-stac", "pystac-client", "planetary-computer",
             "lightgbm", "shap", "overturemaps", "pyogrio"], check=True)

# %%
import os, io, json, math, time, zipfile, subprocess, warnings
from pathlib import Path
import numpy as np, pandas as pd, geopandas as gpd, requests
import matplotlib.pyplot as plt
from matplotlib.colors import TwoSlopeNorm
import rasterio
from rasterio import features
from rasterio.transform import Affine
from rasterio.warp import reproject, Resampling, transform_bounds
from scipy import ndimage
from shapely.geometry import box
import pystac_client, planetary_computer as pc, odc.stac
warnings.filterwarnings("ignore", category=RuntimeWarning)

if IN_COLAB:
    from google.colab import drive
    drive.mount("/content/drive")
    ROOT = Path("/content/drive/MyDrive/counterfactual_cooling")
    LOCAL = Path("/content/local_cache")      # large memory-mapped arrays live on the local disk, copied to Drive
else:
    ROOT = Path(os.environ.get("COOLING_ROOT", Path.home() / "counterfactual_cooling" / "run"))
    LOCAL = ROOT / "cache"                    # local run: one disk, no copy needed
try:
    display
except NameError:                             # plain-python run
    display = print
CACHE = ROOT / "cache"
OUT = Path(os.environ.get("COOLING_OUT", ROOT / "outputs"))   # later runs set COOLING_OUT so run-1 outputs are never overwritten
for d in (CACHE, OUT, LOCAL): d.mkdir(parents=True, exist_ok=True)

CRS = "EPSG:32618"              # UTM zone 18N, metres
RES = 100                        # analysis grid (m)
FINE = 2                         # fine grid for canopy / buildings / NAIP (m)
F = RES // FINE                  # 50 fine pixels per grid cell side
SEED = 42
rng = np.random.default_rng(SEED)

# periods (June–August, clear Landsat scenes)
PERIOD_B = dict(name="B_2008", years=range(2007, 2012), platforms=["landsat-5"], lwir="lwir")       # matches canopy 2008
PERIOD_A = dict(name="A_2018", years=range(2016, 2021), platforms=["landsat-8"], lwir="lwir11")     # matches canopy 2018 (training)
PERIOD_C = dict(name="C_now", years=range(2021, 2025), platforms=["landsat-8", "landsat-9"], lwir="lwir11")  # present day

# scenario parameters (declared, varied in section 12)
DELTA_MAX = 0.20                 # max canopy fraction added to one 1-ha cell
BUDGETS_HA = [50, 100, 200, 400] # hectares of new canopy
MIN_CLEAR = 0.7                  # keep scenes with ≥70% clear land pixels in the city

catalog = pystac_client.Client.open("https://planetarycomputer.microsoft.com/api/stac/v1", modifier=pc.sign_inplace)

def cached(name):
    return CACHE / name

import shutil
def big(name):
    """Local path for a large array; restored from Drive if a previous session saved it."""
    local, remote = LOCAL / name, CACHE / name
    if not local.exists() and remote.exists():
        shutil.copy(remote, local)
    return local

def big_done(name):
    if (LOCAL / name).resolve() != (CACHE / name).resolve():
        shutil.copy(LOCAL / name, CACHE / name)

print("GPU available:", __import__("torch").cuda.is_available())

# %% [markdown]
# ## 1. Study area and analysis grid
#
# The city boundary is the union of Philadelphia County census tracts (Census cartographic boundary file,
# clipped to the shoreline). Every layer is aligned to one 100 m grid in UTM 18N, plus a 2 m grid with the same origin
# for canopy, buildings and NAIP.

# %%
tract_zip = cached("cb_2022_42_tract_500k.zip")
if not tract_zip.exists():
    tract_zip.write_bytes(requests.get("https://www2.census.gov/geo/tiger/GENZ2022/shp/cb_2022_42_tract_500k.zip", timeout=300).content)
tracts = gpd.read_file(f"zip://{tract_zip}")
tracts = tracts[tracts.COUNTYFP == "101"].to_crs(CRS).reset_index(drop=True)
tracts = tracts[tracts.ALAND > 0].reset_index(drop=True)
city = tracts.dissolve().geometry.iloc[0]
print(len(tracts), "tracts; city land area", round(city.area / 1e6, 1), "km²")

def grid_from_bounds(bounds, res):
    x0, y0 = math.floor(bounds[0] / RES) * RES, math.floor(bounds[1] / RES) * RES
    x1, y1 = math.ceil(bounds[2] / RES) * RES, math.ceil(bounds[3] / RES) * RES
    return Affine(res, 0, x0, 0, -res, y1), (int(round((y1 - y0) / res)), int(round((x1 - x0) / res)))

T100, (H, W) = grid_from_bounds(city.bounds, RES)
T2, (H2, W2) = grid_from_bounds(city.bounds, FINE)
assert (H2, W2) == (H * F, W * F)
print(f"100 m grid {H}×{W};  2 m grid {H2}×{W2}")

in_city = features.rasterize([(city, 1)], out_shape=(H, W), transform=T100, dtype="uint8").astype(bool)
tract_idx = features.rasterize([(g, i + 1) for i, g in enumerate(tracts.geometry)], out_shape=(H, W),
                               transform=T100, dtype="int32") - 1          # -1 = no tract
BBOX_LL = transform_bounds(CRS, "EPSG:4326", *city.bounds)
rows, cols = np.indices((H, W))
cx, cy = T100 * (cols + 0.5, rows + 0.5)                                  # cell centres

def block_mean(a, f=F):
    h, w = a.shape[0] // f, a.shape[1] // f
    return np.nanmean(a[:h * f, :w * f].reshape(h, f, w, f), axis=(1, 3))

def focal_mean(a, valid, size):
    """Mean over a size×size window, ignoring invalid cells (normalised convolution)."""
    a0 = np.where(valid, np.nan_to_num(a), 0.0)
    num = ndimage.uniform_filter(a0, size, mode="constant")
    den = ndimage.uniform_filter(valid.astype(float), size, mode="constant")
    return np.where(den > 0, num / np.maximum(den, 1e-9), np.nan)

def to_grid(src, src_transform, src_crs, resampling=Resampling.average, shape=(H, W), transform=T100):
    dst = np.full(shape, np.nan, dtype="float32")
    reproject(src.astype("float32"), dst, src_transform=src_transform, src_crs=src_crs, dst_transform=transform,
              dst_crs=CRS, resampling=resampling, src_nodata=np.nan, dst_nodata=np.nan)
    return dst

# %% [markdown]
# ## 2. Landsat summer surface temperature (three periods)
#
# Landsat Collection 2 Level-2 surface temperature from the Planetary Computer.
# For each period: all June–August scenes, pixel-level cloud/shadow masking with `qa_pixel`, scenes kept only if
# ≥ 70 % of the city's land pixels are clear. Each scene is also converted to **relative LST**
# (pixel minus the city-wide median of that scene), which removes day-to-day weather and most of the
# Landsat 5 vs 8 sensor difference. The period composite is the per-pixel median across scenes.
#
# Note: the thermal band is collected at 100 m (Landsat 8/9) or 120 m (Landsat 5) and delivered resampled to 30 m;
# the 100 m analysis grid matches the true thermal resolution.

# %%
def landsat_items(period):
    items = []
    for y in period["years"]:
        s = catalog.search(collections=["landsat-c2-l2"], bbox=BBOX_LL, datetime=f"{y}-06-01/{y}-08-31",
                           query={"eo:cloud_cover": {"lt": 50}, "platform": {"in": period["platforms"]}})
        items += list(s.items())
    return items


def landsat_composite(period):
    path = cached(f"landsat_v2_{period['name']}.npz")
    if path.exists():
        return dict(np.load(path, allow_pickle=True))
    items = landsat_items(period)
    print(period["name"], len(items), "candidate scenes")
    lw = period["lwir"]
    ds = odc.stac.load(items, bands=[lw, "red", "green", "nir08", "swir16", "qa_pixel"], crs=CRS, resolution=30,
                       bbox=BBOX_LL, groupby="solar_day")
    gb = ds.odc.geobox
    city30 = features.rasterize([(city, 1)], out_shape=gb.shape, transform=gb.affine, dtype="uint8").astype(bool)
    lst_abs, lst_rel, ndvi, ndbi, mndwi, dates = [], [], [], [], [], []
    for t in range(ds.sizes["time"]):
        q = ds["qa_pixel"].isel(time=t).values.astype("uint16")
        clear = ((q & 1) == 0) & ((q & (1 << 1)) == 0) & ((q & (1 << 3)) == 0) & ((q & (1 << 4)) == 0) & ((q & (1 << 2)) == 0)
        st = ds[lw].isel(time=t).values.astype("float32")
        lst = np.where(clear & (st > 0), st * 0.00341802 + 149.0 - 273.15, np.nan)
        lst[(lst < 5) | (lst > 75)] = np.nan
        sr = {b: np.where(clear, ds[b].isel(time=t).values.astype("float32") * 0.0000275 - 0.2, np.nan)
              for b in ("red", "green", "nir08", "swir16")}
        nd = lambda a, b: (a - b) / (a + b + 1e-6)
        mn = nd(sr["green"], sr["swir16"])
        # clear share over ALL city pixels (a cloudy pixel has no reflectance, so it cannot be judged land or water)
        frac = np.isfinite(lst[city30]).mean()
        if frac < MIN_CLEAR:
            continue
        land_clear = city30 & np.isfinite(lst) & (mn < 0)
        lst_abs.append(lst); lst_rel.append(lst - np.nanmedian(lst[land_clear]))
        ndvi.append(nd(sr["nir08"], sr["red"])); ndbi.append(nd(sr["swir16"], sr["nir08"])); mndwi.append(mn)
        dates.append(str(ds.time.values[t])[:10])
    print(period["name"], "scenes kept:", len(dates), "of", ds.sizes["time"], dates)
    med = lambda L: np.nanmedian(np.stack(L), axis=0).astype("float32")
    out = {"lst_abs": med(lst_abs), "lst_rel": med(lst_rel), "ndvi": med(ndvi), "ndbi": med(ndbi), "mndwi": med(mndwi),
           "n_clear": np.isfinite(np.stack(lst_abs)).sum(axis=0).astype("int16"),
           "affine": np.array(gb.affine)[:6], "dates": np.array(dates)}
    np.savez_compressed(path, **out)
    return out


LS = {}
for P in (PERIOD_A, PERIOD_B, PERIOD_C):
    c = landsat_composite(P)
    aff = Affine(*c["affine"])
    LS[P["name"]] = {k: to_grid(c[k], aff, CRS) for k in ("lst_abs", "lst_rel", "ndvi", "ndbi", "mndwi")}
    LS[P["name"]]["dates"] = list(c["dates"])
    LS[P["name"]]["_30m"] = c          # keep 30 m arrays for the water mask

# water from the period-A MNDWI composite (30 m): fraction and distance
cA = LS["A_2018"]["_30m"]; affA = Affine(*cA["affine"])
water30 = (cA["mndwi"] > 0).astype("float32")
water_frac = to_grid(water30, affA, CRS)
water_dist = to_grid(ndimage.distance_transform_edt(water30 == 0) * 30.0, affA, CRS)

fig, ax = plt.subplots(1, 3, figsize=(15, 5))
for a, (k, P) in zip(ax, [("lst_abs", "A_2018"), ("lst_rel", "A_2018"), ("lst_rel", "B_2008")]):
    im = a.imshow(np.where(in_city, LS[P][k], np.nan), cmap="inferno"); a.set_title(f"{P} {k}"); a.axis("off")
    plt.colorbar(im, ax=a, shrink=0.7)
plt.tight_layout(); plt.savefig(OUT / "fig_lst_periods.png", dpi=130); plt.show()

# %% [markdown]
# ## 3. Tree canopy 2008 and 2018 (City of Philadelphia, PPR Tree Canopy change 2008–2018)
#
# The change layer has three classes — no change, gain, loss — derived from high-resolution imagery and LiDAR.
# Canopy 2008 = no change + loss; canopy 2018 = no change + gain. Polygons are rasterised on the 2 m grid
# and averaged to 100 m cell fractions. The 2 m 2018 canopy is also the U-Net training label (section 7).

# %%
CANOPY_URL = "https://opendata.arcgis.com/datasets/de383e47c72045cbbd9af780d1117ff3_0.geojson"
canopy_cls_path = big("canopy_change_2m.npy")          # 0 none, 1 no change, 2 gain, 3 loss
CLASS_FIELD = None   # set manually if the automatic detection below picks the wrong column

if not canopy_cls_path.exists():
    gj = cached("canopy_change.geojson")
    if not gj.exists():
        with requests.get(CANOPY_URL, stream=True, timeout=600) as r:
            r.raise_for_status()
            with open(gj, "wb") as f:
                for chunk in r.iter_content(1 << 22): f.write(chunk)
    cc = gpd.read_file(gj, engine="pyogrio").to_crs(CRS)
    print(cc.columns.tolist(), len(cc))
    if CLASS_FIELD is None:
        for col in cc.columns:
            if col != "geometry" and not pd.api.types.is_numeric_dtype(cc[col]):
                vals = " ".join(map(str, cc[col].dropna().unique()[:20])).lower()
                if "gain" in vals and "loss" in vals:
                    CLASS_FIELD = col; break
    print("class field:", CLASS_FIELD, cc[CLASS_FIELD].value_counts().to_dict())
    lab = cc[CLASS_FIELD].astype(str).str.lower()
    code = np.where(lab.str.contains("gain"), 2, np.where(lab.str.contains("loss"), 3, 1))
    cls = features.rasterize(((g, int(c)) for g, c in zip(cc.geometry, code) if g is not None),
                             out_shape=(H2, W2), transform=T2, dtype="uint8")
    np.save(canopy_cls_path, cls); big_done("canopy_change_2m.npy"); del cc
cls2 = np.load(canopy_cls_path, mmap_mode="r")

can08 = np.zeros((H, W), "float32"); can18 = np.zeros((H, W), "float32")
for r0 in range(0, H, 20):     # block-average in strips to keep memory low
    strip = np.asarray(cls2[r0 * F:(r0 + 20) * F])
    can08[r0:r0 + 20] = block_mean(((strip == 1) | (strip == 3)).astype("float32"))
    can18[r0:r0 + 20] = block_mean(((strip == 1) | (strip == 2)).astype("float32"))
print("city canopy 2008: %.1f%%   2018: %.1f%%" % (100 * can08[in_city].mean(), 100 * can18[in_city].mean()))

# %% [markdown]
# ## 4. Buildings (Overture Maps) and elevation (Copernicus DEM)
#
# Building footprint fraction comes from rasterising footprints on the 2 m grid. Mean building height is the
# footprint-area-weighted mean of Overture `height` (or 3.5 m × `num_floors` when height is missing) per cell.

# %%
bfile = cached("overture_buildings.parquet")
if not bfile.exists():
    w, s, e, n = BBOX_LL
    exe = shutil.which("overturemaps") or str(Path(sys.executable).parent / ("Scripts/overturemaps.exe" if os.name == "nt" else "overturemaps"))
    subprocess.run([exe, "download", f"--bbox={w},{s},{e},{n}", "-f", "geoparquet", "--type=building",
                    "-o", str(bfile)], check=True)

bfrac_path, bh_path = cached("bldg_frac_100m.npy"), cached("bldg_h_100m.npy")
if not bfrac_path.exists():
    b = gpd.read_parquet(bfile).to_crs(CRS)
    b = b[b.geometry.intersects(city)]
    col = lambda name: pd.to_numeric(b[name], errors="coerce") if name in b.columns else pd.Series(np.nan, index=b.index)
    h = col("height").fillna(col("num_floors") * 3.5)
    print(len(b), "buildings; height known for %.0f%%" % (100 * h.notna().mean()))
    fp = features.rasterize(((g, 1) for g in b.geometry), out_shape=(H2, W2), transform=T2, dtype="uint8")
    bldg_frac = np.vstack([block_mean(fp[r * F:(r + 20) * F].astype("float32")) for r in range(0, H, 20)])
    cen = b.geometry.centroid
    cc_, rr_ = ~T100 * (cen.x.values, cen.y.values)
    rr_, cc_ = np.floor(rr_).astype(int), np.floor(cc_).astype(int)
    ok = (rr_ >= 0) & (rr_ < H) & (cc_ >= 0) & (cc_ < W) & h.notna().values
    area = b.geometry.area.values
    num = np.zeros((H, W)); den = np.zeros((H, W))
    np.add.at(num, (rr_[ok], cc_[ok]), (h.values * area)[ok]); np.add.at(den, (rr_[ok], cc_[ok]), area[ok])
    bldg_h = np.where(den > 0, num / np.maximum(den, 1e-9), np.nan)
    np.save(bfrac_path, bldg_frac); np.save(bh_path, bldg_h); del fp, b
bldg_frac, bldg_h = np.load(bfrac_path), np.load(bh_path)
bldg_h_missing = ~np.isfinite(bldg_h) & (bldg_frac > 0.02)
bldg_h = np.where(np.isfinite(bldg_h), bldg_h, np.where(bldg_frac > 0.02, np.nanmedian(bldg_h), 0.0))

dem_items = list(catalog.search(collections=["cop-dem-glo-30"], bbox=BBOX_LL).items())
dem = odc.stac.load(dem_items, bands=["data"], crs=CRS, resolution=30, bbox=BBOX_LL, groupby="solar_day")
elev = to_grid(dem["data"].isel(time=0).values.astype("float32"), dem.odc.geobox.affine, CRS)

# %% [markdown]
# ## 5. Population (ACS 2018–2022) and the City's Heat Vulnerability Index
#
# Tract population, residents 65+, and residents in poverty come from the ACS 2018–2022 5-year estimates:
# from the Census API if `CENSUS_API_KEY` is set, otherwise from the CDC/ATSDR SVI 2022 file, which republishes the
# same ACS tract estimates without a key (its poverty measure is below 150 % of the poverty line).
# They are spread to 100 m cells in proportion to building footprint area (dasymetric mapping);
# tracts with no buildings are spread by land area.

# %%
CENSUS_API_KEY = os.environ.get("CENSUS_API_KEY", "")
acs_path = cached("acs_tracts_api.csv" if CENSUS_API_KEY else "acs_tracts_svi.csv")   # one cache per source
if not acs_path.exists():
    if CENSUS_API_KEY:      # ACS 5-year via the Census API (a free key is now required)
        old = [f"B01001_{i:03d}E" for i in list(range(20, 26)) + list(range(44, 50))]
        var = ["B01003_001E", "B17001_001E", "B17001_002E"] + old
        url = ("https://api.census.gov/data/2022/acs/acs5?get=" + ",".join(var) +
               "&for=tract:*&in=state:42%20county:101&key=" + CENSUS_API_KEY)
        resp = requests.get(url, timeout=120)
        if not resp.text.strip().startswith("["):
            raise RuntimeError("Census API did not return data (key not activated or invalid?): " + resp.text[:200])
        js = resp.json()
        acs = pd.DataFrame(js[1:], columns=js[0])
        for v in var: acs[v] = pd.to_numeric(acs[v], errors="coerce").clip(lower=0)
        acs["GEOID"] = acs.state + acs.county + acs.tract
        acs["pop"] = acs.B01003_001E; acs["pop65"] = acs[old].sum(axis=1)
        acs["pov_rate"] = acs.B17001_002E / acs.B17001_001E.replace(0, np.nan)
        acs["source"] = "ACS 2018-2022 (Census API); poverty = below 100% of poverty line"
    else:                   # no key: CDC/ATSDR SVI 2022, which republishes the same ACS 2018-2022 tract estimates
        svi = pd.read_csv("https://svi.cdc.gov/Documents/Data/2022/csv/states/Pennsylvania.csv", dtype={"FIPS": str})
        svi = svi[svi.FIPS.str.startswith("42101")].copy()
        for v in ("E_TOTPOP", "E_AGE65", "E_POV150"):
            svi[v] = pd.to_numeric(svi[v], errors="coerce").where(lambda x: x >= 0)
        acs = pd.DataFrame({"GEOID": svi.FIPS, "pop": svi.E_TOTPOP, "pop65": svi.E_AGE65,
                            "pov_rate": svi.E_POV150 / svi.E_TOTPOP.replace(0, np.nan)})
        acs["source"] = "CDC/ATSDR SVI 2022 (ACS 2018-2022); poverty = below 150% of poverty line"
    acs[["GEOID", "pop", "pop65", "pov_rate", "source"]].to_csv(acs_path, index=False)
acs = pd.read_csv(acs_path, dtype={"GEOID": str})
POP_SOURCE = acs.source.iloc[0]; print("population source:", POP_SOURCE)
acs = acs.drop(columns="source")
tracts = tracts.merge(acs, on="GEOID", how="left")
tracts["pov_rate"] = tracts.pov_rate.fillna(tracts.pov_rate.median())

valid_t = tract_idx >= 0
weight = np.where(valid_t & in_city, bldg_frac, 0.0)
w_sum = np.bincount(tract_idx[valid_t], weights=weight[valid_t], minlength=len(tracts))
a_sum = np.bincount(tract_idx[valid_t], minlength=len(tracts)).astype(float)
def spread(values):
    v = np.asarray(values, float)
    out = np.zeros((H, W))
    ti = tract_idx[valid_t]
    share = np.where(w_sum[ti] > 0, weight[valid_t] / np.maximum(w_sum[ti], 1e-9), 1.0 / np.maximum(a_sum[ti], 1))
    out[valid_t] = v[ti] * share
    return out
pop, pop65 = spread(tracts["pop"].fillna(0)), spread(tracts["pop65"].fillna(0))
pov_rate = np.where(valid_t, tracts.pov_rate.values[np.clip(tract_idx, 0, None)], np.nan)
pop_pov = pop * np.nan_to_num(pov_rate)
print("residents mapped: %.0f (ACS total %.0f)" % (pop.sum(), tracts["pop"].sum()))

# Heat Vulnerability Index (OpenDataPhilly, by census tract)
HVI_URL = ("https://opendata.arcgis.com/api/v3/datasets/6afc1177d0cc49dc8c731532b95ccd1f_0/downloads/data"
           "?format=geojson&spatialRefId=4326&where=1%3D1")
HVI_FIELD = None   # set manually if the detection below picks the wrong column
hvi_path = cached("hvi.geojson")
if not hvi_path.exists():
    hvi_path.write_bytes(requests.get(HVI_URL, timeout=300).content)
hvi = gpd.read_file(hvi_path).to_crs(CRS)
num_cols = [c for c in hvi.columns if c != "geometry" and pd.api.types.is_numeric_dtype(hvi[c])]
print("HVI numeric columns:", num_cols)
if HVI_FIELD is None:
    cands = ([c for c in num_cols if "hvi" in c.lower()] or [c for c in num_cols if "vuln" in c.lower()]
             or [c for c in num_cols if any(k in c.lower() for k in ("index", "score"))])
    HVI_FIELD = cands[0] if cands else num_cols[-1]
print("HVI field used:", HVI_FIELD)
hvi_grid = features.rasterize(((g, float(v)) for g, v in zip(hvi.geometry, hvi[HVI_FIELD]) if np.isfinite(v)),
                              out_shape=(H, W), transform=T100, dtype="float32", fill=np.nan)

# %% [markdown]
# ## 6. Analysis mask
#
# Cells are analysed when they are inside the city, have a valid temperature in both training periods,
# and are less than 50 % water.

# %%
valid = (in_city & np.isfinite(LS["A_2018"]["lst_rel"]) & np.isfinite(LS["B_2008"]["lst_rel"])
         & (np.nan_to_num(water_frac) < 0.5) & np.isfinite(elev))
print("analysis cells:", int(valid.sum()))
block_id = ((rows * RES) // 1000) * 10_000 + (cols * RES) // 1000          # 1 km spatial blocks for CV

# %% [markdown]
# ## 7. U-Net canopy segmentation from NAIP
#
# **Why:** the City's canopy layer stops in 2018; the planting recommendation needs present-day canopy.
# A U-Net (Lab 9) is trained on NAIP imagery from the year closest to 2018, with the City's 2018 canopy as labels,
# and then applied to the most recent NAIP year.
#
# - Input: NAIP R, G, B, NIR resampled to 2 m; 256 × 256 tiles (512 m).
# - Split: tiles grouped into 4 km blocks; blocks assigned 70 / 15 / 15 to train / val / test (no block crosses splits).
# - Baseline: an NDVI threshold chosen on val.
# - Metrics on test tiles: IoU, F1, precision, recall; agreement of 100 m canopy fractions with the City layer.
# - Calibration: isotonic regression from U-Net cell fraction to City cell fraction, fitted on val cells, checked on test.

# %%
import torch, torch.nn as nn, torch.nn.functional as Fnn
from sklearn.isotonic import IsotonicRegression
dev = "cuda" if torch.cuda.is_available() else "cpu"

naip_items = list(catalog.search(collections=["naip"], bbox=BBOX_LL).items())
years = sorted({int(i.properties.get("naip:year", i.datetime.year)) for i in naip_items})
YEAR_TRAIN = min(years, key=lambda y: abs(y - 2018)); YEAR_NOW = max(years)
print("NAIP years:", years, "-> train", YEAR_TRAIN, "now", YEAR_NOW)


def naip_mosaic(year, decim=3):
    """Mosaic NAIP for `year` onto the 2 m grid as a (4, H2, W2) uint8 memmap cached in Drive."""
    name = f"naip_{year}_2m.npy"; path = big(name)
    done = CACHE / f"naip_{year}_2m.done"          # written only after the mosaic is complete
    if path.exists() and done.exists():
        return np.load(path, mmap_mode="r")
    mm = np.lib.format.open_memmap(path, mode="w+", dtype="uint8", shape=(4, H2, W2))
    its = [i for i in naip_items if int(i.properties.get("naip:year", i.datetime.year)) == year]
    for k, it in enumerate(its):
        with rasterio.open(pc.sign(it.assets["image"].href)) as src:
            l, b_, r, t = transform_bounds(src.crs, CRS, *src.bounds)
            c0, r0 = ~T2 * (l, t); c1, r1 = ~T2 * (r, b_)
            c0, r0 = max(int(c0) - 2, 0), max(int(r0) - 2, 0); c1, r1 = min(int(c1) + 2, W2), min(int(r1) + 2, H2)
            if c1 <= c0 or r1 <= r0:
                continue
            data = src.read([1, 2, 3, 4], out_shape=(4, src.height // decim, src.width // decim),
                            resampling=Resampling.average)
            s_tr = src.transform * Affine.scale(src.width / data.shape[2], src.height / data.shape[1])
            win_tr = T2 * Affine.translation(c0, r0)
            dst = np.zeros((4, r1 - r0, c1 - c0), "uint8")
            reproject(data, dst, src_transform=s_tr, src_crs=src.crs, dst_transform=win_tr, dst_crs=CRS,
                      resampling=Resampling.average, src_nodata=0, dst_nodata=0)
            cur = np.asarray(mm[:, r0:r1, c0:c1])
            fill = (cur.sum(axis=0) == 0) & (dst.sum(axis=0) > 0)
            cur[:, fill] = dst[:, fill]
            mm[:, r0:r1, c0:c1] = cur
        if k % 10 == 0: print(f"  NAIP {year}: {k + 1}/{len(its)}")
    mm.flush(); del mm; big_done(name); done.write_text("complete")
    return np.load(path, mmap_mode="r")

naip_train = naip_mosaic(YEAR_TRAIN)

# %%
TILE = 256
city2_path = big("city_2m.npy")
if not city2_path.exists():
    np.save(city2_path, features.rasterize([(city, 1)], out_shape=(H2, W2), transform=T2, dtype="uint8")); big_done("city_2m.npy")
city2 = np.load(city2_path, mmap_mode="r")

tiles = []
for r0 in range(0, H2 - TILE, TILE):
    for c0 in range(0, W2 - TILE, TILE):
        if np.asarray(city2[r0:r0 + TILE:8, c0:c0 + TILE:8]).mean() < 0.9:
            continue
        if (np.asarray(naip_train[3, r0:r0 + TILE:8, c0:c0 + TILE:8]) == 0).mean() > 0.05:
            continue
        tiles.append((r0, c0, (r0 * FINE // 4000) * 1000 + (c0 * FINE // 4000)))
tiles = pd.DataFrame(tiles, columns=["r0", "c0", "block"])
blocks = tiles.block.unique(); rng.shuffle(blocks)
counts, target, assign = {"train": 0, "val": 0, "test": 0}, {"train": .7, "val": .15, "test": .15}, {}
sizes = tiles.block.value_counts()
for bl in sorted(blocks, key=lambda b: -sizes[b]):
    sp = max(target, key=lambda k: target[k] * len(tiles) - counts[k]); assign[bl] = sp; counts[sp] += sizes[bl]
tiles["split"] = tiles.block.map(assign)
print(tiles.split.value_counts().to_dict(), "tiles")
tiles.to_csv(OUT / "unet_tile_split.csv", index=False)


def get_tile(naip, r0, c0, size=TILE):
    x = np.asarray(naip[:, r0:r0 + size, c0:c0 + size]).astype("float32") / 255.0
    y = np.asarray(cls2[r0:r0 + size, c0:c0 + size])
    return x, ((y == 1) | (y == 2)).astype("float32")


class TileDS(torch.utils.data.Dataset):
    def __init__(self, df, aug):
        self.df, self.aug = df.reset_index(drop=True), aug
        self.cache = [get_tile(naip_train, r.r0, r.c0) for r in self.df.itertuples()]
    def __len__(self): return len(self.df)
    def __getitem__(self, i):
        x, y = self.cache[i]
        if self.aug:
            k = np.random.randint(4); x, y = np.rot90(x, k, (1, 2)), np.rot90(y, k)
            if np.random.rand() < .5: x, y = x[:, :, ::-1], y[:, ::-1]
        return torch.from_numpy(x.copy()), torch.from_numpy(y.copy())[None]


def cbr(i, o): return nn.Sequential(nn.Conv2d(i, o, 3, padding=1), nn.BatchNorm2d(o), nn.ReLU(inplace=True),
                                    nn.Conv2d(o, o, 3, padding=1), nn.BatchNorm2d(o), nn.ReLU(inplace=True))

class UNet(nn.Module):
    def __init__(self, c=4, b=32):
        super().__init__()
        self.e = nn.ModuleList([cbr(c, b), cbr(b, 2 * b), cbr(2 * b, 4 * b), cbr(4 * b, 8 * b)])
        self.mid = cbr(8 * b, 16 * b)
        self.up = nn.ModuleList([nn.ConvTranspose2d(16 * b, 8 * b, 2, 2), nn.ConvTranspose2d(8 * b, 4 * b, 2, 2),
                                 nn.ConvTranspose2d(4 * b, 2 * b, 2, 2), nn.ConvTranspose2d(2 * b, b, 2, 2)])
        self.d = nn.ModuleList([cbr(16 * b, 8 * b), cbr(8 * b, 4 * b), cbr(4 * b, 2 * b), cbr(2 * b, b)])
        self.head = nn.Conv2d(b, 1, 1)
    def forward(self, x):
        skips = []
        for e in self.e:
            x = e(x); skips.append(x); x = Fnn.max_pool2d(x, 2)
        x = self.mid(x)
        for up, d, s in zip(self.up, self.d, reversed(skips)):
            x = d(torch.cat([up(x), s], 1))
        return self.head(x)


def seg_metrics(pred, y):
    tp = (pred & y).sum(); fp = (pred & ~y).sum(); fn = (~pred & y).sum()
    p = tp / max(tp + fp, 1); r = tp / max(tp + fn, 1)
    return {"IoU": tp / max(tp + fp + fn, 1), "F1": 2 * p * r / max(p + r, 1e-9), "precision": p, "recall": r}

# %%
unet_path = cached(f"unet_canopy_{YEAR_TRAIN}.pt")
model_u = UNet().to(dev)
dl = lambda sp, aug, bs, sh: torch.utils.data.DataLoader(TileDS(tiles[tiles.split == sp], aug), batch_size=bs, shuffle=sh)
val_dl = dl("val", False, 16, False)

def evaluate(dl_, thr=0.5):
    model_u.eval(); P, Y = [], []
    with torch.no_grad():
        for x, y in dl_:
            P.append((torch.sigmoid(model_u(x.to(dev))) > thr).cpu().numpy()); Y.append(y.numpy() > .5)
    return seg_metrics(np.concatenate(P), np.concatenate(Y))

if unet_path.exists():
    model_u.load_state_dict(torch.load(unet_path, map_location=dev))
else:
    train_dl = dl("train", True, 16, True)
    opt = torch.optim.AdamW(model_u.parameters(), 1e-3, weight_decay=1e-4)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, 40)
    best, wait, log = -1, 0, []
    for ep in range(40):
        model_u.train(); tot = 0
        for x, y in train_dl:
            x, y = x.to(dev), y.to(dev); logit = model_u(x); p = torch.sigmoid(logit)
            dice = 1 - (2 * (p * y).sum() + 1) / (p.sum() + y.sum() + 1)
            loss = Fnn.binary_cross_entropy_with_logits(logit, y) + dice
            opt.zero_grad(); loss.backward(); opt.step(); tot += loss.item() * len(x)
        sched.step()
        m = evaluate(val_dl); log.append({"epoch": ep, "train_loss": tot / len(train_dl.dataset), **m})
        print(f"epoch {ep:02d} loss {log[-1]['train_loss']:.3f} val IoU {m['IoU']:.3f}")
        if m["IoU"] > best: best, wait = m["IoU"], 0; torch.save(model_u.state_dict(), unet_path)
        else:
            wait += 1
            if wait >= 8: break
    pd.DataFrame(log).to_csv(OUT / "unet_training_log.csv", index=False)
    model_u.load_state_dict(torch.load(unet_path, map_location=dev))

# NDVI-threshold baseline, threshold chosen on val
def ndvi_of(x): return (x[3] - x[0]) / (x[3] + x[0] + 1e-6)
val_t = [get_tile(naip_train, r.r0, r.c0) for r in tiles[tiles.split == "val"].itertuples()]
test_t = [get_tile(naip_train, r.r0, r.c0) for r in tiles[tiles.split == "test"].itertuples()]
thr_grid = np.arange(-0.1, 0.6, 0.02)
best_thr = max(thr_grid, key=lambda t: seg_metrics(np.stack([ndvi_of(x) > t for x, _ in val_t]),
                                                    np.stack([y > .5 for _, y in val_t]))["IoU"])
seg_table = pd.DataFrame([
    {"model": f"NDVI > {best_thr:.2f} (threshold tuned on val)",
     **seg_metrics(np.stack([ndvi_of(x) > best_thr for x, _ in test_t]), np.stack([y > .5 for _, y in test_t]))},
    {"model": "U-Net", **evaluate(dl("test", False, 16, False))},
]).round(3)
seg_table.to_csv(OUT / "table_unet_test.csv", index=False); display(seg_table)

# %% [markdown]
# ### Apply the U-Net to the whole city (training year and present year) and calibrate

# %%
def predict_city(naip, tag):
    path = cached(f"unet_frac_{tag}.npy")
    if path.exists():
        return np.load(path)
    model_u.eval(); out = np.full((H, W), np.nan, "float32")
    S, PAD = 20 * F, 32                     # 1000 px windows (20 grid cells) with a 32 px overlap margin
    for r0 in range(0, H2, S):
        for c0 in range(0, W2, S):
            ra, ca = max(r0 - PAD, 0), max(c0 - PAD, 0)
            rb, cb = min(r0 + S + PAD, H2), min(c0 + S + PAD, W2)
            x = np.asarray(naip[:, ra:rb, ca:cb]).astype("float32") / 255.0
            if x[3].max() == 0:
                continue
            ph, pw = (-x.shape[1]) % 16, (-x.shape[2]) % 16
            xt = torch.from_numpy(np.pad(x, ((0, 0), (0, ph), (0, pw)), mode="reflect"))[None].to(dev)
            with torch.no_grad():
                p = (torch.sigmoid(model_u(xt))[0, 0].cpu().numpy() > 0.5)[: x.shape[1], : x.shape[2]]
            p = p[r0 - ra: r0 - ra + min(S, H2 - r0), c0 - ca: c0 - ca + min(S, W2 - c0)].astype("float32")
            p[np.asarray(naip[3, r0:r0 + p.shape[0], c0:c0 + p.shape[1]]) == 0] = np.nan
            hh, ww = p.shape[0] // F, p.shape[1] // F
            out[r0 // F: r0 // F + hh, c0 // F: c0 // F + ww] = block_mean(p)
    np.save(path, out)
    return out

unet_train = predict_city(naip_train, YEAR_TRAIN)
cell_split = np.full((H, W), "", dtype=object)
for r in tiles.itertuples():
    cell_split[r.r0 // F:(r.r0 + TILE) // F, r.c0 // F:(r.c0 + TILE) // F] = r.split
m_val = valid & (cell_split == "val") & np.isfinite(unet_train)
m_test = valid & (cell_split == "test") & np.isfinite(unet_train)
iso = IsotonicRegression(y_min=0, y_max=1, out_of_bounds="clip").fit(unet_train[m_val], can18[m_val])
def r2(a, b): return 1 - np.sum((a - b) ** 2) / np.sum((b - b.mean()) ** 2)
agree = pd.DataFrame([{"cells": "test blocks", "raw R²": r2(unet_train[m_test], can18[m_test]),
                       "raw MAE": np.abs(unet_train[m_test] - can18[m_test]).mean(),
                       "calibrated R²": r2(iso.predict(unet_train[m_test]), can18[m_test]),
                       "calibrated MAE": np.abs(iso.predict(unet_train[m_test]) - can18[m_test]).mean()}]).round(3)
agree.to_csv(OUT / "table_unet_cell_agreement.csv", index=False); display(agree)

naip_now = naip_mosaic(YEAR_NOW)
unet_now = predict_city(naip_now, YEAR_NOW)
UNET_PASSES = seg_table.IoU.iloc[1] > seg_table.IoU.iloc[0]          # protocol E1 judgement
if UNET_PASSES:
    can_now = np.where(np.isfinite(unet_now), iso.predict(np.nan_to_num(unet_now).ravel()).reshape(H, W), can18)
else:
    print("E1: U-Net does not beat the NDVI baseline on test IoU -> present-day baseline uses the 2018 City canopy")
    can_now = can18.copy()
print("canopy (calibrated U-Net) %d: %.1f%%   City 2018: %.1f%%" % (YEAR_NOW, 100 * can_now[valid].mean(), 100 * can18[valid].mean()))

# %% [markdown]
# ## 8. Feature table
#
# Two feature sets:
# - **M (manipulable)** — only physical properties a planner can change or that are fixed: canopy fraction in the cell,
#   canopy in the surrounding 300 m and 700 m windows (captures spill-over cooling), building fraction, building fraction in 300 m,
#   building height, water fraction, distance to water, elevation. **Used for counterfactuals.**
# - **S (spectral)** — M plus Landsat NDVI and NDBI. Usually more accurate, but NDVI/NDBI move together with canopy,
#   so they cannot be held fixed in a counterfactual. S is reported as an accuracy ceiling.

# %%
def make_features(canopy, bldg=bldg_frac, ndvi=None, ndbi=None):
    f = {
        "canopy": canopy,
        "canopy_300m": focal_mean(canopy, valid, 3),
        "canopy_700m": focal_mean(canopy, valid, 7),
        "bldg_frac": bldg,
        "bldg_300m": focal_mean(bldg, valid, 3),
        "bldg_height": bldg_h,
        "water_frac": np.nan_to_num(water_frac),
        "water_dist": water_dist,
        "elev": elev,
    }
    if ndvi is not None:
        f["ndvi"], f["ndbi"] = ndvi, ndbi
    return f

M_COLS = ["canopy", "canopy_300m", "canopy_700m", "bldg_frac", "bldg_300m", "bldg_height", "water_frac", "water_dist", "elev"]
S_COLS = M_COLS + ["ndvi", "ndbi"]
MONO = {c: -1 for c in ("canopy", "canopy_300m", "canopy_700m")}   # physical prior: more canopy never warms

def to_X(f, cols, mask=valid):
    return np.column_stack([f[c][mask] for c in cols])

feat18 = make_features(can18, ndvi=LS["A_2018"]["ndvi"], ndbi=LS["A_2018"]["ndbi"])
finite = np.all([np.isfinite(feat18[c]) for c in S_COLS], axis=0)
print("cells dropped for missing features:", int((valid & ~finite).sum()))
valid &= finite; block_id_v = block_id
feat18 = make_features(can18, ndvi=LS["A_2018"]["ndvi"], ndbi=LS["A_2018"]["ndbi"])   # recompute context on final mask
yA = LS["A_2018"]["lst_rel"][valid]; groups = block_id[valid]
XM, XS = to_X(feat18, M_COLS), to_X(feat18, S_COLS)
print(XM.shape, "cells ×", len(M_COLS), "features")

# %% [markdown]
# ## 9. LST model: baselines, spatial cross-validation, SHAP
#
# Target: period-A relative LST (°C above / below the city median). Five-fold **spatial** CV with 1 km blocks
# (cells of the same block never split between train and test) is the primary score; ordinary random CV is reported
# alongside to show how much spatial leakage would inflate the score.
# The LightGBM settings are chosen from a small grid by spatial CV; those CV scores are therefore slightly optimistic.
# Amendment A2.1 quantifies this with nested spatial CV and checks larger blocks (2 km, 4 km), because the 300 m / 700 m
# context features can carry information across 1 km block edges. A monotone-free LightGBM is fitted only as a diagnostic.

# %%
from sklearn.model_selection import GroupKFold, KFold
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
import lightgbm as lgb

def lgbm(cols, mono=True, **kw):
    params = dict(n_estimators=600, learning_rate=0.03, num_leaves=31, min_child_samples=40, subsample=0.8,
                  subsample_freq=1, colsample_bytree=0.8, reg_lambda=1.0, random_state=SEED, verbose=-1)
    params.update(kw)
    params["monotone_constraints"] = [MONO.get(c, 0) if mono else 0 for c in cols]   # mono=False only for diagnostics (A2)
    return lgb.LGBMRegressor(**params)

def cv_score(make, X, y, splitter, groups=None):
    pred = np.zeros_like(y)
    for tr, te in splitter.split(X, y, groups):
        m = make(); m.fit(X[tr], y[tr]); pred[te] = m.predict(X[te])
    res = pred - y
    return {"RMSE": np.sqrt(np.mean(res ** 2)), "MAE": np.mean(np.abs(res)), "R2": 1 - np.sum(res ** 2) / np.sum((y - y.mean()) ** 2)}, pred

gkf, kf = GroupKFold(5), KFold(5, shuffle=True, random_state=SEED)

# small grid for LightGBM (M features), chosen by spatial CV
grid = [dict(num_leaves=nl, min_child_samples=mc) for nl in (15, 31, 63) for mc in (20, 80)]
grid_scores = [(g, cv_score(lambda: lgbm(M_COLS, **g), XM, yA, gkf, groups)[0]["RMSE"]) for g in grid]
BEST_LGB = min(grid_scores, key=lambda t: t[1])[0]
print("LightGBM settings chosen by spatial CV:", BEST_LGB)

models = {
    "Linear: NDVI only": (lambda: LinearRegression(), XS[:, [S_COLS.index("ndvi")]]),
    "Linear: M features": (lambda: LinearRegression(), XM),
    "Random forest: M": (lambda: RandomForestRegressor(300, min_samples_leaf=5, n_jobs=-1, random_state=SEED), XM),
    "LightGBM: M (monotone canopy)": (lambda: lgbm(M_COLS, **BEST_LGB), XM),
    "LightGBM: S (+NDVI, NDBI)": (lambda: lgbm(S_COLS, **BEST_LGB), XS),
}
rows_ = []; oof = {}
for name, (mk, X) in models.items():
    s_sp, p_sp = cv_score(mk, X, yA, gkf, groups); s_rd, _ = cv_score(mk, X, yA, kf)
    oof[name] = p_sp
    rows_.append({"model": name, "spatial RMSE": s_sp["RMSE"], "spatial MAE": s_sp["MAE"], "spatial R²": s_sp["R2"],
                  "random-CV R²": s_rd["R2"]})
cv_table = pd.DataFrame(rows_).round(3)
cv_table.to_csv(OUT / "table_lst_model_cv.csv", index=False); display(cv_table)

# final scenario model: LightGBM on M, fit on all period-A cells
f_model = lgbm(M_COLS, **BEST_LGB).fit(XM, yA)

# A2.1 robustness of the CV score (registered in amendment A2 before the final run)
def block_ids(km):
    return ((((rows * RES) // (km * 1000)) * 10_000 + (cols * RES) // (km * 1000)))[valid]
cvr = []
for km in (1, 2, 4):
    g_ = block_ids(km); s_, _ = cv_score(lambda: lgbm(M_COLS, **BEST_LGB), XM, yA, gkf, g_)
    cvr.append({"check": f"LightGBM M, spatial CV with {km} km blocks (settings fixed)", "blocks": int(np.unique(g_).size),
                "R²": s_["R2"], "RMSE": s_["RMSE"], "note": ""})
pred_n = np.zeros_like(yA); chosen = []
for tr, te in gkf.split(XM, yA, groups):          # nested: settings chosen inside each outer training set only
    inner_rmse = []
    for g in grid:
        p_in = np.zeros(len(tr))
        for itr, ite in GroupKFold(5).split(XM[tr], yA[tr], groups[tr]):
            p_in[ite] = lgbm(M_COLS, **g).fit(XM[tr][itr], yA[tr][itr]).predict(XM[tr][ite])
        inner_rmse.append(np.sqrt(np.mean((p_in - yA[tr]) ** 2)))
    g_best = grid[int(np.argmin(inner_rmse))]; chosen.append(f"{g_best['num_leaves']}/{g_best['min_child_samples']}")
    pred_n[te] = lgbm(M_COLS, **g_best).fit(XM[tr], yA[tr]).predict(XM[te])
res_n = pred_n - yA
cvr.append({"check": "LightGBM M, nested spatial CV (1 km blocks; grid chosen inside each outer fold)", "blocks": int(np.unique(groups).size),
            "R²": 1 - np.sum(res_n ** 2) / np.sum((yA - yA.mean()) ** 2), "RMSE": float(np.sqrt(np.mean(res_n ** 2))),
            "note": "settings chosen (num_leaves/min_child_samples) per outer fold: " + ", ".join(chosen)})
s_free, _ = cv_score(lambda: lgbm(M_COLS, mono=False, **BEST_LGB), XM, yA, gkf, groups)
cvr.append({"check": "LightGBM M without monotone constraint (diagnostic), 1 km blocks", "blocks": int(np.unique(groups).size),
            "R²": s_free["R2"], "RMSE": s_free["RMSE"], "note": "not used for scenarios"})
cv_rob = pd.DataFrame(cvr).round(3); cv_rob.to_csv(OUT / "table_cv_robustness.csv", index=False); display(cv_rob)
f_free = lgbm(M_COLS, mono=False, **BEST_LGB).fit(XM, yA)   # diagnostic model (A2.2, A2.5)

# %%
import shap
sample = rng.choice(len(XM), size=min(5000, len(XM)), replace=False)
expl = shap.TreeExplainer(f_model)
sv = expl.shap_values(XM[sample])
shap.summary_plot(sv, XM[sample], feature_names=M_COLS, show=False)
plt.title("SHAP: drivers of relative LST (model M)"); plt.tight_layout(); plt.savefig(OUT / "fig_shap.png", dpi=130); plt.show()
pd.DataFrame({"feature": M_COLS, "mean|SHAP| (°C)": np.abs(sv).mean(axis=0)}).sort_values("mean|SHAP| (°C)", ascending=False) \
  .round(3).to_csv(OUT / "table_shap_importance.csv", index=False)

# residual map of the spatial-CV predictions
res_map = np.full((H, W), np.nan); res_map[valid] = oof["LightGBM: M (monotone canopy)"] - yA
plt.figure(figsize=(6, 6)); plt.imshow(res_map, cmap="RdBu_r", norm=TwoSlopeNorm(0, -3, 3)); plt.colorbar(shrink=.7)
plt.title("Spatial-CV residual (pred − obs, °C)"); plt.axis("off"); plt.savefig(OUT / "fig_cv_residuals.png", dpi=130); plt.show()

# %% [markdown]
# ## 10. Historical observational validation (2008 → 2018)
#
# A plausibility check of the scenario model, **not causal identification**: canopy change was not assigned at random.
# If the model's canopy–LST relationship transfers over time, cells that **gained** canopy between 2008 and 2018 should have
# cooled relative to the city, and cells that **lost** canopy should have warmed, by about the amount the model estimates.
#
# Limits of independence: the model is monotone in the three canopy features, so the *direction* of the predicted change
# is fixed by construction and only its *size* is tested; the period-A (2018) end of the observed change is the model's
# training target (period-B temperatures were never used). Amendment A2.2 adds an out-of-fold prediction, a monotone-free
# diagnostic model and 2 km / 4 km block bootstraps.
#
# - Observed change: period-A relative LST − period-B relative LST (relative LST removes weather and most sensor bias).
# - Predicted change: model(canopy 2018 features) − model(canopy 2008 features), all else held at 2018 values.
# - Control for building change: ΔNDBI enters the observed-change regression.
# - **Negative control:** cells with less than 1 percentage point of canopy change should show no systematic change.
# - Uncertainty: 1 km block bootstrap (1,000 draws).
#
# The model was fitted on period-A temperatures only; period-B temperatures were never used in fitting.

# %%
feat08 = make_features(can08)
pred18 = f_model.predict(to_X(feat18, M_COLS)); pred08 = f_model.predict(to_X(feat08, M_COLS))
d_pred = pred18 - pred08
d_obs = (LS["A_2018"]["lst_rel"] - LS["B_2008"]["lst_rel"])[valid]
d_can = (can18 - can08)[valid]
d_ndbi = (LS["A_2018"]["ndbi"] - LS["B_2008"]["ndbi"])[valid]
ok = np.isfinite(d_obs) & np.isfinite(d_ndbi)

def ols(y, X):
    X1 = np.column_stack([np.ones(len(y)), X]); return np.linalg.lstsq(X1, y, rcond=None)[0]

def boot(fn, n=1000, grp=None):
    grp = groups if grp is None else grp
    ub = np.unique(grp[ok]); idx_by = {b: np.where(grp[ok] == b)[0] for b in ub}; out = []
    for _ in range(n):
        pick = np.concatenate([idx_by[b] for b in rng.choice(ub, len(ub), replace=True)]); out.append(fn(pick))
    return np.percentile(out, [2.5, 97.5], axis=0)

yo, yp, dc, dn = d_obs[ok], d_pred[ok], d_can[ok], d_ndbi[ok]
slope_obs = ols(yo, np.column_stack([dc, dn]))[1] * 0.1      # °C per +10 pp canopy, controlling ΔNDBI
slope_pred = ols(yp, dc)[1] * 0.1
ci_obs = boot(lambda i: ols(yo[i], np.column_stack([dc[i], dn[i]]))[1] * 0.1)
ci_pred = boot(lambda i: ols(yp[i], dc[i])[1] * 0.1)
r_pp = np.corrcoef(yp, yo)[0, 1]
ctrl = np.abs(dc) < 0.01
ne_table = pd.DataFrame([
    {"quantity": "observed ΔLST per +10 pp canopy (controls ΔNDBI)", "estimate": slope_obs, "95% CI": f"[{ci_obs[0]:.3f}, {ci_obs[1]:.3f}]"},
    {"quantity": "model-estimated ΔLST per +10 pp canopy", "estimate": slope_pred, "95% CI": f"[{ci_pred[0]:.3f}, {ci_pred[1]:.3f}]"},
    {"quantity": "correlation(predicted Δ, observed Δ), all cells", "estimate": r_pp, "95% CI": ""},
    {"quantity": f"negative control: mean observed Δ where |Δcanopy|<1 pp (n={ctrl.sum()})", "estimate": yo[ctrl].mean(),
     "95% CI": f"± {1.96 * yo[ctrl].std() / np.sqrt(ctrl.sum()):.3f} (naive)"},
    {"quantity": "cells with ≥5 pp gain / ≥5 pp loss", "estimate": f"{(dc >= .05).sum()} / {(dc <= -.05).sum()}", "95% CI": ""},
])
ne_table["estimate"] = ne_table.estimate.apply(lambda v: round(v, 3) if isinstance(v, float) else v)
# protocol E3 judgement
same_sign = np.sign(slope_obs) == np.sign(slope_pred)
overlap = not (ci_obs[1] < ci_pred[0] or ci_pred[1] < ci_obs[0])
obs_excludes_zero = (ci_obs[0] > 0) or (ci_obs[1] < 0)
if same_sign and overlap and obs_excludes_zero:
    E3 = "consistent"
elif same_sign and obs_excludes_zero:
    E3 = "partly consistent"
else:
    E3 = "inconsistent"
RESCALE = slope_obs / slope_pred if E3 == "partly consistent" else 1.0
print("E3 judgement:", E3, "| rescale factor for siting benefits:", round(RESCALE, 3))
ne_table.loc[len(ne_table)] = {"quantity": "E3 judgement (protocol rules)", "estimate": E3, "95% CI": f"rescale {RESCALE:.3f}"}
ne_table.to_csv(OUT / "table_historical_validation.csv", index=False); display(ne_table)

# A2.2 robustness of the historical comparison (registered before the final run)
X08 = to_X(feat08, M_COLS)
d_oof = np.full(len(yA), np.nan)
for tr, te in gkf.split(XM, yA, groups):          # out-of-fold: neither end of the predicted change is in-sample
    mm = lgbm(M_COLS, **BEST_LGB).fit(XM[tr], yA[tr]); d_oof[te] = mm.predict(XM[te]) - mm.predict(X08[te])
ypo = d_oof[ok]
d_free = (f_free.predict(XM) - f_free.predict(X08))[ok]
f10 = dict(feat18); f10["canopy"] = np.minimum(can18 + 0.1, 1 - 1e-9)
warm_free = float(np.mean(f_free.predict(to_X(f10, M_COLS)) - f_free.predict(XM) > 1e-6))
fmt = lambda c: f"[{c[0]:.3f}, {c[1]:.3f}]"
rob = [
    {"check": "model-estimated slope, out-of-fold spatial-CV models", "estimate": ols(ypo, dc)[1] * 0.1,
     "95% CI": fmt(boot(lambda i: ols(ypo[i], dc[i])[1] * 0.1))},
    {"check": "model-estimated slope, monotone-free diagnostic model", "estimate": ols(d_free, dc)[1] * 0.1,
     "95% CI": fmt(boot(lambda i: ols(d_free[i], dc[i])[1] * 0.1))},
    {"check": "monotone-free model: share of cells where +10 pp own-cell canopy is predicted to warm", "estimate": warm_free, "95% CI": ""},
    {"check": "observed slope without ΔNDBI control", "estimate": ols(yo, dc)[1] * 0.1, "95% CI": fmt(boot(lambda i: ols(yo[i], dc[i])[1] * 0.1))},
]
for km in (2, 4):
    gk = block_ids(km)
    rob.append({"check": f"observed slope, {km} km block bootstrap", "estimate": slope_obs,
                "95% CI": fmt(boot(lambda i: ols(yo[i], np.column_stack([dc[i], dn[i]]))[1] * 0.1, grp=gk))})
    rob.append({"check": f"model-estimated slope, {km} km block bootstrap", "estimate": slope_pred,
                "95% CI": fmt(boot(lambda i: ols(yp[i], dc[i])[1] * 0.1, grp=gk))})
rob.append({"check": "observed ΔLST in gain cells (≥5 pp) minus negative-control mean", "estimate": yo[dc >= .05].mean() - yo[ctrl].mean(), "95% CI": ""})
rob.append({"check": "observed ΔLST in loss cells (≤−5 pp) minus negative-control mean", "estimate": yo[dc <= -.05].mean() - yo[ctrl].mean(), "95% CI": ""})
rob.append({"check": "mean canopy change (pp) in gain / loss cells", "estimate": f"{100*dc[dc >= .05].mean():.1f} / {100*dc[dc <= -.05].mean():.1f}", "95% CI": ""})
hv_rob = pd.DataFrame(rob); hv_rob["estimate"] = hv_rob.estimate.apply(lambda v: round(v, 3) if isinstance(v, float) else v)
hv_rob.to_csv(OUT / "table_historical_validation_robustness.csv", index=False); display(hv_rob)

bins = np.quantile(dc, np.linspace(0, 1, 11)); b = np.clip(np.digitize(dc, bins[1:-1]), 0, 9)
bt = pd.DataFrame({"bin": b, "dc": dc, "obs": yo, "pred": yp}).groupby("bin").mean()
plt.figure(figsize=(6, 4.5))
plt.plot(bt.dc * 100, bt.obs, "o-", label="observed Δ relative LST"); plt.plot(bt.dc * 100, bt.pred, "s--", label="model-estimated Δ")
plt.axhline(0, c="grey", lw=.8); plt.axvline(0, c="grey", lw=.8)
plt.xlabel("canopy change 2008→2018 (percentage points)"); plt.ylabel("Δ relative LST (°C)"); plt.legend()
plt.title("Historical observational validation: deciles of canopy change"); plt.tight_layout(); plt.savefig(OUT / "fig_historical_validation.png", dpi=130); plt.show()

# %% [markdown]
# ## 11. Hypothetical canopy scenarios and budgeted siting (recommended planting locations)
#
# **Present-day baseline:** calibrated U-Net canopy for the latest NAIP year (section 7).
# **Intervention:** cells are filled in rank order; each receives up to `min(DELTA_MAX, plantable)` extra canopy fraction
# (plantable = 1 − canopy − building fraction − water fraction). **The last cell receives only the remaining budget**
# (protocol amendment A1.1), so the added canopy never exceeds the budget.
#
# **Two different calculations (never mixed):**
# - *Ranking* uses the **local approximation**: the cooling in a cell when only its own canopy changes (context held fixed).
# - *Evaluation* uses the **full model**: canopy actually allocated in every cell, 300 m / 700 m context recomputed (spill-over).
#
# **Metric — population-weighted land surface cooling benefit (person-°C):** Σ over cells of estimated residents ×
# max(0, model-estimated LST decrease), for all residents, residents 65+ and residents below poverty. It is a scenario
# comparison index: LST ≠ air temperature ≠ felt heat, residents are dasymetric estimates, and the budget is a hypothetical
# long-term *additional canopy area* (1 cell = 1 ha; a cell can gain at most DELTA_MAX × 1 ha), not money and not
# canopy that could be planted or grown at once. Because the model is monotone in all canopy features, the estimated
# change is never warming, so max(0, ·) only guards against rounding.
#
# Strategies (same candidates, budget, cap, population and evaluation):
#
# | strategy | ranking score | origin |
# |---|---|---|
# | Hottest first | present-day LST | run 1 |
# | HVI first | City HVI (ties by LST) | run 1 |
# | Canopy gap first | lowest canopy | run 1 |
# | Model-targeted | residents in 3×3 neighbourhood × local cooling per unit canopy | run 1 |
# | Random | random order, 5 seeds × 100 draws | run 1 (seeds: A1.2) |
# | Population-first | residents in 3×3 neighbourhood | A1.2 |
# | Cooling-only | local cooling per unit canopy | A1.2 |
# | Population × heat | residents in 3×3 neighbourhood × LST percentile rank | A1.2 |
# | Model-targeted (65+) / (poverty) | as model-targeted, with that group's residents | A1.3 |

# %%
from scipy.stats import rankdata

CELL_HA = RES * RES / 1e4
feat_now = make_features(can_now)
base_pred = np.full((H, W), np.nan); base_pred[valid] = f_model.predict(to_X(feat_now, M_COLS))

def plantable(canopy, dmax=DELTA_MAX):
    return np.clip(np.minimum(dmax, 1 - canopy - bldg_frac - np.nan_to_num(water_frac)), 0, None) * valid

_base_cache = {}
def base_pred_for(canopy):
    key = id(canopy)
    if key not in _base_cache:
        p = np.full((H, W), np.nan); p[valid] = f_model.predict(to_X(make_features(canopy), M_COLS)); _base_cache[key] = p
    return _base_cache[key]

def full_effect(add, canopy=can_now):
    """Full evaluation: `add` = canopy fraction actually allocated per cell; context features recomputed (spill-over)."""
    new = canopy + add
    assert np.nanmax(np.where(valid, new, 0)) <= 1 + 1e-9, "canopy above 1"
    pred = np.full((H, W), np.nan); pred[valid] = f_model.predict(to_X(make_features(new), M_COLS))
    return np.where(valid, pred - base_pred_for(canopy), 0.0), add

def local_effect(canopy=can_now, dmax=DELTA_MAX):
    """Ranking only: cooling in the cell itself if only its own canopy rises by its plantable capacity (context held)."""
    f = make_features(canopy); f2 = dict(f); f2["canopy"] = canopy + plantable(canopy, dmax)
    d = np.zeros((H, W)); d[valid] = f_model.predict(to_X(f2, M_COLS)) - f_model.predict(to_X(f, M_COLS))
    return d

TIEBREAK = np.random.default_rng(SEED + 1).random((H, W))   # fixed, seeded order among cells with equal scores

def choose(order_score, budget_ha, canopy=can_now, dmax=DELTA_MAX):
    """Greedy allocation in descending score (ties broken by a fixed seeded random order). Returns the canopy fraction
    added per cell; the last cell gets only the remaining budget, so Σ added ≤ budget and each cell ≤ its capacity.
    Budget arithmetic is in float64 (float32 accumulation overshot the budget by ~0.002 ha in run 2a)."""
    pl = plantable(canopy, dmax).astype("float64"); cand = np.where(valid & (pl > 0.01))
    order = np.lexsort((TIEBREAK[cand], -np.asarray(order_score, dtype="float64")[cand]))
    add = np.zeros((H, W)); remaining = float(budget_ha)
    for k in order:
        if remaining <= 1e-9:
            break
        r, c = cand[0][k], cand[1][k]
        a = float(min(pl[r, c], remaining / CELL_HA))
        add[r, c] = a; remaining -= a * CELL_HA
    return add

lst_now = LS["C_now"]["lst_abs"]
def score_strategies(canopy=can_now, dmax=DELTA_MAX, weight=pop):
    loc = local_effect(canopy, dmax); pl = plantable(canopy, dmax)
    cool = (-loc) / np.maximum(pl, 1e-6)                          # local cooling per unit of added canopy fraction
    nb = lambda w_: np.nan_to_num(focal_mean(w_, valid, 3) * 9)   # residents within the 3×3 neighbourhood
    cand = valid & (pl > 0.01)
    lst_c = np.where(np.isfinite(lst_now), lst_now, np.nanmin(lst_now[cand]))
    heat_rank = np.zeros((H, W)); heat_rank[cand] = rankdata(lst_c[cand]) / cand.sum()   # LST percentile rank, 0–1
    return {
        "Hottest first": np.nan_to_num(lst_now, nan=-99),
        "HVI first": np.nan_to_num(hvi_grid, nan=-1e9) + 1e-6 * np.nan_to_num(lst_now, nan=0),
        "Canopy gap first": -canopy,
        "Model-targeted": nb(weight) * cool,
        "Population-first": nb(weight),
        "Cooling-only": cool,
        "Population × heat": nb(weight) * heat_rank,
        "Model-targeted (65+)": nb(pop65) * cool,
        "Model-targeted (poverty)": nb(pop_pov) * cool,
    }

def benefit(effect, weight):
    return float(np.sum(np.nan_to_num(weight) * np.clip(-effect, 0, None)))

WEIGHTS = {"all residents": pop, "residents 65+": pop65, "residents below poverty": pop_pov}
GROUP_TOTAL = {k: float(np.nansum(w)) for k, w in WEIGHTS.items()}

def metrics(eff, add, canopy=can_now, budget=None, dmax=DELTA_MAX):
    m = {"canopy_added_ha": float(add.sum() * CELL_HA), "cells_treated": int((add > 0).sum())}
    for k, w in WEIGHTS.items():
        b = benefit(eff, w)
        m[f"person-°C ({k})"] = b
        m[f"per-capita cooling °C ({k})"] = b / GROUP_TOTAL[k]
        m[f"share ≥0.5°C ({k})"] = float(np.nansum(np.where(-eff >= 0.5, w, 0)) / GROUP_TOTAL[k])
    m["mean cooling in treated cells (°C)"] = float(-eff[add > 0].mean()) if (add > 0).any() else np.nan
    if budget is not None:
        pl = plantable(canopy, dmax)
        m["budget_ok"] = bool(m["canopy_added_ha"] <= budget + 1e-6)
        m["max excess over plantable"] = float(np.max(add - pl))
        m["max canopy after"] = float(np.nanmax(np.where(valid, canopy + add, 0)))
    return m

scores = score_strategies()
_pl0 = plantable(can_now); _cand0 = valid & (_pl0 > 0.01)
ties = pd.DataFrame([{"strategy": n, "candidate cells": int(_cand0.sum()),
                      "distinct scores": int(np.unique(np.round(np.asarray(sc, dtype="float64")[_cand0], 9)).size),
                      "cells sharing the most common score": int(pd.Series(np.round(np.asarray(sc, dtype="float64")[_cand0], 9)).value_counts().iloc[0])}
                     for n, sc in scores.items()])
ties.to_csv(OUT / "table_score_ties.csv", index=False); display(ties)
ORIGINAL = ["Hottest first", "HVI first", "Canopy gap first", "Model-targeted"]
results, allocs = [], {}
for B in BUDGETS_HA:
    for name, sc in scores.items():
        add = choose(sc, B); eff, _ = full_effect(add)
        allocs[(name, B)] = (add, eff)
        results.append({"budget_ha": B, "strategy": name, **metrics(eff, add, budget=B)})
    seed_rows = []
    for seed in range(5):
        g = np.random.default_rng(seed)
        draws = []
        for _ in range(100):
            add = choose(g.random((H, W)), B); eff, _ = full_effect(add)
            draws.append(metrics(eff, add, budget=B))
        d = pd.DataFrame(draws)
        seed_rows.append({"budget_ha": B, "seed": seed, "mean": d["person-°C (all residents)"].mean(),
                          "sd": d["person-°C (all residents)"].std(), "p05": d["person-°C (all residents)"].quantile(.05),
                          "p95": d["person-°C (all residents)"].quantile(.95), "budget_ok_all": bool(d.budget_ok.all())})
        if seed == 0: pooled = d
        else: pooled = pd.concat([pooled, d])
    rows_seed = pd.DataFrame(seed_rows)
    rand_seed_tables = rows_seed if B == BUDGETS_HA[0] else pd.concat([rand_seed_tables, rows_seed])
    results.append({"budget_ha": B, "strategy": "Random (5 seeds × 100)",
                    **{c: pooled[c].mean() for c in pooled.columns if c not in ("budget_ok",)},
                    "budget_ok": bool(pooled.budget_ok.all()),
                    "random sd (all residents)": pooled["person-°C (all residents)"].std(),
                    "random p05 (all residents)": pooled["person-°C (all residents)"].quantile(.05),
                    "random p95 (all residents)": pooled["person-°C (all residents)"].quantile(.95)})
siting = pd.DataFrame(results)
if RESCALE != 1.0:   # E3 partly consistent: illustrative sensitivity scenario scaled to the historical slope (not a validated correction)
    for k in WEIGHTS:
        siting[f"person-°C ({k}) E3-scaled scenario"] = siting[f"person-°C ({k})"] * RESCALE
siting = siting.round(4)
siting.to_csv(OUT / "table_siting_strategies.csv", index=False); display(siting)
rand_seed_tables.round(1).to_csv(OUT / "table_random_seeds.csv", index=False)

compliance = siting[["budget_ha", "strategy", "canopy_added_ha", "budget_ok", "max excess over plantable", "max canopy after"]]
compliance.to_csv(OUT / "table_budget_compliance.csv", index=False)
print("all budgets respected:", bool(compliance.budget_ok.all()),
      "| max excess over plantable:", compliance["max excess over plantable"].max(),
      "| max canopy after:", compliance["max canopy after"].max())

# protocol E4 judgement (H3): original rules only, so the new strategies cannot change it
h3 = []
for B in BUDGETS_HA:
    t = siting[siting.budget_ha == B].set_index("strategy")
    m = t.loc["Model-targeted", "person-°C (all residents)"]
    rules = t.loc[["Hottest first", "HVI first", "Canopy gap first"], "person-°C (all residents)"]
    p95 = t.loc["Random (5 seeds × 100)", "random p95 (all residents)"]
    h3.append({"budget_ha": B, "model-targeted": m, "best rule": rules.idxmax(), "best rule value": rules.max(),
               "random p95": p95, "H3 supported": bool(m > rules.max() and m > p95)})
h3 = pd.DataFrame(h3); h3.to_csv(OUT / "table_h3_judgement.csv", index=False); display(h3)

# amendment A1.2 judgement (H4) and A1.3 judgement (H5)
hyp = []
for B in BUDGETS_HA:
    t = siting[siting.budget_ha == B].set_index("strategy")
    m = t.loc["Model-targeted"]
    for comp in ("Population-first", "Population × heat", "Cooling-only"):
        hyp.append({"hypothesis": "H4", "budget_ha": B, "comparison": f"Model-targeted vs {comp}",
                    "model-targeted": m["person-°C (all residents)"], "other": t.loc[comp, "person-°C (all residents)"],
                    "ratio": m["person-°C (all residents)"] / t.loc[comp, "person-°C (all residents)"]})
    hyp.append({"hypothesis": "H4", "budget_ha": B, "comparison": "verdict (beats Population-first AND Population × heat)",
                "model-targeted": m["person-°C (all residents)"], "other": np.nan,
                "ratio": float(m["person-°C (all residents)"] > t.loc["Population-first", "person-°C (all residents)"]
                               and m["person-°C (all residents)"] > t.loc["Population × heat", "person-°C (all residents)"])})
    for grp, strat in (("residents 65+", "Model-targeted (65+)"), ("residents below poverty", "Model-targeted (poverty)")):
        gain = t.loc[strat, f"person-°C ({grp})"] / m[f"person-°C ({grp})"] - 1
        loss = 1 - t.loc[strat, "person-°C (all residents)"] / m["person-°C (all residents)"]
        hyp.append({"hypothesis": "H5", "budget_ha": B, "comparison": f"{strat} vs Model-targeted (all)",
                    "model-targeted": m[f"person-°C ({grp})"], "other": t.loc[strat, f"person-°C ({grp})"],
                    "ratio": t.loc[strat, f"person-°C ({grp})"] / m[f"person-°C ({grp})"],
                    "group gain": gain, "all-resident loss": loss, "trade-off (>5% / >5%)": bool(gain > .05 and loss > .05)})
hyp = pd.DataFrame(hyp).round(4); hyp.to_csv(OUT / "table_hypotheses_ext.csv", index=False); display(hyp)

# equity table: every strategy × every group, at every budget
eq_cols = ["budget_ha", "strategy"] + [c for c in siting.columns if c.startswith(("person-°C", "per-capita", "share ≥0.5"))]
siting[eq_cols].to_csv(OUT / "table_equity_strategies.csv", index=False)

# spatial overlap and selected cells at 200 ha
B_OV = 200
names = list(scores)
sel = {n: allocs[(n, B_OV)][0] > 0 for n in names}
jac = lambda a, b: (a & b).sum() / max((a | b).sum(), 1)
overlap = pd.DataFrame([[jac(sel[a], sel[b]) for b in names] for a in names], index=names, columns=names).round(3)
overlap.to_csv(OUT / "table_strategy_overlap_200ha.csv"); display(overlap)
parts = []
for n in names:
    add, eff = allocs[(n, B_OV)]; r_, c_ = np.where(add > 0)
    parts.append(gpd.GeoDataFrame({"strategy": n, "row": r_, "col": c_, "canopy_added_frac": add[r_, c_],
                                   "canopy_added_ha": add[r_, c_] * CELL_HA, "cooling_in_cell_C": -eff[r_, c_],
                                   "residents": pop[r_, c_], "residents_65plus": pop65[r_, c_], "residents_poverty": pop_pov[r_, c_]},
                                  geometry=[box(*(T100 * (c, r + 1)), *(T100 * (c + 1, r))) for r, c in zip(r_, c_)], crs=CRS))
pd.concat(parts).to_file(OUT / f"siting_cells_{B_OV}ha_all_strategies.gpkg")

# curves (all residents), random band
pv = siting.pivot(index="budget_ha", columns="strategy", values="person-°C (all residents)")
fig, ax = plt.subplots(figsize=(8, 5))
for n in names:
    ax.plot(pv.index, pv[n], marker="o", label=n, lw=2.2 if n == "Model-targeted" else 1.2,
            ls="--" if n in ("Population-first", "Cooling-only", "Population × heat") else "-")
rr = siting[siting.strategy.str.startswith("Random")].set_index("budget_ha")
ax.fill_between(rr.index, rr["random p05 (all residents)"], rr["random p95 (all residents)"], color="grey", alpha=.25,
                label="Random 5–95 % (5 seeds × 100)")
ax.set_xlabel("additional canopy area budget (ha)"); ax.set_ylabel("population-weighted LST cooling benefit (person-°C, all residents)")
ax.legend(fontsize=7, ncol=2); ax.set_title("Model-estimated benefit of each siting strategy (full evaluation)")
plt.tight_layout(); plt.savefig(OUT / "fig_strategy_curves.png", dpi=130); plt.show()

# small multiples of selected cells at 200 ha
fig, axes = plt.subplots(2, 5, figsize=(20, 8.5))
for a in axes.ravel(): a.axis("off")
for a, n in zip(axes.ravel(), names):
    a.imshow(np.where(valid, 1, np.nan), cmap="Greys", vmin=0, vmax=3)
    ys, xs = np.where(sel[n]); a.scatter(xs, ys, s=1.5, c="crimson"); a.set_title(n, fontsize=10)
plt.suptitle(f"Cells selected by each strategy, {B_OV} ha additional canopy area"); plt.tight_layout(); plt.savefig(OUT / "fig_strategy_maps_200ha.png", dpi=110); plt.show()

# %% [markdown]
# ## 12. Sensitivity analysis
#
# 1. **Grid size:** rebuild features and target at 200 m (2 × 2 aggregation) and re-run spatial CV and the natural-experiment slope.
# 2. **Period transfer:** the period-A model predicts present-day (period C) relative LST from present-day canopy.
# 3. **Planting cap:** DELTA_MAX ∈ {0.1, 0.2, 0.3}, every strategy at 200 ha, with the H4 comparison per cap (A2.3).
# 4. **Who counts:** all residents vs 65+ vs below poverty (already in the section 11 table).
# 5. **Ranking stability:** overlap of each strategy's selected cells across caps (A2.3).
# 6. **Tie order:** three further seeds for the tie-break order, every strategy and budget, H4 per seed (A2.4).
# 7. **Evaluation model:** the section 11 allocations at 200 ha re-evaluated with the monotone-free diagnostic model (A2.5).
# 8. **E3-scaled scenario:** benefits × the historical/model slope ratio (section 11 tables); a linear rescaling, so it changes
#    magnitudes but not the ranking of strategies.

# %%
sens = []
# 1. 200 m
def agg2(a, how=np.nanmean):
    h, w = a.shape[0] // 2, a.shape[1] // 2
    return how(a[:h * 2, :w * 2].reshape(h, 2, w, 2), axis=(1, 3))
v2 = agg2(valid.astype(float)) > 0.75
X2 = np.column_stack([agg2(np.where(valid, feat18[c], np.nan))[v2] for c in M_COLS])
y2 = agg2(np.where(valid, LS["A_2018"]["lst_rel"], np.nan))[v2]
g2 = (((np.indices(v2.shape)[0] * 200) // 1000) * 10_000 + (np.indices(v2.shape)[1] * 200) // 1000)[v2]
s2, _ = cv_score(lambda: lgbm(M_COLS, **BEST_LGB), X2, y2, gkf, g2)
m2 = lgbm(M_COLS, **BEST_LGB).fit(X2, y2)
dc2 = agg2(np.where(valid, can18 - can08, np.nan))[v2]
X2_08 = X2.copy()
for j, c in enumerate(M_COLS):
    if c.startswith("canopy"):
        X2_08[:, j] = agg2(np.where(valid, feat08[c], np.nan))[v2]
dpred2 = m2.predict(X2) - m2.predict(X2_08)
dobs2 = agg2(np.where(valid, LS["A_2018"]["lst_rel"] - LS["B_2008"]["lst_rel"], np.nan))[v2]
dndbi2 = agg2(np.where(valid, LS["A_2018"]["ndbi"] - LS["B_2008"]["ndbi"], np.nan))[v2]
k2 = np.isfinite(dobs2) & np.isfinite(dndbi2)
sens.append({"test": "grid 200 m", "spatial R²": s2["R2"], "spatial RMSE": s2["RMSE"],
             "observed ΔLST per +10pp": ols(dobs2[k2], np.column_stack([dc2[k2], dndbi2[k2]]))[1] * 0.1,
             "predicted ΔLST per +10pp": ols(dpred2[k2], dc2[k2])[1] * 0.1})
sens.append({"test": "grid 100 m (main)", "spatial R²": cv_table.loc[cv_table.model.str.startswith("LightGBM: M"), "spatial R²"].iloc[0],
             "spatial RMSE": cv_table.loc[cv_table.model.str.startswith("LightGBM: M"), "spatial RMSE"].iloc[0],
             "observed ΔLST per +10pp": slope_obs, "predicted ΔLST per +10pp": slope_pred})
# 2. period transfer
yC = LS["C_now"]["lst_rel"]; mC = valid & np.isfinite(yC)
pC = f_model.predict(np.column_stack([feat_now[c][mC] for c in M_COLS]))
sens.append({"test": f"period transfer: A model → period C ({YEAR_NOW} canopy)", "spatial R²": r2(pC, yC[mC]),
             "spatial RMSE": float(np.sqrt(np.mean((pC - yC[mC]) ** 2)))})
sens_table = pd.DataFrame(sens).round(3); sens_table.to_csv(OUT / "table_sensitivity_model.csv", index=False); display(sens_table)

def h4_verdict(d, col="person-°C (all residents)"):
    d = d.set_index("strategy")[col]
    return bool(d["Model-targeted"] > d["Population-first"] and d["Model-targeted"] > d["Population × heat"])

# 3 & 5. planting cap (A2.3): every strategy at 200 ha
cap_rows, tops = [], {}
for dm in (0.1, 0.2, 0.3):
    sc = score_strategies(dmax=dm)
    for name in sc:
        add = choose(sc[name], 200, dmax=dm); eff, _ = full_effect(add)
        cap_rows.append({"DELTA_MAX": dm, "strategy": name, **{f"person-°C ({k})": benefit(eff, w) for k, w in WEIGHTS.items()},
                         "canopy_added_ha": add.sum() * CELL_HA, "cells_treated": int((add > 0).sum())})
        tops[(dm, name)] = add > 0
cap_table = pd.DataFrame(cap_rows)
cap_table["overlap (Jaccard) with own cells at DELTA_MAX=0.2"] = [jac(tops[(r.DELTA_MAX, r.strategy)], tops[(0.2, r.strategy)]) for r in cap_table.itertuples()]
cap_table = cap_table.round(3); cap_table.to_csv(OUT / "table_sensitivity_cap.csv", index=False); display(cap_table)

# 6. tie order (A2.4)
TB_MAIN = TIEBREAK; tie_rows = []
for ts in (2, 3, 4):
    TIEBREAK = np.random.default_rng(SEED + ts).random((H, W))
    for B in BUDGETS_HA:
        for name, sc in scores.items():
            add = choose(sc, B); eff, _ = full_effect(add)
            tie_rows.append({"tie seed": SEED + ts, "budget_ha": B, "strategy": name,
                             **{f"person-°C ({k})": benefit(eff, w) for k, w in WEIGHTS.items()},
                             "overlap (Jaccard) with main tie order": jac(add > 0, allocs[(name, B)][0] > 0)})
TIEBREAK = TB_MAIN
tie_table = pd.DataFrame(tie_rows).round(3); tie_table.to_csv(OUT / "table_sensitivity_tie_order.csv", index=False)

# H4 robustness summary over caps and tie seeds (main run included)
h4r = [{"variation": "main run (cap 0.2, tie seed %d)" % (SEED + 1), "budget_ha": B,
        "H4 supported": h4_verdict(siting[siting.budget_ha == B])} for B in BUDGETS_HA]
h4r += [{"variation": f"cap {dm}", "budget_ha": 200, "H4 supported": h4_verdict(cap_table[cap_table.DELTA_MAX == dm])} for dm in (0.1, 0.2, 0.3)]
h4r += [{"variation": f"tie seed {s_}", "budget_ha": B, "H4 supported": h4_verdict(tie_table[(tie_table["tie seed"] == s_) & (tie_table.budget_ha == B)])}
        for s_ in tie_table["tie seed"].unique() for B in BUDGETS_HA]
h4r = pd.DataFrame(h4r); h4r.to_csv(OUT / "table_h4_robustness.csv", index=False); display(h4r)

# 7. evaluation model (A2.5): same 200 ha allocations, monotone-free model
base_free = np.full((H, W), np.nan); base_free[valid] = f_free.predict(to_X(feat_now, M_COLS))
em_rows = []
for name in scores:
    add, eff = allocs[(name, 200)]
    pf = np.full((H, W), np.nan); pf[valid] = f_free.predict(to_X(make_features(can_now + add), M_COLS))
    eff_f = np.where(valid, pf - base_free, 0.0)
    em_rows.append({"strategy": name, "person-°C main model (all)": benefit(eff, pop),
                    "person-°C monotone-free model (all)": benefit(eff_f, pop),
                    "monotone-free: residents in cells with net warming": float(np.nansum(np.where(eff_f > 1e-6, pop, 0)))})
em_table = pd.DataFrame(em_rows)
em_table["rank main"] = em_table["person-°C main model (all)"].rank(ascending=False).astype(int)
em_table["rank monotone-free"] = em_table["person-°C monotone-free model (all)"].rank(ascending=False).astype(int)
em_table = em_table.round(1); em_table.to_csv(OUT / "table_sensitivity_eval_model.csv", index=False); display(em_table)

# %% [markdown]
# ## 13. Maps and exports

# %%
B_MAP = 200
add_model = choose(scores["Model-targeted"], B_MAP); sel_hot = choose(scores["Hottest first"], B_MAP) > 0
eff_model, _ = full_effect(add_model); sel_model = add_model > 0
pot = np.where(valid, -local_effect(), np.nan)
fig, ax = plt.subplots(2, 2, figsize=(13, 13))
panels = [(np.where(valid, lst_now, np.nan), "Present-day summer LST (°C)", "inferno", None),
          (np.where(valid, can_now, np.nan), f"Canopy fraction {YEAR_NOW} (calibrated U-Net)", "Greens", None),
          (pot, f"Model-estimated local LST cooling, +{int(DELTA_MAX*100)} pp canopy (°C)", "Blues", None),
          (np.where(valid, -eff_model, np.nan), f"Model-estimated LST cooling, model-targeted {B_MAP} ha (°C)", "Blues", None)]
for a, (arr, t, cm, nm) in zip(ax.ravel(), panels):
    im = a.imshow(arr, cmap=cm); a.set_title(t); a.axis("off"); plt.colorbar(im, ax=a, shrink=.7)
ys, xs = np.where(sel_hot); ax[1, 1].scatter(xs, ys, s=2, c="red", label=f"cells chosen by hottest-first, {B_MAP} ha")
ax[1, 1].legend(loc="lower right", markerscale=4)
plt.tight_layout(); plt.savefig(OUT / "fig_maps.png", dpi=130); plt.show()

def save_tif(arr, name):
    with rasterio.open(OUT / name, "w", driver="GTiff", height=H, width=W, count=1, dtype="float32", crs=CRS,
                       transform=T100, nodata=np.nan, compress="deflate") as dst:
        dst.write(np.where(valid, arr, np.nan).astype("float32"), 1)
for arr, name in [(lst_now, "lst_now.tif"), (can_now, "canopy_now.tif"), (pot, "cooling_potential.tif"),
                  (-eff_model, f"cooling_model_targeted_{B_MAP}ha.tif")]:
    save_tif(arr, name)

r_, c_ = np.where(sel_model)
cells = gpd.GeoDataFrame({
    "row": r_, "col": c_, "lst_now": lst_now[r_, c_], "canopy_now": can_now[r_, c_],
    "canopy_added": add_model[r_, c_], "local_cooling_C": pot[r_, c_], "residents": pop[r_, c_],
    "hvi": hvi_grid[r_, c_], "tract": [tracts.GEOID.iloc[t] if t >= 0 else None for t in tract_idx[r_, c_]],
}, geometry=[box(*(T100 * (c, r + 1)), *(T100 * (c + 1, r))) for r, c in zip(r_, c_)], crs=CRS)
cells.sort_values("local_cooling_C", ascending=False).to_file(OUT / f"priority_cells_{B_MAP}ha.gpkg")
tract_rank = cells.groupby("tract").agg(cells=("row", "size"), canopy_added_ha=("canopy_added", "sum"),
                                        residents=("residents", "sum")).sort_values("canopy_added_ha", ascending=False)
tract_rank.to_csv(OUT / f"priority_tracts_{B_MAP}ha.csv")
print("Saved outputs to", OUT); print(sorted(p.name for p in OUT.iterdir()))

# %% [markdown]
# ## 14. Key numbers for the report
#
# The cell below prints every number the report needs, read from the saved tables.
# Interpretation (what the numbers mean, why strategies differ, whether validation supports the model)
# should be written by you after reading them.

# %%
lgbM = cv_table[cv_table.model.str.startswith("LightGBM: M")].iloc[0]
lin = cv_table[cv_table.model == "Linear: NDVI only"].iloc[0]
s200 = siting[siting.budget_ha == 200].set_index("strategy")["person-°C (all residents)"]
summary = {
    "Landsat scenes kept (A / B / C)": [len(LS[p]["dates"]) for p in ("A_2018", "B_2008", "C_now")],
    "U-Net test IoU vs NDVI baseline IoU": (seg_table.IoU.iloc[1], seg_table.IoU.iloc[0]),
    "U-Net cell R² (calibrated, test blocks)": agree["calibrated R²"].iloc[0],
    "LST model spatial R² (LightGBM M) vs NDVI-only linear": (lgbM["spatial R²"], lin["spatial R²"]),
    "random-CV R² (leakage) for LightGBM M": lgbM["random-CV R²"],
    "historical observed vs model-estimated ΔLST per +10 pp canopy": (round(slope_obs, 3), round(slope_pred, 3)),
    "model-estimated slope, out-of-fold / monotone-free": tuple(hv_rob.estimate.iloc[:2]),
    "spatial CV R² with 1 / 2 / 4 km blocks, nested 1 km": tuple(cv_rob["R²"].iloc[:4]),
    "negative-control mean Δ": round(yo[ctrl].mean(), 3),
    "E1 U-Net used for present canopy": bool(UNET_PASSES),
    "E3 judgement": E3,
    "H3 supported at budgets": dict(zip(h3.budget_ha, h3["H3 supported"])),
    "200 ha: model-targeted / hottest / HVI / gap / random (person-°C)": [s200.get(k) for k in
        ("Model-targeted", "Hottest first", "HVI first", "Canopy gap first", "Random (5 seeds × 100)")],
    "200 ha: population-first / cooling-only / population × heat (person-°C)": [s200.get(k) for k in
        ("Population-first", "Cooling-only", "Population × heat")],
    "H4 supported at budgets": dict(zip(hyp[hyp.comparison.str.startswith("verdict")].budget_ha,
                                        hyp[hyp.comparison.str.startswith("verdict")].ratio.astype(bool))),
    "H5 trade-off at budgets (65+, poverty)": hyp[hyp.hypothesis == "H5"].groupby("budget_ha")["trade-off (>5% / >5%)"].apply(list).to_dict(),
    "all budgets respected": bool(compliance.budget_ok.all()),
    "H4 supported in any robustness variation": bool(h4r["H4 supported"].any()),
    "E3-scaled scenario factor (illustrative, not validated)": round(RESCALE, 3),
}
for k, v in summary.items(): print(f"{k}: {v}")
json.dump({k: str(v) for k, v in summary.items()}, open(OUT / "key_numbers.json", "w"), indent=1)

# %% [markdown]
# ## 15. Freeze: manifest of inputs and outputs
#
# SHA-256 of every cached input and every output, plus the notebook settings. Download `outputs/` from Drive and commit it
# to the repository with this manifest (see `scripts/freeze_manifest.py` for the same logic outside Colab).

# %%
import hashlib, datetime, platform
def sha256(path, chunk=1 << 22):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(chunk), b""): h.update(b)
    return h.hexdigest()
manifest = {
    "created_utc": datetime.datetime.utcnow().isoformat(timespec="seconds"),
    "python": platform.python_version(), "lightgbm": lgb.__version__, "torch": torch.__version__,
    "settings": {"POP_SOURCE": POP_SOURCE, "RES": RES, "FINE": FINE, "DELTA_MAX": DELTA_MAX, "BUDGETS_HA": BUDGETS_HA, "MIN_CLEAR": MIN_CLEAR,
                 "SEED": SEED, "YEAR_TRAIN": YEAR_TRAIN, "YEAR_NOW": YEAR_NOW, "CLASS_FIELD": CLASS_FIELD, "HVI_FIELD": HVI_FIELD,
                 "BEST_LGB": BEST_LGB, "periods": {P["name"]: LS[P["name"]]["dates"] for P in (PERIOD_A, PERIOD_B, PERIOD_C)}},
    "inputs": {p.name: {"bytes": p.stat().st_size, "sha256": sha256(p)} for p in sorted(CACHE.iterdir()) if p.is_file()},
    "outputs": {p.name: {"bytes": p.stat().st_size, "sha256": sha256(p)} for p in sorted(OUT.iterdir())
                if p.is_file() and p.name != "manifest.json"},
}
json.dump(manifest, open(OUT / "manifest.json", "w"), indent=1)
print("manifest written:", len(manifest["inputs"]), "inputs,", len(manifest["outputs"]), "outputs")

# %% [markdown]
# ## 16. Figure data export (presentation only; runs only when COOLING_FIGDATA=1)
#
# Saves the arrays behind the report figures (grids, out-of-fold predictions, SHAP values, historical-comparison cells,
# representative U-Net test tiles, allocations) to `figure_data/`. It computes no new experiment and changes no result;
# it runs after the manifest, and the manifest lists only files directly in the output folder.

# %%
if os.environ.get("COOLING_FIGDATA") == "1":
    FD = OUT / "figure_data"; FD.mkdir(exist_ok=True)
    # U-Net: per-test-tile metrics and representative examples (10th / 50th / 90th percentile of U-Net IoU)
    model_u.eval(); tdf = tiles[tiles.split == "test"].reset_index(drop=True); probs = []
    with torch.no_grad():
        for i in range(0, len(tdf), 16):
            xb = torch.from_numpy(np.stack([test_t[j][0] for j in range(i, min(i + 16, len(tdf)))])).to(dev)
            probs.append(torch.sigmoid(model_u(xb))[:, 0].cpu().numpy())
    probs = np.concatenate(probs); trow = []
    for j, r in enumerate(tdf.itertuples()):
        x, y = test_t[j]; yb = y > .5
        trow.append({"tile": j, "r0": r.r0, "c0": r.c0, "label canopy share": float(yb.mean()),
                     "IoU U-Net": float(seg_metrics(probs[j] > .5, yb)["IoU"]),
                     "IoU NDVI": float(seg_metrics(ndvi_of(x) > best_thr, yb)["IoU"])})
    tile_m = pd.DataFrame(trow); tile_m.to_csv(FD / "unet_test_tile_metrics.csv", index=False)
    elig = tile_m[(tile_m["label canopy share"] > .05) & (tile_m["label canopy share"] < .6)].sort_values("IoU U-Net").reset_index(drop=True)
    pick = [int(elig.tile.iloc[int(round(q * (len(elig) - 1)))]) for q in (0.1, 0.5, 0.9)]
    np.savez_compressed(FD / "unet_examples.npz", tiles=np.array(pick), pct=np.array([10, 50, 90]), thr=best_thr,
                        naip=np.stack([(test_t[j][0] * 255).round().astype("uint8") for j in pick]),
                        label=np.stack([test_t[j][1] > .5 for j in pick]),
                        ndvi_pred=np.stack([ndvi_of(test_t[j][0]) > best_thr for j in pick]),
                        unet_prob=np.stack([probs[j].astype("float16") for j in pick]))
    # 100 m grids
    oof_grid = {}
    for k, v in oof.items():
        g_ = np.full((H, W), np.nan, "float32"); g_[valid] = v; oof_grid["oof__" + k] = g_
    yA_grid = np.full((H, W), np.nan, "float32"); yA_grid[valid] = yA
    al = {f"add200__{n}": allocs[(n, 200)][0].astype("float32") for n in scores}
    ef = {f"eff200__{n}": allocs[(n, 200)][1].astype("float32") for n in scores}
    np.savez_compressed(FD / "grids_100m.npz", transform=np.array(tuple(T100)[:6]), crs=CRS, valid=valid, in_city=in_city,
                        tract_idx=tract_idx, lst_now=lst_now, lst_relA=LS["A_2018"]["lst_rel"], can_now=can_now,
                        can18=can18, can08=can08, pop=pop, pop65=pop65, pop_pov=pop_pov, hvi=hvi_grid, bldg_frac=bldg_frac,
                        water_frac=np.nan_to_num(water_frac), plantable=plantable(can_now), pot=pot, yA=yA_grid, **oof_grid, **al, **ef)
    np.savez_compressed(FD / "shap_sample.npz", shap=sv, X=XM[sample], cols=np.array(M_COLS))
    np.savez_compressed(FD / "historical_cells.npz", obs=yo, est=yp, est_oof=ypo, dcan=dc, dndbi=dn)
    tracts[["GEOID", "pop", "pop65", "pov_rate", "geometry"]].to_file(FD / "tracts.gpkg", layer="tracts")
    hvi[[HVI_FIELD, "geometry"]].to_file(FD / "tracts.gpkg", layer="hvi")
    gpd.GeoDataFrame(geometry=[city], crs=CRS).to_file(FD / "tracts.gpkg", layer="city")
    print("figure data written:", sorted(p.name for p in FD.iterdir()))
