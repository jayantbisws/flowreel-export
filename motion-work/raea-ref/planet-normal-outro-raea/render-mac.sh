#!/bin/bash
# Renders the Planet Normal outro with raea on macOS (Apple Silicon).
#   cd into this folder, then:  bash render-mac.sh
# Output: out/PlanetNormal_Outro_16x9_raea.mp4 (1920x1080, 30 fps, 5.8 s, with music)
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v raea >/dev/null 2>&1; then
  if [ -x "$HOME/.local/bin/raea" ]; then export PATH="$HOME/.local/bin:$PATH"
  elif [ -x "$HOME/.raea/bin/raea" ]; then export PATH="$HOME/.raea/bin:$PATH"
  else
    echo "raea is not installed. Install it first, then run this script again:"
    echo "  curl -fsSL https://raea.io/install | sh"
    exit 1
  fi
fi

echo "raea $(raea --version 2>/dev/null || true)"
mkdir -p out stills

echo "1/2  Stills to check (frames 10, 22, 45, 60, 80, 120, 173) -> stills/"
raea render outro.tsx --at 10,22,45,60,80,120,173 -o stills/

echo "2/2  Full render -> out/PlanetNormal_Outro_16x9_raea.mp4"
raea render outro.tsx -o out/PlanetNormal_Outro_16x9_raea.mp4

echo "Done."
open out stills 2>/dev/null || true
