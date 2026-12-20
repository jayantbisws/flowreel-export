#!/bin/bash
# Cuts out both speakers in every frame where a world stands behind them, in batches so memory is given back.
# Skips what is done, so it can be started again.
cd "$(dirname "$0")/.."; P="${1:-/home/jb/motion-work/tools/matte-model}"
for r in "531 804" "190 447" "1123 1153"; do set -- $r; for ((a=$1; a<$2; a+=50)); do b=$((a+50<$2?a+50:$2)); node tools/matte.mjs "$P" film/time-machine/footage film/time-machine/matte $a $b || exit 1; done; done; echo ALL DONE
