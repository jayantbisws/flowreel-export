#!/bin/bash
# Planet Normal v6: renders the new intro (5-to-1 with the episode lines, long fade), the long outro and the sting,
# one after the other, then puts the outro's 20 s music lead-in next to them in the shared folder.
#   curl -fsSL http://192.168.64.2:8790/render-pn_v6_all.sh | bash
set -euo pipefail
curl -fsSL http://192.168.64.2:8790/render-pn_intro6.sh | bash -s -- "$@"
curl -fsSL http://192.168.64.2:8790/render-pn_outro6.sh | bash -s -- "$@"
curl -fsSL http://192.168.64.2:8790/render-pn_sting.sh | bash -s -- "$@"
# the lead-in goes where the videos went: the folder that holds the theme
dir="$(dirname "$(mdfind "kMDItemFSName == 'PLANET NORMAL INTRO BASIC.mp3'" 2>/dev/null | head -1)")"
[ -w "$dir" ] || dir="$HOME/Movies"
curl -fL --progress-bar http://192.168.64.2:8790/PlanetNormal_Outro_v6_LeadIn_20s.wav -o "$dir/PlanetNormal_Outro_v6_LeadIn_20s.wav"
echo "All done. Videos and the outro lead-in are in: $dir"
