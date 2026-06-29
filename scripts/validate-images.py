#!/usr/bin/env python3
"""
validate-images.py — hamster-reactions PR validator

Checks every PNG under images/ against the CONTRIBUTING rules and flags
near-duplicates via perceptual hashing. Exits non-zero on any hard failure
so CI blocks the PR.

Rules enforced:
  - .png only, lives under images/<emotion>/
  - filename is snake_case lowercase .png
  - real alpha channel (transparent background)
  - >= 512px on the shorter side
  - no case-insensitive filename collisions
  - near-duplicate detection (perceptual hash Hamming distance)

Usage:
  python scripts/validate-images.py
  python scripts/validate-images.py --dupe-threshold 5
"""

import argparse
import re
import sys
from pathlib import Path

from PIL import Image
import imagehash

ROOT = Path(__file__).resolve().parent.parent
IMAGES_DIR = ROOT / "images"
NAME_RE = re.compile(r"^[a-z0-9]+(_[a-z0-9]+)*\.png$")
MIN_EDGE = 512


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dupe-threshold", type=int, default=5,
                        help="max Hamming distance to flag as near-duplicate")
    args = parser.parse_args()

    if not IMAGES_DIR.exists():
        print("No images/ directory found.")
        return 0

    errors: list[str] = []
    warnings: list[str] = []
    seen_lower: dict[str, str] = {}
    hashes: list[tuple[str, imagehash.ImageHash]] = []

    pngs = sorted(p for p in IMAGES_DIR.rglob("*") if p.is_file())

    for path in pngs:
        rel = path.relative_to(ROOT).as_posix()

        if path.name == ".gitkeep":
            continue

        # Must be a .png
        if path.suffix.lower() != ".png":
            errors.append(f"{rel}: only .png files are allowed")
            continue

        # Must live in images/<emotion>/<file>.png (exactly one level deep)
        parts = path.relative_to(IMAGES_DIR).parts
        if len(parts) != 2:
            errors.append(f"{rel}: must be images/<emotion>/<name>.png (one folder deep)")

        # snake_case lowercase name
        if not NAME_RE.match(path.name):
            errors.append(f"{rel}: filename must be snake_case lowercase .png")

        # case-insensitive collision
        rel_lower = rel.lower()
        if rel_lower in seen_lower:
            errors.append(f"{rel}: case-insensitive collision with {seen_lower[rel_lower]}")
        else:
            seen_lower[rel_lower] = rel

        # Open + pixel checks
        try:
            with Image.open(path) as im:
                im.load()
                w, h = im.size
                if min(w, h) < MIN_EDGE:
                    errors.append(f"{rel}: {w}x{h} too small (min {MIN_EDGE}px on shorter side)")

                if im.mode not in ("RGBA", "LA", "PA") and "transparency" not in im.info:
                    errors.append(f"{rel}: needs a transparent background (no alpha channel)")
                else:
                    rgba = im.convert("RGBA")
                    alpha = rgba.getchannel("A")
                    if alpha.getextrema()[0] == 255:
                        errors.append(f"{rel}: alpha channel is fully opaque (background not transparent)")

                hashes.append((rel, imagehash.phash(im.convert("RGB"))))
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{rel}: could not open image ({exc})")

    # Near-duplicate detection
    for i in range(len(hashes)):
        for j in range(i + 1, len(hashes)):
            dist = hashes[i][1] - hashes[j][1]
            if dist <= args.dupe_threshold:
                warnings.append(
                    f"possible near-duplicate (distance {dist}): "
                    f"{hashes[i][0]} <-> {hashes[j][0]}"
                )

    if warnings:
        print("⚠️  Warnings:")
        for w in warnings:
            print(f"  - {w}")
        print()

    if errors:
        print("❌ Validation failed:")
        for e in errors:
            print(f"  - {e}")
        return 1

    print(f"✅ {len(hashes)} image(s) validated, no errors.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
