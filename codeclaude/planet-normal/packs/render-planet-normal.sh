#!/bin/bash
# Renders both Planet Normal stings (intro v5, outro v4), one after the other. Options pass through (for example: bash -s -- --draft).
set -euo pipefail
curl -fsSL http://192.168.64.2:8790/render-pn_intro_v5.sh | bash -s -- "$@"
curl -fsSL http://192.168.64.2:8790/render-pn_outro_v4.sh | bash -s -- "$@"
