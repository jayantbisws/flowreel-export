#!/bin/bash
# Renders the Planet Normal outro (v4, 8 s) with raea on macOS (Apple Silicon).
#   bash render-mac.sh
# Output: out/PlanetNormal_Outro_v4_16x9.mp4 (1920x1080, 30 fps, 8 s, with music)
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v raea >/dev/null 2>&1; then
  if [ -x "$HOME/.local/bin/raea" ]; then export PATH="$HOME/.local/bin:$PATH"
  elif [ -x "$HOME/.raea/bin/raea" ]; then export PATH="$HOME/.raea/bin:$PATH"
  else
    echo "raea is not installed on this Mac. Install it, then run this script again:"
    echo "  curl -fsSL https://raea.io/install | sh"
    exit 1
  fi
fi

echo "Using raea $(raea --version 2>/dev/null || echo '(version unknown)')"
mkdir -p out stills

echo "1/2  Check stills (frames 10, 22, 45, 70, 76, 95, 125, 170, 239) -> stills/"
raea render outro.tsx --at 10,22,45,70,76,95,125,170,239 -o stills/

echo "2/2  Full render -> out/PlanetNormal_Outro_v4_16x9.mp4"
raea render outro.tsx -o out/PlanetNormal_Outro_v4_16x9.mp4

echo "Done: $(pwd)/out/PlanetNormal_Outro_v4_16x9.mp4"
open -R out/PlanetNormal_Outro_v4_16x9.mp4 2>/dev/null || true
