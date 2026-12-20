#!/bin/bash
# Runs on the Mac before the film is drawn: cuts the speakers out of the frames that get sunlight behind them, where that is not done yet.
# The cut-outs only keep the added light behind the people. The first time, the cut-out tool (about 150 MB) goes into .tools inside the package.
set -euo pipefail
cd "$(dirname "$0")"
PACK="$1"
LEFT="$(node cutouts.mjs --count)"
if [ "$LEFT" = "0" ]; then echo "     all cut-outs are there"; exit 0; fi
TOOL="$PACK/.tools/cutout"
if [ ! -d "$TOOL/node_modules/@imgly/background-removal-node" ]; then
  echo "     getting the cut-out tool (first run only)"
  mkdir -p "$TOOL"; (cd "$TOOL" && echo '{"private":true}' > package.json && npm install --no-audit --no-fund --loglevel=error @imgly/background-removal-node@1.4.5)
fi
echo "     cutting out $LEFT frames"
node cutouts.mjs "$TOOL" "$PACK"
