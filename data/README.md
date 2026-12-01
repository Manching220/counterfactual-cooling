# Data

No data are committed. Every layer is public and downloaded by the notebook into Google Drive
(`MyDrive/counterfactual_cooling/cache/`). Large 2 m arrays live on the Colab local disk during a run and are copied to Drive.

See [docs/DATA_SPEC.md](../docs/DATA_SPEC.md) for sources, licences, versions and how each layer is processed.
After a run, `scripts/freeze_manifest.py` records the file names, sizes and SHA-256 hashes of the cached inputs and of the outputs in
`outputs/manifest.json`, so a later run can be checked against this one.
