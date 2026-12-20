#!/bin/bash
# Planet Normal v7: intro (levels evened, words between number and rocket) and outro (music starts 9.4 s earlier).
set -euo pipefail
curl -fsSL http://192.168.64.2:8790/render-pn_intro6.sh | bash -s -- "$@"
curl -fsSL http://192.168.64.2:8790/render-pn_outro6.sh | bash -s -- "$@"
