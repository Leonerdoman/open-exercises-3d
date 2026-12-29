#!/usr/bin/env bash
# One exercise, its name in German and its animation. Needs curl and jq.
set -euo pipefail
BASE=https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0
curl -fsSL "$BASE/data/exercises/wger-1801.json" | jq -r '.name.de, .steps.de[]'
curl -fsSLO "$BASE/images/wger-1801/animation.webp"
