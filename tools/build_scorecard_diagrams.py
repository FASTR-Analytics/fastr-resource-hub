#!/usr/bin/env python3
"""Moved: the two scorecard diagrams are now drawn by build_brand_diagrams.py
(GFF 2026 style, text in SCORECARD_CHAIN / SCORECARD_SHELF there).
"""
import subprocess, sys
from pathlib import Path

subprocess.run([sys.executable, str(Path(__file__).with_name("build_brand_diagrams.py")),
                "scorecard_indicator_chain", "scorecard_warehouse_shelf"], check=True)
