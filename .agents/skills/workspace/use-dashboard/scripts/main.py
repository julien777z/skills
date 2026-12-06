#!/usr/bin/env python3

import importlib
import sys
from pathlib import Path


def main() -> None:
    """Run the dashboard renderer command-line interface."""

    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

    importlib.import_module("scripts.render").main()


if __name__ == "__main__":
    main()
