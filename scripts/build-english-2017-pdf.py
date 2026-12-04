#!/usr/bin/env python3
"""Compatibility entry point; the shared builder defaults to the 2017 guide."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).with_name('build-english-study-pdf.py')),run_name='__main__')
