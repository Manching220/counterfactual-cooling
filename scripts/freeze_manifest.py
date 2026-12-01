"""Write outputs/manifest.json: SHA-256 and size of every file in the given input and output folders.

Usage (after downloading the Drive folder `counterfactual_cooling/`):
    python scripts/freeze_manifest.py --inputs path/to/cache --outputs outputs

The Colab notebook writes the same manifest at the end of a run (section 15); use this script to re-check a local copy.
"""
import argparse
import datetime
import hashlib
import json
from pathlib import Path


def sha256(path: Path, chunk: int = 1 << 22) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(chunk), b""):
            h.update(block)
    return h.hexdigest()


def listing(folder: Path, skip=()):
    return {p.name: {"bytes": p.stat().st_size, "sha256": sha256(p)}
            for p in sorted(folder.iterdir()) if p.is_file() and p.name not in skip}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--inputs", type=Path, required=False)
    ap.add_argument("--outputs", type=Path, default=Path("outputs"))
    args = ap.parse_args()
    manifest = {"created_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
                "outputs": listing(args.outputs, skip={"manifest.json", ".gitkeep"})}
    if args.inputs:
        manifest["inputs"] = listing(args.inputs)
    out = args.outputs / "manifest.json"
    out.write_text(json.dumps(manifest, indent=1))
    print(f"wrote {out}: {len(manifest['outputs'])} outputs, {len(manifest.get('inputs', {}))} inputs")


if __name__ == "__main__":
    main()
