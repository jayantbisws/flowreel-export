#!/bin/bash
# One command for the Mac: downloads the project, renders it with raea, moves the video to the shared folder.
#   curl -fsSL http://192.168.64.2:8790/render-pn_outro6.sh | bash
# Options go after "bash -s --", for example:
#   curl -fsSL http://192.168.64.2:8790/render-pn_outro6.sh | bash -s -- --draft
#   curl -fsSL http://192.168.64.2:8790/render-pn_outro6.sh | bash -s -- --shared "/path/to/shared folder"
set -euo pipefail

# The shared folder is the one that already holds these files.
KNOWN=('PN_Brand-Guidelines.pdf' 'PLANET NORMAL INTRO BASIC.mp3')
is_shared() { local k; for k in "${KNOWN[@]}"; do [ -e "$1/$k" ] || return 1; done; [ -w "$1" ]; }
find_shared() {
  [ "${#KNOWN[@]}" -gt 0 ] || return 1
  local hit
  while IFS= read -r hit; do
    if is_shared "$(dirname "$hit")"; then dirname "$hit"; return 0; fi
  done < <(mdfind "kMDItemFSName == '${KNOWN[0]}'" 2>/dev/null; find "$HOME" -maxdepth 5 -name "${KNOWN[0]}" -not -path "$HOME/Library/*" 2>/dev/null)
  return 1
}

main() {
  local dest="$HOME/Movies/PlanetNormal_Outro_16x9_60fps_v7_leadin" shared="" arg known_arg=0
  for arg in "$@"; do [ "$arg" = "--shared" ] && known_arg=1; done
  if [ "$known_arg" = 0 ]; then
    if shared="$(find_shared)"; then echo "Shared folder: $shared"
    else shared="$dest"; echo "Couldn't find the shared folder by itself, so the video will stay in $dest"; fi
  fi
  mkdir -p "$dest"
  echo "Downloading the project..."
  curl -fL --progress-bar "http://192.168.64.2:8790/PlanetNormal_Outro_16x9_60fps_v7_leadin_raea.tar.gz" -o "$dest/project.tar.gz"
  # keep what the first run fetched (Node, drawing library), replace the rest
  rm -rf "$dest/PlanetNormal_Outro_16x9_60fps_v7_leadin_raea/engine" "$dest/PlanetNormal_Outro_16x9_60fps_v7_leadin_raea/examples" "$dest/PlanetNormal_Outro_16x9_60fps_v7_leadin_raea/assets"
  tar -xzf "$dest/project.tar.gz" -C "$dest"
  rm -f "$dest/project.tar.gz"
  if [ "$known_arg" = 1 ]; then bash "$dest/PlanetNormal_Outro_16x9_60fps_v7_leadin_raea/render-mac.sh" "$@" </dev/null
  else bash "$dest/PlanetNormal_Outro_16x9_60fps_v7_leadin_raea/render-mac.sh" --shared "$shared" "$@" </dev/null; fi
}
main "$@"
