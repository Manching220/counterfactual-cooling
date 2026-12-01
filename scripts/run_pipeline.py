"""Run the whole pipeline as a plain Python script (local machines), logging progress to stdout.

    conda activate cooling
    python -u scripts/run_pipeline.py > run.log 2>&1

The notebook source `notebooks/counterfactual_cooling.py` is valid Python (markdown cells are comments), so this script
simply executes it with a non-interactive plotting backend. Data and outputs go to ~/counterfactual_cooling/run
unless COOLING_ROOT is set.
"""
import os
import runpy
from pathlib import Path

os.environ.setdefault("MPLBACKEND", "Agg")
runpy.run_path(str(Path(__file__).resolve().parents[1] / "notebooks" / "counterfactual_cooling.py"), run_name="__main__")
