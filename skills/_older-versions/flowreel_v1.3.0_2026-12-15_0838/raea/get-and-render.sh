#!/bin/bash
# One command for the Mac: downloads the project, renders it with raea, moves the video to the shared folder.
#   curl -fsSL __URL__/__SCRIPT__ | bash
# Options go after "bash -s --", for example:
#   curl -fsSL __URL__/__SCRIPT__ | bash -s -- --draft
#   curl -fsSL __URL__/__SCRIPT__ | bash -s -- --shared "/path/to/shared folder"
set -euo pipefail

# The shared folder is the one that already holds these files.
KNOWN=(__KNOWN__)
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
  local dest="$HOME/Movies/__NAME__" shared="" arg known_arg=0
  for arg in "$@"; do [ "$arg" = "--shared" ] && known_arg=1; done
  if [ "$known_arg" = 0 ]; then
    if shared="$(find_shared)"; then echo "Shared folder: $shared"
    else shared="$dest"; echo "Couldn't find the shared folder by itself, so the video will stay in $dest"; fi
  fi
  mkdir -p "$dest"
  echo "Downloading the project..."
  curl -fL --progress-bar "__URL__/__PACK__.tar.gz" -o "$dest/project.tar.gz"
  # keep what the first run fetched (Node, drawing library), replace the rest
  rm -rf "$dest/__PACK__/engine" "$dest/__PACK__/examples" "$dest/__PACK__/assets"
  tar -xzf "$dest/project.tar.gz" -C "$dest"
  rm -f "$dest/project.tar.gz"
  if [ "$known_arg" = 1 ]; then bash "$dest/__PACK__/render-mac.sh" "$@" </dev/null
  else bash "$dest/__PACK__/render-mac.sh" --shared "$shared" "$@" </dev/null; fi
}
main "$@"
